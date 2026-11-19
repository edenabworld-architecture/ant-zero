#!/usr/bin/env python3
"""12-frame living-queen test using actual production Chrome renderer and source-only pixels.
No image generation or additional game assets; captures only native gameplay pixels."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re,sys
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'PLAY_ANT_ZERO_DIRECTIONAL.html').read_text('utf8')
html=re.sub(r'<script src="(modules/[^\"]+\.js)"></script>',lambda m:'<script>\n'+(ROOT/m.group(1)).read_text('utf8').replace('</script>',r'<\/script>')+'\n</script>',html)
html=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',html)
with sync_playwright() as browser_tools:
 print('LAUNCH',flush=True)
 browser=browser_tools.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 page=browser.new_page(viewport={'width':1280,'height':720})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.evaluate("""()=>{const m=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()}})}""")
 print('SET CONTENT',flush=True)
 page.set_content(html,wait_until='domcontentloaded',timeout=90000)
 print('WAIT',flush=True)
 page.wait_for_function('window.__AZ_CLAUDE_H1_356&&window.AZ&&Save.data',timeout=90000)
 print('EVALUATE START',flush=True)
 result=page.evaluate("""()=>{
   const h=new HubScene();h.enter();G.sc=h;UI.close();
   const api=window.__AZ_CLAUDE_H1_356,stat=api.stats;
   let cv=document.createElement('canvas');cv.width=640;cv.height=360;
   const c=cv.getContext('2d',{willReadFrequently:true});
   h._hive350.camX=640;h._hive350.camY=360;
   const frames=[],pixelCounts=[],qDiff=[];
   const getCore=()=>{const d=c.getImageData(284,157,106,122).data;return new Uint8ClampedArray(d)};
   for(let n=0;n<12;n++){
     h._hive350.t=n/6;
     c.clearRect(0,0,640,360);h.render(c);
     const core=getCore();if(n>0){const prev=frames[n-1];let changed=0;for(let j=0;j<core.length;j+=4)if(core[j]!==prev[j]||core[j+1]!==prev[j+1]||core[j+2]!==prev[j+2])changed++;qDiff.push(changed)}frames.push(core);
   }
   // Re-render with identical time. Static art cache and queen frame must be reused.
   let before=stat.queenFrameBuilds;h._hive350.t=0;h.render(c);const reuse=before===stat.queenFrameBuilds;
   let drawn=stat.queenFramesDrawn,skipped=stat.queenFramesSkipped;
   h._hive350.camX=0;h._hive350.camY=720;h.render(c);
   const culled=stat.queenFramesDrawn===drawn&&stat.queenFramesSkipped>skipped;
   return{passed:stat.queenFrameBuilds===12&&qDiff.some(v=>v>20)&&reuse&&culled&&api.audit(h).passed,
    generatedCodeFrames:stat.queenFrameBuilds,changedPixelsByFrame:qDiff,frameReuse:reuse,offscreenCulled:culled,
    assetFilesAdded:stat.externalAssets,backgroundCacheBuilds:stat.builds,queenFramesDrawn:stat.queenFramesDrawn};
 }""")
 print('EVALUATE END',flush=True)
 browser.close()
 report={'version':'30.57','passed':result['passed'] and not errors,'checks':result,'pageErrors':errors}
 (ROOT/'tools/VERIFY_V357_LIVING_QUEEN.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),'utf8')
 print(json.dumps(report,ensure_ascii=False,indent=2),flush=True)
 sys.exit(0 if report['passed'] else 1)
