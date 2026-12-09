import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createHttpClient, normalizeBaseUrl } from './http.js';

const json = (status, payload) => ({ status, ok: status >= 200 && status < 300, json: async () => payload });
const failure = (status, code, details) => json(status, { error: { code, message: 'Internal text', details } });

describe('N1 HTTP client: W2 transport contract', () => {
  let token, getToken, clearToken, onUnauthorized, onForbidden, fetchImpl, http;
  beforeEach(() => {
    token = 'test-jwt';
    getToken = () => token;
    clearToken = vi.fn(() => { token = null; });
    onUnauthorized = vi.fn();
    onForbidden = vi.fn();
    fetchImpl = vi.fn();
    http = createHttpClient({ baseURL: 'http://localhost:4000/api/', fetchImpl, getToken, clearToken, onUnauthorized, onForbidden });
  });
  afterEach(() => vi.unstubAllEnvs());

  it('uses VITE_API_URL ahead of the legacy variable', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.example.test/api');
    vi.stubEnv('VITE_API_BASE_URL', 'https://old.example.test/api');
    fetchImpl.mockResolvedValue(json(200, { items: [] }));
    const configured = createHttpClient({ fetchImpl, getToken, clearToken, onUnauthorized, onForbidden });
    await configured.get('books');
    expect(fetchImpl.mock.calls[0][0]).toBe('https://api.example.test/api/books');
  });
  it('normalizes the base URL and encodes query params, preserving false and zero', async () => {
    fetchImpl.mockResolvedValue(json(200, { items: [] }));
    await http.get('books', { q: 'C++ & Java', available: false, page: 0, skip: '', empty: null });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(new URL(url).pathname).toBe('/api/books');
    expect(Object.fromEntries(new URL(url).searchParams)).toEqual({ q: 'C++ & Java', available: 'false', page: '0' });
    expect(init.headers.Authorization).toBe('Bearer test-jwt');
    expect(init.headers).not.toHaveProperty('Content-Type');
    expect(normalizeBaseUrl('https://api.example.test')).toBe('https://api.example.test/api/');
  });
  it('sends JSON with the correct header and returns the response payload', async () => {
    fetchImpl.mockResolvedValue(json(201, { id: 'loan-1' }));
    await expect(http.post('loans/checkout', { readerId: 'r1', barcode: 'B1' })).resolves.toEqual({ id: 'loan-1' });
    expect(fetchImpl.mock.calls[0][1]).toMatchObject({ method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer test-jwt' }, body: '{"readerId":"r1","barcode":"B1"}' });
  });
  it('401 clears the token and triggers the login handler, not Forbidden', async () => {
    fetchImpl.mockResolvedValue(failure(401, 'UNAUTHORIZED'));
    await expect(http.get('auth/me')).rejects.toMatchObject({ status: 401, code: 'UNAUTHORIZED' });
    expect(token).toBeNull(); expect(clearToken).toHaveBeenCalledOnce();
    expect(onUnauthorized).toHaveBeenCalledOnce(); expect(onForbidden).not.toHaveBeenCalled();
  });
  it('403 preserves the session and triggers Forbidden', async () => {
    fetchImpl.mockResolvedValue(failure(403, 'FORBIDDEN'));
    await expect(http.get('users')).rejects.toMatchObject({ status: 403, code: 'FORBIDDEN' });
    expect(token).toBe('test-jwt'); expect(clearToken).not.toHaveBeenCalled();
    expect(onForbidden).toHaveBeenCalledOnce(); expect(onUnauthorized).not.toHaveBeenCalled();
  });
  it.each([401, 403])('handles HTTP %i even when the error body is not JSON', async (status) => {
    fetchImpl.mockResolvedValue({ status, ok: false, json: async () => { throw new SyntaxError('HTML'); } });
    await expect(http.get('auth/me')).rejects.toMatchObject({ status });
    expect(status === 401 ? onUnauthorized : onForbidden).toHaveBeenCalledOnce();
  });
  it('does not invalidate a newer login after a stale 401', async () => {
    let resolve;
    fetchImpl.mockReturnValue(new Promise((done) => { resolve = done; }));
    const pending = http.get('auth/me');
    token = 'new-session'; resolve(failure(401, 'UNAUTHORIZED'));
    await expect(pending).rejects.toMatchObject({ status: 401 });
    expect(token).toBe('new-session'); expect(clearToken).not.toHaveBeenCalled(); expect(onUnauthorized).not.toHaveBeenCalled();
  });
  it('maps business errors and retains machine-readable details', async () => {
    fetchImpl.mockResolvedValue(failure(422, 'LOAN_LIMIT_EXCEEDED', { max: 3 }));
    await expect(http.post('loans/checkout', {})).rejects.toMatchObject({ code: 'LOAN_LIMIT_EXCEEDED', status: 422, details: { max: 3 }, message: expect.stringContaining('BR-01') });
    expect(clearToken).not.toHaveBeenCalled();
  });
  it('returns null for 204 and never attempts JSON parsing', async () => {
    const parse = vi.fn(); fetchImpl.mockResolvedValue({ status: 204, ok: true, json: parse });
    await expect(http.delete('copies/c1')).resolves.toBeNull(); expect(parse).not.toHaveBeenCalled();
  });
  it('handles network failure without leaking the raw error', async () => {
    fetchImpl.mockRejectedValue(new Error('internal address'));
    await expect(http.get('books')).rejects.toMatchObject({ code: 'NETWORK_ERROR', status: 0 });
  });
  it('does not turn a user-cancelled request into a network error', async () => {
    const abort = new DOMException('Cancelled', 'AbortError'); fetchImpl.mockRejectedValue(abort);
    await expect(http.get('books')).rejects.toBe(abort);
  });
  it('rejects absolute and escaping paths before sending the token', async () => {
    await expect(http.get('https://other.example.test/steal')).rejects.toMatchObject({ status: 400 });
    await expect(http.get('../other')).rejects.toMatchObject({ status: 400 });
    expect(fetchImpl).not.toHaveBeenCalled();
  });
  it('omits the JWT on explicitly public requests and can suppress health redirects', async () => {
    fetchImpl.mockResolvedValue(failure(401, 'UNAUTHORIZED'));
    await expect(http.get('health', undefined, { auth: false, redirectOnAuthError: false })).rejects.toMatchObject({ status: 401 });
    expect(fetchImpl.mock.calls[0][1].headers).not.toHaveProperty('Authorization');
    expect(onUnauthorized).not.toHaveBeenCalled(); expect(token).toBe('test-jwt');
  });
});
