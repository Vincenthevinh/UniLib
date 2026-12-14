import React, { useEffect, useState } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import AppRouter from './routes/AppRouter.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import api from './api/endpoints.js';
import useApi from './hooks/useApi.js';
import './styles/tokens.css';
import './styles/global.css';
import './styles/a11y-states.css';

function AppContent() {
  const location = useLocation();
  const { execute, data, error } = useApi(api.health);
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    let active = true;
    execute().catch(() => {}).finally(() => { if (active) setChecked(true); });
    return () => { active = false; };
  }, [execute]);

  return <>
    <AppRouter />
    {/* Keep the W1 health diagnostic off the operational staff/admin layouts. */}
    {location.pathname === '/login' && <footer aria-label="Backend status" style={{ padding: '8px 24px', color: 'var(--color-text-secondary)', fontSize: 'var(--text-xs)' }}>
      API: <strong data-testid="backend-status">{error ? 'offline' : data?.status || (checked ? 'unknown' : 'Checking...')}</strong>
      {' · Database: '}<strong data-testid="db-status">{data?.db || 'unknown'}</strong>
    </footer>}
  </>;
}

export default function App() {
  return <BrowserRouter><AuthProvider><AppContent /></AuthProvider></BrowserRouter>;
}
