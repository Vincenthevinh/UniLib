import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/staff-shell.css';

function BookIcon() {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v15M12 5C9 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-7-1-10 1Z"/></svg>;
}
const navPaths = {
  'SCR-03': 'M4 4h16v16H4z M8 4v16 M12 8h5 M12 12h5',
  'SCR-04': 'M3 7h18v14H3z M3 7l3-4h12l3 4 M9 11h6',
  'SCR-07': 'M4 4h10v16H4z M10 12h11 M17 8l4 4-4 4',
  'SCR-08': 'M10 4h10v16H10z M14 12H3 M7 8l-4 4 4 4',
  'SCR-10': 'M4 5h16v15H4z M4 10h16 M8 5v5 M15 5v5',
  'SCR-12': 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v6l4 2',
};
function NavIcon({ code }) {
  return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={navPaths[code]}/></svg>;
}

export default function StaffLayout({ role, title, subtitle, home, navigation, navy = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const active = navigation.find((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`));
  const pageName = active?.label || title;
  const admin = role === 'Administrator';
  const name = user?.fullName || user?.username || role;
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  async function signOut() {
    setSigningOut(true);
    try { await logout(); }
    catch { /* AuthContext clears the local session even if server logout fails. */ }
    finally { navigate('/login', { replace: true }); }
  }

  return (
    <div className={`shell-wrapper staff-shell${admin ? ' staff-shell--admin' : ''}`}>
      <a className="staff-skip-link" href="#staff-content">Skip to content</a>
      {!admin && <aside className={`shell-sidebar${navy ? ' shell-sidebar--navy' : ''}`} aria-label={`${role} navigation`}>
        <div>
          <Link className="staff-shell-brand" to={home}><span aria-hidden="true" className="staff-brand-icon"><BookIcon /></span> UniLib</Link>
          <div className="staff-shell-subtitle">{subtitle}</div>
          <nav className="nav-list" aria-label={`${role} workspace`}>
            {navigation.map(({ to, label, code }) => (
              <NavLink key={to} to={to} className={({ isActive }) => `nav-item${isActive ? ' nav-item--active' : ''}`}>
                <NavIcon code={code} /><span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="staff-shell-account">
          <div className="staff-shell-profile"><span aria-hidden="true" className="staff-shell-avatar">{initials}</span><div><span className="staff-shell-name">{name}</span><small>{role}</small></div></div>
          <button type="button" className="ui-btn ui-btn--secondary ui-btn--md" disabled={signingOut} onClick={signOut}>
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </aside>}
      <div className="shell-main-area">
        <header className="shell-topbar staff-shell-topbar">
          {admin ? <Link className="staff-shell-brand" to={home}><span aria-hidden="true" className="staff-brand-icon"><BookIcon /></span> UniLib · Administration</Link> : <strong>University Library Management</strong>}
          <div className="staff-shell-profile">
            <span aria-hidden="true" className="staff-shell-avatar">{initials}</span>
            <div><span className="staff-shell-name">{name}</span><small>{role}</small></div>
            {admin && <button type="button" className="ui-btn ui-btn--secondary ui-btn--md" disabled={signingOut} onClick={signOut}>{signingOut ? 'Signing out…' : 'Sign out'}</button>}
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
