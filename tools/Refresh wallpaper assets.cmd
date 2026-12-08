@echo off
setlocal
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0refresh-wallpaper-assets.ps1"
if errorlevel 1 (
  echo.
  echo Refresh stopped. The source wallpapers were left untouched.
  pause
  exit /b 1
)
echo.
echo Wallpaper previews and bulk download are up to date.
pause
