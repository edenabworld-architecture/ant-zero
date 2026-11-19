'use strict';
/* ANT//ZERO v11.0 — Sovereign Warfront.
 * The canonical three Queen health gates now command the campaign battlefield
 * system. Each phase gets one deterministic, readable front event; phase three
 * can repeat once. Existing Queen attacks and front hazards remain authoritative.
 */
(function(){
 const stats={bosses:0,phaseEvents:0,queued:0,survived:0,rewards:0,restores:0};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
 const safe=fn=>{try{return fn()}catch(_){}};
 const live=s=>s instanceof RunScene&&!s.training&&!s.done&&!s.cleared&&s.node?.type==='boss'&&s.world;
 const fresh=()=>({version:1,phase:1,opened:false,queued:0,eventPhase:0,lastEventSerial:0,startDodges:0,
  wasActive:false,survived:0,phaseEvents:0,phase3Repeats:0,pressureCD:8.5,rewarded:false});
 function force(s,phase,reason='phase'){
  if(!live(s)||!window.__AZ_WARFRONT100?.eligible(s))return false;
  const z=s.__az110Sovereign||(s.__az110Sovereign=fresh()),w=s.__az100;
  if(!w||w.phase!=='idle'){
   z.queued=Math.max(z.queued,phase);stats.queued++;return false;
  }
  window.__AZ_WARFRONT100.begin(s);w.__sovereignPhase=phase;w.__sovereignReason=reason;
  z.eventPhase=phase;z.wasActive=true;z.lastEventSerial=w.serial;z.startDodges=w.dodges||0;z.phaseEvents++;stats.phaseEvents++;
  safe(()=>{const f=window.__AZ_WARFRONT100.FRONT[s.campaign];
   HUD.say(`모후 왕령 · ${phase}페이즈`,f.color,phase===1?'전장을 읽고 안전 지대를 확보하세요':phase===2?'모후의 갑각 변형과 전장 변이를 함께 회피하세요':'최종 왕령 · 모후 공격과 전선 재해가 연속됩니다');
   FX.ring(s.bossRef?.x||320,s.bossRef?.y||120,82+phase*13,f.color,.62,3);});
  return true;
 }
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const r=enter0.apply(this,arguments);
  this.__az110Sovereign=n?.type==='boss'&&!this.training?fresh():null;
  if(this.__az110Sovereign){stats.bosses++;if(this.__az100)this.__az100.cd=3.2;}
  return r;
 };
 const phase0=Queen.prototype.nextPhase;
 Queen.prototype.nextPhase=function(n){const before=this.phase,r=phase0.apply(this,arguments),s=G.sc;
  if(before!==this.phase&&live(s)&&s.bossRef===this){
   const z=s.__az110Sovereign||(s.__az110Sovereign=fresh());z.phase=this.phase;z.pressureCD=this.phase===3?7.2:9;
   force(s,this.phase,'gate');
  }
  return r;
 };
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const before=this.clock||0,r=update0.apply(this,arguments),adv=cap((this.clock||0)-before,0,.06),z=this.__az110Sovereign;
  if(!live(this)||!z||adv<=0)return r;
  const q=this.bossRef,w=this.__az100;
  if(q?.type==='queen'&&!z.opened){z.opened=true;z.phase=q.phase||1;force(this,1,'opening');}
  if(w&&z.wasActive&&w.phase==='idle'&&w.serial===z.lastEventSerial){
   z.wasActive=false;if((w.dodges||0)>z.startDodges){z.survived++;stats.survived++;safe(()=>FX.text(this.player.x,this.player.y-32,'왕령 극복',window.__AZ_WARFRONT100.FRONT[this.campaign].color,true));}
  }
  if(z.queued&&w?.phase==='idle'){const ph=z.queued;z.queued=0;force(this,ph,'queued');}
  if(q?.type==='queen'&&q.phase===3&&z.phase3Repeats<1){z.pressureCD-=adv;
   if(z.pressureCD<=0&&w?.phase==='idle'){z.phase3Repeats++;force(this,3,'finale');}}
  return r;
 };
 const clear0=RunScene.prototype.clearRoom;
 RunScene.prototype.clearRoom=function(){const z=this.__az110Sovereign,award=this.node?.type==='boss'&&z&&!z.rewarded&&z.survived>=2;
  if(award){z.rewarded=true;const resin=30+z.survived*6;this.resinRun=(this.resinRun||0)+resin;this.shardsRun=(this.shardsRun||0)+2;stats.rewards++;
   safe(()=>HUD.say('왕령 정복 보상','#fff0ad',`전선 왕령 ${z.survived}회 극복 · 수액 +${resin} · 갑각 +2`));}
  return clear0.apply(this,arguments);
 };
 const front0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(c){if(front0)front0.apply(this,arguments);const z=this.__az110Sovereign,q=this.bossRef;
  if(!live(this)||!z||!q||q.dead)return;
  const col=window.__AZ_WARFRONT100.FRONT[this.campaign].color,t=this.clock||0,r=31+(q.phase||1)*5;
  c.save();c.translate(Math.round(q.x),Math.round(q.y));c.rotate(t*.18);c.globalAlpha=.32+.1*Math.sin(t*4);c.strokeStyle=col;c.lineWidth=1.5;
  for(let i=0;i<6;i++){const a=i*TAU/6;c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r*.72);c.lineTo(Math.cos(a+.3)*(r+8),Math.sin(a+.3)*(r+8)*.72);c.stroke();}
  c.restore();
 };
 const objective0=RunScene.prototype.objective;
 RunScene.prototype.objective=function(){const base=objective0.apply(this,arguments),z=this.__az110Sovereign;
  return live(this)&&z?`${base} · 왕령 ${z.survived}/${Math.max(1,z.phaseEvents)}`:base;
 };
 const capture0=RunState.capture,restore0=RunState.restore;
 RunState.capture=function(s){const out=capture0.apply(this,arguments),z=s.__az110Sovereign;
  if(z&&s.node?.type==='boss')out.azSovereign110={version:1,phase:z.phase,opened:!!z.opened,queued:z.queued,eventPhase:z.eventPhase,
   lastEventSerial:z.lastEventSerial,startDodges:z.startDodges,wasActive:!!z.wasActive,survived:z.survived,phaseEvents:z.phaseEvents,
   phase3Repeats:z.phase3Repeats,pressureCD:z.pressureCD,rewarded:!!z.rewarded};return out;
 };
 RunState.restore=function(s,data){const ok=restore0.apply(this,arguments);if(!ok)return false;
  if(s.node?.type!=='boss'){s.__az110Sovereign=null;return true;}
  const a=data?.azSovereign110,z=fresh();
  if(a?.version===1){z.phase=cap(a.phase,1,3)|0;z.opened=!!a.opened;z.queued=cap(a.queued,0,3)|0;z.eventPhase=cap(a.eventPhase,0,3)|0;
   z.lastEventSerial=cap(a.lastEventSerial,0,99999)|0;z.startDodges=cap(a.startDodges,0,99)|0;z.wasActive=false;z.survived=cap(a.survived,0,9)|0;z.phaseEvents=cap(a.phaseEvents,0,9)|0;
   z.phase3Repeats=cap(a.phase3Repeats,0,1)|0;z.pressureCD=Math.max(2.5,cap(a.pressureCD,0,20));z.rewarded=!!a.rewarded;stats.restores++;}
  s.__az110Sovereign=z;return true;
 };
 window.__AZ_SOVEREIGN110={version:'11.0',stats,fresh,force};
})();
