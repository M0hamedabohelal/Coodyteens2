import { defineConfig, chromium } from '@playwright/test';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const PORT = 3105;
const BASE_URL = `http://127.0.0.1:${PORT}`;
// Throwaway admin password for the isolated local E2E server only. It must
// come from the environment — never hardcode it here. Run the suite as:
//   E2E_ADMIN_PASSWORD='<random-password>' npm run test:e2e
const E2E_ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD;
if (!E2E_ADMIN_PASSWORD) {
  throw new Error(
    'E2E_ADMIN_PASSWORD must be set to run the Playwright suite (throwaway admin password for the isolated local E2E server only).',
  );
}
const e2eDataDir = path.resolve(process.cwd(), '.data', 'e2e-db');

// Deterministic/runtime scrypt ADMIN_PASSWORD_HASH so local .env.local hash cannot override E2E credentials
const salt = crypto.randomBytes(16).toString('hex');
const derived = crypto.scryptSync(E2E_ADMIN_PASSWORD, salt, 64).toString('hex');
const adminPasswordHash = `${salt}:${derived}`;

function resolveLocalBrowserLaunchOptions() {
  const defaultPath = chromium.executablePath();
  if (fs.existsSync(defaultPath)) {
    return {};
  }
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  if (fs.existsSync(chromePath)) {
    return { channel: 'chrome' as const };
  }
  return { channel: 'msedge' as const };
}

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: {
      ...resolveLocalBrowserLaunchOptions(),
    },
  },
  webServer: {
    command: 'node scripts/start-e2e-server.mjs',
    url: `${BASE_URL}/api/health`,
    reuseExistingServer: false,
    timeout: 60000,
    env: {
      ...process.env,
      NODE_ENV: 'production',
      PORT: String(PORT),
      HOSTNAME: '127.0.0.1',
      CODYTEENS_DATA_DIR: e2eDataDir,
      SESSION_SECRET: 'e2e_test_session_secret_at_least_32_characters_long',
      ADMIN_EMAILS: 'admin@codyteens.com',
      ADMIN_PASSWORD: E2E_ADMIN_PASSWORD,
      ADMIN_PASSWORD_HASH: adminPasswordHash,
      TRUST_PROXY: 'false',
    },
  },
});
