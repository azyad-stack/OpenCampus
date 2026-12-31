import { lazy, Suspense, useRef, useState } from 'react';
import { BookOpen, Menu, X } from 'lucide-react';
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import CampusCatalog from './components/CampusCatalog';
import { demoCourses } from './data/demoCourses';
import { accountRoles } from './data/accountRoles';
import LiveCatalogPage from './pages/LiveCatalogPage';
import { AccountGate, LiveAdminPage, LiveLoginPage, LiveProfilePage } from './pages/LiveAccountPages';
import { StudioIndex, StudioCourseRoute, StudioLessonRoute } from './pages/StudioPages';
import LiveAccountProvider from './context/LiveAccountProvider';
import { useLiveAccount } from './context/LiveAccountContext';
import './campus.css';

const DemoCoursePage = lazy(() => import('./pages/DemoCoursePage'));
const LiveCoursePage = lazy(() => import('./pages/LiveCoursePage'));

export default function LiveApp() {
  return <LiveAccountProvider><BrowserRouter><Site /></BrowserRouter></LiveAccountProvider>;
}

const authorRoles = ['ADMIN', 'INSTRUCTOR'];

function Site() {
  const { user, loading } = useLiveAccount();
  const canAuthor = authorRoles.includes(user?.role);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="campus-app">
      <header className="campus-header">
        <div className={`campus-shell campus-header-inner${user ? ' has-account' : ''}`} onKeyDown={(event) => {
          if (event.key === 'Escape' && menuOpen) {
            closeMenu();
            menuButton.current?.focus();
          }
        }}>
          <Link className="campus-brand" to="/" onClick={closeMenu}>
            <span className="campus-mark"><BookOpen size={18} strokeWidth={1.5} aria-hidden="true" /></span>
            <span>OpenCampus</span>
          </Link>
          <button ref={menuButton} className="campus-menu-button" type="button" aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen} aria-controls="campus-menu" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
          </button>
          <nav id="campus-menu" className={`campus-nav${menuOpen ? ' is-open' : ''}`} aria-label="Navigation principale">
            <NavLink to="/catalogue" onClick={closeMenu}>Catalogue</NavLink>
            <NavLink to="/demo" onClick={closeMenu}>Démonstration</NavLink>
            {canAuthor && <NavLink to="/formateur" onClick={closeMenu}>Espace auteur</NavLink>}
            {user?.role === 'ADMIN' && <NavLink to="/admin" onClick={closeMenu}>Administration</NavLink>}
          </nav>
          <div className="campus-session">
            {user ? <NavLink className="campus-user-account" to="/compte" onClick={closeMenu}
              aria-label={`Mon compte, ${accountRoles[user.role].label}`}>
              <span>Mon compte</span><strong>{accountRoles[user.role].label}</strong>
            </NavLink> : !loading && <NavLink to="/login" onClick={closeMenu}>Connexion</NavLink>}
          </div>
        </div>
      </header>
      <Suspense fallback={<main className="campus-shell campus-detail"><p role="status">Chargement de la leçon…</p></main>}>
        <Routes>
          <Route path="/" element={<Navigate to="/catalogue" replace />} />
          <Route path="/catalogue" element={<LiveCatalogPage showAuthoring={canAuthor} />} />
          <Route path="/demo" element={<CampusCatalog courses={demoCourses} mode="demo" />} />
          <Route path="/demo/:slug" element={<DemoCoursePage />} />
          <Route path="/cours/:id" element={<LiveCoursePage />} />
          <Route path="/formateur" element={<AccountGate roles={authorRoles}><StudioIndex /></AccountGate>} />
          <Route path="/formateur/:courseId" element={<AccountGate roles={authorRoles}><StudioCourseRoute /></AccountGate>} />
          <Route path="/formateur/:courseId/chapitres/:chapterId/lecons/:lessonId" element={<AccountGate roles={authorRoles}><StudioLessonRoute /></AccountGate>} />
          <Route path="/login" element={<LiveLoginPage />} />
          <Route path="/compte" element={<AccountGate><LiveProfilePage /></AccountGate>} />
          <Route path="/admin" element={<AccountGate roles={['ADMIN']}><LiveAdminPage /></AccountGate>} />
          <Route path="*" element={<Unavailable title="Page introuvable" />} />
        </Routes>
      </Suspense>
    </div>
  );
}

function Unavailable({ title }) {
  return (
    <main className="campus-shell campus-detail">
      <h1>{title}</h1>
      <Link className="campus-text-action" to="/catalogue">Ouvrir le catalogue</Link>
    </main>
  );
}
