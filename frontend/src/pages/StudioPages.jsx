import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../api/liveApi';
import { courseAuthoring, getLessonExtras } from '../api/liveCourses';

function useStudioData(load) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal)
      .then((value) => { if (!controller.signal.aborted) setData(value); })
      .catch((failure) => { if (!controller.signal.aborted) setError(failure); });
    return () => controller.abort();
  }, [load, attempt]);

  function retry() {
    setError(null);
    setAttempt((previous) => previous + 1);
  }

  return { data, setData, error, retry };
}

function StudioLoad({ error, retry }) {
  if (!error) return <p role="status">Chargement…</p>;
  if (error.status === 403) return <p role="alert">Votre compte ne peut pas gérer ce contenu.</p>;
  if (error.status === 404) return <p role="alert">Ce contenu est introuvable.</p>;
  return <div role="alert">
    <p>Impossible de charger le contenu.</p>
    <button className="campus-text-action" type="button" onClick={retry}>Réessayer</button>
  </div>;
}

function formText(data, field) {
  const value = data.get(field).trim();
  if (!value) throw new FormInputError('Remplissez les champs obligatoires.');
  return value;
}

function StudioForm({ label, onSave, reset = false, children }) {
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setPending(true);
    setFeedback(null);
    try {
      await onSave(data);
      if (reset) form.reset();
      setFeedback({ text: 'Enregistré.' });
    } catch (error) {
      let text = 'Enregistrement impossible. Réessayez.';
      if (error instanceof ApiError && error.status === 400) text = 'Vérifiez les valeurs saisies.';
      if (error instanceof ApiError && error.status === 403) text = 'Votre compte ne peut pas enregistrer cette modification.';
      if (error instanceof ApiError && error.status === 413) text = 'Le fichier dépasse la limite de 5 Mio.';
      if (error instanceof FormInputError) text = error.message;
      setFeedback({ text, failed: true });
    } finally {
      setPending(false);
    }
  }

  return <form className="studio-form" aria-label={label} onSubmit={submit}>
    <fieldset className="studio-fields" disabled={pending}>
      {children}
      <button type="submit" className="btn btn-primary">{pending ? 'Enregistrement…' : label}</button>
    </fieldset>
    {feedback && <p className={feedback.failed ? 'alert alert-error' : 'muted'} role={feedback.failed ? 'alert' : 'status'}>{feedback.text}</p>}
  </form>;
}

class FormInputError extends Error {}

function TitleField({ value }) {
  return <label>Titre<input name="title" defaultValue={value} required maxLength={200} /></label>;
}

function PositionField({ value }) {
  return <label>Position<input name="position" type="number" min={1} max={2147483647} defaultValue={value} required /></label>;
}

function LessonBodyField({ value, rows }) {
  const hint = useId();
  return <>
    <label>Contenu<textarea name="content" rows={rows} defaultValue={value} aria-describedby={hint} required /></label>
    <small id={hint} className="muted">Le Markdown accepte les listes, tableaux et blocs de code. Utilisez <code>## Objectif</code>, <code>## Exercice</code> et <code>## Correction</code> pour structurer votre leçon.</small>
  </>;
}

function descriptionFields(data) {
  return { title: formText(data, 'title'), description: formText(data, 'description') };
}

function contentFields(data) {
  return { title: formText(data, 'title'), content: formText(data, 'content') };
}

export function StudioIndex() {
  const navigate = useNavigate();
  const courses = useStudioData(courseAuthoring.list);

  return <main className="campus-shell campus-detail studio">
    <h1>Espace auteur</h1>
    <div className="studio-grid">
      <section className="studio-section">
        <h2>Cours existants</h2>
        {!courses.data && <StudioLoad {...courses} />}
        {courses.data?.length === 0 && <p>Aucun cours enregistré.</p>}
        {!!courses.data?.length && <ul className="studio-list">
          {courses.data.map((course) => <li key={course.id}>
            <Link to={`/formateur/${course.id}`}>{course.title}</Link>
            <span>{course.status === 'PUBLISHED' ? 'Publié' : 'Brouillon'}</span>
          </li>)}
        </ul>}
      </section>
      <section className="studio-section">
        <h2>Nouveau cours</h2>
        <StudioForm label="Créer le brouillon" onSave={async (data) => {
          const course = await courseAuthoring.createCourse(descriptionFields(data));
          navigate(`/formateur/${course.id}`);
        }}>
          <TitleField />
          <label>Description<textarea name="description" rows={3} required /></label>
        </StudioForm>
      </section>
    </div>
  </main>;
}

export function StudioCourseRoute() {
  const { courseId } = useParams();
  return <StudioCourse key={courseId} id={courseId} />;
}

function StudioCourse({ id }) {
  const load = useCallback((signal) => courseAuthoring.getCourse(id, signal), [id]);
  const course = useStudioData(load);

  function saveChapter(chapter) {
    course.setData((current) => {
      const existing = current.chapters.find((item) => item.id === chapter.id);
      const chapters = [...current.chapters.filter((item) => item.id !== chapter.id), {
        ...chapter, lessons: existing?.lessons ?? [],
      }];
      return { ...current, chapters: chapters.sort((a, b) => a.position - b.position || a.id - b.id) };
    });
  }

  return <main className="campus-shell campus-detail studio">
    <Link className="campus-back" to="/formateur">Retour à l’espace auteur</Link>
    {!course.data ? <StudioLoad {...course} /> : <>
      <h1>{course.data.title}</h1>
      <div className="studio-grid">
        <section className="studio-section">
          <h2>Programme</h2>
          {course.data.chapters.length === 0 && <p>Ajoutez un chapitre pour créer votre première leçon.</p>}
          {course.data.chapters.map((chapter) => <ChapterEditor key={chapter.id} chapter={chapter}
            courseId={id} onSaved={saveChapter} />)}
          <StudioForm label="Ajouter un chapitre" reset onSave={async (data) => {
            const position = Math.max(0, ...course.data.chapters.map((item) => item.position)) + 1;
            saveChapter(await courseAuthoring.createChapter(id, { title: formText(data, 'title'), position }));
          }}>
            <TitleField />
          </StudioForm>
        </section>

        <section className="studio-section">
          <h2>Présentation et publication</h2>
          <StudioForm label="Enregistrer le cours" onSave={async (data) => {
            const saved = await courseAuthoring.updateCourse(id, { ...descriptionFields(data), status: data.get('status') });
            course.setData((current) => ({ ...current, ...saved }));
          }}>
            <TitleField value={course.data.title} />
            <label>Description<textarea name="description" rows={4} defaultValue={course.data.description} required /></label>
            <label>Statut<select name="status" defaultValue={course.data.status}>
              <option value="DRAFT">Brouillon</option>
              <option value="PUBLISHED" disabled={course.data.status !== 'PUBLISHED' && !course.data.chapters.some((chapter) => chapter.lessons.length)}>Publié</option>
            </select></label>
            {!course.data.chapters.some((chapter) => chapter.lessons.length) && <p className="muted">Ajoutez une leçon pour publier le cours.</p>}
          </StudioForm>
          {course.data.status === 'PUBLISHED' && <Link className="campus-text-action" to={`/cours/${id}`}>Voir le cours publié</Link>}
        </section>
      </div>
    </>}
  </main>;
}

function ChapterEditor({ chapter, courseId, onSaved }) {
  const navigate = useNavigate();
  const base = `/formateur/${courseId}/chapitres/${chapter.id}/lecons`;

  return <section className="studio-chapter">
    <h3>{chapter.title}</h3>
    {chapter.lessons.length > 0 && <ol className="studio-list">
      {chapter.lessons.map((lesson) => <li key={lesson.id}><Link to={`${base}/${lesson.id}`}>{lesson.title}</Link></li>)}
    </ol>}
    <details>
      <summary>Modifier le chapitre</summary>
      <StudioForm label="Enregistrer le chapitre" onSave={async (data) => {
        onSaved(await courseAuthoring.updateChapter(courseId, chapter.id, {
          title: formText(data, 'title'), position: Number(data.get('position')),
        }));
      }}>
        <TitleField value={chapter.title} />
        <PositionField value={chapter.position} />
      </StudioForm>
    </details>
    <details>
      <summary>Nouvelle leçon</summary>
      <StudioForm label="Créer la leçon" onSave={async (data) => {
        const position = Math.max(0, ...chapter.lessons.map((item) => item.position)) + 1;
        const lesson = await courseAuthoring.createLesson(courseId, chapter.id, { ...contentFields(data), position });
        navigate(`${base}/${lesson.id}`);
      }}>
        <TitleField />
        <LessonBodyField rows={4} />
      </StudioForm>
    </details>
  </section>;
}

export function StudioLessonRoute() {
  const { courseId, chapterId, lessonId } = useParams();
  return <StudioLesson key={`${courseId}/${chapterId}/${lessonId}`} {...{ courseId, chapterId, lessonId }} />;
}

function StudioLesson({ courseId, chapterId, lessonId }) {
  const load = useCallback(async (signal) => {
    const [lesson, extras] = await Promise.all([
      courseAuthoring.getLesson(courseId, chapterId, lessonId, signal),
      getLessonExtras(courseId, chapterId, lessonId, signal),
    ]);
    return { lesson, ...extras };
  }, [courseId, chapterId, lessonId]);
  const state = useStudioData(load);

  return <main className="campus-shell campus-detail studio">
    <Link className="campus-back" to={`/formateur/${courseId}`}>Retour au programme</Link>
    {!state.data ? <StudioLoad {...state} /> : <>
      <h1>{state.data.lesson.title}</h1>
      <div className="studio-grid">
        <section className="studio-section">
          <h2>Contenu de la leçon</h2>
          <StudioForm label="Enregistrer la leçon" onSave={async (data) => {
            const position = Number(data.get('position'));
            const lesson = await courseAuthoring.updateLesson(courseId, chapterId, lessonId, { ...contentFields(data), position });
            state.setData((current) => ({ ...current, lesson }));
          }}>
            <TitleField value={state.data.lesson.title} />
            <PositionField value={state.data.lesson.position} />
            <LessonBodyField rows={9} value={state.data.lesson.content} />
          </StudioForm>
        </section>
        <div>
          <section className="studio-section">
            <h2>Ressources</h2>
            <p className="muted">Les vidéos MP4 sont lisibles dans la leçon. Utilisez le même nom pour la vidéo et son fichier de sous-titres .vtt.</p>
            {state.data.resources.length > 0 && <ul className="studio-list">
              {state.data.resources.map((resource) => <li key={resource.id}><a href={resource.downloadUrl} download>{resource.filename}</a></li>)}
            </ul>}
            <StudioForm label="Téléverser le fichier" reset onSave={async (data) => {
              const file = data.get('file');
              if (!file.size || file.size > 5 * 1024 * 1024) throw new FormInputError('Choisissez un fichier entre 1 octet et 5 Mio.');
              const resource = await courseAuthoring.uploadResource(courseId, chapterId, lessonId, data);
              state.setData((current) => ({ ...current, resources: [...current.resources, resource] }));
            }}>
              <label>Fichier (5 Mio maximum)<input name="file" type="file" required /></label>
            </StudioForm>
          </section>
          <section className="studio-section">
            <h2>Quiz</h2>
            {state.data.quizzes.length > 0 && <ul className="studio-list">
              {state.data.quizzes.map((quiz) => <li key={quiz.id}>{quiz.title}</li>)}
            </ul>}
            <QuizEditor onCreate={async (payload) => {
              const quiz = await courseAuthoring.createQuiz(courseId, chapterId, lessonId, payload);
              state.setData((current) => ({ ...current, quizzes: [...current.quizzes, quiz] }));
            }} />
          </section>
        </div>
      </div>
    </>}
  </main>;
}

function QuizEditor({ onCreate }) {
  const nextQuestion = useRef(1);
  const [questions, setQuestions] = useState([0]);

  return <details>
    <summary>Nouveau quiz</summary>
    <StudioForm label="Créer le quiz" reset onSave={async (data) => {
      const items = questions.map((id) => {
        const options = data.getAll(`options-${id}`).map((value) => value.trim());
        if (options.some((value) => !value) || new Set(options).size !== options.length) {
          throw new FormInputError('Renseignez des réponses différentes pour chaque question.');
        }
        return {
          prompt: formText(data, `prompt-${id}`), points: Number(data.get(`points-${id}`)),
          options, correctOptionIndex: Number(data.get(`correct-${id}`)),
        };
      });
      await onCreate({ title: formText(data, 'title'), passingPercent: Number(data.get('passingPercent')), questions: items });
      const nextId = nextQuestion.current++;
      setQuestions([nextId]);
    }}>
      <TitleField />
      <label>Seuil de réussite (%)<input name="passingPercent" type="number" min={0} max={100} defaultValue={70} required /></label>
      {questions.map((id, index) => <QuizQuestion key={id} id={id} index={index} />)}
      <div className="row-gap">
        <button className="campus-text-action" type="button" disabled={questions.length >= 50} onClick={() => {
          const id = nextQuestion.current++;
          setQuestions((current) => [...current, id]);
        }}>Ajouter une question</button>
        {questions.length > 1 && <button className="campus-text-action" type="button"
          onClick={() => setQuestions((current) => current.slice(0, -1))}>Retirer la dernière question</button>}
      </div>
    </StudioForm>
  </details>;
}

function QuizQuestion({ id, index }) {
  const [optionCount, setOptionCount] = useState(2);
  const [correct, setCorrect] = useState(0);

  return <fieldset className="studio-question">
    <legend>Question {index + 1}</legend>
    <label>Énoncé<textarea name={`prompt-${id}`} rows={2} maxLength={2000} required /></label>
    <label>Points<input name={`points-${id}`} type="number" min={1} max={100} defaultValue={1} required /></label>
    {Array.from({ length: optionCount }, (_, option) => <label key={option}>Réponse {option + 1}
      <input name={`options-${id}`} maxLength={500} required />
    </label>)}
    <label>Bonne réponse<select name={`correct-${id}`} value={correct} onChange={(event) => setCorrect(Number(event.target.value))}>
      {Array.from({ length: optionCount }, (_, option) => <option key={option} value={option}>Réponse {option + 1}</option>)}
    </select></label>
    <div className="row-gap">
      <button className="campus-text-action" type="button" disabled={optionCount >= 6}
        onClick={() => setOptionCount(optionCount + 1)}>Ajouter une réponse</button>
      {optionCount > 2 && <button className="campus-text-action" type="button" onClick={() => {
        setOptionCount(optionCount - 1);
        setCorrect(Math.min(correct, optionCount - 2));
      }}>Retirer la dernière réponse</button>}
    </div>
  </fieldset>;
}
