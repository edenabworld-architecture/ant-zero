#!/usr/bin/env python3
"""Lock source screenshot color reference; purely descriptive, never automated art approval."""
import hashlib,json
from pathlib import Path
from PIL import Image
import numpy as np
R=Path(__file__).resolve().parents[1]
A=R/'docs/hub/H1_expedition.png';B=R/'docs/hub/H1_NATIVE_QUEEN_V361.png'
out={"status":"REFERENCE_MEASUREMENTS_ONLY_NOT_ART_PASS","basis":"unaltered v30.61 evidence screenshots","references":{}}
for name,p in [('expedition',A),('rejected_hub',B)]:
 im=Image.open(p).convert('RGB'); ar=np.asarray(im,dtype=np.uint8)
 # 16-bit colour bucket to estimate shade distribution reproducibly without learned image stylization
 code=(ar[:,:,0].astype('uint16')>>4<<8)|(ar[:,:,1].astype('uint16')>>4<<4)|(ar[:,:,2].astype('uint16')>>4)
 count=np.bincount(code.flatten(),minlength=4096)
 top=np.argsort(count)[-16:][::-1]
 lum=(.2126*ar[:,:,0]+.7152*ar[:,:,1]+.0722*ar[:,:,2]);m=np.median(lum)
 out['references'][name]={'path':str(p.relative_to(R)),'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'dimensions':list(im.size),'median_luma':round(float(m),2),'luma_p95':round(float(np.percentile(lum,95)),2),'dark_fraction_luma_below_32':round(float(np.mean(lum<32)),5),'top_16_rgb4_buckets': [{'rgb4':f'#{(int(c)>>8):x}{((int(c)>>4)&15):x}{(int(c)&15):x}','coverage_pct':round(float(count[c]/code.size*100),3)} for c in top]}
path=R/'docs/studio/evidence/B1_PALETTE_BASELINE_V361.json';path.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(json.dumps({'file':str(path.relative_to(R)), 'screenshots':list(out['references'])},ensure_ascii=False))
