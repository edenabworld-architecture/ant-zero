#!/usr/bin/env python3
"""Production-Chromium visual regression of all native enemies and 24 code-art types.
Keeps production logic, saves, images, and state unchanged. Synthesis is test only."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,re,base64,datetime
BASE=Path(__file__).resolve().parents[1]
html=(BASE/'PLAY_ANT_ZERO_DIRECTIONAL.html').read_text('utf8')
imgs=list((BASE/'assets/ant_art_v90').glob('*/*.png'))
imgs+=list((BASE/'assets/player').rglob('*.png'))[:128]
imgs+=list((BASE/'assets/caves').rglob('*.png'))[:55]
paths={str(f.relative_to(BASE)).replace('\\','/'):'data:image/png;base64,'+base64.b64encode(f.read_bytes()).decode() for f in imgs}
bridge='''<script>window.__AZ_IMG_INLINED=%s;
{const BaseImage=window.Image;const setter=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
window.Image=function(...args){const im=new BaseImage(...args);Object.defineProperty(im,'src',{
 configurable:true,get(){return setter.get.call(im)},set(v){setter.set.call(im,window.__AZ_IMG_INLINED[v]||v)}});return im};window.Image.prototype=BaseImage.prototype;}
</script>'''%json.dumps(paths)
html=html.replace('<script>window.__AZ_BOOT_ERRORS',bridge+'\n<script>window.__AZ_BOOT_ERRORS',1)
html=re.sub(r'<script src="(modules/[^"]+\.js)"></script>',lambda m:'<script>\n'+(BASE/m.group(1)).read_text('utf8').replace('</script>',r'<\/script>')+'\n</script>',html)
html=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',html)
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1280,'height':850},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
 page.set_default_timeout(180000)
 page.set_content(html,wait_until='domcontentloaded',timeout=90000)
 page.wait_for_function('window.__AZ_SOURCE_ECO341 && window.__AZ_HURT341 && window.AZ && Save.data',timeout=90000)
 result=page.evaluate('''async()=>{
  const art=window.__AZ_SOURCE_ECO341,hit=window.__AZ_HURT341,report={art:art.audit(),damaged:[],count:0,types:0,boxTests:[],health:[],seconds:0},now=performance.now();
  // Grounded anti-card tests against real canvas backing memory.
  const cv=document.createElement('canvas');cv.width=cv.height=192;const c=cv.getContext('2d',{willReadFrequently:true});
  const test=(name,fn)=>{c.clearRect(0,0,192,192);fn();return{name,...hit.inspect(c.getImageData(0,0,192,192).data,192,192)}};
  report.boxTests.push(test('solid-white-rectangle',()=>{c.fillStyle='#fff';c.fillRect(55,55,72,72)}));
  report.boxTests.push(test('opaque-grey-rectangle',()=>{c.fillStyle='#9c9090';c.fillRect(55,55,72,72)}));
  report.boxTests.push(test('white-soft-card',()=>{c.fillStyle='#f9f8f4';c.fillRect(50,49,88,80);c.clearRect(49,49,1,1)}));
  report.boxTests.push(test('empty-frame',()=>{}));
  report.boxTests.push(test('legged-ant',()=>{c.fillStyle='#654632';for(let s of[-1,1])for(let i=0;i<3;i++){c.fillRect(84+i*7,92+s*8,3,30);c.fillRect(77+i*7,93+s*10,24,2)}c.beginPath();c.ellipse(88,98,22,14,0,0,Math.PI*2);c.fill()}));
  UI.close();const s=new RunScene({training:false,target:'thorn_savanna',weapon:'jaw',hard:false,contract:'none',seed:340924});s.enter();UI.close();G.sc=s;
  let old=FX.burst;FX.burst=()=>{};
  try{
   const ids=Object.keys(ENEMY);report.types=ids.length;
   for(let j=0;j<ids.length;j++)for(const mode of ['flash','invulnerable','hurt-pose']){
    const id=ids[j],e=new Enemy(id,96,98,1);e.spawnT=0;
    e.flash=mode==='flash'?.09:0;e.invul=mode==='invulnerable'?.06:0;
    e.state=mode==='hurt-pose'?'hurt':'chase';e.__azHurtT=mode==='hurt-pose'?.12:0;
    e._mbHurtT=mode==='hurt-pose'?.12:0;e.face=(j%4)*Math.PI/2;e.moving=true;
    const g=cv.getContext('2d',{willReadFrequently:true});g.clearRect(0,0,192,192);
    let thrown='';try{e.draw(g)}catch(err){thrown=String(err.stack||err).slice(0,250)}
    const q=hit.inspect(g.getImageData(0,0,192,192).data,192,192);
    const ok=q.ok&&!thrown;
    if(!ok)report.damaged.push({id,mode,reason:q.kind,thrown});
    if(j<5)report.health.push({id,mode,kind:q.kind,alpha:q.count});
    report.count++;if(j%48===0)await new Promise(resolve=>setTimeout(resolve,0));
   }
  }finally{FX.burst=old}
  report.seconds=+( (performance.now()-now)/1000).toFixed(2);
  report.hitStats={...hit.stats};report.artStats={...art.stats};
  const d=document.documentElement.dataset;report.runtime={az:d.azHurtIntegrity,art:d.azEcologyCode,bootErrors:window.__AZ_BOOT_ERRORS||[]};
  return report;
 }''')
 # Visual QA contact sheet, made for inspection only, not a shipped game asset.
 page.evaluate('''()=>{
  const kind=window.__AZ_SOURCE_ECO341.kinds,cv=document.createElement('canvas');cv.width=900;cv.height=710;
  cv.id='az341-qa-contact';cv.style.cssText='position:fixed;z-index:100000;inset:0;image-rendering:pixelated;background:#17232b';
  const g=cv.getContext('2d');g.fillStyle='#17232b';g.fillRect(0,0,900,710);g.font='12px monospace';
  kind.forEach((k,i)=>{const col=i%6,row=Math.floor(i/6),x=col*150+22,y=row*176+12;
   g.fillStyle='#293b3d';g.fillRect(x-10,y-1,132,132);g.imageSmoothingEnabled=false;g.drawImage(window.__AZ_SOURCE_ECO341.bake(k,0),x,y,120,120);
   g.fillStyle='#efe0bd';g.fillText(k,x-6,y+145);
  });document.body.appendChild(cv);
 }''')
 try:page.locator('#az341-qa-contact').screenshot(path=str(BASE/'tools/VERIFY_V342_ECOLOGY_QA_CONTACT.png'))
 except Exception:pass
 report={'version':'30.42','passed':not errors and not result['damaged'] and result['art']['failed']==0 and result['art']['unique']==72 and
  all(not t['ok'] for t in result['boxTests'][:4]) and result['boxTests'][-1]['ok'] and not result['runtime']['bootErrors'],
  'data':result,'pageErrors':errors}
 (BASE/'tools/VERIFY_V342_ART_REGRESSION_REPORT.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 print(json.dumps({'passed':report['passed'],'visualCases':result['count'],'spriteKinds':result['art'],'damaged':result['damaged'][:12],
     'syntheticAntiCard':[(x['name'],x['kind'],x['ok']) for x in result['boxTests']], 'seconds':result['seconds'],
     'hurtStats':result['hitStats'],'pageErrors':errors[:8]},ensure_ascii=False,indent=2))
 browser.close()
 if not report['passed']:sys.exit(2)
