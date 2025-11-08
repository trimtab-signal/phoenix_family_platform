PR Title: chore(ci): upload Playwright artifacts; fix local E2E runner; add negative API tests and .gitignore

PR Body
-------
This PR hardens CI and local runs for the Phoenix Family Platform. It focuses on reproducible E2E runs, better diagnostics, and initial negative API tests.

Summary of changes
- CI improvements
  - Cache pip and node_modules to speed up CI runs.
  - Run backend pytest including the new negative tests (`tests/test_api_negative.py`, `tests/test_api_negative_more.py`).
  - Install `ffmpeg` on Ubuntu and Windows runners to reduce pydub warnings and support audio processing.
  - Emit Playwright HTML report and test-results; zip test-results for upload and make artifacts available on each run for diagnostics.
- Local runner
  - Fix `scripts/run_local_e2e.ps1` so it sets `VITE_DISABLE_SOUND_MODAL` by default (prevents headless runs from hanging).
  - Add `-AllowSoundModal` option for headed debugging.
- Tests and docs
  - Add `tests/test_api_negative.py` and `tests/test_api_negative_more.py` with negative cases for /api/audio/analyze and /api/models/upload.
  - Add `scripts/README.md` with exact PowerShell commands to run smoke checks and the E2E runner locally.
- Repo hygiene
  - Add a focused `.gitignore` to ignore virtualenvs, node_modules, runtime DBs, Playwright artifacts, logs, and editor state.

Why
---
- Reduce flakiness in CI runs.
- Surface Playwright artifacts for post-failure debugging instead of relying on noisy console logs.
- Add early negative tests to improve API robustness and catch regressions.

How to validate locally
-----------------------
1. Run smoke checks:

```pwsh
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\smoke_checks.ps1
```

2. Run the local E2E runner (headless):

```pwsh
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run_local_e2e.ps1
```

3. For headed debugging (interact with sound modal):

```pwsh
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run_local_e2e.ps1 -Headed -AllowSoundModal
```

Checklist before merging
- [ ] CI passes on ubuntu and windows jobs
- [ ] Playwright artifacts (playwright-report or zipped test-results) are available in the workflow run
- [ ] No secrets were accidentally committed (I backed up the original README to README.md.local.bak during merge)

If you want, I can create the PR title/body directly in the GitHub UI — the branch `e2e-ci-artifacts` is already pushed and ready: https://github.com/classicwilly/phoenix_family_platform/pull/new/e2e-ci-artifacts

Follow-ups (optional)
- Add Playwright browser caching to speed subsequent runs
- Upload traces only on failure to reduce storage (we currently upload test-results every run)
- Expand negative tests for rate-limiting, auth, and malformed multipart edge cases
