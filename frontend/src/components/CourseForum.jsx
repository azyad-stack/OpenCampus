import { useEffect, useState } from 'react';
import { courseService } from '../api/courseService';
import { useAuth } from '../context/AuthContext';

export default function CourseForum({ courseId }) {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [titre, setTitre] = useState('');
  const [contenu, setContenu] = useState('');

  useEffect(() => {
    courseService.getForumPosts(courseId).then(setPosts);
  }, [courseId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titre.trim() || !contenu.trim()) return;
    const created = await courseService.addForumPost(courseId, {
      auteur: `${user.nom} (${user.role})`,
      titre,
      contenu,
    });
    setPosts((prev) => [created, ...prev]);
    setTitre('');
    setContenu('');
  };

  return (
    <div className="card">
      <h3>Forum de discussion</h3>
      <form className="stack" onSubmit={handleSubmit}>
        <input
          placeholder="Sujet de discussion"
          value={titre}
          onChange={(e) => setTitre(e.target.value)}
          required
        />
        <textarea
          rows={2}
          placeholder="Posez une question ou partagez une ressource..."
          value={contenu}
          onChange={(e) => setContenu(e.target.value)}
          required
        />
        <button className="btn btn-primary" type="submit">
          Publier
        </button>
      </form>

      <div className="stack" style={{ marginTop: '1rem' }}>
        {posts.map((p) => (
          <div key={p.id} className="forum-post">
            <strong>{p.titre}</strong>
            <p>{p.contenu}</p>
            <small className="muted">
              Par {p.auteur} • {p.date}
            </small>
          </div>
        ))}
      </div>
    </div>
  );
}