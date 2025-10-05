# Start proxy with explicit env vars for deterministic runs
# Usage: pwsh -NoProfile -ExecutionPolicy Bypass -File start_proxy.ps1

Push-Location $PSScriptRoot
Write-Output "Starting frontend proxy from: $PWD"
$env:API_BACKEND = 'http://127.0.0.1:18000'
$env:PORT = '5001'
$env:INJECT_TEST_TOGGLE = '1'
Write-Output "API_BACKEND=$env:API_BACKEND PORT=$env:PORT INJECT_TEST_TOGGLE=$env:INJECT_TEST_TOGGLE"
# Start node server (foreground)
node server.js
Pop-Location
