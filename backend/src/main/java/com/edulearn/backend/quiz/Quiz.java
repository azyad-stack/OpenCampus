package com.edulearn.backend.quiz;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "quizzes", schema = "opencampus")
public class Quiz {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "lesson_id", nullable = false, updatable = false)
    private Long lessonId;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "passing_percent", nullable = false)
    private int passingPercent;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, columnDefinition = "jsonb")
    private QuizDefinition definition;

    @Version
    private long version;

    protected Quiz() {
        // JPA requires a no-argument constructor.
    }

    Quiz(Long lessonId, String title, int passingPercent, QuizDefinition definition) {
        this.lessonId = lessonId;
        update(title, passingPercent, definition);
    }

    void update(String title, int passingPercent, QuizDefinition definition) {
        this.title = title.strip();
        this.passingPercent = passingPercent;
        this.definition = definition;
    }

    Long id() {
        return id;
    }

    Long lessonId() {
        return lessonId;
    }

    String title() {
        return title;
    }

    int passingPercent() {
        return passingPercent;
    }

    QuizDefinition definition() {
        return definition;
    }

    long version() {
        return version;
    }
}
