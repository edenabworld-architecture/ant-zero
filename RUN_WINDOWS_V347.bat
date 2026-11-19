@echo off
setlocal
cd /d "%~dp0"
echo ANT ZERO v30.47 - SOURCE PIXEL ECOLOGY ATELIER / SOURCE ART LOCK
where node >nul 2>nul
if not errorlevel 1 goto :node
where py >nul 2>nul
if not errorlevel 1 goto :python
echo Node.js 18+ or Python 3 required to launch this browser game.
pause
exit /b 1
:node
node tools\verify_v347_static.cjs
if errorlevel 1 goto :failed
node tools\run_local.cjs
if errorlevel 1 goto :busy
goto :end
:python
py -3 tools\run_local.py
if errorlevel 1 goto :busy
goto :end
:busy
echo Port 8765 is occupied. Close previous ANT ZERO command window and retry.
pause
exit /b 1
:failed
echo v30.47 integrity check failed. Original project has not been modified.
pause
exit /b 1
:end
endlocal
