@echo off
setlocal
cd /d "%~dp0"
node tools\verify_v357_static.cjs || goto :failed
py -3 tools\verify_v357_h1_browser.py || goto :failed
py -3 tools\verify_v357_living_queen.py || goto :failed
py -3 tools\verify_v357_compare.py || goto :failed
py -3 tools\verify_v357_tile_regression.py || goto :failed
py -3 tools\verify_v357_palette_cache.py || goto :failed
py -3 tools\verify_v357_ecology_regression.py || goto :failed
py -3 tools\verify_v357_hit_regression.py || goto :failed
echo ANT ZERO v30.57 - AUTOMATED GATES PASSED
exit /b 0
:failed
echo ANT ZERO v30.57 - AUTOMATED GATE FAILED
exit /b 1
