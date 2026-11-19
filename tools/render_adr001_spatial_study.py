#!/usr/bin/env python3
"""B0→B1 pre-production: measured monochrome projection study, NOT game art."""
from pathlib import Path
from collections import deque
import json, hashlib
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy.ndimage import binary_erosion

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'docs/studio/evidence'
OUT.mkdir(parents=True,exist_ok=True)
W,H=640,360
FONT='/usr/share/fonts/truetype/nanum/NanumGothic.ttf'
F=lambda n: ImageFont.truetype(FONT,n)
BG=(13,16,18); WALL=(39,42,43); WALL_L=(65,67,66)
FLOOR=(97,100,96); EDGE=(159,160,154); HI=(220,222,214)

# Image files are deliberately black/white structural schematics. They cannot be accepted as key art.
def label(d,xy,s,size=12,color=HI):d.text(xy,s,font=F(size),fill=color)
def frame(title,subtitle):
 im=Image.new('RGB',(W,H),BG);d=ImageDraw.Draw(im)
 d.rectangle((0,0,W-1,H-1),outline=EDGE,width=1)
 label(d,(14,9),'ANT//ZERO  |  ADR-001  |  STRUCTURE ONLY',13)
 d.line((14,31,626,31),fill=EDGE,width=1)
 label(d,(15,37),title,15); label(d,(16,62),subtitle,10,color=(145,148,144))
 label(d,(15,340),'NOT ART  /  NOT IN GAME  /  NOT APPROVED',10,color=(174,181,174))
 return im,d

def pathfind(mask,start,goal):
 s=(int(start[0]),int(start[1]));e=(int(goal[0]),int(goal[1]));
 h,w=mask.shape
 assert 0<=s[0]<w and 0<=s[1]<h and mask[s[1],s[0]],'invalid spawn'
 assert 0<=e[0]<w and 0<=e[1]<h and mask[e[1],e[0]],'invalid goal'
 q=deque([s]); seen={s:None}; nbr=((1,0),(-1,0),(0,1),(0,-1))
 while q:
  x,y=q.popleft()
  if (x,y)==e:break
  for dx,dy in nbr:
   tx,ty=x+dx,y+dy
   if 0<=tx<w and 0<=ty<h and mask[ty,tx] and (tx,ty) not in seen:
    seen[tx,ty]=(x,y);q.append((tx,ty))
 if e not in seen:return None
 path=[];p=e
 while p is not None:path.append(p);p=seen[p]
 return path[::-1]

def save(im,name):
 p=OUT/name;im.save(p,optimize=True);return {'path':str(p.relative_to(ROOT)), 'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'size':list(im.size)}

A,d=frame('A · 상부 지층 단면 + 탑다운 생활 평면','권고안(미승인) · 1층/1화면 · 기존 8방향 이동/관절·피벗 재사용')
# wall stratum is NOT a rendering recipe; only layer boundaries.
d.polygon([(1,78),(66,86),(135,79),(239,95),(372,84),(493,90),(567,79),(639,91),(639,335),(0,335)],fill=WALL)
for i in range(3):
 y=88+14*i
 d.line([(4,y+4),(93,y-2),(172,y+7),(299,y),(426,y+5),(527,y-3),(637,y+2)],fill=WALL_L,width=1)
poly=[(34,188),(71,149),(115,135),(506,139),(563,161),(612,192),(599,292),(561,312),(87,312),(34,278)]
walk=Image.new('1',(W,H),0);g=ImageDraw.Draw(walk)
g.polygon(poly,fill=1)
# cave floor
shades=[(75,78,76),(95,99,96),(103,108,103)]
d.polygon(poly,fill=shades[1]);d.line(poly+[poly[0]],fill=EDGE,width=3,joint='curve')
d.polygon([(66,201),(89,169),(149,155),(493,158),(568,190),(579,279),(536,295),(88,289)],fill=shades[2])
# queen (outline is schematic silhouette, not source sprite)
queen=(317,171,454,227)
d.ellipse(queen,fill=(45,49,47),outline=HI,width=2)
d.ellipse((304,188,344,214),fill=(53,58,55),outline=HI,width=2)
d.line((304,195,288,182),fill=HI,width=2);d.line((304,209,290,221),fill=HI,width=2)
for x in (349,371,398,419):
 d.line((x,215,x-8,237),fill=HI,width=2)
g.ellipse((306,167,463,237),fill=0)
label(d,(340,194),'여왕',13)
# eggs zone
for i,(x,y) in enumerate(((511,200),(523,187),(540,197),(549,210),(524,217))):
 d.ellipse((x-5,y-9,x+5,y+8),fill=HI)
d.ellipse((493,171,570,238),outline=EDGE,width=2)
g.ellipse((491,170,569,239),fill=0)
label(d,(504,241),'알 돌봄',11)
# shaft on left
shaft=(99,246)
d.polygon([(45,223),(66,209),(102,219),(125,243),(119,273),(78,278),(49,262)],fill=WALL,outline=HI)
label(d,(48,197),'층 이동',11)
# offering position and player
player=(174,262);target=(260,262)
d.polygon([(252,238),(273,236),(280,251),(268,259),(253,254)],fill=(50,53,52),outline=HI)
label(d,(229,218),'공물 E',12)
d.ellipse((player[0]-10,player[1]-8,player[0]+10,player[1]+8),fill=(17,18,19),outline=HI,width=2)
d.line((player[0]+10,player[1],player[0]+18,player[1]),fill=HI,width=2)
label(d,(153,277),'플레이어',11)
# collision-clearance mask: 12 pixel radius for hero and terrain edge
m=np.asarray(walk).astype(bool)
clear=binary_erosion(m,iterations=12)
route=pathfind(clear,player,target)
assert route is not None,'A topology must offer a clear path to the E-point'
for (x,y) in route[::7]:d.point((x,y),fill=HI)
label(d,(318,283),'지면 이동 · 깊이 레이어 있음',11)
label(d,(18,316),'탑다운: X/Y 이동 + 여왕 근접 E · 화면 밖 지도 없음',11)
fa=save(A,'ADR001_A_640x360.png')

B,d=frame('B · 옆에서 잘라 본 정통 개미굴 단면','대안(미승인) · 바닥 Y 고정 · 기존 탑다운 방향성/애니메이션과 충돌')
d.rectangle((0,78,639,335),fill=WALL)
for y in (89,103,123):d.line((0,y,639,y+4),fill=WALL_L,width=2)
# large upper cavern
outline=[(42,246),(42,173),(73,128),(173,114),(285,139),(355,117),(491,126),(587,168),(608,237),(589,295),(67,295)]
d.polygon(outline,fill=(20,24,23),outline=EDGE)
for x in (84,155,297,472,558):
 d.line([(x,143),(x-6,179),(x-17,189)],fill=EDGE,width=3)
# horizontal ledge, only small vertical movement
floor_y=265
d.rectangle((57,258,594,278),fill=FLOOR)
d.line((57,257,595,257),fill=HI,width=3)
# queen SIDE view
qd=(314,196,455,254)
d.ellipse(qd,fill=(43,47,44),outline=HI,width=2);d.ellipse((281,208,330,247),fill=WALL,outline=HI,width=2)
for x in (330,353,386,414,437):d.line((x,244,x-13,258),fill=HI,width=2)
label(d,(355,218),'여왕',12)
# side-view player on ledge (different sprite needed)
d.ellipse((158,232,189,252),fill=(11,14,15),outline=HI,width=2)
d.line((167,252,165,260),fill=HI,width=2)
# shaft vertical
for x in (87,115):d.line((x,166,x,278),fill=HI,width=2)
d.line((87,186,114,186),fill=EDGE,width=2);d.line((87,210,114,210),fill=EDGE,width=2)
label(d,(65,149),'수직 갱도',11)
label(d,(145,281),'Y 이동 폭 제한',11)
label(d,(253,302),'기존 탑다운 공격방향·충돌·관절 재설계 필요',11)
fb=save(B,'ADR001_B_640x360.png')

comparison=Image.new('RGB',(W*2+6,H),(7,10,11))
comparison.paste(A,(0,0));comparison.paste(B,(W+6,0))
fc=save(comparison,'ADR001_SIDE_BY_SIDE.png')
up=A.resize((W*2,H*2),Image.Resampling.NEAREST);fu=save(up,'ADR001_A_1280x720_NEAREST.png')
# note every numeric route length is technical / not a gameplay speed claim
report={'status':'STRUCTURAL_PROTOTYPE_NOT_ART','internal_resolution':[W,H], 'variant_A':{'navigable':bool(route),'free_walk_area_px2':int(m.sum()),'clearance_12px_area_px2':int(clear.sum()),'path_length_px':len(route)-1,'note':'Calculated 4-neighbor route from demo player position to demo E target; actual game collision is NOT tested'},'variant_B':{'navigable':None,'note':'Side-view art study only; legacy 8-direction mover incompatible without redesign'},'evidence':[fa,fb,fc,fu], 'user_approval':'NOT REQUESTED/NOT RECORDED','art_approval':'REJECTED CURRENT ART; NEW KEYART NOT PRODUCED'}
(OUT/'ADR001_LAYOUT_VALIDATION.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print(json.dumps({'A_valid':bool(route),'A_path_px':len(route)-1,'files':[i['path'] for i in report['evidence']]},ensure_ascii=False))
