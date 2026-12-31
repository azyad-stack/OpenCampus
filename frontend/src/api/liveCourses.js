import { ApiError, request } from './liveApi';

const coursesUrl = '/api/courses';
const courseUrl = (id) => `${coursesUrl}/${encodeURIComponent(id)}`;
const chaptersUrl = (courseId) => `${courseUrl(courseId)}/chapters`;
const chapterUrl = (courseId, chapterId) => `${chaptersUrl(courseId)}/${encodeURIComponent(chapterId)}`;
const lessonsUrl = (courseId, chapterId) => `${chapterUrl(courseId, chapterId)}/lessons`;
const lessonUrl = (courseId, chapterId, lessonId) => `${lessonsUrl(courseId, chapterId)}/${encodeURIComponent(lessonId)}`;
function downloadable(url, resource) {
  const path = `${url}/resources/${resource.id}`;
  return { ...resource, downloadUrl: `${path}/download`, playbackUrl: resource.playbackType ? `${path}/playback` : null };
}

export async function getCatalog(signal) {
  const courses = await request(coursesUrl, { signal });
  return courses.filter((course) => course.status === 'PUBLISHED');
}

export async function getPublishedCourse(id, signal) {
  const course = await request(courseUrl(id), { signal });
  if (course.status !== 'PUBLISHED') throw new ApiError(404);

  return loadCourseContent(course, signal);
}

async function loadCourseContent(course, signal) {
  const chapters = await request(chaptersUrl(course.id), { signal });
  return {
    ...course,
    chapters: await Promise.all(chapters.map(async (chapter) => ({
      ...chapter,
      lessons: await request(lessonsUrl(course.id, chapter.id), { signal }),
    }))),
  };
}

export const courseAuthoring = {
  list: (signal) => request(`${coursesUrl}/mine`, { signal }),
  async getCourse(id, signal) {
    return loadCourseContent(await request(courseUrl(id), { signal }), signal);
  },
  createCourse: (body) => request(coursesUrl, { body }),
  updateCourse: (id, body) => request(courseUrl(id), { method: 'PUT', body }),
  createChapter: (id, body) => request(chaptersUrl(id), { body }),
  updateChapter: (id, chapterId, body) => request(chapterUrl(id, chapterId), { method: 'PUT', body }),
  createLesson: (id, chapterId, body) => request(lessonsUrl(id, chapterId), { body }),
  getLesson: (id, chapterId, lessonId, signal) => request(lessonUrl(id, chapterId, lessonId), { signal }),
  updateLesson: (id, chapterId, lessonId, body) => request(lessonUrl(id, chapterId, lessonId), { method: 'PUT', body }),
  async uploadResource(id, chapterId, lessonId, body) {
    const url = lessonUrl(id, chapterId, lessonId);
    return downloadable(url, await request(`${url}/resources`, { body }));
  },
  createQuiz: (id, chapterId, lessonId, body) => request(`${lessonUrl(id, chapterId, lessonId)}/quizzes`, { body }),
};

export async function getLessonExtras(courseId, chapterId, lessonId, signal) {
  const url = lessonUrl(courseId, chapterId, lessonId);
  const [resources, quizzes] = await Promise.all([
    request(`${url}/resources`, { signal }),
    request(`${url}/quizzes`, { signal }),
  ]);
  return {
    resources: resources.filter((resource) => resource.status === 'READY')
      .map((resource) => downloadable(url, resource)),
    quizzes: quizzes.map((quiz) => ({ ...quiz, url: `${url}/quizzes/${quiz.id}` })),
  };
}

export function getQuiz(url, signal) {
  return request(url, { signal });
}

export function submitAttempt(quizUrl, quizVersion, answers) {
  return request(`${quizUrl}/attempts`, { body: { quizVersion, answers } });
}

export async function issueCertificate(quizUrl, attemptId) {
  const url = `${quizUrl}/attempts/${attemptId}/certificate`;
  await request(url, { method: 'POST' });
  return `${url}/pdf`;
}
