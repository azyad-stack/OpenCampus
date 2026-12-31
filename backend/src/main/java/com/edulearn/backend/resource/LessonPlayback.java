package com.edulearn.backend.resource;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.springframework.http.MediaType;

final class LessonPlayback {
    private static final MediaType MP4 = MediaType.parseMediaType("video/mp4");
    private static final MediaType WEBVTT = new MediaType("text", "vtt", StandardCharsets.UTF_8);

    private LessonPlayback() {}

    static MediaType typeOf(String filename) {
        String name = filename.toLowerCase(Locale.ROOT);
        if (name.endsWith(".mp4")) return MP4;
        if (name.endsWith(".vtt")) return WEBVTT;
        return null;
    }
}
