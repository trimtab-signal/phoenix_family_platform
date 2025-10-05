#!/usr/bin/env node
// dev_start.js
// Runs preflight checks, then starts frontend (vite) and backend (uvicorn) processes.

const { spawn, spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const frontendDir = path.resolve(__dirname, '..'); // frontend
const repoRoot = path.resolve(__dirname, '..', '..', '..'); // repo root (c:\the_tits)
const backendDir = path.join(repoRoot, 'PHOENIX_CORE', 'web_app');

function runCheck() {
  console.log('Running preflight checks...');
  const res = spawnSync('node', [path.join(frontendDir, 'tools', 'check_prereqs.js')], { stdio: 'inherit' });
  return res.status === 0;
}

function startProcess(cmd, args, opts) {
  console.log(`Starting: ${cmd} ${args.join(' ')}`);
  // Avoid forcing a shell; spawn the executable directly for cross-platform reliability.
  const spawnOpts = Object.assign({ cwd: opts && opts.cwd ? opts.cwd : process.cwd(), stdio: 'inherit', shell: false }, opts || {});
  const p = spawn(cmd, args, spawnOpts);
  p.on('exit', (code) => {
    console.log(`${cmd} exited with code ${code}`);
  });
  p.on('error', (err) => {
    console.error(`Failed to start ${cmd}:`, err && err.message ? err.message : err);
  });
  return p;
}

if (!runCheck()) {
  console.error('Preflight failed. Fix issues and try again.');
  process.exit(2);
}

// Start frontend
// Use platform-appropriate npm command on Windows (npm.cmd)
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';
const frontend = startProcess(npmCmd, ['run', 'start'], { cwd: frontendDir });

// Start backend using python -m uvicorn web_app.main:app
// Try to locate venv python first (.venv/Scripts/python.exe on Windows, .venv/bin/python on *nix)
let pythonCmd = 'python';
const venvWin = path.join(repoRoot, '.venv', 'Scripts', 'python.exe');
const venvNix = path.join(repoRoot, '.venv', 'bin', 'python');
if (fs.existsSync(venvWin)) pythonCmd = venvWin;
else if (fs.existsSync(venvNix)) pythonCmd = venvNix;

// Make the uvicorn reload watcher opt-in. Running with the reloader spawns helper
// processes and can cause SIGINT (signal 2) to be observed when parent processes
// are terminated. For reliable E2E tests we avoid --reload unless explicitly set.
const backendArgs = ['-m', 'uvicorn', 'web_app.main:app', '--host', '127.0.0.1', '--port', '8000'];
if (process.env.UVICORN_RELOAD === '1') {
  backendArgs.push('--reload');
}

// Ensure backend working directory exists; use package root so 'web_app' module is importable
const backendCwd = fs.existsSync(backendDir) ? backendDir : path.resolve(repoRoot);
// Ensure backend has PYTHONPATH so imports like PHOENIX_CORE resolve
const backendEnv = Object.assign({}, process.env, { PYTHONPATH: repoRoot });
const backend = startProcess(pythonCmd, backendArgs, { cwd: backendCwd, env: backendEnv });

// forward signals to children
['SIGINT','SIGTERM'].forEach(sig => {
  process.on(sig, () => {
    console.log('Received', sig, 'forwarding to child processes...');
    try { frontend.kill(sig); } catch(e) {}
    try { backend.kill(sig); } catch(e) {}
    process.exit();
  });
});

console.log('Dev start launched. Frontend and backend running.');
