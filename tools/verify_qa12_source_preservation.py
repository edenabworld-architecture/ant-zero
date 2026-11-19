#!/usr/bin/env python3
"""Run the protected-file comparison and publish QA12-specific evidence."""
from pathlib import Path
import json,subprocess,sys
R=Path(__file__).resolve().parents[1]
run=subprocess.run([sys.executable,'tools/verify_qa11_source_preservation.py'],cwd=R,capture_output=True,text=True)
if run.returncode:
 print(run.stdout);print(run.stderr,file=sys.stderr);raise SystemExit(run.returncode)
source=R/'docs/studio/evidence/qa11/QA11_SOURCE_PRESERVATION.json'
data=json.loads(source.read_text(encoding='utf-8'))
data['schema']='antzero-qa12-source-preservation-v1'
data['qa12_changes_are_preproduction_capture_and_evidence_only']=True
out=R/'docs/studio/evidence/qa12/QA12_SOURCE_PRESERVATION.json'
out.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(data,ensure_ascii=False,indent=2))
