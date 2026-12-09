// Preserve the existing W1 mock state and token storage. Live traffic uses http.js only.
import { client as legacyMock, isMockMode, getToken, clearToken, setToken } from './client.js';
import { ApiError, createHttpClient } from './http.js';

const live = createHttpClient({ getToken, clearToken });

export async function request(method, path, options = {}) {
  if (!isMockMode() || options.liveOnly) return live.request(method, path, options);
  const currentToken = getToken();
  try {
    if (method === 'GET') return await legacyMock.get(path, options.params, options);
    if (method === 'POST') return await legacyMock.post(path, options.body, options);
    if (method === 'PATCH') return await legacyMock.patch(path, options.body, options);
    if (method === 'DELETE') return await legacyMock.delete(path, options);
    throw new ApiError('VALIDATION_ERROR', 400);
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    live.handleAuthFailure(error?.status, currentToken, options.redirectOnAuthError !== false);
    throw new ApiError(error?.code || 'REQUEST_FAILED', error?.status || 0, error?.details);
  }
}
export const client = Object.freeze({
  get: (path, params, options) => request('GET', path, { params, ...options }),
  post: (path, body, options) => request('POST', path, { body, ...options }),
  patch: (path, body, options) => request('PATCH', path, { body, ...options }),
  delete: (path, options) => request('DELETE', path, options),
});
export { ApiError, isMockMode, getToken, clearToken, setToken };
export default client;
