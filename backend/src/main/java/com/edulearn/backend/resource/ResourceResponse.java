package com.edulearn.backend.resource;

import java.time.Instant;
import java.util.UUID;

public record ResourceResponse(
        UUID id,
        Long lessonId,
        String filename,
        long sizeBytes,
        LessonResource.Status status,
        Instant createdAt
) {
    static ResourceResponse from(LessonResource resource) {
        return new ResourceResponse(resource.id(), resource.lessonId(), resource.filename(),
                resource.sizeBytes(), resource.status(), resource.createdAt());
    }
}
