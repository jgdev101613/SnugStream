@echo off
cd /d "C:\path\to\your\project"

start "NPM App" cmd /k "npm start"

timeout /t 5 /nobreak >nul

tailscale serve 4000