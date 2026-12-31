import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ReactPlayer from 'react-player';
import { Award, CheckCircle2, FileText } from 'lucide-react';
import { courseService } from '../api/courseService';
import { useAuth } from '../context/AuthContext';
import QuizPanel from '../components/QuizPanel';
import CourseChat from '../components/CourseChat';
import CourseForum from '../components/CourseForum';

export default function CoursePlayerPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [tab, setTab] = useState('quiz');

  const fetchCourse = async (selectInitial = false) => {
    const data = await courseService.getCourseById(id);
    setCourse(data);
    if (data && selectInitial) {
      const allLessons = data.chapitres?.flatMap((ch) => ch.lecons) || [];
      const resumed = allLessons.find((l) => l.id === data.lastLeconId) || allLessons[0];
      setActiveLesson(resumed || null);
    }
  };

  useEffect(() => {
    fetchCourse(true);
  }, [id]);

  if (!course) return <div className="page">Chargement du cours...</div>;

  const allLessons = course.chapitres?.flatMap((ch) => ch.lecons) || [];
  const completedIds = course.completedLessons || [];
  const progressPct = allLessons.length ? Math.round((completedIds.length / allLessons.length) * 100) : 0;
  const canDownloadCert = progressPct === 100 && course.quizPassed;

  const handleMarkComplete = async () => {
    if (!activeLesson) return;
    await courseService.updateProgress(course.id, activeLesson.id, true, activeLesson.dureeMinutes || 10);
    await fetchCourse(false);
  };

  return (
    <div className="page">
      <div className="row-between">
        <div>
          <h1>{course.titre}</h1>
          <p className="muted">
            Progression : {progressPct}% ({completedIds.length}/{allLessons.length} leçons)
          </p>
        </div>
        <button
          className="btn btn-success"
          disabled={!canDownloadCert}
          title={canDownloadCert ? 'Télécharger le certificat PDF' : 'Terminez 100% des leçons et validez le quiz'}
          onClick={() => courseService.downloadCertificate(course.id, course.titre, user.nom)}
        >
          <Award size={18} /> Télécharger Certificat PDF
        </button>
      </div>

      <div className="player-layout">
        <div className="stack">
          {activeLesson && (
            <div className="card">
              <h3>{activeLesson.titre}</h3>
              <div className="video-wrapper">
                <ReactPlayer url={activeLesson.mediaUrl} controls width="100%" height="360px" />
              </div>
              <div className="row-between" style={{ marginTop: '1rem' }}>
                {activeLesson.pdfUrl ? (
                  <a className="btn btn-outline" href={activeLesson.pdfUrl} target="_blank" rel="noreferrer">
                    <FileText size={16} /> Support PDF / Slides
                  </a>
                ) : (
                  <span />
                )}
                <button className="btn btn-primary" onClick={handleMarkComplete}>
                  <CheckCircle2 size={16} />
                  {completedIds.includes(activeLesson.id) ? 'Leçon terminée' : 'Marquer comme terminée'}
                </button>
              </div>
            </div>
          )}

          <div className="tabs">
            <button className={tab === 'quiz' ? 'active' : ''} onClick={() => setTab('quiz')}>
              Quiz
            </button>
            <button className={tab === 'chat' ? 'active' : ''} onClick={() => setTab('chat')}>
              Chat Temps Réel
            </button>
            <button className={tab === 'forum' ? 'active' : ''} onClick={() => setTab('forum')}>
              Forum
            </button>
          </div>

          {tab === 'quiz' && (
            <QuizPanel courseId={course.id} questions={course.quiz} onPassed={() => fetchCourse(false)} />
          )}
          {tab === 'chat' && <CourseChat courseId={course.id} />}
          {tab === 'forum' && <CourseForum courseId={course.id} />}
        </div>

        <aside className="card">
          <h3>Programme du cours</h3>
          {course.chapitres?.map((ch) => (
            <div key={ch.id} className="chapter-block">
              <h4>{ch.titre}</h4>
              {ch.lecons.map((lec) => {
                const done = completedIds.includes(lec.id);
                return (
                  <button
                    key={lec.id}
                    className={`lesson-btn ${activeLesson?.id === lec.id ? 'selected' : ''}`}
                    onClick={() => setActiveLesson(lec)}
                  >
                    <span>
                      {done ? '✅' : '▶️'} {lec.titre}
                    </span>
                    <small>{lec.dureeMinutes}m</small>
                  </button>
                );
              })}
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}