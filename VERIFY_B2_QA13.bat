@echo off
setlocal
set "AZ_PY=C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1117-835-0_26.1117.835.0_x64__3k8sg7r9htsxt\dependencies\python\python.exe"
if exist "%AZ_PY%" (
  "%AZ_PY%" tools\test_b2_qa13_runtime_art.py
) else (
  py -3 tools\test_b2_qa13_runtime_art.py
)
if errorlevel 1 exit /b %errorlevel%
node tools\visual_review_gate.cjs B2
exit /b %errorlevel%
