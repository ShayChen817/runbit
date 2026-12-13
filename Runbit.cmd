@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 24 to run the full app. The standalone preview works offline.
  pause
  exit /b 1
)
node --env-file-if-exists=.env scripts/start.mjs
if errorlevel 1 pause

