@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
  py -3 tools\test_b1_qa11_claude_code_native.py
  exit /b %ERRORLEVEL%
)
where python >nul 2>nul
if errorlevel 1 (
  echo [FAIL] Python 3 with Pillow and numpy required.
  exit /b 2
)
python tools\test_b1_qa11_claude_code_native.py
exit /b %ERRORLEVEL%
