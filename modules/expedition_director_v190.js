'use strict';
/* ANT//ZERO v19.0 — EXPEDITION DIRECTOR / COLONY WARFARE
 * One-authority combat chamber pacing. Existing 5 campaign families, 17 castes,
 * species AI, projectiles, warning shapes, save format and pixel assets remain intact.
 * No hidden damage buffs, no enemy teleportation, no forced boss manipulation.
 */
(function(){
 const VERSION='19.0-expedition-director';
 const PHASES=Object.freeze([
  {key:'scout',name:'탐색',start:0,cap:16,interval:1.15,squad:2,color:'#99b5ac'},
  {key:'press',name:'군체 압박',start:.16,cap:25,interval:.78,squad:3,color:'#d9ba79'},
  {key:'crisis',name:'정예 위기',start:.39,cap:30,interval:.52,squad:4,color:'#ed907c'},
  {key:'breath',name:'재정비',start:.62,cap:14,interval:1.55,squad:2,color:'#83ceb8'},
  {key:'climax',name:'마지막 공세',start:.76,cap:27,interval:.64,squad:4,color:'#f2b17c'}
 ]);
 const PLAN={leaf:{name:'잎꾼 방진',front:2,flanks:0,color:'#b9da78'},
  weave:{name:'베짜기 포위',front:1,flanks:2,color:'#83e6c4'},
  jaw:{name:'덫턱 양익 돌격',front:1,flanks:2,color:'#f3aa7f'},
  fire:{name:'불개미 교란',front:1,flanks:2,color:'#ff9970'},
  army:{name:'군대개미 일제 전진',front:2,flanks:1,color:'#e1c29d'}};
 const telemetry=[];
 const stats={rooms:0,phaseChanges:0,squads:0,squadUnits:0,leaderLosses:0,pressureDeferrals:0,burstLimited:0,budgetDeferrals:0,legacyRestores:0,checkpointRestores:0,spawnFailures:0,completed:0,orders:0,guardBlocks:0,tacticalShots:0};
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,Number.isFinite(Number(v))?Number(v):min));
 const eligible=sc=>sc&&sc.world&&sc.node?.type==='combat'&&!sc.training&&sc.roomFactionCurve===1;
 const seedOf=sc=>((Number(sc.node?.seed)||0) ^ ((sc.layer+1)*2654435761) ^ 0x19d19ec7)|0;
 const next=(sc,salt=0)=>{const st=sc.__azDir190;const value=mulberry32((st.seed ^ Math.imul(++st.serial,0x45d9f3b) ^ salt)|0)();return value};
 function fresh(sc){return{seed:seedOf(sc),serial:0,phase:0,squadSerial:0,clock:0,lastPhaseAt:0,stalls:0,notified:-1,active:1,orderGlobalT:1.8}}
 function get(sc){if(!sc.__azDir190||sc.__azDir190.seed!==seedOf(sc))sc.__azDir190=fresh(sc);return sc.__azDir190}
 function phaseFor(sc){const p=clamp((sc.roomKills||0)/Math.max(1,sc.quota||1),0,1);let k=0;for(let i=1;i<PHASES.length;i++)if(p>=PHASES[i].start)k=i;return k}
 function describe(sc){const s=get(sc),p=PHASES[s.phase];return {phase:p.key,name:p.name,squad:PLAN[sc.roomFamily]?.name,progress:Math.round(100*(sc.roomKills||0)/Math.max(1,sc.quota||1))}}
 function threat(sc){const w=sc.world;let weight=0,medics=0,leaders=0;
  for(const e of w.enemies){if(e.dead)continue;const k=e.D?.hierarchyRank||e.D?.caste||'';
   weight+=e.D?.rankNoble||e.D?.rankGeneral?3.1:['captain','commander','centurion','champion'].includes(k)?2.1:e.D?.eliteGate?2.8:1;
   if(k==='maid'||e.D?.royalSupport)medics++;if(e.azDirRole==='leader')leaders++;
  }
  return {weight,alive:w.enemies.length,bullets:w.projs?.length||0,warnings:w.tele?.length||0,medics,leaders};
 }
 function budget(sc,phase){const p=PHASES[phase],t=threat(sc),hpRatio=clamp(sc.player.hp/Math.max(1,sc.player.maxhp),0,1);
  // Skill-aware pacing affects spawn delay only. It never edits enemy damage,
  // player HP, loot, collision, hitboxes, AI attacks, or current boss power.
  const struggle=(hpRatio<.32&&sc.roomHits>=3)?0.88:1;
  const mastery=(hpRatio>.85&&(sc.roomHits||0)===0&&(sc.roomKills||0)>18)?1.065:1;
  const softCap=Math.min(sc.cap,Math.round((p.cap+sc.layer*2.8)*(sc.hard?1.14:1)*struggle*mastery));
  const bulletCap=sc.hard?114:94,warningCap=9;
  const overloaded=t.alive>=sc.cap||t.weight>=softCap||t.bullets>=bulletCap||t.warnings>=warningCap||t.medics>=3&&phase===2;
  return {softCap,bulletCap,warningCap,overloaded,t,interval:p.interval*(sc.hard?.87:1)*(sc.contract==='swarm'?.84:1)*(struggle<1?1.17:1)};
 }
 function announce(sc,k){const st=get(sc);if(st.notified===k)return;st.notified=k;
  if(st.log)st.log.events.push({event:'phase',phase:k,second:Math.round(st.clock),kills:sc.roomKills||0});const p=PHASES[k],fam=PLAN[sc.roomFamily]||PLAN.leaf;
  if(k>0){HUD.say(`전선 지휘 · ${p.name}`,p.color,k===3?'전력이 물러난다 · 회복과 진형 정돈의 기회':`${fam.name} · 전장 밀도를 조절합니다`);stats.phaseChanges++;}
 }
 function advance(sc){const st=get(sc),value=phaseFor(sc);if(value>st.phase){st.phase=value;st.lastPhaseAt=st.clock;announce(sc,value)}return st.phase}
 const selectable=(sc,k,role)=>{
  const f=sc.roomFamily||'leaf',layer=sc.layer;
  if(role==='leader')return layer>=3?`${f}_captain`:layer>=2?`${f}_centurion`:`${f}_soldier`;
  if(role==='front')return `${f}_soldier`;
  if(role==='rear')return layer>=4&&k===2?`${f}_maid`:`${f}_worker`;
  return layer>=2?`${f}_soldier`:`${f}_worker`;
 };
 function shouldAllowMedic(sc){return threat(sc).medics<2}
 function roles(sc,k,count){const f=PLAN[sc.roomFamily]||PLAN.leaf,r=[];
  if(count<=1)return['front'];
  // Distinct enemy roles matter more than sheer unit count.
  r.push('leader');for(let i=1;i<count;i++)r.push(i<=f.front?'front':i<=f.front+f.flanks?'flank':'rear');
  if(k===3)for(let i=1;i<r.length;i++)r[i]='rear';
  return r;
 }
 function spawnGroup(sc,count,k){const st=get(sc),w=sc.world,f=PLAN[sc.roomFamily]||PLAN.leaf;
  const r=roles(sc,k,count),id=++st.squadSerial,seed=next(sc,0x51a7),baseAngle=seed*Math.PI*2;
  // Existing deterministic safeAmbientPoint guards walls, obstacle overlap and
  // distance to the player's current location; each spawn is forecast.
  let made=0,leader=null;
  for(let i=0;i<count;i++){
   const kind=r[i];let type=selectable(sc,k,kind);
   if(kind==='rear'&&!shouldAllowMedic(sc)&&type.endsWith('_maid'))type=`${sc.roomFamily}_worker`;
   if(!ENEMY[type])type=AZColonyRooms.unit(sc,next(sc));
   const e=spawnAmbient(sc,type,st.serial+i+Math.floor(baseAngle*100));
   if(!e){stats.spawnFailures++;continue}
   e.azDirSquad=id;e.azDirRole=kind;e.azDirSide=(i%2)?1:-1;e.azDirMorale=0;e.azDirWardT=0;e.azDirSprintT=0;e.azDirOrderCd=(window.AZ_EX_DATA?.colonies?.[sc.roomFamily]&&kind==='leader')?(1.8+next(sc)*1.4):(7+next(sc)*4);e.spawnT=Math.max(e.spawnT||0,.8+i*.05);
   if(kind==='leader'){leader=e;e.azDirLeadership=1}
   made++;
  }
  if(made){sc.spawned+=made;stats.squads++;stats.squadUnits+=made;
   if(st.log)st.log.spawns+=made;
   if(k===2&&id%3===1){HUD.say(`군체 협동 · ${f.name}`,f.color,'지휘개체를 먼저 제거하면 분대가 일시 혼란에 빠집니다');Sfx.play('warn')}
  }
  return made;
 }
 function tickCombat(sc,dt){if(!eligible(sc))return false;
  const st=get(sc);st.clock+=dt;const k=advance(sc),b=budget(sc,k);
  sc.spawnT-=dt;
  const capLeft=Math.max(0,sc.cap-b.t.alive),remaining=Math.max(0,sc.quota-sc.spawned);
  const permitted=remaining>0&&capLeft>0&&!b.overloaded;
  if(sc.spawnT<=0&&permitted){
   const p=PHASES[k],maxByThreat=Math.max(0,Math.floor((b.softCap-b.t.weight)/1.55));
   const count=Math.min(remaining,capLeft,p.squad,Math.max(1,maxByThreat));
   const made=spawnGroup(sc,count,k);
   if(made){sc.spawnT=clamp(b.interval*(.90+next(sc)*.25),.35,3.1);st.stalls=0}
   else{sc.spawnT=.42;st.stalls++;}
  }else if(sc.spawnT<=0&&!permitted){sc.spawnT=.25;stats.budgetDeferrals++}
  // Respect existing 35% / 70% doctrine events, but budget them as compact
  // tactical attacks instead of an unannounced 12–16-enemy flood.
  const progress=clamp((sc.roomKills||0)/Math.max(1,sc.quota),0,1);
  for(let i=0;i<2;i++)if(!sc.rush[i]&&progress>=(i?.70:.35)){
   const headroom=Math.max(0,Math.floor((b.softCap-b.t.weight)/2));
   if(headroom>=3&&b.t.bullets<b.bulletCap*.84&&b.t.warnings<=5){
    const allowed=Math.min(sc.quota-sc.spawned,sc.cap-sc.world.enemies.length,headroom,5+i);
    if(allowed>=1){const spawned=spawnTacticalRush(sc,i,allowed);if(spawned>0){sc.rush[i]=true;stats.burstLimited++;sc.spawnT=Math.max(sc.spawnT,1.0);
     // Keep the existing mid-run squad flavor but avoid automatic commander
     // escort recursion under projectile saturation.
     if(i===1&&sc.campaign!=='origin'&&b.t.weight<b.softCap-9&&sc.world.enemies.length<sc.cap-7)sc.spawnCommandWave(i);
    }}
   }else stats.pressureDeferrals++;
  }
  if(sc.spawned>=sc.quota&&sc.world.enemies.length===0){
   if(st.log){st.log.completed=true;st.log.seconds=Math.round(st.clock);st.log.hits=sc.roomHits||0}
   sc.clearRoom();stats.completed++
  }
  return true;
 }

 /* Unit-level team maneuvers: one squad order per 2.4 seconds across the
  * whole room. The five colony signatures differ in gameplay, not merely UI.
  * Offensive commands always have an evadable telegraph and a projectile cap.
  */
 function orderTick(sc,dt){if(!eligible(sc)||sc.cleared||sc.done||!sc.player||!Number.isFinite(dt)||dt<=0)return;
  const st=get(sc),w=sc.world,p=sc.player;
  st.orderGlobalT=Math.max(0,(st.orderGlobalT||0)-dt);
  for(const e of w.enemies){
   if(e.azDirWardT>0)e.azDirWardT=Math.max(0,e.azDirWardT-dt);
   if(e.azDirSprintT>0)e.azDirSprintT=Math.max(0,e.azDirSprintT-dt);
   if(e.azDirRole==='leader'&&e.azDirOrderCd>0)e.azDirOrderCd=Math.max(0,e.azDirOrderCd-dt);
  }
  if(st.orderGlobalT>0)return;
  const b=budget(sc,get(sc).phase);
  if(b.t.bullets>b.bulletCap*.73||b.t.warnings>5||b.t.alive>sc.cap-3)return;
  for(const leader of w.enemies){
   if(leader.dead||leader.spawnT>0||leader.azDirRole!=='leader'||leader.azDirOrderCd>0)continue;
   const friends=w.enemies.filter(e=>!e.dead&&e.spawnT<=0&&e.azDirSquad===leader.azDirSquad&&e!==leader);
   if(friends.length<1)continue;
   const f=leader.D?.family;
   if(!PLAN[f])continue;
   // v21.3: make the three authored fantasy colony squad orders actually fire.
   // A rejected order does not consume the leader's cooldown or room-wide budget.
   if(window.__AZ_TARGET203?.supports(sc.target)){
    const sent=window.__AZ_TARGET203.squadOrder({sc,leader,friends,w,p,f});
    if(!sent)continue;
    leader.azDirOrderCd=8.5+next(sc)*3.5;st.orderGlobalT=2.4;stats.orders++;
    if(st.log)st.log.events.push({event:'rare_colony_order',family:f,second:Math.round(st.clock)});
    return;
   }
   // World-space telegraphs and FX reuse existing gameplay visual rules.
   if(f==='leaf'){
    for(const e of friends)e.azDirWardT=1.9;
    FX.ring(leader.x,leader.y,37,PLAN[f].color,.4,1);
   }else if(f==='jaw'||f==='army'){
    for(const e of friends)e.azDirSprintT=f==='jaw'?2.3:1.8;
    FX.ring(leader.x,leader.y,34,PLAN[f].color,.38,1);
   }else if(f==='thorn20'){
    // Thorn spear wall: a short morale surge in the front ranks, not a fresh mob flood.
    for(const e of friends)if(e.azDirRole==='front'||e.azDirRole==='flank')e.azDirSprintT=1.7;
    FX.ring(leader.x,leader.y,31,PLAN[f].color,.32,1);
   }else if(f==='ossuary20'){
    // Ossuary escorts brace over corpses to protect their spore carriers.
    for(const e of friends)e.azDirWardT=1.6;
    FX.ring(leader.x,leader.y,32,PLAN[f].color,.35,1);
   }else if(f==='tide20'){
    const locked={x:p.x,y:p.y},wref=w,owner=leader;
    w.tele.push({kind:'circle',owner:null,x:locked.x,y:locked.y,r:30,t:0,dur:.85,col:PLAN[f].color,
     fn:()=>{if(owner.dead||G.sc?.world!==wref)return;
      FX.ring(locked.x,locked.y,35,PLAN[f].color,.3,1);
      if(Math.hypot(p.x-locked.x,p.y-locked.y)<32+p.r&&p.dashT<=0)p.tangleT=Math.max(p.tangleT||0,.8);
     }});
   }else if(f==='weave'){
    const locked={x:p.x,y:p.y},wref=w,owner=leader;
    w.tele.push({kind:'circle',owner,x:locked.x,y:locked.y,r:30,t:0,dur:.8,col:PLAN[f].color,
     fn:()=>{if(owner.dead||G.sc?.world!==wref)return;
      if(Math.hypot(p.x-locked.x,p.y-locked.y)<30+p.r&&p.dashT<=0)p.tangleT=Math.max(p.tangleT||0,.85);
      FX.ring(locked.x,locked.y,30,PLAN[f].color,.3,1);
     }});
   }else if(f==='fire'){
    const a=Math.atan2(p.y-leader.y,p.x-leader.x),owner=leader,wref=w;
    w.tele.push({kind:'line',owner,x:leader.x,y:leader.y,a,len:170,w:13,t:0,dur:.68,col:PLAN[f].color,
     fn:()=>{if(owner.dead||G.sc?.world!==wref||wref.projs.length>92)return;
      for(let i=-1;i<=1;i++){wref.projs.push(new Projectile(owner.x,owner.y,a+i*.14,110,
       {team:'e',dmg:owner.dmg*.31,col:PLAN[f].color,life:2.4,r:2.5,venom:.65}));stats.tacticalShots++}
     }});
   }
   leader.azDirOrderCd=8.5+next(sc)*3.5;st.orderGlobalT=2.4;stats.orders++;
   if(st.log)st.log.events.push({event:'order',family:f,second:Math.round(st.clock)});
   return;
  }
 }

 // Save alongside RunState's existing v2 structure, not a schema migration.
 const capture0=RunState.capture;RunState.capture=function(sc){const snap=capture0.call(this,sc);
  if(eligible(sc)){const s=get(sc);snap.globals.azDirector190={version:1,seed:s.seed,serial:s.serial,squadSerial:s.squadSerial,phase:s.phase,clock:s.clock,lastPhaseAt:s.lastPhaseAt,notified:s.notified,orderGlobalT:s.orderGlobalT}}
  return snap;
 };
 const restore0=RunState.restore;RunState.restore=function(sc,snap){const ok=restore0.call(this,sc,snap);if(!ok)return ok;
  if(eligible(sc)){
   const saved=snap?.globals?.azDirector190,st=get(sc);
   if(saved&&saved.version===1&&saved.seed===seedOf(sc)){
    st.serial=Math.floor(clamp(saved.serial,0,5e6));st.squadSerial=Math.floor(clamp(saved.squadSerial,0,5e6));
    st.phase=Math.max(phaseFor(sc),Math.floor(clamp(saved.phase,0,4)));st.clock=clamp(saved.clock,0,1e5);
    st.lastPhaseAt=clamp(saved.lastPhaseAt,0,st.clock);st.orderGlobalT=clamp(saved.orderGlobalT,0,60);st.notified=Math.floor(clamp(saved.notified,-1,4));stats.checkpointRestores++;
   }else{st.phase=phaseFor(sc);st.notified=st.phase;stats.legacyRestores++}
   // Prevent stale unresolved tactical windups on reload.
   for(const e of sc.world.enemies)if(e.azDirSquad&&!Number.isFinite(e.azDirMorale))e.azDirMorale=0;
  }
  return ok;
 };
 const enter0=RunScene.prototype.enterNode;RunScene.prototype.enterNode=function(n,options={}){const result=enter0.apply(this,arguments);
  if(eligible(this)){this.__azDir190=fresh(this);stats.rooms++;
   const entry={campaign:this.campaign,layer:this.layer,seed:this.node.seed,hard:!!this.hard,contract:this.contract||'none',weapon:this.player?.weapon||'',spawns:0,completed:false,events:[]};
   telemetry.push(entry);if(telemetry.length>48)telemetry.shift();this.__azDir190.log=entry;
  }
  return result;
 };
 // Squad command behavior piggybacks on v8.9's obstacle-aware steering; it does
 // not override attack patterns, ranged retreat AI, or hit/telegraph logic.
 const steer0=Enemy.prototype.steer;Enemy.prototype.steer=function(dt,tx,ty,spd){const sc=G.sc;
  if(eligible(sc)&&this.azDirSquad&&this.spawnT<=0&&!this.dead){
   const p=sc.player,d=Math.hypot(tx-p.x,ty-p.y);
   if(d<42&&this.state==='chase'){
    const a=Math.atan2(p.y-this.y,p.x-this.x),side=this.azDirSide||1;
    if(this.azDirRole==='flank'){tx+=-Math.sin(a)*side*31;ty+=Math.cos(a)*side*24}
    else if(this.azDirRole==='rear'){tx-=Math.cos(a)*34;ty-=Math.sin(a)*26}
   }
   if((this.azDirMorale||0)>0){spd*=.79;this.azDirMorale=Math.max(0,this.azDirMorale-dt)}
   else if(this.azDirRole==='front')spd*=1.065;
   if((this.azDirSprintT||0)>0)spd*=1.18;
  }
  return steer0.call(this,dt,tx,ty,spd);
 };
 const hurt0=Enemy.prototype.hurt;Enemy.prototype.hurt=function(d,angle,kb,options){
  if((this.azDirWardT||0)>0&&this.azDirSquad&&eligible(G.sc)&&!this.dead&&Number.isFinite(d)&&d>0){d*=.86;stats.guardBlocks++}
  return hurt0.call(this,d,angle,kb,options);
 };
 const update0=RunScene.prototype.update;RunScene.prototype.update=function(dt){
  if(eligible(this)&&!UI.active&&!this.cleared&&FX.hitstop<=0)orderTick(this,Math.min(.05,dt*(this.timeScale||1)));
  return update0.apply(this,arguments);
 };
 const die0=Enemy.prototype.die;Enemy.prototype.die=function(o){const sc=G.sc,id=this.azDirSquad,leader=this.azDirRole==='leader';
  const result=die0.call(this,o);
  if(leader&&id&&eligible(sc)&&this.dead){let affected=0;
   for(const e of sc.world.enemies)if(e!==this&&!e.dead&&e.azDirSquad===id){e.azDirMorale=Math.max(e.azDirMorale||0,2.0);affected++}
   if(affected){stats.leaderLosses++;
    if(sc.__azDir190?.log)sc.__azDir190.log.events.push({event:'leader_lost',second:Math.round(sc.__azDir190.clock),affected});HUD.say('군체 지휘 붕괴','#c5e5e2',`분대 ${affected}개체 혼란 · 일시적으로 이동 속도가 감소합니다`);FX.ring(this.x,this.y,36,'#b9e7d8',.42,1)}
  }
  return result;
 };
 const objective0=RunScene.prototype.objective;RunScene.prototype.objective=function(){const original=objective0.apply(this,arguments);
  if(!eligible(this)||this.cleared)return original;return original+' · '+PHASES[get(this).phase].name;
 };
 const draw0=Enemy.prototype.draw;Enemy.prototype.draw=function(ctx){draw0.apply(this,arguments);
  if(!this.dead&&this.spawnT<=0&&this.azDirSquad&&this.azDirRole==='leader'&&eligible(G.sc)){
   const col=PLAN[this.D?.family]?.color||'#a8d6c9';ctx.save();ctx.strokeStyle=col;ctx.globalAlpha=.42;ctx.lineWidth=1;
   ctx.beginPath();ctx.ellipse(this.x,this.y+this.r*.85,this.r+6,Math.max(4,this.r*.44),0,0,TAU);ctx.stroke();ctx.restore();
  }
 };
 window.__AZ_DIRECTOR190={version:VERSION,PHASES,PLAN,stats,eligible,seedOf,get,phaseFor,describe,threat,budget,spawnGroup,tickCombat,orderTick,telemetry,exportTelemetry:()=>JSON.stringify({version:VERSION,stats:{...stats},rooms:telemetry},null,2)};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
})();
