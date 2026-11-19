#!/usr/bin/env python3
"""B1 QA9 material study: deterministic technical contract, never art approval."""
import os,sys,json,hashlib,subprocess,time
from pathlib import Path
import numpy as np
from PIL import Image
R=Path(__file__).resolve().parents[1]
A=R/'production/art/b1_queen_room_a'
B=R/'production/art/b1_qa8_light_candidate/B1_QA8_LIT_CANDIDATE_640x360.png'
O=R/'production/art/b1_qa9_material_candidate/B1_QA9_MATERIAL_CANDIDATE_640x360.png'
D=R/'docs/studio/evidence/qa9'
G=R/'docs/hub/H1_expedition.png'
L=R/'production/gates/approvals.json'
N=0
def check(cond,what):
 global N
 assert cond,what
 N+=1

def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def render(force):
 env=dict(os.environ)
 if force:env['AZ_B1_QA9_FORCE_REBUILD']='1'
 else:env.pop('AZ_B1_QA9_FORCE_REBUILD',None)
 st=time.perf_counter()
 r=subprocess.run([sys.executable,'tools/build_b1_qa9_material_candidate.py'],env=env,cwd=R,capture_output=True,text=True)
 check(r.returncode==0,'QA9 build failed: '+r.stderr)
 return json.loads(r.stdout),round((time.perf_counter()-st)*1000,2)

base_hashes={p:sha(p) for p in [B,G,L,A/'background_640x360.png',A/'architecture_640x360.png']}
b1=json.loads(L.read_text(encoding='utf-8'))
check(b1['stages']['B1']['status'] in {'PENDING','APPROVED'},'invalid B1 gate state')
check(b1['stages']['B2']['status']=='PENDING','B2 gate bypass')
r1,t1=render(True)
out1={p:sha(p) for p in [O,*D.glob('QA9_*')]}
r2,t2=render(True)
out2={p:sha(p) for p in [O,*D.glob('QA9_*')]}
r3,t3=render(False)
out3={p:sha(p) for p in [O,*D.glob('QA9_*')]}
check(out1==out2==out3,'QA9 reproducibility failed')
check(r3['build']=='CACHE_HIT_VALIDATED','validated cache not used')
check(all(sha(p)==v for p,v in base_hashes.items()),'immutable input changed')
b=np.array(Image.open(B).convert('RGBA'))
n=np.array(Image.open(O).convert('RGBA'))
check(b.shape==n.shape==(360,640,4),'pixel dimensions')
check(np.array_equal(b[:,:,3],n[:,:,3]),'silhouette changed')
check(int(np.count_nonzero(np.any(b[:,:,:3]!=n[:,:,:3],axis=2)))>5000,'material was not baked')
check(np.array_equal(np.asarray(Image.open(R/'production/art/b1_qa9_material_candidate/B1_QA9_MATERIAL_CANDIDATE_1280x720.png')),np.repeat(np.repeat(n,2,0),2,1)),'nearest neighbour scale')
m=json.loads((D/'QA9_BUILD_MANIFEST.json').read_text())
check(len(m['outputs'])==5,'manifest incomplete')
check(all(sha(R/k)==v for k,v in m['outputs'].items()),'manifest output mismatch')
check(m['inputs']['qa8']==sha(B),'input baseline hash mismatch')
report=json.loads((D/'QA9_MATERIAL_CANDIDATE_REPORT.json').read_text())
check(report['status']=='ART_CONCEPT_MANUAL_PENDING','concept status')
check(report['game_applied'] is False,'game adoption misrepresented')
check(report['B1_approved'] is False and report['B2_applied'] is False,'approval status')
check(report['material_stroke_pixels']['cuticle']>=100,'cuticle detail')
check(report['material_stroke_pixels']['silk']>=100,'silk detail')
check(report['material_stroke_pixels']['stone']>=300,'stone detail')
check(report['authored_strokes']=={'cuticle':18,'silk':14,'stone':21},'material contract')
ref=np.asarray(Image.open(G).convert('RGBA').resize((640,360),Image.Resampling.NEAREST))
c=np.asarray(Image.open(D/'QA9_VS_CLAUDE_EXPEDITION_640x360.png').convert('RGBA'))
check(c.shape==(360,1280,4),'side-by-side size')
check(np.array_equal(c[:,:640],ref),'expedition pixels altered')
check(np.array_equal(c[:,640:],n),'candidate comparison altered')
check(report['qa8_source_sha256']==sha(B),'QA8 fingerprint incorrect')
check(report['approvals_sha256']==sha(L),'approval ledger fingerprint incorrect')
result={'schema':'antzero-b1-qa9-technical-v1','status':'AUTOTEST_PASS_ART_CONCEPT_ONLY',
        'checks':N,'full_build_ms':[t1,t2],'cache_build_ms':t3,
        'native_sha256':sha(O),'qa8_sha256':sha(B),'reference_sha256':sha(G),
        'B1':'PENDING','game_applied':False,
        'art_quality_approved':False,'windows_manual':'NOT_RUN','game_fps':'NOT_MEASURED'}
(D/'QA9_TECHNICAL_QA.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(result,ensure_ascii=False,indent=2))
