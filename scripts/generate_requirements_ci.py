#!/usr/bin/env python3
"""Generate a deterministic requirements-ci.txt for CI.

This script reads `requirements.txt` at the repo root and writes a
filtered `requirements-ci.txt` that excludes desktop/GUI-only packages
and comments. It always writes at least one minimal package if the
filtering would otherwise produce an empty file. This avoids flaky
CI behavior caused by empty requirement files.

Usage:
  python scripts/generate_requirements_ci.py /path/to/repo

Exit codes:
  0 - success and requirements-ci.txt written
  2 - input requirements.txt missing
"""
import sys
from pathlib import Path

REPO_ROOT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.cwd()
REQ_IN = REPO_ROOT / 'requirements.txt'
REQ_OUT = REPO_ROOT / 'requirements-ci.txt'

# Packages to always exclude from CI (desktop, GUI, platform-specific)
EXCLUDE_PATTERNS = [
    'kivy', 'pywin32', 'pythonnet', 'tk', 'pygame', 'pyside', 'PyQt',
    'pyobjc', 'pyglet', 'pyhook', 'pillow-simd', 'pycocoa'
]

# Minimal fallback requirements to ensure non-empty file
FALLBACK_LINES = [
    'fastapi>=0.95.0',
    'uvicorn[standard]>=0.22.0',
    'pydantic>=1.10.0'
]


def should_exclude(line: str) -> bool:
    ln = line.lower()
    if ln.startswith('#') or not ln.strip():
        return True
    for p in EXCLUDE_PATTERNS:
        if p.lower() in ln:
            return True
    return False


def main():
    if not REQ_IN.exists():
        print('requirements.txt not found at', REQ_IN)
        return 2
    out_lines = []
    with REQ_IN.open('r', encoding='utf-8', errors='replace') as f:
        for l in f:
            l2 = l.strip()
            if should_exclude(l2):
                continue
            out_lines.append(l2)

    if not out_lines:
        print('Filtered requirements empty; writing fallback minimal requirements')
        out_lines = FALLBACK_LINES

    # Write file atomically
    tmp = REQ_OUT.with_suffix('.tmp')
    with tmp.open('w', encoding='utf-8') as f:
        for l in out_lines:
            f.write(l.rstrip() + '\n')
    tmp.replace(REQ_OUT)
    print('Wrote', REQ_OUT, '(%d lines)' % (len(out_lines),))
    return 0


if __name__ == '__main__':
    sys.exit(main())
