package com.edulearn.backend.chapter;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "chapters", schema = "opencampus")
public class Chapter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "course_id", nullable = false, updatable = false)
    private Long courseId;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false)
    private int position;

    protected Chapter() {
        // JPA requires a no-argument constructor.
    }

    Chapter(Long courseId, String title, int position) {
        this.courseId = courseId;
        update(title, position);
    }

    void update(String title, int position) {
        this.title = title.strip();
        this.position = position;
    }

    Long getId() {
        return id;
    }

    Long getCourseId() {
        return courseId;
    }

    String getTitle() {
        return title;
    }

    int getPosition() {
        return position;
    }
}
