# zaweerAI — one-command dev setup for PowerShell
#
# Usage (from the repo root):
#   powershell -ExecutionPolicy Bypass -File .\scripts\dev.ps1
#
# What it does:
#   1. Creates .env from .env.example if it does not exist yet
#   2. Installs dependencies if node_modules is missing
#   3. Starts the API backend (port 8787) and the web app (port 5173)

$ErrorActionPreference = "Stop"

# Always run from the repo root (parent of scripts/)
Set-Location (Join-Path $PSScriptRoot "..")

Write-Host ""
Write-Host "  zaweerAI — dev setup" -ForegroundColor Cyan
Write-Host "  --------------------" -ForegroundColor DarkGray
Write-Host ""

# 0. Node must be installed
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "Node.js was not found. Install it from https://nodejs.org and run this again." -ForegroundColor Red
  exit 1
}

# 1. .env
if (-not (Test-Path ".env")) {
  Copy-Item ".env.example" ".env"
  Write-Host "[setup] Created .env from .env.example" -ForegroundColor Yellow
  Write-Host "        Add your APIURL / APIKEY (and Google OAuth keys if you want sign-in)," -ForegroundColor Yellow
  Write-Host "        then restart this script. The app runs in demo mode until keys are set." -ForegroundColor Yellow
  Write-Host ""
}

# 2. Dependencies
if (-not (Test-Path "node_modules")) {
  Write-Host "[setup] Installing dependencies (npm install)..." -ForegroundColor Cyan
  npm install
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  Write-Host ""
}

# 3. Run (backend + frontend together)
Write-Host "[run]   API    http://localhost:8787/api/health" -ForegroundColor Green
Write-Host "[run]   Web    http://localhost:5173" -ForegroundColor Green
Write-Host "        Press Ctrl+C to stop." -ForegroundColor DarkGray
Write-Host ""

npm run dev
