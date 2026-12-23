import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import api from '../api/endpoints.js';
import { getToken, clearToken } from '../api/transport.js';
import { API_SESSION_EXPIRED } from '../api/http.js';

const AuthContext = createContext(null);
const isUnauthorizedError = (err) => err?.status === 401 || err?.code === 'UNAUTHORIZED';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setTokenState] = useState(() => getToken());
  const [initializing, setInitializing] = useState(true);
  const sessionGeneration = useRef(0);

  const forceLogout = useCallback(() => {
    sessionGeneration.current += 1;
    clearToken();
    setTokenState(null);
    setUser(null);
    setInitializing(false);
  }, []);

  const refreshSession = useCallback(async () => {
    const generation = ++sessionGeneration.current;
    const currentToken = getToken();
    setTokenState(currentToken);
    if (!currentToken) {
      setUser(null); setInitializing(false); return null;
    }
    try {
      const me = await api.auth.me();
      if (generation !== sessionGeneration.current) return null;
      const profile = me?.user || me;
      setUser(profile);
      return profile;
    } catch (err) {
      if (generation === sessionGeneration.current && isUnauthorizedError(err)) forceLogout();
      return null;
    } finally {
      if (generation === sessionGeneration.current) setInitializing(false);
    }
  }, [forceLogout]);

  useEffect(() => {
    // A browser history restore can resume a previous document with stale React state.
    // sessionStorage is authoritative; never restore a logged-out in-memory session.
    const onPageShow = (event) => {
      if (!event.persisted) return;
      if (!getToken()) forceLogout();
      else void refreshSession();
    };
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener(API_SESSION_EXPIRED, forceLogout);
    void refreshSession();
    return () => {
      sessionGeneration.current += 1;
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener(API_SESSION_EXPIRED, forceLogout);
    };
  }, [refreshSession, forceLogout]);

  const login = useCallback(async (credentials) => {
    const generation = ++sessionGeneration.current;
    const result = await api.auth.login(credentials);
    const nextToken = result?.token || getToken();
    const me = result?.user || await api.auth.me();
    const profile = me?.user || me;
    if (generation !== sessionGeneration.current) return { token: null, user: null };
    setTokenState(nextToken || null);
    setUser(profile);
    setInitializing(false);
    return { token: nextToken, user: profile };
  }, []);

  const logout = useCallback(async () => {
    try { await api.auth.logout(); }
    finally { forceLogout(); }
  }, [forceLogout]);

  const handleApiError = useCallback((err) => {
    if (!isUnauthorizedError(err)) return false;
    forceLogout();
    return true;
  }, [forceLogout]);

  return <AuthContext.Provider value={{ user, token, role: user?.role || null,
    isAuthenticated: Boolean(token && user), initializing, login, logout, refreshSession, handleApiError }}>
    {children}
  </AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
export default AuthContext;
