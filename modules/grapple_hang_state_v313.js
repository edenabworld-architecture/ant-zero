'use strict';
/* ANT//ZERO v30.13 — I09/J26: one authoritative, room-scoped grapple/hang
 * interaction. This extends the already telegraphed v23.1 grapple: a successful
 * bite becomes a finite, counterable state machine instead of a short slow.
 * No new reward/HP/geometry/art-save contract and no unmarked teleport.
 */
(()=>{
 if(window.__AZ_GRAPPLE313)return;
 if(!window.__AZ_FLOW231||!window.__AZ_FAIR289||typeof RunState==='undefined')throw Error('I09/J26 requires existing grab/anti-stack directors');
 const VERSION='30.13-grapple-hang';
 const clamp=(x,lo,hi)=>Number.isFinite(+x)?Math.max(lo,Math.min(hi,+x)):lo;
 const MODES=Object.freeze({
  bite:{name:'턱 물기',color:'#f9b887',hold:2.15,damage:.22,escape:3,offset:13},
  drag:{name:'끌고 가기',color:'#f2cd98',hold:2.65,damage:.17,escape:3,offset:17},
  hang:{name:'실매달림',color:'#91dce2',hold:2.85,damage:.14,escape:4,offset:19}
 });
 const stats={captures:0,byMode:{bite:0,drag:0,hang:0},ticks:0,bites:0,dragSteps:0,counterHits:0,manualEscapes:0,dashEscapes:0,expired:0,interrupted:0,roomCancels:0,restores:0,invalidRestores:0,saveCaptures:0,draws:0,pauses:0};
 const active=sc=>!!(sc&&sc.world&&sc.player&&sc.node&&!sc.training&&!sc.done&&!sc.cleared&&G.sc===sc&&!UI.active);
 const sameRoom=(sc,z)=>!!(z&&String(sc?.node?.id??'')===z.roomId&&Number(sc?.node?.seed||0)===z.seed&&sc.world===z.world);
 function chooseMode(e){const s=(String(e?.type||'')+' '+String(e?.D?.family||'')+' '+String(e?.D?.name||'')).toLowerCase();
  if(/weav|silk|web|spinner|ghost|유령|베짜|거미|비단|실개미/.test(s))return 'hang';
  if(/trap|bulldog|army|driver|legion|jaw|덫턱|군대|투견|턱/.test(s))return 'drag';
  // Midboss guardians can also perform either native telegraphed technique.
  const code=(Math.abs([...s].reduce((n,ch)=>Math.imul(n,31)+ch.charCodeAt(0)|0,0))%6);
  return code===0?'hang':code<3?'drag':'bite';
 }
 function owner(sc,z){if(!sameRoom(sc,z))return null;const e=z.enemyRef&&sc.world.enemies?.includes(z.enemyRef)?z.enemyRef:sc.world.enemies?.[z.enemyIndex];
  return e&&!e.dead&&e.spawnT<=0&&e.type===z.enemyType?e:null;
 }
 function fresh(sc,e){const mode=chooseMode(e),m=MODES[mode];return {
  version:1,roomId:String(sc.node?.id??''),seed:Number(sc.node?.seed)||0,world:sc.world,enemyRef:e,
  enemyIndex:sc.world.enemies.indexOf(e),enemyType:e.type,mode,phase:'gripped',left:m.hold,
  biteClock:.78,escapePoints:0,stagger:0,createdAt:clamp(sc.clock,0,1e7),cueClock:0
 }}
 function clear(sc,reason='expired',silent=false){const z=sc?.__azHold313;if(!z)return false;
  const e=owner(sc,z);if(e)e.__azHold313=false;
  sc.__azHold313=null;
  sc.__azHoldResist313=reason==='room'?0:1.45;
  const fair=sc.__azFair289;if(fair){fair.grabs=0;fair.grabLeft=0;fair.escapeLock=reason==='room'?0:.45;}
  const p=sc.player;
  if(p){p.__azLatchT=0;p.__azHangVisual313=0;
   window.__azFair289Restoring=true;
   try{p.tangleT=Math.min(p.tangleT||0,reason==='room'?0:.18)}finally{window.__azFair289Restoring=false}
  }
  if(reason==='dash'){stats.dashEscapes++;if(!silent)try{FX.ring(p.x,p.y,25,'#8cebe7',.28,2);HUD.say('물기 탈출','#8cebe7','대시로 붙잡힌 상태 해제')}catch(_){}}
  else if(reason==='manual'){stats.manualEscapes++;if(!silent)try{FX.ring(p.x,p.y,22,'#f8e0a0',.24,2);HUD.say('자력 탈출','#f8e0a0','E 연타로 결박 해제')}catch(_){}}
  else if(reason==='stagger'){stats.interrupted++;if(!silent)try{FX.ring(p.x,p.y,27,'#ffe9a0',.32,2);HUD.say('포획 해제','#ffe9a0','적이 경직되어 탈출했습니다')}catch(_){}}
  else if(reason==='room')stats.roomCancels++;
  else stats.expired++;
  return true;
 }
 function attach(sc,e){if(!active(sc)||sc.__azHold313||sc.__azHoldResist313>0||sc.world.enemies.indexOf(e)<0||e.dead)return false;
  const p=sc.player;if(p.dashT>0||p.hp<=0||!Number.isFinite(e.dmg))return false;
  const z=fresh(sc,e),mode=MODES[z.mode];sc.__azHold313=z;e.__azHold313=true;
  p.__azLatchT=clamp(mode.hold,1,3);p.__azHangVisual313=z.mode==='hang'?9:0;
  stats.captures++;stats.byMode[z.mode]++;
  try{HUD.say(mode.name,mode.color,'대시 또는 E 연타 탈출 · 적을 공격해 끊기');FX.ring(p.x,p.y,21,mode.color,.34,2)}catch(_){ }
  return true;
 }
 function moveHeld(sc,z,e,dt){const p=sc.player,m=MODES[z.mode];if(z.mode==='bite')return;
  // Move only a tiny step towards the captor; never bypass walls or safe paths.
  const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);if(d<m.offset+2||d>74)return;
  const step=Math.min((d-m.offset)*.16,dt*(z.mode==='hang'?20:34),1.3);
  const tx=p.x+dx/d*step,ty=p.y+dy/d*step;
  if(sc.world.inside(tx,ty,p.r+2)&&sc.world.los(p.x,p.y,tx,ty)){
   p.x=tx;p.y=ty;sc.world.constrain(p);stats.dragSteps++;
  }
 }
 function tick(sc,dt){const z=sc.__azHold313;if(!z)return;
  if(!active(sc)){if(!UI.active)clear(sc,'room',true);else stats.pauses++;return;}
  const e=owner(sc,z),p=sc.player;
  if(!e||p.hp<=0||e.stun>.33||Math.hypot(e.x-p.x,e.y-p.y)>86){clear(sc,'stagger');return;}
  const m=MODES[z.mode],delta=clamp(dt,0,.1);z.left=Math.max(0,z.left-delta);z.biteClock-=delta;z.cueClock+=delta;
  // Existing dash has full priority over grapples, including the historical latch.
  if(p.dashT>0){clear(sc,'dash');return;}
  // E presses are edge-triggered and cannot auto-escape just by holding the key.
  if(Input.hit('KeyE')||Input.hit('Enter')){z.escapePoints++;z.left=Math.max(0,z.left-.2);
   try{FX.ring(p.x,p.y,14,'#f8d79b',.14,1)}catch(_){ }
   if(z.escapePoints>=m.escape){clear(sc,'manual');return;}
  }
  if(z.stagger>=2){clear(sc,'stagger');return;}
  if(z.left<=0){clear(sc,'expired');return;}
  // Use the native latch flag to preserve all legacy slow/escape interactions.
  p.__azLatchT=Math.max(p.__azLatchT||0,Math.min(z.left,.32));
  p.__azHangVisual313=z.mode==='hang'?Math.min(10,(z.left/.4)*10):0;
  moveHeld(sc,z,e,delta);
  if(z.biteClock<=0){z.biteClock=.8;
   // Damage respects native invulnerability and player mitigation; no unfair
   // periodic damage is applied after the room changes or during an open menu.
   if(p.inv<=0&&p.dashT<=0&&p.hurt(Math.max(1,e.dmg*m.damage),e.x,e.y))stats.bites++;
  }
  stats.ticks++;
 }
 const enemyUpdate0=Enemy.prototype.update;
 Enemy.prototype.update=function(dt,w,p){const previous=p?.__azLatchT||0;
  const out=enemyUpdate0.apply(this,arguments),sc=G.sc;
  if(active(sc)&&sc.player===p&&sc.world===w&&this.spawnT<=0&&!this.dead&&p.__azLatchT>previous+.2&&
    this.__azGrappleWind===0&&p.inv>0&&Math.hypot(p.x-this.x,p.y-this.y)<this.r+p.r+24){
   if(sc.__azHold313){p.__azLatchT=Math.min(p.__azLatchT,sc.__azHold313.left)}
   else attach(sc,this);
  }
  return out;
 };
 const enemyHurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,ang,kb,detail){const sc=G.sc,z=sc?.__azHold313;
  const attached=!!(z&&owner(sc,z)===this),before=this.hp;
  const out=enemyHurt0.apply(this,arguments);
  if(attached&&sc.__azHold313===z&&this.hp<before){z.stagger+=(detail?.src==='bite'||detail?.src==='proj'?1:1);
   stats.counterHits++;if(this.dead||this.stun>.33||z.stagger>=2)clear(sc,'stagger');}
  return out;
 };
 const playerUpdate0=Player.prototype.update;
 Player.prototype.update=function(dt,w,mode){const sc=G.sc,z=sc?.__azHold313,held=mode==='run'&&active(sc)&&z&&owner(sc,z);
  const oldSpd=this.m?.spd,priorDash=this.dashT||0;
  if(held&&Number.isFinite(oldSpd))this.m.spd=oldSpd*(z.mode==='hang'?.08:z.mode==='drag'?.26:.38);
  let ret;
  try{ret=playerUpdate0.apply(this,arguments)}finally{if(held&&Number.isFinite(oldSpd))this.m.spd=oldSpd;}
  if(held&&priorDash<=0&&this.dashT>0)clear(sc,'dash');
  return ret;
 };
 const runUpdate0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const z=this.__azHold313;const before=!!UI.active;
  // A successful native bite triggers a brief hit-stop. Buffer a real input
  // pressed during that frozen frame; otherwise a perfectly timed escape is
  // thrown away when Input.endFrame clears the pressed edge.
  if(z&&!before&&FX.hitstop>0){
   if(Input.dash())z.bufferDash=true;
   if(Input.hit('KeyE')||Input.hit('Enter'))z.bufferStruggle=true;
  }
  if(z&&!before&&FX.hitstop<=0){
   if(z.bufferDash){if(this.player?.dashCD<=0)Input.pressed.Space=true;z.bufferDash=false;}
   if(z.bufferStruggle){Input.pressed.KeyE=true;z.bufferStruggle=false;}
  }
  const out=runUpdate0.apply(this,arguments);
  if(this.__azHoldResist313>0&&!before&&!UI.active)this.__azHoldResist313=Math.max(0,this.__azHoldResist313-clamp(dt,0,.1));
  if(z&&this.__azHold313===z){if(before||UI.active)stats.pauses++;else tick(this,dt*(this.timeScale||1));}
  return out;
 };
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opt){if(this.__azHold313)clear(this,'room',true);
  const out=enter0.apply(this,arguments);this.__azHold313=null;this.__azHoldResist313=0;
  if(this.player){this.player.__azLatchT=0;this.player.__azHangVisual313=0;}
  return out;
 };
 const capture0=RunState.capture;
 RunState.capture=function(sc){const q=capture0.apply(this,arguments),z=sc?.__azHold313;
  if(q?.globals){q.globals.grapple313=z&&owner(sc,z)?{
   version:1,roomId:z.roomId,seed:z.seed,enemyIndex:sc.world.enemies.indexOf(owner(sc,z)),enemyType:z.enemyType,
   mode:z.mode,left:clamp(z.left,0,3),biteClock:clamp(z.biteClock,0,2),escapePoints:clamp(z.escapePoints,0,4),stagger:clamp(z.stagger,0,2)
  }:null;stats.saveCaptures++;}
  return q;
 };
 const restore0=RunState.restore;
 RunState.restore=function(sc,q){const out=restore0.apply(this,arguments);if(!out)return out;
  sc.__azHold313=null;sc.__azHoldResist313=0;for(const enemy of sc.world?.enemies||[])enemy.__azHold313=false;
  const data=q?.globals?.grapple313;
  if(!data)return out;
  const e=sc.world?.enemies?.[data.enemyIndex],p=sc.player;
  if(data.version!==1||String(data.roomId)!==String(sc.node?.id??'')||Number(data.seed)!==Number(sc.node?.seed||0)||!MODES[data.mode]||
   !e||e.type!==data.enemyType||e.dead||e.spawnT>0||!p||Math.hypot(e.x-p.x,e.y-p.y)>86){
   stats.invalidRestores++;if(p)p.__azLatchT=0;return out;
  }
  const m=MODES[data.mode];sc.__azHold313={version:1,roomId:String(data.roomId),seed:Number(data.seed),world:sc.world,enemyRef:e,
   enemyIndex:data.enemyIndex,enemyType:e.type,mode:data.mode,phase:'gripped',left:clamp(data.left,.1,m.hold),
   biteClock:clamp(data.biteClock,0,2),escapePoints:clamp(data.escapePoints,0,m.escape-1),stagger:clamp(data.stagger,0,1),createdAt:clamp(sc.clock,0,1e7),cueClock:0};
  e.__azHold313=true;p.__azLatchT=Math.min(sc.__azHold313.left,.35);stats.restores++;return out;
 };
 const draw0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(c){const ret=draw0.apply(this,arguments),z=this.__azHold313,e=owner(this,z);
  if(!e||this.done||this.cleared)return ret;
  const p=this.player,m=MODES[z.mode],ratio=clamp(z.left/m.hold,0,1),pulse=.65+.2*Math.sin((this.clock||0)*14);
  c.save();c.strokeStyle=m.color;c.globalAlpha=pulse;c.lineWidth=z.mode==='hang'?2:1.5;
  c.setLineDash(z.mode==='hang'?[4,3]:[3,2]);c.beginPath();c.moveTo(e.x,e.y-3);c.lineTo(p.x,p.y-(z.mode==='hang'?10:3));c.stroke();c.setLineDash([]);
  c.fillStyle='rgba(10,15,24,.86)';c.fillRect(Math.round(p.x-29),Math.round(p.y-34),58,6);
  c.fillStyle=m.color;c.fillRect(Math.round(p.x-28),Math.round(p.y-33),Math.round(56*ratio),4);
  T(c,`${m.name} · E ${z.escapePoints}/${m.escape}`,p.x,p.y-42,{s:10,c:m.color,a:'center'});
  if(z.mode==='hang'){c.strokeStyle=m.color;c.lineWidth=1;c.beginPath();c.arc(p.x,p.y-8,12,Math.PI,TAU);c.stroke()}
  c.restore();stats.draws++;return ret;
 };
 const hud0=RunScene.prototype.hud;
 RunScene.prototype.hud=function(c){const ret=hud0.apply(this,arguments),z=this.__azHold313;
  if(z&&owner(this,z)&&!this.done){const m=MODES[z.mode];T(c,`${m.name} · 대시 또는 E 연타 (${z.escapePoints}/${m.escape})`,23,304,{s:14,c:m.color,b:false});}
  return ret;
 };
 const inspect=sc=>{const z=sc?.__azHold313;return z?{mode:z.mode,phase:z.phase,left:z.left,escapePoints:z.escapePoints,stagger:z.stagger,enemyType:z.enemyType,room:z.roomId}:null;};
 window.__AZ_GRAPPLE313=Object.freeze({version:VERSION,MODES,stats,attach,clear,tick,inspect,chooseMode});
})();
