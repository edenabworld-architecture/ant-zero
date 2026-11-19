#!/usr/bin/env python3
"""Deterministic source-art regression: all 24 silhouettes and three truly damaged alpha poses."""
from pathlib import Path
from PIL import Image,ImageChops
import json,hashlib
ROOT=Path(__file__).resolve().parents[1]
F=ROOT/'assets/ecology_v334'
manifest=json.loads((F/'manifest.json').read_text())
assert manifest['size']==[128,128] and manifest['types']==24 and manifest['variants']==72
assert manifest['sources_used']==[], 'external silhouette re-use forbidden'
import sys
sys.path.insert(0,str(ROOT/'tools'))
from build_native_ecology_v334 import KINDS
assert len(KINDS)==24
prior=[];count=0;pixel=0
for kind in KINDS:
 images=[]
 for stage in range(3):
  name=f'{kind}_{stage}.png';img=Image.open(F/name).convert('RGBA')
  assert img.size==(128,128),name
  assert all(img.getpixel(pt)[3]==0 for pt in [(0,0),(127,0),(0,127),(127,127)]),name
  opaque=sum(1 for i in img.getchannel('A').getdata() if i>200)
  assert opaque>80,(name,opaque)
  assert manifest['images'][name]['sha256']==hashlib.sha256((F/name).read_bytes()).hexdigest(),name
  images.append(img);pixel+=opaque;count+=1
 assert all(ImageChops.difference(images[i].getchannel('A'),images[i+1].getchannel('A')).getbbox() is not None for i in [0,1]),kind+' has fake damage poses'
 digest=hashlib.sha256((F/f'{kind}_0.png').read_bytes()).hexdigest();assert digest not in prior
 prior.append(digest)
print(f'ANT//ZERO v30.34 NATIVE ART PASS: {count} RGBA source sprites, 24 independently shaped silhouettes, 48 true alpha-damage transitions; {pixel} painted pixels')
