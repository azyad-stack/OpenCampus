package com.edulearn.backend.quiz;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

interface QuizRepository extends JpaRepository<Quiz, Long> {

    List<Quiz> findAllByLessonIdOrderByIdAsc(Long lessonId);

    Optional<Quiz> findByIdAndLessonId(Long id, Long lessonId);

    @Lock(LockModeType.PESSIMISTIC_READ)
    Optional<Quiz> findForGradingByIdAndLessonId(Long id, Long lessonId);
}
