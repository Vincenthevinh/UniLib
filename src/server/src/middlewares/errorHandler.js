import { HttpError } from '../../lib/errors.js';

/**
 * Custom application error class to carry HTTP status, error codes, and details.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Centralized Express Error Handling Middleware.
 * Enforces UniLib standardized error response format:
 * {
 *   "error": {
 *     "code": "STRING_CODE",
 *     "message": "Human readable error message",
 *     "details": null | object | array
 *   }
 * }
 * Never leaks stack traces to client responses.
 */
const prismaErrors = {
  P2002: [409, 'DUPLICATE_RESOURCE', 'A unique value already exists'],
  P2003: [409, 'REFERENTIAL_CONFLICT', 'Record is still referenced'],
  P2034: [409, 'CONCURRENT_MODIFICATION', 'Please retry after refreshing current state'],
  P2025: [404, 'NOT_FOUND', 'Record not found'],
  P2000: [400, 'VALIDATION_ERROR', 'A supplied value exceeds the permitted length'],
  P2023: [400, 'VALIDATION_ERROR', 'Invalid identifier or field value'],
  P1000: [503, 'SERVICE_UNAVAILABLE', 'Database temporarily unavailable'],
  P1001: [503, 'SERVICE_UNAVAILABLE', 'Database temporarily unavailable'],
  P1002: [503, 'SERVICE_UNAVAILABLE', 'Database temporarily unavailable'],
  P1017: [503, 'SERVICE_UNAVAILABLE', 'Database temporarily unavailable'],
  P2024: [503, 'SERVICE_UNAVAILABLE', 'Database temporarily unavailable'],
};
const parserErrors = {
  'entity.parse.failed': [400, 'VALIDATION_ERROR', 'Malformed JSON body'],
  'entity.too.large': [413, 'PAYLOAD_TOO_LARGE', 'Request body exceeds 50 KiB'],
  'encoding.unsupported': [415, 'UNSUPPORTED_MEDIA_TYPE', 'Unsupported body encoding'],
  'charset.unsupported': [415, 'UNSUPPORTED_MEDIA_TYPE', 'Unsupported body charset'],
  'request.aborted': [400, 'VALIDATION_ERROR', 'Incomplete request body'],
  'request.size.invalid': [400, 'VALIDATION_ERROR', 'Invalid request body size'],
};

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const send = (status, code, message, details = null) =>
    res.status(status).json({ error: { code, message, details } });
  const prismaCode = err?.code || err?.errorCode;
  const mapped = Object.hasOwn(parserErrors, err?.type) ? parserErrors[err.type] :
    Object.hasOwn(prismaErrors, prismaCode) ? prismaErrors[prismaCode] : null;
  if (mapped) return send(...mapped);

  if (err instanceof HttpError || err instanceof AppError) {
    const status = err.statusCode ?? err.status;
    if (Number.isInteger(status) && status >= 400 && status < 500) {
      return send(status, err.code, err.message, err.details ?? null);
    }
  }
  // Unknown errors are never reflected to clients, even in development/test.
  // Avoid logging raw database URLs, request bodies or other credentials.
  if (process.env.NODE_ENV !== 'test') {
    console.error('[Error] requestId=' + (req.id || 'N/A') + ' internal request failure');
  }
  return send(500, 'INTERNAL_ERROR', 'Internal server error');
}

export default errorHandler;
