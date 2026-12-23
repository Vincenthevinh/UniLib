import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

const DEFAULT_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const revokedTokens = new Map();

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function pruneExpired(now = Date.now()) {
  for (const [key, expiresAt] of revokedTokens.entries()) {
    if (expiresAt <= now) {
      revokedTokens.delete(key);
    }
  }
}

function getTokenKeys(token, payload) {
  const keys = [];
  if (payload && typeof payload.jti === 'string' && payload.jti) {
    keys.push(`jti:${payload.jti}`);
  }
  if (typeof token === 'string' && token) {
    keys.push(`tok:${hashToken(token)}`);
  }
  return keys;
}

/**
 * Revoke a JWT token until its expiration timestamp (or default 7 days).
 */
export function revokeToken(token) {
  if (!token || typeof token !== 'string') return false;
  const now = Date.now();
  pruneExpired(now);

  const decoded = jwt.decode(token);
  const expiresAt =
    decoded && typeof decoded === 'object' && typeof decoded.exp === 'number'
      ? decoded.exp * 1000
      : now + DEFAULT_TTL_MS;

  if (expiresAt <= now) return false;

  const keys = getTokenKeys(token, decoded && typeof decoded === 'object' ? decoded : null);
  for (const key of keys) {
    revokedTokens.set(key, expiresAt);
  }
  return keys.length > 0;
}

/**
 * Check whether a verified JWT token (by jti or token hash) has been revoked.
 */
export function isTokenRevoked(token, payload) {
  const now = Date.now();
  const keys = getTokenKeys(token, payload);
  for (const key of keys) {
    const expiresAt = revokedTokens.get(key);
    if (expiresAt !== undefined) {
      if (expiresAt <= now) {
        revokedTokens.delete(key);
      } else {
        return true;
      }
    }
  }
  return false;
}

export function clearRevokedTokens() {
  revokedTokens.clear();
}
