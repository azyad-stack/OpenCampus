import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { changeAccountRole, listAccounts, registerAccount } from '../api/liveAccounts';
import { useLiveAccount } from '../context/LiveAccountContext';
import { accountRoles } from '../data/accountRoles';

export function AccountGate({ roles, children }) {
  const { user, loading } = useLiveAccount();
  const location = useLocation();
  if (loading) return <main className="campus-shell campus-detail"><p role="status">Chargement du compte…</p></main>;
  if (!user) return <Navigate replace to="/login" state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <main className="campus-shell campus-detail">
    <h1>Accès réservé</h1>
    <p>Votre rôle actuel est <strong>{accountRoles[user.role].label}</strong>.</p>
    <Link className="campus-text-action" to="/compte">Voir les accès de mon compte</Link>
  </main>;
  return children;
}

export function LiveLoginPage() {
  const { user, loading, login } = useLiveAccount();
  const location = useLocation();
  const navigate = useNavigate();
  const [registering, setRegistering] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const from = location.state?.from;
  const destination = typeof from === 'string' && /^\/(?![/\\])/.test(from) ? from : '/catalogue';

  if (loading) return <main className="campus-shell campus-detail"><p role="status">Chargement du compte…</p></main>;
  if (user) return <Navigate to={destination} replace />;

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = data.get('email').trim();
    const password = data.get('password');
    setPending(true);
    setError('');
    setMessage('');
    try {
      if (registering) {
        await registerAccount({ email, password, name: data.get('name').trim() });
        form.elements.password.value = '';
        setRegistering(false);
        setMessage('Compte créé. Connectez-vous pour continuer.');
      } else {
        await login(email, password);
        navigate(destination, { replace: true });
      }
    } catch (failure) {
      if (failure.status === 401) setError('Adresse e-mail ou mot de passe incorrect.');
      else if (failure.status === 409) setError('Cette adresse est déjà utilisée. Vous pouvez vous connecter.');
      else if (failure.status === 400) setError('Vérifiez les informations saisies.');
      else setError('Le service de connexion est indisponible. Réessayez.');
    } finally {
      setPending(false);
    }
  }

  const title = registering ? 'Créer un compte' : 'Connexion';
  return <main className="campus-shell campus-detail studio campus-account">
    <div className="campus-account-heading">
      <h1>{title}</h1>
      <p>{registering ? 'Créez un compte étudiant pour passer les quiz.' : 'Connectez-vous pour passer les quiz et obtenir vos certificats de réussite.'}</p>
    </div>
    <div className="campus-account-panel">
      <form className="studio-form" aria-label={title} onSubmit={submit}>
        <fieldset className="studio-fields" disabled={pending}>
          {registering && <label>Nom complet<input key="full-name" name="name" autoComplete="name" maxLength={120} required /></label>}
          <label key="account-email">Adresse e-mail<input name="email" type="email" autoComplete="username" maxLength={254} required /></label>
          <label key="account-password">Mot de passe<input name="password" type="password" maxLength={128}
            autoComplete={registering ? 'new-password' : 'current-password'} minLength={registering ? 12 : undefined} required /></label>
          {registering && <p className="muted">Au moins 12 caractères.</p>}
          <button type="submit" className="btn btn-primary">{pending ? 'Traitement…' : (registering ? 'Créer mon compte' : 'Se connecter')}</button>
        </fieldset>
        {error && <p role="alert" className="alert alert-error">{error}</p>}
        {message && <p role="status">{message}</p>}
      </form>
      <button type="button" className="campus-text-action" disabled={pending} onClick={() => {
        setRegistering(!registering);
        setError('');
        setMessage('');
      }}>{registering ? 'Se connecter à un compte existant' : 'Créer un compte étudiant'}</button>
    </div>
  </main>;
}

export function LiveProfilePage() {
  const { user, logout } = useLiveAccount();
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const role = accountRoles[user.role];

  async function signOut() {
    setPending(true);
    setError(false);
    try {
      await logout();
      navigate('/catalogue', { replace: true });
    } catch {
      setError(true);
      setPending(false);
    }
  }

  return <main className="campus-shell campus-detail studio campus-profile">
    <h1>Mon compte</h1>
    <div className="studio-grid">
      <section className="studio-section">
        <h2>Profil</h2>
        <dl className="campus-profile-details">
          <dt>Nom</dt><dd>{user.name}</dd>
          <dt>Adresse e-mail</dt><dd>{user.email}</dd>
          <dt>Rôle actuel</dt><dd><span className="campus-role-label">{role.label}</span></dd>
        </dl>
        <button className="btn btn-outline" type="button" disabled={pending} onClick={signOut}>
          {pending ? 'Déconnexion…' : 'Se déconnecter'}
        </button>
        {error && <p role="alert">Impossible de se déconnecter. Réessayez.</p>}
      </section>
      <section className="studio-section">
        <h2>Mes accès</h2>
        <p>{role.permissions}</p>
        <div className="campus-profile-links">
          <Link className="campus-text-action" to="/catalogue">Ouvrir le catalogue</Link>
          {user.role !== 'STUDENT' && <Link className="campus-text-action" to="/formateur">Ouvrir l’espace auteur</Link>}
          {user.role === 'ADMIN' && <Link className="campus-text-action" to="/admin">Gérer les rôles</Link>}
        </div>
      </section>
    </div>
  </main>;
}

export function LiveAdminPage() {
  const [users, setUsers] = useState(null);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    listAccounts(controller.signal)
      .then((data) => { if (!controller.signal.aborted) setUsers(data); })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [reload]);

  return <main className="campus-shell campus-detail studio">
    <h1>Comptes et rôles</h1>
    <div className="studio-grid campus-admin-grid">
      <section className="studio-section">
        <h2>Comptes enregistrés</h2>
        <p className="muted">Les nouveaux comptes reçoivent le rôle Étudiant. Choisissez Formateur pour donner accès à l’espace auteur.</p>
        {error ? <div role="alert"><p>Impossible de charger les comptes.</p>
          <button className="campus-text-action" type="button" onClick={() => { setError(false); setReload(reload + 1); }}>Réessayer</button>
        </div> : !users ? <p role="status">Chargement des comptes…</p> : <ul className="campus-admin-list">
          {users.map((account) => <AccountRow key={account.id} account={account} onChange={(updated) => {
            setUsers((current) => current.map((item) => item.id === updated.id ? updated : item));
          }} />)}
        </ul>}
      </section>
      <section className="studio-section">
        <h2>Permissions par rôle</h2>
        <dl className="campus-role-directory">
          {Object.entries(accountRoles).map(([key, role]) => <div key={key}>
            <dt>{role.label}</dt><dd>{role.permissions}</dd>
          </div>)}
        </dl>
      </section>
    </div>
  </main>;
}

function AccountRow({ account, onChange }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save(event) {
    event.preventDefault();
    const role = new FormData(event.currentTarget).get('role');
    setError(false);
    setSaved(false);
    setPending(true);
    try {
      onChange(await changeAccountRole(account.id, role));
      setSaved(true);
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return <li>
    <div className="campus-admin-identity">
      <strong>{account.name}</strong><p className="muted">{account.email}</p>
      <span className="campus-role-label">{accountRoles[account.role].label}</span>
    </div>
    {account.role !== 'ADMIN' && <form onSubmit={save}>
      <select name="role" aria-label={`Rôle de ${account.name}`} defaultValue={account.role} disabled={pending}>
        <option value="STUDENT">{accountRoles.STUDENT.label}</option>
        <option value="INSTRUCTOR">{accountRoles.INSTRUCTOR.label}</option>
      </select>
      <button className="btn btn-outline" type="submit" disabled={pending}>{pending ? 'Enregistrement…' : 'Enregistrer'}</button>
      {error && <p role="alert">Impossible de modifier ce rôle.</p>}
      {saved && <p role="status">Rôle enregistré.</p>}
    </form>}
  </li>;
}
