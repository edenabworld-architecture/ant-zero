@echo off
setlocal
cd /d "%~dp0"
node tools\verify_v355_static.cjs || goto :failed
py -3 tools\verify_v355_h1_browser.py || goto :failed
py -3 tools\verify_v355_living_queen.py || goto :failed
py -3 tools\verify_v355_compare.py || goto :failed
py -3 tools\verify_v355_ecology_regression.py || goto :failed
py -3 tools\verify_v355_hit_regression.py || goto :failed
echo ANT ZERO v30.55 - AUTOMATED GATES PASSED
exit /b 0
:failed
echo ANT ZERO v30.55 - AUTOMATED GATE FAILED
exit /b 1
