package com.edulearn.backend.lesson;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "lessons", schema = "opencampus")
public class Lesson {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "chapter_id", nullable = false, updatable = false)
    private Long chapterId;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(nullable = false)
    private int position;

    protected Lesson() {
        // JPA requires a no-argument constructor.
    }

    Lesson(Long chapterId, String title, String content, int position) {
        this.chapterId = chapterId;
        update(title, content, position);
    }

    void update(String title, String content, int position) {
        this.title = title.strip();
        this.content = content;
        this.position = position;
    }

    Long getId() {
        return id;
    }

    Long getChapterId() {
        return chapterId;
    }

    String getTitle() {
        return title;
    }

    String getContent() {
        return content;
    }

    int getPosition() {
        return position;
    }
}
