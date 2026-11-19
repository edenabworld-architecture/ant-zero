@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (echo Node.js 18+ required for static source fidelity gate. & pause & exit /b 1)
node tools\verify_v352_static.cjs
if errorlevel 1 (pause & exit /b 1)
where py >nul 2>nul
if errorlevel 1 (echo Browser verification requires Python 3 + Playwright. & pause & exit /b 1)
py -3 tools\verify_v352_h1_browser.py
if errorlevel 1 (pause & exit /b 1)
py -3 tools\verify_v352_compare.py
if errorlevel 1 (pause & exit /b 1)
echo PASS: ANT ZERO 30.52 H1 Source Fidelity and Browser Gates
pause
endlocal
