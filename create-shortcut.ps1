# Create Desktop Shortcut
$WshShell = New-Object -comObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut("$Home\Desktop\Gym Management.lnk")
$Shortcut.TargetPath = "$PWD\src-tauri\target\release\Gym Management.exe"
$Shortcut.WorkingDirectory = "$PWD\src-tauri\target\release"
$Shortcut.IconLocation = "$PWD\src-tauri\target\release\Gym Management.exe"
$Shortcut.Description = "Gym Management Application"
$Shortcut.Save()

Write-Host ""
Write-Host "✅ Desktop shortcut created successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "You can now find 'Gym Management' shortcut on your Desktop!" -ForegroundColor Cyan
Write-Host ""
