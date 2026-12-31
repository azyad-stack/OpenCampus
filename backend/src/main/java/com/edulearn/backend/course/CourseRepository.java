package com.edulearn.backend.course;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByStatusOrderByIdAsc(CourseStatus status);
    List<Course> findByOwnerIdOrderByIdAsc(Long ownerId);
}
