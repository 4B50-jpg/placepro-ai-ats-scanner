@echo off
title PlacePro AI - Launcher
echo ========================================================
echo       PlacePro - AI Resume ^& ATS Scanner Launcher
echo ========================================================
echo.
echo [1/3] Starting Python Flask ATS Engine (port 5000)...
start "PlacePro Backend (Port 5000)" cmd /k "cd /d ""%~dp0backend"" && python app.py"

echo [2/3] Starting React Vite Frontend (port 5173)...
start "PlacePro Frontend (Port 5173)" cmd /k "cd /d ""%~dp0frontend"" && npm.cmd run dev"

echo [3/3] Waiting for servers to initialize...
timeout /t 3 >nul

echo Opening PlacePro in your browser...
start http://localhost:5173

echo.
echo ========================================================
echo PlacePro AI is now running!
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:5000/api/health
echo ========================================================
