#!/usr/bin/env node
'use strict';
// Live-server visual check in an isolated browser profile; never touches player saves.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process');
const chrome=[process.env.CHROME_BIN,path.join(process.env.PROGRAMFILES||'C:\\Program Files','Google','Chrome','Application','chrome.exe'),path.join(process.env.PROGRAMFILES||'C:\\Program Files','Microsoft','Edge','Application','msedge.exe')].find(p=>p&&fs.existsSync(p));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'antzero-hive-'));
let child,ws,seq=0;const pending=new Map(),exceptions=[];
function call(method,params={}){return new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))})}
async function evaluate(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value}
async function capture(name){await wait(450);const r=await call('Page.captureScreenshot',{format:'png'});const file=path.resolve(__dirname,'..',name);fs.writeFileSync(file,Buffer.from(r.data,'base64'));return file}
async function captureWorld(name,delay=350){await wait(delay);const data=await evaluate('worldCanvas.toDataURL("image/png")');const file=path.resolve(__dirname,'..',name);fs.writeFileSync(file,Buffer.from(data.split(',')[1],'base64'));return file}
async function captureHiveChunk(col,row,name){const data=await evaluate(`window.__AZ_HIVE_NATIVE_PARITY361.getChunk(${col},${row}).toDataURL("image/png")`);const file=path.resolve(__dirname,'..',name);fs.writeFileSync(file,Buffer.from(data.split(',')[1],'base64'));return file}
async function main(){if(!chrome)throw Error('Chrome/Edge unavailable');child=spawn(chrome,['--headless=new','--disable-gpu','--disable-background-networking','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','--no-default-browser-check','about:blank'],{stdio:'ignore',windowsHide:true});
 let port=0;for(let i=0;i<120;i++){try{port=Number(fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0]);if(port)break}catch{}await wait(100)}if(!port)throw Error('Chrome debugger did not start');
 const page=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(p=>p.type==='page');ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')exceptions.push(m.params?.exceptionDetails?.exception?.description||m.params?.exceptionDetails?.text||'unknown');if(m.id&&pending.has(m.id)){const q=pending.get(m.id);pending.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
 await call('Runtime.enable');await call('Page.enable');await call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await call('Page.navigate',{url:'http://127.0.0.1:8765/PLAY_ANT_ZERO_DIRECTIONAL.html?release=30.61'});
 let ready=false;for(let i=0;i<160;i++){ready=await evaluate('typeof Save!=="undefined"&&!!Save.data&&typeof HubScene==="function"&&!!window.__AZ_HIVE_3X3_350');if(ready)break;await wait(100)}if(!ready)throw Error('Live game did not boot');
 const boot=await evaluate('({title:document.title,version:window.AZ?.version,scene:G.sc?.constructor?.name,exception:document.documentElement.dataset.azFatal||null})');
 const hierarchyAudit=await evaluate(`(()=>{const h=window.__AZ_HIERARCHY180,l=window.__AZ_RANK_LOOT110,roster=window.__AZ_ECOLOGY282?.ROSTER||{};return{ranks:h?.ORDER.length,originalRegistered:h?.stats.registered,targetCount:Object.keys(roster).length,targetMissing:Object.values(roster).flatMap(c=>['worker','soldier','commander','elite','midboss','queen','centurion','captain'].filter(k=>!ENEMY[c.family+'_'+k]||!SPEC[c.family+'_'+k]).map(k=>c.id+':'+k)),lootTiers:Object.keys(l?.TABLE||{}).length}})()`);
 if(hierarchyAudit.ranks!==17||hierarchyAudit.originalRegistered!==25||hierarchyAudit.targetCount!==23||hierarchyAudit.targetMissing.length||hierarchyAudit.lootTiers<12)throw Error('Hierarchy rank registry incomplete: '+JSON.stringify(hierarchyAudit));
 let targetArt;for(let i=0;i<40;i++){targetArt=await evaluate('window.__AZ_TARGET_ART201?.verify()');if(targetArt?.loaded===64||targetArt?.metrics.failed)break;await wait(100)}
 if(!targetArt?.enabled||targetArt.uniqueActors!==16||targetArt.expected!==64||targetArt.loaded!==64||targetArt.metrics.failed)throw Error('Target actor art path incomplete: '+JSON.stringify(targetArt));
 const directions=await evaluate('window.__AZ_TARGET_ART201.directionAudit()');
 if(directions.checked!==448||directions.missing||directions.clipped)throw Error('Thorn 16-direction pose rotation failed: '+JSON.stringify(directions));
 const rejectedArtActive=await evaluate('window.__AZ_TARGET_ART201.actors.filter(id=>["tide20_worker","ossuary20_worker","ossuary20_soldier"].includes(id))');
 if(rejectedArtActive.length)throw Error('Rejected art remained active: '+JSON.stringify(rejectedArtActive));
 const startShot=await capture('ANT_ZERO_S2_START_SCREEN.png');
 await evaluate('go(new HubScene());true');for(let i=0;i<30;i++){if(await evaluate('AZ.scene instanceof HubScene'))break;await wait(100)}
 const queenShot=await captureWorld('ANT_ZERO_HIVE_QUEEN_WORLD_640x360.png');
 const queenDisplayShot=await capture('ANT_ZERO_S3_05_QUEEN_1280x720.png');
 const hubTerrain=await evaluate('({ground:window.__AZ_RANDOM_GROUND_R02?.stats.last?.theme,groundDraws:window.__AZ_RANDOM_GROUND_R02?.stats.draws,wallDraws:window.__AZ_WALL_R04?.stats.draws,tunnelR04:window.__AZ_HIVE_NATIVE_PARITY361?.stats.tunnelR04||0})');
 if(hubTerrain.ground!=='sand'||hubTerrain.groundDraws<1||hubTerrain.wallDraws<1||hubTerrain.tunnelR04<1)throw Error('Hub did not use first-expedition terrain: '+JSON.stringify(hubTerrain));
 const queenSprite=await evaluate('({width:Spr.ant("broodmother",0,0,false,true).c.width,height:Spr.ant("broodmother",0,0,false,true).c.height})');
 const queenArt=await evaluate('window.__AZ_HIVE_NATIVE_PARITY361.audit().queenPixelAuthority');
 if(!queenArt.startsWith('PixelForge:queen_frail_priestess_pf80:'))throw Error('Frail PixelForge queen was not active: '+queenArt);
 await evaluate('Input.pressed.KeyF=true;true');await wait(150);await evaluate('Input.pressed.KeyF=true;true');await wait(150);
 const lockedRoute=await evaluate('({id:AZ.scene._hive350.route?.id,locked:AZ.scene._hive350.route?.locked,target:AZ.scene._hive350.route?.target?.id,points:AZ.scene._hive350.route?.points?.length})');
 if(lockedRoute.id!=='research'||!lockedRoute.locked||lockedRoute.target!=='queen'||!lockedRoute.points)throw Error('Locked facility route failed: '+JSON.stringify(lockedRoute));
 const routeCycle=[];for(const expected of ['brood','archive','expedition','research']){await evaluate('Input.pressed.KeyF=true;true');await wait(150);const state=await evaluate('({id:AZ.scene._hive350.route?.id,locked:AZ.scene._hive350.route?.locked,target:AZ.scene._hive350.route?.target?.id})');routeCycle.push(state);if(state.id!==expected||state.target!==(expected==='expedition'?'expedition':'queen'))throw Error('Route cycle failed: '+JSON.stringify(routeCycle))}
 await evaluate(`(()=>{const h=AZ.scene,r=window.__AZ_HIVE_3X3_350.rooms.find(x=>x.id==='queen');h.player.x=r.x+230;h.player.y=r.y;return true})()`);await wait(320);
 const lockedNear=await evaluate('AZ.scene._hive350.lockedNear?.room?.id');if(lockedNear!=='research')throw Error('Locked tunnel prompt failed: '+lockedNear);
 const lockedShot=await capture('ANT_ZERO_HIVE_LOCKED_RESEARCH_SCREEN.png');
 await evaluate('Input.pressed.KeyE=true;true');await wait(180);const digState=await evaluate('({menu:UI.modal?.title,near:AZ.scene._hive350.lockedNear?.room?.id,x:AZ.scene.player.x,y:AZ.scene.player.y,errors:window.__AZ_STABILITY265?.stats?.lastError})');const digMenu=digState.menu;if(!digMenu?.includes('굴착'))throw Error('Locked tunnel E failed: '+JSON.stringify(digState));
 await evaluate('UI.close();true');
 const unlock=await evaluate(`(()=>{Save.data.resin=2000;let results=[];for(const id of ['medic','nursery','research','archive'])results.push({id,...window.__AZ_QUEEN_NEST261.excavate(id)});const h=AZ.scene;h.update(.016);const refreshed={locked:h._hive350.route?.locked,target:h._hive350.route?.target?.id};go(new HubScene());return{results,refreshed}})()`);
 for(let i=0;i<30;i++){if(await evaluate('AZ.scene instanceof HubScene'))break;await wait(100)}
 unlock.audit=await evaluate('window.__AZ_HIVE_3X3_350.audit(AZ.scene)');
 if(!unlock.results.every(x=>x.ok)||unlock.refreshed.locked||unlock.refreshed.target!=='research'||!unlock.audit.passed||unlock.audit.facilities.some(x=>!x.open||!x.reachable))throw Error('Unlock or room route failed: '+JSON.stringify(unlock));
 const unlockedQueenShot=await captureHiveChunk(1,1,'ANT_ZERO_HIVE_UNLOCKED_QUEEN_CHUNK_640x360.png');
 const tunnelSides=await evaluate('window.__AZ_HIVE_NATIVE_PARITY361.stats.tunnelSides||{}');
 if(['left','right','top','bottom'].some(side=>!tunnelSides[side]))throw Error('Missing R04 hive tunnel side: '+JSON.stringify(tunnelSides));
 const facilities=[];
 for(const [id,room] of [['research','research'],['brood','brood'],['archive','archive']]){
  await evaluate(`(()=>{const h=AZ.scene,r=window.__AZ_HIVE_3X3_350.rooms.find(x=>x.id==='${room}');UI.close();h.player.x=r.x;h.player.y=r.y;h._hive350.camX=Math.max(0,Math.min(1280,r.x-320));h._hive350.camY=Math.max(0,Math.min(720,r.y-180));return true})()`);
  await wait(320);
  const near=await evaluate('AZ.scene.near?.id');
  if(near!=='facility_'+id)throw Error('Facility proximity failed: '+id+' '+near+' '+JSON.stringify(await evaluate('({room:AZ.scene._hive350.current,player:{x:AZ.scene.player.x,y:AZ.scene.player.y},near:AZ.scene.near?.id,locked:AZ.scene._hive350.lockedNear?.room?.id,topology:window.__AZ_HIVE_3X3_350.getTopology().key})')));
  await evaluate('Input.pressed.KeyE=true;true');await wait(180);
  const state=await evaluate(`(()=>{const h=AZ.scene;const rows=typeof UI.modal?.rows==='function'?UI.modal.rows():UI.modal?.rows;return{room:h._hive350.current,menu:UI.modal?.title,rows:rows?.map(x=>x.n),near:h.near?.id}})()`);
  if(state.room!==room||!state.menu||!Array.isArray(state.rows)||state.rows.length<3)throw Error('Facility screen failed: '+id+' '+JSON.stringify(state));
  const shot=await capture('ANT_ZERO_S2_'+id.toUpperCase()+'_SCREEN.png');facilities.push({id,...state,shot});
 }
 await evaluate('(()=>{UI.close();const h=AZ.scene,n=h.npcs.find(x=>x.id==="entrance");h.player.x=n.x;h.player.y=n.y;h._hive350.camX=Math.max(0,Math.min(1280,n.x-320));h._hive350.camY=0;return true})()');await wait(380);
 const exitNear=await evaluate('({near:AZ.scene.near?.id,y:AZ.scene.npcs.find(x=>x.id==="entrance")?.y,roomY:window.__AZ_HIVE_3X3_350.rooms.find(x=>x.id==="exit")?.y})');
 if(exitNear.near!=='entrance'||exitNear.y>=exitNear.roomY)throw Error('Top expedition exit interaction failed: '+JSON.stringify(exitNear));
 const exitShot=await captureWorld('ANT_ZERO_HIVE_EXPEDITION_EXIT_WORLD_640x360.png');
 await evaluate('Input.pressed.KeyE=true;true');await wait(180);
 const exitAction=await evaluate('({menu:UI.modal?.title,active:UI.active,scene:AZ.scene.constructor.name})');
 if(!exitAction.active&&!exitAction.menu)throw Error('Top expedition exit E failed: '+JSON.stringify(exitAction));
 await evaluate('UI.close();true');
 await evaluate('UI.close();go(new RunScene({training:true,weapon:"jaw",hard:false,contract:"none",seed:511,campaign:"origin"}));true');for(let i=0;i<30;i++){if(await evaluate('AZ.scene instanceof RunScene'))break;await wait(100)}
 const expeditionShot=await captureWorld('ANT_ZERO_TRAINING_WORLD_640x360.png');
 await evaluate('UI.close();Save.data.nextTarget="thorn_savanna";go(new RunScene({weapon:"jaw",hard:false,contract:"none",seed:511,campaign:"origin",target:"thorn_savanna"}));true');for(let i=0;i<30;i++){if(await evaluate('AZ.scene instanceof RunScene&&AZ.scene.target==="thorn_savanna"'))break;await wait(100)}
 const firstExpeditionShot=await captureWorld('ANT_ZERO_FIRST_EXPEDITION_WORLD_640x360.png');
 await evaluate(`(()=>{const s=AZ.scene;s.__thornPreviewEnemies=s.world.enemies;const placements=[['worker',120,90],['soldier',300,90],['commander',480,90],['elite',120,215],['midboss',300,215],['queen',480,215]];s.world.enemies=placements.map(([rank,x,y])=>{const e=new Enemy('thorn20_'+rank,x,y,1);e.spawnT=0;e.stun=99;e.face=0;e.walk=0;return e});return true})()`);
 const thornPreviewShot=await captureWorld('ANT_ZERO_THORN20_SIX_RANKS_640x360.png',180);
 await evaluate('(()=>{const s=AZ.scene;s.world.enemies=s.__thornPreviewEnemies;delete s.__thornPreviewEnemies;return true})()');
 const targetArtDraws=await evaluate('window.__AZ_TARGET_ART201.metrics.rendered');
 // The first thorn expedition now uses the new golden-palette v202 art.
 await evaluate('(()=>{const s=AZ.scene,p=s.player;s.world.tele.push({kind:"circle",x:p.x+32,y:p.y-12,r:31,t:.15,dur:1.8,col:"#ff5a85"});return true})()');
 const telegraphShot=await captureWorld('ANT_ZERO_S3_04_TELEGRAPH_640x360.png');
 const telegraphDisplayShot=await capture('ANT_ZERO_S3_04_TELEGRAPH_1280x720.png');
 await evaluate('(()=>{const p=AZ.scene.player;p.flash=.5;p.openT=.5;FX.text(p.x,p.y-14,"피격","#ff899b",true);return true})()');
 const hitShot=await captureWorld('ANT_ZERO_S3_04_HIT_640x360.png',60);
 const firstExpedition=await evaluate('({target:AZ.scene.target,node:AZ.scene.node?.type,ground:window.__AZ_RANDOM_GROUND_R02?.stats,wall:window.__AZ_WALL_R04?.stats,ui:window.__AZ_UI_BG5?.stats,corridorR04:window.__AZ_UI_BG5?.stats.s3CorridorR04||0})');
 const corridorGeometry=await evaluate(`(()=>{const paths=AZ.scene.world?.__roam?.paths||[];return{count:paths.length,visual:paths.filter(p=>typeof p.visualAt==='function').length,minMargin:Math.min(...paths.flatMap(p=>{const hor=p.orientation==='horizontal',len=hor?p.x1-p.x0:p.y1-p.y0,half=hor?(p.y1-p.y0)/2:(p.x1-p.x0)/2,center=hor?(p.y0+p.y1)/2:(p.x0+p.x1)/2;return [0,.25,.5,.75,1].map(t=>{const v=p.visualAt(len*t);return v.half-Math.abs(v.center-center)-half})}))}})()`);
 const attackMotion=await evaluate(`(()=>{const m=window.__AZ_ATTACK_MOTION363,sc=AZ.scene,w=sc.world,p=sc.player,c=worldCanvas.getContext('2d');if(!m)return{loaded:false};const before={...m.stats},b=new Enemy('thorn20_worker',p.x+80,p.y,1);b.spawnT=0;b.wind=.2;b.face=0;b.draw(c);b.melee(.3,p,b.r+p.r+3,b.spd);b.draw(c);const oldN=w.projs.length,a=new Enemy('spitter',p.x-80,p.y,1);a.spawnT=0;a.state='aim';a.st=.1;a.cx=0;a.face=0;a.draw(c);a.ai_spitter(.2,p,w);a.draw(c);const shot=w.projs.length-oldN;w.projs.splice(oldN);return{loaded:true,jawSnap:m.stats.jawSnap-before.jawSnap,acidAim:m.stats.acidAim-before.acidAim,acidShot:m.stats.acidShot-before.acidShot,shot,transforms:m.stats.transforms-before.transforms}})()`);
 if(!attackMotion.loaded||attackMotion.jawSnap!==1||attackMotion.acidAim<1||attackMotion.acidShot!==1||attackMotion.shot!==1||attackMotion.transforms<2)throw Error('Enemy attack motion failed: '+JSON.stringify(attackMotion));
 const thornBite=await evaluate(`(()=>{const sc=AZ.scene,w=sc.world,p=sc.player,e=new Enemy('thorn20_worker',p.x+80,p.y,1),before=w.tele.length;e.spawnT=0;e.ai_thorn20_worker(.016,p,w);const far=w.tele.length-before;e.x=p.x+e.r+p.r-1;e.y=p.y;e.atkT=0;e.wind=0;e.ai_thorn20_worker(.016,p,w);const near=w.tele.length-before;e.stun=0;w.tele.splice(before);return{far,near,wind:e.wind,releaseKind:window.__AZ_ATTACK_MOTION363.motion(e)?.kind}})()`);
 if(thornBite.far!==0||thornBite.near!==1||thornBite.wind<=0||thornBite.releaseKind!=='jaw')throw Error('Thorn worker bite range/wind failed: '+JSON.stringify(thornBite));
 const motionData=await evaluate(`(()=>{const cv=document.createElement('canvas');cv.width=640;cv.height=360;const c=cv.getContext('2d');c.fillStyle='#362820';c.fillRect(0,0,640,360);for(const [type,x,phase] of [['thorn20_worker',90,'wind'],['thorn20_worker',240,'release'],['spitter',400,'wind'],['spitter',550,'release']]){const e=new Enemy(type,x,180,1);e.spawnT=0;e.face=0;e.walk=0;if(type==='spitter'){e.state=phase==='wind'?'aim':'chase';if(phase==='release')e.__azAttackRelease={kind:'acid',t:.16}}else if(phase==='wind')e.wind=.2;else e.__azAttackRelease={kind:'jaw',t:.14};e.draw(c)}return cv.toDataURL('image/png')})()`);
 const attackMotionShot=path.resolve(__dirname,'../art_sources/thorn20_v2/attack_motion_review_640x360.png');fs.writeFileSync(attackMotionShot,Buffer.from(motionData.split(',')[1],'base64'));
 const rankPatterns=await evaluate(`(()=>{const sc=AZ.scene,w=sc.world,p=sc.player,ot=w.tele,op=w.projs,los=w.los,rows=[];w.tele=[];w.projs=[];w.los=()=>true;try{for(const rank of ['soldier','commander','elite','midboss','queen']){const e=new Enemy('thorn20_'+rank,p.x+40,p.y,1);e.spawnT=0;e.cd=0;e.cd2=999;e.azPhase=1;e.atkT=999;e['ai_thorn20_'+rank](.016,p,w);rows.push({rank,kind:e.__azThornPattern,state:e.state,warnings:w.tele.length});w.tele=[]}}finally{w.tele=ot;w.projs=op;w.los=los}return rows})()`);
 const expectedPatterns={soldier:'spear',commander:'command',elite:'dash',midboss:'crush',queen:'royal'};
 if(rankPatterns.some(x=>x.kind!==expectedPatterns[x.rank]||x.state!=='colony_wind'||x.warnings<1))throw Error('Thorn rank attack patterns failed: '+JSON.stringify(rankPatterns));
 const spawnVariant=await evaluate(`(()=>{const sc=AZ.scene,w=sc.world,prior=Math.random;let low,high;try{Math.random=()=>.1;low=sc.spawnEnemy('thorn20_commander',sc.player.x+90,sc.player.y);Math.random=()=>.9;high=sc.spawnEnemy('thorn20_commander',sc.player.x+100,sc.player.y)}finally{Math.random=prior}w.enemies=w.enemies.filter(e=>e!==low&&e!==high);return{low:low?.azLeanCommander,high:high?.azLeanCommander,statsEqual:low?.D===high?.D}})()`);
 if(spawnVariant.low!==true||spawnVariant.high!==false||!spawnVariant.statsEqual)throw Error('Lean commander spawn rule failed: '+JSON.stringify(spawnVariant));
 const variantSave=await evaluate(`(()=>{const sc=AZ.scene,e=sc.spawnEnemy('thorn20_commander',sc.player.x+95,sc.player.y);e.azLeanCommander=true;e.azLeanProbe=787;const snapshot=RunState.capture(sc),stored=snapshot.enemies.some(x=>x.v.azLeanProbe===787&&x.v.azLeanCommander===true),restored=RunState.restore(sc,snapshot),match=sc.world.enemies.find(x=>x.azLeanProbe===787);if(match)sc.world.enemies.splice(sc.world.enemies.indexOf(match),1);return{stored,restored,flag:match?.azLeanCommander===true,statsSame:match?.dmg===e.dmg}})()`);
 if(!variantSave.stored||!variantSave.restored||!variantSave.flag)throw Error('Lean commander save/restore failed: '+JSON.stringify(variantSave));
 const variantRender=await evaluate(`(()=>{const e=new Enemy('thorn20_commander',64,64,1);e.spawnT=0;e.face=0;e.walk=0;e.moving=false;const cv=document.createElement('canvas');cv.width=128;cv.height=128;const c=cv.getContext('2d');e.azLeanCommander=false;e.draw(c);const a=c.getImageData(0,0,128,128).data.slice();c.clearRect(0,0,128,128);e.azLeanCommander=true;e.draw(c);const b=c.getImageData(0,0,128,128).data;let diff=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])diff++;return{diff}})()`);
 if(variantRender.diff<10)throw Error('Lean commander art was not selected: '+JSON.stringify(variantRender));
 const rankMotionData=await evaluate(`(()=>{const cv=document.createElement('canvas');cv.width=640;cv.height=360;const c=cv.getContext('2d');c.fillStyle='#362820';c.fillRect(0,0,640,360);const ranks=['worker','soldier','commander','elite','midboss','queen'],kinds=['jaw','spear','command','dash','crush','royal'];for(let i=0;i<6;i++){const col=i%3,row=Math.floor(i/3),x=col*212+55,y=row*168+90;for(let j=0;j<2;j++){const e=new Enemy('thorn20_'+ranks[i],x+j*90,y,1);e.spawnT=0;e.face=0;e.walk=0;if(j===0){if(i===0)e.wind=.2;else{e.state='colony_wind';e.__azThornPattern=kinds[i]}}else e.__azAttackRelease={kind:kinds[i],t:.18};e.draw(c)}}return cv.toDataURL('image/png')})()`);
 const rankMotionShot=path.resolve(__dirname,'../art_sources/thorn20_v2/rank_attack_motion_review_640x360.png');fs.writeFileSync(rankMotionShot,Buffer.from(rankMotionData.split(',')[1],'base64'));
 if(firstExpedition.target!=='thorn_savanna'||firstExpedition.node!=='combat'||firstExpedition.ground?.last?.theme!=='sand'||firstExpedition.wall?.draws<1||firstExpedition.corridorR04<1||corridorGeometry.count<1||corridorGeometry.visual!==corridorGeometry.count||corridorGeometry.minMargin<0)throw Error('First expedition terrain failed: '+JSON.stringify({firstExpedition,corridorGeometry}));
 if(exceptions.length)throw Error('Browser exceptions: '+JSON.stringify(exceptions));
 console.log(JSON.stringify({boot,hierarchyAudit,targetArt,directions,targetArtDraws,attackMotion,thornBite,rankPatterns,spawnVariant,variantSave,variantRender,attackMotionShot,rankMotionShot,startShot,queenShot,queenDisplayShot,hubTerrain,queenSprite,queenArt,expeditionShot,firstExpeditionShot,thornPreviewShot,telegraphShot,telegraphDisplayShot,hitShot,firstExpedition,corridorGeometry,lockedRoute,routeCycle,lockedNear,lockedShot,digMenu,unlock:unlock.audit,unlockedQueenShot,tunnelSides,facilities,exitNear,exitShot,exitAction,exceptions},null,2));
}
(async()=>{try{await main()}catch(e){console.error(e.stack||e);process.exitCode=1}finally{try{ws?.close()}catch{}if(child&&child.exitCode===null)child.kill();const base=path.resolve(os.tmpdir()),target=path.resolve(profile);if(target.startsWith(base+path.sep)&&path.basename(target).startsWith('antzero-hive-'))try{fs.rmSync(target,{recursive:true,force:true,maxRetries:3,retryDelay:100})}catch{}}})();
