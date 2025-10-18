# Quick Icon Generator
# This creates simple placeholder icons for the app to build successfully

Write-Host "Creating placeholder icons..." -ForegroundColor Yellow

$iconsDir = "src-tauri\icons"

# Create icons directory if it doesn't exist
if (-not (Test-Path $iconsDir)) {
    New-Item -ItemType Directory -Path $iconsDir -Force | Out-Null
}

# Function to create a simple PNG icon
function Create-PlaceholderIcon {
    param (
        [string]$size,
        [string]$filename
    )
    
    # We'll use a PowerShell script to generate a simple colored square
    # For now, we'll download a simple icon or create one
    Write-Host "  Creating $filename ($size)" -ForegroundColor Gray
}

# For now, let's just create text files as placeholders
# The proper solution is to use icon generation tools

Write-Host ""
Write-Host "⚠️  ICON FILES NEEDED" -ForegroundColor Red
Write-Host ""
Write-Host "To build the app, you need icon files in: src-tauri\icons\" -ForegroundColor Yellow
Write-Host ""
Write-Host "QUICK FIX - Option 1: Use Tauri Icon Generator" -ForegroundColor Green
Write-Host "  1. Visit: https://icon.tauri.app/" -ForegroundColor White
Write-Host "  2. Upload any image (512x512 or larger)" -ForegroundColor White
Write-Host "  3. Download the generated icons" -ForegroundColor White
Write-Host "  4. Extract to src-tauri\icons\" -ForegroundColor White
Write-Host ""
Write-Host "QUICK FIX - Option 2: Use any PNG image" -ForegroundColor Green
Write-Host "  1. Find any PNG image (logo, gym icon, etc.)" -ForegroundColor White
Write-Host "  2. Save it as 'icon.png' in src-tauri\" -ForegroundColor White
Write-Host "  3. Run: npx @tauri-apps/cli icon src-tauri\icon.png" -ForegroundColor White
Write-Host ""
Write-Host "TEMPORARY FIX - Option 3: Use npm package" -ForegroundColor Green
Write-Host "  Run this command:" -ForegroundColor White
Write-Host "  npm install --save-dev @tauri-apps/cli" -ForegroundColor Cyan
Write-Host "  npx tauri icon src-tauri\icon.png" -ForegroundColor Cyan
Write-Host ""

# Let's check if we can use npm to generate icons
$hasNpm = Get-Command npm -ErrorAction SilentlyContinue
if ($hasNpm) {
    Write-Host "Attempting to use NPM to generate icons..." -ForegroundColor Yellow
    Write-Host ""
    
    # Check if we have a sample icon
    $sampleIcon = "src-tauri\icon.png"
    if (-not (Test-Path $sampleIcon)) {
        Write-Host "Creating a simple placeholder icon.png..." -ForegroundColor Yellow
        
        # Create a simple 512x512 icon using .NET
        Add-Type -AssemblyName System.Drawing
        
        $bitmap = New-Object System.Drawing.Bitmap 512, 512
        $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
        
        # Purple gradient background
        $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
            (New-Object System.Drawing.Point 0, 0),
            (New-Object System.Drawing.Point 512, 512),
            [System.Drawing.Color]::FromArgb(102, 126, 234),
            [System.Drawing.Color]::FromArgb(118, 75, 162)
        )
        $graphics.FillRectangle($brush, 0, 0, 512, 512)
        
        # Add text
        $font = New-Object System.Drawing.Font("Arial", 120, [System.Drawing.FontStyle]::Bold)
        $textBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
        $text = "GYM"
        $stringFormat = New-Object System.Drawing.StringFormat
        $stringFormat.Alignment = [System.Drawing.StringAlignment]::Center
        $stringFormat.LineAlignment = [System.Drawing.StringAlignment]::Center
        $rect = New-Object System.Drawing.Rectangle 0, 0, 512, 512
        
        $graphics.DrawString($text, $font, $textBrush, $rect, $stringFormat)
        
        # Save
        $bitmap.Save($sampleIcon, [System.Drawing.Imaging.ImageFormat]::Png)
        
        $graphics.Dispose()
        $bitmap.Dispose()
        
        Write-Host "✓ Created src-tauri\icon.png" -ForegroundColor Green
    }
    
    Write-Host ""
    Write-Host "Now run:" -ForegroundColor Green
    Write-Host "  npm install --save-dev @tauri-apps/cli" -ForegroundColor Cyan
    Write-Host "  npx tauri icon src-tauri\icon.png" -ForegroundColor Cyan
    Write-Host ""
} else {
    Write-Host "npm not found. Please install Node.js first." -ForegroundColor Red
}

Write-Host "Done!" -ForegroundColor Green
