'use strict';
/* ANT//ZERO v30.16 — authoritative F10 encounter pacing and active counterplay.
 * Coordinates the FOUR existing royal ability layers: independent F10, royal
 * tactical grammar, ecology hazards, and destructible royal seal pulses.
 * It deliberately does not touch ordinary enemies, loot, progression or art.
 * All timings advance on the scene's pause-aware clock, never Date.now().
 */
(()=>{
 if(window.__AZ_ROYAL_FLOW316)return;
 const R=window.__AZ_ROYAL_TACTICS302,F=window.__AZ_F10_300;
 if(!R||!F)throw Error('v30.16 F10 requires active F10/302 encounter modules');
 const CAP=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+x)?+x:a));
 const CHANNELS=Object.freeze(['native','tactics','ecology','seal']);
 const stats={version:'30.16',encounters:0,casts:0,perChannel:{native:0,tactics:0,ecology:0,seal:0},
   gates:{initial:0,cadence:0,pending:0,hold:0,recovery:0,overload:0,repetition:0,phase:0},
   phases:0,sealBreaks:0,canceledWarnings:0,perfectDodges:0,staggerCounters:0,
   saves:0,restores:0,invalidRestores:0,expired:0,drawn:0};
 function live(sc,e){return !!(sc&&e&&G.sc===sc&&sc.bossRef===e&&!e.dead&&e.hp>0&&
   !sc.done&&!sc.cleared&&sc.world&&sc.player?.hp>0&&R.activeBoss(sc,e)&&
   (sc.node?.type==='boss'||sc.node?.type==='midboss'));}
 function time(sc){return CAP(sc?.clock||0,0,10000000)}
 function phase(sc,e){const p=R.activeBoss(sc,e);return p?R.currentPhase(p,e):1}
 function fresh(sc,e){return {id:R.activeBoss(sc,e).id,world:sc.world,room:sc.node?.id,
   phase:phase(sc,e),nextAt:time(sc)+1.25,last:'',serial:0,castAt:-100,
   perfect:0,lastDodgeSerial:-1,staggerAwarded:false,restore:false};}
 function cancel(sc,e){const w=sc.world;if(!w?.tele)return 0;
  const before=w.tele.length;w.tele=w.tele.filter(t=>t.owner!==e);
  const count=before-w.tele.length;stats.canceledWarnings+=count;return count;}
 function state(sc,e){if(!live(sc,e))return null;
  let z=e.__azFlow316;if(!z||z.world!==sc.world||z.room!==sc.node?.id||z.id!==R.activeBoss(sc,e).id){
   z=fresh(sc,e);e.__azFlow316=z;stats.encounters++;}
  const next=phase(sc,e);
  if(next!==z.phase){cancel(sc,e);z.phase=next;z.nextAt=Math.max(z.nextAt,time(sc)+1.25);
   z.perfect=0;z.lastDodgeSerial=-1;z.staggerAwarded=false;stats.phases++;}
  return z;
 }
 function channelReady(e,channel){
  if(channel==='native')return !!(e.azRoyalSlotId&&e.__f10&&e.__f10.cd<=.65);
  if(channel==='tactics')return !!(e.__azRoyal302&&e.__azRoyal302.cd<=.65);
  if(channel==='ecology')return !!(e.__azEco304&&e.__azEco304.cooldown<=.65);
  if(channel==='seal')return !!(e.__azSeals305?.seals?.some(s=>!s.dead&&s.hp>0)&&
   e.__azSeals305.pulseClock>=e.__azSeals305.contract.period-.7);
  return false;
 }
 function reserve(sc,e,channel,windup=1.15){
  if(!CHANNELS.includes(channel))return false;
  const z=state(sc,e);if(!z)return true; // legacy simulation/testing: no gameplay state to schedule
  if(UI.active)return false;
  const now=time(sc),seals=e.__azSeals305;
  if(sc.__azHold313){stats.gates.hold++;return false;}
  if(seals?.recovery>0){stats.gates.recovery++;return false;}
  if(e.breakT>0||e.stun>0||e.spawnT>0||e.invul>0){stats.gates.recovery++;return false;}
  if(z.nextAt>now){stats.gates[z.serial===0?'initial':'cadence']++;return false;}
  if(sc.world.tele?.some(t=>t.owner===e)){stats.gates.pending++;return false;}
  if((sc.world.tele?.length||0)>3||(sc.world.projs?.length||0)>68||
     (sc.world.enemies?.length||0)>28){stats.gates.overload++;return false;}
  // A ready alternative director wins the next turn instead of one short-CD
  // layer repeatedly preempting tactics or ecology. Never stall more than .7s.
  if(z.last===channel&&now-z.castAt<6&&CHANNELS.some(c=>c!==channel&&channelReady(e,c))){
   stats.gates.repetition++;return false;
  }
  const recovery=(z.phase===1?1.38:z.phase===2?1.17:.98);
  z.last=channel;z.serial++;z.castAt=now;
  z.nextAt=now+CAP(windup,.65,2.4)+recovery;
  stats.casts++;stats.perChannel[channel]++;
  return true;
 }
 function onSealBreak(sc,e,duration=1.8){const z=state(sc,e);if(!z)return false;
  cancel(sc,e);z.nextAt=Math.max(z.nextAt,time(sc)+CAP(duration,0,5)+.30);
  stats.sealBreaks++;return true;}
 function threatened(t,pl){const radius=CAP(pl.r||8,4,23);
  if(t.kind==='circle')return Math.hypot(pl.x-t.x,(pl.y-t.y)*1.22)<=CAP(t.r||0,0,120)+radius;
  if(t.kind==='line'){
   const dx=pl.x-t.x,dy=pl.y-t.y,a=t.a||0,along=dx*Math.cos(a)+dy*Math.sin(a),
    side=-dx*Math.sin(a)+dy*Math.cos(a);
   return along>=-radius&&along<=CAP(t.len||0,0,600)+radius&&Math.abs(side)<=CAP(t.w||0,0,70)/2+radius;
  }
  return false;
 }
 function inspectCounterplay(sc,e,z){const pl=sc.player,w=sc.world;
  if(pl.dashT<=0||z.serial===0||z.lastDodgeSerial===z.serial)return;
  if(!w.tele?.some(t=>t.owner===e&&t.dur>=.62&&t.dur-t.t<=.28&&t.dur-t.t>=.015&&threatened(t,pl)))return;
  z.lastDodgeSerial=z.serial;z.perfect++;stats.perfectDodges++;
  try{FX.ring(pl.x,pl.y,22,'#bdfce8',.25,2);Sfx.play('crit')}catch(_){}
  if(z.perfect>=2&&!z.staggerAwarded){
   z.staggerAwarded=true;z.nextAt=Math.max(z.nextAt,time(sc)+1.35);
   e.breakT=Math.max(e.breakT||0,.66);cancel(sc,e);stats.staggerCounters++;
   try{HUD.say('정밀 회피 · 왕실 균형 붕괴','#c2fff0','짧은 반격 기회가 열렸습니다')}catch(_){}
  }
 }
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const before=this.clock||0,out=update0.apply(this,arguments);
  const e=this.bossRef;if(!live(this,e)||UI.active||time(this)<=before)return out;
  const z=state(this,e);if(z)inspectCounterplay(this,e,z);return out;
 };
 const capture0=RunState.capture;
 RunState.capture=function(sc){const out=capture0.apply(this,arguments),e=sc?.bossRef,z=e?.__azFlow316;
  if(out&&z&&R.activeBoss(sc,e)){
   out.globals=out.globals||{};out.globals.royalFlow316={id:z.id,room:z.room,
    phase:z.phase,delay:CAP(z.nextAt-time(sc),0,6),last:z.last,
    serial:CAP(z.serial,0,1000000),perfect:CAP(z.perfect,0,2),
    staggerAwarded:!!z.staggerAwarded};stats.saves++;
  }return out;
 };
 const restore0=RunState.restore;
 RunState.restore=function(sc,snap){const out=restore0.apply(this,arguments);
  const q=snap?.globals?.royalFlow316,e=sc?.bossRef;
  if(!out||!q)return out;
  if(!live(sc,e)||q.id!==R.activeBoss(sc,e)?.id||q.room!==sc.node?.id){stats.invalidRestores++;return out;}
  const z=state(sc,e);z.phase=phase(sc,e);z.nextAt=time(sc)+CAP(+q.delay,.6,6);
  z.last=CHANNELS.includes(q.last)?q.last:'';z.serial=CAP(Math.floor(+q.serial),0,1000000);
  z.perfect=CAP(Math.floor(+q.perfect),0,2);z.staggerAwarded=!!q.staggerAwarded;
  z.restore=true;stats.restores++;return out;
 };
 const draw0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(g){const out=draw0.apply(this,arguments);
  const e=this.bossRef,z=e?.__azFlow316;
  if(!g||!z||!live(this,e)||UI.active)return out;
  const recovery=e.__azSeals305?.recovery||0,now=time(this),left=Math.max(0,z.nextAt-now);
  if(left<=0&&recovery<=0)return out;
  // Single small counterplay ribbon; existing 73 species identity bars untouched.
  const label=recovery>0?'약점 파괴 · 반격':left>.48?'공격 재정비':'다음 전술 준비';
  try{g.save();g.fillStyle='rgba(5,19,24,.84)';g.fillRect(332,201,289,17);
   g.fillStyle=recovery>0?'#baffd8':'#d4c392';g.fillRect(334,215,Math.round(285*(1-CAP(left/4.3,0,1))),1);
   g.font='9px sans-serif';g.textAlign='left';g.fillText(label,340,212);g.restore();stats.drawn++;
  }catch(_){try{g.restore()}catch(__){}}
  return out;
 };
 window.__AZ_ROYAL_FLOW316=Object.freeze({version:'30.16',CHANNELS,stats,live,state,reserve,onSealBreak,
  threatened,inspectCounterplay,inspect:()=>({...stats,perChannel:{...stats.perChannel},gates:{...stats.gates}})});
})();
