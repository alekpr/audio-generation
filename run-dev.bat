@echo off
setlocal

set "ROOT=%~dp0"

if not exist "%ROOT%server\package.json" (
  echo [ERROR] Cannot find server\package.json
  pause
  exit /b 1
)

if not exist "%ROOT%client\package.json" (
  echo [ERROR] Cannot find client\package.json
  pause
  exit /b 1
)

echo Starting server and client in separate windows...
echo.

start "Audio Generation - Server" cmd /k "cd /d "%ROOT%server" && npm run dev"
start "Audio Generation - Client" cmd /k "cd /d "%ROOT%client" && npm run dev"

echo Done.
echo - Server window: npm run dev in server
echo - Client window: npm run dev in client

endlocal
