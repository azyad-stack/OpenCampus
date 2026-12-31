package com.edulearn.backend.course;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.OffsetDateTime;

public final class CourseDtos {

    private CourseDtos() {
    }

    public record CreateRequest(
            @NotBlank @Size(max = 200) String title,
            @NotBlank String description
    ) {
    }

    public record UpdateRequest(
            @NotBlank @Size(max = 200) String title,
            @NotBlank String description,
            CourseStatus status
    ) {
    }

    public record CourseResponse(
            Long id,
            String title,
            String description,
            CourseStatus status,
            OffsetDateTime createdAt
    ) {
        public static CourseResponse from(Course course) {
            return new CourseResponse(
                    course.getId(),
                    course.getTitle(),
                    course.getDescription(),
                    course.getStatus(),
                    course.getCreatedAt()
            );
        }
    }
}
