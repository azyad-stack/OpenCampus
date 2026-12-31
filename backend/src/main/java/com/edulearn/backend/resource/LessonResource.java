package com.edulearn.backend.resource;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "lesson_resources", schema = "opencampus")
public class LessonResource {

    public enum Status {
        UPLOADING, READY, DELETING
    }

    @Id
    private UUID id;

    @Column(name = "lesson_id", nullable = false, updatable = false)
    private Long lessonId;

    @Column(nullable = false, updatable = false, length = 255)
    private String filename;

    @Column(nullable = false, updatable = false)
    private long sizeBytes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Status status;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    protected LessonResource() {
        // JPA requires a no-argument constructor.
    }

    LessonResource(Long lessonId, String filename, long sizeBytes) {
        id = UUID.randomUUID();
        this.lessonId = lessonId;
        this.filename = filename;
        this.sizeBytes = sizeBytes;
        status = Status.UPLOADING;
        createdAt = Instant.now();
    }

    UUID id() {
        return id;
    }

    Long lessonId() {
        return lessonId;
    }

    String filename() {
        return filename;
    }

    long sizeBytes() {
        return sizeBytes;
    }

    Status status() {
        return status;
    }

    Instant createdAt() {
        return createdAt;
    }

    void markReady() {
        status = Status.READY;
    }

    void markDeleting() {
        status = Status.DELETING;
    }
}
