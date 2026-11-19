@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (echo Node.js 18+ required for static/route QA & exit /b 1)
node tools\verify_v346_static.cjs
if errorlevel 1 exit /b 1
node tools\verify_v342_native_route.cjs
if errorlevel 1 exit /b 1
node tools\verify_v331_production_maps.cjs
if errorlevel 1 exit /b 1
echo V346 all static route and map QA passed. Actual Chromium test results are in tools.
endlocal
