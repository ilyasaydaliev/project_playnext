@echo off
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js not found. Install Node.js 18+ from https://nodejs.org/
  pause
  exit /b 1
)

echo Starting PLAYNEXT...
start "PLAYNEXT server" cmd /k "node tools/serve.mjs"
timeout /t 2 >nul
start "" "http://localhost:3000"
