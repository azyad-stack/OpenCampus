package com.edulearn.backend.resource;

import java.net.URI;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

@Component
class SupabaseStorage {

    static final int MAX_FILE_BYTES = 5 * 1024 * 1024;
    private static final String BUCKET = "lesson-resources";
    private final RestClient client;

    SupabaseStorage(@Value("${opencampus.storage.url}") String url,
                    @Value("${opencampus.storage.key}") String key) {
        if (url.isBlank() || key.isBlank()) {
            client = null;
            return;
        }
        URI origin = URI.create(url.strip());
        boolean https = "https".equalsIgnoreCase(origin.getScheme());
        boolean local = "http".equalsIgnoreCase(origin.getScheme()) && "127.0.0.1".equals(origin.getHost());
        if ((!https && !local) || origin.getHost() == null || origin.getUserInfo() != null
                || origin.getQuery() != null || origin.getFragment() != null
                || (!origin.getPath().isEmpty() && !origin.getPath().equals("/"))) {
            throw new IllegalArgumentException("SUPABASE_URL must be the Storage project's API origin");
        }

        var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build());
        factory.setReadTimeout(Duration.ofSeconds(20));

        String apiKey = key.strip();
        var builder = RestClient.builder()
                .baseUrl(origin.resolve("/storage/v1").toString())
                .requestFactory(factory)
                .defaultHeader("apikey", apiKey);
        if (apiKey.startsWith("eyJ")) {
            builder.defaultHeaders(headers -> headers.setBearerAuth(apiKey));
        }
        client = builder.build();
    }

    void prepareUpload() {
        RestClient storage = requireClient();
        try {
            requirePrivateBucket(storage);
        } catch (RestClientResponseException exception) {
            if (!missingBucket(exception)) {
                throw storageFailure();
            }
            try {
                storage.post().uri("/bucket")
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(Map.of("id", BUCKET, "name", BUCKET, "public", false,
                                "file_size_limit", MAX_FILE_BYTES))
                        .retrieve().toBodilessEntity();
            } catch (RestClientException createFailed) {
                // Another upload may have created the bucket after the initial lookup.
                verifyPrivateBucket(storage);
                return;
            }
            verifyPrivateBucket(storage);
        } catch (RestClientException exception) {
            throw storageFailure();
        }
    }

    void upload(Long lessonId, UUID id, byte[] bytes) {
        try {
            requireClient().post()
                    .uri("/object/{bucket}/{lessonId}/{id}", BUCKET, lessonId, id)
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .contentLength(bytes.length)
                    .header("x-upsert", "false")
                    .body(bytes)
                    .retrieve().toBodilessEntity();
        } catch (RestClientException exception) {
            throw storageFailure();
        }
    }

    byte[] download(Long lessonId, UUID id, long expectedBytes) {
        try {
            return requireClient().get()
                    .uri("/object/authenticated/{bucket}/{lessonId}/{id}", BUCKET, lessonId, id)
                    .exchange((request, response) -> {
                        if (response.getStatusCode().value() == 404) {
                            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource file not found");
                        }
                        if (!response.getStatusCode().is2xxSuccessful()) {
                            throw storageFailure();
                        }
                        byte[] bytes = response.getBody().readNBytes((int) expectedBytes + 1);
                        if (bytes.length != expectedBytes) {
                            throw storageFailure();
                        }
                        return bytes;
                    });
        } catch (RestClientException exception) {
            throw storageFailure();
        }
    }

    void delete(Long lessonId, UUID id) {
        try {
            requireClient().method(HttpMethod.DELETE).uri("/object/{bucket}", BUCKET)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("prefixes", List.of(lessonId + "/" + id)))
                    .retrieve().toBodilessEntity();
        } catch (RestClientException exception) {
            throw storageFailure();
        }
    }

    void requireConfigured() {
        requireClient();
    }

    private RestClient requireClient() {
        if (client == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Supabase Storage is not configured");
        }
        return client;
    }

    private void requirePrivateBucket(RestClient storage) {
        Map<?, ?> bucket = storage.get().uri("/bucket/{bucket}", BUCKET).retrieve().body(Map.class);
        if (bucket == null || !Boolean.FALSE.equals(bucket.get("public"))) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Lesson resource bucket must be private");
        }
    }

    private void verifyPrivateBucket(RestClient storage) {
        try {
            requirePrivateBucket(storage);
        } catch (RestClientException exception) {
            throw storageFailure();
        }
    }

    private boolean missingBucket(RestClientResponseException exception) {
        if (exception.getStatusCode().value() == 404) {
            return true;
        }
        if (exception.getStatusCode().value() != 400) {
            return false;
        }
        try {
            Map<?, ?> error = exception.getResponseBodyAs(Map.class);
            return error != null && "NoSuchBucket".equals(error.get("code"));
        } catch (RestClientException unreadableError) {
            return false;
        }
    }

    private ResponseStatusException storageFailure() {
        return new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Supabase Storage request failed");
    }
}
