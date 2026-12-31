package com.edulearn.backend.resource;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@PreAuthorize("@courseAccess.canRead(#courseId)")
@RequestMapping("/api/courses/{courseId}/chapters/{chapterId}/lessons/{lessonId}/resources")
class LessonResourceController {

    private final LessonResourceService service;

    LessonResourceController(LessonResourceService service) {
        this.service = service;
    }

    @GetMapping
    List<ResourceResponse> findAll(@PathVariable("courseId") Long courseId,
                                   @PathVariable("chapterId") Long chapterId,
                                   @PathVariable("lessonId") Long lessonId) {
        return service.findAll(courseId, chapterId, lessonId);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("@courseAccess.canEdit(#courseId)")
    ResponseEntity<ResourceResponse> upload(@PathVariable("courseId") Long courseId,
                                            @PathVariable("chapterId") Long chapterId,
                                            @PathVariable("lessonId") Long lessonId,
                                            @RequestPart("file") MultipartFile file) {
        ResourceResponse resource = service.upload(courseId, chapterId, lessonId, file);
        URI location = URI.create("/api/courses/" + courseId + "/chapters/" + chapterId
                + "/lessons/" + lessonId + "/resources/" + resource.id());
        return ResponseEntity.created(location).body(resource);
    }

    @GetMapping("/{id}")
    ResourceResponse findById(@PathVariable("courseId") Long courseId,
                              @PathVariable("chapterId") Long chapterId,
                              @PathVariable("lessonId") Long lessonId,
                              @PathVariable("id") UUID id) {
        return service.findById(courseId, chapterId, lessonId, id);
    }

    @GetMapping("/{id}/download")
    ResponseEntity<byte[]> download(@PathVariable("courseId") Long courseId,
                                    @PathVariable("chapterId") Long chapterId,
                                    @PathVariable("lessonId") Long lessonId,
                                    @PathVariable("id") UUID id) {
        LessonResourceService.Download file = service.download(courseId, chapterId, lessonId, id);
        ContentDisposition disposition = ContentDisposition.attachment()
                .filename(file.filename(), StandardCharsets.UTF_8).build();
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .header("X-Content-Type-Options", "nosniff")
                .cacheControl(CacheControl.noStore())
                .body(file.bytes());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("@courseAccess.canEdit(#courseId)")
    ResponseEntity<Void> delete(@PathVariable("courseId") Long courseId,
                                @PathVariable("chapterId") Long chapterId,
                                @PathVariable("lessonId") Long lessonId,
                                @PathVariable("id") UUID id) {
        service.delete(courseId, chapterId, lessonId, id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/playback")
    ResponseEntity<Resource> playback(@PathVariable("courseId") Long courseId,
                                      @PathVariable("chapterId") Long chapterId,
                                      @PathVariable("lessonId") Long lessonId,
                                      @PathVariable("id") UUID id) {
        var file = service.playback(courseId, chapterId, lessonId, id);
        return ResponseEntity.ok()
                .contentType(file.type())
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                .header("X-Content-Type-Options", "nosniff")
                .header("Content-Security-Policy", "default-src 'none'; sandbox")
                .cacheControl(CacheControl.noStore())
                .body(new ByteArrayResource(file.bytes()));
    }
}
