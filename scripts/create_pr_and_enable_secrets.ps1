<#
Idempotent convenience script to open a PR for the current branch and document required repo secrets.

This script does not modify repository settings or secrets (it cannot without GitHub API tokens).
It helps create the PR in the browser with a pre-filled PR body so maintainers can review and merge.

Usage (PowerShell):
  Set-Location C:\the_tits
  .\scripts\create_pr_and_enable_secrets.ps1 -Branch e2e-ci-artifacts
#>
param(
  [string]$Branch = "e2e-ci-artifacts",
  [string]$Base = "main",
  [switch]$OpenBrowser
)

# Ensure branch exists locally
$curr = git rev-parse --abbrev-ref HEAD 2>$null
if (-not $curr) {
  Write-Error "Not in a git repository or git not available"
  exit 2
}

if ($curr -ne $Branch) {
  Write-Output "Switching to branch $Branch"
  git checkout $Branch 2>$null | Out-Null
}

Write-Output "Pushing branch $Branch to origin (idempotent)"
git push -u origin $Branch

$prTitle = "ci: improve Playwright artifact collection + privacy gate for scheduled assistant seed"
$prBody = @"
This PR contains CI hardening and privacy improvements.

Changes:
- .github/workflows/e2e.yml
  - Run Playwright diary + smoke specs with a single worker (--workers=1).
  - Ensure Playwright generates an HTML report and a playwright-report directory.
  - Upload playwright-report/** and test-results/** recursively as CI artifacts to improve diagnosability.
- .github/workflows/assistant-seed-cron.yml
  - Introduce privacy-by-default: the scheduled assistant seeding step will only run when the repository secret ALLOW_EXTERNAL_API is explicitly set to '1'. If not set, the step is skipped.
- CI_PLAYWRIGHT.md and .github/SECRETS_USAGE.md
  - Local reproduction steps and secrets usage documentation.

Validation performed:
- Ran the Playwright smoke spec locally: 1 passed.

Notes for reviewers:
- To enable scheduled seeding, add a repository secret ALLOW_EXTERNAL_API = 1, and ensure ASSISTANT_BASE_URL and ASSISTANT_TOKEN are set and approved.
"@

# Create a GitHub compare URL that opens the PR with title/body pre-filled (web UI method)
$repoOrigin = git config --get remote.origin.url
if (-not $repoOrigin) { Write-Error "No remote origin configured"; exit 3 }

# Convert remote origin to https GitHub URL if possible
if ($repoOrigin -match "git@github.com:(.+)\.(git)$") {
  $repo = $Matches[1]
  $webRepo = "https://github.com/$repo"
} elseif ($repoOrigin -match "https://github.com/(.+)\.(git)$") {
  $repo = $Matches[1]
  $webRepo = "https://github.com/$repo"
} else {
  # fallback: open general compare page
  $webRepo = $repoOrigin
}

$compare = "$webRepo/compare/$Base...$Branch?expand=1&title=$(uri::EscapeDataString($prTitle))&body=$(uri::EscapeDataString($prBody))"

Write-Output "Opening browser to create PR: $compare"
if ($OpenBrowser) { Start-Process $compare } else { Write-Output "Run with -OpenBrowser to open the link in your default browser." }

Write-Output "PR draft URL is printed above. Please review and create the PR in GitHub UI."
