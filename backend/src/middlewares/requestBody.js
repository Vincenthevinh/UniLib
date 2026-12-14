import { HttpError } from '../../lib/errors.js';

export function requireJsonBody(req, _res, next) {
  const hasBody = Number(req.headers['content-length'] || 0) > 0 || Boolean(req.headers['transfer-encoding']);
  if (hasBody && !req.is('application/json')) {
    return next(new HttpError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Content-Type must be application/json'));
  }
  next();
}

export function requireObjectBody(req, _res, next) {
  if (req.body !== undefined && (req.body === null || typeof req.body !== 'object' || Array.isArray(req.body))) {
    return next(new HttpError(400, 'VALIDATION_ERROR', 'Request body must be a JSON object'));
  }
  next();
}
