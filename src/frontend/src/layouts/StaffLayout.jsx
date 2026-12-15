import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/staff-shell.css';

export default function StaffLayout({ role, title, subtitle, home, navigation, navy = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const active = navigation.find((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`));
  const pageName = active?.label || title;
  const name = user?.fullName || user?.username || role;
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  async function signOut() {
    setSigningOut(true);
    try { await logout(); }
    catch { /* AuthContext clears the local session even if server logout fails. */ }
    finally { navigate('/login', { replace: true }); }
  }

  return (
    <div className="shell-wrapper staff-shell">
      <a className="staff-skip-link" href="#staff-content">Skip to content</a>
      <aside className={`shell-sidebar${navy ? ' shell-sidebar--navy' : ''}`} aria-label={`${role} navigation`}>
        <div>
          <Link className="staff-shell-brand" to={home}>UniLib</Link>
          <div className="staff-shell-subtitle">{subtitle}</div>
          <nav className="nav-list" aria-label={`${role} workspace`}>
            {navigation.map(({ to, label, code }) => (
              <NavLink key={to} to={to} className={({ isActive }) => `nav-item${isActive ? ' nav-item--active' : ''}`}>
                <span>{label}</span><span className="staff-screen-code">{code}</span>
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="staff-shell-account">
          <span>{role}</span>
          <button type="button" className="ui-btn ui-btn--secondary ui-btn--md" disabled={signingOut} onClick={signOut}>
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </aside>
      <div className="shell-main-area">
        <header className="shell-topbar staff-shell-topbar">
          <strong>{pageName}</strong>
          <div className="staff-shell-profile">
            <span aria-hidden="true" className="staff-shell-avatar">{initials}</span>
            <div><span className="staff-shell-name">{name}</span><small>{role}</small></div>
          </div>
        </header>
        <main className="shell-content staff-shell-content" id="staff-content" tabIndex={-1}>
          <nav className="staff-breadcrumb" aria-label="Breadcrumb">
            <ol>
              <li><Link to={home}>{role === 'Administrator' ? 'Administration' : 'Library operations'}</Link></li>
              <li aria-current="page">{pageName}</li>
            </ol>
          </nav>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
