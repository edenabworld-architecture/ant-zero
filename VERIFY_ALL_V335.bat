@echo off
setlocal
cd /d "%~dp0"
echo ANT ZERO v30.35 - PLAY / INJURY / SAVE / MAP GATES
where node >nul 2>nul
if errorlevel 1 goto :missing
node tools\verify_v335_startup.cjs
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
echo PASS: startup / old native art / map seeds / cave links / matte guard.
echo Real Chromium body-state report: tools\VERIFY_V335_CHROMIUM_REPORT.json
echo Windows continuous-play approval remains pending.
pause
exit /b 0
:missing
echo Node.js is required.
pause
exit /b 1
:fail
echo Regression FAILED; do not overwrite prior release.
pause
exit /b 1
