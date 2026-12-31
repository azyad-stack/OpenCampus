package com.edulearn.backend.resource;

import com.edulearn.backend.chapter.ChapterRepository;
import com.edulearn.backend.lesson.LessonRepository;
import java.io.IOException;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
class LessonResourceService {

    private static final Logger log = LoggerFactory.getLogger(LessonResourceService.class);

    private final ChapterRepository chapters;
    private final LessonRepository lessons;
    private final LessonResourceRepository resources;
    private final SupabaseStorage storage;
    private final TransactionTemplate transactions;

    LessonResourceService(ChapterRepository chapters, LessonRepository lessons, LessonResourceRepository resources,
                          SupabaseStorage storage, PlatformTransactionManager transactionManager) {
        this.chapters = chapters;
        this.lessons = lessons;
        this.resources = resources;
        this.storage = storage;
        transactions = new TransactionTemplate(transactionManager);
    }

    List<ResourceResponse> findAll(Long courseId, Long chapterId, Long lessonId) {
        requireLesson(courseId, chapterId, lessonId);
        return resources.findAllByLessonIdOrderByCreatedAtAscIdAsc(lessonId)
                .stream().map(ResourceResponse::from).toList();
    }

    ResourceResponse findById(Long courseId, Long chapterId, Long lessonId, UUID id) {
        requireLesson(courseId, chapterId, lessonId);
        return ResourceResponse.from(requireResource(lessonId, id));
    }

    ResourceResponse upload(Long courseId, Long chapterId, Long lessonId, MultipartFile file) {
        requireLesson(courseId, chapterId, lessonId);
        String filename = filename(file);
        byte[] bytes = readFile(file);
        storage.prepareUpload();

        LessonResource resource = resources.saveAndFlush(new LessonResource(lessonId, filename, bytes.length));
        try {
            return transactions.execute(transaction -> {
                LessonResource locked = lockResource(lessonId, resource.id());
                if (locked.status() != LessonResource.Status.UPLOADING) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Resource upload was cancelled");
                }
                storage.upload(lessonId, locked.id(), bytes);
                locked.markReady();
                return ResourceResponse.from(locked);
            });
        } catch (RuntimeException uploadFailed) {
            try {
                remove(lessonId, resource.id());
            } catch (RuntimeException cleanupFailed) {
                log.warn("Lesson resource {} needs a deletion retry", resource.id());
            }
            throw uploadFailed;
        }
    }

    Download download(Long courseId, Long chapterId, Long lessonId, UUID id) {
        LessonResource resource = availableResource(courseId, chapterId, lessonId, id);
        return new Download(resource.filename(), storage.download(lessonId, id, resource.sizeBytes()));
    }

    Playback playback(Long courseId, Long chapterId, Long lessonId, UUID id) {
        LessonResource resource = availableResource(courseId, chapterId, lessonId, id);
        MediaType type = LessonPlayback.typeOf(resource.filename());
        if (type == null) {
            throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Resource is available as a download");
        }
        return new Playback(type, storage.download(lessonId, id, resource.sizeBytes()));
    }

    private LessonResource availableResource(Long courseId, Long chapterId, Long lessonId, UUID id) {
        requireLesson(courseId, chapterId, lessonId);
        LessonResource resource = requireResource(lessonId, id);
        if (resource.status() != LessonResource.Status.READY) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Resource file is not available");
        }
        return resource;
    }

    void delete(Long courseId, Long chapterId, Long lessonId, UUID id) {
        requireLesson(courseId, chapterId, lessonId);
        requireResource(lessonId, id);
        storage.requireConfigured();
        remove(lessonId, id);
    }

    private void remove(Long lessonId, UUID id) {
        // Commit the deletion state before calling Storage so a failed delete can be retried.
        transactions.executeWithoutResult(transaction -> resources.findLockedByIdAndLessonId(id, lessonId)
                .ifPresent(LessonResource::markDeleting));
        transactions.executeWithoutResult(transaction -> resources.findLockedByIdAndLessonId(id, lessonId)
                .ifPresent(resource -> {
                    storage.delete(lessonId, id);
                    resources.delete(resource);
                }));
    }

    private void requireLesson(Long courseId, Long chapterId, Long lessonId) {
        if (!chapters.existsByIdAndCourseId(chapterId, courseId)
                || !lessons.existsByIdAndChapterId(lessonId, chapterId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Lesson not found");
        }
    }

    private LessonResource requireResource(Long lessonId, UUID id) {
        return resources.findByIdAndLessonId(id, lessonId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found"));
    }

    private LessonResource lockResource(Long lessonId, UUID id) {
        return resources.findLockedByIdAndLessonId(id, lessonId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found"));
    }

    private String filename(MultipartFile file) {
        String original = file.getOriginalFilename();
        String filename = original == null ? "" : StringUtils.getFilename(original.replace('\\', '/')).strip();
        if (filename.isEmpty() || filename.equals(".") || filename.equals("..")
                || filename.length() > 255 || filename.chars().anyMatch(Character::isISOControl)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Provide a valid filename");
        }
        return filename;
    }

    private byte[] readFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File must not be empty");
        }
        if (file.getSize() > SupabaseStorage.MAX_FILE_BYTES) {
            throw new ResponseStatusException(HttpStatus.CONTENT_TOO_LARGE, "File exceeds the 5 MiB upload limit");
        }
        try {
            return file.getBytes();
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Could not read uploaded file");
        }
    }

    record Download(String filename, byte[] bytes) {
    }

    record Playback(MediaType type, byte[] bytes) {
    }
}
