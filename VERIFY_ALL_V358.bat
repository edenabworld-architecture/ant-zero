@echo off
setlocal
cd /d "%~dp0"
node tools\verify_v358_static.cjs || goto :failed
py -3 tools\verify_v358_h1_browser.py || goto :failed
py -3 tools\verify_v358_living_queen.py || goto :failed
py -3 tools\verify_v358_compare.py || goto :failed
py -3 tools\verify_v358_tile_regression.py || goto :failed
py -3 tools\verify_v358_palette_cache.py || goto :failed
py -3 tools\verify_v358_ecology_regression.py || goto :failed
py -3 tools\verify_v358_hit_regression.py || goto :failed
echo ANT ZERO v30.58 - AUTOMATED GATES PASSED
exit /b 0
:failed
echo ANT ZERO v30.58 - AUTOMATED GATE FAILED
exit /b 1
