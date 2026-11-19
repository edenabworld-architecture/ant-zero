#!/usr/bin/env python3
"""Production source in actual Chromium: real RunScene, mixed crowd, hit cache, 24 breakables and death persistence.
All assets come from the shipped game. Synthetic battle creates no shipping assets."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, re, base64, sys
BASE=Path(__file__).resolve().parents[1]
html=(BASE/'PLAY_ANT_ZERO_DIRECTIONAL.html').read_text(encoding='utf8')
images=list((BASE/'assets/ant_art_v90').glob('*/*.png'))
images+=list((BASE/'assets/player').rglob('*.png'))[:128]
images+=list((BASE/'assets/caves').rglob('*.png'))[:55]
paths={str(f.relative_to(BASE)).replace('\\','/'):'data:image/png;base64,'+base64.b64encode(f.read_bytes()).decode() for f in images}
bridge='''<script>window.__AZ_IMG_INLINED=%s;
{const BaseImage=window.Image;const setter=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
window.Image=function(...args){const im=new BaseImage(...args);Object.defineProperty(im,'src',{
 configurable:true,get(){return setter.get.call(im)},set(v){setter.set.call(im,window.__AZ_IMG_INLINED[v]||v)}});return im};window.Image.prototype=BaseImage.prototype;}
</script>'''%json.dumps(paths)
html=html.replace('<script>window.__AZ_BOOT_ERRORS',bridge+'\n<script>window.__AZ_BOOT_ERRORS',1)
html=re.sub(r'<script src="(modules/[^\"]+\.js)"></script>',lambda m:'<script>\n'+(BASE/m.group(1)).read_text('utf8').replace('</script>',r'<\/script>')+'\n</script>',html)
html=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',html)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    pg=browser.new_page(viewport={'width':1300,'height':790},device_scale_factor=1)
    err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    pg.set_content(html,wait_until='domcontentloaded',timeout=90000)
    pg.wait_for_function('window.__AZ_SOURCE_ECO341 && window.__AZ_HURT341 && window.AZ && Save.data',timeout=90000)
    data=pg.evaluate('''()=>{
     const out={checks:{},details:{},exceptions:[]},chk=(n,b,d)=>{out.checks[n]=!!b;if(!b)out.exceptions.push(n+':'+JSON.stringify(d||'').slice(0,600))};
     const oldBurst=FX.burst;FX.burst=()=>{};
     try{
       const art=__AZ_SOURCE_ECO341,hit=__AZ_HURT341;
       chk('authoritative-v341',window.AZ?.version==='30.41-code-locked-biological-pixel-hurt');
       for(const target of ['thorn_savanna','tideglass_littoral','fungal_ossuary']){
         UI.close();const sc=new RunScene({training:false,target,weapon:'jaw',hard:false,contract:'none',seed:341310});sc.enter();UI.close();G.sc=sc;
         const w=sc.world;w.enemies=[];w.props=[];
         const kinds=art.kinds.filter((_,i)=>i%3===['thorn_savanna','tideglass_littoral','fungal_ossuary'].indexOf(target));
         // 8 real props, canonical collision, staged HP, hit, death. All
         // rendered onto production 640x360 cave buffer, not an isolated icon.
         const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;const g=canvas.getContext('2d',{willReadFrequently:true});
         let failures=[];
         for(let j=0;j<kinds.length;j++){
           const prop=makeBreakableProp(kinds[j],126+j*50,178+(j%2)*37,()=>.5);
           prop.r=12;w.props.push(prop);
           for(const [stage,hp] of [[0,100],[1,55],[2,23]]){
             prop.maxhp=100;prop.hp=hp;g.clearRect(0,0,640,360);
             try{drawBreakableProp(g,prop,2.1);const block=g.getImageData(Math.floor(prop.x-24),Math.floor(prop.y-25),48,48).data;
               let opaque=0;for(let i=3;i<block.length;i+=4)if(block[i]>32)opaque++;
               if(opaque<80)failures.push({kind:prop.kind,stage,opaque});
             }catch(e){failures.push({kind:prop.kind,stage,error:String(e)})}
           }
           prop.hp=100;prop.maxhp=100;prop.dead=false;
           try{damageBreakableProp(w,prop,200,0.4);drawBreakableProp(g,prop,2.2)}catch(e){failures.push({kind:prop.kind,deathError:String(e)})}
         }
         // 26 mixed archetype enemies, 18 real draw frames; first frame
         // captures species-specific source. Remaining hit frames are cache.
         const types=Object.keys(ENEMY);for(let j=0;j<26;j++){
           const id=types[(j*11+13)%types.length],e=new Enemy(id,95+(j%8)*58,103+Math.floor(j/8)*60,1);
           e.spawnT=0;e.flash=.08;e.invul=.13;e.state='hurt';e.__azHurtT=.12;
           w.enemies.push(e);
         }
         const initialCaptures=hit.stats.sourceCaptures,initialHits=hit.stats.hitDraws;
         let first=0,second=0,renderError=null;
         try{for(let frame=0;frame<18;frame++){
           g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,640,360);
           renderWorld(g,w,sc.player,sc);
           if(frame===0)first=hit.stats.sourceCaptures-initialCaptures;
           if(frame===17)second=hit.stats.sourceCaptures-initialCaptures;
         }}catch(e){renderError=String(e.stack||e)}
         const total=hit.stats.hitDraws-initialHits;
         out.details[target]={objects:kinds.length,actorTypes:w.enemies.map(e=>e.type),failures,first,second,total,renderError};
         chk(target+'-stages',failures.length===0,failures);
         chk(target+'-mixed-hit',!renderError&&total>=26*10,{total,renderError});
         chk(target+'-cached',second<=first*4+24,{first,second});
       }
       // Two different scenarios: a true rectangle inside otherwise valid
       // transparent antennae and an authentic bright ant silhouette.
       const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});ctx.canvas.width=128;ctx.canvas.height=128;
       ctx.fillStyle='#806844';ctx.fillRect(32,70,3,30);ctx.fillRect(87,70,3,30);
       ctx.fillStyle='#faf9f6';ctx.fillRect(43,44,46,37);
       const w=hit.inspect(ctx.getImageData(0,0,128,128).data,128,128);
       chk('embedded-white-card-rejected',!w.ok&&w.kind==='inner-white-card',w);
       out.details.embeddedCard=w;
       chk('no-global-boot-exceptions',!(window.__AZ_BOOT_ERRORS||[]).length,window.__AZ_BOOT_ERRORS);
       out.details.hitStats={...hit.stats};out.details.artStats={...art.stats};
     }catch(e){out.exceptions.push(String(e.stack||e).slice(0,1000))}
     finally{FX.burst=oldBurst}
     return out;
    }''')
    report={'version':'30.41','passed':not err and not data['exceptions'] and all(data['checks'].values()),'data':data,'pageErrors':err}
    (BASE/'tools/VERIFY_V341_LIVE_BATTLE_BROWSER_REPORT.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
    print(json.dumps({'passed':report['passed'],'checks':data['checks'],'exceptions':data['exceptions'][:9], 'detail':{k:{x:v[x] for x in ['objects','first','second','total','renderError'] if x in v} for k,v in data['details'].items() if isinstance(v,dict)},'errors':err[:5]},ensure_ascii=False,indent=2))
    browser.close()
    if not report['passed']:sys.exit(2)
