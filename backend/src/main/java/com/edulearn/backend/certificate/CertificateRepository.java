package com.edulearn.backend.certificate;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface CertificateRepository extends JpaRepository<QuizCertificate, UUID> {

    Optional<QuizCertificate> findByAttemptId(UUID attemptId);
}
