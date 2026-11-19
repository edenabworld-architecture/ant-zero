@echo off
setlocal
cd /d "%~dp0"
node tools\verify_v360_static.cjs || goto :failed
node tools\verify_v360_chrome.cjs || goto :failed
node tools\verify_v342_native_route.cjs || goto :failed
node tools\verify_v331_production_maps.cjs || goto :failed
node tools\verify_v332_white_matte_runtime.cjs || goto :failed
echo ANT ZERO v30.60 - AUTOMATED GATES PASSED
exit /b 0
:failed
echo ANT ZERO v30.60 - AUTOMATED GATE FAILED
exit /b 1
