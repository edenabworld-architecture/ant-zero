@echo off
setlocal
cd /d "%~dp0"
echo ANT ZERO v30.39 - COLONY ECOLOGY / BIOLOGICAL RESONANCE
where node >nul 2>nul
if not errorlevel 1 goto :node
where py >nul 2>nul
if not errorlevel 1 goto :python
echo Node.js or Python 3 is required.
pause
exit /b 1
:node
node tools\verify_v339_ecology.cjs
if errorlevel 1 goto :failed
node tools\run_local.cjs
if errorlevel 1 goto :busy
goto :end
:python
py -3 tools\run_local.py
if errorlevel 1 goto :busy
goto :end
:busy
echo Port 8765 is occupied. Close earlier ANT ZERO command windows. Existing saves remain safe.
pause
exit /b 1
:failed
echo v30.39 structural verification FAILED.
pause
exit /b 1
:end
endlocal
