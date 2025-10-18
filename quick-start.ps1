# Quick Start Script
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Gym Management App - Quick Start" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking Node.js..." -ForegroundColor Yellow
if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeVersion = node --version
    Write-Host "✓ Node.js found: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "✗ Node.js not found. Please install from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Check if Rust is installed
Write-Host "Checking Rust..." -ForegroundColor Yellow
if (Get-Command cargo -ErrorAction SilentlyContinue) {
    $rustVersion = cargo --version
    Write-Host "✓ Rust found: $rustVersion" -ForegroundColor Green
} else {
    Write-Host "✗ Rust not found. Installing..." -ForegroundColor Yellow
    Write-Host "Please install from: https://rustup.rs/" -ForegroundColor Yellow
    Start-Process "https://rustup.rs/"
    exit 1
}

Write-Host ""
Write-Host "Installing npm dependencies..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Dependencies installed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "==================================" -ForegroundColor Cyan
    Write-Host "Setup Complete!" -ForegroundColor Green
    Write-Host "==================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "To run the app in development mode:" -ForegroundColor White
    Write-Host "  npm run tauri:dev" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To build for production:" -ForegroundColor White
    Write-Host "  npm run tauri:build" -ForegroundColor Yellow
    Write-Host ""
} else {
    Write-Host "✗ Installation failed. Please check the errors above." -ForegroundColor Red
}
