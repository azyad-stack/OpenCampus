import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getLessonExtras, getPublishedCourse } from '../api/liveCourses';
import LiveQuizPanel from '../components/LiveQuizPanel';
import CourseSyllabus from '../components/CourseSyllabus';
import LessonContent from '../components/LessonContent';

export default function LiveCoursePage() {
  const { id } = useParams();
  return <Course key={id} id={id} />;
}

function Course({ id }) {
  const [course, setCourse] = useState(null);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const controller = new AbortController();
    getPublishedCourse(id, controller.signal)
      .then((data) => { if (!controller.signal.aborted) setCourse(data); })
      .catch((failure) => {
        if (!controller.signal.aborted) {
          setError([401, 403, 404].includes(failure.status) ? 'Cours indisponible.' : 'Impossible de charger le cours.');
        }
      });
    return () => controller.abort();
  }, [id]);

  if (error) return <main className="campus-shell campus-detail"><p role="alert">{error}</p><Link className="campus-text-action" to="/catalogue">Retour aux cours publiés</Link></main>;
  if (!course) return <main className="campus-shell campus-detail"><p role="status">Chargement du cours…</p></main>;

  const lessonId = searchParams.get('lecon');
  const chapter = course.chapters.find((item) => item.lessons.some((lesson) => String(lesson.id) === lessonId))
    ?? course.chapters.find((item) => item.lessons.length > 0);
  const lesson = chapter?.lessons.find((item) => String(item.id) === lessonId) ?? chapter?.lessons[0];
  const lessons = course.chapters.flatMap((item) => item.lessons);

  return (
    <main className="campus-shell campus-detail">
      <Link className="campus-back" to="/catalogue"><ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" /> Cours publiés</Link>
      <header className="campus-course-header">
        <div>
          <h1>{course.title}</h1>
          <p>{course.description}</p>
        </div>
      </header>
      <div className="campus-reader">
        <CourseSyllabus>
          {course.chapters.map((chapter) => (
            <section key={chapter.id}>
              <h3>{chapter.title}</h3>
              <ol>
                {chapter.lessons.map((item, index) => (
                  <li key={item.id}>
                    <button type="button" aria-current={lesson?.id === item.id ? 'step' : undefined}
                      className="campus-lesson-link" onClick={() => setSearchParams({ lecon: item.id })}>
                      <span aria-hidden="true">{index + 1}</span>{item.title}
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </CourseSyllabus>
        {lesson ? (
          <Lesson key={lesson.id} courseId={course.id}
            chapterId={chapter.id} lesson={lesson} index={lessons.indexOf(lesson) + 1} total={lessons.length} />
        ) : <p className="campus-notice">Aucune leçon disponible dans ce cours.</p>}
      </div>
    </main>
  );
}

function Lesson({ courseId, chapterId, lesson, index, total }) {
  const [extras, setExtras] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getLessonExtras(courseId, chapterId, lesson.id, controller.signal)
      .then(setExtras)
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [courseId, chapterId, lesson.id]);

  return (
    <div className="stack">
      <article className="campus-lesson">
        <p className="campus-label">Leçon {index} sur {total}</p>
        <h2>{lesson.title}</h2>
        <LessonContent content={lesson.content} media={extras?.resources.length ? <LessonVideos resources={extras.resources} /> : null} />
        {!!extras?.resources.length && <LessonDownloads resources={extras.resources} />}
      </article>
      {error && <p className="alert alert-error" role="alert">Impossible de charger les ressources et les quiz.</p>}
      {!error && !extras && <p role="status">Chargement des ressources et des quiz...</p>}
      {extras?.quizzes.map((quiz) => <LiveQuizPanel key={quiz.id} summary={quiz} />)}
    </div>
  );
}

function mediaStem(resource) {
  return resource.filename.slice(0, resource.filename.lastIndexOf('.'));
}

function LessonVideos({ resources }) {
  const videos = resources.filter((resource) => resource.playbackType === 'video/mp4');
  const captions = resources.filter((resource) => resource.playbackType === 'text/vtt');
  return videos.map((video) => {
    const title = mediaStem(video);
    const track = captions.find((item) => mediaStem(item).toLowerCase() === title.toLowerCase());
    return <LessonVideo key={video.id} title={title} video={video} track={track} />;
  });
}

function LessonVideo({ title, video, track }) {
  const [failed, setFailed] = useState(false);
  return <figure className="campus-lesson-video">
    <figcaption>{title}</figcaption>
    <video controls playsInline preload="metadata" aria-label={title} src={video.playbackUrl}
      onError={() => setFailed(true)}>
      {track && <track src={track.playbackUrl} srcLang="fr" label="Français" kind="captions" default />}
    </video>
    {failed && <p role="status">La vidéo ne peut pas être lue ici. <a href={video.downloadUrl} download>Télécharger la vidéo</a></p>}
  </figure>;
}

function LessonDownloads({ resources }) {
  const videoNames = new Set(resources.filter((item) => item.playbackType === 'video/mp4')
    .map((item) => mediaStem(item).toLowerCase()));
  const downloads = resources.filter((item) => item.playbackType !== 'video/mp4'
    && !(item.playbackType === 'text/vtt' && videoNames.has(mediaStem(item).toLowerCase())));
  if (!downloads.length) return null;
  return <div className="campus-lesson-downloads">
    <h3>Ressources</h3>
    <ul>
      {downloads.map((resource) => <li key={resource.id}><a href={resource.downloadUrl} download>{resource.filename}</a></li>)}
    </ul>
  </div>;
}
