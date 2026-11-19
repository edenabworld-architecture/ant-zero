@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 goto :missing
node tools\verify_v343_code_native.cjs
if errorlevel 1 goto :failed
node tools\verify_v330_production_maps.cjs
if errorlevel 1 goto :failed
node tools\verify_v342_native_route.cjs
if errorlevel 1 goto :failed
node tools\verify_v331_rect_rooms.cjs
if errorlevel 1 goto :failed
node tools\verify_v332_white_matte_runtime.cjs
if errorlevel 1 goto :failed
echo PASS - v30.43 structure, source art fidelity, 1000 maps and cave routes.
pause
exit /b 0
:missing
echo Node.js 18+ required.
pause
exit /b 1
:failed
echo QUALITY GATE FAILED. Do not replace a working version.
pause
exit /b 1
