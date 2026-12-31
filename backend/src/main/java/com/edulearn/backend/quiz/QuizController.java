package com.edulearn.backend.quiz;

import com.edulearn.backend.account.Accounts;
import com.edulearn.backend.quiz.QuizDtos.AttemptRequest;
import com.edulearn.backend.quiz.QuizDtos.AttemptResponse;
import com.edulearn.backend.quiz.QuizDtos.QuizRequest;
import com.edulearn.backend.quiz.QuizDtos.QuizResponse;
import com.edulearn.backend.quiz.QuizDtos.QuizSummary;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@PreAuthorize("@courseAccess.canRead(#courseId)")
@RequestMapping("/api/courses/{courseId}/chapters/{chapterId}/lessons/{lessonId}/quizzes")
class QuizController {

    private final QuizService service;
    private final Accounts accounts;

    QuizController(QuizService service, Accounts accounts) {
        this.service = service;
        this.accounts = accounts;
    }

    @GetMapping
    List<QuizSummary> findAll(@PathVariable("courseId") Long courseId,
                              @PathVariable("chapterId") Long chapterId,
                              @PathVariable("lessonId") Long lessonId) {
        return service.findAll(courseId, chapterId, lessonId);
    }

    @GetMapping("/{quizId}")
    QuizResponse findById(@PathVariable("courseId") Long courseId,
                          @PathVariable("chapterId") Long chapterId,
                          @PathVariable("lessonId") Long lessonId,
                          @PathVariable("quizId") Long quizId) {
        return service.findById(courseId, chapterId, lessonId, quizId);
    }

    @PostMapping
    @PreAuthorize("@courseAccess.canEdit(#courseId)")
    ResponseEntity<QuizResponse> create(@PathVariable("courseId") Long courseId,
                                        @PathVariable("chapterId") Long chapterId,
                                        @PathVariable("lessonId") Long lessonId,
                                        @Valid @RequestBody QuizRequest request) {
        QuizResponse quiz = service.create(courseId, chapterId, lessonId, request);
        return ResponseEntity.created(URI.create(quizPath(courseId, chapterId, lessonId, quiz.id()))).body(quiz);
    }

    @PutMapping("/{quizId}")
    @PreAuthorize("@courseAccess.canEdit(#courseId)")
    QuizResponse update(@PathVariable("courseId") Long courseId,
                        @PathVariable("chapterId") Long chapterId,
                        @PathVariable("lessonId") Long lessonId,
                        @PathVariable("quizId") Long quizId,
                        @Valid @RequestBody QuizRequest request) {
        return service.update(courseId, chapterId, lessonId, quizId, request);
    }

    @DeleteMapping("/{quizId}")
    @PreAuthorize("@courseAccess.canEdit(#courseId)")
    ResponseEntity<Void> delete(@PathVariable("courseId") Long courseId,
                                @PathVariable("chapterId") Long chapterId,
                                @PathVariable("lessonId") Long lessonId,
                                @PathVariable("quizId") Long quizId) {
        service.delete(courseId, chapterId, lessonId, quizId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{quizId}/attempts")
    ResponseEntity<AttemptResponse> grade(@PathVariable("courseId") Long courseId,
                                          @PathVariable("chapterId") Long chapterId,
                                          @PathVariable("lessonId") Long lessonId,
                                          @PathVariable("quizId") Long quizId,
                                          @Valid @RequestBody AttemptRequest request) {
        AttemptResponse attempt = service.grade(courseId, chapterId, lessonId, quizId, request, accounts.requireCurrent().id());
        URI location = URI.create(quizPath(courseId, chapterId, lessonId, quizId) + "/attempts/" + attempt.id());
        return ResponseEntity.created(location).body(attempt);
    }

    @GetMapping("/{quizId}/attempts/{attemptId}")
    @PreAuthorize("isAuthenticated()")
    AttemptResponse findAttempt(@PathVariable("courseId") Long courseId,
                                @PathVariable("chapterId") Long chapterId,
                                @PathVariable("lessonId") Long lessonId,
                                @PathVariable("quizId") Long quizId,
                                @PathVariable("attemptId") UUID attemptId) {
        return service.findAttempt(courseId, chapterId, lessonId, quizId, attemptId, accounts.requireCurrent().id());
    }

    private String quizPath(Long courseId, Long chapterId, Long lessonId, Long quizId) {
        return "/api/courses/" + courseId + "/chapters/" + chapterId + "/lessons/" + lessonId + "/quizzes/" + quizId;
    }
}
