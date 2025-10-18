@echo off
title Gym Management - Quick Installer
color 0A
cls

echo.
echo ════════════════════════════════════════════════════════════════
echo                    GYM MANAGEMENT APP
echo                     QUICK INSTALLER
echo ════════════════════════════════════════════════════════════════
echo.
echo This installer will:
echo   [1] Copy the app to your Documents folder
echo   [2] Create a desktop shortcut
echo   [3] Launch the application
echo.
echo No admin rights required!
echo.
echo ════════════════════════════════════════════════════════════════
echo.
pause

cls
echo.
echo Installing...
echo.

:: Create app directory
set APP_DIR=%USERPROFILE%\Documents\GymManagement
echo [1/4] Creating folder: %APP_DIR%
mkdir "%APP_DIR%" 2>nul
if exist "%APP_DIR%" (
    echo       ✓ Folder created
) else (
    echo       ✗ Failed to create folder
    pause
    exit /b 1
)
echo.

:: Copy executable
echo [2/4] Copying application...
copy "%~dp0Gym Management.exe" "%APP_DIR%\" /Y >nul
if exist "%APP_DIR%\Gym Management.exe" (
    echo       ✓ App copied successfully
) else (
    echo       ✗ Failed to copy app
    pause
    exit /b 1
)
echo.

:: Create desktop shortcut using PowerShell
echo [3/4] Creating desktop shortcut...
powershell -ExecutionPolicy Bypass -Command "$WshShell = New-Object -comObject WScript.Shell; $Shortcut = $WshShell.CreateShortcut('%USERPROFILE%\Desktop\Gym Management.lnk'); $Shortcut.TargetPath = '%APP_DIR%\Gym Management.exe'; $Shortcut.WorkingDirectory = '%APP_DIR%'; $Shortcut.Description = 'Gym Management Application'; $Shortcut.Save()" >nul 2>&1
if exist "%USERPROFILE%\Desktop\Gym Management.lnk" (
    echo       ✓ Desktop shortcut created
) else (
    echo       ! Shortcut creation skipped
)
echo.

:: Launch app
echo [4/4] Launching application...
echo       ✓ Starting Gym Management...
echo.

timeout /t 2 /nobreak >nul

start "" "%APP_DIR%\Gym Management.exe"

cls
echo.
echo ════════════════════════════════════════════════════════════════
echo                  ✓ INSTALLATION COMPLETE!
echo ════════════════════════════════════════════════════════════════
echo.
echo  App Location: %APP_DIR%
echo  Desktop Shortcut: Created
echo  Application: Starting...
echo.
echo ════════════════════════════════════════════════════════════════
echo.
echo The app has been launched!
echo You can now close this window.
echo.
echo To uninstall: Simply delete the folder and desktop shortcut
echo.
pause
