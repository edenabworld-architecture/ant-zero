@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 exit /b 1
node tools\verify_v351_static.cjs
if errorlevel 1 exit /b 1
node tools\verify_v342_native_route.cjs
if errorlevel 1 exit /b 1
node tools\verify_v331_production_maps.cjs
if errorlevel 1 exit /b 1
where py >nul 2>nul
if errorlevel 1 (echo Browser QA NOT RUN - Python 3 missing. & exit /b 2)
py -3 -c "import playwright" >nul 2>nul
if errorlevel 1 (echo Browser QA NOT RUN - install Python Playwright/Chromium. & exit /b 2)
py -3 tools\verify_v351_hive_browser.py
if errorlevel 1 exit /b 1
echo v30.51 static, routes, 1000 maps and real-browser hive gate PASS.
endlocal
