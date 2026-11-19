@echo off
setlocal
cd /d "%~dp0"
node tools\verify_v353_static.cjs || goto :failed
py -3 tools\verify_v353_h1_browser.py || goto :failed
py -3 tools\verify_v353_compare.py || goto :failed
py -3 tools\verify_v353_ecology_regression.py || goto :failed
py -3 tools\verify_v353_hit_regression.py || goto :failed
echo ANT ZERO v30.53 - ALL AUTOMATED GATES PASSED
exit /b 0
:failed
echo ANT ZERO v30.53 - AUTOMATED GATE FAILED
exit /b 1
