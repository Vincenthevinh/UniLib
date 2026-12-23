import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from '@jest/globals';
import { TEACHING_ACCOUNTS, validateTeachingSeedEnv } from '../../prisma/seed-teaching.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const renderYamlPath = path.resolve(__dirname, '../../../deployment/render.yaml');

describe('Render deployment configuration and teaching seed', () => {
  it('configures deployment/render.yaml to target backend/ without hardcoded secrets', () => {
    const content = fs.readFileSync(renderYamlPath, 'utf8');

    expect(content).toContain('rootDir: backend');
    expect(content).toContain('healthCheckPath: /api/health');
    expect(content).toContain('npx prisma migrate deploy && npm start');
    expect(content).toContain('fromDatabase:');
    expect(content).toContain('generateValue: true');
    expect(content).toContain('key: CORS_ORIGIN');
    expect(content).toContain('key: TEACHING_STAFF_PASSWORD');
    expect(content).not.toContain('UniLibDemo!2026');
    expect(content).not.toContain('unilib_jwt_development_secret_key_change_in_production');
  });

  it('defines 3 distinct teaching staff accounts separated from dev seed', () => {
    expect(TEACHING_ACCOUNTS).toHaveLength(3);
    expect(TEACHING_ACCOUNTS.map((a) => a.role).sort()).toEqual([
      'Administrator',
      'Librarian',
      'Reader',
    ]);
    for (const account of TEACHING_ACCOUNTS) {
      expect(account.username).toMatch(/^lecturer_/);
    }
  });

  it('enforces environment-provided password and production opt-in for teaching seed', () => {
    expect(() => validateTeachingSeedEnv({ NODE_ENV: 'development' })).toThrow(/at least 12/);
    expect(() =>
      validateTeachingSeedEnv({ NODE_ENV: 'production', TEACHING_STAFF_PASSWORD: 'StrongPassword!2026' })
    ).toThrow(/ALLOW_TEACHING_SEED=true/);
    expect(() =>
      validateTeachingSeedEnv({
        NODE_ENV: 'production',
        ALLOW_TEACHING_SEED: 'true',
        TEACHING_STAFF_PASSWORD: 'UniLibDemo!2026',
      })
    ).toThrow(/local demo default/);

    expect(
      validateTeachingSeedEnv({
        NODE_ENV: 'production',
        ALLOW_TEACHING_SEED: 'true',
        TEACHING_STAFF_PASSWORD: 'StrongTeachingPass!2026',
      })
    ).toBe('StrongTeachingPass!2026');
  });
});
