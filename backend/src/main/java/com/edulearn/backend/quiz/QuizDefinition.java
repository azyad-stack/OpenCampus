package com.edulearn.backend.quiz;

import java.util.List;
import java.util.UUID;

public record QuizDefinition(List<Question> questions) {

    public QuizDefinition {
        questions = List.copyOf(questions);
    }

    public record Question(UUID id, String prompt, int points, List<Option> options, UUID correctOptionId) {

        public Question {
            options = List.copyOf(options);
        }
    }

    public record Option(UUID id, String text) {
    }
}
