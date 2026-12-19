@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Node.js 22+ required. & pause & exit /b 1)
node profile-ai.mjs --chat
if errorlevel 1 pause
