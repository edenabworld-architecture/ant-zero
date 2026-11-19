#!/usr/bin/env python3
"""Headless Chromium: source-authored 24-object pixel art, native LOD, damage, hit flash, no opaque card."""
from pathlib import Path
import json,re,base64
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1180,'height':920},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
 html=(base/'PLAY_ANT_ZERO_DIRECTIONAL.html').read_text('utf8')
 images=list((base/'assets/ant_art_v90').glob('*/*.png'))[:100]
 images+=list((base/'assets/player').rglob('*.png'))[:30]
 images+=list((base/'assets/caves').rglob('*.png'))[:30]
 embedded={str(f.relative_to(base)).replace('\\','/'):'data:image/png;base64,'+base64.b64encode(f.read_bytes()).decode() for f in images}
 bridge="""<script>window.__AZ_IMG_INLINED=%s;{const BaseImage=window.Image;const setter=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');window.Image=function(...args){const im=new BaseImage(...args);Object.defineProperty(im,'src',{configurable:true,get(){return setter.get.call(im)},set(v){setter.set.call(im,window.__AZ_IMG_INLINED[v]||v)}});return im};window.Image.prototype=BaseImage.prototype}</script>"""%json.dumps(embedded)
 html=html.replace('<script>window.__AZ_BOOT_ERRORS',bridge+'\n<script>window.__AZ_BOOT_ERRORS',1)
 html=re.sub(r'<script src="(modules/[^"]+\.js)"></script>',lambda m:'<script>\n'+(base/m.group(1)).read_text('utf8').replace('</script>',r'<\/script>')+'\n</script>',html)
 html=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',html)
 page.set_content(html,wait_until='domcontentloaded',timeout=90000)
 page.wait_for_function('window.__AZ_ECO_ATELIER347 !== undefined',timeout=90000)
 output=page.evaluate('''async()=>{
 const a=window.__AZ_ECO_ATELIER347;let results={audit:a.audit(),trueSize:[],hitFlash:[],differentStates:0,shading:[],backgroundIntegrity:[],drawErrors:[]};
 const cvs=document.createElement('canvas');cvs.width=192;cvs.height=192;const c=cvs.getContext('2d',{willReadFrequently:true});
 function met(){const d=c.getImageData(0,0,192,192).data;let filled=0,white=0,corner=0,h=2166136261;
  for(let y=0;y<192;y++)for(let x=0;x<192;x++){const i=(y*192+x)*4;if(d[i+3]<120)continue;filled++;if(d[i]>244&&d[i+1]>244&&d[i+2]>244)white++;
   if((x<2||x>=190)&&(y<2||y>=190))corner++;h=Math.imul(h^d[i]^d[i+1]<<8^d[i+2]<<16,16777619)>>>0}
  return {filled,white,corner,h}}
 for(const kind of a.kinds){let hs=[];for(const hp of [100,55,20])for(const r of [7,10,17,26]){
   c.clearRect(0,0,192,192);
   try{drawBreakableProp(c,{kind,x:96,y:96,r,maxhp:100,hp,dead:false,hitFlash:0,wob:0},1.24)}catch(e){results.drawErrors.push({kind,error:String(e)})}
   const m=met();if(hp===100)results.trueSize.push({kind,r,...m});if(r===10)hs.push(m.h);
  }if(new Set(hs).size===3)results.differentStates++;
  c.clearRect(0,0,192,192);drawBreakableProp(c,{kind,x:96,y:96,r:10,maxhp:100,hp:44,dead:false,hitFlash:.09,wob:0},1.24);
  results.hitFlash.push({kind,...met()});
  // Adversarial populated opaque-scene test. Transparent sprite pixels may
  // NEVER paint a rectangular card, including during an active hit flash.
  const clean=document.createElement('canvas'),hurt=document.createElement('canvas');
  clean.width=hurt.width=192;clean.height=hurt.height=192;
  const c0=clean.getContext('2d',{willReadFrequently:true}),c1=hurt.getContext('2d',{willReadFrequently:true});
  for(const cc of[c0,c1]){cc.fillStyle='#243f3a';cc.fillRect(0,0,192,192);
   cc.fillStyle='#455b51';for(let y=4;y<192;y+=12)for(let x=4;x<192;x+=12)cc.fillRect(x,y,3,3)}
  const prop={kind,x:96,y:96,r:11,maxhp:100,hp:55,dead:false,wob:0};
  drawBreakableProp(c0,{...prop,hitFlash:0},0.93);
  drawBreakableProp(c1,{...prop,hitFlash:.1},0.93);
  const a0=c0.getImageData(0,0,192,192).data,a1=c1.getImageData(0,0,192,192).data;
  const r=Math.round(11*2.9),sx=Math.round(96-r/2),sy=Math.round(96-r/2);
  let changed=0;
  for(const [xx,yy] of[[1,1],[r-2,1],[1,r-2],[r-2,r-2],[2,2],[r-3,2],[2,r-3],[r-3,r-3]]){
   const k=((sy+yy)*192+sx+xx)*4;
   if(a0[k]!==a1[k]||a0[k+1]!==a1[k+1]||a0[k+2]!==a1[k+2]||a0[k+3]!==a1[k+3])changed++;
  }
  results.backgroundIntegrity.push({kind,changed});}
 // QA composite screenshot, 24 objects in actual 24~42px sprites
 const gallery=document.createElement('canvas');gallery.width=1080;gallery.height=900;const g=gallery.getContext('2d');g.fillStyle='#202a29';g.fillRect(0,0,1080,900);
 for(let j=0;j<a.kinds.length;j++){
   const kind=a.kinds[j],cx=(j%6)*180,cy=((j/6)|0)*222;
   for(let st=0;st<3;st++){
    const size=st===0?34:26;
    g.fillStyle='#283633';g.fillRect(cx+8+st*56,cy+12,50,58);
    const s=a.scaled(kind,st,size);g.imageSmoothingEnabled=false;g.drawImage(s,cx+13+st*56,cy+20,size,size);
   }
   g.fillStyle='#d7d4be';g.font='13px monospace';g.fillText(kind,cx+8,cy+91);
   // 1.5x preview for artistic direction
   const s=a.engrave(kind,0);g.drawImage(s,cx+30,cy+106,86,86);
 }
 gallery.id='AZ_V347_GALLERY';gallery.style.cssText='position:fixed;z-index:999999;top:0;left:0;image-rendering:pixelated';document.body.appendChild(gallery);
 return results;
}''')
 page.locator('#AZ_V347_GALLERY').screenshot(path=str(base/'tools/VERIFY_V348_PIXELS.png'))
 output['pageErrors']=errors
 output['passed']=(not errors and not output['drawErrors'] and output['audit']['failed']==0 and output['differentStates']==24 and len(output['trueSize'])==96 and all(x['filled']>20 for x in output['trueSize']) and all(x['filled']>20 for x in output['hitFlash']) and all(x['changed']==0 for x in output['backgroundIntegrity']))
 (base/'tools/VERIFY_V348_ART.json').write_text(json.dumps(output,indent=2,ensure_ascii=False),encoding='utf8')
 print(json.dumps({'passed':output['passed'],'audit':output['audit'],'drawErrors':output['drawErrors'][:3],'pageErrors':errors[:5],'differentStates':output['differentStates'],'badBackground':[x for x in output['backgroundIntegrity'] if x['changed']],'samples':output['trueSize'][:3]},ensure_ascii=False,indent=2))
 browser.close()
 if not output['passed']:raise SystemExit(1)
