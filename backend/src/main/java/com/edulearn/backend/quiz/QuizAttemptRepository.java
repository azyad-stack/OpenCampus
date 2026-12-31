package com.edulearn.backend.quiz;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

interface QuizAttemptRepository extends JpaRepository<QuizAttempt, UUID> {

    Optional<QuizAttempt> findByIdAndQuizId(UUID id, Long quizId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<QuizAttempt> findForCertificationByIdAndQuizId(UUID id, Long quizId);
}
