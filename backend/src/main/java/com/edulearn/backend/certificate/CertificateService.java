package com.edulearn.backend.certificate;

import com.edulearn.backend.account.Account;
import com.edulearn.backend.certificate.CertificateDtos.CertificateResponse;
import com.edulearn.backend.course.CourseRepository;
import com.edulearn.backend.quiz.QuizService;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
class CertificateService {

    private final QuizService quizzes;
    private final CourseRepository courses;
    private final CertificateRepository certificates;

    CertificateService(QuizService quizzes, CourseRepository courses, CertificateRepository certificates) {
        this.quizzes = quizzes;
        this.courses = courses;
        this.certificates = certificates;
    }

    @Transactional
    Issuance issue(Long courseId, Long chapterId, Long lessonId, Long quizId, UUID attemptId, Account student) {
        var attempt = quizzes.lockPassedAttempt(courseId, chapterId, lessonId, quizId, attemptId, student.id());
        return certificates.findByAttemptId(attemptId)
                .map(certificate -> new Issuance(certificate.response(), false))
                .orElseGet(() -> {
                    String courseTitle = courses.findById(courseId)
                            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found"))
                            .getTitle();
                    QuizCertificate certificate = certificates.save(new QuizCertificate(attempt, student.name(), courseTitle));
                    return new Issuance(certificate.response(), true);
                });
    }

    CertificateResponse find(Long courseId, Long chapterId, Long lessonId, Long quizId, UUID attemptId, Long studentId) {
        quizzes.findAttempt(courseId, chapterId, lessonId, quizId, attemptId, studentId);
        return certificates.findByAttemptId(attemptId).map(QuizCertificate::response)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Certificate not found"));
    }

    record Issuance(CertificateResponse certificate, boolean created) {
    }
}
