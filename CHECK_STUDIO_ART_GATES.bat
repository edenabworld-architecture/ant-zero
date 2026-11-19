@echo off
setlocal
cd /d "%~dp0"
echo ANT ZERO B1 ART CONTRACT - NOT A USER APPROVAL
where py >nul 2>nul
if errorlevel 1 goto :python
py -3 --version >nul 2>nul
if errorlevel 1 goto :python
py -3 tools\b1_a0_reference_lock.py verify
if errorlevel 1 exit /b 2
py -3 tools\test_b1_a0_reference_lock.py
if errorlevel 1 exit /b 2
py -3 tools\b1_art_preflight.py baseline
py -3 tools\test_b1_art_preflight.py
py -3 tools\b1_art_preflight.py verify
if errorlevel 1 echo [EXPECTED] B1 candidate missing or not approved. This is not an art failure in the runnable legacy game.
py -3 tools\test_b1_keyart_repro.py
if errorlevel 1 exit /b 2
py -3 tools\test_b1_ordered_layout.py
if errorlevel 1 exit /b 2
py -3 tools\test_b1_queen_anatomy.py
if errorlevel 1 exit /b 2
py -3 tools\test_b1_environment_morphology.py
if errorlevel 1 exit /b 2
goto :node
:python
where python >nul 2>nul
if errorlevel 1 (echo Python 3 is required for the pixel evidence validator. & exit /b 2)
python --version >nul 2>nul
if errorlevel 1 (echo Python 3 was found but could not be executed. & exit /b 2)
python tools\b1_a0_reference_lock.py verify
if errorlevel 1 exit /b 2
python tools\test_b1_a0_reference_lock.py
if errorlevel 1 exit /b 2
python tools\b1_art_preflight.py baseline
python tools\test_b1_art_preflight.py
python tools\b1_art_preflight.py verify
if errorlevel 1 echo [EXPECTED] B1 candidate missing or not approved.
python tools\test_b1_keyart_repro.py
if errorlevel 1 exit /b 2
python tools\test_b1_ordered_layout.py
if errorlevel 1 exit /b 2
python tools\test_b1_queen_anatomy.py
if errorlevel 1 exit /b 2
python tools\test_b1_environment_morphology.py
if errorlevel 1 exit /b 2
:node
where node >nul 2>nul
if errorlevel 1 (echo Node.js 18+ is required for studio gate integration. & exit /b 2)
node tools\studio_gate.cjs standards
if errorlevel 1 exit /b 2
node tools\test_master_standard_gate.cjs
if errorlevel 1 exit /b 2
node tools\studio_gate.cjs gate B0
if errorlevel 1 exit /b 2
node tools\studio_gate.cjs gate B1
if errorlevel 1 echo [EXPECTED] B1 is BLOCKED without human art approval.
node tools\test_studio_b1_gate.cjs
if errorlevel 1 exit /b 2
endlocal & exit /b 0
