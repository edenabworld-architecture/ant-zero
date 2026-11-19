@echo off
setlocal
cd /d "%~dp0"
echo ANT ZERO v30.36 - CODE ART / DAMAGE / MAP REGRESSION
where node >nul 2>nul
if errorlevel 1 goto :missing
node tools\verify_v336_code_native.cjs
if errorlevel 1 goto :fail
node tools\verify_v331_production_maps.cjs
if errorlevel 1 goto :fail
node tools\verify_v331_cave_navigation.cjs
if errorlevel 1 goto :fail
node tools\verify_v331_rect_rooms.cjs
if errorlevel 1 goto :fail
node tools\verify_v332_white_matte_runtime.cjs
if errorlevel 1 goto :fail
echo PASS: code-native ecology / damage root fix / map seeds / cave links / matte guard.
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
