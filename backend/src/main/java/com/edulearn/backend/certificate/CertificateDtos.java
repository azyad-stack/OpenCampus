package com.edulearn.backend.certificate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

final class CertificateDtos {

    private CertificateDtos() {
    }

    record CertificateRequest(
            @NotBlank @Size(max = 120) @Pattern(regexp = "[^\\p{Cc}\\p{Zl}\\p{Zp}]+") String studentName
    ) {
    }

    record CertificateResponse(
            UUID id,
            UUID attemptId,
            String studentName,
            String courseTitle,
            String quizTitle,
            int earnedPoints,
            int possiblePoints,
            BigDecimal percentage,
            Instant issuedAt
    ) {
    }
}
