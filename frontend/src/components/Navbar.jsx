import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, LayoutDashboard, Shield, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { USE_MOCK } from '../api/courseService';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="nav-brand">
        <BookOpen size={22} />
        <Link to="/">OpenCampus</Link>
        {USE_MOCK && <span className="badge badge-warn">DEMO</span>}
      </div>

      {user && (
        <nav className="nav-links">
          <Link to="/">Catalogue</Link>
          {(user.role === 'FORMATEUR' || user.role === 'ADMIN') && (
            <Link to="/formateur">
              <LayoutDashboard size={16} /> Formateur
            </Link>
          )}
          {user.role === 'ADMIN' && (
            <Link to="/admin">
              <Shield size={16} /> Admin
            </Link>
          )}
          <span className="user-pill">
            {user.nom} ({user.role})
          </span>
          <button className="btn btn-outline" onClick={handleLogout}>
            <LogOut size={15} /> Quitter
          </button>
        </nav>
      )}
    </header>
  );
}
