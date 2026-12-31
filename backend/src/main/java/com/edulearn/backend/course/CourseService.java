package com.edulearn.backend.course;

import com.edulearn.backend.account.Account;
import com.edulearn.backend.course.CourseDtos.CourseResponse;
import com.edulearn.backend.course.CourseDtos.CreateRequest;
import com.edulearn.backend.course.CourseDtos.UpdateRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class CourseService {

    private final CourseRepository repository;

    public CourseService(CourseRepository repository) {
        this.repository = repository;
    }

    public List<CourseResponse> findPublished() {
        return repository.findByStatusOrderByIdAsc(CourseStatus.PUBLISHED).stream().map(CourseResponse::from).toList();
    }

    public List<CourseResponse> findManaged(Account account) {
        var courses = account.role() == Account.Role.ADMIN
                ? repository.findAll(Sort.by("id")) : repository.findByOwnerIdOrderByIdAsc(account.id());
        return courses.stream().map(CourseResponse::from).toList();
    }

    public CourseResponse findById(Long id) {
        return CourseResponse.from(requireCourse(id));
    }

    @Transactional
    public CourseResponse create(CreateRequest request, Long ownerId) {
        Course course = new Course(request.title(), request.description(), ownerId);
        return CourseResponse.from(repository.save(course));
    }

    @Transactional
    public CourseResponse update(Long id, UpdateRequest request) {
        Course course = requireCourse(id);
        course.update(request.title(), request.description(), request.status());
        return CourseResponse.from(course);
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(requireCourse(id));
    }

    private Course requireCourse(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Course not found"));
    }
}
