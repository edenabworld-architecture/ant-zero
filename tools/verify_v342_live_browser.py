#!/usr/bin/env python3
"""Real production ANT//ZERO v30.42 browser + save-route integration test.
A full Windows manual expedition is not claimed by this test.
"""
import json, re, base64, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
# Inline the exact shipping source modules; only asset URL loading is redirected
# to the bytes of existing transparent PNG sources, never replaced by sketches.
html=(ROOT/'PLAY_ANT_ZERO_DIRECTIONAL.html').read_text(encoding='utf8')
images=list((ROOT/'assets/ant_art_v90').rglob('*.png'))
images+=list((ROOT/'assets/player').rglob('*.png'))[:128]
images+=list((ROOT/'assets/caves').rglob('*.png'))
paths={str(f.relative_to(ROOT)).replace('\\','/'):'data:image/png;base64,'+base64.b64encode(f.read_bytes()).decode() for f in images}
bridge='''<script>window.__AZ_IMG_INLINED=%s;
{const BaseImage=window.Image;const setter=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
window.Image=function(...args){const im=new BaseImage(...args);Object.defineProperty(im,'src',{configurable:true,get(){return setter.get.call(im)},set(v){setter.set.call(im,window.__AZ_IMG_INLINED[v]||v)}});return im};window.Image.prototype=BaseImage.prototype;}
</script>'''%json.dumps(paths)
html=html.replace('<script>window.__AZ_BOOT_ERRORS',bridge+'\n<script>window.__AZ_BOOT_ERRORS',1)
html=re.sub(r'<script src="(modules/[^"]+\.js)"></script>',lambda m:'<script>\n'+(ROOT/m.group(1)).read_text('utf8').replace('</script>',r'<\/script>')+'\n</script>',html)
html=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',html)
report={'version':'30.42','passed':False,'checks':{},'details':{},'pageErrors':[]}
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  page=browser.new_page(viewport={'width':1280,'height':720})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  # about:blank has an opaque origin in this locked-down browser, so emulate
  # storage operations for verification only. This does not alter shipped JS.
  page.evaluate('''()=>{const db=new Map();Object.defineProperty(window,'localStorage',{configurable:true,
   value:{getItem:k=>db.has(String(k))?db.get(String(k)):null,
   setItem:(k,v)=>{db.set(String(k),String(v))},removeItem:k=>db.delete(String(k)),clear:()=>db.clear(),key:i=>[...db.keys()][i]||null,get length(){return db.size}}})}''')
  page.set_content(html,wait_until='domcontentloaded',timeout=90000)
  page.wait_for_function('window.__AZ_ROUTE342 && window.__AZ_CAVE330 && window.AZ && window.__AZ_SOURCE_ECO341 && typeof Save!=="undefined" && Save.data',timeout=90000)
  page.wait_for_function('__AZ_CAVE330.stats.loads===5',timeout=20000)
  data=page.evaluate('''()=>{
   const out={checks:{},details:{},errors:[]},ck=(name,payload,extra)=>{out.checks[name]=!!payload;if(!payload)out.errors.push(name+':'+JSON.stringify(extra||'').slice(0,300))};
   const route=window.__AZ_ROUTE342,grid=window.__AZ_GRID326,oldScene=G.sc;
   ck('version',window.AZ.version.includes('30.42'),window.AZ.version);
   ck('native-art-loaded',__AZ_CAVE330.stats.loads===5,__AZ_CAVE330.stats);
   let runs=[];
   for(const [i,target] of ['thorn_savanna','fungal_ossuary','tideglass_littoral'].entries()){
    UI.close();const sc=new RunScene({training:false,target,weapon:'jaw',hard:false,contract:'none',seed:342022+i});sc.enter();UI.close();G.sc=sc;
    sc.secretClues=4;sc.world.enemies=[];sc.spawnT=1e9;sc.reinT=1e9;sc.cleared=true;sc.clearT=5;sc.vacuum=false;
    const start=sc.node.id,neighbors=grid.doors(sc),first=neighbors[0],diagnosis=route.diagnose(sc);
    const gateKind=__AZ_CAVE330.choose(sc,sc.map.byId[first.id]);
    ck('room-gates-'+i,diagnosis.ok&&neighbors.length>0,diagnosis);
    ck('gate-kind-'+i,__AZ_CAVE330.TYPES.includes(gateKind),gateKind);
    ck('save-passages-'+i,sc.snapshot('live')&&Object.keys(Save.data.run?.azPassages342||{}).length>0,{stage:Save.data.run?.stage,game:Save.data.run?.azPassages342,training:sc.training,done:sc.done,won:sc.won,modal:UI.modal?.type});
    const checkpoint=structuredClone(Save.data.run||{});
    // Actual game update key checks, including no accidental movement travel.
    sc.player.x=first.x;sc.player.y=first.y;
    sc.__azTransitCd=0;
    Input.pressed={ArrowRight:true};UI.close();sc.update(.016);
    ck('no-auto-travel-'+i,String(sc.node.id)===String(start),sc.node.id);
    // Simulated failed checkpoint: refuse travel rather than losing the
    // previous safely committed room. No shipping save code is mocked.
    const originalSnapshot=sc.snapshot,blockedBefore=grid.stat.blockedCheckpoints||0;
    sc.snapshot=()=>false;Input.pressed={KeyE:true};UI.close();sc.__azTransitCd=0;sc.update(.016);Input.pressed={};
    ck('failed-save-blocks-travel-'+i,String(sc.node.id)===String(start)&&(grid.stat.blockedCheckpoints||0)>blockedBefore,sc.node.id);
    sc.snapshot=originalSnapshot;
    Input.pressed={KeyE:true};UI.close();sc.__azTransitCd=0;sc.update(.016);Input.pressed={};
    ck('real-e-travel-'+i,String(sc.node.id)===String(first.id),sc.node.id);
    ck('safe-reverse-spawn-'+i,route.safe(sc.world,sc.player.x,sc.player.y,9,true,true),{x:sc.player.x,y:sc.player.y});
    const dest=sc.node.id;
    sc.world.enemies=[];sc.spawnT=1e9;sc.reinT=1e9;sc.cleared=true;sc.clearT=5;sc.vacuum=false;
    const back=grid.doors(sc).find(d=>String(d.id)===String(start));
    ck('reverse-mouth-'+i,!!back,grid.doors(sc));
    if(back){sc.player.x=back.x;sc.player.y=back.y;Input.pressed={KeyE:true};UI.close();sc.__azTransitCd=0;sc.update(.016);Input.pressed={};
     ck('physical-backtrack-'+i,String(sc.node.id)===String(start)&&sc.cleared,{id:sc.node.id,cleared:sc.cleared});
     ck('return-anchor-'+i,route.safe(sc.world,sc.player.x,sc.player.y,9,true,true),{x:sc.player.x,y:sc.player.y});
    }
    const resumed=new RunScene({training:false,target,weapon:'jaw',hard:false,contract:'none',seed:342022+i});
    try{UI.close();resumed.enterResume(checkpoint);UI.close();
     ck('save-resume-'+i,String(resumed.node?.id)===String(start)&&!!resumed.__azPassages342?.[start],{node:resumed.node?.id,stored:Object.keys(resumed.__azPassages342||{})});
     ck('restored-mouth-'+i,grid.doors(resumed).length===neighbors.length,grid.doors(resumed));
    }catch(e){ck('save-resume-'+i,false,String(e.stack||e))}
    runs.push({target,start,entered:dest,gateKind,route:diagnosis,returned:sc.node.id,storedRooms:Object.keys(checkpoint.azPassages342||{}).length});
   }
   G.sc=oldScene;UI.close();Input.pressed={};
   out.details={runs,routeStats:{...route.stats},drawStats:{...__AZ_CAVE330.stats},bootErrors:(window.__AZ_BOOT_ERRORS||[]).slice(0,5)};
   ck('boot-errors-zero',(window.__AZ_BOOT_ERRORS||[]).length===0,window.__AZ_BOOT_ERRORS);
   return out;
  }''')
  report['checks']=data.get('checks',{});report['details']=data.get('details',{});report['pageErrors']=errors;report['errors']=data.get('errors',[])
  report['passed']=all(report['checks'].values()) and not errors and not data.get('errors')
  (ROOT/'tools/VERIFY_V342_LIVE_BROWSER_REPORT.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
  print(json.dumps({'passed':report['passed'],'checks':report['checks'],'errors':report['errors'][:12], 'pageErrors':errors[:7], 'routeStats':report['details'].get('routeStats',{})},ensure_ascii=False,indent=2))
  browser.close()
finally:pass
sys.exit(0 if report['passed'] else 2)
