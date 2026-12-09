import { businessErrorMessage } from './businessErrors.js';

const env = import.meta.env ?? {};
const TOKEN_KEY = 'unilib_access_token';
export const API_SESSION_EXPIRED = 'unilib:session-expired';

export class ApiError extends Error {
  constructor(code, status = 0, details = undefined, serverMessage = undefined) {
    super(businessErrorMessage({ code, status }));
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
    this.serverMessage = serverMessage;
  }
}

export function readStoredToken() {
  return globalThis.sessionStorage?.getItem(TOKEN_KEY) ?? null;
}

export function clearStoredToken() {
  globalThis.sessionStorage?.removeItem(TOKEN_KEY);
}

function goTo(path) {
  if (typeof window !== 'undefined' && window.location.pathname !== path) {
    window.location.replace(path);
  }
}

export function normalizeBaseUrl(value, origin = globalThis.location?.origin || 'http://localhost:5173') {
  const root = new URL(String(value || '/api'), origin);
  if (!['http:', 'https:'].includes(root.protocol) || root.username || root.password || root.search || root.hash) {
    throw new Error('Invalid API base URL.');
  }
  root.pathname = root.pathname.replace(/\/+$/, '') || '/api';
  root.pathname += '/';
  return root.href;
}

// Default deployment: VITE_API_URL. Retain VITE_API_BASE_URL for W1 local setups.
export function createHttpClient({
  baseURL = env.VITE_API_URL || env.VITE_API_BASE_URL || '/api',
  origin,
  fetchImpl = (...args) => globalThis.fetch(...args),
  getToken = readStoredToken,
  clearToken = clearStoredToken,
  onUnauthorized = () => {
    if (typeof window !== 'undefined') window.dispatchEvent(new Event(API_SESSION_EXPIRED));
    goTo('/login');
  },
  onForbidden = () => goTo('/forbidden'),
} = {}) {
  const apiRoot = normalizeBaseUrl(baseURL, origin);

  // Also used by the W1 mock adapter so mock/live return consistent UI errors.
  function handleAuthFailure(status, requestToken, redirectOnAuthError = true) {
    if (!redirectOnAuthError) return;
    // An old in-flight response must not invalidate a newly signed-in session.
    if (requestToken !== getToken()) return;
    if (status === 401) {
      clearToken();
      onUnauthorized();
    } else if (status === 403) {
      onForbidden();
    }
  }

  async function request(method, path, {
    body, params, token, signal, auth = true, redirectOnAuthError = true,
  } = {}) {
    // Service paths are relative to /api; reject absolute URLs and base escapes.
    const relative = String(path).replace(/^\/+/, '');
    const url = new URL(relative, apiRoot);
    if (!url.href.startsWith(apiRoot) || /^[a-z][a-z\d+.-]*:/i.test(relative)) {
      throw new ApiError('VALIDATION_ERROR', 400);
    }
    for (const [key, value] of Object.entries(params ?? {})) {
      if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
    }
    const sessionToken = getToken();
    const jwt = auth ? (token === undefined ? sessionToken : token) : null;
    const requestToken = auth && token !== undefined ? token : sessionToken;
    const headers = { Accept: 'application/json' };
    if (jwt) headers.Authorization = `Bearer ${jwt}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    let response;
    try {
      response = await fetchImpl(url.href, {
        method: method.toUpperCase(), headers, signal,
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });
    } catch (error) {
      if (error?.name === 'AbortError') throw error;
      throw new ApiError('NETWORK_ERROR');
    }
    // Redirect based on HTTP status even when a proxy returns non-JSON.
    handleAuthFailure(response.status, requestToken, redirectOnAuthError);
    if (response.status === 204 && response.ok) return null;
    let payload;
    try {
      payload = await response.json();
    } catch (error) {
      if (error?.name === 'AbortError') throw error;
      if (response.ok) throw new ApiError('INVALID_RESPONSE', response.status);
    }
    if (!response.ok) {
      const fallback = response.status === 401 ? 'UNAUTHORIZED' : response.status === 403 ? 'FORBIDDEN' : `HTTP_${response.status}`;
      throw new ApiError(payload?.error?.code || fallback, response.status, payload?.error?.details, payload?.error?.message);
    }
    return payload;
  }

  return Object.freeze({
    request, handleAuthFailure,
    get: (path, params, options) => request('GET', path, { params, ...options }),
    post: (path, body, options) => request('POST', path, { body, ...options }),
    patch: (path, body, options) => request('PATCH', path, { body, ...options }),
    delete: (path, options) => request('DELETE', path, options),
  });
}
