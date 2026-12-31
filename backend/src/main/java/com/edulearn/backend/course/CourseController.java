package com.edulearn.backend.course;

import com.edulearn.backend.account.Accounts;
import com.edulearn.backend.course.CourseDtos.CourseResponse;
import com.edulearn.backend.course.CourseDtos.CreateRequest;
import com.edulearn.backend.course.CourseDtos.UpdateRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService service;
    private final Accounts accounts;

    public CourseController(CourseService service, Accounts accounts) {
        this.service = service;
        this.accounts = accounts;
    }

    @GetMapping
    public List<CourseResponse> findAll() {
        return service.findPublished();
    }

    @GetMapping("/mine")
    @PreAuthorize("@courseAccess.canAuthor()")
    public List<CourseResponse> managed() {
        return service.findManaged(accounts.requireCurrent());
    }

    @GetMapping("/{id}")
    @PreAuthorize("@courseAccess.canRead(#id)")
    public CourseResponse findById(@PathVariable("id") Long id) {
        return service.findById(id);
    }

    @PostMapping
    @PreAuthorize("@courseAccess.canAuthor()")
    public ResponseEntity<CourseResponse> create(@Valid @RequestBody CreateRequest request) {
        CourseResponse created = service.create(request, accounts.requireCurrent().id());
        return ResponseEntity.created(URI.create("/api/courses/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    @PreAuthorize("@courseAccess.canEdit(#id)")
    public CourseResponse update(@PathVariable("id") Long id,
                                 @Valid @RequestBody UpdateRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("@courseAccess.canEdit(#id)")
    public ResponseEntity<Void> delete(@PathVariable("id") Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
