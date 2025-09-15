@echo off
echo Installing backend dependencies...
cd api
call npm install
cd ..

echo Installing frontend dependencies...
call npm install

echo Dependencies installed successfully!
pause
