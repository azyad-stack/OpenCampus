package com.edulearn.backend.certificate;

import com.edulearn.backend.account.Accounts;
import com.edulearn.backend.certificate.CertificateDtos.CertificateResponse;
import java.io.IOException;
import java.util.UUID;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.UriComponentsBuilder;

@RestController
@PreAuthorize("isAuthenticated()")
@RequestMapping(CertificateController.PATH)
class CertificateController {

    static final String PATH = "/api/courses/{courseId}/chapters/{chapterId}/lessons/{lessonId}"
            + "/quizzes/{quizId}/attempts/{attemptId}/certificate";

    private final CertificateService service;
    private final CertificatePdf pdf;
    private final Accounts accounts;

    CertificateController(CertificateService service, CertificatePdf pdf, Accounts accounts) {
        this.service = service;
        this.pdf = pdf;
        this.accounts = accounts;
    }

    @PostMapping
    ResponseEntity<CertificateResponse> issue(@PathVariable("courseId") Long courseId,
                                               @PathVariable("chapterId") Long chapterId,
                                               @PathVariable("lessonId") Long lessonId,
                                               @PathVariable("quizId") Long quizId,
                                               @PathVariable("attemptId") UUID attemptId) {
        var issuance = service.issue(courseId, chapterId, lessonId, quizId, attemptId, accounts.requireCurrent());
        if (!issuance.created()) {
            return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(issuance.certificate());
        }
        var location = UriComponentsBuilder.fromPath(PATH).buildAndExpand(courseId, chapterId, lessonId, quizId, attemptId)
                .toUri();
        return ResponseEntity.created(location).cacheControl(CacheControl.noStore()).body(issuance.certificate());
    }

    @GetMapping
    ResponseEntity<CertificateResponse> find(@PathVariable("courseId") Long courseId,
                                               @PathVariable("chapterId") Long chapterId,
                                               @PathVariable("lessonId") Long lessonId,
                                               @PathVariable("quizId") Long quizId,
                                               @PathVariable("attemptId") UUID attemptId) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(service.find(courseId, chapterId, lessonId, quizId, attemptId, accounts.requireCurrent().id()));
    }

    @GetMapping(value = "/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    ResponseEntity<byte[]> download(@PathVariable("courseId") Long courseId,
                                    @PathVariable("chapterId") Long chapterId,
                                    @PathVariable("lessonId") Long lessonId,
                                    @PathVariable("quizId") Long quizId,
                                    @PathVariable("attemptId") UUID attemptId) throws IOException {
        var certificate = service.find(courseId, chapterId, lessonId, quizId, attemptId, accounts.requireCurrent().id());
        byte[] content = pdf.render(certificate);
        var disposition = ContentDisposition.attachment().filename("opencampus-" + certificate.id() + ".pdf").build();
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .contentLength(content.length)
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .header("X-Content-Type-Options", "nosniff")
                .cacheControl(CacheControl.noStore())
                .body(content);
    }
}
