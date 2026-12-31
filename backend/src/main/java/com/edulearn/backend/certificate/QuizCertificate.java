package com.edulearn.backend.certificate;

import com.edulearn.backend.quiz.QuizDtos.AttemptResponse;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Entity
@Table(name = "quiz_certificates", schema = "opencampus")
public class QuizCertificate {

    @Id
    private UUID id;

    @Column(nullable = false, updatable = false, unique = true)
    private UUID attemptId;

    @Column(nullable = false, updatable = false, length = 120)
    private String studentName;

    @Column(nullable = false, updatable = false, length = 200)
    private String courseTitle;

    @Column(nullable = false, updatable = false, length = 200)
    private String quizTitle;

    @Column(nullable = false, updatable = false)
    private int earnedPoints;

    @Column(nullable = false, updatable = false)
    private int possiblePoints;

    @Column(nullable = false, updatable = false, precision = 5, scale = 2)
    private BigDecimal percentage;

    @Column(nullable = false, updatable = false)
    private Instant issuedAt;

    protected QuizCertificate() {
        // JPA requires a no-argument constructor.
    }

    QuizCertificate(AttemptResponse attempt, String studentName, String courseTitle) {
        id = UUID.randomUUID();
        attemptId = attempt.id();
        this.studentName = studentName;
        this.courseTitle = courseTitle;
        quizTitle = attempt.quizTitle();
        earnedPoints = attempt.earnedPoints();
        possiblePoints = attempt.possiblePoints();
        percentage = attempt.percentage();
        issuedAt = Instant.now().truncatedTo(ChronoUnit.MICROS);
    }

    String studentName() {
        return studentName;
    }

    CertificateDtos.CertificateResponse response() {
        return new CertificateDtos.CertificateResponse(
                id, attemptId, studentName, courseTitle, quizTitle, earnedPoints, possiblePoints, percentage, issuedAt);
    }
}
