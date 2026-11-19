@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo [FAIL] Node.js 18 or newer is required.
  exit /b 2
)
node tools\debt_d1_contract_guard.cjs
exit /b %ERRORLEVEL%
