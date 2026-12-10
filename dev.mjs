import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';

let apiDependenciesReady = false;
try {
  const esbuildPackage = JSON.parse(
    readFileSync('server/node_modules/esbuild/package.json', 'utf8'),
  );
  apiDependenciesReady =
    existsSync('server/node_modules/express') && esbuildPackage.version === '0.25.8';
} catch {
  apiDependenciesReady = false;
}

if (!apiDependenciesReady) {
  console.log('Installing API dependencies...');
  await execFileAsync(npmCommand, ['install', '--prefix', 'server'], { stdio: 'inherit' });
}

const processes = [
  spawn(npmCommand, ['run', 'web:dev'], { stdio: 'inherit' }),
  spawn(npmCommand, ['--prefix', 'server', 'run', 'dev'], { stdio: 'inherit' }),
];

let shuttingDown = false;

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of processes) child.kill('SIGTERM');
  process.exit(code);
}

for (const child of processes) {
  child.on('error', (error) => {
    console.error(error.message);
    shutdown(1);
  });
  child.on('exit', (code, signal) => {
    if (!shuttingDown && (code ?? 0) !== 0) {
      console.error(`A development process stopped${signal ? ` (${signal})` : ''}.`);
      shutdown(code ?? 1);
    }
  });
}

process.on('SIGINT', () => shutdown());
process.on('SIGTERM', () => shutdown());
