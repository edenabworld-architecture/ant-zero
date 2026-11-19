#!/usr/bin/env python3
"""Actual Chromium screenshot: Claude H1 queen and sortie plus actual RunScene.
No image generation is used: canvas pixel copies and screenshot stitching for QA only.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageOps,ImageDraw
import json,re,statistics
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'PLAY_ANT_ZERO_DIRECTIONAL.html').read_text('utf8')
html=re.sub(r'<script src="(modules/[^\"]+\.js)"></script>',lambda m:'<script>\n'+(ROOT/m.group(1)).read_text('utf8').replace('</script>',r'<\/script>')+'\n</script>',html)
html=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',html)
js_init='''()=>{const map=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),clear:()=>map.clear(),key:i=>[...map.keys()][i]||null,get length(){return map.size}}});}'''
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 page=browser.new_page(viewport={'width':1280,'height':720},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
 page.evaluate(js_init)
 page.set_content(html,wait_until='domcontentloaded',timeout=90000)
 page.wait_for_function('window.AZ&&Save.data&&window.__AZ_CLAUDE_H1_356',timeout=90000)
 def capture(label,js):
  result=page.evaluate(js)
  path=ROOT/'docs'/'hub'/f'H1_{label}.png'
  page.locator('#h1-canvas').screenshot(path=str(path),timeout=25000)
  print(label,result,path,flush=True)
  return path,result
 queen,r1=capture('queen',r'''()=>{let h=new HubScene();h.enter();G.sc=h;UI.close();const s=h._hive350;s.camX=640;s.camY=360;
  let cv=document.getElementById('h1-canvas');if(!cv){cv=document.createElement('canvas');cv.id='h1-canvas';document.body.appendChild(cv)}cv.width=640;cv.height=360;cv.style.cssText='position:fixed;top:0;left:0;width:1280px;height:720px;image-rendering:pixelated;z-index:99999';h.render(cv.getContext('2d'));return window.__AZ_CLAUDE_H1_356.audit(h)}''')
 exitp,r2=capture('sortie',r'''()=>{const h=G.sc;UI.close();h._hive350.camX=640;h._hive350.camY=0;h.render(document.getElementById('h1-canvas').getContext('2d'));return{passed:true,room:'exit'}}''')
 battle,r3=capture('expedition',r'''()=>{const s=new RunScene({training:true,weapon:'mandible',hard:false,contract:'none'});s.enter();G.sc=s;UI.close();
 const cv=document.getElementById('h1-canvas');s.render(cv.getContext('2d'));return{passed:s.state==='active',kind:s.world?.kind,room:s.node?.type,world:s.world?.bg?.width}}''')
 browser.close()
paths=[queen,exitp,battle]
wide=Image.new('RGB',(1280*3,720),'#111011')
for i,path in enumerate(paths):
 im=Image.open(path).convert('RGB');wide.paste(im,(i*1280,0))
out=ROOT/'docs'/'hub'/'H1_compare.png';wide.save(out,optimize=True)
manifest={'version':'30.59','passed':r1.get('passed',False) and r3.get('passed',False) and not errors,'images':[str(p.relative_to(ROOT)) for p in paths]+['docs/hub/H1_compare.png'],'javascriptErrors':errors,'notes':'3x 1280x720 raw Chromium canvas snapshots; left queen, center sortie, right actual expedition. Pixel-art visual equality needs human approval.'}
(ROOT/'tools'/'VERIFY_V359_VISUAL.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),'utf8')
print(json.dumps(manifest,ensure_ascii=False),flush=True)
if not manifest['passed']:raise SystemExit(1)
