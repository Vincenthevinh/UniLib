import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';

describe('NC2 canonical staff transport', () => {
  beforeEach(() => { vi.resetModules(); vi.stubEnv('VITE_USE_MOCK', 'false'); vi.stubEnv('VITE_API_URL', '/api'); sessionStorage.clear(); });
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); sessionStorage.clear(); });
  it('sends contract paths, params, bearer authorization and payloads', async () => {
    const { setToken } = await import('./transport.js');
    const { circulationDesk } = await import('../services/circulationDesk.js');
    const { staffManagement } = await import('../services/staffManagement.js');
    setToken('test-only-token');
    const request = vi.fn().mockResolvedValue({ok: true,status: 200,json: async () => ({items: []})});
    vi.stubGlobal('fetch', request);
    await circulationDesk.overdue();
    await circulationDesk.checkout('reader-1', 'COPY-01');
    await circulationDesk.checkin('COPY-01', 'Good', 'Checked');
    await staffManagement.queue();
    await staffManagement.overdue();
    await staffManagement.users(2, {role: 'Librarian', search: 'demo', isActive: false});
    await staffManagement.create({username: 'demo'});
    await staffManagement.role('user/1', 'Reader');
    await staffManagement.status('user/1', false);
    const actual = request.mock.calls.map(([url, opts]) => {
      expect(opts.headers.Authorization).toBe('Bearer test-only-token');
      const u = new URL(url);
      return [opts.method, u.pathname, Object.fromEntries(u.searchParams), opts.body ? JSON.parse(opts.body) : null];
    });
    expect(actual).toEqual([
      ['GET','/api/librarian/overdue',{},null],
      ['POST','/api/loans/checkout',{},{readerId:'reader-1', barcode:'COPY-01'}],
      ['POST','/api/loans/return',{},{barcode:'COPY-01', condition:'Good', conditionNotes:'Checked'}],
      ['GET','/api/reservations/queue',{},null],
      ['GET','/api/librarian/overdue',{},null],
      ['GET','/api/users',{role:'Librarian',search:'demo',isActive:'false',page:'2',pageSize:'10'},null],
      ['POST','/api/users',{},{username:'demo'}],
      ['PATCH','/api/users/user%2F1',{},{role:'Reader'}],
      ['PATCH','/api/users/user%2F1/status',{},{isActive:false}],
    ]);
  });
  it('does not resurrect an in-memory token after sessionStorage was cleared by logout', async () => {
    const { setToken, getToken } = await import('./transport.js');
    setToken('test-only-token');
    sessionStorage.removeItem('unilib_access_token');
    expect(getToken()).toBeNull();
  });
  it('never uses fixture fallback in production even with mock flag enabled', async () => {
    vi.stubEnv('PROD', true);
    vi.stubEnv('VITE_USE_MOCK', 'true');
    const { isMockMode } = await import('./client.js');
    const { client } = await import('./transport.js');
    expect(isMockMode()).toBe(false);
    const request = vi.fn().mockRejectedValue(new Error('offline'));
    vi.stubGlobal('fetch', request);
    await expect(client.get('books')).rejects.toMatchObject({code:'NETWORK_ERROR'});
    expect(request).toHaveBeenCalledTimes(1);
  });
});
