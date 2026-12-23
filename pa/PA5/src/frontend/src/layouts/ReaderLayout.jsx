import React from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Button } from '../components/Button.jsx';

const READER_NAV = [
  { to: '/reader/catalog', label: 'Catalog', code: 'SCR-05' },
  { to: '/reader/dashboard', label: 'My Dashboard', code: 'SCR-11' },
];

export default function ReaderLayout() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const displayName = user?.fullName || user?.username || 'Reader';
  const initials = displayName.split(/\s+/).filter(Boolean).slice(0, 2)
    .map((part) => part[0].toUpperCase()).join('') || 'R';

  const handleSignOut = async () => {
    try {
      await logout();
    } finally {
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="reader-shell">
      <header className="reader-header">
        <Link className="reader-brand" to="/reader/catalog" aria-label="UniLib home">
          <span className="reader-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <path d="M12 7.5C9.9 5.9 7 5.6 3.5 6.7v12c3.5-1.1 6.4-.8 8.5.8m0-12c2.1-1.6 5-1.9 8.5-.8v12c-3.5-1.1-6.4-.8-8.5.8m0-12v12.8" />
            </svg>
          </span>
          <span>UniLib</span>
        </Link>

        <nav className="reader-nav" aria-label="Reader navigation">
          {READER_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `reader-nav-link${isActive ? ' reader-nav-link--active' : ''}`
              }
            >
              {item.label}
              <span className="reader-nav-code" aria-hidden="true">{item.code}</span>
            </NavLink>
          ))}
        </nav>

        <div className="reader-account">
          <span className="reader-avatar" aria-hidden="true">{initials}</span>
          <span className="reader-account-copy">
            <strong>{displayName}</strong>
            <span>{user?.role || 'Reader'}</span>
          </span>
          <Button className="reader-signout" variant="secondary" size="sm" type="button" onClick={handleSignOut}>Sign out</Button>
        </div>
      </header>

      <main className="reader-content">
        <Outlet />
      </main>

      <footer className="reader-footer">
        <span>UniLib · University Library</span>
        <span>Reader portal</span>
      </footer>
    </div>
  );
}
