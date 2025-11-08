# phoenix_family_platform

<!-- ci: diagnostic trigger 2025-10-04 -->

## Development & E2E

Quick commands to run local smoke checks, E2E, and to open the PR for CI validation.

Prereqs
- Python (the repo uses a virtual environment; `test_env` is used locally in CI scripts)
- Node 18+ and npm
- PowerShell for the Windows runner scripts

Run the backend smoke checks (quick API sanity):

```pwsh
# from repo root
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\smoke_checks.ps1
```

Run the local E2E runner (headless — recommended for CI):

```pwsh
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run_local_e2e.ps1
```

Run the local E2E runner in headed mode (for interactive debugging — allows sound modal):

```pwsh
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run_local_e2e.ps1 -Headed -AllowSoundModal
```

Open the PR (one-click)
- Branch `e2e-ci-artifacts` contains CI improvements and tests. Open:

	https://github.com/classicwilly/phoenix_family_platform/pull/new/e2e-ci-artifacts

Troubleshooting tips
- If Playwright produces no stdout/stderr, inspect `PHOENIX_CORE/web_app/frontend/test-results/` and the branch artifacts uploaded by CI.
- If ports are in use, find and stop the process:

```pwsh
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess
Stop-Process -Id <pid> -Force
```

- To untrack already-committed runtime files after updating `.gitignore`:

```pwsh
git rm -r --cached node_modules
git rm --cached *.db || echo 'no runtime dbs tracked'
git commit -m "chore: untrack runtime artifacts"
git push
```
