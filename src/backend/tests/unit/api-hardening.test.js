import { describe, it, expect } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';
import app from '../../app.js';
import env from '../../config/env.js';
import { errorHandler } from '../../src/middlewares/errorHandler.js';
import { parseCorsOrigins, validateProductionConfig, DEVELOPMENT_SECRET } from '../../config/security.js';

describe('Q4 API hardening', () => {
  it.each([
    ['{"password":"DO_NOT_REFLECT",', 'application/json', 400, 'VALIDATION_ERROR'],
    ['["password"]', 'application/json', 400, 'VALIDATION_ERROR'],
    ['"password"', 'application/json', 400, 'VALIDATION_ERROR'],
    ['password=DO_NOT_REFLECT', 'application/x-www-form-urlencoded', 415, 'UNSUPPORTED_MEDIA_TYPE'],
    [JSON.stringify({ password: 'x'.repeat(52 * 1024) }), 'application/json', 413, 'PAYLOAD_TOO_LARGE'],
  ])('sanitizes malformed or unsupported body %s', async (body, type, status, code) => {
    const res = await request(app).post('/api/auth/login').set('Content-Type', type).set('X-Request-Id', 'q4-check').send(body);
    expect(res.status).toBe(status);
    expect(res.body.error).toMatchObject({ code, details: null });
    expect(res.headers['x-request-id']).toBe('q4-check');
    expect(JSON.stringify(res.body)).not.toContain('DO_NOT_REFLECT');
  });
  it.each([{ username: {}, password: 'abcdef' }, { username: 'reader', password: 123456 },
    { username: 'reader', password: 'x'.repeat(73) }])('rejects invalid login DTO', async body => {
    await request(app).post('/api/auth/login').send(body).expect(400)
      .expect(res => expect(res.body.error.code).toBe('VALIDATION_ERROR'));
  });
  it('rejects malformed signed JWT claims before a database lookup', async () => {
    const secret = process.env.JWT_SECRET || env.JWT_SECRET;
    for (const claims of [{ sub: 'not-a-uuid', role: 'Reader' }, { sub: '11111111-1111-4111-8111-111111111111', role: 1 }]) {
      const token = jwt.sign(claims, secret, { algorithm: 'HS256' });
      await request(app).get('/api/auth/me').set('Authorization', 'Bearer ' + token).expect(401);
    }
  });
  it('does not grant browser access to a foreign origin and exposes request ID to permitted origins', async () => {
    const denied = await request(app).options('/api/books').set('Origin', 'https://evil.example').set('Access-Control-Request-Method', 'POST');
    expect(denied.headers['access-control-allow-origin']).toBeUndefined();
    const allowed = await request(app).get('/api/does-not-exist').set('Origin', 'http://localhost:5173');
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(allowed.headers['access-control-expose-headers']).toMatch(/X-Request-Id/i);
  });
  it('supports an exact multi-origin allowlist and rejects insecure production defaults', () => {
    expect(parseCorsOrigins('http://localhost:5173, https://app.example, https://app.example')).toEqual(['http://localhost:5173', 'https://app.example']);
    for (const value of ['*', 'https://app.example/path', '']) expect(() => parseCorsOrigins(value)).toThrow();
    const config = { NODE_ENV: 'production', DATABASE_URL: 'postgresql://example', JWT_SECRET: DEVELOPMENT_SECRET, CORS_ORIGIN: 'https://app.example' };
    expect(() => validateProductionConfig(config)).toThrow();
    expect(() => validateProductionConfig({ ...config, JWT_SECRET: 'x'.repeat(32), CORS_ORIGIN: 'http://localhost:5173' })).toThrow();
    expect(() => validateProductionConfig({ ...config, JWT_SECRET: 'x'.repeat(32) })).not.toThrow();
  });
  it.each([[{ code: 'P2000' }, 400, 'VALIDATION_ERROR'], [{ code: 'P2003' }, 409, 'REFERENTIAL_CONFLICT'],
    [{ errorCode: 'P1001' }, 503, 'SERVICE_UNAVAILABLE'], [{ code: 'P2024' }, 503, 'SERVICE_UNAVAILABLE'],
    [{ code: 'PRIVATE', message: 'postgresql://secret' }, 500, 'INTERNAL_ERROR']])('maps errors safely', async (err, status, code) => {
    const testApp = express();
    testApp.get('/', (_req, _res, next) => next(err));
    testApp.use(errorHandler);
    const res = await request(testApp).get('/').expect(status);
    expect(res.body.error).toMatchObject({ code, details: null });
    expect(JSON.stringify(res.body)).not.toContain('postgresql://secret');
  });
});
