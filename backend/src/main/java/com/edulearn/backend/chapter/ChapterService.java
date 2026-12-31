package com.edulearn.backend.chapter;

import com.edulearn.backend.course.CourseRepository;
import com.edulearn.backend.chapter.ChapterDtos.ChapterRequest;
import com.edulearn.backend.chapter.ChapterDtos.ChapterResponse;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class ChapterService {

    private final CourseRepository courseRepository;
    private final ChapterRepository repository;

    public ChapterService(CourseRepository courseRepository, ChapterRepository repository) {
        this.courseRepository = courseRepository;
        this.repository = repository;
    }

    public List<ChapterResponse> findAll(Long courseId) {
        requireCourse(courseId);
        return repository.findAllByCourseIdOrderByPositionAscIdAsc(courseId)
                .stream()
                .map(ChapterResponse::from)
                .toList();
    }

    public ChapterResponse findById(Long courseId, Long id) {
        return ChapterResponse.from(requireChapter(courseId, id));
    }

    @Transactional
    public ChapterResponse create(Long courseId, ChapterRequest request) {
        requireCourse(courseId);
        Chapter chapter = new Chapter(courseId, request.title(), request.position());
        return ChapterResponse.from(repository.save(chapter));
    }

    @Transactional
    public ChapterResponse update(Long courseId, Long id, ChapterRequest request) {
        Chapter chapter = requireChapter(courseId, id);
        chapter.update(request.title(), request.position());
        return ChapterResponse.from(chapter);
    }

    @Transactional
    public void delete(Long courseId, Long id) {
        repository.delete(requireChapter(courseId, id));
    }

    private Chapter requireChapter(Long courseId, Long id) {
        return repository.findByIdAndCourseId(id, courseId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Chapter not found"));
    }

    private void requireCourse(Long courseId) {
        if (!courseRepository.existsById(courseId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found");
        }
    }
}
