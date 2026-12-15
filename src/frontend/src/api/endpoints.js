import { client } from './transport.js';
import auth from '../services/auth.js';
import books from '../services/books.js';
import copies from '../services/copies.js';
import loans from '../services/loans.js';
import reservations from '../services/reservations.js';
import users from '../services/users.js';
import dashboard from '../services/dashboard.js';

// Preserve W1 api.<module> imports. No live provisional eligibility endpoint.
export const api = Object.freeze({
  auth, users, books, copies, loans, circulation: loans, reservations, dashboard,
  health: () => client.get('health', undefined, { auth: false, redirectOnAuthError: false, liveOnly: true }),
});
export default api;
