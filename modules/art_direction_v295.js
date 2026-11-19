'use strict';
/* ANT//ZERO v29.5 — H04: unified native-pixel light, combat language and FX.
 * Presentation-only extension of v29.3/29.4. The authored PNGs, asset color,
 * coordinate system, combat resolution, physics, hitboxes and saves are untouched.
 * This compositor NEVER modifies a full-screen framebuffer or installs filters.
 * All detail is positioned on native 640x360 pixel clusters and conserves contrast.
 */
(()=>{
 if(window.__AZ_ART_DIRECTION295 || typeof RunScene==='undefined' || typeof HubScene==='undefined')return;
 const disabled=window.__AZ_DISABLE_VISUAL295===true || /(?:\?|&)visual295=off(?:&|$)/.test(location.search||'');
 const W0=640,H0=360,TWO=Math.PI*2;
 const SEM=Object.freeze({
  acid:Object.freeze({main:'#a5df85',shadow:'#254831',light:'#daf7b8'}),
  flood:Object.freeze({main:'#75bfc5',shadow:'#193f4d',light:'#d1ece4'}),
  royal:Object.freeze({main:'#e4b579',shadow:'#544034',light:'#ffe3a9'}),
  heart:Object.freeze({main:'#e09ba6',shadow:'#583643',light:'#f6c9c5'}),
  ancient:Object.freeze({main:'#b6c3a1',shadow:'#39483b',light:'#e5eaca'}),
  elite:Object.freeze({main:'#e1a974',shadow:'#593831',light:'#ffe1a9'}),
  rest:Object.freeze({main:'#9cdbc0',shadow:'#284c46',light:'#e0f2d9'}),
  relic:Object.freeze({main:'#e8d28d',shadow:'#5d4837',light:'#fff0c7'}),
  neutral:Object.freeze({main:'#b8aa9b',shadow:'#31313f',light:'#e5decb'})
 });
 const HIVE=Object.freeze({medic:'#8ac7b0',merchant:'#d4b27e',nursery:'#dfbcb4',forge:'#eead77',
  research:'#8fc8c7',training:'#c7b58d',archive:'#b7abd3',board:'#d4c3a5',home:'#d6c5a6'});
 const metrics={version:'29.5',enabled:!disabled,frames:0,combat:0,hive:0,skipped:0,
  hitEvents:0,heroHits:0,eventsDrawn:0,eventsPruned:0,warningMarks:0,
  pools:0,bossMarks:0,roomMarks:0,lowFxFrames:0,reducedMotionFrames:0,
  maxEffects:0,errors:0,lastError:'',renderMs:0,samples:0};
 const hitEvents=[],hitThrottle=new WeakMap();const MAX_EVENTS=36;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
 const finite=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<10000&&Math.abs(y)<10000;
 const poly=(ctx,x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
 const ellipse=(ctx,x,y,rx,ry,col,a=1,width=1)=>{
  ctx.globalAlpha=a;ctx.lineWidth=width;ctx.strokeStyle=col;ctx.beginPath();ctx.ellipse(Math.round(x),Math.round(y),Math.max(1,rx),Math.max(1,ry),0,0,TWO);ctx.stroke();ctx.globalAlpha=1;
 };
 const roomProfile=s=>SEM[s?.world?.kind]||SEM.neutral;
 const quality=()=>{
  const opt=Save.data?.opt||{};
  if(opt.reducedMotion)return{detail:1,still:true};
  if(opt.lowGraphics||opt.lowFX||window.__AZ_JUICE_PERF?.quality===0)return{detail:1,still:false};
  if(window.__AZ_JUICE_PERF?.quality===1)return{detail:2,still:false};
  return{detail:3,still:false};
 };
 function remember(x,y,col,tag,life=175){
  if(disabled||!finite(x,y))return;
  while(hitEvents.length>=MAX_EVENTS){hitEvents.shift();metrics.eventsPruned++}
  hitEvents.push({x:Math.round(x),y:Math.round(y),col,tag,start:performance.now(),life});
  metrics.hitEvents++;
 }
 // Events are visual witnesses to real damage. Never fabricate hit feedback on
 // blocked, invulnerable or harmless contact. Dedup DOT ticks and fan-out hits.
 const hurtEnemy=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(){
  const oldHP=this.hp;const out=hurtEnemy.apply(this,arguments);
  if(!disabled&&G.sc instanceof RunScene && Number.isFinite(oldHP)&&this.hp<oldHP&&finite(this.x,this.y)){
   const now=performance.now();if(now-(hitThrottle.get(this)||-999)>85){
    hitThrottle.set(this,now);
    const mid=!!(this.D?.rankMidboss||this.type==='queen'||this.type==='guardian');
    const type=String(this.type||'').toLowerCase();
    const col=type.includes('acid')||type.includes('spit')?SEM.acid.light:mid?SEM.royal.light:'#e6c4a5';
    remember(this.x,this.y,col,mid?'royal':'strike',mid?220:145);
   }
  }
  return out;
 };
 const hurtHero=Player.prototype.hurt;
 Player.prototype.hurt=function(){
  const before=this.hp,out=hurtHero.apply(this,arguments);
  if(!disabled&&G.sc instanceof RunScene&&this.hp<before){metrics.heroHits++;remember(this.x,this.y,'#f3a9a5','hero',260)}
  return out;
 };
 const timed=()=>performance.now();
 // Perceptual contrast: warning wedges for real active telegraphs only.
 // Native polygons stay away from the hit area and preserve existing
 // urgent attack timing (no misleading fake warnings).
 function warnMarks(c,s,q){
  const tele=s?.world?.tele;if(!Array.isArray(tele)||!tele.length)return;
  const n=Math.min(tele.length,q.detail===1?4:q.detail===2?8:11);
  let painted=0;
  for(let i=tele.length-1;i>=0&&painted<n;i--){
   const t=tele[i];if(!t||!Number.isFinite(t.dur)||t.dur<=0||!Number.isFinite(t.t)||t.t>=t.dur||!finite(t.x,t.y))continue;
   const progress=clamp(t.t/t.dur,0,1),urgent=progress>.71;
   const r=clamp(Number(t.r)||18,8,74),col=urgent?'#ffd4aa':'#cfba94';
   c.globalAlpha=urgent?.91:.64;
   if(t.kind==='circle'){
    for(let a=0;a<4;a++){
     const theta=a*Math.PI*.5+Math.PI*.25,px=t.x+Math.cos(theta)*r,
       py=t.y+Math.sin(theta)*r*.72,dx=Math.sign(Math.cos(theta)),dy=Math.sign(Math.sin(theta));
     poly(c,px-1,py-1,3,3,'#1a1620');poly(c,px+dx,py+dy,2,2,col);
    }
   }else if(t.kind==='line'){
    const angle=Number(t.a)||0,reach=clamp(Number(t.len)||20,5,250),
      ex=t.x+Math.cos(angle)*reach,ey=t.y+Math.sin(angle)*reach;
    poly(c,ex-2,ey-2,5,5,'#191723');poly(c,ex-1,ey-1,3,3,col);
   }
   painted++;metrics.warningMarks++;
  }
  c.globalAlpha=1;
 }
 function groundAnchor(c,p,q){
  if(!p||!finite(p.x,p.y))return;
  // The H03 hero is smaller than its collider: show a tiny grounded footprint
  // rather than enlarging the sprite back or modifying the actual collider.
  ellipse(c,p.x,p.y+5,7,3,'#10151a',.68,2);
  c.globalAlpha=.72;poly(c,p.x-2,p.y+7,4,1,'#a4b6a7');c.globalAlpha=1;
  if(p.ward>0){ellipse(c,p.x,p.y,14,9,'#b8dedd',.58,1)}
  if(p.tangleT>0||p.venomT>0){
   const col=p.tangleT>0?'#e5bca0':SEM.acid.main;
   // Always legible on no-motion accessibility setting.
   poly(c,p.x-8,p.y-11,16,2,'#161b20');poly(c,p.x-7,p.y-11,clamp(14*(p.tangleT>0?.75:.5),3,14),1,col);
  }
 }
 function statusBoss(c,w,q){
  if(!Array.isArray(w.enemies))return;
  let drawn=0;const budget=q.detail===1?2:q.detail===2?4:7;
  for(const e of w.enemies){
   if(drawn>=budget)break;
   if(!e||e.dead||e.spawnT>0||!finite(e.x,e.y)||!(e.D?.rankMidboss||e.type==='queen'||e.type==='guardian'||e.type==='broodmother'))continue;
   const tint=e.type==='queen'?SEM.heart:SEM.royal;
   const r=clamp(Number(e.r)||10,12,40),rise=clamp(Number(e.r)||10,10,35);
   // Two restrained bracket accents, no opaque aura or enemy highlight spam.
   c.globalAlpha=.62;poly(c,e.x-r-6,e.y-rise-6,7,1,tint.shadow);
   poly(c,e.x-r-6,e.y-rise-6,1,5,tint.main);
   poly(c,e.x+r,e.y-rise-6,7,1,tint.shadow);
   poly(c,e.x+r+6,e.y-rise-6,1,5,tint.main);
   c.globalAlpha=1;drawn++;metrics.bossMarks++;
  }
 }
 function hazardLife(c,w,q){
  if(!Array.isArray(w.hazards)||!w.hazards.length||!(w.kind==='acid'||w.kind==='flood'))return;
  const col=roomProfile({world:w}),cap=q.detail===1?2:q.detail===2?4:7;
  let drawn=0;const t=q.still?0:Math.floor((Number(w.t)||0)*6);
  for(let i=0;i<w.hazards.length&&drawn<cap;i++){
   const h=w.hazards[i];if(!finite(h.x,h.y)||!Number.isFinite(h.r))continue;
   const rx=clamp(h.r*.7,7,23),cy=h.y-2;
   for(let b=0;b<(q.detail>1?2:1);b++){
    const j=((i*11+b*7)%17)/17,px=h.x-rx+j*rx*2,
      yy=cy+((t+i*3+b*5)%5)-3;
    poly(c,px,yy,2,1,b===0?col.main:col.light);
   }
   if(q.detail>1)ellipse(c,h.x,h.y,clamp(h.r*.58,4,20),clamp(h.r*.3,2,9),col.shadow,.28,1);
   drawn++;metrics.pools++;
  }
 }
 function impactMarks(c,q){
  const now=timed();let drawn=0;
  for(let i=hitEvents.length-1;i>=0;i--){
   const v=hitEvents[i],k=(now-v.start)/v.life;
   if(k>=1||k<0){hitEvents.splice(i,1);continue}
   if(drawn>=(q.detail===1?4:q.detail===2?9:15))continue;
   const span=clamp(Math.round((v.tag==='hero'?9:7)*(1-k*.55)),2,10);
   c.globalAlpha=clamp((1-k)*.85,.05,.8);
   poly(c,v.x-span-1,v.y,span-2,1,'#101820');poly(c,v.x+4,v.y,span-2,1,v.col);
   poly(c,v.x,v.y-span-1,1,span-2,v.col);poly(c,v.x,v.y+4,1,span-2,v.col);
   if(v.tag==='hero')ellipse(c,v.x,v.y,span+3,(span+3)*.65,'#f1b9b1',.4*(1-k));
   c.globalAlpha=1;drawn++;metrics.eventsDrawn++;
  }
  metrics.maxEffects=Math.max(metrics.maxEffects,hitEvents.length);
 }
 function drawCombat(c,s,q){
  const w=s.world;if(!w||!w.B)return;
  c.save();try{
   c.imageSmoothingEnabled=false;c.globalCompositeOperation='source-over';
   groundAnchor(c,s.player,q);
   if(q.detail>1)statusBoss(c,w,q);
   hazardLife(c,w,q);warnMarks(c,s,q);impactMarks(c,q);
  }finally{c.restore()}
 }
 // The nine living hive rooms share a subdued, single-source amber/cyan
 // philosophy. Lighting is confined to the authored cavity; no full-screen
 // tint or glows, and approved PNGs are *never* edited or recolored.
 let hubCache=null,lastHubKey='',lastHubTick=-1;
 const roomCount=window.__AZ_HUB_NEST260?.rooms?.length||0;
 const C=document.createElement('canvas');C.width=W0;C.height=H0;
 const G2=C.getContext('2d',{alpha:true});G2.imageSmoothingEnabled=false;
 function roomOpen(r){return r.t===0||!!window.__AZ_QUEEN_NEST261?.roomOpen?.(r.id)||!!window.__AZ_HUB_NEST260?.showAll}
 function hubSignature(){return(window.__AZ_HUB_NEST260?.rooms||[]).map(r=>roomOpen(r)?(window.__AZ_HIVE_PROGRESS263?.level?.(r.id)||0):'x').join(':')}
 function hubPaint(s,q,key,tick){
  G2.clearRect(0,0,W0,H0);
  const rooms=window.__AZ_HUB_NEST260?.rooms||[],time=tick/8;
  for(let i=0;i<rooms.length;i++){
   const r=rooms[i];if(!roomOpen(r)||!finite(r.cx,r.cy))continue;
   const color=HIVE[r.id]||SEM.neutral.main,rx=clamp(r.rx-8,8,99),ry=clamp(r.ry-5,5,85);
   G2.save();G2.beginPath();G2.ellipse(Math.round(r.cx),Math.round(r.cy-1),rx,ry,0,0,TWO);G2.clip();
   const level=clamp(window.__AZ_HIVE_PROGRESS263?.level?.(r.id)||0,0,3);
   const pulse=q.still?0:(Math.sin(time*1.7+i*1.49)+1)*.5;
   // Anchor points illuminate the floor contact, not the entire room.
   const x=Math.round(r.cx),y=Math.round(r.floorY||r.cy+ry*.45);
   G2.globalAlpha=.17+.07*pulse;ellipse(G2,x,y-1,clamp(rx*.46,12,38),4,SEM.neutral.shadow,1,1);
   G2.globalAlpha=1;
   if(level>0){
    const n=q.detail===1?2:q.detail===2?3:4;
    for(let j=0;j<n;j++){
     const xx=x-26+j*16+((i%2)*3),yy=y-10-((i+j)%2)*6;
     G2.globalAlpha=.29+.15*pulse;
     poly(G2,xx,yy,2,2,color);poly(G2,xx+1,yy-2,1,1,'#f0e0bd');
    }
    G2.globalAlpha=1;
   }
   G2.restore();metrics.roomMarks++;
  }
 }
 function drawHub(c,s,q){
  if(!roomCount)return;const sig=hubSignature(),tick=q.still?0:Math.floor((s._nest?.t||s.t||0)*8),key=sig+':'+q.detail+':'+q.still;
  if(!hubCache||key!==lastHubKey||tick!==lastHubTick){hubPaint(s,q,sig,tick);lastHubKey=key;lastHubTick=tick;hubCache=true}
  c.save();try{c.imageSmoothingEnabled=false;c.globalCompositeOperation='source-over';c.drawImage(C,0,0)}finally{c.restore()}
 }
 function install(proto,name,callback){
  const original=proto.render;
  proto.render=function(c){
   const result=original.apply(this,arguments);
   if(disabled)return result;
   const t=performance.now();
   try{
    const q=quality();if(q.detail===1)metrics.lowFxFrames++;if(q.still)metrics.reducedMotionFrames++;
    callback(c,this,q);metrics.frames++;metrics[name]++;
   }catch(err){metrics.errors++;metrics.lastError=String(err?.message||err).slice(0,150)}
   metrics.renderMs+=performance.now()-t;metrics.samples++;
   return result;
  };
 }
 install(RunScene.prototype,'combat',drawCombat);
 install(HubScene.prototype,'hive',drawHub);
 function inspect(){return{...metrics,averageMs:metrics.samples?metrics.renderMs/metrics.samples:0,
  activeImpacts:hitEvents.length,rooms:roomCount,features:['real-damage-flash','telegraph-wedges','hazard-liveness','hero-ground-anchor','royal-silhouette','hive-local-light'],
  palette:Object.keys(SEM),disabled}};
 window.__AZ_ART_DIRECTION295={version:'29.5',enabled:!disabled,metrics,inspect,SEM,HIVE,quality,
  reset(){hitEvents.length=0;hubCache=null;lastHubKey='';lastHubTick=-1},
  testImpact(x,y,col='#ffd6a4'){remember(x,y,col,'strike')},
  clearImpacts(){hitEvents.length=0}};
})();
