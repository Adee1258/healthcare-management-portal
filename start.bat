@echo off
title Healthcare Portal - Startup
color 0A

echo.
echo  ==========================================
echo   Healthcare Management Portal
echo  ==========================================
echo.

:: ── Check Node.js ──────────────────────────
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo  [ERROR] Node.js is not installed!
    echo  Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

echo  [OK] Node.js found
echo.

:: ── Install Server Dependencies ────────────
echo  [1/4] Checking server dependencies...
cd /d "%~dp0server"
if not exist "node_modules" (
    echo  Installing server packages...
    call npm install
    if %errorlevel% neq 0 (
        echo  [ERROR] Failed to install server dependencies
        pause
        exit /b 1
    )
    echo  [OK] Server dependencies installed
) else (
    echo  [OK] Server dependencies already installed
)

:: ── Install Client Dependencies ────────────
echo.
echo  [2/4] Checking client dependencies...
cd /d "%~dp0client"
if not exist "node_modules" (
    echo  Installing client packages...
    call npm install
    if %errorlevel% neq 0 (
        echo  [ERROR] Failed to install client dependencies
        pause
        exit /b 1
    )
    echo  [OK] Client dependencies installed
) else (
    echo  [OK] Client dependencies already installed
)

:: ── Check .env files ───────────────────────
echo.
echo  [3/4] Checking environment files...
if not exist "%~dp0server\.env" (
    echo  [WARN] server\.env not found! Creating from example...
    copy "%~dp0server\.env.example" "%~dp0server\.env" >nul 2>&1
    echo  [WARN] Please edit server\.env with your MongoDB URI and secrets
)
echo  [OK] Environment files OK

:: ── Start Both Servers ─────────────────────
echo.
echo  [4/4] Starting servers...
echo.
echo  Backend  : http://localhost:5000
echo  Frontend : http://localhost:5173
echo.
echo  Press Ctrl+C in each window to stop
echo  ==========================================
echo.

:: Start backend in new window
start "Healthcare - Backend Server" cmd /k "cd /d "%~dp0server" && echo Starting Backend... && npm run dev"

:: Wait 3 seconds for backend to start
timeout /t 3 /nobreak >nul

:: Start frontend in new window
start "Healthcare - Frontend" cmd /k "cd /d "%~dp0client" && echo Starting Frontend... && npm run dev"

echo  Both servers started in separate windows!
echo.
echo  Open your browser at: http://localhost:5173
echo.
echo  LOGIN CREDENTIALS:
echo  ------------------
echo  Admin   : admin@healthcare.com / password123
echo  Doctor  : sarah.johnson@healthcare.com / password123
echo  Patient : john.smith@email.com / password123
echo.
echo  NOTE: If login fails, run seed.bat to reset database
echo.
pause
