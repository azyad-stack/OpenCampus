package com.edulearn.backend.lesson;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LessonRepository extends JpaRepository<Lesson, Long> {

    List<Lesson> findAllByChapterIdOrderByPositionAscIdAsc(Long chapterId);

    Optional<Lesson> findByIdAndChapterId(Long id, Long chapterId);

    boolean existsByIdAndChapterId(Long id, Long chapterId);
}
