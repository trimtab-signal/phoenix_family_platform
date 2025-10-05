#!/usr/bin/env node
/*
  Simple cross-platform prerequisites checker for frontend/backend local dev.
  Checks:
   - Node and npm
   - node_modules exists
   - Python is installed
   - Virtualenv exists (looks for .venv or venv)
   - Python packages: fastapi, uvicorn
   - unified_family_platform.db exists
   - ffmpeg available (for sound)
   - Ports (3000/3001/8000) not already in use

  Usage: node tools/check_prereqs.js
*/

const { execSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function ok(msg) { console.log('\x1b[32m[OK]\x1b[0m', msg); }
function warn(msg) { console.log('\x1b[33m[WARN]\x1b[0m', msg); }
function fail(msg) { console.log('\x1b[31m[FAIL]\x1b[0m', msg); }

let hadError = false;

function checkCommand(cmd, args = ['--version']) {
  try {
    execSync([cmd, ...args].join(' '), { stdio: 'ignore' });
    return true;
  } catch (e) {
    return false;
  }
}

// 1. Node & npm
try {
  const nodeV = execSync('node --version', { encoding: 'utf8' }).trim();
  ok('Node ' + nodeV);
} catch (e) {
  fail('Node not found in PATH. Install Node.js (>=16 LTS)'); hadError = true;
}
try {
  const npmV = execSync('npm --version', { encoding: 'utf8' }).trim();
  ok('npm ' + npmV);
} catch (e) {
  fail('npm not found in PATH. Install Node/npm'); hadError = true;
}

// 2. node_modules
const nodeModulesPath = path.resolve(__dirname, '..', 'node_modules');
if (fs.existsSync(nodeModulesPath)) ok('node_modules present'); else { warn('node_modules missing. Run `npm install` in frontend'); }

// 3. Python
if (checkCommand('python', ['--version']) || checkCommand('python3', ['--version'])) {
  ok('Python available');
} else { fail('Python not found in PATH. Install Python 3.10+'); hadError = true; }

// 4. virtualenv / venv (.venv or venv)
const projectRoot = path.resolve(__dirname, '..', '..', '..');
const venvPaths = [path.join(projectRoot, '.venv'), path.join(projectRoot, 'venv')];
const venvExists = venvPaths.some(p => fs.existsSync(p));
if (venvExists) ok('Python virtualenv present'); else warn('No Python virtualenv found (.venv or venv). Recommended to create one.');

// 5. Check python packages quick (fastapi, uvicorn) by trying module import
(function checkPyModules() {
  try {
    const code = `import importlib, sys; mods = ['fastapi','uvicorn']; missing=[];\nfor m in mods:\n try:\n  importlib.import_module(m)\n except Exception as e:\n  missing.append(m)\nif missing:\n print('MISSING:'+','.join(missing));`;
    const res = spawnSync('python', ['-c', code], { encoding: 'utf8' });
    const out = (res.stdout||'') + (res.stderr||'');
    if (out.includes('MISSING:')) {
      const missing = out.split('MISSING:')[1].trim();
      warn('Python packages missing: ' + missing + '. Install with `pip install -r requirements.txt`');
    } else {
      ok('Python packages fastapi/uvicorn available (or check suppressed)');
    }
  } catch (e) {
    warn('Could not verify python packages.');
  }
})();

// 6. unified_family_platform.db exists (common shared DB)
const dbPath = path.resolve(projectRoot, 'unified_family_platform.db');
if (fs.existsSync(dbPath)) ok('unified_family_platform.db present'); else warn('unified_family_platform.db missing. Some features may be disabled.');

// 7. ffmpeg (for sound/pydub)
if (checkCommand('ffmpeg', ['-version'])) ok('ffmpeg available'); else warn('ffmpeg not found. Audio features may be limited.');

// 8. Port availability (3000/3001/8000)
function portInUseWin(port) {
  try {
    const out = execSync(`netstat -ano | findstr ":${port} "`, { encoding: 'utf8' });
    return !!out.trim();
  } catch (e) { return false; }
}
[3000,3001,8000].forEach(p => {
  if (portInUseWin(p)) warn(`Port ${p} appears in use. This may conflict with dev servers.`); else ok(`Port ${p} free`);
});

if (hadError) {
  console.error('\nPrereq check failed. Fix errors and re-run.');
  process.exit(2);
} else {
  console.log('\nPrereq check completed (warnings may exist).');
  process.exit(0);
}
