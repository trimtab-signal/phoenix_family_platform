param(
  [string]$Port = '5001',
  [string]$ApiBackend = 'http://127.0.0.1:18000'
)

Write-Output "Starting static server: build on port $Port, API backend $ApiBackend (no test injection)"
Push-Location "${PSScriptRoot}\\..\\PHOENIX_CORE\\web_app\\frontend"

$env:API_BACKEND = $ApiBackend
$env:PORT = $Port
$env:INJECT_TEST_TOGGLE = '0'

# Start node server in a new background PowerShell process so the calling shell is free
$ps = Start-Process -FilePath pwsh -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-Command','node server.js' -PassThru -WindowStyle Hidden
Write-Output "Started node server (PID=$($ps.Id))"
Pop-Location
