@echo off
echo Starting AETHERA Backend Server...
echo.
cd /d "%~dp0backend"
if not exist venv\Scripts\python.exe (
    echo ERROR: Virtual environment not found at backend\venv\
    echo Please run: cd backend ^&^& python -m venv venv ^&^& venv\Scripts\pip install -r requirements.txt
    pause
    exit /b 1
)
echo [Backend] Starting FastAPI on http://localhost:8000
echo [Backend] API Docs available at http://localhost:8000/docs
echo.
venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000 --host 0.0.0.0
