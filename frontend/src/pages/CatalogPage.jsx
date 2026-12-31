import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlayCircle, BookCheck } from 'lucide-react';
import { courseService } from '../api/courseService';

export default function CatalogPage() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const loadCourses = () => courseService.getCourses().then(setCourses);
  useEffect(() => {
    loadCourses();
  }, []);

  const handleEnroll = async (courseId) => {
    await courseService.enrollCourse(courseId);
    await loadCourses();
    navigate(`/cours/${courseId}`);
  };

  const filtered = courses.filter((c) =>
    `${c.titre} ${c.categorie}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page">
      <div className="row-between">
        <h1>Catalogue des Cours</h1>
        <input
          className="search-input"
          placeholder="Rechercher un cours..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid-cards">
        {filtered.map((course) => {
          const allLessons = course.chapitres?.flatMap((ch) => ch.lecons) || [];
          const done = course.completedLessons?.length || 0;
          const pct = allLessons.length ? Math.round((done / allLessons.length) * 100) : 0;

          return (
            <div key={course.id} className="card course-card">
              <span className="badge">{course.categorie}</span>
              <h3>{course.titre}</h3>
              <p className="muted">{course.description}</p>
              <small className="muted">Formateur : {course.formateur}</small>

              {course.enrolled && (
                <div>
                  <div className="progress-wrap">
                    <div className="progress-bar" style={{ width: `${pct}%` }} />
                  </div>
                  <small className="muted">{pct}% complété</small>
                </div>
              )}

              <div style={{ marginTop: 'auto', paddingTop: '0.75rem' }}>
                {course.enrolled ? (
                  <button className="btn btn-primary full" onClick={() => navigate(`/cours/${course.id}`)}>
                    <PlayCircle size={16} /> {done > 0 ? 'Reprendre la dernière leçon' : 'Commencer'}
                  </button>
                ) : (
                  <button className="btn btn-outline full" onClick={() => handleEnroll(course.id)}>
                    <BookCheck size={16} /> S'inscrire au cours
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}