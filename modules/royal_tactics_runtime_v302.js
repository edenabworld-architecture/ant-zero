'use strict';
/* ANT//ZERO 30.2 — F10 live royal battlefield director.
 * A full tactical identity is active only inside the actual selected boss
 * encounter; ordinary mobs, 44 ecology factions and training are untouched.
 * Every strike has an explicit telegraph, capped world entities and cancelable
 * callbacks. Native queen/guardian AI remains the baseline underneath it.
 */
(()=>{
 if(window.__AZ_ROYAL_TACTICS302)return;
 const D=window.__AZ_ROYAL_PROFILES302,F=window.__AZ_F10_300,R=window.__AZ_ROSTER288;
 if(!D||!F||!R)throw Error('F10/302 runtime dependencies missing');
 const lim=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
 const stats={attached:0,attacks:0,byMove:{},byId:{},phaseTransitions:0,queued:0,canceled:0,hits:0,
   shields:0,summons:0,heals:0,mobility:0,restores:0,crowdDeferrals:0,safeDeferrals:0};
 const byId=D.byId;
 const activeBoss=(sc,e)=>{
  if(!sc||!e||sc.training||sc.cleared||sc.done||sc.node?.type!=='boss'&&sc.node?.type!=='midboss')return null;
  if(sc.azRoyalF10&&e.azRoyalSlotId===sc.azRoyalF10&&F.eligible(sc,F.byId.get(sc.azRoyalF10)||null))return byId.get(e.azRoyalSlotId)||null;
  if(sc.azRoyalHunt288&&e.__azRoyalHunt288===sc.azRoyalHunt288){const b=R.byId.get(sc.azRoyalHunt288);
   if(b&&sc.node?.type===(b.kind==='queen'?'boss':'midboss')&&R.validateRun(sc,b.id))return byId.get(b.id)||null;}
  return null;
 };
 function currentPhase(p,e){
  const native=lim(Math.round(e.phase||1),1,3);
  // The 35 new queens already have mandatory native gates. The 38 adapted
  // native bosses (including midbosses) may have only one/two native phases:
  // their independent royal tactic grammar still progresses through all 3
  // health-gated stages instead of remaining in stage two forever.
  if(p.kind==='independent')return native;
  const ratio=e.hp/Math.max(1,e.maxhp);
  return Math.max(native,ratio<=.33?3:ratio<=.66?2:1);
 }
 function attach(sc,e,p){
  if(!p||!e)return null;
  let z=e.__azRoyal302;
  if(z&&z.id===p.id)return z;
  const r=sc.__azTactRestore302;
  z={id:p.id,phase:currentPhase(p,e),cd:2.4+(p.order%7)*.14,casts:0,
   generation:0,lastSkill:'',room:sc.node?.id,world:sc.world,first:true};
  if(r&&r.id===p.id&&r.room===sc.node?.id){z.cd=lim(Number(r.cd)||2.6,1.3,18);
   z.casts=lim(Math.floor(Number(r.casts)||0),0,1000000);z.phase=currentPhase(p,e);stats.restores++;}
  e.__azRoyal302=z;stats.attached++;return z;
 }
 function direction(sc,e,p){
  const pl=sc.player,dx=pl.x-e.x,dy=pl.y-e.y,lead=p.behavior==='hunter'?.08:p.behavior==='artillery'?.18:p.behavior==='trickster'?.24:.05;
  const tx=lim(pl.x+(pl.vx||0)*lead,43,597),ty=lim(pl.y+(pl.vy||0)*lead,43,315);
  return{x:tx,y:ty,a:Math.atan2(ty-e.y,tx-e.x),s:Math.hypot(dx,dy)};
 }
 function moveBoss(e,w,x,y){if(w.inside(x,y,e.r+3)&&w.los(e.x,e.y,x,y)){e.x=x;e.y=y;stats.mobility++;return true}return false;}
 function cast(sc,e,p,z,skill){
  const w=sc.world,pl=sc.player;
  if(!w?.tele||!w?.projs||!w?.enemies||pl.hp<=0)return false;
  if(w.tele.length>5||w.projs.length>65||w.enemies.length>25){stats.crowdDeferrals++;z.cd=.9;return false;}
  if(e.spawnT>0||e.invul>0||e.breakT>0||e.stun>0||UI.active){stats.safeDeferrals++;z.cd=.5;return false;}
  if(window.__AZ_ROYAL_FLOW316&&!window.__AZ_ROYAL_FLOW316.reserve(sc,e,'tactics',p.windup+.26)){stats.safeDeferrals++;z.cd=.48;return false;}
  const phase=z.phase,origin={x:e.x,y:e.y},aim=direction(sc,e,p),world=w,node=sc.node,seq=++z.generation;
  const delay=lim(p.windup+(phase===1?.22:phase===2?.12:0),.78,1.55),strength=p.strength;
  const okay=()=>G.sc===sc&&sc.world===world&&sc.node===node&&sc.bossRef===e&&!sc.done&&!sc.cleared&&e.hp>0&&!e.dead&&e.breakT<=0&&e.invul<=0&&e.__azRoyal302===z&&z.generation===seq&&z.phase===currentPhase(p,e);
  const dmg=(x,y,r,mode='strike')=>{
   if(!okay()||pl.dashT>0)return false;
   if(Math.hypot(pl.x-x,(pl.y-y)*1.32)>r+(pl.r||0))return false;
   const dealt=pl.hurt(lim(Math.round((5+phase*3+(e.dmg||10)*.19)*strength),4,23),x,y);
   if(dealt){stats.hits++;if(mode==='venom')pl.venomT=Math.max(pl.venomT||0,1.4+phase*.24);
    if(mode==='tangle')pl.tangleT=Math.max(pl.tangleT||0,.7+phase*.14);}
   return !!dealt;
  };
  const circ=(x,y,r,offset=0,mode='strike',effect)=>{
   x=lim(x,35,605);y=lim(y,35,325);r=lim(r,15,88);
   w.tele.push({kind:'circle',owner:e,royal302:true,x,y,r,t:0,dur:delay+offset,col:p.color,
    fn:()=>{if(!okay()){stats.canceled++;return;}dmg(x,y,r,mode);effect?.();try{FX.ring(x,y,r+4,p.color,.25,1)}catch(_){}}});stats.queued++;
  };
  const beam=(x,y,a,len,width,offset=0,mode='strike',effect)=>{
   len=lim(len,90,400);width=lim(width,11,42);
   w.tele.push({kind:'line',owner:e,royal302:true,x,y,a,len,w:width,t:0,dur:delay+offset,col:p.color,
    fn:()=>{if(!okay()){stats.canceled++;return;}
     const dx=pl.x-x,dy=pl.y-y,along=dx*Math.cos(a)+dy*Math.sin(a),side=-dx*Math.sin(a)+dy*Math.cos(a);
     if(along>=-(pl.r||0)&&along<=len+(pl.r||0)&&Math.abs(side)<=width/2+(pl.r||0))dmg(pl.x,pl.y,20,mode);
     effect?.();}});stats.queued++;
  };
  const bullets=(n,speed,angle,spread,mode='strike')=>{
   if(!okay())return;
   const max=Math.min(9,n,Math.max(0,75-w.projs.length));
   for(let i=0;i<max;i++){const a=angle+(i-(max-1)/2)*spread;
    w.projs.push(new Projectile(e.x,e.y,a,speed,{team:'e',dmg:lim(e.dmg*.29*strength,2,12),col:p.color,r:2.4,life:2.8,
     ...(mode==='venom'?{venom:1.4}:mode==='tangle'?{tangle:.65}:{})}));}
  };
  const allies=(count=1)=>{if(!okay())return;const type=ENEMY[p.family+'_soldier']?p.family+'_soldier':'soldier';
   for(let i=0;i<Math.min(count,3)&&w.enemies.length<24;i++){
    const a=aim.a+(i-.5)*1.6,x=e.x+Math.cos(a)*35,y=e.y+Math.sin(a)*25;
    if(w.inside(x,y,11)){sc.spawnEnemy(type,x,y);stats.summons++;}}
  };
  const heal=(fraction)=>{if(!okay())return;e.hp=Math.min(e.maxhp,e.hp+Math.round(e.maxhp*fraction));stats.heals++;};
  const radius=21+phase*6+(p.order%4)*3,theta=p.moveAngle;
  switch(skill){
   case 'crosscut':beam(origin.x,origin.y,aim.a+theta,225+phase*18,14+phase*4);beam(origin.x,origin.y,aim.a+.42+theta,215,13,.18);break;
   case 'encircle':circ(aim.x-23,aim.y,25,.04);circ(aim.x+23,aim.y,25,.18);if(phase===3)circ(aim.x,aim.y-24,20,.32);break;
   case 'venom_bloom':circ(aim.x,aim.y,radius,0,'venom');if(phase>1)circ(aim.x+32,aim.y+12,20,.3,'venom');break;
   case 'burrow_dash':beam(origin.x,origin.y,aim.a,235,18,0,'strike',()=>moveBoss(e,w,origin.x+Math.cos(aim.a)*56,origin.y+Math.sin(aim.a)*56));break;
   case 'royal_brood':circ(origin.x,origin.y,32,0,'strike',()=>allies(phase===3?3:1));break;
   case 'bulwark_pulse':circ(origin.x,origin.y,38+phase*11,0,'strike',()=>heal(.006));break;
   case 'arrow_fan':beam(origin.x,origin.y,aim.a,155,17,0,'strike',()=>bullets(phase+2,127,aim.a,.18));break;
   case 'pheromone_net':circ(aim.x,aim.y,radius+8,0,'tangle');if(phase===3)circ(aim.x-40,aim.y,21,.2,'tangle');break;
   case 'fault_lines':beam(75,aim.y,0,490,16,.06);beam(aim.x,40,Math.PI/2,270,13,.21);break;
   case 'predator_mark':circ(aim.x+Math.cos(aim.a)*13,aim.y+Math.sin(aim.a)*13,radius+5,0,'tangle');break;
   case 'spore_rain':for(let i=0;i<Math.min(4,phase+1);i++)circ(aim.x+Math.cos(i*2.4+p.order)*29,aim.y+Math.sin(i*2.4+p.order)*25,18,.16*i,'venom');break;
   case 'double_pincer':beam(origin.x,origin.y,aim.a-.32,205,16);beam(origin.x,origin.y,aim.a+.32,205,16,.2);break;
   case 'blood_drain':circ(aim.x,aim.y,31+phase*5,0,'strike',()=>heal(.01));break;
   case 'battle_cry':circ(origin.x,origin.y,29+phase*6,0,'strike',()=>{allies(phase>1?2:1);heal(.004)});break;
   case 'crescent':beam(origin.x,origin.y,aim.a+1.1,170,17,0);beam(origin.x,origin.y,aim.a-1.1,170,17,.25);break;
   case 'shadow_hunt':circ(aim.x+29,aim.y,24,0,'strike',()=>moveBoss(e,w,aim.x+Math.cos(aim.a+Math.PI/2)*42,aim.y+Math.sin(aim.a+Math.PI/2)*42));break;
   case 'mine_walk':for(let i=0;i<3;i++)circ(aim.x+Math.cos(p.order+i*2.09)*39,aim.y+Math.sin(p.order+i*2.09)*30,21,.24*i);break;
   case 'tide_front':for(let i=0;i<Math.min(4,phase+1);i++)circ(lim(aim.x-48+i*32,48,592),aim.y+(i%2?12:-12),20,.12*i,'venom');break;
   case 'royal_spiral':for(let i=0;i<Math.min(4,phase+1);i++)beam(origin.x,origin.y,aim.a+i*.41-.6,165,12,.15*i);break;
   default:throw Error('F10 unimplemented royal skill: '+skill);
  }
  stats.attacks++;stats.byMove[skill]=(stats.byMove[skill]||0)+1;stats.byId[p.id]=(stats.byId[p.id]||0)+1;
  z.casts++;z.lastSkill=skill;
  try{window.__AZ_ROYAL_ECOLOGY304?.afterCast?.(sc,e,p,z,skill)}catch(err){try{console.warn("royal ecology cast",err)}catch(_){}}
  z.cd=lim(p.tempo-(phase-1)*.47+((z.casts%3)-1)*.16,3.6,13.4);
  try{Sfx.play('warn')}catch(_){ }
  return true;
 }
 const spawn0=RunScene.prototype.spawnEnemy;
 RunScene.prototype.spawnEnemy=function(type,x,y){const e=spawn0.apply(this,arguments),p=activeBoss(this,e);if(p)attach(this,e,p);return e;};
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const prev=this.clock||0,out=update0.apply(this,arguments);
  const e=this.bossRef,p=activeBoss(this,e);
  if(!p||!e||e.dead||UI.active||G.sc!==this)return out;
  const delta=lim((this.clock||0)-prev,0,.12);
  if(!delta)return out;
  const z=attach(this,e,p),phase=currentPhase(p,e);
  if(phase!==z.phase||z.world!==this.world||z.room!==this.node?.id){
   // Every phase replaces the old attack grammar. Native and F10 telegraphs
   // owned by this boss must not resolve against a new phase or saturate the
   // danger budget; they are invalidated before the next royal warning.
   if(this.world?.tele)this.world.tele=this.world.tele.filter(t=>t.owner!==e);
   z.generation++;z.phase=phase;z.world=this.world;z.room=this.node?.id;z.cd=1.4+phase*.3;stats.phaseTransitions++;
   try{HUD.say('왕실 전술 '+phase+'/3 · '+p.name,p.color,D.LABELS[p.phaseSkills[phase-1]]+' · 예고 구역을 회피하세요')}catch(_){ }
   return out;
  }
  if(e.invul>0||e.breakT>0||e.spawnT>0)return out;
  z.cd-=delta;
  if(z.cd<=0){const base=p.phaseSkills[phase-1];let skill=base;
   try{skill=window.__AZ_ROYAL_ECOLOGY304?.choose?.(this,e,p,z,base)||base}catch(err){try{console.warn('royal ecology select',err)}catch(_){}}
   if(!D.SKILLS.includes(skill))skill=base;
   cast(this,e,p,z,skill);
  }
  return out;
 };
 const cap0=RunState.capture;
 RunState.capture=function(sc){const out=cap0.apply(this,arguments),e=sc.bossRef,z=e?.__azRoyal302;
  if(out&&z){out.globals=out.globals||{};out.globals.royalTactics302={id:z.id,room:sc.node?.id,phase:z.phase,
   cd:lim(z.cd,0,18),casts:lim(z.casts,0,1000000)};}return out;};
 const restore0=RunState.restore;
 RunState.restore=function(sc,snap){const out=restore0.apply(this,arguments);if(!out)return out;
  const r=snap?.globals?.royalTactics302;
  sc.__azTactRestore302=r&&byId.has(r.id)?r:null;
  const e=sc.bossRef,p=activeBoss(sc,e);
  if(p)attach(sc,e,p);
  return out;};
 const draw0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(ctx){const out=draw0?.apply(this,arguments),e=this.bossRef,p=activeBoss(this,e),z=e?.__azRoyal302;
  if(!ctx||!p||!z||UI.active||G.sc!==this)return out;
  try{ctx.save();ctx.fillStyle='rgba(8,16,23,.87)';ctx.fillRect(338,103,285,32);
   ctx.strokeStyle=p.color;ctx.lineWidth=1;ctx.strokeRect(338.5,103.5,284,31);
   ctx.fillStyle=p.color;ctx.font='11px sans-serif';ctx.textAlign='left';
   ctx.fillText(`왕실 전술 · ${z.phase}/3 · ${D.LABELS[p.phaseSkills[z.phase-1]]}`,346,117);
   ctx.fillStyle='#f2e8d6';ctx.fillText(`${p.group} · ${p.tempo.toFixed(1)}초 리듬 · 회피 후 공격`,346,130);
   ctx.restore();}catch(err){try{ctx.restore()}catch(_){}}
  return out;
 };
 window.__AZ_ROYAL_TACTICS302={version:'30.2',stats,activeBoss,currentPhase,attach,cast,
  inspect:()=>({...D.inspect(),...stats,liveAttacks:Object.keys(stats.byId).length})};
})();
