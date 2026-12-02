import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const { pathname } = useLocation();
  if (['/login', '/register'].includes(pathname)) return null;
  const out = () => { logout(); nav('/login'); };
  const cls = ({ isActive }) => `nav-link-x ${isActive ? 'active' : ''}`;

  if (!user)
    return (
      <div className="container nav-wrap d-flex justify-content-between align-items-center">
        <Link to="/" className="brand">Skill<span>Swap</span></Link>
        <div className="d-none d-md-block">
          <a href="#skills" className="nav-link-x">Skills</a>
          <a href="#how" className="nav-link-x">How it works</a>
        </div>
        <div>
          <Link to="/login" className="nav-link-x">Log in</Link>
          <Link to="/register" className="btn-main" style={{ padding: '9px 22px' }}>Join free</Link>
        </div>
      </div>
    );

  if (user.role === 'admin')
    return (
      <div className="container nav-wrap d-flex justify-content-between align-items-center">
        <Link to="/admin" className="brand">Skill<span>Swap</span> <small className="pill purple">Admin</small></Link>
        <button className="btn-soft" style={{ padding: '7px 18px' }} onClick={out}>Log out</button>
      </div>
    );

  return (
    <div className="container nav-wrap d-flex justify-content-between align-items-center">
      <Link to="/dashboard" className="brand">Skill<span>Swap</span></Link>
      <div className="d-none d-md-block">
        <NavLink to="/dashboard" className={cls}>Dashboard</NavLink>
        <NavLink to="/skills" className={cls}>My skills</NavLink>
        <NavLink to="/sessions" className={cls}>Sessions</NavLink>
      </div>
      <div className="d-flex align-items-center gap-2">
        <span className="pill green">💰 {user.credits}</span>
        <div className="avatar-sm">{user.name.slice(0, 2).toUpperCase()}</div>
        <button className="btn-soft" style={{ padding: '7px 18px' }} onClick={out}>Log out</button>
      </div>
    </div>
  );
}
