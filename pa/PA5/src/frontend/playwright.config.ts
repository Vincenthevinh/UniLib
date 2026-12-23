import { defineConfig } from '@playwright/test';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const frontend = fileURLToPath(new URL('./', import.meta.url));

const origin = 'http://127.0.0.1:45173';
const api = 'http://127.0.0.1:44001/api';
process.env.A4_SEED_PASSWORD ??= randomBytes(24).toString('hex');

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  timeout: 120_000,
  retries: 0,
  outputDir: '.cache/a4-playwright',
  reporter: 'list',
  use: {
    baseURL: origin, locale: 'en-US', timezoneId: 'Asia/Ho_Chi_Minh',
    launchOptions: process.env.A4_CHROMIUM_EXECUTABLE ? { executablePath: process.env.A4_CHROMIUM_EXECUTABLE } : {},
    channel: !process.env.A4_CHROMIUM_EXECUTABLE && existsSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe') ? 'msedge' : undefined,
    trace: 'retain-on-failure', screenshot: 'only-on-failure',
  },
  webServer: [
    { command: 'node frontend/e2e/start-api.mjs', cwd: root, url: api + '/health', reuseExistingServer: false, timeout: 180_000,
      env: { PORT: '44001', CORS_ORIGIN: origin } },
    { command: 'node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 45173 --strictPort',
      cwd: frontend, url: origin, reuseExistingServer: false,
      env: { VITE_USE_MOCK: 'false', VITE_API_URL: api, VITE_API_BASE_URL: api } },
  ],
});
