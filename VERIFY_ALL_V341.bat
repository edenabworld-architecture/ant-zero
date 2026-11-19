@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto :missing
node tools\verify_v341_code_native.cjs
if errorlevel 1 goto :fail
node tools\verify_v331_production_maps.cjs
if errorlevel 1 goto :fail
node tools\verify_v331_cave_navigation.cjs
if errorlevel 1 goto :fail
node tools\verify_v331_rect_rooms.cjs
if errorlevel 1 goto :fail
node tools\verify_v332_white_matte_runtime.cjs
if errorlevel 1 goto :fail
echo PASS - source pixel art, hurt safety, campaign maps and navigation.
pause
exit /b 0
:missing
echo Node.js is required.
pause
exit /b 1
:fail
echo Verification FAILED. Keep the previous verified build.
pause
exit /b 1
