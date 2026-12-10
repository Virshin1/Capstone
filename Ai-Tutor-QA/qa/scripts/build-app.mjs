import { spawnSync } from 'node:child_process';
import { appPath } from './app-path.mjs';

const { error, status } = spawnSync('npm', ['run', 'build'], {
  cwd: appPath,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
if (error) throw error;
process.exitCode = status ?? 1;
