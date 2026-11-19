@echo off
setlocal
cd /d "%~dp0"
echo ANT ZERO v30.37 - BIOLOGICAL ARSENAL REGRESSION
where node >nul 2>nul
if errorlevel 1 goto :missing
node tools\verify_v337_biological_arsenal.cjs
if errorlevel 1 goto :fail
node tools\verify_v331_production_maps.cjs
if errorlevel 1 goto :fail
node tools\verify_v331_cave_navigation.cjs
if errorlevel 1 goto :fail
node tools\verify_v331_rect_rooms.cjs
if errorlevel 1 goto :fail
node tools\verify_v332_white_matte_runtime.cjs
if errorlevel 1 goto :fail
echo PASS: biological organs / growth / injury / saves / maps / cave links / matte guard.
pause
exit /b 0
:missing
echo Node.js is required.
pause
exit /b 1
:fail
echo Regression FAILED; do not overwrite the prior release.
pause
exit /b 1
