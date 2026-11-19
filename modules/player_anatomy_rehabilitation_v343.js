'use strict';
/* ANT//ZERO v30.43 — Anatomy rehabilitation + traumatic-shock integration
 * Gameplay-only extension. Uses the original Claude-style ant PNG and the
 * already-approved UI; generates no character, prop, or placeholder graphics.
 * The durable source of truth remains anatomy335 v1, shared by checkpoint,
 * live room save, revival, evolution, and the anatomy status screen.
 */
(()=>{
 if(window.__AZ_ANATOMY_REHAB343)return;
 const A=window.__AZ_ANATOMY335;
 if(!A||typeof Player!=='function'||typeof RunScene!=='function'||typeof HUD!=='object')
  throw Error('v343 rehabilitation requires anatomy335 and live combat');
 const VERSION='30.43-anatomy-rehabilitation';
 const KEYS=['head','jaw','antenna','thorax','abdomen','legL','legR'];
 const PARTS=Object.freeze({
  head:{name:'머리',kind:'reaction'},jaw:{name:'큰턱',kind:'bite'},
  antenna:{name:'더듬이',kind:'sense'},thorax:{name:'가슴 갑각',kind:'guard'},
  abdomen:{name:'복부',kind:'recover'},legL:{name:'왼다리',kind:'gait'},
  legR:{name:'오른다리',kind:'gait'}
 });
 const stats={registeredHits:0,blockedHits:0,legShocks:0,headShocks:0,
  abdomenShocks:0,stabilized:0,restCures:0,fieldCures:0,
  recoveryHealth:0,fracturePhysio:0,jellyCures:0,rehabTicks:0,shockFrames:0,fracturedFrames:0,
  oldSaveRestores:0,evosRepaired:0,revivesRepaired:0,uiLabels:0};
 const num=(n,d=0)=>Number.isFinite(n)?n:d;
 const bound=(n,a,b)=>Math.min(b,Math.max(a,num(n,a)));
 const body=p=>A.ensure(p);
 function ensure(p){
  if(!p.__azRehab343)p.__azRehab343={shock:0,shockMax:0,cooldown:0,
   lastLimb:'',lastStage:Math.max(0,Number(p.evoStage)||0),lastRevived:false,
   lastHeal:0,signaled:false};
  return p.__azRehab343;
 }
 function parts(p){const b=body(p);return KEYS.map(k=>({part:k,hp:b.parts[k].hp,
  fractured:!!b.parts[k].fracture,severity:A.state(p,k).t}));}
 function profile(p){
  const b=body(p),z=ensure(p),l=b.parts.legL,r=b.parts.legR;
  const legFractures=Number(!!l.fracture)+Number(!!r.fracture);
  const legLoss=(200-l.hp-r.hp)/200;
  const severe=KEYS.filter(k=>A.state(p,k).t>=2);
  const worst=KEYS.reduce((a,k)=>b.parts[k].hp<b.parts[a].hp?k:a,KEYS[0]);
  const walking=bound(1-0.12*legFractures-0.07*legLoss,0.70,1);
  const shock=bound(z.shock,0,2.5);
  const shockFactor=bound(1-shock*0.11,0.72,1);
  return{parts:parts(p),legFractures,severe,worst,
   walking,shock,shockFactor,motion:walking*shockFactor,
   bleed:bound(b.bleed,0,30),venom:bound(p.venomT,0,30),
   perks:A.effects(p),operational:severe.length===0&&legFractures===0&&b.bleed<=0};
 }
 function physiotherapy(p,budget){
  // A concentrated nest treatment can mend one crippled gait before treating
  // cosmetic damage. Keep a strict fixed point budget and never rewrite
  // healthy parts or alter the source sprite image.
  const b=body(p),legs=['legL','legR'].filter(k=>b.parts[k].fracture)
    .sort((l,r)=>b.parts[l].hp-b.parts[r].hp);
  let remain=bound(budget,0,50),cured=0;
  for(const k of legs){if(remain<=0)break;
   const part=b.parts[k],needed=Math.max(0,38-part.hp),add=Math.min(needed,remain);
   part.hp=bound(part.hp+add,0,100);remain-=add;
   if(part.hp>=38){part.fracture=false;cured++}
  }
  if(cured)stats.fracturePhysio+=cured;
  return cured;
 }
 function injuredPart(before,p){
  const after=body(p).parts;
  let k='',fall=0;
  for(const key of KEYS){const loss=before[key]-after[key].hp;
   if(loss>fall){fall=loss;k=key}}
  return k;
 }
 const hurt0=Player.prototype.hurt;
 Player.prototype.hurt=function(d,x,y){
  const hpBefore=num(this.hp),nBefore=body(this).hits;
  // Strict pre-hit snapshot; no extra render or allocations on drawing frames.
  const prior={};for(const k of KEYS)prior[k]=body(this).parts[k].hp;
  const out=hurt0.apply(this,arguments);
  if(out!==true||!(this.hp<hpBefore)||body(this).hits<=nBefore){stats.blockedHits++;return out}
  const key=injuredPart(prior,this),s=key?A.state(this,key):null;
  if(!key||!s)return out;
  const z=ensure(this),delta=bound(hpBefore-this.hp,0,1000);
  const force=bound(0.18+delta*.009+s.t*.12,0.12,.86);
  const isLeg=key==='legL'||key==='legR';
  const isHead=key==='head'||key==='antenna';
  const extra=isLeg?(s.fracture?.46:.22):isHead?.20:key==='abdomen'?.13:0;
  z.shock=bound(Math.max(z.shock,force+extra),0,2.5);
  z.shockMax=Math.max(z.shockMax,z.shock);
  z.lastLimb=key;z.cooldown=1.6;
  stats.registeredHits++;
  if(isLeg)stats.legShocks++;if(isHead)stats.headShocks++;
  if(key==='abdomen')stats.abdomenShocks++;
  // Do not add any new white-box hit sprites. Keep the original source-locked
  // pixel hit flash and original sound pipeline untouched.
  return out;
 };
 const heal0=Player.prototype.heal;
 Player.prototype.heal=function(amount,quiet){
  const hpBefore=num(this.hp),out=heal0.apply(this,arguments);
  const gained=bound(num(this.hp)-hpBefore,0,num(this.maxhp,1e6));
  if(gained>0){
   const z=ensure(this);z.shock=bound(z.shock-gained*.012,0,2.5);
   stats.recoveryHealth+=Math.round(gained);
   // Genuine restorative treatments (not passive room regen) also repair
   // damaged anatomy. This prevents royal jelly from displaying full HP
   // while the body remains entirely shattered.
   if(!quiet&&gained>=5){
    const repaired=Math.min(22,Math.floor(gained*.17));
    if(repaired>=1&&A.repair(this,repaired,'field')){
     stats.fieldCures++;z.lastHeal=repaired;
    }
   }
  }
  return out;
 };
 const update0=Player.prototype.update;
 Player.prototype.update=function(dt,w,mode){
  const z=ensure(this),step=bound(dt,0,.08),run=mode==='run';
  z.cooldown=Math.max(0,z.cooldown-step);
  z.shock=Math.max(0,z.shock-step*(run?.9:1.55));
  if(run){stats.rehabTicks++;if(z.shock>.01)stats.shockFrames++}
  const m=this.m;if(!run||!m)return update0.apply(this,arguments);
  // Hot-path: no per-frame 7-part report, no arrays, no GC churn.
  const base=body(this),left=base.parts.legL,right=base.parts.legR;
  const legFractures=Number(!!left.fracture)+Number(!!right.fracture);
  const legLoss=(200-left.hp-right.hp)/200;
  const walking=bound(1-.12*legFractures-.07*legLoss,.70,1);
  const mod=walking*bound(1-z.shock*.11,.72,1);
  if(legFractures)stats.fracturedFrames++;
  // Base anatomy335 modifies m.spd, m.atk, and dashCd separately; this wrapper
  // adds only an independent gait/short-term shock factor, restoring m.spd
  // unconditionally even when another plugin throws.
  if(mod>=.9999)return update0.apply(this,arguments);
  const spd=m.spd;m.spd*=mod;
  try{return update0.apply(this,arguments)}finally{m.spd=spd}
 };
 const recalc0=Player.prototype.recalc;
 Player.prototype.recalc=function(init){
  // Save/restore of the first evolution stage is not a newly earned evolution.
  // anatomy335 handles actual stage transitions with its own durable tracking.
  const z=ensure(this),old=num(z.lastStage),stage=bound(this.evoStage||0,0,3);
  const repairsBefore=A.stats.evolutionRepairs;
  const out=recalc0.apply(this,arguments);
  if(!init&&stage>old&&A.stats.evolutionRepairs===repairsBefore){
   // Some older upgrade chains set the stage before invoking the anatomy335
   // recalc wrapper for the first time. Guarantee exactly one recovery.
   if(A.repair(this,16+8*(stage-old),'evolution'))stats.evosRepaired++;
  }else if(stage>old&&A.stats.evolutionRepairs>repairsBefore){stats.evosRepaired++}
  z.lastStage=stage;
  return out;
 };
 const runUpdate0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){
  const player=this.player,prior=!!this.revived;
  const oldCount=A.stats.revivalRepairs;
  const out=runUpdate0.apply(this,arguments);
  if(player&&!prior&&this.revived){
   // Existing anatomy335 is authoritative for revival; no second repair.
   if(A.stats.revivalRepairs>oldCount)stats.revivesRepaired++;
   const z=ensure(player);z.shock=0;z.cooldown=0;
  }
  return out;
 };
 const rest0=RunScene.prototype.openRest;
 RunScene.prototype.openRest=function(cb){
  const out=rest0.apply(this,arguments);
  const m=UI.modal;
  if(m?.title==='회복 둥지'&&Array.isArray(m.cards)&&!m.__rehab343){
   m.__rehab343=true;
   if(m.cards[0])m.cards[0].desc='체력 55% · 손상된 신체 48 복원 · 출혈과 골절 치료 · 동료 소생';
   if(m.cards[2])m.cards[2].desc='최대 체력 성장 · 외골격 22 복원 · 체력 20% 회복';
   const originalPick=m.onPick,sc=this;
   m.onPick=function(i){const was=profile(sc.player),out=originalPick.apply(this,arguments);
    if(i===0||i===2){const z=ensure(sc.player);z.shock=0;z.cooldown=0;
     if(i===0)physiotherapy(sc.player,36);
     stats.stabilized++;stats.restCures++;
     if(was.legFractures&&!profile(sc.player).legFractures&&typeof HUD.say==='function')
      HUD.say('다리 복원','#a8e6be','골절 회복 · 보행과 대시 정상화');
    }return out;
   };
  }return out;
 };
 const shop0=RunScene.prototype.openShopRoom;
 RunScene.prototype.openShopRoom=function(cb){
  const out=shop0.apply(this,arguments),m=UI.modal;
  if(m?.title==='상점 둥지'&&Array.isArray(m.cards)&&!m.__rehab343){
   m.__rehab343=true;
   const jelly=m.cards.find(c=>c.key==='jelly');
   if(jelly)jelly.desc='체력 완전 회복 · 신체 손상 치료 36 · 출혈 안정화';
   const pick0=m.onPick,sc=this;
   m.onPick=function(i){
    const key=m.cards?.[i]?.key,was=sc.resinRun;
    const result=pick0.apply(this,arguments);
    if(key==='jelly'&&sc.resinRun<was){
     A.repair(sc.player,36,'field');
     const z=ensure(sc.player);z.shock=0;z.cooldown=0;
     body(sc.player).bleed=Math.max(0,body(sc.player).bleed-5);
     stats.jellyCures++;
    }
    return result;
   };
  }return out;
 };
 const resume0=RunScene.prototype.enterResume;
 RunScene.prototype.enterResume=function(r){const out=resume0.apply(this,arguments);
  if(this.player){const z=ensure(this.player);
   z.lastStage=bound(this.player.evoStage||0,0,3);
   z.shock=0;z.cooldown=0;
   if(!r?.p?.anatomy335)stats.oldSaveRestores++;
  }return out;
 };
 const drawUI0=UI.draw_anatomy335;
 UI.draw_anatomy335=function(ctx,m){
  // Preserve the approved source-art portrait and original panel renderer.
  // Merely add accurate, live diagnostic labels in the existing footer area.
  const out=drawUI0.apply(this,arguments),p=m?.p;
  if(!p)return out;
  const pr=profile(p);stats.uiLabels++;
  const message=pr.legFractures?`골절 ${pr.legFractures}부위 · 보행 ${Math.round(pr.motion*100)}%`:
   pr.shock>.05?`급성 충격 · 보행 ${Math.round(pr.motion*100)}%`:
   pr.operational?'7부위 정상 · 운동 능력 100%':`중상 ${pr.severe.length}부위 · 보행 ${Math.round(pr.motion*100)}%`;
  if(typeof T==='function')T(ctx,message,360,567,{s:12,a:'center',c:pr.operational?'#a8dcbd':'#f2c38f'});
  return out;
 };
 function audit(p){const b=body(p),q=profile(p);
  return{version:VERSION,parts:KEYS.map(k=>({k,hp:b.parts[k].hp,
   tier:A.state(p,k).t,fracture:!!b.parts[k].fracture})),
   mobility:q.motion,legFractures:q.legFractures,bleeding:q.bleed,
   anatomySave:A.serialize(p),recoveryStats:{...stats}};
 }
 window.__AZ_ANATOMY_REHAB343=Object.freeze({version:VERSION,stats,keys:KEYS,parts:PARTS,
  ensure,profile,audit,physiotherapy});
 try{document.documentElement.dataset.azRehab343=VERSION}catch(_){}
})();
