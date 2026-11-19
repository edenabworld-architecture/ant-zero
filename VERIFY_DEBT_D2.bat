@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (echo Node.js is required & exit /b 2)
node tools\studio_gate.cjs standards
if errorlevel 1 exit /b 1
node tools\debt_d2_archive_guard.cjs
if errorlevel 1 exit /b 1
node tools\debt_d2_compat_contract.cjs
if errorlevel 1 exit /b 1
node tools\debt_d1_contract_guard.cjs
if errorlevel 1 exit /b 1
node tools\debt_d2_runtime_parity.cjs
if errorlevel 1 exit /b 1
node tools\debt_d2_http_parity.cjs
if errorlevel 1 exit /b 1
node tools\debt_d2_visual_parity.cjs
if errorlevel 1 exit /b 1
node tools\test_studio_b1_gate.cjs
if errorlevel 1 exit /b 1
echo [PASS] D2 quarantine, D1 regression and B1 blocking tested. Human art approval still required.
exit /b 0
