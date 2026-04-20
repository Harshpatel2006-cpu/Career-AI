@echo off
setlocal

:: Get the directory where the batch file is located
set "PROJECT_ROOT=%~dp0"
cd /d "%PROJECT_ROOT%"

echo Starting AI Career Guidance System...

:: Start Backend in a new window
echo [DEBUG] Launching Backend...
start "Career AI Backend" cmd /k "cd /d "%PROJECT_ROOT%backend" && echo Activating Virtual Environment... && venv\Scripts\activate && echo Starting Django Server... && python manage.py runserver"

:: Start Frontend in a new window
echo [DEBUG] Launching Frontend...
start "Career AI Frontend" cmd /k "cd /d "%PROJECT_ROOT%frontend" && echo Starting Vite Development Server... && npm run dev"

echo.
echo ======================================================
echo Backend and Frontend are starting in separate windows.
echo - Backend: http://localhost:8000
echo - Frontend: http://localhost:5173
echo ======================================================
echo.

pause
