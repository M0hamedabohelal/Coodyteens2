import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const standaloneDir = path.join(root, '.next', 'standalone');
const serverJs = path.join(standaloneDir, 'server.js');

if (!fs.existsSync(serverJs)) {
  console.error('Missing .next/standalone/server.js — run "npm run build" before E2E tests.');
  process.exit(1);
}

// Mirror static assets into .next/standalone (matching Dockerfile)
fs.cpSync(path.join(root, '.next', 'static'), path.join(standaloneDir, '.next', 'static'), {
  recursive: true,
  force: true,
});
fs.cpSync(path.join(root, 'public'), path.join(standaloneDir, 'public'), {
  recursive: true,
  force: true,
});

// On Windows, Next standalone file tracing omits libvips DLLs required by sharp's image optimizer
if (process.platform === 'win32') {
  const sharpSrcDir = path.join(root, 'node_modules', '@img', 'sharp-win32-x64', 'lib');
  const sharpDstDir = path.join(standaloneDir, 'node_modules', '@img', 'sharp-win32-x64', 'lib');
  if (fs.existsSync(sharpSrcDir) && fs.existsSync(sharpDstDir)) {
    for (const entry of fs.readdirSync(sharpSrcDir)) {
      if (entry.endsWith('.dll')) {
        fs.cpSync(path.join(sharpSrcDir, entry), path.join(sharpDstDir, entry), { force: true });
      }
    }
  }
}

// Reset isolated E2E SQLite directory cleanly before launching the server
const dataDir = process.env.CODYTEENS_DATA_DIR || path.join(root, '.data', 'e2e-db');
fs.rmSync(dataDir, { recursive: true, force: true });
fs.mkdirSync(dataDir, { recursive: true });

const child = spawn(process.execPath, [serverJs], {
  cwd: standaloneDir,
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'production',
    PORT: process.env.PORT || '3105',
    HOSTNAME: process.env.HOSTNAME || '127.0.0.1',
    CODYTEENS_DATA_DIR: dataDir,
  },
});

const shutdown = (signal) => {
  if (!child.killed) {
    child.kill(signal);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
child.on('exit', (code) => process.exit(code ?? 0));
