#!/usr/bin/env python3
"""Native 640x360 B1 lighting concept acceptance *technical* checks only."""
from __future__ import annotations
import hashlib, json, os, subprocess, sys, time
from pathlib import Path
import numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/'production/art/b1_queen_room_a/B1_queen_room_native_640x360.png'
OUTPUT=ROOT/'production/art/b1_qa8_light_candidate/B1_QA8_LIT_CANDIDATE_640x360.png'
REFERENCE=ROOT/'docs/hub/H1_expedition.png'
EVIDENCE=ROOT/'docs/studio/evidence/qa8'
APPROVALS=ROOT/'production/gates/approvals.json'

def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def render(force):
    st=time.perf_counter()
    env=os.environ.copy()
    if force: env['AZ_B1_QA8_FORCE_REBUILD']='1'
    else: env.pop('AZ_B1_QA8_FORCE_REBUILD',None)
    x=subprocess.run([sys.executable,'tools/build_b1_qa8_light_candidate.py'],
                     cwd=ROOT,env=env,text=True,capture_output=True)
    assert x.returncode == 0, x.stdout+'\n'+x.stderr
    return round((time.perf_counter()-st)*1000,3),json.loads(x.stdout)

source_sha=sha(SOURCE);ref_sha=sha(REFERENCE);approvals_sha=sha(APPROVALS)
a,data=render(True);first={p.name:sha(p) for p in EVIDENCE.glob('QA8*')}
first['native']=sha(OUTPUT)
b,data=render(True);second={p.name:sha(p) for p in EVIDENCE.glob('QA8*')}
second['native']=sha(OUTPUT)
c,data=render(False);third={p.name:sha(p) for p in EVIDENCE.glob('QA8*')}
third['native']=sha(OUTPUT)
assert first==second==third,'non deterministic or cache altered output'
assert data['build']=='CACHE_HIT_VALIDATED'
assert sha(SOURCE)==source_sha and sha(REFERENCE)==ref_sha and sha(APPROVALS)==approvals_sha
assert json.loads(APPROVALS.read_text())['stages']['B1']['status'] in {'PENDING','APPROVED'}
base=np.asarray(Image.open(SOURCE).convert('RGBA'))
new=np.asarray(Image.open(OUTPUT).convert('RGBA'))
assert base.shape==new.shape==(360,640,4)
assert np.array_equal(base[:,:,3],new[:,:,3]),'silhouette/alpha changed'
assert np.count_nonzero(np.any(base[:,:,:3]!=new[:,:,:3],axis=2))>=5000
# Changes must have the intended energy hierarchy, rather than a single flat tint.
def mean_luma(a,box):
 x1,y1,x2,y2=box
 rgb=a[y1:y2,x1:x2,:3].astype(np.float32)
 return float(np.mean(rgb@np.array([.2126,.7152,.0722],dtype=np.float32)))
queen=(400,192,481,246);fungi=(46,204,90,242);unused_floor=(200,164,355,210)
assert mean_luma(new,queen)>mean_luma(base,queen)+7
assert mean_luma(new,fungi)>mean_luma(base,fungi)+6
assert mean_luma(new,unused_floor)<mean_luma(base,unused_floor)
reference=Image.open(REFERENCE).convert('RGBA').resize((640,360),Image.Resampling.NEAREST)
compare=np.asarray(Image.open(EVIDENCE/'QA8_VS_CLAUDE_EXPEDITION_640x360.png').convert('RGBA'))
assert compare.shape==(360,1280,4)
assert np.array_equal(compare[:,:640],np.asarray(reference))
assert np.array_equal(compare[:,640:],new)
manifest=json.loads((EVIDENCE/'QA8_BUILD_MANIFEST.json').read_text())
assert manifest['inputs']['qa7_native_sha256']==source_sha
assert len(manifest['outputs'])==6
assert all((ROOT/k).exists() and sha(ROOT/k)==v for k,v in manifest['outputs'].items())
report={'status':'AUTOTEST_PASS_ART_CONCEPT_ONLY','qa8_checks':18,
        'first_forced_build_ms':a,'second_forced_build_ms':b,
        'validated_cache_hit_ms':c,
        'queen_luma_before_after':[round(mean_luma(base,queen),2),round(mean_luma(new,queen),2)],
        'fungus_luma_before_after':[round(mean_luma(base,fungi),2),round(mean_luma(new,fungi),2)],
        'floor_luma_before_after':[round(mean_luma(base,unused_floor),2),round(mean_luma(new,unused_floor),2)],
        'golden_expedition_side_by_side_pixel_match':True,
        'qa7_source_preserved':True,'B1':'PENDING','game_applied':False,
        'note':'Build-only times on current Linux environment; NOT game FPS.'}
(EVIDENCE/'QA8_TECHNICAL_QA.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
