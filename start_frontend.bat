@echo off
echo Starting AETHERA Frontend Dev Server...
echo.
cd /d "%~dp0frontend"
if not exist node_modules (
    echo ERROR: node_modules not found. Please run: cd frontend ^&^& npm install
    pause
    exit /b 1
)
echo [Frontend] Starting Vite on http://localhost:5173
echo [Frontend] Proxying /api to http://localhost:8000
echo.
npm.cmd run dev
