#!/usr/bin/env python3
"""Finalize comparisons for the real Claude source-runtime B1 capture."""
from pathlib import Path
from PIL import Image
import hashlib
import json
import os
import time

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'production/art/b1_qa12_claude_source_fidelity'
DOC=ROOT/'docs/studio/evidence/qa12'
NATIVE=OUT/'B1_QA12_SOURCE_FIDELITY_640x360.png'
LARGE=OUT/'B1_QA12_SOURCE_FIDELITY_1280x720.png'
GOLDEN=ROOT/'docs/hub/H1_expedition.png'
QA11=ROOT/'production/art/b1_qa11_claude_code_native/B1_QA11_CODE_NATIVE_640x360.png'
APPROVALS=ROOT/'production/gates/approvals.json'
W,H=640,360

def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def board(left,right,path):
    out=Image.new('RGBA',(W*2,H),(0,0,0,255));out.paste(left,(0,0));out.paste(right,(W,0));out.save(path,optimize=True)

def outputs():return [LARGE,DOC/'CLAUDE_GOLDEN_VS_QA12_640x360.png',DOC/'QA11_VS_QA12_640x360.png',DOC/'QA12_SOURCE_FIDELITY_REPORT.json']
def inputs():return {'builder':sha(Path(__file__)),'native_runtime_capture':sha(NATIVE),'golden':sha(GOLDEN),'qa11':sha(QA11),'approvals':sha(APPROVALS)}
def cache_valid():
    try:
        m=json.loads((DOC/'QA12_BUILD_MANIFEST.json').read_text(encoding='utf-8'))
        current={p.relative_to(ROOT).as_posix():sha(p) for p in outputs() if p.exists()}
        return m['inputs']==inputs() and m['outputs']==current and len(current)==len(outputs())
    except (OSError,ValueError,KeyError,TypeError):return False

def bake():
    approval=json.loads(APPROVALS.read_text(encoding='utf-8'))
    assert approval['stages']['B1']['status']=='PENDING' and approval['stages']['B2']['status']=='PENDING'
    capture=json.loads((DOC/'QA12_RUNTIME_CAPTURE.json').read_text(encoding='utf-8'))
    assert capture['status']=='SOURCE_RUNTIME_CAPTURED' and capture['capture']['dimensions']==[W,H]
    image=Image.open(NATIVE).convert('RGBA');assert image.size==(W,H)
    image.resize((1280,720),Image.Resampling.NEAREST).save(LARGE,optimize=True)
    golden=Image.open(GOLDEN).convert('RGBA').resize((W,H),Image.Resampling.NEAREST)
    qa11=Image.open(QA11).convert('RGBA')
    board(golden,image,DOC/'CLAUDE_GOLDEN_VS_QA12_640x360.png')
    board(qa11,image,DOC/'QA11_VS_QA12_640x360.png')
    report={'schema':'antzero-b1-qa12-source-fidelity-v1','status':'ART_CONCEPT_MANUAL_PENDING','game_applied':False,'B1_approved':False,'B2_applied':False,
      'method':'REAL_CLAUDE_SOURCE_RUNTIME_CAPTURE_NOT_NEW_CODEX_DRAWING','dimensions':[W,H],'native_sha256':sha(NATIVE),'large_sha256':sha(LARGE),
      'source_modules':capture['sourceHashes'],'runtime_capture_audit':capture['capture']['claude'],'golden_reference_sha256':sha(GOLDEN),'qa11_rejected_sha256':sha(QA11),
      'self_review':'SOURCE_FIDELITY_RESTORED_MANUAL_ART_REVIEW_REQUIRED','limitations':['existing Claude source composition retained','no runtime source modified','B1 user approval still required']}
    (DOC/'QA12_SOURCE_FIDELITY_REPORT.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');return report

def main():
    st=time.perf_counter()
    if os.environ.get('AZ_B1_QA12_FORCE_REBUILD')!='1' and cache_valid():
        print(json.dumps({'build':'CACHE_HIT_VALIDATED','elapsed_ms':round((time.perf_counter()-st)*1000,3),'B1':'PENDING'}));return
    report=bake();m={'inputs':inputs(),'outputs':{p.relative_to(ROOT).as_posix():sha(p) for p in outputs()}}
    (DOC/'QA12_BUILD_MANIFEST.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({'build':'FULL_REPRODUCIBLE_COMPARISON','elapsed_ms':round((time.perf_counter()-st)*1000,3),'native_sha256':report['native_sha256'],'B1':'PENDING'}))
if __name__=='__main__':main()
