import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CourseCover } from '../components/CampusCatalog';
import CourseSyllabus from '../components/CourseSyllabus';
import LessonContent from '../components/LessonContent';
import { demoCourses, subjects } from '../data/demoCourses';

export default function DemoCoursePage() {
  const { slug } = useParams();
  const course = demoCourses.find((item) => item.slug === slug);
  if (!course) return <main className="campus-shell campus-detail"><h1>Cours introuvable</h1><Link to="/demo">Retour aux cours de démonstration</Link></main>;
  return <DemoLessonReader key={slug} course={course} />;
}

function DemoLessonReader({ course }) {
  const [selected, setSelected] = useState(0);
  const lessonHeading = useRef(null);
  const focusNextLesson = useRef(false);
  const lesson = course.lessons[selected];
  const label = subjects.find((item) => item.id === course.subject).label;

  useEffect(() => {
    if (focusNextLesson.current) {
      focusNextLesson.current = false;
      lessonHeading.current?.focus();
    }
  }, [selected]);

  return (
    <main className="campus-shell campus-detail">
      <Link className="campus-back" to="/demo"><ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" /> Cours de démonstration</Link>
      <header className="campus-course-header">
        <div>
          <p className="campus-label">{label}</p>
          <h1>{course.title}</h1>
          <p>{course.description}</p>
        </div>
        <CourseCover subject={course.subject} />
      </header>
      <div className="campus-reader">
        <CourseSyllabus>
          <ol>
            {course.lessons.map((item, index) => (
              <li key={item.title}>
                <button className="campus-lesson-link" type="button" aria-current={selected === index ? 'step' : undefined}
                  onClick={() => setSelected(index)}><span aria-hidden="true">{index + 1}</span>{item.title}</button>
              </li>
            ))}
          </ol>
        </CourseSyllabus>
        <article className="campus-lesson">
          <p className="campus-label">Leçon {selected + 1} sur {course.lessons.length}</p>
          <h2 ref={lessonHeading} tabIndex={-1}>{lesson.title}</h2>
          <LessonContent content={`## ${selected === 0 ? 'Comprendre' : 'Exercice'}\n\n${lesson.content}`} />
          {selected < course.lessons.length - 1 && (
            <button className="campus-button" type="button" onClick={() => {
              focusNextLesson.current = true;
              setSelected(selected + 1);
            }}>
              Leçon suivante <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          )}
        </article>
      </div>
    </main>
  );
}
