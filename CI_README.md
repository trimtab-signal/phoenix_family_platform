CI debugging helper

This repository's Actions workflow ` .github/workflows/e2e.yml` uploads diagnostic logs when runs are executed. Use these steps to fetch logs locally or via the GitHub UI.

1) View logs in GitHub Actions (no token needed)
   - Open: https://github.com/classicwilly/phoenix_family_platform/actions
   - Select the failing workflow run for branch `e2e-ci-artifacts` (see run_number and timestamps in `runs.json`)
   - Open the `ubuntu-e2e` job and scroll. The workflow prints the first and last ~200 lines of `backend_install.log` and `backend_smoke.log` between these markers:
     ---- BEGIN backend_install.log ----
     (log contents...)
     ---- END backend_install.log ----

2) Download artifacts locally (requires token for private repos or to use REST API)
   - Create a short-lived GitHub Personal Access Token (PAT) with `repo:read` or `actions:read`.
   - Set it in PowerShell before running the helper downloader:
     $Env:GITHUB_TOKEN = "ghp_..."
     C:/the_tits/.venv/Scripts/python.exe c:\the_tits\scripts\download_artifact.py 4181718469

3) If you don't have a token, copy-paste the printed log block from the Actions job console and paste it into an issue or here for analysis.

4) CI changes applied by the team so far:
   - `requirements-ci.txt` is generated on the runner by excluding desktop/window-only packages.
   - Additional apt packages are installed (libav*, portaudio, libasound, libjpeg, libpng) to reduce pip wheel build failures.
   - The workflow uploads `backend-install-log` and `backend-smoke-log` artifacts and prints them to console for quick inspection.

If you want me to continue, either paste the `backend_install.log` block from the GitHub Actions job console or provide a short-lived PAT and I'll download the artifact, parse the pip traceback, and open a PR with the minimal fix.
