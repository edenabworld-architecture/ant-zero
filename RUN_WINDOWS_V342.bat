@echo off
setlocal
cd /d "%~dp0"
echo ANT ZERO v30.42 - NATIVE CAVE ROUTES / TRANSACTION-SAFE REVISITS
where node >nul 2>nul
if not errorlevel 1 goto :node
where py >nul 2>nul
if not errorlevel 1 goto :python
echo Node.js or Python 3 is required.
pause
exit /b 1
:node
node tools\verify_v342_code_native.cjs
if errorlevel 1 goto :failed
node tools\run_local.cjs
if errorlevel 1 goto :busy
goto :end
:python
py -3 tools\run_local.py
if errorlevel 1 goto :busy
goto :end
:busy
echo Port 8765 occupied. Close previous ANT ZERO Windows before retry.
pause
exit /b 1
:failed
echo Native cave route build verification failed. The previous build is untouched.
pause
exit /b 1
:end
endlocal
