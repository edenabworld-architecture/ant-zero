@echo off
setlocal
cd /d "%~dp0"
echo ANT ZERO v30.61 - CLAUDE EXPEDITION NATIVE HIVE
where node >nul 2>nul
if errorlevel 1 goto :python
node tools\verify_v361_static.cjs
if errorlevel 1 goto :failed
node tools\run_local.cjs
if errorlevel 1 goto :busy
goto :end
:python
where py >nul 2>nul
if errorlevel 1 (echo Node.js 18+ or Python 3 required. & pause & exit /b 1)
py -3 tools\run_local.py
if errorlevel 1 goto :busy
goto :end
:busy
echo Port 8765 is occupied. Close earlier ANT ZERO instances and retry.
pause
exit /b 1
:failed
echo Verification failed: v30.61 native hub integrity gate did not pass.
pause
exit /b 1
:end
endlocal
