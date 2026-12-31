package com.edulearn.backend.lesson;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public final class LessonDtos {

    private LessonDtos() {
    }

    public record LessonRequest(
            @NotBlank @Size(max = 200) String title,
            @NotBlank String content,
            @NotNull @Positive Integer position
    ) {
    }

    public record LessonResponse(
            Long id,
            Long chapterId,
            String title,
            String content,
            int position
    ) {
        static LessonResponse from(Lesson lesson) {
            return new LessonResponse(
                    lesson.getId(),
                    lesson.getChapterId(),
                    lesson.getTitle(),
                    lesson.getContent(),
                    lesson.getPosition()
            );
        }
    }
}
