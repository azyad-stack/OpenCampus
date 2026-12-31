package com.edulearn.backend.chapter;

import com.edulearn.backend.chapter.ChapterDtos.ChapterRequest;
import com.edulearn.backend.chapter.ChapterDtos.ChapterResponse;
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
@RequestMapping("/api/courses/{courseId}/chapters")
public class ChapterController {

    private final ChapterService service;

    public ChapterController(ChapterService service) {
        this.service = service;
    }

    @GetMapping
    public List<ChapterResponse> findAll(@PathVariable("courseId") Long courseId) {
        return service.findAll(courseId);
    }

    @GetMapping("/{id}")
    public ChapterResponse findById(@PathVariable("courseId") Long courseId,
                                   @PathVariable("id") Long id) {
        return service.findById(courseId, id);
    }

    @PostMapping
    @PreAuthorize("@courseAccess.canEdit(#courseId)")
    public ResponseEntity<ChapterResponse> create(@PathVariable("courseId") Long courseId,
                                                  @Valid @RequestBody ChapterRequest request) {
        ChapterResponse created = service.create(courseId, request);
        URI location = URI.create("/api/courses/" + courseId + "/chapters/" + created.id());
        return ResponseEntity.created(location).body(created);
    }

    @PutMapping("/{id}")
    @PreAuthorize("@courseAccess.canEdit(#courseId)")
    public ChapterResponse update(@PathVariable("courseId") Long courseId,
                                 @PathVariable("id") Long id,
                                 @Valid @RequestBody ChapterRequest request) {
        return service.update(courseId, id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("@courseAccess.canEdit(#courseId)")
    public ResponseEntity<Void> delete(@PathVariable("courseId") Long courseId,
                                       @PathVariable("id") Long id) {
        service.delete(courseId, id);
        return ResponseEntity.noContent().build();
    }
}
