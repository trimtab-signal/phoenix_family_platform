@echo off
REM start_static_no_inject.bat
REM Usage: start_static_no_inject.bat [PORT] [API_BACKEND]
SETLOCAL
SET PORT=%1
IF "%PORT%"=="" SET PORT=5001
SET API_BACKEND=%2
IF "%API_BACKEND%"=="" SET API_BACKEND=http://127.0.0.1:18000

PUSHD %~dp0\..\PHOENIX_CORE\web_app\frontend

REM Set env vars for this process and launch node in a new window
SET API_BACKEND=%API_BACKEND%
SET PORT=%PORT%
SET INJECT_TEST_TOGGLE=0

echo Starting static server on port %PORT% with API backend %API_BACKEND% (no test injection)
start "family-platform-static" cmd /c "node server.js"

POPD
ENDLOCAL
