from PIL import Image,ImageDraw
import json
from pathlib import Path
P=Path(__file__).resolve().parents[1]; polys=json.load(open(P/'qa/profiles.json'))
for kind,i in [('actual',0),('irregular',48)]:
 out=Image.new('RGB',(1280,1080),(24,18,28));comp=Image.new('RGB',(1280,2160),(24,18,28))
 for j,t in enumerate(['soil','sand','mud','gravel','rock','mixed']):
  f=P/'qa'/f'{t}_{i}.rgba';bg=Image.new('RGBA',(640,360),(24,18,28,255));floor=Image.new('RGBA',(640,360));src=Image.open(P/'reference_ground'/f'{t}_ground.png').convert('RGBA')
  for y in range(0,360,128):
   for x in range(0,640,128):
    k=(x//128+y//128*3)%4;floor.paste(src.crop((k*128,0,k*128+128,128)),(x,y))
  mask=Image.new('L',(640,360));ImageDraw.Draw(mask).polygon([tuple(v) for v in polys[i]],fill=255);bg.paste(floor,(0,0),mask);bg.alpha_composite(Image.frombytes('RGBA',(640,360),f.read_bytes()));bg.save(P/'preview'/f'{kind}_{t}.png');out.paste(bg.convert('RGB'),((j%2)*640,(j//2)*360));comp.paste(Image.open(P/'previous_preview'/f'{kind}_{t}.png').convert('RGB'),(0,j*360));comp.paste(bg.convert('RGB'),(640,j*360))
 out.save(P/'preview'/f'{kind}_themes.png');comp.save(P/'preview'/f'{kind}_before_after.png')
(P/'mask_bakes').mkdir(exist_ok=True)
for f in (P/'qa').glob('*_mask_*.rgba'):Image.frombytes('RGBA',(112,112),f.read_bytes()).save(P/'mask_bakes'/f'{f.stem}.png')
