package com.edulearn.backend.quiz;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Entity
@Table(name = "quiz_attempts", schema = "opencampus")
public class QuizAttempt {

    @Id
    private UUID id;

    @Column(nullable = false, updatable = false)
    private Long quizId;

    @Column(updatable = false)
    private Long studentId;

    @Column(nullable = false, updatable = false)
    private long quizVersion;

    @Column(updatable = false, length = 200)
    private String quizTitle;

    @Column(nullable = false, updatable = false)
    private int earnedPoints;

    @Column(nullable = false, updatable = false)
    private int possiblePoints;

    @Column(nullable = false, updatable = false)
    private int passingPercent;

    @Column(nullable = false, updatable = false)
    private Instant submittedAt;

    protected QuizAttempt() {
        // JPA requires a no-argument constructor.
    }

    QuizAttempt(Quiz quiz, int earnedPoints, int possiblePoints, Long studentId) {
        id = UUID.randomUUID();
        quizId = quiz.id();
        this.studentId = studentId;
        quizVersion = quiz.version();
        quizTitle = quiz.title();
        this.earnedPoints = earnedPoints;
        this.possiblePoints = possiblePoints;
        passingPercent = quiz.passingPercent();
        submittedAt = Instant.now().truncatedTo(ChronoUnit.MICROS);
    }

    UUID id() {
        return id;
    }

    Long quizId() {
        return quizId;
    }

    long quizVersion() {
        return quizVersion;
    }

    String quizTitle() {
        return quizTitle;
    }

    int earnedPoints() {
        return earnedPoints;
    }

    int possiblePoints() {
        return possiblePoints;
    }

    int passingPercent() {
        return passingPercent;
    }

    boolean passed() {
        return earnedPoints * 100 >= passingPercent * possiblePoints;
    }

    Instant submittedAt() {
        return submittedAt;
    }
}
