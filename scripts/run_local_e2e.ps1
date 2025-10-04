<#
Automated local E2E runner for Phoenix frontend.

What it does:
- Starts Vite bound to 127.0.0.1:3000 in a child process
- Waits for the dev server to respond (health probe)
- Runs Playwright test(s) with trace enabled
- Collects artifacts into ./test-results/e2e-<timestamp>/
- Shuts down Vite when finished

Usage:
  powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\run_local_e2e.ps1 [-Headed]

Pass -Headed to run Playwright in headed mode for debugging.

#>
param(
    [switch]$Headed,
    # If set, allow the interactive sound-unlock modal in the browser during headed runs.
    [switch]$AllowSoundModal,
    [int]$ServerWaitSeconds = 60,
    [int]$PlaywrightTimeoutSeconds = 600,
    [int]$OverallTimeoutSeconds = 900,
    # Milliseconds for Playwright test to poll/wait for dev server (can be set low for quick local debugging)
    [int]$DevServerTimeoutMs = 60000
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$frontendDir = Join-Path $PSScriptRoot "..\PHOENIX_CORE\web_app\frontend"
Push-Location $frontendDir

function Write-Log($msg, $color = 'White') {
    $ts = Get-Date -Format "yyyy-MM-ddTHH:mm:ss.fff"
    Write-Host "[$ts] $msg" -ForegroundColor $color
}

# Render a marquee/windowed slice of text for a scrolling banner
function Get-MarqueeText($text, $width, $offset) {
    $sep = '   '
    $s = $text + $sep
    # ensure source long enough
    while ($s.Length -lt ($width + 10)) { $s += $s }
    $pos = [int]($offset % $s.Length)
    if ($pos + $width -le $s.Length) {
        return $s.Substring($pos, $width)
    } else {
        $part1 = $s.Substring($pos)
        $part2 = $s.Substring(0, $width - $part1.Length)
        return $part1 + $part2
    }
}

Write-Log "Starting local E2E runner..." 'Cyan'

# Prepare artifact dir
$ts = Get-Date -Format "yyyyMMdd_HHmmss"
$artifactDir = Join-Path $frontendDir "test-results\e2e-$ts"
New-Item -ItemType Directory -Force -Path $artifactDir | Out-Null

# Playwright writes test artifacts into the frontend test-results folder; define early so the watch loop can inspect it
$playResultsPath = Join-Path $frontendDir 'test-results'

# Start Vite explicitly bound to 127.0.0.1
Write-Host "Starting Vite on 127.0.0.1:3000..."
function Command-Exists($name) {
    try {
        $null = Get-Command $name -ErrorAction Stop
        return $true
    } catch { return $false }
}

# Prereqs
if (-not (Command-Exists 'node')) { Write-Host "ERROR: node is not installed or not on PATH." -ForegroundColor Red; Pop-Location; exit 2 }
if (-not (Command-Exists 'npm')) { Write-Host "ERROR: npm is not installed or not on PATH." -ForegroundColor Red; Pop-Location; exit 2 }

# Ensure dependencies are installed (fast path)
if (-not (Test-Path -Path (Join-Path $frontendDir 'node_modules'))) {
    Write-Host "node_modules missing, running npm ci..." -ForegroundColor Yellow
    # run npm ci via Start-Process so we can show a spinner + timer during the install
    $npmOut = Join-Path $artifactDir 'npm_ci_stdout.log'
    $npmErr = Join-Path $artifactDir 'npm_ci_stderr.log'
    $npmProc = Start-Process -FilePath 'npm' -ArgumentList 'ci' -RedirectStandardOutput $npmOut -RedirectStandardError $npmErr -NoNewWindow -PassThru
    # spinner + timer
    $spin = @('|','/','-','\\')
    $s = [Diagnostics.Stopwatch]::StartNew()
    $si = 0
    while (-not $npmProc.HasExited) {
        $elapsed = [int]$s.Elapsed.TotalSeconds
        $elapsedFmt = "{0:D2}:{1:D2}" -f ([int]($elapsed/60)), ($elapsed % 60)
    Write-Host -NoNewline ("`r$($spin[$si]) npm ci - Elapsed: $elapsedFmt   ")
        $si = ($si + 1) % $spin.Length
        Start-Sleep -Milliseconds 250
    }
    Write-Host "`n"
    if ($npmProc.ExitCode -ne 0) {
        Write-Log "npm ci failed (exit code $($npmProc.ExitCode)). See $npmErr and $npmOut" 'Red'
        throw "npm ci failed"
    }
}

# Check port availability
$portCheck = Test-NetConnection -ComputerName 127.0.0.1 -Port 3000 -WarningAction SilentlyContinue
if ($portCheck.TcpTestSucceeded) {
    Write-Host "Port 3000 appears in use. Attempting to detect and stop stale Vite processes..." -ForegroundColor Yellow
    # Try to find processes that are running the vite CLI from this frontend folder
    $possibleViteCli = Join-Path $frontendDir 'node_modules\vite\bin\vite.js'
    $found = @()
    Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and ($_.CommandLine -like "*$possibleViteCli*") } | ForEach-Object {
        $found += $_
    }
    if ($found.Count -gt 0) {
        foreach ($p in $found) {
            try {
                Write-Host "Killing stale Vite process PID=$($p.ProcessId)" -ForegroundColor Yellow
                Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
            } catch { }
        }
        Start-Sleep -Milliseconds 500
        # re-check
        $portCheck = Test-NetConnection -ComputerName 127.0.0.1 -Port 3000 -WarningAction SilentlyContinue
        if ($portCheck.TcpTestSucceeded) {
            Write-Host "ERROR: Port 3000 still in use after attempting to stop stale vite. Please free the port and retry." -ForegroundColor Red
            Pop-Location
            exit 3
        }
    } else {
        Write-Host "No stale Vite process detected. Please free port 3000 or change the script port." -ForegroundColor Red
        Pop-Location
        exit 3
    }
}

# Launch Vite with Start-Process so we can capture its PID and logs
$stdOutPath = Join-Path $artifactDir "vite_stdout.log"
$stdErrPath = Join-Path $artifactDir "vite_stderr.log"
Write-Host "Starting Vite via node (vite CLI) (logs: $stdOutPath, $stdErrPath)"
# Use node to run the local vite CLI directly to avoid npx PowerShell wrapper quirks
$nodeCmd = (Get-Command node -ErrorAction Stop).Path
$viteCli = Join-Path $frontendDir 'node_modules\vite\bin\vite.js'
if (-not (Test-Path $viteCli)) {
    Write-Host "ERROR: vite CLI not found at $viteCli. Ensure dependencies are installed." -ForegroundColor Red
    Pop-Location
    exit 4
}
# Use an ArgumentList array to avoid quoting/escaping issues and start in a hidden window to detach from the current console
$viteArgsArray = @($viteCli, '--host', '127.0.0.1', '--port', '3000')
$startProc = Start-Process -FilePath $nodeCmd -ArgumentList $viteArgsArray -RedirectStandardOutput $stdOutPath -RedirectStandardError $stdErrPath -WindowStyle Hidden -PassThru

# Ensure we always try to kill the process on exit
# Start a watchdog background job that will forcibly abort after an overall timeout to avoid orphaned processes
$watchdogJob = Start-Job -ScriptBlock {
    param($timeoutSec, $scriptPid)
    Start-Sleep -Seconds $timeoutSec
    try {
        Write-Host "[watchdog] overall timeout reached ($timeoutSec s). Attempting to stop processes..."
        if ($scriptPid) { Stop-Process -Id $scriptPid -Force -ErrorAction SilentlyContinue }
    } catch { }
} -ArgumentList $OverallTimeoutSeconds, $startProc.Id

try {

    # Wait for server to be reachable
    $rootUrl = 'http://127.0.0.1:3000/'
    $start = [DateTime]::UtcNow
    $ok = $false
    Write-Log "Waiting for $rootUrl to respond (timeout: ${ServerWaitSeconds}s)..."
    # spinner + timer while waiting for the dev server so user sees movement and time
    $spinner = @('|','/','-','\\')
    $spinIdx = 0
    $waitWatch = [Diagnostics.Stopwatch]::StartNew()
    while ($waitWatch.Elapsed.TotalSeconds -lt $ServerWaitSeconds) {
        try {
            $r = Invoke-WebRequest -Uri $rootUrl -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
            if ($r.StatusCode -eq 200) { $ok = $true; break }
        } catch {
            $elapsed = [int]$waitWatch.Elapsed.TotalSeconds
            $remaining = [int]([Math]::Max(0, $ServerWaitSeconds - $elapsed))
            $elapsedFmt = "{0:D2}:{1:D2}" -f ([int]($elapsed/60)), ($elapsed % 60)
            $remainingFmt = "{0:D2}:{1:D2}" -f ([int]($remaining/60)), ($remaining % 60)
            Write-Host -NoNewline ("`r$($spinner[$spinIdx]) Waiting for dev server... Elapsed: $elapsedFmt  Remaining: $remainingFmt   ")
            $spinIdx = ($spinIdx + 1) % $spinner.Length
            Start-Sleep -Milliseconds 250
        }
    }
    Write-Host "`n"

    if (-not $ok) {
        Write-Log "ERROR: Dev server did not respond within ${ServerWaitSeconds} seconds. See logs: $stdOutPath, $stdErrPath" 'Red'
        # Dump small tail of logs
        Get-Content -Path $stdOutPath -Tail 200 -ErrorAction SilentlyContinue | ForEach-Object { Write-Host $_ }
        Get-Content -Path $stdErrPath -Tail 200 -ErrorAction SilentlyContinue | ForEach-Object { Write-Host $_ }
        throw "Dev server not responding"
    }

    Write-Log "Dev server reachable. Running Playwright tests..." 'Green'

    # Run playwright in a child process with timeout and captured stdout/stderr
    $playStdOutPath = Join-Path $artifactDir "playwright_stdout.log"
    $playStdErrPath = Join-Path $artifactDir "playwright_stderr.log"
    $playArgs = @('test','tests/playwright/diary.spec.ts','--reporter=list','--workers=1','--trace=on')
    if ($Headed) { $playArgs += '--headed' }
    Write-Log "Executing: npx.cmd $($playArgs -join ' ')"

    $npxCmd = 'npx.cmd'
    try { Get-Command $npxCmd -ErrorAction Stop | Out-Null } catch { Write-Log "ERROR: npx.cmd not found on PATH." 'Red'; $exitCode = 2; return $exitCode }

    # Prefer using the project's local Playwright CLI (node_modules\.bin\playwright.cmd) to avoid global/local version mismatches
    $localPlaywrightCmd = Join-Path $frontendDir 'node_modules\.bin\playwright.cmd'
    if (-not (Test-Path $localPlaywrightCmd)) {
        Write-Log "Local Playwright CLI not found at $localPlaywrightCmd. Ensuring project dependencies are installed (npm ci)..." 'Yellow'
        try {
            & npm ci
        } catch {
            Write-Log "npm ci failed: $($_.Exception.Message)" 'Red'
            throw
        }
    }

    # After ensuring dependencies, run playwright install to fetch browser binaries
    $playInstallCmd = if (Test-Path $localPlaywrightCmd) { "`"$localPlaywrightCmd`" install --with-deps" } else { "npx.cmd playwright install --with-deps" }
    Write-Log "Installing Playwright browsers..."
    try {
        $pwInstallOut = Join-Path $artifactDir 'playwright_install_stdout.log'
        $pwInstallErr = Join-Path $artifactDir 'playwright_install_stderr.log'
        if (Test-Path $localPlaywrightCmd) {
            $instProc = Start-Process -FilePath $localPlaywrightCmd -ArgumentList 'install','--with-deps' -RedirectStandardOutput $pwInstallOut -RedirectStandardError $pwInstallErr -NoNewWindow -PassThru
        } else {
            $instProc = Start-Process -FilePath 'npx.cmd' -ArgumentList 'playwright','install','--with-deps' -RedirectStandardOutput $pwInstallOut -RedirectStandardError $pwInstallErr -NoNewWindow -PassThru
        }
    # spinner + timer while install runs
    $spin = @('|','/','-','\\')
        $s = [Diagnostics.Stopwatch]::StartNew()
        $si = 0
        while (-not $instProc.HasExited) {
            $elapsed = [int]$s.Elapsed.TotalSeconds
            $elapsedFmt = "{0:D2}:{1:D2}" -f ([int]($elapsed/60)), ($elapsed % 60)
            Write-Host -NoNewline ("`r$($spin[$si]) playwright install - Elapsed: $elapsedFmt   ")
            $si = ($si + 1) % $spin.Length
            Start-Sleep -Milliseconds 250
        }
        Write-Host "`n"
        if ($instProc.ExitCode -ne 0) {
            Write-Log "Warning: Playwright browser install failed (exit code $($instProc.ExitCode)). See $pwInstallErr and $pwInstallOut" 'Yellow'
        }
    } catch {
        Write-Log "Warning: Playwright browser install failed (continuing). Error: $($_.Exception.Message)" 'Yellow'
    }

    # Build a cmd.exe command line that invokes the local playwright (or npx) and redirects stdout/stderr to files so the outputs are reliably captured
    if (Test-Path $localPlaywrightCmd) {
        $playExec = "`"$localPlaywrightCmd`""
        $playCmd = "$playExec $($playArgs -join ' ')"
    } else {
        $playCmd = "npx.cmd playwright $($playArgs -join ' ')"
    }

    # Ensure paths are quoted inside the cmd string
    $redir = "> `"$playStdOutPath`" 2> `"$playStdErrPath`""
    $cmdLine = "/c $playCmd $redir"
    Write-Log "Launching Playwright via cmd.exe: $cmdLine"

    # Launch Playwright via Start-Process (PowerShell) using the local CLI if available to avoid cmd quoting issues
    if (Test-Path $localPlaywrightCmd) {
        $playExe = $localPlaywrightCmd
        $playArgsList = $playArgs
    } else {
        $playExe = 'npx.cmd'
        $playArgsList = @('playwright') + $playArgs
    }

    # Make the dev-server polling timeout available to Playwright tests via environment
    try {
        $env:DEV_SERVER_TIMEOUT_MS = [string]$DevServerTimeoutMs
        Write-Log "Exported DEV_SERVER_TIMEOUT_MS=$env:DEV_SERVER_TIMEOUT_MS to child processes" 'Cyan'
    } catch { }

    # Control the interactive sound-unlock modal in the frontend. By default, disable it so CI/headless runs are non-interactive.
    try {
        if ($AllowSoundModal) {
            Remove-Item Env:\VITE_DISABLE_SOUND_MODAL -ErrorAction SilentlyContinue
            Write-Log "Playwright will ALLOW the sound modal (headed debugging)." 'Yellow'
        } else {
            $env:VITE_DISABLE_SOUND_MODAL = '1'
            Write-Log "Exported VITE_DISABLE_SOUND_MODAL=1 to child processes (sound modal disabled)" 'Cyan'
        }
    } catch { }

    Write-Log "Launching Playwright ($playExe) with args: $($playArgsList -join ' ')"

    try {
        $proc = Start-Process -FilePath $playExe -ArgumentList $playArgsList -RedirectStandardOutput $playStdOutPath -RedirectStandardError $playStdErrPath -WindowStyle Hidden -PassThru
    } catch {
        Write-Log "ERROR: failed to start Playwright process: $($_.Exception.Message)" 'Red'
        throw
    }

    if (-not $proc) { Write-Log "Failed to start Playwright process." 'Red'; $exitCode = 2; return $exitCode }

    # Wait for Playwright with timeout (seconds)
    $pwTimeout = [int]$PlaywrightTimeoutSeconds
    Write-Log "Patience... waiting up to ${pwTimeout}s for Playwright to finish..." 'Cyan'

    # spinner + timer while Playwright runs
    $stopwatch = [Diagnostics.Stopwatch]::StartNew()
    $spinner = @('|','/','-','\\')
    $spinIdx = 0

    # prepare small live-tail snapshots so users can see real Playwright output as it arrives
    $lastStdOutSnapshot = ''
    $lastStdErrSnapshot = ''
    $seenArtifacts = @{}

    while (-not $proc.HasExited -and $stopwatch.Elapsed.TotalSeconds -lt $pwTimeout) {
        $elapsed = [int]$stopwatch.Elapsed.TotalSeconds
        $remaining = [int]([Math]::Max(0, $pwTimeout - $elapsed))
        $elapsedFmt = "{0:D2}:{1:D2}" -f ([int]($elapsed/60)), ($elapsed % 60)
        $remainingFmt = "{0:D2}:{1:D2}" -f ([int]($remaining/60)), ($remaining % 60)

        # Print spinner+timer in-place
        Write-Host -NoNewline ("`r$($spinner[$spinIdx]) Waiting for Playwright... Elapsed: $elapsedFmt Remaining: $remainingFmt   ")
        $spinIdx = ($spinIdx + 1) % $spinner.Length

        # Read recent Playwright stdout/stderr (last 20 lines) and print if changed
        try {
            $curOut = ''
            if (Test-Path $playStdOutPath) { $curOut = (Get-Content -Path $playStdOutPath -ErrorAction SilentlyContinue -Tail 20) -join "`n" }
            if ($curOut -and $curOut -ne $lastStdOutSnapshot) {
                Write-Host "`n[playwright stdout]" -ForegroundColor Cyan
                Write-Host $curOut
                $lastStdOutSnapshot = $curOut
            }
        } catch { }
        try {
            $curErr = ''
            if (Test-Path $playStdErrPath) { $curErr = (Get-Content -Path $playStdErrPath -ErrorAction SilentlyContinue -Tail 20) -join "`n" }
            if ($curErr -and $curErr -ne $lastStdErrSnapshot) {
                Write-Host "`n[playwright stderr]" -ForegroundColor Yellow
                Write-Host $curErr
                $lastStdErrSnapshot = $curErr
            }
        } catch { }

        # Detect newly created Playwright artifacts (trace, screenshots) under the Playwright test-results folder
        try {
            if (Test-Path $playResultsPath) {
                Get-ChildItem -Path $playResultsPath -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object {
                    if (-not $seenArtifacts.ContainsKey($_.FullName)) {
                        $seenArtifacts[$_.FullName] = $true
                        Write-Host "`n[artifact created] $($_.FullName)" -ForegroundColor Green
                    }
                }
            }
        } catch { }

        Start-Sleep -Milliseconds 250
    }
    # ensure we move to a new line after spinner
    Write-Host "`n"

    if (-not $proc.HasExited) {
        Write-Log "Playwright timed out after ${pwTimeout}s. Killing process..." 'Yellow'
        try { $proc.Kill() } catch { }
        $exitCode = 124
    } else {
        try { $exitCode = $proc.ExitCode } catch { $exitCode = 0 }
    }

    # If stdout/stderr are empty, dump a short message to help diagnose why Playwright appeared to hang
    try {
        $soSize = (Get-Item -Path $playStdOutPath -ErrorAction SilentlyContinue).Length
    } catch { $soSize = 0 }
    try {
        $seSize = (Get-Item -Path $playStdErrPath -ErrorAction SilentlyContinue).Length
    } catch { $seSize = 0 }
    if ($soSize -eq 0 -and $seSize -eq 0) {
        Write-Log "Warning: Playwright produced no stdout/stderr. Inspecting process list for 'playwright' or node child processes..." 'Yellow'
        try {
            Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and ($_.CommandLine -match 'playwright' -or $_.CommandLine -match 'node') } | Select-Object ProcessId, CommandLine | ForEach-Object { Write-Host $_.ProcessId $_.CommandLine }
        } catch { }
    }

    # Copy playwright artifacts
    $playResultsPath = Join-Path $frontendDir 'test-results'
    if (Test-Path -Path $playResultsPath) {
        Get-ChildItem -Path $playResultsPath -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object {
            try {
                # Compute a relative path for the artifact so Join-Path doesn't treat it as rooted when it begins with a backslash
                $relative = $_.FullName.Substring($playResultsPath.Length)
                $relative = $relative.TrimStart('\','/')
                $dest = Join-Path $artifactDir $relative
                $destDir = Split-Path $dest -Parent
                if (-not (Test-Path $destDir)) { New-Item -ItemType Directory -Force -Path $destDir | Out-Null }
                Copy-Item -LiteralPath $_.FullName -Destination $dest -Force -ErrorAction Stop
            } catch {
                Write-Host "Warning: failed to copy artifact $($_.FullName): $($_.Exception.Message)" -ForegroundColor Yellow
            }
        }
    }

    return $exitCode
} finally {
    Write-Log "Cleaning up: stopping Vite process (if running)..." 'Yellow'
    try { if ($startProc -and -not $startProc.HasExited) { $startProc.Kill() } } catch {}
    # Attempt to kill any lingering Playwright worker processes spawned by npx (node)
    try {
        Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and ($_.CommandLine -match 'playwright') } | ForEach-Object {
            try { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue } catch { }
        }
    } catch { }

    # Stop and remove watchdog job
    try {
        if ($watchdogJob -and (Get-Job -Id $watchdogJob.Id -ErrorAction SilentlyContinue)) {
            Stop-Job -Job $watchdogJob -ErrorAction SilentlyContinue
            Remove-Job -Job $watchdogJob -Force -ErrorAction SilentlyContinue
        }
    } catch { }

    Pop-Location
}
