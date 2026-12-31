import { useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Search, Terminal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { subjects } from '../data/demoCourses';

const publishedSubjects = new Map([
  ['Git en équipe', { subject: 'code', label: 'Développement' }],
  ['SQL pour un catalogue de cours', { subject: 'data', label: 'Bases de données' }],
  ['Construire une interface accessible avec React', { subject: 'design', label: 'Interfaces web' }],
]);

function searchable(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

export function CourseCover({ subject }) {
  const cover = subjects.find((item) => item.id === subject);
  if (!cover) return null;
  return (
    <div className="campus-cover" aria-hidden="true">
      <div className="campus-cover-tile" style={{ backgroundPosition: `${cover.column * 50}% ${cover.row * 100}%` }} />
    </div>
  );
}

function courseSubject(course, demo) {
  if (!demo) return publishedSubjects.get(course.title);
  const subject = subjects.find((entry) => entry.id === course.subject);
  return subject && { subject: subject.id, label: subject.label };
}

function CourseIntro({ demo, featuredCourse, hasCourses }) {
  if (demo) return <header className="campus-intro campus-intro-demo">
    <h1>Cours de démonstration</h1>
    <p>Deux leçons par cours, dont un exercice.</p>
  </header>;

  return <header className={`campus-intro campus-intro-live${featuredCourse ? ' has-exercise' : ''}`}>
    <div className="campus-intro-copy">
      <h1>De la leçon<br />à la pratique</h1>
      <p>Des cours techniques avec des exercices guidés, des vidéos et des quiz corrigés.</p>
      {hasCourses && <a className="campus-button" href="#cours">Explorer les cours <ArrowDown size={18} strokeWidth={1.5} aria-hidden="true" /></a>}
    </div>
    {featuredCourse && <figure className="campus-exercise">
      <figcaption>Extrait du cours <strong>{featuredCourse.title}</strong></figcaption>
      <div className="campus-terminal">
        <div className="campus-terminal-file"><Terminal size={18} strokeWidth={1.5} aria-hidden="true" /> README.md</div>
        <pre className="campus-terminal-code"><code>{'$ git diff --cached\n\n'}<span className="campus-code-before">- npm start</span>{'\n'}<span className="campus-code-after">+ npm run dev</span></code></pre>
      </div>
      <Link className="campus-exercise-link" to={`/cours/${featuredCourse.id}`}>
        Voir la leçon <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
      </Link>
    </figure>}
  </header>;
}

export default function CampusCatalog({ courses, mode, failed = false, onRetry, showAuthoring = false }) {
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('all');
  const searchInput = useRef(null);
  const demo = mode === 'demo';
  const query = searchable(search.trim());
  const filtered = courses?.filter((course) => {
    const label = courseSubject(course, demo)?.label ?? '';
    return (subject === 'all' || course.subject === subject) &&
      searchable(`${course.title} ${course.description} ${label}`).includes(query);
  });

  function resetFilters() {
    setSearch('');
    setSubject('all');
    searchInput.current?.focus();
  }

  return (
    <main className="campus-shell campus-catalog-page">
      <CourseIntro demo={demo} featuredCourse={!demo && courses?.find((course) => course.title === 'Git en équipe')}
        hasCourses={!!courses?.length} />

      {failed && (
        <div className="campus-notice" role="alert">
          <p>Les cours publiés sont temporairement indisponibles.</p>
          <button type="button" className="campus-text-action" onClick={onRetry}>Réessayer</button>
        </div>
      )}
      {!failed && !courses && <p className="campus-notice" role="status">Chargement des cours…</p>}
      {courses?.length === 0 && (
        <div className="campus-notice">
          <p>Aucun cours publié pour le moment.</p>
          {showAuthoring
            ? <Link className="campus-text-action" to="/formateur">Créer ou publier un cours</Link>
            : <Link className="campus-text-action" to="/demo">Essayer les cours de démonstration</Link>}
        </div>
      )}

      {!!courses?.length && (
        <section className={`campus-catalog ${demo ? 'campus-catalog-demo' : 'campus-catalog-live'}`} id="cours"
          aria-labelledby={demo ? undefined : 'published-courses'} aria-label={demo ? 'Catalogue de démonstration' : undefined}>
          {demo && (
            <div className="campus-subjects" role="group" aria-labelledby="campus-subject-heading">
              <p id="campus-subject-heading">Domaines</p>
              <button type="button" aria-pressed={subject === 'all'} onClick={() => setSubject('all')}>
                Tous les domaines
              </button>
              {subjects.map((item) => (
                <button type="button" key={item.id} aria-pressed={subject === item.id}
                  onClick={() => setSubject(item.id)}>{item.label}</button>
              ))}
            </div>
          )}
          <div className="campus-results">
            <div className="campus-toolbar">
              {!demo && <h2 id="published-courses">Cours publiés</h2>}
              <label className="campus-search">
                <Search size={18} strokeWidth={1.5} aria-hidden="true" />
                <input ref={searchInput} type="search" aria-label="Rechercher un cours" placeholder="Rechercher un cours"
                  value={search} onChange={(event) => setSearch(event.target.value)} />
              </label>
              {demo && (
                <select className="campus-subject-select" aria-label="Filtrer par domaine" value={subject}
                  onChange={(event) => setSubject(event.target.value)}>
                  <option value="all">Tous les domaines</option>
                  {subjects.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              )}
              <p className="campus-count" role="status">{filtered.length} cours</p>
            </div>

            {filtered.length === 0 ? (
              <div className="campus-notice">
                <p>Aucun cours ne correspond à ces filtres.</p>
                <button type="button" className="campus-text-action" onClick={resetFilters}>Effacer les filtres</button>
              </div>
            ) : (
              <div className="campus-grid">
                {filtered.map((course) => {
                  const cover = courseSubject(course, demo);
                  return (
                    <Link className={`campus-card${cover ? '' : ' campus-card-text-only'}`} key={course.slug || course.id} aria-labelledby={`course-title-${course.slug || course.id}`}
                      to={demo ? `/demo/${course.slug}` : `/cours/${course.id}`}>
                      <CourseCover subject={cover?.subject} />
                      <div className="campus-card-body">
                        {cover && <p className="campus-label">{cover.label}</p>}
                        {demo ? <h2 id={`course-title-${course.slug}`}>{course.title}</h2>
                          : <h3 id={`course-title-${course.id}`}>{course.title}</h3>}
                        <p className="campus-description">{course.description}</p>
                        {demo && <p className="campus-card-meta">{course.level}</p>}
                      </div>
                      {!demo && <span className="campus-card-arrow"><ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" /></span>}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
