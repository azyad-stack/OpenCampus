import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { USE_MOCK } from '../api/courseService';

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('apprenant@edulearn.ma');
  const [password, setPassword] = useState('password123');
  const [role, setRole] = useState('APPRENANT');
  const [error, setError] = useState('');

  const redirectByRole = (u) => {
    if (u.role === 'FORMATEUR') navigate('/formateur');
    else if (u.role === 'ADMIN') navigate('/admin');
    else navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const u = isRegister
        ? await register({ nom, email, password, role })
        : await login(email, password);
      redirectByRole(u);
    } catch {
      setError('Identifiants invalides ou serveur inaccessible.');
    }
  };

  const quickLogin = async (demoEmail) => {
    const u = await login(demoEmail, 'demo');
    redirectByRole(u);
  };

  return (
    <div className="auth-container">
      <div className="card auth-card">
        <h2>{isRegister ? 'Créer un compte OpenCampus' : 'Connexion à OpenCampus'}</h2>
        {error && <div className="alert alert-error">{error}</div>}

        <form className="stack" onSubmit={handleSubmit}>
          {isRegister && (
            <input
              placeholder="Nom complet"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {isRegister && (
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="APPRENANT">Apprenant</option>
              <option value="FORMATEUR">Formateur</option>
            </select>
          )}
          <button className="btn btn-primary" type="submit">
            {isRegister ? "S'inscrire" : 'Se connecter'}
          </button>
        </form>

        <button className="btn btn-link" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? 'Déjà inscrit ? Connexion' : 'Pas de compte ? Inscription'}
        </button>

        {USE_MOCK && (
          <div className="demo-logins">
            <small className="muted">Accès rapide (Mode Démo) :</small>
            <div className="row-gap">
              <button className="btn btn-outline" onClick={() => quickLogin('apprenant@edulearn.ma')}>
                Apprenant
              </button>
              <button className="btn btn-outline" onClick={() => quickLogin('formateur@edulearn.ma')}>
                Formateur
              </button>
              <button className="btn btn-outline" onClick={() => quickLogin('admin@edulearn.ma')}>
                Admin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
