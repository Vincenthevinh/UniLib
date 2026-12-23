import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button, Input, Alert } from '../components';
import { useAuth } from '../context/AuthContext.jsx';
import { businessErrorMessage } from '../api/businessErrors.js';

function BookIcon({ className = '' }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M12 5v15M12 5C9 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-7-1-10 1Z" /></svg>;
}

function EyeIcon({ off = false }) {
  return <svg className="login-password-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    {off ? <><path d="m3 3 18 18" /><path d="M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.2A10.7 10.7 0 0 1 12 5c5.2 0 8.5 4.3 9.8 7a15 15 0 0 1-3.1 3.8M6.2 6.2C3.8 8 2.6 10.4 2.2 12c.7 1.5 2 3.7 4 5.3A9.7 9.7 0 0 0 12 19c1.4 0 2.7-.3 3.8-.8" /></> : <><path d="M2.2 12C3.5 9.3 6.8 5 12 5s8.5 4.3 9.8 7c-1.3 2.7-4.6 7-9.8 7s-8.5-4.3-9.8-7Z" /><circle cx="12" cy="12" r="2.5" /></>}
  </svg>;
}

function getRoleHomeRoute(role) {
  if (role === 'Reader') return '/reader/catalog';
  if (role === 'Librarian') return '/librarian/borrow';
  if (role === 'Administrator') return '/admin/users';
  return '/login';
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [genericError, setGenericError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const hasRequiredFields = Boolean(identifier.trim() && password);

  const validateFields = () => {
    const errors = {};
    if (!identifier.trim()) errors.identifier = 'Username or email is required.';
    if (!password) errors.password = 'Password is required.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setGenericError('');
    if (!validateFields() || submitting) return;
    setSubmitting(true);
    try {
      const response = await login({ username: identifier.trim(), password });
      const role = response?.user?.role;
      const rolePrefix = { Reader: '/reader', Librarian: '/librarian', Administrator: '/admin' }[role];
      const fromPath = location.state?.from?.pathname;
      const target = rolePrefix && (fromPath === rolePrefix || fromPath?.startsWith(`${rolePrefix}/`))
        ? fromPath : getRoleHomeRoute(role);
      if (role) navigate(target, { replace: true });
    } catch (error) {
      // Invalid credentials always have the same generic message (AC-F01-02).
      const inactive = error?.code === 'ACCOUNT_INACTIVE'
        || /deactivated|inactive/i.test(error?.serverMessage || '');
      setGenericError(inactive
        ? 'Your account has been deactivated. Please contact the library administration.'
        : error?.status === 401
          ? 'Invalid username/email or password.'
          : businessErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main aria-labelledby="scr01-title" className="login-page">
      <aside className="login-hero" aria-label="UniLib introduction">
        <div className="login-brand"><span className="reader-brand-mark" aria-hidden="true"><BookIcon /></span><strong>UniLib</strong></div>
        <div className="login-hero-copy">
          <p className="login-eyebrow">Knowledge, within reach</p>
          <h1>Explore. Learn.<br />Grow together.</h1>
          <p>Your gateway to the university's academic resources and a world of ideas.</p>
        </div>
        <small>University Library Management System · UniLib 2026</small>
      </aside>
      <section className="login-form-panel" aria-label="Sign in form">
        <div className="login-form-card">
          <div className="login-form-icon"><BookIcon /></div>
          <h2 id="scr01-title">Welcome to UniLib <span className="visually-hidden">· UniLib Sign In</span></h2>
          <p className="login-subtitle">Your University Library Management System</p>
          {genericError && <Alert variant="error" role="alert" message={genericError} />}
          <form onSubmit={handleSubmit} noValidate aria-busy={submitting}>
            <Input id="login-identifier" label="Username or Email" type="text" value={identifier}
              onChange={(e) => { setIdentifier(e.target.value); if (fieldErrors.identifier) setFieldErrors((prev) => ({ ...prev, identifier: '' })); }}
              error={fieldErrors.identifier} placeholder="Enter your username or email" autoComplete="username" disabled={submitting} required className="login-control login-control--identifier" />
            <div className="password-input-group">
              <Input id="login-password" label="Password" type={showPassword ? 'text' : 'password'} value={password}
                onChange={(e) => { setPassword(e.target.value); if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' })); }}
                error={fieldErrors.password} placeholder="Enter your password" autoComplete="current-password" disabled={submitting} required className="login-control login-control--password" />
              <Button type="button" variant="secondary" aria-pressed={showPassword} aria-label={showPassword ? 'Hide password' : 'Show password'} disabled={submitting}
                className="login-password-toggle" onClick={() => setShowPassword((prev) => !prev)}><EyeIcon off={showPassword} /></Button>
            </div>
            {!hasRequiredFields && <p id="login-submit-reason" role="status">Enter your username or email and password to enable sign in.</p>}
            <Button type="submit" className="login-submit" variant="primary" disabled={submitting || !hasRequiredFields} aria-describedby={!hasRequiredFields ? 'login-submit-reason' : undefined}>
              {submitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
          <p className="login-secure">♢ &nbsp; Secure access for students and university staff</p>
        </div>
      </section>
    </main>
  );
}
