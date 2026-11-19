'use strict';
/* ANT//ZERO v7.6 — Five-colony tactical combat layer.
 * Adapted from Claude ART4 mods/46_species_signature.js, preserving the v7.5
 * room faction system, projectile AI, hub, 7-layer campaign, save and art.
 * The original module is retained unmodified at reference/claude_art4/mods/.
 * Scope: five existing colony families; elite/caste/terrain expansions remain separate.
 */
(function(){
 const FAM={leaf:['잎꾼 방진','#b9da78','병정을 분리하면 방어 보정이 사라집니다'],jaw:['덫턱 반동 도약','#f3aa7f','물기 직후 뒤로 뛰어 착지합니다'],weave:['베짜기 실그물','#83e6c4','실 연결을 피하거나 대시로 통과하세요'],fire:['불개미 독성 잔류','#ff9970','처치한 불개미의 독 웅덩이를 피하세요'],army:['군대개미 행군','#e1c29d','예고된 행군 경로의 옆으로 회피하세요']};
 const stats={phalanxBlocks:0,jawHops:0,silkLinks:0,silkEntangles:0,venomPools:0,venomTouches:0,raidWarnings:0,raidUnits:0,saveRestores:0};
 const bounded=(v,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(v)?v:lo));
 const family=e=>e&&e.D&&e.D.family;
 const caste=e=>e&&e.D&&e.D.caste;
 const alive=e=>!!(e&&!e.dead&&e.spawnT<=0&&e.hp>0);
 const soldier=e=>['soldier','commander','general','lord','king','emperor'].includes(caste(e));
 const run=()=>G.sc instanceof RunScene&&G.sc.world?G.sc:null;
 const same=(w,e,f)=>alive(e)&&family(e)===f&&w.enemies.includes(e);
 const fxSafe=(fn)=>{try{fn()}catch(_){}};
 
 // Leaves: clustered soldier/commander castes gain partial protection.
 const originalHurt=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,angle,kb,options){
  const o=options||{},sc=run();
  if(sc&&!sc.training&&same(sc.world,this,'leaf')&&soldier(this)&&o.src!=='poison'){
   let n=0;for(const other of sc.world.enemies){if(other===this||!same(sc.world,other,'leaf')||!soldier(other))continue;
    if(Math.hypot(other.x-this.x,other.y-this.y)<=33&&++n===2)break;}
   if(n){d*=n===1?.80:.66;kb*=.6;this.__azShieldFlash=.28;stats.phalanxBlocks++;
    if(stats.phalanxBlocks%3===1)fxSafe(()=>FX.ring(this.x,this.y,this.r+5,'#bfdc83',.22,1));}
  }
  return originalHurt.call(this,d,angle,kb,o);
 };
 
 // Jaw: a readable post-bite hop, using primitive fields so live-run saves work.
 const originalUpdate=Enemy.prototype.update;
 Enemy.prototype.update=function(dt,w,p){
  if(this.__azHopT>0&&same(w,this,'jaw')&&w===run()?.world){
   const duration=.34,elapsed=duration-this.__azHopT;
   this.__azHopT=Math.max(0,this.__azHopT-dt);
   const phase=bounded((elapsed+dt)/duration,0,1);
   const x=this.__azHopX+Math.cos(this.__azHopA)*this.__azHopDistance*phase;
   const y=this.__azHopY+Math.sin(this.__azHopA)*this.__azHopDistance*phase;
   if(w.inside(x,y,8)){this.x=x;this.y=y;}
   this.__azHopLift=Math.sin(Math.PI*phase)*12;
   this.walk+=dt*17;this.flash=Math.max(0,(this.flash||0)-dt);
   this.invul=Math.max(0,(this.invul||0)-dt);
   this.cd=Math.max(.35,(this.cd||0)-dt);
   if(this.__azHopT<=0){this.__azHopLift=0;this.__azHopT=0;
    fxSafe(()=>FX.burst(this.x,this.y+3,4,['#fff1c8','#8c715b'],35,.28,1));}
   w.constrain(this);return;
  }
  const was=this.state;
  const r=originalUpdate.call(this,dt,w,p);
  if(w===run()?.world&&!this.dead&&this.spawnT<=0&&family(this)==='jaw'&&
     ['worker','soldier','commander'].includes(caste(this))&&was==='colony_wind'&&this.state==='chase'&&!(this.__azHopT>0)){
   const away=Math.atan2(this.y-p.y,this.x-p.x);
   this.__azHopT=.34;this.__azHopX=this.x;this.__azHopY=this.y;this.__azHopA=away;
   this.__azHopDistance=bounded(28+this.r*1.3,30,49);
   stats.jawHops++;
   fxSafe(()=>FX.ring(this.x,this.y,this.r*2,'#ffe6bb',.22,1));
  }
  return r;
 };
 const originalDraw=Enemy.prototype.draw;
 Enemy.prototype.draw=function(ctx){
  const lift=bounded(this.__azHopLift||0,0,12);
  if(lift>0){ctx.save();ctx.translate(0,-Math.round(lift));originalDraw.call(this,ctx);ctx.restore();}
  else originalDraw.call(this,ctx);
  if(lift>0)fxSafe(()=>Spr.shadow(ctx,this.x,this.y+this.r*.85,Math.max(3,this.r*.8),this.r*.35,.22));
  if((this.__azShieldFlash||0)>0&&alive(this)){
   this.__azShieldFlash=Math.max(0,this.__azShieldFlash-.018);
   ctx.save();ctx.strokeStyle='#d7ea7d';ctx.globalAlpha=.45;ctx.lineWidth=2;
   ctx.beginPath();ctx.arc(this.x,this.y,this.r+4,this.face-.95,this.face+.95);ctx.stroke();ctx.restore();
  }
 };
 
 // Fire: bounded persistent pools. Venom already ticks in the v7.5 Player.
 const originalDie=Enemy.prototype.die;
 Enemy.prototype.die=function(o){
  const was=this.dead,sc=run(),w=sc?.world;
  const pos={x:this.x,y:this.y},fam=family(this),ca=caste(this);
  const result=originalDie.call(this,o);
  if(!was&&this.dead&&sc&&!sc.training&&w===sc.world&&fam==='fire'&&
     ['worker','soldier','commander','general','lord','king','emperor'].includes(ca)){
   const pools=w.__azVenomPools=w.__azVenomPools||[];
   if(pools.length>=9)pools.shift();
   pools.push({x:pos.x,y:pos.y,r:ca==='worker'?13:ca==='soldier'?17:21,t:ca==='worker'?3.6:5.2,age:0});
   stats.venomPools++;
  }
  return result;
 };
 
 const SC=RunScene.prototype;
 const originalEnter=SC.enterNode;
 SC.enterNode=function(node,opts){const result=originalEnter.call(this,node,opts);
  this.__azRaidTimer=undefined;
  if(!this.training&&this.roomFactionCurve===1&&this.roomFamily&&FAM[this.roomFamily]&&node?.type==='combat'){
   const d=FAM[this.roomFamily];fxSafe(()=>HUD.say(d[0],d[1],d[2]));
  }
  return result;
 };
 
 // Weavers: each unit joins at most one nearest neighbour; links are recalculated
 // from live enemies, never saved as object references. Max 12 links/room.
 function updateSilk(w,p,dt){
  const list=[];for(const e of w.enemies){if(alive(e)&&family(e)==='weave'&&caste(e)!=='runt'){list.push(e);if(list.length>=20)break;}}
  const links=[];const joined=new Set();
  for(let i=0;i<list.length&&links.length<12;i++){
   if(joined.has(i))continue;
   let best=-1,bd=82;
   for(let j=i+1;j<list.length;j++){
    if(joined.has(j))continue;const d=Math.hypot(list[i].x-list[j].x,list[i].y-list[j].y);
    if(d<bd){bd=d;best=j;}}
   if(best>=0){links.push([list[i],list[best]]);joined.add(i);joined.add(best);}
  }
  w.__azSilk=links;
  if(!links.length)return;
  stats.silkLinks=Math.max(stats.silkLinks,links.length);
  p.__azSilkCd=Math.max(0,(p.__azSilkCd||0)-dt);
  if(p.dashT>0||p.__azSilkCd>0)return;
  for(const [a,b] of links){const vx=b.x-a.x,vy=b.y-a.y,l2=vx*vx+vy*vy||1;
   const t=bounded(((p.x-a.x)*vx+(p.y-a.y)*vy)/l2,0,1);
   if(Math.hypot(p.x-(a.x+vx*t),p.y-(a.y+vy*t))<p.r+2.7){
    p.tangleT=Math.max(p.tangleT||0,.85);p.__azSilkCd=1.15;stats.silkEntangles++;
    fxSafe(()=>{FX.ring(p.x,p.y,15,'#72ffe0',.28,1);FX.text(p.x,p.y-17,'실그물','#72ffe0');Sfx.play('deny');});
    break;
   }
  }
 }
 
 function warnRaid(sc,w,p){
  if(w.tele.length>=45)return false;
  const roomSeed=(sc.node?.seed||0)>>>0;
  const edge=w.randomEdge(.86),a=Math.atan2(p.y-edge.y,p.x-edge.x);
  const available=Math.min(5,Math.max(0,(sc.quota||0)-(sc.spawned||0)),Math.max(0,(sc.cap||38)-w.enemies.length));
  if(available<3)return false;
  w.tele.push({kind:'line',x:edge.x,y:edge.y,a,len:260,w:25,t:0,dur:1.25,col:'#e1bf8d',fn:()=>{
   if(sc.world!==w||sc.done||sc.cleared)return;
   let spawned=0;
   for(let i=0;i<available;i++){
    if(w.enemies.length>=sc.cap||sc.spawned>=sc.quota)break;
    const off=(i-(available-1)/2)*12;
    const x=edge.x+Math.cos(a+Math.PI/2)*off,y=edge.y+Math.sin(a+Math.PI/2)*off;
    if(!w.inside(x,y,7))continue;
    const e=sc.spawnEnemy(i===Math.floor(available/2)?'army_soldier':'army_worker',x,y);
    if(!e)continue;
    e.spawnT=0;e.__azRaidT=1.55;e.__azRaidA=a;e.__azRaidSpeed=155;e.__azRaidHit=false;
    sc.spawned++;spawned++;
   }
   stats.raidUnits+=spawned;
   fxSafe(()=>FX.shake=Math.max(FX.shake,2));
  }});
  stats.raidWarnings++;
  fxSafe(()=>{HUD.say('군대개미 행군 대열','#e1c29d','붉은 예고선의 측면으로 피하세요');Sfx.play('warn')});
  return true;
 }
 // Raid actors: straight sweeping pass; preserve cooldowns and primitive fields
 // across the existing RunState serialisation.
 const raidUpdate=Enemy.prototype.update;
 Enemy.prototype.update=function(dt,w,p){
  if(this.__azRaidT>0&&same(w,this,'army')&&w===run()?.world){
   this.__azRaidT=Math.max(0,this.__azRaidT-dt);
   const a=this.__azRaidA||0,s=this.__azRaidSpeed||155;
   this.x+=Math.cos(a)*s*dt;this.y+=Math.sin(a)*s*dt;
   this.face+=angDiff(this.face,a)*bounded(dt*14,0,1);this.walk+=dt*s*.14;this.lunge=.3;
   if(!this.__azRaidHit&&Math.hypot(p.x-this.x,p.y-this.y)<this.r+p.r+3){
    this.__azRaidHit=true;if(p.dashT<=0)p.hurt(this.dmg*.8,this.x,this.y);
   }
   if(w.inside(this.x,this.y,7))w.constrain(this);else this.__azRaidT=0;
   return;
  }
  return raidUpdate.call(this,dt,w,p);
 };
 
 const originalTick=SC.update;
 function tacticalTick(sc,realDt){
  const w=sc.world,p=sc.player;
  if(!w||!p||sc.done||sc.training||sc.cleared||UI.active||!sc.node)return;
  const dt=bounded(realDt||0,0,.05);
  if(dt<=0)return;
  const pools=w.__azVenomPools||[];
  for(let i=pools.length-1;i>=0;i--){const q=pools[i];q.t-=dt;q.age+=dt;
   if(q.t<=0){pools.splice(i,1);continue;}
   if(q.age>.5&&p.dashT<=0&&Math.hypot(p.x-q.x,(p.y-q.y)/.72)<q.r+p.r*.5){
    if((p.venomT||0)<.4)stats.venomTouches++;
    p.venomT=Math.max(p.venomT||0,1.1);
   }
  }
  updateSilk(w,p,dt);
  if(sc.roomFactionCurve===1&&sc.roomFamily==='army'&&sc.node.type==='combat'&&sc.layer>=2&&sc.spawned<sc.quota){
   if(sc.__azRaidTimer===undefined)sc.__azRaidTimer=7+((sc.node.seed||0)>>>0)%5;
   sc.__azRaidTimer-=dt;
   if(sc.__azRaidTimer<=0){sc.__azRaidTimer=22+((sc.node.seed||0)>>>0)%7;
    if(w.enemies.length<sc.cap-4)warnRaid(sc,w,p);}
  }
 }
 SC.update=function(dt){const result=originalTick.call(this,dt);tacticalTick(this,dt);return result;};
 
 // Draw in background, never hiding player, pickups, telegraphs or attack arcs.
 const originalBack=SC.drawBack;
 SC.drawBack=function(ctx){if(originalBack)originalBack.call(this,ctx);
  const w=this.world;if(!w)return;
  ctx.save();
  for(const q of w.__azVenomPools||[]){const alpha=bounded(q.t/1.2,0,1);
   ctx.globalAlpha=(q.age<.5?.13:.26)*alpha;ctx.fillStyle='#ff7a37';
   ctx.beginPath();ctx.ellipse(q.x,q.y,q.r,q.r*.72,0,0,TAU);ctx.fill();
   ctx.globalAlpha=.58*alpha;ctx.strokeStyle='#ffb46e';ctx.lineWidth=1;
   ctx.beginPath();ctx.ellipse(q.x,q.y,q.r,q.r*.72,0,0,TAU);ctx.stroke();}
  for(const [a,b] of w.__azSilk||[]){if(!alive(a)||!alive(b))continue;
   ctx.globalAlpha=.7;ctx.strokeStyle='#a5ffe6';ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
  ctx.restore();
 };
 
 // Existing v7.5 live run snapshot does not serialize world-level custom arrays.
 // Store only primitive, bounded pools; no callback, enemy pointer or UI object.
 const cap0=RunState.capture,rest0=RunState.restore;
 RunState.capture=function(sc){const data=cap0.call(this,sc),w=sc.world;
  data.azColonyTactics={version:1,raidTimer:Number.isFinite(sc.__azRaidTimer)?bounded(sc.__azRaidTimer,0,999):null,
   pools:(w.__azVenomPools||[]).slice(0,9).map(p=>({x:p.x,y:p.y,r:p.r,t:p.t,age:p.age}))};
  return data;
 };
 RunState.restore=function(sc,data){const ok=rest0.call(this,sc,data);if(!ok)return false;
  const c=data?.azColonyTactics,valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.r)&&Number.isFinite(p.t)&&Number.isFinite(p.age);
  sc.world.__azVenomPools=Array.isArray(c?.pools)?c.pools.filter(valid).slice(0,9).map(p=>({x:bounded(p.x,0,640),y:bounded(p.y,0,360),r:bounded(p.r,4,28),t:bounded(p.t,0,12),age:bounded(p.age,0,12)})):[];
  sc.__azRaidTimer=Number.isFinite(c?.raidTimer)?bounded(c.raidTimer,0,999):undefined;
  stats.saveRestores++;
  return true;
 };
 window.__AZ_SPECIES_TACTICS={version:'7.6',families:FAM,stats,tick:tacticalTick,warnRaid};
})();
