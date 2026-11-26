$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
Write-Host "=== NS APPLIED AI / Local website ===" -ForegroundColor Green
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "Node.js is missing. Install Node.js 20.19+ first: https://nodejs.org/" -ForegroundColor Red
  exit 1
}
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
  Write-Host "npm is missing. Reinstall Node.js with npm." -ForegroundColor Red
  exit 1
}
if (-not (Test-Path '.\node_modules')) {
  Write-Host "Installing dependencies (first run)..." -ForegroundColor Cyan
  & npm.cmd install
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
Write-Host "Starting local website. Open the URL printed below." -ForegroundColor Green
& npm.cmd run dev
exit $LASTEXITCODE
