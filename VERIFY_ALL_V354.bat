@echo off
setlocal
cd /d "%~dp0"
node tools\verify_v354_static.cjs || goto :failed
py -3 tools\verify_v354_h1_browser.py || goto :failed
py -3 tools\verify_v354_compare.py || goto :failed
py -3 tools\verify_v354_ecology_regression.py || goto :failed
py -3 tools\verify_v354_hit_regression.py || goto :failed
echo ANT ZERO v30.54 - ALL AUTOMATED GATES PASSED
exit /b 0
:failed
echo ANT ZERO v30.54 - AUTOMATED GATE FAILED
exit /b 1
