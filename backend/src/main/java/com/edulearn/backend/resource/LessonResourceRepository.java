package com.edulearn.backend.resource;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

interface LessonResourceRepository extends JpaRepository<LessonResource, UUID> {

    List<LessonResource> findAllByLessonIdOrderByCreatedAtAscIdAsc(Long lessonId);

    Optional<LessonResource> findByIdAndLessonId(UUID id, Long lessonId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<LessonResource> findLockedByIdAndLessonId(UUID id, Long lessonId);
}
