import { client, setToken, clearToken } from '../api/transport.js';
export const auth = Object.freeze({
  async login(credentials) {
    const result = await client.post('auth/login', {
      username: credentials.username || credentials.email,
      password: credentials.password,
    }, { auth: false, redirectOnAuthError: false });
    if (result?.token) setToken(result.token);
    return result;
  },
  async logout() {
    try { return await client.post('auth/logout', undefined, { redirectOnAuthError: false }); }
    finally { clearToken(); }
  },
  me: (options) => client.get('auth/me', undefined, options),
});
export default auth;
