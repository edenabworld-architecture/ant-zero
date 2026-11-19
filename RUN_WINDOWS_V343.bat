@echo off
setlocal
cd /d "%~dp0"
echo ANT ZERO v30.43 - ANATOMICAL REHABILITATION / ORIGINAL SOURCE ART
where node >nul 2>nul
if not errorlevel 1 goto :node
where py >nul 2>nul
if not errorlevel 1 goto :python
echo Node.js 18+ or Python 3 is required to launch the browser game.
pause
exit /b 1
:node
node tools\verify_v343_code_native.cjs
if errorlevel 1 goto :failed
node tools\run_local.cjs
if errorlevel 1 goto :busy
goto :end
:python
py -3 tools\run_local.py
if errorlevel 1 goto :busy
goto :end
:busy
echo Port 8765 is occupied. Close old ANT ZERO command windows and retry.
pause
exit /b 1
:failed
echo v30.43 integrity check failed. Earlier release remains safe.
pause
exit /b 1
:end
endlocal
