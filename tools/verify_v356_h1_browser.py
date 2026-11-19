#!/usr/bin/env python3
"""30.51 game-native Chromium gate. Uses inline scripts because CI blocks localhost navigation.
The fake origin storage exactly models the Storage API's methods; it does NOT
establish Windows/local-origin persistence and the report marks that limitation.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re,sys,statistics
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'PLAY_ANT_ZERO_DIRECTIONAL.html').read_text('utf8')
html=re.sub(r'<script src="(modules/[^\"]+\.js)"></script>',lambda m:'<script>\n'+(ROOT/m.group(1)).read_text('utf8').replace('</script>',r'<\/script>')+'\n</script>',html)
html=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',html)
report={'version':'30.56','passed':False,'checks':{},'failures':[],'pageErrors':[],'measurements':{},'limitations':['CI blocks all localhost navigation, so browser validation uses full game scripts inlined and a Storage API shim; Windows file server and persistence across real page reload require manual test']}
def step(page,label,js):
    try:
        result=page.evaluate(js)
        if not isinstance(result,dict) or not isinstance(result.get('passed'),bool):
            raise RuntimeError('expected {passed:boolean} but got '+str(result)[:150])
        report['checks'][label]=result
        if not result['passed']: report['failures'].append(label+': '+str(result)[:750])
        print(('PASS' if result['passed'] else 'FAIL'),label,str(result)[:275],flush=True)
    except Exception as e:
        report['checks'][label]={'passed':False,'exception':str(e)[:600]}
        report['failures'].append(label+': '+str(e)[:600]);print('ERROR',label,str(e)[:300],flush=True)
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 page=browser.new_page(viewport={'width':1280,'height':720},device_scale_factor=1)
 page.on('pageerror',lambda err:report['pageErrors'].append(str(err)))
 page.evaluate('''()=>{const map=new Map();window.__testStore=map;Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>{map.set(k,String(v))},removeItem:k=>map.delete(k),clear:()=>map.clear(),key:i=>[...map.keys()][i]||null,get length(){return map.size}}});return true}''')
 page.set_content(html,wait_until='domcontentloaded',timeout=90000)
 page.wait_for_function('window.__AZ_HIVE_351&&window.AZ&&Save.data',timeout=90000)
 step(page,'boot',r'''()=>{let h=new HubScene();h.enter();G.sc=h;UI.close();
  return {passed:AZ.version.startsWith('30.56')&&window.__AZ_HIVE_351.audit(h).passed&&
    !window.__AZ_BOOT_ERRORS?.length,version:AZ.version,world:window.__AZ_HIVE_351.audit(h).world,
    initial:[h.player.x,h.player.y],originalArtwork:window.__AZ_HIVE_351.audit(h).sourceArtOnly};}''')
 step(page,'locked_tunnels_and_movement',r'''()=>{let h=G.sc,base=window.__AZ_HIVE_3X3_350;
  window.__AZ_HUB_NEST260.setShowAll(false);Save.data.queenNest261={version:1,digs:[],traits:{},offered:0,produced:0,records:[]};
  let initial=base.audit(h).openRooms;
  Input.keys={KeyD:true};for(let i=0;i<200;i++)h.update(1/60);Input.keys={};Input.pressed={};
  let final=h.player.x,closed=!base.inside(1510,540,7),valid=base.inside(h.player.x,h.player.y,h.player.r||5),valid2=base.inside(h.player.x,h.player.y,0),valid5=base.inside(h.player.x,h.player.y,5),px=h.player.x,py=h.player.y;
  return {passed:initial===5&&final<=1214&&final>1000&&closed&&valid,roomCount:initial,blockedAtX:final,py,valid2,valid5,closed,valid};}''')
 step(page,'four_facility_round_trip',r'''()=>{const n=window.__AZ_HUB_NEST260; n.setShowAll(true);let h=new HubScene();h.enter();G.sc=h;UI.close();n.setShowAll(true);h.update(1/60);
  let initial={rooms:window.__AZ_HIVE_3X3_350.audit(h).openRooms,showAll:n.showAll,npcs:h.npcs.map(n=>n.id),topology:h._hive350.key};let checks=[];for(const name of ['expedition','research','brood','archive']){
   const npc=h.npcs.find(x=>x.id==='facility_'+name);
   if(!npc){checks.push({name,passed:false,problem:'missing npc'});continue;}
   h.player.x=npc.x;h.player.y=npc.y;h.player.__h350x=npc.x;h.player.__h350y=npc.y;
   h.update(1/60);Input.pressed.KeyE=true;h.update(1/60);Input.pressed={};let title=UI.modal?.title||'',backName=UI.modal?.__azHubMenu346;
   UI.modal?.esc?.();let returnedTitle=UI.modal?.title||'';
   checks.push({name,passed:!!backName&&title.includes(npc.label.replace('[E] ',''))&&returnedTitle.includes('본진 4대 시설'),title,returnedTitle});UI.close();}
  const f=window.__AZ_HIVE_FOUR346;f.openFacility('research');UI.modal?.onPick?.(0);const child=UI.modal?.title;
  Input.pressed.KeyB=true;UI.update(1/60);Input.pressed.KeyB=false;
  const returned=UI.modal?.title||'';UI.close();
  return{passed:checks.every(c=>c.passed)&&!!child&&returned.includes('형질 연구실'),initial,checks,child,returned};}''')
 step(page,'route_replan_and_lock_guard',r'''()=>{let h=G.sc,api=window.__AZ_HIVE_351;
  window.__AZ_HUB_NEST260.setShowAll(true); h.player.x=960;h.player.y=572;h.player.__h350x=960;h.player.__h350y=572;
  h.update(.016);Input.pressed.KeyF=true;h.update(.016);Input.pressed={};
  let first=h._hive350.route?.id,valid=!!h._hive350.route?.points?.every(p=>window.__AZ_HIVE_3X3_350.inside(p.x,p.y));
  let routeTarget=window.__AZ_HIVE_3X3_350.rooms.find(r=>r.id==='research');
  h._hive350.route={id:'research',target:routeTarget,points:[{x:960,y:572}]};h.update(.016);
  let before=!!h._hive350.route,points=h._hive350.route?.points?.length;
  window.__AZ_HUB_NEST260.setShowAll(false);Save.data.queenNest261.digs=[];h.update(.016);
  let invalidated=!h._hive350.route;
  return{passed:first==='expedition'&&valid&&before&&points>2&&invalidated,first,valid,before,points,invalidated,stats:api.stats};}''')
 step(page,'immediate_save_checkpoint',r'''()=>{let h=new HubScene();window.__AZ_HUB_NEST260.setShowAll(true);h.enter();G.sc=h;UI.close();
  h.player.x=960+48;h.player.y=540;h.update(1/60);const current=Save.data.hive350;
  const saved=Save.save(),snap=Save.unpack(localStorage.getItem(Save.primary));
  const ok=saved&&snap?.data?.hive350?.x===current.x&&snap?.data?.hive350?.y===current.y;
  return{passed:ok,saved,position:[current.x,current.y],disk:[snap?.data?.hive350?.x,snap?.data?.hive350?.y],schema:Save.primary};}''')
 step(page,'legacy_save_generations',r'''()=>{const source=Save.def(),samples=[],S=Save,api=window.__AZ_HIVE_351;
  window.__AZ_HUB_NEST260.setShowAll(false);const originalCurrency=7231;
  // v1.7 raw; old localStorage key and bytes remain readable.
  localStorage.clear();source.resin=originalCurrency;localStorage.setItem(S.key,JSON.stringify(source));const oldRaw=localStorage.getItem(S.key);
  S.load();let h=new HubScene();h.enter();G.sc=h;let ok=Save.data.resin===originalCurrency&&
    h.player.x===960&&localStorage.getItem(S.key)===oldRaw;samples.push(['legacy-v1',ok,Save.data.resin,h.player.x]);
  // v30.48-style v2 profile without new keys: safe zero-center migration.
  localStorage.clear();const v2={...Save.def(),resin:8118};localStorage.setItem(S.primary,S.pack(v2));
  S.load();h=new HubScene();h.enter();G.sc=h;ok=Save.data.resin===8118&&h.player.x===960&&Save.data.hive350?.v===1;
  samples.push(['legacy-v2',ok,Save.data.resin,h.player.x]);
  // Native v30.50 v1 position and map must round trip unchanged.
  localStorage.clear();const v350={...Save.def(),resin:9919,hive350:{v:1,x:1040,y:600,discovered:['queen','depot']}};
  localStorage.setItem(S.primary,S.pack(v350));S.load();h=new HubScene();h.enter();G.sc=h;
  ok=Save.data.resin===9919&&h.player.x===1040&&h.player.y===600&&h._hive350.discovered.has('depot');
  samples.push(['v30.50-native',ok,Save.data.resin,[h.player.x,h.player.y]]);
  // Cold save in now-locked research rehomes while retaining discovery.
  localStorage.clear();const locked={...Save.def(),resin:9920,queenNest261:{digs:[]},hive350:{v:1,x:1600,y:540,discovered:['queen','research']}};
  localStorage.setItem(S.primary,S.pack(locked));S.load();h=new HubScene();h.enter();G.sc=h;
  ok=Save.data.resin===9920&&h.player.x===960&&h._hive350.discovered.has('research');
  samples.push(['locked-room-recovery',ok,Save.data.resin,[h.player.x,h.player.y]]);
  // Corrupt optional discovered list must not crash or erase currency.
  localStorage.clear();const bad={...Save.def(),resin:9921,hive350:{v:1,x:960,y:576,discovered:{broken:true}}};
  localStorage.setItem(S.primary,S.pack(bad));S.load();h=new HubScene();h.enter();G.sc=h;
  ok=Save.data.resin===9921&&Array.isArray(Save.data.hive350.discovered)&&api.audit(h).passed;
  samples.push(['malformed-optional-map',ok,Save.data.resin,h.player.x]);
  return{passed:samples.every(x=>x[1]),samples};}''')
 step(page,'save_generations_backup_recovery',r'''()=>{const S=Save;localStorage.clear();
  const a={...S.def(),resin:3337,hive350:{v:1,x:960,y:576,discovered:['queen']}};
  const b={...S.def(),resin:3666,hive350:{v:1,x:960,y:574,discovered:['queen','exit']}};
  localStorage.setItem(S.primary,S.pack(a));S.load();S.data={...S.data,...b};const first=S.save();
  const backup=S.unpack(localStorage.getItem(S.backup));
  const primary=S.unpack(localStorage.getItem(S.primary));
  localStorage.setItem(S.primary,'bad-checksum-corrupt-payload');S.load();
  const recovered=S.data.resin===3337&&S.recoveredFrom==='자동 백업';
  const h=new HubScene();h.enter();G.sc=h;
  return{passed:first&&backup?.data?.resin===3337&&primary?.data?.resin===3666&&recovered&&h.player.x===960,
    first,backupCurrency:backup?.data?.resin,primaryCurrency:primary?.data?.resin,recovered,resin:S.data.resin,origin:S.recoveredFrom};}''')
 step(page,'one_hour_simulated_and_render_budget',r'''()=>{const h=G.sc;UI.close();Input.keys={};Input.pressed={};
  const t0=performance.now();for(let i=0;i<3600;i++)h.update(1);const t1=performance.now();
  const cv=document.createElement('canvas');cv.width=640;cv.height=360;const cx=cv.getContext('2d');
  const samples=[];for(let i=0;i<80;i++){const k=performance.now();h.render(cx);samples.push(performance.now()-k);}
  const pixels=cx.getImageData(0,0,640,360).data;let opaque=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]===255)opaque++;
  cv.id='v356-preview';cv.style.cssText='position:absolute;left:0;top:0;width:1280px;height:720px;image-rendering:pixelated;z-index:999999';
  document.body.appendChild(cv);
  const elapsed=t1-t0,avg=samples.reduce((a,b)=>a+b,0)/samples.length;
  return{passed:window.__AZ_HIVE_351.audit(h).passed&&opaque>=200000&&samples.every(Number.isFinite)&&elapsed<25000,
    simulatedSeconds:3600,simulationWallMs:Math.round(elapsed),avgRenderMs:+avg.toFixed(2),worstRenderMs:+Math.max(...samples).toFixed(2),opaquePixels:opaque,
    point:[Math.round(h.player.x),Math.round(h.player.y)],cachedBackgrounds:window.__AZ_HIVE_3X3_350.stats.backgroundBuilds};}''')

 step(page,'claude_h1_native_slice',r'''()=>{const h=G.sc,api=window.__AZ_CLAUDE_H1_356;if(!h?._hive350||!api)return{passed:false,error:'missing slice'};
  h.player.x=960;h.player.y=576;h._hive350.camX=640;h._hive350.camY=360;h.render(document.createElement('canvas').getContext('2d'));
  const result=api.audit(h);return{...result,passed:result.passed&&result.cacheBuilds<=4&&result.newPng===0&&result.changedRooms.length===2};}''' )
 step(page,'topology_lock_invalidation_and_cached_geometry',r'''()=>{const b=window.__AZ_HIVE_3X3_350,n=window.__AZ_HUB_NEST260,s=b.stats;
  n.setShowAll(false);Save.data.queenNest261={version:1,digs:[],traits:{},offered:0,produced:0,records:[]};
  const start=b.getTopology(),first=s.topologyRebuilds,hits=s.topologyCacheHits;
  for(let i=0;i<5000;i++)b.inside((i*37)%1920,(i*17)%1080,5);
  const stable=start===b.getTopology()&&s.topologyRebuilds===first&&s.topologyCacheHits>=hits+5000;
  n.setShowAll(true);const full=b.getTopology(),nine=full.rooms.length===9;
  n.setShowAll(false);const again=b.getTopology(),five=again.rooms.length===5;
  Save.data.queenNest261.digs.push('research');const granted=b.getTopology(),six=granted.rooms.length===6&&b.inside(1600,540,5);
  Save.data.queenNest261.digs=[];const revoked=b.getTopology(),locked=!b.inside(1600,540,5)&&revoked.rooms.length===5;
  let all=true;for(const mask of [false,true]){n.setShowAll(mask);const g=b.getTopology();for(const [a,c] of g.links)
   for(let j=0;j<=20;j++){const t=j/20;if(!b.inside(a.x+(c.x-a.x)*t,a.y+(c.y-a.y)*t,0))all=false;}}
  return {passed:stable&&nine&&five&&six&&locked&&all,stable,nine,five,six,locked,continuousLinks:all,
   rebuilds:s.topologyRebuilds,cacheHits:s.topologyCacheHits,queries:s.collisionQueries};}''')
 step(page,'camera_culling_and_pre_actor_lighting',r'''()=>{const b=window.__AZ_HIVE_3X3_350,art=window.__AZ_CLAUDE_H1_356,
  h=new HubScene(),original=Player.prototype.draw;
  window.__AZ_HUB_NEST260.setShowAll(true);h.enter();G.sc=h;UI.close();
  const cv=document.createElement('canvas');cv.width=640;cv.height=360;const c=cv.getContext('2d');
  const beforeActor=b.stats.culledActors,beforeWorker=b.stats.culledWorkers,beforeGlow=b.stats.culledGlow;
  let observedPreActor=false,playerDrawn=0;
  Player.prototype.draw=function(){playerDrawn++;if(art.stats.lightPreActorPasses>0)observedPreActor=true;return original.apply(this,arguments)};
  try{h._hive350.camX=640;h._hive350.camY=360;h.render(c);
    h._hive350.camX=0;h._hive350.camY=0;h.render(c);
    h._hive350.camX=1280;h._hive350.camY=720;h.render(c);
  }finally{Player.prototype.draw=original}
  return {passed:observedPreActor&&playerDrawn===3&&b.stats.culledActors>beforeActor&&b.stats.culledWorkers>beforeWorker&&b.stats.culledGlow>beforeGlow,
    observedPreActor,playerDrawn,culledActors:b.stats.culledActors-beforeActor,
    culledWorkers:b.stats.culledWorkers-beforeWorker,culledGlow:b.stats.culledGlow-beforeGlow,
    lightPasses:art.stats.lightPreActorPasses};}''')
 step(page,'biological_exit_arch_not_portal',r'''()=>{const n=window.__AZ_HUB_NEST260,h=new HubScene();n.setShowAll(true);h.enter();G.sc=h;UI.close();
  h._hive350.camX=640;h._hive350.camY=0;
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;const c=canvas.getContext('2d');h.render(c);
  const center=[...c.getImageData(320,160,1,1).data],low=[...c.getImageData(320,185,1,1).data];
  const appearance=center.slice(0,3).every(x=>x<60)&&low.slice(0,3).every(x=>x<60);
  return {passed:appearance&&!!h._hive350._nativeH1Lighting&&window.__AZ_CLAUDE_H1_356.audit(h).sourceArtOnly,
   darkTunnelCenter:center,darkTunnelThroat:low,nativeLights:h._hive350._nativeH1Lighting};}''')
 step(page,'multi_camera_warm_frame_budget',r'''()=>{const h=G.sc,cv=document.createElement('canvas');cv.width=640;cv.height=360;const g=cv.getContext('2d');
  let samples=[],perCamera=[];
  for(const [x,y] of [[640,360],[640,0],[0,360],[1280,360],[640,720],[1280,720]]){
   h._hive350.camX=x;h._hive350.camY=y;h.render(g);
   let a=[];for(let i=0;i<65;i++){const t=performance.now();h.render(g);const d=performance.now()-t;samples.push(d);a.push(d)}
   perCamera.push({x,y,mean:+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(3)});
  }
  samples.sort((a,b)=>a-b);const p95=samples[Math.floor(.95*(samples.length-1))],mean=samples.reduce((a,b)=>a+b,0)/samples.length;
  return{passed:window.__AZ_CLAUDE_H1_356.audit(h).passed&&p95<25&&mean<15&&samples.every(Number.isFinite),
    frames:samples.length,avgMs:+mean.toFixed(3),p95Ms:+p95.toFixed(3),worstMs:+samples.at(-1).toFixed(3),perCamera,
    collisions:window.__AZ_HIVE_3X3_350.stats.collisionQueries,topologyRebuilds:window.__AZ_HIVE_3X3_350.stats.topologyRebuilds};}''')
 try:
  page.locator('#v356-preview').screenshot(path=str(ROOT/'tools/VERIFY_V356_BROWSER_HIVE.png'),timeout=15000)
  report['measurements']['preview']='tools/VERIFY_V356_BROWSER_HIVE.png'
 except Exception as e: report['failures'].append('snapshot: '+str(e)[:300])
 report['passed']=not report['failures'] and not report['pageErrors']
 report['measurements']['browserErrors']=len(report['pageErrors'])
 browser.close()
(ROOT/'tools/VERIFY_V356_H1_BROWSER.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print('v356 browser result',sum(c.get('passed',False) for c in report['checks'].values()),'/',len(report['checks']),'errors',len(report['pageErrors']),'failures',len(report['failures']),flush=True)
for x in report['failures']:print('FAIL',x,flush=True)
for x in report['pageErrors']:print('JS_ERROR',x,flush=True)
sys.exit(0 if report['passed'] else 1)
