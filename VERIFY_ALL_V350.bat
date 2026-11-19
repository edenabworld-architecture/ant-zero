@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (echo Node.js 18+ required for verification. & exit /b 1)
node tools\verify_v350_static.cjs
if errorlevel 1 exit /b 1
node tools\verify_v342_native_route.cjs
if errorlevel 1 exit /b 1
node tools\verify_v331_production_maps.cjs
if errorlevel 1 exit /b 1
echo V350 hive, source, route, and 1000-seed map verification passed.
endlocal
