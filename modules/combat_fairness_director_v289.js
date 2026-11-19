'use strict';
/* ANT//ZERO v28.9 / F14 — Combat Fairness Director.
 * One room-level system. Never manufactures enemies, edits rewards/boss HP,
 * alters difficulty chosen by the player, or masks an already warned strike.
 * It arbitrates ordinary melee windups, caps chain-grab duration, and paces the
 * existing expedition director using measured health/hit/telegraph pressure.
 */
(()=>{
 if(window.__AZ_FAIR289)return;
 if(!window.__AZ_DIRECTOR190||!window.__AZ_ROSTER288||typeof RunState==='undefined')throw Error('F14 requires expedition director and F09');
 const VERSION='28.9-combat-fairness',clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
 const STANCES={recover:{name:'재정비',color:'#91ddd3',speed:1.28},steady:{name:'균형',color:'#c2d8d8',speed:1},surge:{name:'공세',color:'#f3cb87',speed:.84}};
 const ATTACK_STATES=new Set(['wind','pounce_wind','jump_wind','needle_wind','sand_wind','colony_wind','mb_wind_fan','mb_wind_ring','mb_wind_charge','mb_wind_lunge','mb_wind_slam','mb_wind_silk','mb_wind_call','aim','charge']);
 const stats={rooms:0,restores:0,snapshots:0,meleeStarted:0,meleeDeferred:0,pressureChanges:0,spawnIntervals:0,denseDeferrals:0,grabs:0,grabsStacked:0,grabResists:0,escapes:0,damageHits:0,telegraphDelays:0,lightweightFrames:0};
 const empty=sc=>({version:1,roomId:String(sc.node?.id??''),seed:Number(sc.node?.seed)||0,stance:'steady',assessment:0,stability:0,quiet:0,time:0,events:0,lastHit:-99,lastGrab:-99,grabs:0,grabLeft:0,escapeLock:0,lastWarning:-99,roomHits:sc.roomHits||0,spawnMultiplier:1});
 const active=sc=>!!(sc&&sc.world&&sc.player&&sc.node&&['combat','elite','midboss','boss'].includes(sc.node.type)&&!sc.training&&!sc.done&&!sc.cleared);
 function state(sc){if(!sc?.node)return null;const id=String(sc.node.id??''),seed=Number(sc.node.seed)||0;
  if(!sc.__azFair289||sc.__azFair289.roomId!==id||sc.__azFair289.seed!==seed)sc.__azFair289=empty(sc);
  return sc.__azFair289;
 }
 function sanitize(q,sc){const out=empty(sc);if(q?.version!==1||String(q.roomId)!==out.roomId||Number(q.seed)!==out.seed)return out;
  out.stance=STANCES[q.stance]?q.stance:'steady';out.assessment=clamp(q.assessment,0,8);out.stability=clamp(q.stability,0,60);
  out.quiet=clamp(q.quiet,0,45);out.time=clamp(q.time,0,7200);out.events=Math.floor(clamp(q.events,0,1000));out.lastHit=clamp(q.lastHit,-99,out.time);
  out.lastGrab=clamp(q.lastGrab,-99,out.time);out.grabs=Math.floor(clamp(q.grabs,0,3));out.grabLeft=clamp(q.grabLeft,0,3.4);
  out.escapeLock=clamp(q.escapeLock,0,2);out.lastWarning=clamp(q.lastWarning,-99,out.time);out.roomHits=Math.floor(clamp(q.roomHits,0,5000));
  out.spawnMultiplier=STANCES[out.stance].speed;return out;
 }
 function pack(s){return {version:1,roomId:s.roomId,seed:s.seed,stance:s.stance,assessment:s.assessment,stability:s.stability,quiet:s.quiet,time:s.time,events:s.events,lastHit:s.lastHit,lastGrab:s.lastGrab,grabs:s.grabs,grabLeft:s.grabLeft,escapeLock:s.escapeLock,lastWarning:s.lastWarning,roomHits:s.roomHits,spawnMultiplier:s.spawnMultiplier}}
 function attackLimit(sc){const s=state(sc),boss=sc.node.type==='boss'||sc.node.type==='midboss';return Math.max(2,(sc.hard?4:3)+(s?.stance==='surge'?1:0)-(s?.stance==='recover'?1:0)-(boss?0:0));}
 function occupied(sc,subject){const w=sc.world,p=sc.player;let n=0;
  for(const e of w.enemies){if(e===subject||e.dead||e.spawnT>0||Math.abs(e.x-p.x)>130||Math.abs(e.y-p.y)>120)continue;
   if(e.wind>0||ATTACK_STATES.has(e.state)&&e.st>0)n++;
  }return n;
 }
 function setStance(sc,stance){const s=state(sc);if(!s||s.stance===stance)return;
  s.stance=stance;s.spawnMultiplier=STANCES[stance].speed;s.events++;stats.pressureChanges++;
  if(s.time-s.lastWarning>11&&sc.node?.type==='combat'){
   s.lastWarning=s.time;try{HUD.say('전장 지휘 · '+STANCES[stance].name,STANCES[stance].color,
     stance==='recover'?'전열 밀집 억제 · 동시 교전 감소':stance==='surge'?'전열이 정돈되었습니다 · 적 증원 간격 단축':'적 증원 간격 정상화')}catch(_){ }
  }
 }
 function assess(sc,dt){if(!active(sc)||UI.active)return;const s=state(sc),p=sc.player,w=sc.world;
  dt=clamp(dt,0,.1);s.time=Math.min(7200,s.time+dt);s.assessment+=dt;s.escapeLock=Math.max(0,s.escapeLock-dt);
  s.grabLeft=Math.max(0,s.grabLeft-dt);if(s.grabLeft===0&&s.grabs)s.grabs=0;
  if(s.time-s.lastHit>5)s.quiet=Math.min(45,s.quiet+dt);else s.quiet=0;
  if(s.assessment<3)return;s.assessment=0;
  const hp=clamp(p.hp/Math.max(1,p.maxhp),0,1),hits=sc.roomHits||0,addedHits=Math.max(0,hits-s.roomHits);
  s.roomHits=hits;const projectiles=w.projs?.length||0,warnings=w.tele?.length||0,alive=w.enemies?.length||0;
  let next='steady';
  if(sc.node.type==='combat'){
   if((hp<.37&&(hits>=1||alive>=13))||(hp<.53&&(addedHits>=2||s.grabs>=2))||
       (hp<.6&&projectiles>=64&&warnings>=6))next='recover';
   else if(hp>.86&&s.quiet>=11&&(sc.roomKills||0)>=12&&projectiles<38&&warnings<5)next='surge';
  }
  if(next===s.stance)s.stability=0;
  else {s.stability+=3;const threshold=next==='recover'?3:next==='surge'?6:9;
   if(s.stability>=threshold){s.stability=0;setStance(sc,next)}}
 }
 const melee0=Enemy.prototype.melee;
 Enemy.prototype.melee=function(dt,p,reach,spd){const sc=G.sc;
  if(active(sc)&&sc.player===p&&sc.world.enemies.includes(this)&&this.wind<=0&&this.atkT<=0&&this.spawnT<=0&&
   Math.hypot(this.x-p.x,this.y-p.y)<reach+p.r&&this.stun<=0){
   if(occupied(sc,this)>=attackLimit(sc)){
    // Preserve a complete subsequent windup and warning; never silently deal delayed damage.
    const jitter=(Math.abs(Math.round(this.x*7+this.y*11))%4)*.055;
    this.atkT=.19+jitter;this.wind=0;stats.meleeDeferred++;
    if(this.steer&&Math.hypot(this.x-p.x,this.y-p.y)>9){const sign=(Math.round(this.x+this.y)&1)?1:-1;
     this.steer(Math.min(.035,dt),p.x+sign*22,p.y-sign*16,spd*.55)}
    return;
   }stats.meleeStarted++;
  }
  return melee0.apply(this,arguments);
 };
 // Additional pressure valve for ordinary special attacks. Bosses and pre-warned
 // enemy states are NEVER interrupted; new low-rank attacks wait until existing
 // marked danger zones resolve. This keeps boss cues readable in large swarms.
 const enemyUpdate0=Enemy.prototype.update;
 Enemy.prototype.update=function(dt,w,p){const sc=G.sc;
  if(active(sc)&&sc.player===p&&sc.world===w&&this.spawnT<=0&&!this.dead&&this.stun<=0&&this.state==='chase'&&
   !this.D?.eliteGate&&!this.D?.rankMidboss&&this.D?.caste!=='queen'&&
   Math.abs(this.x-p.x)<210&&Math.abs(this.y-p.y)<165&&
   (w.tele?.length||0)>=(sc.hard?9:7)){
   if((this.atkT||0)<.25)this.atkT=.25;
   if((this.cd||0)<.25)this.cd=.25;
   stats.telegraphDelays++;
  }
  return enemyUpdate0.apply(this,arguments);
 };
 const hurt0=Player.prototype.hurt;
 Player.prototype.hurt=function(d,x,y){const ok=hurt0.apply(this,arguments),sc=G.sc;
  if(ok&&active(sc)&&sc.player===this){const s=state(sc);s.lastHit=s.time;s.quiet=0;stats.damageHits++;}
  return ok;
 };
 // A prototype property observes all native colony status attacks. Only a NEW
 // or stronger application counts; the original per-frame timer decrement does not.
 Object.defineProperty(Player.prototype,'tangleT',{configurable:true,
  get(){return Number(this.__azTangleRaw289)||0},
  set(value){const next=clamp(value,0,8),old=Number(this.__azTangleRaw289)||0,sc=G.sc;
   this.__azTangleRaw289=next;
   if(window.__azFair289Restoring||!active(sc)||sc.player!==this)return;
   const s=state(sc);
   if(s.escapeLock>0&&next>old+.045){this.__azTangleRaw289=old;stats.grabResists++;return}
   if(next<.34||next<=old+.045||s.time-s.lastGrab<.34)return;
   s.grabs=Math.min(3,(s.grabLeft>0?s.grabs:0)+1);
   s.grabLeft=Math.min(3.2,Math.max(next,s.grabs===1?1.0:s.grabs===2?1.65:2.25));
   s.lastGrab=s.time;stats.grabs++;if(s.grabs>1)stats.grabsStacked++;
   this.__azTangleRaw289=Math.min(3.2,Math.max(next,s.grabLeft));
   if(s.grabs>=2){try{FX.ring(this.x,this.y,16+s.grabs*5,s.grabs>=3?'#ef9b84':'#e3c487',.26,1)}catch(_){}}
  }
 });
 const playerUpdate0=Player.prototype.update;
 Player.prototype.update=function(dt,w,mode){const sc=G.sc,s=active(sc)&&sc.player===this?state(sc):null;
  const priorDash=this.dashT||0;
  let speed=1;
  if(s&&this.tangleT>0){speed=s.grabs>=3?.77:s.grabs===2?.94:1.08;}
  const originalSpeed=this.m?.spd;
  if(originalSpeed!==undefined&&speed!==1)this.m.spd=originalSpeed*speed;
  let out;try{out=playerUpdate0.apply(this,arguments)}finally{if(originalSpeed!==undefined)this.m.spd=originalSpeed;}
  if(s&&priorDash<=0&&this.dashT>0&&s.grabs>0){
   s.grabs=Math.max(0,s.grabs-2);s.grabLeft=s.grabs?.3:0;s.escapeLock=.45;
   window.__azFair289Restoring=true;try{this.tangleT=s.grabs?Math.min(this.tangleT,.30):0}finally{window.__azFair289Restoring=false;}
   stats.escapes++;try{FX.ring(this.x,this.y,27,'#8eeadf',.28,2);HUD.say('포획 탈출','#8eeadf','회피 돌진으로 결박 해제')}catch(_){ }
  }
  return out;
 };
 // Versioned per-room lifecycle. No cross-room attacker or capture state leaks.
 const node0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opt){const ret=node0.apply(this,arguments);
  this.__azFair289=empty(this);if(this.player&&!opt?.resume){window.__azFair289Restoring=true;
   try{this.player.tangleT=0}finally{window.__azFair289Restoring=false;}}
  stats.rooms++;return ret;
 };
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(rdt){const valid=active(this)&&!UI.active,s=valid?state(this):null;
  if(valid){assess(this,Math.min(.1,rdt*(this.timeScale||1)));
   if(s.stance==='recover'&&this.node.type==='combat'&&this.spawnT<=.02){
    const w=this.world,alive=w.enemies.filter(e=>!e.dead).length;
    if(alive>=Math.max(12,Math.floor(this.cap*.42))){this.spawnT=.34;stats.denseDeferrals++;}
   }
  }
  const before=this.spawned||0;const ret=update0.apply(this,arguments);
  if(valid&&s&&this.world&&this.node.type==='combat'&&!this.cleared&&(this.spawned||0)>before){
   this.spawnT=clamp(this.spawnT*s.spawnMultiplier,.18,6.5);stats.spawnIntervals++;
  }
  stats.lightweightFrames++;return ret;
 };
 const capture0=RunState.capture;
 RunState.capture=function(sc){const snap=capture0.apply(this,arguments);
  if(snap&&sc?.node){snap.globals=snap.globals||{};snap.globals.combatFairF14=pack(state(sc));stats.snapshots++;}
  return snap;
 };
 const restore0=RunState.restore;
 RunState.restore=function(sc,snap){window.__azFair289Restoring=true;let ok;
  try{ok=restore0.apply(this,arguments)}finally{window.__azFair289Restoring=false}
  if(ok&&sc?.node){sc.__azFair289=sanitize(snap?.globals?.combatFairF14,sc);
   const st=sc.__azFair289;if(sc.player){sc.player.__azTangleRaw289=clamp(Math.max(sc.player.tangleT,st.grabLeft),0,3.2)}
   stats.restores++;
  }return ok;
 };
 const hud0=RunScene.prototype.hud;
 RunScene.prototype.hud=function(c){const ret=hud0.apply(this,arguments),s=this.__azFair289;
  if(!s||this.done||this.cleared||!this.player)return ret;
  if(this.node?.type==='combat')T(c,'전장 '+STANCES[s.stance].name+' · 동시 공격 '+attackLimit(this),1018,172,{s:12,c:STANCES[s.stance].color,b:false});
  if(s.grabs>0&&s.grabLeft>0){const label='결박 '+['','Ⅰ','Ⅱ','Ⅲ'][s.grabs]+' · 대시 탈출';
   T(c,label,26,278,{s:14,c:s.grabs>=3?'#f2a391':'#dfcd96',b:false});}
  return ret;
 };
 const inspect=sc=>{const s=state(sc);return {version:VERSION,room:sc?.node?.type,stance:s?.stance,cap:active(sc)?attackLimit(sc):0,occupied:active(sc)?occupied(sc,null):0,
  capture:s?{stacks:s.grabs,remaining:s.grabLeft,escapeLock:s.escapeLock}:null,spawnFactor:s?.spawnMultiplier,stats:{...stats}}};
 window.__AZ_FAIR289={version:VERSION,stats,STANCES,active,state,pack,sanitize,inspect,attackLimit,occupied,assess,setStance};
})();
