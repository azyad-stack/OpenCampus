import { useEffect, useState } from 'react';
import { Upload, PlusCircle, BarChart3 } from 'lucide-react';
import { courseService } from '../api/courseService';
import { useAuth } from '../context/AuthContext';

export default function InstructorPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [titre, setTitre] = useState('');
  const [categorie, setCategorie] = useState('Développement Web');
  const [description, setDescription] = useState('');
  const [chapitreTitre, setChapitreTitre] = useState('Chapitre 1 : Introduction');
  const [leconTitre, setLeconTitre] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [question, setQuestion] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    courseService.getInstructorAnalytics().then(setAnalytics);
  }, []);

  const handleFileUpload = async (e, target) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await courseService.uploadMedia(file);
      if (target === 'video') setMediaUrl(res.url);
      else setPdfUrl(res.url);
    } finally {
      setUploading(false);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    await courseService.createCourse({
      titre,
      categorie,
      description,
      formateur: user.nom,
      chapitres: [
        {
          id: Date.now(),
          titre: chapitreTitre,
          lecons: [
            {
              id: Date.now() + 1,
              titre: leconTitre || 'Leçon 1',
              dureeMinutes: 15,
              mediaUrl: mediaUrl || 'https://www.youtube.com/watch?v=bMknfKXIFA8',
              pdfUrl,
            },
          ],
        },
      ],
      quiz: question
        ? [
            {
              id: Date.now() + 2,
              question,
              options: [optA || 'Option A', optB || 'Option B'],
              correctIndex: 0,
            },
          ]
        : [],
    });

    setFeedback('Cours publié avec succès !');
    setTitre('');
    setDescription('');
    setLeconTitre('');
    setMediaUrl('');
    setPdfUrl('');
    setQuestion('');
    setOptA('');
    setOptB('');
    courseService.getInstructorAnalytics().then(setAnalytics);
  };

  return (
    <div className="page stack">
      <h1>Espace Formateur & Analytics</h1>

      {analytics && (
        <div className="kpi-grid">
          <div className="card kpi">
            <span>Apprenants</span>
            <strong>{analytics.totalLearners}</strong>
          </div>
          <div className="card kpi">
            <span>Taux de complétion</span>
            <strong>{analytics.avgCompletion}%</strong>
          </div>
          <div className="card kpi">
            <span>Score moyen Quiz</span>
            <strong>{analytics.avgScore}%</strong>
          </div>
          <div className="card kpi">
            <span>Temps moyen</span>
            <strong>{analytics.avgTimeMinutes} min</strong>
          </div>
        </div>
      )}

      <div className="two-col">
        <form className="card stack" onSubmit={handleCreateCourse}>
          <h3>
            <PlusCircle size={18} /> Créer un cours multimédia
          </h3>
          {feedback && <div className="alert alert-success">{feedback}</div>}
          <input placeholder="Titre du cours" value={titre} onChange={(e) => setTitre(e.target.value)} required />
          <input placeholder="Catégorie" value={categorie} onChange={(e) => setCategorie(e.target.value)} required />
          <textarea
            rows={2}
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          <input
            placeholder="Titre du chapitre"
            value={chapitreTitre}
            onChange={(e) => setChapitreTitre(e.target.value)}
            required
          />
          <input
            placeholder="Titre de la leçon"
            value={leconTitre}
            onChange={(e) => setLeconTitre(e.target.value)}
            required
          />

          <label className="stack">
            <small className="muted">
              <Upload size={14} /> Upload Vidéo (ou coller une URL ci-dessous)
            </small>
            <input type="file" accept="video/*" onChange={(e) => handleFileUpload(e, 'video')} />
          </label>
          <input
            placeholder="URL vidéo"
            value={mediaUrl}
            onChange={(e) => setMediaUrl(e.target.value)}
          />

          <label className="stack">
            <small className="muted">
              <Upload size={14} /> Upload Support PDF / Slides
            </small>
            <input type="file" accept=".pdf" onChange={(e) => handleFileUpload(e, 'pdf')} />
          </label>

          <h4>Question de Quiz (Optionnel)</h4>
          <input placeholder="Question QCM" value={question} onChange={(e) => setQuestion(e.target.value)} />
          <div className="row-gap">
            <input placeholder="Bonne réponse" value={optA} onChange={(e) => setOptA(e.target.value)} />
            <input placeholder="Mauvaise réponse" value={optB} onChange={(e) => setOptB(e.target.value)} />
          </div>

          <button className="btn btn-primary" type="submit" disabled={uploading}>
            {uploading ? 'Upload en cours...' : 'Publier le cours'}
          </button>
        </form>

        <div className="card">
          <h3>
            <BarChart3 size={18} /> Performance par cours
          </h3>
          <table className="table">
            <thead>
              <tr>
                <th>Cours</th>
                <th>Inscrits</th>
                <th>Complétion</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {analytics?.courses?.map((c) => (
                <tr key={c.id}>
                  <td>{c.titre}</td>
                  <td>{c.inscrits}</td>
                  <td>{c.tauxCompletion}%</td>
                  <td>{c.scoreMoyen}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}