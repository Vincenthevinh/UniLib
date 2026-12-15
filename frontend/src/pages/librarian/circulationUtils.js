import { formatBusinessError } from '../../api/businessErrors.js';
// Display helpers only; server owns business-rule checks and transitions.
export const formatDate = (value) => value ? new Date(value).toLocaleString() : '—';
export const errorMessage = formatBusinessError;
export const daysLate = (date, now = Date.now()) => Math.max(0, Math.ceil((now - new Date(date).getTime()) / 86400000));
