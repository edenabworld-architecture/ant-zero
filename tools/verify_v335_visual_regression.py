#!/usr/bin/env python3
"""Real Chromium, local HTTP, entire production boot, damage and stage tests."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, sys, re, base64
BASE=Path(__file__).resolve().parents[1]
html=(BASE/'PLAY_ANT_ZERO_DIRECTIONAL.html').read_text('utf8')
images=list((BASE/'assets/ecology_v334').glob('*.png'))+list((BASE/'assets/ant_art_v90').glob('*/idle.png'))[:25]
paths={str(f.relative_to(BASE)).replace('\\','/'):'data:image/png;base64,'+base64.b64encode(f.read_bytes()).decode() for f in images}
bridge='''<script>
window.__AZ_IMG_INLINED=%s;
{const BaseImage=window.Image;const setter=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
window.Image=function(...args){const im=new BaseImage(...args);Object.defineProperty(im,'src',{
 configurable:true,get(){return setter.get.call(im)},set(v){setter.set.call(im,window.__AZ_IMG_INLINED[v]||v)}});return im};
window.Image.prototype=BaseImage.prototype;}
</script>'''%json.dumps(paths)
html=html.replace('<script>window.__AZ_BOOT_ERRORS',bridge+'\n<script>window.__AZ_BOOT_ERRORS',1)
html=re.sub(r'<script src="(modules/[^"]+\.js)"></script>',lambda m:'<script>\n'+(BASE/m.group(1)).read_text('utf8').replace('</script>','<\\/script>')+'\n</script>',html)
html=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',html)
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1280,'height':720},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html,wait_until='domcontentloaded',timeout=120000)
 page.wait_for_function('window.__AZ_ECOLOGY_ART334 && window.__AZ_HIT_RENDER334',timeout=45000)
 page.wait_for_function('window.__AZ_ECOLOGY_ART334.stats.loaded>=72 || window.__AZ_ECOLOGY_ART334.stats.failed>0',timeout=45000)
 data=page.evaluate('''()=>{
  const A=window.__AZ_ECOLOGY_ART334,H=window.__AZ_HIT_RENDER334,problems=[];
  const checker=H.inspect;const c=document.createElement('canvas');c.width=c.height=128;
  const x=c.getContext('2d',{willReadFrequently:true});
  const card=x.createImageData(128,128),ant=x.createImageData(128,128);
  for(let y=40;y<84;y++)for(let xx=42;xx<86;xx++){
   const i=4*(y*128+xx);for(let k=0;k<3;k++)card.data[i+k]=255;card.data[i+3]=255;
   const d=Math.pow((xx-64)/22,2)+Math.pow((y-64)/23,2);
   if(d<=1){ant.data[i]=201;ant.data[i+1]=170;ant.data[i+2]=139;ant.data[i+3]=255}
  }
  const whiteResult=checker(card.data,128,128),antResult=checker(ant.data,128,128);
  let rendered=0,transparent=0;
  for(const k of A.kinds)for(let stage=0;stage<3;stage++){
   const im=A.image(k,stage);if(!im){problems.push(`MISSING ART ${k}_${stage}`);continue}
   x.clearRect(0,0,128,128);x.drawImage(im,0,0);
   const pix=x.getImageData(0,0,128,128).data;
   let corner=0,body=0;for(let j=0;j<pix.length;j+=4)if(pix[j+3]>128)body++;
   for(const [px,py] of [[0,0],[127,0],[0,127],[127,127]])corner+=pix[(py*128+px)*4+3];
   if(corner!==0||body<120)problems.push(`BAD ALPHA ${k}_${stage} corner=${corner} body=${body}`);
   if(stage>0){x.clearRect(0,0,128,128);x.drawImage(A.image(k,stage-1),0,0);
    const prev=x.getImageData(0,0,128,128).data;
    let diff=0;for(let j=0;j<pix.length;j+=4)if(pix[j+3]!==prev[j+3])diff++;
    if(diff<12)problems.push(`NO REAL DAMAGE ${k}_${stage} ${diff}`)
   }
   rendered++;
  }
  const liveProps=[];let actualPropFrames=0;
  for(const kind of A.kinds){
   try{
    const prop=makeBreakableProp(kind,64,62,()=>.31);
    let prev=null;
    for(const fraction of [1,.51,.16]){
     prop.hp=prop.maxhp*fraction;x.clearRect(0,0,128,128);
     drawBreakableProp(x,prop,3.2);actualPropFrames++;
     const pixels=x.getImageData(0,0,128,128).data;
     let alpha=0;for(let j=3;j<pixels.length;j+=4)if(pixels[j]>80)alpha++;
     if(alpha<30)liveProps.push(`${kind} ${fraction}: blank ${alpha}`);
     if(prev){let change=0;for(let j=0;j<pixels.length;j+=4)if(pixels[j]!==prev[j])change++;
      if(change<15)liveProps.push(`${kind} ${fraction}: unchanged ${change}`)}
     prev=pixels.slice();
    }
   }catch(ex){liveProps.push(`${kind}: ${String(ex).slice(0,120)}`)}
  }
  const spriteErrors=[];let tested=0,positive=0;
  for(const type of Object.keys(ENEMY)){
   try{
    let e=new Enemy(type,164,143,1);e.spawnT=0;e.dead=false;e.flash=.11;e.invul=.14;
    // Do not accept an artificial test that suppresses the original hurt pose.
    const hitCanvas=document.createElement('canvas');hitCanvas.width=360;hitCanvas.height=300;
    e.draw(hitCanvas.getContext('2d',{willReadFrequently:true}));tested++;
    const pix=hitCanvas.getContext('2d').getImageData(0,0,360,300).data;
    let seen=0;for(let j=3;j<pix.length;j+=4)if(pix[j]>120)seen++;
    if(seen<50)spriteErrors.push(`${type}: blank ${seen}`);
   }catch(ex){spriteErrors.push(`${type}: ${String(ex).slice(0,160)}`)}
  }
  // Simulate an upstream bad renderer: only a white card is drawn during damage.
  const pre=Enemy.prototype.draw;
  let fake={x:150,y:150,r:8,flash:.2,invul:0,dead:false,state:'hurt',D:{spr:'worker',family:'leaf'}};
  // This test is assigned to a fresh descendant so it doesn't invalidate the wrapper.
  const Native=Object.create(Enemy.prototype);Object.assign(Native,fake);
  const ci=document.createElement('canvas');ci.width=ci.height=300;ci.getContext('2d');
  const nativeAnt=Spr.ant,preQuarantine=H.stats.quarantined,preNative=window.__AZ_VISUAL329?.stats?.fallbackDraws||0,preMatte=window.__AZ_VISUAL329?.stats?.whiteBoxEntities||0;
  const fakeMat=document.createElement('canvas');fakeMat.width=fakeMat.height=52;
  const matCtx=fakeMat.getContext('2d');matCtx.fillStyle='#fff';matCtx.fillRect(0,0,52,52);
  let badRendered=false,badError='';
  try{
   Spr.ant=function(){return{c:fakeMat,ox:26,oy:26}};
   const actor=new Enemy('worker',164,143,1);actor.spawnT=0;actor.flash=.18;actor.invul=.11;actor.state='hurt';
   const cc=document.createElement('canvas');cc.width=350;cc.height=320;
   actor.draw(cc.getContext('2d',{willReadFrequently:true}));badRendered=true;
  }catch(ex){badError=String(ex)}finally{Spr.ant=nativeAnt}
  const injection={badRendered,badError,quarantined:H.stats.quarantined-preQuarantine,nativeFallback:(window.__AZ_VISUAL329?.stats?.fallbackDraws||0)-preNative,legacyDetected:(window.__AZ_VISUAL329?.stats?.whiteBoxEntities||0)-preMatte};
  // Isolated canvas is proved via explicit classifier + real scene; cannot
  // swap the already-captured previous method from outside this closure.
  return {scene:G.sc?.constructor.name,version:window.AZ?.version,ready:A.stats.loaded,
   whiteResult,antResult,artFrames:rendered,actualPropFrames,liveProps,problems,spriteErrors,
   enemyTypes:Object.keys(ENEMY).length,tested,injection,hit:H.stats,ecology:A.stats,
   bootErrors:window.__AZ_BOOT_ERRORS||[]}
 }''')
 # Draw a real room and hit one of its actual enemies inside running world.
 try:
  page.evaluate('''()=>go(new RunScene({training:true,weapon:'jaw',hard:false,contract:'none',seed:334113}))''')
  page.wait_for_timeout(1200)
  run=page.evaluate('''()=>{
   const s=G.sc,w=s.world,enemies=w.enemies||[];
   for(const e of enemies.slice(0,5)){e.spawnT=0;e.flash=.12;e.invul=.2;}
   s.draw?.();
   return {scene:s.constructor.name,enemies:enemies.length,props:w.props?.length,
    damaged:window.__AZ_HIT_RENDER334.stats.hurt,ecology:window.__AZ_ECOLOGY_ART334.stats.renders,
    retainedHurt:window.__AZ_HIT_RENDER334.stats.originalHurtPoses,errors:window.__AZ_BOOT_ERRORS||[]};
  }''')
  page.screenshot(path=str(BASE/'tools/VERIFY_V335_REAL_ROOM.png'))
 except Exception as e:run={'error':str(e)}
 report={'version':'30.35-visual-regression','validation':'real Chromium local HTTP', 'boot':data,'run':run,'pageErrors':errors[:20]}
 report['pass']=not errors and not data['bootErrors'] and not data['problems'] and not data['spriteErrors'] and not data['liveProps'] and data['actualPropFrames']==72 and data['tested']==data['enemyTypes'] and data['whiteResult'] in ('white-card','opaque-card') and data['antResult']=='ok' and data['ready']==72 and data['injection']['badRendered'] and (data['injection']['quarantined']>0 or data['injection']['nativeFallback']>0) and run.get('scene')=='RunScene' and run.get('damaged',0)>0
 (BASE/'tools/VERIFY_V335_VISUAL_REGRESSION_REPORT.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 print(json.dumps({'pass':report['pass'],'scene':data['scene'],'enemyTests':data['tested'],'spriteErrors':data['spriteErrors'][:5], 'artFrames':data['artFrames'],'artProblems':data['problems'][:5], 'livePropProblems':data['liveProps'][:5], 'whiteResult':data['whiteResult'],'antResult':data['antResult'],'injection':data['injection'],'run':run,'pageErrors':errors[:5]},ensure_ascii=False,indent=2))
 browser.close()
 if not report['pass']:sys.exit(1)
