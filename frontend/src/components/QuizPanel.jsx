import { useEffect, useState } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { courseService } from '../api/courseService';

export default function QuizPanel({ courseId, questions = [], onPassed }) {
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setAnswers({});
    setResult(null);
  }, [courseId]);

  if (!questions.length) {
    return <p className="muted">Aucun quiz disponible pour ce cours.</p>;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await courseService.submitQuiz(courseId, answers, questions);
      setResult(res);
      if (res.passed && onPassed) onPassed(res);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h3>Évaluation / QCM</h3>
      {questions.map((q, idx) => (
        <div key={q.id} className="quiz-question">
          <p>
            <strong>
              {idx + 1}. {q.question}
            </strong>
          </p>
          {q.options.map((opt, optIdx) => (
            <label key={optIdx} className="radio-row">
              <input
                type="radio"
                name={`q-${q.id}`}
                checked={answers[q.id] === optIdx}
                onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                required
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>
      ))}

      <button className="btn btn-primary" type="submit" disabled={submitting}>
        {submitting ? 'Correction...' : 'Soumettre mes réponses'}
      </button>

      {result && (
        <div className={`alert ${result.passed ? 'alert-success' : 'alert-error'}`}>
          {result.passed ? <CheckCircle size={18} /> : <XCircle size={18} />}
          <span>
            Score : {result.score}/{result.total} ({result.percentage}%) —{' '}
            {result.passed ? 'Quiz réussi ! Certificat débloqué.' : 'Score insuffisant (60% requis), réessayez.'}
          </span>
        </div>
      )}
    </form>
  );
}