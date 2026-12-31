package com.edulearn.backend.resource;

import com.edulearn.backend.chapter.ChapterController;
import com.edulearn.backend.course.CourseController;
import com.edulearn.backend.lesson.LessonController;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice(assignableTypes = {CourseController.class, ChapterController.class, LessonController.class})
class ResourceDeletionAdvice {

    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail resourceDeletionConflict(DataIntegrityViolationException exception) {
        if (exception.getCause() instanceof ConstraintViolationException violation
                && "lesson_resources_lesson_fk".equals(violation.getConstraintName())) {
            return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
                    "Delete the lesson resources before deleting their lesson, chapter or course.");
        }
        throw exception;
    }
}
