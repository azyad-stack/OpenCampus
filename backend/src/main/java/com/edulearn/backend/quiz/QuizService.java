package com.edulearn.backend.quiz;

import com.edulearn.backend.chapter.ChapterRepository;
import com.edulearn.backend.lesson.LessonRepository;
import com.edulearn.backend.quiz.QuizDefinition.Option;
import com.edulearn.backend.quiz.QuizDefinition.Question;
import com.edulearn.backend.quiz.QuizDtos.AttemptRequest;
import com.edulearn.backend.quiz.QuizDtos.AttemptResponse;
import com.edulearn.backend.quiz.QuizDtos.QuestionRequest;
import com.edulearn.backend.quiz.QuizDtos.QuizRequest;
import com.edulearn.backend.quiz.QuizDtos.QuizResponse;
import com.edulearn.backend.quiz.QuizDtos.QuizSummary;
import java.util.HashMap;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class QuizService {

    private final ChapterRepository chapters;
    private final LessonRepository lessons;
    private final QuizRepository quizzes;
    private final QuizAttemptRepository attempts;

    QuizService(ChapterRepository chapters, LessonRepository lessons, QuizRepository quizzes,
                QuizAttemptRepository attempts) {
        this.chapters = chapters;
        this.lessons = lessons;
        this.quizzes = quizzes;
        this.attempts = attempts;
    }

    List<QuizSummary> findAll(Long courseId, Long chapterId, Long lessonId) {
        requireLesson(courseId, chapterId, lessonId);
        return quizzes.findAllByLessonIdOrderByIdAsc(lessonId).stream().map(QuizSummary::from).toList();
    }

    QuizResponse findById(Long courseId, Long chapterId, Long lessonId, Long quizId) {
        requireLesson(courseId, chapterId, lessonId);
        return QuizResponse.from(requireQuiz(lessonId, quizId));
    }

    @Transactional
    QuizResponse create(Long courseId, Long chapterId, Long lessonId, QuizRequest request) {
        requireLesson(courseId, chapterId, lessonId);
        var quiz = new Quiz(lessonId, request.title(), request.passingPercent(), definition(request));
        return QuizResponse.from(quizzes.save(quiz));
    }

    @Transactional
    QuizResponse update(Long courseId, Long chapterId, Long lessonId, Long quizId, QuizRequest request) {
        requireLesson(courseId, chapterId, lessonId);
        Quiz quiz = requireQuiz(lessonId, quizId);
        quiz.update(request.title(), request.passingPercent(), definition(request));
        quizzes.flush();
        return QuizResponse.from(quiz);
    }

    @Transactional
    void delete(Long courseId, Long chapterId, Long lessonId, Long quizId) {
        requireLesson(courseId, chapterId, lessonId);
        quizzes.delete(requireQuiz(lessonId, quizId));
    }

    @Transactional
    AttemptResponse grade(Long courseId, Long chapterId, Long lessonId, Long quizId, AttemptRequest request, Long studentId) {
        requireLesson(courseId, chapterId, lessonId);
        Quiz quiz = quizzes.findForGradingByIdAndLessonId(quizId, lessonId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quiz not found"));
        if (quiz.version() != request.quizVersion()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Quiz has changed. Reload it before submitting.");
        }

        var answers = new HashMap<UUID, UUID>();
        for (var answer : request.answers()) {
            if (answers.putIfAbsent(answer.questionId(), answer.optionId()) != null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only one answer per question is allowed");
            }
        }

        int earnedPoints = 0;
        int possiblePoints = 0;
        for (Question question : quiz.definition().questions()) {
            possiblePoints += question.points();
            UUID selected = answers.remove(question.id());
            if (selected == null) {
                continue;
            }
            if (question.options().stream().noneMatch(option -> option.id().equals(selected))) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Option does not belong to its question");
            }
            if (question.correctOptionId().equals(selected)) {
                earnedPoints += question.points();
            }
        }
        if (!answers.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Question does not belong to this quiz");
        }

        return AttemptResponse.from(attempts.save(new QuizAttempt(quiz, earnedPoints, possiblePoints, studentId)), quiz);
    }

    public AttemptResponse findAttempt(Long courseId, Long chapterId, Long lessonId, Long quizId, UUID attemptId, Long studentId) {
        requireLesson(courseId, chapterId, lessonId);
        Quiz quiz = requireQuiz(lessonId, quizId);
        return attempts.findByIdAndQuizIdAndStudentId(attemptId, quizId, studentId)
                .map(attempt -> AttemptResponse.from(attempt, quiz))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Attempt not found"));
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public AttemptResponse lockPassedAttempt(Long courseId, Long chapterId, Long lessonId, Long quizId, UUID attemptId, Long studentId) {
        requireLesson(courseId, chapterId, lessonId);
        Quiz quiz = requireQuiz(lessonId, quizId);
        QuizAttempt attempt = attempts.findForCertificationByIdAndQuizIdAndStudentId(attemptId, quizId, studentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Attempt not found"));
        if (!attempt.passed()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "The quiz attempt did not pass");
        }
        return AttemptResponse.from(attempt, quiz);
    }

    private QuizDefinition definition(QuizRequest request) {
        return new QuizDefinition(request.questions().stream().map(this::question).toList());
    }

    private Question question(QuestionRequest request) {
        List<String> labels = request.options().stream().map(String::strip).toList();
        if (request.correctOptionIndex() >= labels.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Correct option index is out of range");
        }
        if (labels.stream().distinct().count() != labels.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Options must have distinct text");
        }
        List<Option> options = labels.stream().map(text -> new Option(UUID.randomUUID(), text)).toList();
        return new Question(UUID.randomUUID(), request.prompt().strip(), request.points(), options,
                options.get(request.correctOptionIndex()).id());
    }

    private void requireLesson(Long courseId, Long chapterId, Long lessonId) {
        if (!chapters.existsByIdAndCourseId(chapterId, courseId)
                || !lessons.existsByIdAndChapterId(lessonId, chapterId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Lesson not found");
        }
    }

    private Quiz requireQuiz(Long lessonId, Long quizId) {
        return quizzes.findByIdAndLessonId(quizId, lessonId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quiz not found"));
    }
}
