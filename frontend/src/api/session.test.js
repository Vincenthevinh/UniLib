import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('Q5 live session transport (TC-09)', () => {
  let api, transport;
  beforeEach(async () => {
    vi.resetModules();
    vi.stubEnv('VITE_USE_MOCK', 'false');
    vi.stubEnv('VITE_API_URL', '/api');
    sessionStorage.clear();
    ({ default: api } = await import('./endpoints.js'));
    transport = await import('./transport.js');
  });
  afterEach(() => {
    transport.clearToken();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it.each([true, false])('clears token even when logout HTTP succeeds = %s', async (success) => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ token: 'test-jwt', user: { role: 'Reader' } }) });
    if (success) fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ success: true }) });
    else fetchMock.mockRejectedValueOnce(new Error('network unavailable'));
    vi.stubGlobal('fetch', fetchMock);
    await api.auth.login({ username: 'reader1', password: 'synthetic' });
    expect(sessionStorage.getItem('unilib_access_token')).toBe('test-jwt');
    if (success) await expect(api.auth.logout()).resolves.toMatchObject({ success: true });
    else await expect(api.auth.logout()).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
    expect(fetchMock.mock.calls[1][0]).toMatch(/\/api\/auth\/logout$/);
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe('Bearer test-jwt');
    expect(transport.getToken()).toBeNull();
    expect(sessionStorage.getItem('unilib_access_token')).toBeNull();
  });
});
