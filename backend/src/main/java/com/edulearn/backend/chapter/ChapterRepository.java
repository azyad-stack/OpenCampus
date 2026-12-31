package com.edulearn.backend.chapter;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChapterRepository extends JpaRepository<Chapter, Long> {

    List<Chapter> findAllByCourseIdOrderByPositionAscIdAsc(Long courseId);

    Optional<Chapter> findByIdAndCourseId(Long id, Long courseId);

    boolean existsByIdAndCourseId(Long id, Long courseId);
}
