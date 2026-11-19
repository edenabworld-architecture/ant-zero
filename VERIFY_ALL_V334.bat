@echo off
setlocal
cd /d "%~dp0"
echo ANT ZERO v30.34 automated QA gates
where node >nul 2>nul
if errorlevel 1 goto :missing
node tools\verify_v334_startup.cjs
if errorlevel 1 goto :fail
node tools\verify_v334_art.cjs
if errorlevel 1 goto :fail
node tools\verify_v331_production_maps.cjs
if errorlevel 1 goto :fail
node tools\verify_v331_cave_navigation.cjs
if errorlevel 1 goto :fail
node tools\verify_v331_rect_rooms.cjs
if errorlevel 1 goto :fail
node tools\verify_v332_white_matte_runtime.cjs
if errorlevel 1 goto :fail
echo PASS: structure, RGBA ecology, production map, cave navigation, matte recovery.
echo Chromium test report: tools\VERIFY_V334_CHROMIUM_REPORT.json
echo Windows full expedition QA remains pending.
pause
exit /b 0
:missing
echo Node.js is required.
pause
exit /b 1
:fail
echo REGRESSION FAILED. Retain last approved build.
pause
exit /b 1
