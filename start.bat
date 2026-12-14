@echo off
cd /d "%~dp0"

echo Starting MongoDB...
docker compose up -d --wait
if errorlevel 1 echo Open Docker Desktop, wait until it is running, then run this file again.& pause & exit /b 1

if not exist server\.env node -e "const fs=require('fs'),c=require('crypto');fs.writeFileSync('server/.env',fs.readFileSync('server/.env.example','utf8').replace('replace-with-a-long-random-string',c.randomBytes(32).toString('hex')))"

echo Installing packages...
call npm --prefix server install
if errorlevel 1 echo Server install failed.& pause & exit /b 1
call npm --prefix client install
if errorlevel 1 echo Client install failed.& pause & exit /b 1

start "FoodBridge API" cmd /k "cd server && npm run dev"
start "FoodBridge client" cmd /k "cd client && npm run dev"

timeout /t 8 >nul
start http://localhost:5173
