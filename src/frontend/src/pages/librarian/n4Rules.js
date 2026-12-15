export const roles = ['Reader', 'Librarian', 'Administrator'];
// Parse only explicit timezone timestamps. Never reinterpret UTC as local wall time.
export function timestamp(value) {
  return typeof value === 'string' && /(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? Date.parse(value) : NaN;
}
export function localDate(value) {
  const time = timestamp(value);
  return Number.isFinite(time) ? new Date(time).toLocaleString() : '—';
}
export function remaining(expiresAt, now) {
  const end = timestamp(expiresAt);
  if (!Number.isFinite(end) || !Number.isFinite(now)) return 'Unknown deadline';
  if (end <= now) return 'Expired — refresh';
  const seconds = Math.ceil((end - now) / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
}
export function lateDays(row) {
  const value = row.lateDays ?? row.daysOverdue;
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}
export function sortOverdue(rows, descending = true) {
  return [...rows].sort((a, b) => {
    const x = lateDays(a), y = lateDays(b);
    if (x === null) return y === null ? 0 : 1;
    if (y === null) return -1;
    return descending ? y - x : x - y;
  });
}
export function pendingQueue(rows, titleId = '') {
  return rows.filter(r => r.status === 'Pending' && (!titleId || r.titleId === titleId)).sort((a,b) => String(a.titleId).localeCompare(String(b.titleId)) || (a.queuePosition ?? Infinity) - (b.queuePosition ?? Infinity) || String(a.createdAt).localeCompare(String(b.createdAt)) || String(a.id).localeCompare(String(b.id)));
}
export function validateUser(form) {
  const errors = {};
  const username = form.username.trim(), email = form.email.trim(), name = form.fullName.trim();
  if (username.length < 3 || username.length > 80) errors.username = 'Username must have 3–80 characters.';
  if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email (max 255 characters).';
  if (!name || name.length > 160) errors.fullName = 'Full name is required (max 160 characters).';
  if (form.password.length < 6 || new TextEncoder().encode(form.password).length > 72) errors.password = 'Use at least 6 characters and at most 72 UTF-8 bytes.';
  if (!roles.includes(form.role)) errors.role = 'Invalid role.';
  return errors;
}
export function rowsOf(result) {
  const rows = result?.items ?? result?.data?.items;
  if (!Array.isArray(rows)) throw new Error('Unexpected API response.');
  return rows;
}
