#!/usr/bin/env python3
"""QA12 technical contract for source-runtime fidelity restoration."""
from pathlib import Path
from PIL import Image
import hashlib,json,os,subprocess,sys,time
import numpy as np

R=Path(__file__).resolve().parents[1]
O=R/'production/art/b1_qa12_claude_source_fidelity'
D=R/'docs/studio/evidence/qa12'
NATIVE=O/'B1_QA12_SOURCE_FIDELITY_640x360.png'
LARGE=O/'B1_QA12_SOURCE_FIDELITY_1280x720.png'
G=R/'docs/hub/H1_expedition.png'
Q11=R/'production/art/b1_qa11_claude_code_native/B1_QA11_CODE_NATIVE_640x360.png'
L=R/'production/gates/approvals.json'
MODULES=[R/'modules/hub_nest_v260.js',R/'modules/hive_claude_slice_v359.js',R/'modules/source_pixel_ecology_master_v347.js',R/'PLAY_ANT_ZERO_DIRECTIONAL.html']
N=0
def check(c,w):
 global N
 assert c,w;N+=1
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def build(force):
 env=dict(os.environ)
 if force:env['AZ_B1_QA12_FORCE_REBUILD']='1'
 else:env.pop('AZ_B1_QA12_FORCE_REBUILD',None)
 st=time.perf_counter();r=subprocess.run([sys.executable,'tools/build_b1_qa12_source_fidelity.py'],cwd=R,env=env,capture_output=True,text=True)
 check(r.returncode==0,'QA12 comparison build failed: '+r.stderr)
 return json.loads(r.stdout),round((time.perf_counter()-st)*1000,3)

before={p:sha(p) for p in [*MODULES,G,Q11,L,NATIVE]}
ledger=json.loads(L.read_text(encoding='utf-8'))
check(ledger['stages']['B1']['status'] in {'PENDING','APPROVED'},'invalid B1 gate state')
check(ledger['stages']['B2']['status']=='PENDING','B2 gate bypass')
capture=json.loads((D/'QA12_RUNTIME_CAPTURE.json').read_text(encoding='utf-8'))
check(capture['status']=='SOURCE_RUNTIME_CAPTURED','runtime source capture missing')
check(capture['capture']['modules']==188,'runtime module count')
check(capture['capture']['dimensions']==[640,360],'capture dimensions')
check(capture['capture']['claude']['passed'] is True,'Claude renderer audit')
check(capture['capture']['nativeSha256']==sha(NATIVE),'capture fingerprint')
check(capture['capture']['coarseColors']>=100,'source runtime color density')
for p in MODULES:check(capture['sourceHashes'][p.relative_to(R).as_posix()]==sha(p),'source module fingerprint '+p.name)

r1,t1=build(True);files=[LARGE,D/'CLAUDE_GOLDEN_VS_QA12_640x360.png',D/'QA11_VS_QA12_640x360.png',D/'QA12_SOURCE_FIDELITY_REPORT.json']
h1={p:sha(p) for p in files};r2,t2=build(True);h2={p:sha(p) for p in files};r3,t3=build(False);h3={p:sha(p) for p in files}
check(h1==h2==h3,'QA12 comparison outputs not deterministic')
check(r3['build']=='CACHE_HIT_VALIDATED','QA12 validated cache not used')
check(all(sha(p)==v for p,v in before.items()),'source or reference mutated')

native=np.asarray(Image.open(NATIVE).convert('RGBA'));large=np.asarray(Image.open(LARGE).convert('RGBA'))
qa11=np.asarray(Image.open(Q11).convert('RGBA'));golden=np.asarray(Image.open(G).convert('RGBA').resize((640,360),Image.Resampling.NEAREST))
check(native.shape==(360,640,4),'native shape')
check(np.array_equal(large,np.repeat(np.repeat(native,2,0),2,1)),'nearest scale')
unique12=len(np.unique(native[:,:,:3].reshape(-1,3),axis=0));unique11=len(np.unique(qa11[:,:,:3].reshape(-1,3),axis=0))
check(unique12>=2000 and unique12>unique11*5,'source fidelity color/material density not restored')
check(np.count_nonzero(native[:,:,3]>220)>220000,'capture opacity')

gb=np.asarray(Image.open(D/'CLAUDE_GOLDEN_VS_QA12_640x360.png').convert('RGBA'))
qb=np.asarray(Image.open(D/'QA11_VS_QA12_640x360.png').convert('RGBA'))
check(gb.shape==(360,1280,4) and np.array_equal(gb[:,:640],golden) and np.array_equal(gb[:,640:],native),'golden board integrity')
check(qb.shape==(360,1280,4) and np.array_equal(qb[:,:640],qa11) and np.array_equal(qb[:,640:],native),'QA11 board integrity')
report=json.loads((D/'QA12_SOURCE_FIDELITY_REPORT.json').read_text(encoding='utf-8'))
check(report['method']=='REAL_CLAUDE_SOURCE_RUNTIME_CAPTURE_NOT_NEW_CODEX_DRAWING','method misrepresented')
check(report['status']=='ART_CONCEPT_MANUAL_PENDING' and not report['game_applied'] and not report['B1_approved'],'approval misrepresented')
manifest=json.loads((D/'QA12_BUILD_MANIFEST.json').read_text(encoding='utf-8'))
check(len(manifest['outputs'])==4 and all(sha(R/p)==v for p,v in manifest['outputs'].items()),'manifest integrity')

result={'schema':'antzero-b1-qa12-source-fidelity-technical-v1','status':'AUTOTEST_PASS_ART_CONCEPT_ONLY','checks':N,
 'full_build_ms':[t1,t2],'cache_build_ms':t3,'native_sha256':sha(NATIVE),'unique_rgb_colors':int(unique12),
 'qa11_unique_rgb_colors':int(unique11),'B1':'PENDING','game_applied':False,'art_quality_approved':False}
(D/'QA12_TECHNICAL_QA.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(result,ensure_ascii=False,indent=2))
