package com.edulearn.backend.certificate;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

final class CertificateDtos {

    private CertificateDtos() {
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
