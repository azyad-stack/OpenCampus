package com.edulearn.backend.quiz;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

public final class QuizDtos {

    private QuizDtos() {
    }

    public record QuizRequest(
            @NotBlank @Size(max = 200) String title,
            @NotNull @Min(0) @Max(100) Integer passingPercent,
            @NotNull @Size(min = 1, max = 50) List<@NotNull @Valid QuestionRequest> questions
    ) {
    }

    public record QuestionRequest(
            @NotBlank @Size(max = 2000) String prompt,
            @NotNull @Min(1) @Max(100) Integer points,
            @NotNull @Size(min = 2, max = 6) List<@NotBlank @Size(max = 500) String> options,
            @NotNull @PositiveOrZero Integer correctOptionIndex
    ) {
    }

    public record QuizSummary(Long id, Long lessonId, String title, long version, int questionCount) {
        static QuizSummary from(Quiz quiz) {
            return new QuizSummary(quiz.id(), quiz.lessonId(), quiz.title(), quiz.version(),
                    quiz.definition().questions().size());
        }
    }

    public record QuizResponse(
            Long id,
            Long lessonId,
            String title,
            int passingPercent,
            long version,
            List<QuestionResponse> questions
    ) {
        static QuizResponse from(Quiz quiz) {
            var questions = quiz.definition().questions().stream().map(QuestionResponse::from).toList();
            return new QuizResponse(quiz.id(), quiz.lessonId(), quiz.title(), quiz.passingPercent(),
                    quiz.version(), questions);
        }
    }

    public record QuestionResponse(UUID id, String prompt, int points, List<QuizDefinition.Option> options) {
        static QuestionResponse from(QuizDefinition.Question question) {
            return new QuestionResponse(question.id(), question.prompt(), question.points(), question.options());
        }
    }

    public record AttemptRequest(
            @NotNull @PositiveOrZero Long quizVersion,
            @NotNull @Size(max = 50) List<@NotNull @Valid AnswerRequest> answers
    ) {
    }

    public record AnswerRequest(@NotNull UUID questionId, @NotNull UUID optionId) {
    }

    public record AttemptResponse(
            UUID id,
            Long quizId,
            long quizVersion,
            String quizTitle,
            int earnedPoints,
            int possiblePoints,
            BigDecimal percentage,
            int passingPercent,
            boolean passed,
            Instant submittedAt
    ) {
        static AttemptResponse from(QuizAttempt attempt, Quiz quiz) {
            int scaledPoints = attempt.earnedPoints() * 100;
            BigDecimal percentage = BigDecimal.valueOf(scaledPoints)
                    .divide(BigDecimal.valueOf(attempt.possiblePoints()), 2, RoundingMode.HALF_UP);
            return new AttemptResponse(attempt.id(), attempt.quizId(), attempt.quizVersion(),
                    Objects.requireNonNullElse(attempt.quizTitle(), quiz.title()),
                    attempt.earnedPoints(), attempt.possiblePoints(), percentage, attempt.passingPercent(),
                    attempt.passed(), attempt.submittedAt());
        }
    }
}
