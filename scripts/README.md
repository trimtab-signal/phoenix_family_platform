Playwright helper scripts

Usage (PowerShell):

- Run the diary E2E test and save artifacts:

  powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run_playwright_diary_runner.ps1

- Run the diagnostic console capture test:

  powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run_playwright_diag_runner.ps1

Notes:
- Scripts assume you ran `npm ci` in `PHOENIX_CORE/web_app/frontend` and `npx playwright install --with-deps`.
- Artifacts are placed in `PHOENIX_CORE/web_app/frontend/test-results/` with a timestamped folder.

Smoke scripts

This folder also contains small smoke-check scripts used to validate the backend quickly.

- `smoke_checks.ps1`
  - PowerShell shim that performs a quick GET `/api/status` and then invokes the Python helper to POST multipart payloads to the audio analyze and models upload endpoints.
  - Usage (PowerShell):
    powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\smoke_checks.ps1

- `smoke_upload_audio.py`
  - Python helper that posts two multipart requests:
    - POST `/api/audio/analyze` (file + `user_id` + `mode`)
    - POST `/api/models/upload` (file + `user_id`)
  - You can override the base URL via the `SMOKE_BASE` environment variable or pass the base URL as the first CLI argument. Default: `http://127.0.0.1:8000`
  - Usage (venv):
    C:\the_tits\.venv\Scripts\python.exe c:\the_tits\scripts\smoke_upload_audio.py
    # or override base
    SMOKE_BASE=http://127.0.0.1:8000 C:\the_tits\.venv\Scripts\python.exe c:\the_tits\scripts\smoke_upload_audio.py

Notes
- These scripts intentionally use tiny synthetic payloads and the app will often respond with simulated results in development.
- For CI: the Playwright job sets `VITE_DISABLE_SOUND_MODAL=1` to suppress the interactive sound unlock modal which can block headless runs.

Run the local E2E runner

Examples (PowerShell):

# Headless run (recommended for CI / fast local runs). This disables the interactive sound modal so tests won't hang waiting for user interaction.
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run_local_e2e.ps1

# Headed run (open browser windows) for debugging. This allows the sound modal so you can interact with it.
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run_local_e2e.ps1 -Headed -AllowSoundModal

# If you want to explicitly disable the sound modal even during headed runs, pass -AllowSoundModal:$false
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run_local_e2e.ps1 -Headed -AllowSoundModal:$false

Notes on Environment and Troubleshooting:
- If Playwright produces no stdout/stderr, check `PHOENIX_CORE/web_app/frontend/test-results/` and the timestamped folder under `scripts` artifacts for traces and screenshots.
- Use `Get-Process node` and `Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -match 'vite' }` to locate and kill stray dev server processes that may block ports.
