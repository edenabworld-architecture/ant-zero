'use strict';
/* ANT//ZERO v21.8 — BOSS COUNTERPLAY & READABILITY
 * One combat-quality axis: readable escape cues + earned counterattack windows.
 * 22 existing queen lineages, original sprite pixels, boss AI, warning impact,
 * loot, diplomacy and phase thresholds are preserved. No new enemy species.
 */
(function(){
 const arena=window.__AZ_ARENA217,theatre=window.__AZ_BOSS216;
 if(!arena||!theatre)throw Error('v21.8 counterplay needs boss theatre 216 and arena 217');
 const stats={rooms:0,escapes:0,escapeAbsent:0,escortOpens:0,dodgeOpens:0,boostHits:0,phaseResets:0,restores:0,legacy:0,rendered:0};
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(+x)?+x:lo));
 const valid=s=>!!(s&&theatre.active(s)&&arena.active(s)&&s.bossRef?.D?.caste==='queen'&&!s.bossRef.dead&&s.player&&s.world);
 const phase=s=>clamp(Math.floor(s.bossRef?.azPhase||s.bossRef?.phase||1),1,3)|0;
 const initial=s=>({version:1,target:s.target,seed:+s.node?.seed||0,phase:phase(s),window:0,cooldown:1.4,seenEscorts:false,pendingEscort:false,seenImpacts:0,observedHits:s.__azBossHits219||0,opportunities:0,boostHits:0,lastReason:'',ack:true});
 function ensure(s){
  if(!s.__azCounter218||s.__azCounter218.target!==s.target||s.__azCounter218.seed!==(Number(s.node?.seed)||0)){
   s.__azCounter218=initial(s);const t=theatre.ensure(s);s.__azCounter218.seenEscorts=!!t.guardBroken;
   s.__azCounter218.seenImpacts=t.impacts||0;stats.rooms++;
  }
  return s.__azCounter218;
 }
 const DURATION=[0,.56,.84,1.13];
 function openWindow(s,z,reason){
  if(z.cooldown>0||!valid(s)||s.bossRef.invul>0||s.bossRef.spawnT>0)return false;
  z.window=DURATION[z.phase];z.cooldown=6.8;z.opportunities++;z.lastReason=reason;
  const a=arena.rooms[s.target];
  HUD.say(reason==='escort'?'호위 붕괴 · 약점 노출':'공격 회피 · 반격 기회','#c8faff',`${z.window.toFixed(1)}초 · 직접 공격 피해 +18%`);
  FX.ring(s.bossRef.x,s.bossRef.y,s.bossRef.r+15,'#bbfaff',.32,1);
  Sfx.play('break');if(reason==='escort')stats.escortOpens++;else stats.dodgeOpens++;
  return true;
 }
 // Arena and theatre may share a phase transition tick. A saved state cannot
 // retroactively grant counter damage, and phase invulnerability stays intact.
 const up0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const ret=up0.apply(this,arguments);
  if(!valid(this)||!Number.isFinite(dt)||dt<=0||UI.active)return ret;
  const z=ensure(this),t=theatre.ensure(this),p=phase(this),step=Math.min(.05,dt*(this.timeScale||1));
  if(p!==z.phase){z.phase=p;z.window=0;z.cooldown=Math.max(z.cooldown,1.8);stats.phaseResets++;}
  z.cooldown=Math.max(0,z.cooldown-step);z.window=Math.max(0,z.window-step);
  // v21.6 can initially have zero escorts (blocked locations); never invent
  // a break opportunity if there was no actual escort encounter.
  if(t.escortCount>0&&t.guardBroken&&!z.seenEscorts){z.seenEscorts=true;z.pendingEscort=true;}
  else if(t.guardBroken)z.seenEscorts=true;
  if(z.pendingEscort&&z.cooldown<=0&&this.bossRef.invul<=0){z.pendingEscort=false;openWindow(this,z,'escort');}
  const impacts=t.impacts||0;
  if(impacts>z.seenImpacts){
   // Only rewarded when the player avoided the last attack. Count a hit even
   // if immunity from some other source suppressed the actual HP loss only
   // when core registered a room hit, i.e. never fake counterplay.
   const avoided=(this.__azBossHits219||0)<=z.observedHits;
   z.seenImpacts=impacts;
   if(avoided&&t.phase===z.phase)openWindow(this,z,'dodge');
  }
  z.observedHits=this.__azBossHits219||0;
  return ret;
 };
 // Only player-controlled direct attacks receive the modest window bonus.
 // Poison, ally damage, environment, passive retaliation, and diplomatic
 // effects retain their original numbers. No phase-gate skip is possible.
 const hurt0=Enemy.prototype.hurt;
 const DIRECT=new Set(['bite','proj','neural','wrath']);
 Enemy.prototype.hurt=function(d,a,kb,o){const s=G.sc;
  if(valid(s)&&s.bossRef===this&&o&&DIRECT.has(o.src)&&Number.isFinite(d)&&d>0){
   const z=ensure(s);
   if(z.window>0&&this.invul<=0&&this.spawnT<=0){d*=1.18;z.boostHits++;stats.boostHits++;}
  }
  return hurt0.call(this,d,a,kb,o);
 };
 // Analyse *currently visible native warning shapes*, never hidden enemy
 // patterns. An arrow means 'clear of current displayed warnings', not a
 // promise of immunity against moving foes or later attacks.
 function insideWarning(p,t,pad=0){if(!t||!(t.dur>0)||!Number.isFinite(t.x)||!Number.isFinite(t.y))return false;
  const rad=(p.r||0)+pad;
  if(t.kind==='circle'&&t.r>0){const ax=(p.x-t.x)/(t.r+rad),ay=(p.y-t.y)/(t.r*.72+rad);return ax*ax+ay*ay<=1;}
  if(t.kind==='line'&&t.len>0&&t.w>0){const a=t.a||0,dx=p.x-t.x,dy=p.y-t.y,along=dx*Math.cos(a)+dy*Math.sin(a),cross=-dx*Math.sin(a)+dy*Math.cos(a);
   return along>=-rad&&along<=t.len+rad&&Math.abs(cross)<=t.w*.5+rad;
  }
  return false;
 }
 function escapePoint(s){if(!valid(s))return null;
  const w=s.world,p=s.player,tele=w.tele.filter(t=>(t.kind==='circle'||t.kind==='line')&&t.dur>t.t&&t.dur>0);
  if(!tele.length||!tele.some(t=>insideWarning(p,t,3)))return null;
  // Bounded spatial search: 5 radii * 16 headings * at most 12 threats.
  const danger=tele.slice(-12),pad=2,margin=14,rad=Math.max(4,p.r||7);
  const safe=(pt)=>pt.x>=margin+rad&&pt.x<=640-margin-rad&&pt.y>=margin+rad&&pt.y<=360-margin-rad&&
   (!w.inside||w.inside(pt.x,pt.y,rad+2))&&(!w.los||w.los(p.x,p.y,pt.x,pt.y))&&
   !danger.some(t=>insideWarning(pt,t,pad));
  let best=null,bestScore=1e8;
  for(const r of [34,54,78,102,130])for(let i=0;i<16;i++){
   const a=Math.PI*2*i/16,pt={x:Math.round(p.x+Math.cos(a)*r),y:Math.round(p.y+Math.sin(a)*r),r:rad};
   if(!safe(pt))continue;
   // Closer wins, with a slight preference for routes away from the boss.
   const q=s.bossRef,nearBoss=Math.hypot(pt.x-q.x,pt.y-q.y)<q.r+rad+22?40:0;
   const score=r+nearBoss;
   if(score<bestScore){bestScore=score;best=pt;}
  }
  return best;
 }
 const draw0=drawTele;
 drawTele=function(c,w){draw0(c,w);const s=G.sc;
  if(!valid(s)||w!==s.world||UI.active)return;
  const pt=escapePoint(s);if(!pt){stats.escapeAbsent++;return}
  stats.escapes++;
  const p=s.player,dx=pt.x-p.x,dy=pt.y-p.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=.92;
  c.strokeStyle='#0a2830';c.lineWidth=4;
  c.beginPath();c.moveTo(p.x+ux*17,p.y+uy*17);c.lineTo(p.x+ux*31,p.y+uy*31);c.stroke();
  c.strokeStyle='#b4f7ff';c.lineWidth=2;c.beginPath();c.moveTo(p.x+ux*17,p.y+uy*17);c.lineTo(p.x+ux*31,p.y+uy*31);c.stroke();
  const x=Math.round(pt.x),y=Math.round(pt.y);
  c.strokeStyle='#102d36';c.lineWidth=4;c.strokeRect(x-7,y-7,14,14);
  c.strokeStyle='#c3f9ff';c.lineWidth=1;c.strokeRect(x-7,y-7,14,14);
  c.fillStyle='#ffffff';c.fillRect(x-1,y-1,3,3);
  c.restore();stats.rendered++;
 };
 // Very short tactical feedback next to the queen, never over player sprite.
 const drawBack0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){if(drawBack0)drawBack0.apply(this,arguments);
  if(!valid(this))return;const z=ensure(this);if(z.window<=0)return;
  const q=this.bossRef,r=q.r+11,frac=z.window/DURATION[z.phase],a=this.target;
  c.save();c.globalCompositeOperation='source-over';c.strokeStyle='#102b35';c.lineWidth=4;
  c.beginPath();c.ellipse(q.x,q.y,r,r*.78,0,0,Math.PI*2);c.stroke();
  c.strokeStyle='#b7fbff';c.lineWidth=2;c.beginPath();c.ellipse(q.x,q.y,r,r*.78,0,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(frac,0,1));c.stroke();c.restore();
 };
 const capture0=RunState.capture;
 RunState.capture=function(s){const snap=capture0.apply(this,arguments);
  if(valid(s)&&snap?.globals){const z=ensure(s);snap.globals.azCounter218={version:1,target:z.target,seed:z.seed,phase:z.phase,window:z.window,cooldown:z.cooldown,seenEscorts:z.seenEscorts,pendingEscort:z.pendingEscort,seenImpacts:z.seenImpacts,observedHits:z.observedHits,opportunities:z.opportunities,boostHits:z.boostHits};}
  return snap;
 };
 const restore0=RunState.restore;
 RunState.restore=function(s,snap){const ok=restore0.apply(this,arguments);if(!ok||!valid(s))return ok;
  const z=ensure(s),t=theatre.ensure(s),v=snap?.globals?.azCounter218;
  if(v?.version===1&&v.target===s.target&&v.seed===z.seed){
   z.phase=Math.max(phase(s),clamp(v.phase,1,3))|0;
   // Expire a pre-save opportunity instead of granting free damage after load.
   z.window=0;z.cooldown=Math.max(1.4,clamp(v.cooldown,0,30));
   z.seenEscorts=!!v.seenEscorts||!!t.guardBroken;z.pendingEscort=false;
   z.seenImpacts=Math.max(t.impacts||0,Math.floor(clamp(v.seenImpacts,0,100000)));
   z.observedHits=s.__azBossHits219||0;z.opportunities=Math.floor(clamp(v.opportunities,0,100000));z.boostHits=Math.floor(clamp(v.boostHits,0,100000));stats.restores++;
  }else{z.window=0;z.cooldown=2.5;z.seenEscorts=!!t.guardBroken;z.pendingEscort=false;z.seenImpacts=t.impacts||0;z.observedHits=s.__azBossHits219||0;stats.legacy++;}
  return ok;
 };
 window.__AZ_COUNTER218={version:'21.8',stats,valid,ensure,insideWarning,escapePoint,current:()=>{const s=G.sc;if(!valid(s))return null;const z=ensure(s);return{target:z.target,phase:z.phase,window:z.window,cooldown:z.cooldown,opportunities:z.opportunities,boostHits:z.boostHits}}};
})();
