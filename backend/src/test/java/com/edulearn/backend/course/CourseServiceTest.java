package com.edulearn.backend.course;

import com.edulearn.backend.course.CourseDtos.CreateRequest;
import com.edulearn.backend.course.CourseDtos.UpdateRequest;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class CourseServiceTest {

    private final CourseRepository repository = mock(CourseRepository.class);
    private final CourseService service = new CourseService(repository);

    @Test
    void createsDraftCourse() {
        when(repository.save(any(Course.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var result = service.create(new CreateRequest(" Java ", "Learn Java"), 7L);

        assertEquals("Java", result.title());
        assertEquals("Learn Java", result.description());
        assertEquals(CourseStatus.DRAFT, result.status());
        assertNotNull(result.createdAt());
        verify(repository).save(argThat(course -> course.getOwnerId().equals(7L)));
    }

    @Test
    void listsCourses() {
        Course published = new Course("Java", "Learn Java", 7L);
        published.update("Java", "Learn Java", CourseStatus.PUBLISHED);
        when(repository.findByStatusOrderByIdAsc(CourseStatus.PUBLISHED)).thenReturn(List.of(published));

        assertEquals("Java", service.findPublished().getFirst().title());
    }

    @Test
    void updatesCourseAndPublishes() {
        Course course = new Course("Java", "Introduction", 7L);
        when(repository.findById(1L)).thenReturn(Optional.of(course));

        var result = service.update(
                1L, new UpdateRequest("Java Advanced", "More Java", CourseStatus.PUBLISHED));

        assertEquals("Java Advanced", result.title());
        assertEquals(CourseStatus.PUBLISHED, result.status());
    }

    @Test
    void returnsNotFoundForMissingCourse() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        var error = assertThrows(ResponseStatusException.class, () -> service.findById(99L));
        assertEquals(HttpStatus.NOT_FOUND, error.getStatusCode());
    }

    @Test
    void deletesExistingCourse() {
        Course course = new Course("Java", "Learn Java", 7L);
        when(repository.findById(1L)).thenReturn(Optional.of(course));

        service.delete(1L);

        verify(repository).delete(course);
    }
}
