# Simple Icon Fix Script

Write-Host "================================" -ForegroundColor Cyan
Write-Host "  Gym Management - Icon Setup  " -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Create a basic icon.png using System.Drawing
Write-Host "Step 1: Creating placeholder icon..." -ForegroundColor Yellow

try {
    Add-Type -AssemblyName System.Drawing
    
    $size = 512
    $bitmap = New-Object System.Drawing.Bitmap $size, $size
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    
    # Purple gradient background
    $color1 = [System.Drawing.Color]::FromArgb(102, 126, 234)
    $color2 = [System.Drawing.Color]::FromArgb(118, 75, 162)
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        [System.Drawing.Point]::new(0, 0),
        [System.Drawing.Point]::new($size, $size),
        $color1,
        $color2
    )
    $graphics.FillRectangle($brush, 0, 0, $size, $size)
    
    # Draw "GYM" text
    $font = New-Object System.Drawing.Font("Arial", 120, [System.Drawing.FontStyle]::Bold)
    $textBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    $text = "GYM"
    $stringFormat = New-Object System.Drawing.StringFormat
    $stringFormat.Alignment = [System.Drawing.StringAlignment]::Center
    $stringFormat.LineAlignment = [System.Drawing.StringAlignment]::Center
    $rect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
    
    $graphics.DrawString($text, $font, $textBrush, $rect, $stringFormat)
    
    # Save to src-tauri directory
    $iconPath = "src-tauri\icon.png"
    $bitmap.Save($iconPath, [System.Drawing.Imaging.ImageFormat]::Png)
    
    # Cleanup
    $graphics.Dispose()
    $bitmap.Dispose()
    $brush.Dispose()
    $font.Dispose()
    $textBrush.Dispose()
    
    Write-Host "  Created: $iconPath" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "  Failed to create icon: $_" -ForegroundColor Red
    Write-Host "  You can download an icon manually from: https://icon.tauri.app/" -ForegroundColor Yellow
    exit 1
}

# Step 2: Generate icon set using npx
Write-Host "Step 2: Generating icon set..." -ForegroundColor Yellow

try {
    $output = npx "@tauri-apps/cli" icon "src-tauri\icon.png" 2>&1
    Write-Host $output
    Write-Host ""
    Write-Host "  Icon set generated successfully!" -ForegroundColor Green
} catch {
    Write-Host "  Error: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "  Manual command:" -ForegroundColor Yellow
    Write-Host "  npx @tauri-apps/cli icon src-tauri\icon.png" -ForegroundColor Cyan
    exit 1
}

Write-Host ""
Write-Host "================================" -ForegroundColor Green
Write-Host "  Icons created successfully!  " -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green
Write-Host ""
Write-Host "Now run: npm run tauri:dev" -ForegroundColor Cyan
Write-Host ""
