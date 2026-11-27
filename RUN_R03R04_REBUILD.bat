@echo off
setlocal
cd /d "%~dp0"
if not exist "PLAY_ANT_ZERO_R03R04_REBUILD.html" (
  echo [ANT//ZERO] Game file is missing. Extract the entire ZIP to one folder.
  pause
  exit /b 1
)
if not exist "tools\run_r34_rebuild.cjs" (
  echo [ANT//ZERO] Launcher is missing. Extract the entire ZIP to one folder.
  pause
  exit /b 1
)
echo.
echo ANT//ZERO R03/R04 REBUILD REVIEW CANDIDATE - Windows launcher
echo Keep this window open while playing. Close old ANT ZERO windows first.
echo Your existing saves stay at http://127.0.0.1:8765.
echo.
where node >nul 2>nul
if not errorlevel 1 (
  node "tools\run_r34_rebuild.cjs"
  if not errorlevel 1 exit /b 0
  goto :error
)
where py >nul 2>nul
if not errorlevel 1 (
  py -3 "tools\run_r34_rebuild.py"
  if not errorlevel 1 exit /b 0
  goto :error
)
where python >nul 2>nul
if not errorlevel 1 (
  python "tools\run_r34_rebuild.py"
  if not errorlevel 1 exit /b 0
  goto :error
)
echo [ANT//ZERO] Node.js 18+ or Python 3 is required for the local game server.
echo Opening the HTML directly is not supported because the game loads modules and artwork.
pause
exit /b 2
:error
echo [ANT//ZERO] Could not start. Close previous game command windows using port 8765 and retry.
pause
exit /b 1
