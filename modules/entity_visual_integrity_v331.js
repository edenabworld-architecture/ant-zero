'use strict';
/* ANT//ZERO v30.32 — combat entity visual integrity.
 *
 * A sprite can fail without throwing: a transparent frame draws nothing, while
 * an exported image with an opaque white background draws a rectangular card.
 * Earlier recovery only handled exceptions. This final render guard samples a
 * bounded number of actor draws, restores suspicious pixels, and substitutes a
 * recognisable ant silhouette. Simulation, hitboxes, rewards and save data are
 * never changed.
 */
(()=>{
 if(window.__AZ_VISUAL329)return;
 if(typeof Enemy!=='function'||typeof Player!=='function'||typeof Companion!=='function'||typeof Spr!=='object')
  throw Error('v30.29 visual integrity dependencies missing');
 const VERSION='30.32-hit-safe-native-integrity';
 const SAMPLE_EVERY=0.95,MAX_AUDITS_PER_FRAME=5;
 const checkedCanvases=new WeakMap(),entityChecks=new WeakMap(),fallbacks=new Map();
 // Art-source-first recovery. If a bad actor renderer paints a white card,
 // show a matching, pre-existing Claude-native PNG, never a primitive capsule.
 const approvedRoots={leaf:'leaf_drone',weave:'weave_drone',jaw:'jaw_drone',fire:'fire_drone',army:'army_drone'};
 const approved=new Map();
 for(const [family,id] of Object.entries(approvedRoots)){
  const im=new Image();const rec={im,ok:false,failed:false};approved.set(family,rec);
  im.onload=()=>{rec.ok=im.naturalWidth===96&&im.naturalHeight===96};
  im.onerror=()=>{rec.failed=true};im.src=`assets/ant_art_v90/${id}/idle.png`;
 }
 const stats={spriteChecks:0,blankSprites:0,whiteBoxSprites:0,entityAudits:0,invisibleEntities:0,
  whiteBoxEntities:0,fallbackDraws:0,nativeFallbackDraws:0,quarantinedFrames:0,restoredRegions:0,errors:0,reports:0,budgetSkips:0};
 let frame=-1,used=0;
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
 const colour=e=>e===G.sc?.player?'#f4d18a':e?.D?.color||e?.D?.col||e?.D?.c||'#b96f55';
 const nameOf=e=>String(e?.D?.name||e?.type||e?.sprite||e?.constructor?.name||'unknown').slice(0,80);
 function publish(){try{document.documentElement.dataset.azVisualIntegrity=VERSION;
  document.documentElement.dataset.azVisualFaults=String(stats.invisibleEntities+stats.whiteBoxEntities+stats.blankSprites+stats.whiteBoxSprites);
  document.documentElement.dataset.azVisualAudits=String(stats.entityAudits)}catch(_){}}
 function report(kind,e,detail){
  stats.reports++;const text=`${kind}: ${nameOf(e)}${detail?' · '+detail:''}`;
  try{window.__AZ_STABILITY265?.report?.(new Error(text),'visual-integrity-v329',G.sc?.constructor?.name||'unknown')}catch(_){}
  try{window.__AZ_VISIBILITY276?.entityError?.(new Error(text),e,e===G.sc?.player)}catch(_){}publish();
 }
 function antCanvas(key='fallback',col='#b96f55'){
  const cacheKey=key+'|'+col;if(fallbacks.has(cacheKey))return fallbacks.get(cacheKey);
  const cv=document.createElement('canvas');cv.width=48;cv.height=48;const g=cv.getContext('2d');
  g.imageSmoothingEnabled=false;g.translate(24,24);g.strokeStyle='#171018';g.fillStyle=col;g.lineWidth=2;
  const leg=(x1,y1,x2,y2,x3,y3)=>{g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.lineTo(x3,y3);g.stroke()};
  for(const s of[-1,1]){leg(-5,s*4,-12,s*9,-18,s*13);leg(1,s*4,-4,s*11,-9,s*17);leg(6,s*3,10,s*9,16,s*12)}
  const body=(x,y,rx,ry)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();g.stroke()};
  body(-9,0,8,6);body(1,0,6,5);body(10,0,6,6);
  for(const s of[-1,1]){g.beginPath();g.moveTo(13,s*2);g.quadraticCurveTo(20,s*7,22,s*11);g.stroke();
   g.beginPath();g.moveTo(14,s*1);g.lineTo(21,s*5);g.lineTo(17,s*1);g.stroke()}
  g.fillStyle='#ffe28a';g.fillRect(12,-3,2,2);g.fillRect(12,2,2,2);
  const out={c:cv,ox:24,oy:24};fallbacks.set(cacheKey,out);return out;
 }
 function drawFallback(ctx,e,isPlayer=false){
  if(!ctx||!Number.isFinite(e?.x)||!Number.isFinite(e?.y))return;
  const big=!!(e?.D?.rankMidboss||e?.D?.eliteGate||e?.D?.rankNoble||['queen','guardian','broodmother'].includes(e.type));
  const size=cap((e.r||6)*(isPlayer?2.85:2.45),isPlayer?22:18,big?64:42);
  let source=null,originX=0,originY=0;
  if(!isPlayer){
   const family=String(e?.D?.family||e?.type||'leaf').split('_')[0];
   const rec=approved.get(family)||approved.get('leaf');
   if(rec?.ok){source=rec.im;originX=48;originY=48}
  }
  if(!source){
   // Retain the pre-integrity native-ant renderer as the second-line source.
   // Refuse broken or empty canvases rather than producing another white card.
   try{const native=ant0.call(Spr,isPlayer?'player':'worker',Number(e.face)||0,Number(e.walk)||0,false,true);
    if(native?.c&&canvasHealth(native.c).ok){source=native.c;originX=native.ox;originY=native.oy}}
   catch(_){/* last-resort branch below */}
  }
  if(!source){const old=antCanvas(nameOf(e),colour(e));source=old.c;originX=old.ox;originY=old.oy}
  ctx.save();try{ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
   ctx.filter='none';ctx.shadowBlur=0;ctx.translate(Math.round(e.x),Math.round(e.y));
   if(source instanceof HTMLImageElement)ctx.rotate(Number.isFinite(e.face)?e.face:0);
   ctx.imageSmoothingEnabled=false;
   ctx.drawImage(source,-size/2,-size/2,size,size);
  }finally{ctx.restore()}
  stats.fallbackDraws++;if(source!==null&&!(source===fallbacks.get(nameOf(e)+'|'+colour(e))?.c))stats.nativeFallbackDraws++;
 }
 function canvasHealth(cv){
  if(!cv||!Number.isFinite(cv.width)||!Number.isFinite(cv.height)||cv.width<1||cv.height<1)return{ok:false,kind:'blank'};
  const old=checkedCanvases.get(cv);if(old)return old;
  let out={ok:true,kind:'ok'};
  try{
   const g=cv.getContext?.('2d',{willReadFrequently:true});if(!g){checkedCanvases.set(cv,out);return out}
   const w=cv.width,h=cv.height,d=g.getImageData(0,0,w,h).data,step=Math.max(1,Math.floor(Math.sqrt(w*h/4096)));
   let seen=0,bright=0,border=0,borderOpaque=0,borderBright=0,total=0,corners=0;
   for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){const i=(y*w+x)*4,a=d[i+3];total++;
    const edge=x<step||y<step||x>=w-step||y>=h-step;if(edge)border++;
    if(a>12){seen++;const white=d[i]>242&&d[i+1]>242&&d[i+2]>242;
     if(white&&a>245&&(x===0||x+step>=w)&&(y===0||y+step>=h))corners++;if(white)bright++;
     if(edge){borderOpaque++;if(white)borderBright++;}}
   }
   if(seen<3)out={ok:false,kind:'blank'};
   else if((seen/Math.max(1,total)>.92&&bright/seen>.86&&borderOpaque/Math.max(1,border)>.9&&borderBright/Math.max(1,borderOpaque)>.84)||
    (corners===4&&seen/Math.max(1,total)>.72&&bright/seen>.60&&borderBright/Math.max(1,borderOpaque)>.74))
    out={ok:false,kind:'white-box'};
  }catch(_){out={ok:true,kind:'unreadable'}}
  checkedCanvases.set(cv,out);stats.spriteChecks++;if(out.kind==='blank')stats.blankSprites++;if(out.kind==='white-box')stats.whiteBoxSprites++;
  return out;
 }
 const ant0=Spr.ant;
 Spr.ant=function(name){
  const s=ant0.apply(this,arguments),health=canvasHealth(s?.c);
  if(health.ok)return s;report(health.kind,{type:name,sprite:name,D:{name}},'procedural sprite');return antCanvas(String(name),SPEC?.[name]?.pal?.base||'#b96f55');
 };
 const sprDraw0=Spr.draw;
 Spr.draw=function(ctx,s,x,y,sx=1,sy=1){
  const health=canvasHealth(s?.c);if(health.ok)return sprDraw0.apply(this,arguments);
  const fake={x,y,r:8,face:0,D:{name:'sprite fallback',color:'#b96f55'}};drawFallback(ctx,fake,false);
 };
 function budget(){const f=Math.floor((Number(G.time)||performance.now()/1000)*60);if(f!==frame){frame=f;used=0}if(used>=MAX_AUDITS_PER_FRAME){stats.budgetSkips++;return false}used++;return true}
 function rectFor(e,ctx){const r=cap(e.r||7,5,28),half=Math.ceil(cap(r*2.1,14,62)),x=Math.max(0,Math.floor(e.x-half)),y=Math.max(0,Math.floor(e.y-half*1.22)),
  right=Math.min(ctx.canvas.width,Math.ceil(e.x+half)),bottom=Math.min(ctx.canvas.height,Math.ceil(e.y+half*.58));
  return{x,y,w:Math.max(1,right-x),h:Math.max(1,bottom-y)};
 }
 function compare(before,after,w,h){
  let changed=0,bright=0,minX=w,minY=h,maxX=-1,maxY=-1;const marks=new Uint8Array(w*h);
  for(let i=0,p=0;i<after.length;i+=4,p++){
   const diff=Math.abs(after[i]-before[i])+Math.abs(after[i+1]-before[i+1])+Math.abs(after[i+2]-before[i+2])+Math.abs(after[i+3]-before[i+3]);
   if(diff<22)continue;changed++;marks[p]=1;const x=p%w,y=(p/w)|0;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
   if(after[i+3]>235&&after[i]>244&&after[i+1]>244&&after[i+2]>244)bright++;
  }
  if(changed<Math.max(5,Math.floor(w*h*.002)))return{kind:'invisible',changed};
  const bw=maxX-minX+1,bh=maxY-minY+1,box=Math.max(1,bw*bh);let edge=0,edgeOn=0;
  for(let x=minX;x<=maxX;x++)for(const y of[minY,maxY]){edge++;if(marks[y*w+x])edgeOn++}
  for(let y=minY+1;y<maxY;y++)for(const x of[minX,maxX]){edge++;if(marks[y*w+x])edgeOn++}
  if(changed/box>.77&&bright/changed>.72&&edgeOn/Math.max(1,edge)>.67&&box>w*h*.08)return{kind:'white-box',changed};
  return{kind:'ok',changed};
 }
 function wrap(proto,isPlayer=false){
  const draw0=proto.draw;if(typeof draw0!=='function')return;
  proto.draw=function(ctx){
   // Player uses a separate directional atlas plus scene camera transforms.
   // The small world-space diff window flags a healthy hive body as invisible
   // and replaces it with a procedural ant. Spr.draw and the entity compositor
   // already guard sprite and draw errors for this actor.
   if(isPlayer)return draw0.apply(this,arguments);
   const now=Number(G.time)||performance.now()/1000,key=`${this.state||''}|${this.azPhase||this.phase||''}|${this.flash>0?'flash':''}`,
    old=entityChecks.get(this),eligible=ctx?.getImageData&&!(this.spawnT>0)&&!this.dead&&Number.isFinite(this.x)&&Number.isFinite(this.y)&&
     !(this.hp<=0)&&(!old||old.key!==key||now-old.at>=SAMPLE_EVERY)&&budget();
   if(old?.kind==='white-box'&&old.key===key&&now-old.at<4.0){
    stats.quarantinedFrames++;drawFallback(ctx,this,isPlayer);return;
   }
   if(!eligible)return draw0.apply(this,arguments);
   const r=rectFor(this,ctx);let before;
   try{before=ctx.getImageData(r.x,r.y,r.w,r.h)}catch(_){return draw0.apply(this,arguments)}
   let out;try{out=draw0.apply(this,arguments)}catch(err){stats.errors++;this.__azVisualError329=String(err?.stack||err?.message||err).slice(0,900);report('draw-error',this,String(err?.message||err));ctx.putImageData(before,r.x,r.y);drawFallback(ctx,this,isPlayer);return}
   let after,result;try{after=ctx.getImageData(r.x,r.y,r.w,r.h);result=compare(before.data,after.data,r.w,r.h)}catch(_){entityChecks.set(this,{key,at:now,kind:'unreadable'});return out}
   stats.entityAudits++;entityChecks.set(this,{key,at:now,kind:result.kind});publish();
   if(result.kind==='ok')return out;
   if(result.kind==='invisible')stats.invisibleEntities++;else stats.whiteBoxEntities++;
   try{ctx.putImageData(before,r.x,r.y);stats.restoredRegions++}catch(_){}
   report(result.kind,this,`changed ${result.changed}`);drawFallback(ctx,this,isPlayer);return out;
  };
 }
 wrap(Enemy.prototype,false);wrap(Companion.prototype,false);wrap(Player.prototype,true);
 const waitTurn=()=>new Promise(resolve=>setTimeout(resolve,0));
 function auditActor(type,pose,angle){
  const D=ENEMY[type],cv=document.createElement('canvas');cv.width=cv.height=192;
  const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.translate(0,0);
  /* Use the real constructor so late combat modules receive every field they
   * expect.  A hand-written mock hid genuine defects behind mock-only throws. */
  let e;const burst=FX.burst;try{FX.burst=()=>{};e=new Enemy(type,96,98,1)}catch(error){return{ok:false,kind:'construct',detail:String(error?.message||error)}}finally{FX.burst=burst}
  Object.assign(e,{type,D,x:96,y:98,r:cap(D?.r,3,30,6),face:angle,walk:pose==='move'?2.25:0,flash:pose==='hurt'?.08:0,
   spawnT:0,state:pose==='attack'?'wind':'chase',st:pose==='attack'?.35:0,atkT:pose==='attack'?.2:1,wind:pose==='attack'?.25:0,
   lunge:pose==='attack'?.7:0,stun:0,pois:0,poisT:0,dead:false,moving:pose==='move',hitWall:false,invul:0,phase:1,azPhase:1});
  const beforeFallback=stats.fallbackDraws,beforeErrors=stats.errors;
  try{e.draw(ctx)}catch(error){return{ok:false,kind:'throw',detail:String(error?.stack||error?.message||error).slice(0,900)}}
  const health=canvasHealth(cv),degraded=stats.fallbackDraws>beforeFallback||stats.errors>beforeErrors;
  return{ok:health.ok&&!degraded,kind:degraded?'fallback':health.kind,detail:degraded?(e.__azVisualError329||'safety silhouette used'):''};
 }
 function auditSprite(name,open,move,angle){
  const beforeBlank=stats.blankSprites+stats.whiteBoxSprites,beforeFallback=stats.fallbackDraws;
  try{const s=Spr.ant(name,angle,move?2:0,open,move),health=canvasHealth(s?.c);
   return{ok:health.ok&&beforeBlank===stats.blankSprites+stats.whiteBoxSprites&&beforeFallback===stats.fallbackDraws,kind:health.kind};
  }catch(error){return{ok:false,kind:'throw',detail:String(error?.message||error)}}
 }
 async function runRosterAudit(){
  const started=performance.now(),failures=[],types=Object.keys(ENEMY),sprites=Object.keys(SPEC),poses=['idle','move','attack','hurt'],angles=[0,Math.PI/2,Math.PI,Math.PI*1.5];
  let done=0,total=types.length*poses.length*angles.length+sprites.length*2*angles.length;
  document.documentElement.dataset.azRosterProgress=`0/${total}`;document.documentElement.dataset.azRosterResult='running';
  for(const type of types)for(const pose of poses)for(const angle of angles){
   const r=auditActor(type,pose,angle);done++;if(!r.ok)failures.push({source:'enemy',id:type,pose,angle:+angle.toFixed(3),kind:r.kind,detail:r.detail||''});
   if(done%32===0){document.documentElement.dataset.azRosterProgress=`${done}/${total}`;await waitTurn()}
  }
  for(const name of sprites)for(const open of[false,true])for(const angle of angles){
   const r=auditSprite(name,open,true,angle);done++;if(!r.ok)failures.push({source:'sprite',id:name,pose:open?'jaw-open':'walk',angle:+angle.toFixed(3),kind:r.kind,detail:r.detail||''});
   if(done%48===0){document.documentElement.dataset.azRosterProgress=`${done}/${total}`;await waitTurn()}
  }
  const byKind={},bySource={},failedIds={};for(const f of failures){byKind[f.kind]=(byKind[f.kind]||0)+1;bySource[f.source]=(bySource[f.source]||0)+1;
   const k=`${f.source}:${f.id}`;failedIds[k]=(failedIds[k]||0)+1}
  const result={version:VERSION,enemyTypes:types.length,spriteTypes:sprites.length,cases:total,passed:total-failures.length,failed:failures.length,
   byKind,bySource,failedIds:Object.entries(failedIds).sort((a,b)=>b[1]-a[1]).slice(0,160),failures:failures.slice(0,120),milliseconds:Math.round(performance.now()-started)};
  document.documentElement.dataset.azRosterProgress=`${done}/${total}`;
  document.documentElement.dataset.azRosterResult=JSON.stringify({version:result.version,enemyTypes:result.enemyTypes,spriteTypes:result.spriteTypes,
   cases:result.cases,passed:result.passed,failed:result.failed,byKind:result.byKind,bySource:result.bySource,failedIds:result.failedIds,
   milliseconds:result.milliseconds,failures:result.failures.slice(0,30)});
  return result;
 }
 const audit=()=>({version:VERSION,stats:{...stats},fallbackSprites:fallbacks.size,
  existing:{entityRender:window.__AZ_ENTITY_RENDER?.summary||null,visibility:window.__AZ_VISIBILITY276?.metrics||null}});
 window.__AZ_VISUAL329=Object.freeze({version:VERSION,stats,audit,canvasHealth,drawFallback,runRosterAudit});
 publish();
 const probe=new URLSearchParams(location.search).get('visualProbe');if(probe)setTimeout(()=>{
  const type=ENEMY[probe]?probe:null,name=type?ENEMY[type].spr:(SPEC[probe]?probe:null),rows=[];
  if(type)for(const pose of['idle','move','attack','hurt'])rows.push({source:'enemy',pose,...auditActor(type,pose,0)});
  if(name)for(const open of[false,true])rows.push({source:'sprite',pose:open?'jaw-open':'walk',...auditSprite(name,open,true,0)});
  document.documentElement.dataset.azProbeResult=JSON.stringify({probe,type,name,rows});
 },900);
 if(new URLSearchParams(location.search).get('visualAudit')==='1')setTimeout(()=>runRosterAudit().catch(error=>{
  document.documentElement.dataset.azRosterResult=JSON.stringify({version:VERSION,failed:1,error:String(error?.stack||error).slice(0,1200)});report('roster-audit',null,String(error?.message||error));
 }),800);
 if(window.AZ)window.AZ.version=VERSION;
})();
