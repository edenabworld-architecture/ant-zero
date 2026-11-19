#!/usr/bin/env python3
"""Focused native H1 color and cache regression: no image sprites and no per-frame pixel scan."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json,sys
R=Path(__file__).resolve().parents[1]
html=(R/'PLAY_ANT_ZERO_DIRECTIONAL.html').read_text('utf8')
html=re.sub(r'<script src="(modules/[^\"]+\.js)"></script>',lambda m:'<script>\n'+(R/m.group(1)).read_text('utf8').replace('</script>',r'<\/script>')+'\n</script>',html)
html=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',html)
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 page=browser.new_page(viewport={'width':1280,'height':720})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.evaluate('''()=>{const m=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()}})}''')
 page.set_content(html,wait_until='domcontentloaded',timeout=90000)
 page.wait_for_function("window.__AZ_CLAUDE_H1_357 && typeof HubScene === 'function' && Save.data",timeout=90000)
 data=page.evaluate('''()=>{
  const h=new HubScene();h.enter();G.sc=h;UI.close();
  let g=document.createElement('canvas').getContext('2d');g.canvas.width=640;g.canvas.height=360;
  const s=__AZ_CLAUDE_H1_357.stats;
  for(let i=0;i<24;i++){h._hive350.camX=i%2?640:640;h._hive350.camY=i%2?0:360;h._hive350.t=i/6;h.render(g)}
  let first={tiles:s.gradedTiles,pixels:s.gradedPixels,builds:s.builds,hits:s.hits,pass:s.palettePassMs};
  for(let i=0;i<240;i++){h._hive350.camX=640;h._hive350.camY=i%2?0:360;h._hive350.t=i/6;h.render(g)}
  let second={tiles:s.gradedTiles,pixels:s.gradedPixels,builds:s.builds,hits:s.hits,pass:s.palettePassMs};
  return {passed:first.tiles===2&&first.pixels>50000&&first.builds===1&&
     second.tiles===first.tiles&&second.pixels===first.pixels&&second.pass===first.pass&&second.builds===1&&second.hits>first.hits,
   first,second,rooms:__AZ_HIVE_3X3_350.rooms.length,assetsAdded:s.externalAssets,generatedPng:__AZ_CLAUDE_H1_357.audit(h).newPng};
 }''')
 browser.close()
report={'version':'30.57','passed':bool(data['passed'] and not errors),'checks':data,'pageErrors':errors}
(R/'tools/VERIFY_V357_PALETTE_CACHE.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),'utf8')
print(json.dumps(report,indent=2,ensure_ascii=False))
sys.exit(0 if report['passed'] else 1)
