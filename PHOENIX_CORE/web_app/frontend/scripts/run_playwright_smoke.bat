@echo off
REM run_playwright_smoke.bat [FRONTEND_URL] [BACKEND_URL]
SETLOCAL
SET FRONTEND_URL=%1
IF "%FRONTEND_URL%"=="" SET FRONTEND_URL=http://127.0.0.1:5001
SET BACKEND_URL=%2
IF "%BACKEND_URL%"=="" SET BACKEND_URL=http://127.0.0.1:18000

PUSHD %~dp0\..\PHOENIX_CORE\web_app\frontend

echo Running Playwright smoke test against %FRONTEND_URL% (backend %BACKEND_URL%)
SET FRONTEND_URL=%FRONTEND_URL%
SET BACKEND_URL=%BACKEND_URL%
SET SHOW_ASSISTANT=1

cmd /c "npx playwright test tests/playwright/smoke.spec.ts --project=chromium -g smoke --reporter=list"

POPD
ENDLOCAL
