package com.edulearn.backend.lesson;

import com.edulearn.backend.lesson.LessonDtos.LessonRequest;
import com.edulearn.backend.lesson.LessonDtos.LessonResponse;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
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
@RequestMapping("/api/courses/{courseId}/chapters/{chapterId}/lessons")
public class LessonController {

    private final LessonService service;

    public LessonController(LessonService service) {
        this.service = service;
    }

    @GetMapping
    public List<LessonResponse> findAll(@PathVariable("courseId") Long courseId,
                                       @PathVariable("chapterId") Long chapterId) {
        return service.findAll(courseId, chapterId);
    }

    @GetMapping("/{id}")
    public LessonResponse findById(@PathVariable("courseId") Long courseId,
                                   @PathVariable("chapterId") Long chapterId,
                                   @PathVariable("id") Long id) {
        return service.findById(courseId, chapterId, id);
    }

    @PostMapping
    @PreAuthorize("@courseAccess.canEdit(#courseId)")
    public ResponseEntity<LessonResponse> create(@PathVariable("courseId") Long courseId,
                                                  @PathVariable("chapterId") Long chapterId,
                                                  @Valid @RequestBody LessonRequest request) {
        LessonResponse created = service.create(courseId, chapterId, request);
        URI location = URI.create("/api/courses/" + courseId + "/chapters/" + chapterId + "/lessons/" + created.id());
        return ResponseEntity.created(location).body(created);
    }

    @PutMapping("/{id}")
    @PreAuthorize("@courseAccess.canEdit(#courseId)")
    public LessonResponse update(@PathVariable("courseId") Long courseId,
                                 @PathVariable("chapterId") Long chapterId,
                                 @PathVariable("id") Long id,
                                 @Valid @RequestBody LessonRequest request) {
        return service.update(courseId, chapterId, id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("@courseAccess.canEdit(#courseId)")
    public ResponseEntity<Void> delete(@PathVariable("courseId") Long courseId,
                                       @PathVariable("chapterId") Long chapterId,
                                       @PathVariable("id") Long id) {
        service.delete(courseId, chapterId, id);
        return ResponseEntity.noContent().build();
    }
}
