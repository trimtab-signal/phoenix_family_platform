Playwright CI and local reproduction

This file explains how the repository's Playwright smoke test is run in CI and how to reproduce it locally.

CI behavior (summary)
- Workflow: `.github/workflows/e2e.yml` runs on push/pull_request to `main`.
- Jobs:
  - `backend-install-test`: installs backend dependencies, runs fast pytest suites, and creates artifacts.
  - `frontend-playwright`: installs Node, installs frontend deps (detects `PHOENIX_CORE/web_app/frontend`), runs `npx playwright install --with-deps`, starts the backend on `127.0.0.1:8000`, then runs the Playwright diary and smoke specs.
- Artifacts uploaded:
  - `PHOENIX_CORE/web_app/frontend/playwright-report/**`
  - `PHOENIX_CORE/web_app/frontend/test-results/**`
  - `playwright-test-results-*.zip` and frontend diagnostics zips

Local reproduction

1) From the repository root, start the backend (uvicorn):

```powershell
# Activate your venv first if you use one
C:/the_tits/.venv/Scripts/python.exe -m uvicorn PHOENIX_CORE.web_app.web_app.main:app --host 127.0.0.1 --port 8000
```

2) From `PHOENIX_CORE/web_app/frontend`, install deps and Playwright browsers once:

```powershell
cd PHOENIX_CORE/web_app/frontend
npm ci
npx playwright install --with-deps
```

3) Run the smoke spec (single worker, Chromium):

```powershell
npx playwright test tests/playwright/smoke.spec.ts --project=chromium --reporter=list --workers=1
```

Notes and troubleshooting
- If the frontend is served on a non-standard port in your environment, set `FRONTEND_URL` in the environment to the base URL (e.g. `http://127.0.0.1:5000`). The test probes common ports if this is not set.
- The Playwright test proxies `/api/*` requests to `http://127.0.0.1:8000` so the backend must be reachable there.
- CI sets `VITE_DISABLE_SOUND_MODAL=1` to avoid startup modal overlays; you can set this locally too.
- Artifacts produced by Playwright are under `PHOENIX_CORE/web_app/frontend/test-results/` and `PHOENIX_CORE/web_app/frontend/playwright-report/`.

If you want, I can open a PR with the workflow change and this documentation.