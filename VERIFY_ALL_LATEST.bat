@echo off
setlocal
cd /d "%~dp0"
set "AZ_NODE=node"
where node >nul 2>nul
if errorlevel 1 (
  echo [FAIL] Node.js 18 or newer is required.
  exit /b 2
)
for /f "delims=" %%N in ('where node 2^>nul ^| findstr /i "OpenAI.CodexPrimaryRuntime"') do set "AZ_NODE=%%N"
"%AZ_NODE%" tools\verify_latest.cjs %*
set "AZ_RESULT=%ERRORLEVEL%"
if not "%AZ_RESULT%"=="0" (
  echo [FAIL] ANT ZERO automated verification failed. See docs\studio\evidence\logs\QA1_UNIFIED_VERIFICATION.json
  exit /b %AZ_RESULT%
)
echo [PASS] Automated verification passed. B1 art and release remain blocked until user approval and manual Windows play.
exit /b 0


