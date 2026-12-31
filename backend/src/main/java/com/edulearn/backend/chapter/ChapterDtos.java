package com.edulearn.backend.chapter;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public final class ChapterDtos {

    private ChapterDtos() {
    }

    public record ChapterRequest(
            @NotBlank @Size(max = 200) String title,
            @NotNull @Positive Integer position
    ) {
    }

    public record ChapterResponse(
            Long id,
            Long courseId,
            String title,
            int position
    ) {
        static ChapterResponse from(Chapter chapter) {
            return new ChapterResponse(
                    chapter.getId(),
                    chapter.getCourseId(),
                    chapter.getTitle(),
                    chapter.getPosition()
            );
        }
    }
}
