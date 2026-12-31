package com.edulearn.backend.course;

import jakarta.persistence.*;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;

@Entity
@Table(name = "courses", schema = "opencampus")
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CourseStatus status;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    protected Course() {
        // JPA requires a no-argument constructor.
    }

    public Course(String title, String description) {
        this.title = title.strip();
        this.description = description.strip();
        this.status = CourseStatus.DRAFT;
        this.createdAt = OffsetDateTime.now(ZoneOffset.UTC);
    }

    public void update(String title, String description, CourseStatus status) {
        this.title = title.strip();
        this.description = description.strip();
        if (status != null) {
            this.status = status;
        }
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public CourseStatus getStatus() {
        return status;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }
}
