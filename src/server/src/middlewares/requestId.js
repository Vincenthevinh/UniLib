import crypto from 'node:crypto';

/**
 * Middleware assigning a unique Request ID to each incoming HTTP request.
 * Reads existing 'x-request-id' header or generates a fresh UUIDv4.
 */
export function requestId(req, res, next) {
  const supplied = req.header('x-request-id');
  const id = typeof supplied === 'string' && /^[A-Za-z0-9._:-]{1,128}$/.test(supplied) ? supplied : crypto.randomUUID();
  req.id = id;
  res.setHeader('x-request-id', id);
  next();
}

export default requestId;
