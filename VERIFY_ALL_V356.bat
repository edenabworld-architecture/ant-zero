@echo off
setlocal
cd /d "%~dp0"
node tools\verify_v356_static.cjs || goto :failed
py -3 tools\verify_v356_h1_browser.py || goto :failed
py -3 tools\verify_v356_living_queen.py || goto :failed
py -3 tools\verify_v356_compare.py || goto :failed
py -3 tools\verify_v356_ecology_regression.py || goto :failed
py -3 tools\verify_v356_hit_regression.py || goto :failed
echo ANT ZERO v30.56 - AUTOMATED GATES PASSED
exit /b 0
:failed
echo ANT ZERO v30.56 - AUTOMATED GATE FAILED
exit /b 1
