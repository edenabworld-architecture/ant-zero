@echo off
setlocal
cd /d "%~dp0"
node tools\verify_v359_static.cjs || goto :failed
node tools\verify_v359_chrome.cjs || goto :failed
node tools\verify_v342_native_route.cjs || goto :failed
node tools\verify_v331_production_maps.cjs || goto :failed
echo ANT ZERO v30.59 - AUTOMATED GATES PASSED
exit /b 0
:failed
echo ANT ZERO v30.59 - AUTOMATED GATE FAILED
exit /b 1
