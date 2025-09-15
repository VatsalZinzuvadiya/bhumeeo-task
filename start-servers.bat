@echo off
echo Starting Flyer Generator System...

echo Starting backend API server...
start "Backend API" cmd /k "cd api && npm run dev"

timeout /t 3 /nobreak > nul

echo Starting frontend development server...
start "Frontend" cmd /k "npm run dev"

echo Both servers are starting...
echo Backend API: http://localhost:4000
echo Frontend: http://localhost:3000
echo API Documentation: http://localhost:4000/api/docs

pause
