import React, { useState, useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import AppRouter from './routes/AppRouter.jsx';

function AppContent() {
  const [serverHealth, setServerHealth] = useState(null);
  const { pathname } = useLocation();
  const showHealthStatus = !pathname.startsWith('/reader') && !pathname.startsWith('/dev/');

  useEffect(() => {
    if (!showHealthStatus) return undefined;

    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setServerHealth(data))
      .catch(() => setServerHealth({ status: 'offline', db: 'unknown' }));
    return undefined;
  }, [showHealthStatus]);

  return (
    <AuthProvider>
      {showHealthStatus && (
        <main style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem' }}>
          <h1>UniLib — University Library Management System</h1>
          <p>Team T05 · Baseline Application Shell</p>
          <section style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '1rem', marginTop: '1rem' }}>
            <h2>Backend Status</h2>
            <p data-testid="backend-status">
              API Status: <strong>{serverHealth ? serverHealth.status : 'Checking...'}</strong>
            </p>
            <p data-testid="db-status">
              Database: <strong>{serverHealth ? serverHealth.db : 'Checking...'}</strong>
            </p>
          </section>
        </main>
      )}
      <AppRouter />
    </AuthProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}