@echo off
title Healthcare Portal - Database Seed
color 0B

echo.
echo  ==========================================
echo   Healthcare Portal - Reset Database
echo  ==========================================
echo.
echo  This will CLEAR all data and recreate
echo  default accounts with password: password123
echo.
echo  Press any key to continue, or close this
echo  window to cancel...
pause >nul

cd /d "%~dp0server"

node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo  [ERROR] Node.js not found!
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo  Installing dependencies first...
    call npm install
)

echo.
echo  Seeding database...
echo.
node config/seed.js

echo.
echo  ==========================================
echo  Done! You can now login with:
echo.
echo  Admin   : admin@healthcare.com / password123
echo  Doctor  : sarah.johnson@healthcare.com / password123
echo  Patient : john.smith@email.com / password123
echo  ==========================================
echo.
pause
