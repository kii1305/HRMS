/**
 * HRMS Enterprise Fullstack Dev Runner
 * Launches both Express Backend (port 5000) and Vite Dev Server (port 3000) concurrently
 */
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../../');

console.log('⚡ Starting HRMS Enterprise Fullstack Dev Environment...');

// Start Express Backend
const server = spawn('node', ['server/index.js'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: true
});

// Start Vite Client
const isWindows = process.platform === 'win32';
const viteCmd = isWindows ? 'npx.cmd' : 'npx';
const client = spawn(viteCmd, ['vite'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: true
});

const cleanup = () => {
  console.log('\n🛑 Shutting down HRMS Fullstack services...');
  server.kill('SIGINT');
  client.kill('SIGINT');
  process.exit(0);
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
