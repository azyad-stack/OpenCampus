import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getQuiz, issueCertificate, submitAttempt } from '../api/liveCourses';
import { useLiveAccount } from '../context/LiveAccountContext';

export default function LiveQuizPanel({ summary }) {
  const { user, loading } = useLiveAccount();
  const location = useLocation();
  if (loading) return null;
  if (!user) return <section className="card campus-quiz">
    <h2>{summary.title}</h2>
    <Link className="campus-text-action" to="/login" state={{ from: location.pathname + location.search }}>Se connecter pour passer le quiz</Link>
  </section>;
  return <AccountQuiz summary={summary} />;
}

function AccountQuiz({ summary }) {
  const [quiz, setQuiz] = useState(null);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getQuiz(summary.url, controller.signal)
      .then(setQuiz)
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [summary.url, reload]);

  function refreshQuiz() {
    setQuiz(null);
    setError(false);
    setReload((current) => current + 1);
  }

  if (error) {
    return <div className="card"><p role="alert">Impossible de charger le quiz.</p>
      <button type="button" className="btn btn-outline" onClick={refreshQuiz}>Réessayer</button></div>;
  }
  if (!quiz) return <p role="status">Chargement du quiz {summary.title}...</p>;
  return <QuizForm key={quiz.version} quiz={quiz} url={summary.url} onReload={refreshQuiz} />;
}

function QuizForm({ quiz, url, onReload }) {
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setResult(null);
    setError('');
    try {
      const selected = Object.entries(answers).map(([questionId, optionId]) => ({ questionId, optionId }));
      setResult(await submitAttempt(url, quiz.version, selected));
    } catch (failure) {
      setError(failure.status === 409 ? 'stale' : 'submit');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card stack campus-quiz">
      <form className="stack" onSubmit={submit}>
        <h2>{quiz.title}</h2>
        <p className="muted">Seuil de réussite de {quiz.passingPercent} %</p>
        {quiz.questions.map((question) => (
          <fieldset key={question.id}>
            <legend>{question.prompt}</legend>
            {question.options.map((option) => (
              <label className="radio-row" key={option.id}>
                <input type="radio" name={question.id} value={option.id}
                  checked={answers[question.id] === option.id}
                  onChange={() => setAnswers((previous) => ({ ...previous, [question.id]: option.id }))} />
                {option.text}
              </label>
            ))}
          </fieldset>
        ))}
        <button type="submit" className="btn btn-primary" disabled={submitting || error === 'stale'}>
          {submitting ? 'Correction...' : 'Soumettre mes réponses'}
        </button>
      </form>
      {error === 'submit' && <p className="alert alert-error" role="alert">Impossible de soumettre les réponses. Réessayez.</p>}
      {error === 'stale' && <div role="alert">
        <p>Le quiz a été modifié depuis son chargement.</p>
        <button className="btn btn-outline" type="button" onClick={onReload}>Recharger le quiz</button>
      </div>}
      {result && <p className={`alert ${result.passed ? 'alert-success' : 'alert-error'}`} role="status">
        {result.earnedPoints}/{result.possiblePoints} ({result.percentage} %).{' '}
        {result.passed ? 'Quiz réussi.' : 'Seuil de réussite non atteint.'}
      </p>}
      {result?.passed && <CertificateForm key={result.id} quizUrl={url} attemptId={result.id} />}
    </section>
  );
}

function CertificateForm({ quizUrl, attemptId }) {
  const { user } = useLiveAccount();
  const [download, setDownload] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      setDownload(await issueCertificate(quizUrl, attemptId));
    } catch (failure) {
      setError(failure.status === 409 ? 'Il faut réussir le quiz pour obtenir un certificat.' : 'Impossible de générer le certificat.');
    } finally {
      setSubmitting(false);
    }
  }

  if (download) return <a className="btn btn-success" href={download} download>Télécharger le certificat PDF</a>;
  return (
    <form className="stack" onSubmit={submit}>
      <p>Certificat au nom de {user.name}.</p>
      <button type="submit" className="btn btn-outline" disabled={submitting}>
        {submitting ? 'Génération...' : 'Générer le certificat'}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
