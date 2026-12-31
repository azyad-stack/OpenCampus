package com.edulearn.backend.lesson;

import com.edulearn.backend.chapter.ChapterRepository;
import com.edulearn.backend.lesson.LessonDtos.LessonRequest;
import com.edulearn.backend.lesson.LessonDtos.LessonResponse;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class LessonService {

    private final ChapterRepository chapterRepository;
    private final LessonRepository repository;

    public LessonService(ChapterRepository chapterRepository, LessonRepository repository) {
        this.chapterRepository = chapterRepository;
        this.repository = repository;
    }

    public List<LessonResponse> findAll(Long courseId, Long chapterId) {
        requireChapter(courseId, chapterId);
        return repository.findAllByChapterIdOrderByPositionAscIdAsc(chapterId)
                .stream()
                .map(LessonResponse::from)
                .toList();
    }

    public LessonResponse findById(Long courseId, Long chapterId, Long id) {
        return LessonResponse.from(requireLesson(courseId, chapterId, id));
    }

    @Transactional
    public LessonResponse create(Long courseId, Long chapterId, LessonRequest request) {
        requireChapter(courseId, chapterId);
        Lesson lesson = new Lesson(chapterId, request.title(), request.content(), request.position());
        return LessonResponse.from(repository.save(lesson));
    }

    @Transactional
    public LessonResponse update(Long courseId, Long chapterId, Long id, LessonRequest request) {
        Lesson lesson = requireLesson(courseId, chapterId, id);
        lesson.update(request.title(), request.content(), request.position());
        return LessonResponse.from(lesson);
    }

    @Transactional
    public void delete(Long courseId, Long chapterId, Long id) {
        repository.delete(requireLesson(courseId, chapterId, id));
    }

    private Lesson requireLesson(Long courseId, Long chapterId, Long id) {
        requireChapter(courseId, chapterId);
        return repository.findByIdAndChapterId(id, chapterId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lesson not found"));
    }

    private void requireChapter(Long courseId, Long chapterId) {
        if (!chapterRepository.existsByIdAndCourseId(chapterId, courseId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Chapter not found");
        }
    }
}
