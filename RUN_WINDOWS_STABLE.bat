@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if not errorlevel 1 (
  node tools\preflight.cjs
  if errorlevel 1 (pause & exit /b 1)
  node tools\run_local.cjs
  if errorlevel 1 exit /b 1
  exit /b 0
)
py -3 --version >nul 2>nul
if not errorlevel 1 (
  py -3 tools\preflight.py
  if errorlevel 1 (pause & exit /b 1)
  py -3 tools\run_local.py
  if errorlevel 1 exit /b 1
  exit /b 0
)
echo Node.js or Python 3 required.
pause
exit /b 1
