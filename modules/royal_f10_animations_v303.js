'use strict';
/* ANT//ZERO v30.18 — F10 35 royal boss directional full-body animation.
 * Derived from existing approved phase sprites. Every sprite is a distinct
 * 96x96 native-pixel transparent PNG, not a collage or run-time color filter.
 * This is presentation only: no damage, cooldown, RNG, save or collision edits.
 * Real active attack telegraphs determine windup/release, not fake timers alone.
 * v30.18 adds species mass, smooth facing, anticipation, lunge, recoil and
 * phase expansion at the real combat scale. Gameplay state is never mutated.
 */
(()=>{
 if(window.__AZ_F10_ANIM303)return;
 const F=window.__AZ_F10_300,T=window.__AZ_ROYAL_TACTICS302;
 if(!F||!T)throw Error('F10/303 requires F10 and royal tactics runtime');
 const POSES=Object.freeze({idle:4,windup:4,attack:6,hurt:4,phase:4}),FPS=12;
 const LIMIT=80,CACHE=new Map(),LOADING=new Set(),MISSING=new Set();
 const stats={bosses:35,phases:3,framesPerPhase:22,expectedFrames:2310,requests:0,ready:0,failed:0,
  framesDrawn:0,poses:{},attacks:0,hits:0,phasesChanged:0,evictions:0,resets:0,restores:0,
  directionalDraws:0,turnSteps:0,anticipations:0,lunges:0,recoils:0,phaseExpansions:0,reducedMotionDraws:0,
  byShape:{},byRole:{}};
 const bound=(x,l,h)=>Math.max(l,Math.min(h,Number(x)||0));
 const MASS=Object.freeze({orb:1.05,hook:.9,thorn:1,lobed:1.12,branch:1.04,shield:1.24,oval:1,
  wing:.82,plate:1.16,husk:1.18,slat:1.08,forked:.94,giant:1.35,needle:.76,hive:1.32,twin:1.08});
 const SCALE=Object.freeze({orb:1.02,hook:.98,thorn:1,lobed:1.03,branch:1.02,shield:1.06,oval:1,
  wing:1.02,plate:1.04,husk:1.05,slat:1.03,forked:1,giant:1.12,needle:.94,hive:1.1,twin:1.04});
 const LUNGE=Object.freeze({assault:10,bulwark:4,toxin:5,dash:13,scout:7,sustain:3,spiral:6,tide:5,
  burrow:9,mirror:7,frenzy:11,brood:3});
 function target(sc,e){return !!(sc&&e&&sc.bossRef===e&&e.azRoyalSlotId&&F.byId.has(e.azRoyalSlotId)
  &&sc.azRoyalF10===e.azRoyalSlotId&&!sc.cleared&&!sc.done&&sc.world&&G.sc===sc);}
 function readyFor(sc,e){return target(sc,e)&&!!frame(sc,e,false);}
 function castStamp(e){return Number(e.__azRoyal302?.casts||0)+Number(e.__f10?.casts||0)+
  Number(e.__azEco304?.hazardCasts||0)+Number(e.__azSeals305?.pulses||0);}
 function initial(e){return{phase:Math.max(1,Math.min(3,e.phase|0||1)),clock:0,hit:0,phasePulse:0,
  cast:castStamp(e),wasWarning:false,attack:0,windClock:0,windTotal:1.15,room:null,world:null,
  facing:Number.isFinite(e.face)?e.face:0,aim:Number.isFinite(e.face)?e.face:0,turnVelocity:0};}
 function state(e){return e.__azRoyal303||(e.__azRoyal303=initial(e));}
 function path(id,phase,pose,i){return `assets/royal_f10_species_motion_v315/${id}/phase${phase}/${pose}/${String(i).padStart(2,'0')}.png`;}
 function image(p){
  const found=CACHE.get(p);if(found){CACHE.delete(p);CACHE.set(p,found);return found;}
  if(LOADING.has(p)||MISSING.has(p))return null;
  LOADING.add(p);stats.requests++;
  const im=new Image();im.decoding='async';
  im.onload=()=>{LOADING.delete(p);if(im.naturalWidth!==96||im.naturalHeight!==96){stats.failed++;MISSING.add(p);return;}
   CACHE.set(p,im);stats.ready++;while(CACHE.size>LIMIT){CACHE.delete(CACHE.keys().next().value);stats.evictions++;}};
  im.onerror=()=>{LOADING.delete(p);MISSING.add(p);stats.failed++};im.src=p;return null;
 }
 function warnings(sc,e){return sc.world?.tele?.filter(t=>t.owner===e&&Number(t.dur)>0)||[];}
 function pose(sc,e){const z=state(e),p=Math.max(1,Math.min(3,e.phase|0||1));
  if(z.phasePulse>0)return{pose:'phase',index:Math.min(3,Math.floor((.66-z.phasePulse)/.165))};
  if(z.hit>0)return{pose:'hurt',index:Math.min(3,Math.floor((.38-z.hit)/.095))};
  const danger=warnings(sc,e);
  if(danger.length){let remaining=Infinity,total=1;
   for(const tele of danger){remaining=Math.min(remaining,Math.max(0,(tele.dur||1)-(tele.t||0)));total=Math.max(total,tele.dur||1)}
   const ratio=bound(1-remaining/total,0,.999);return{pose:'windup',index:Math.min(3,Math.floor(ratio*4))};
  }
  if(z.attack>0)return{pose:'attack',index:Math.min(5,Math.floor((.5-z.attack)/(.5/6)))};
  return{pose:'idle',index:Math.floor(z.clock*FPS/3)%4};
 }
 function frame(sc,e,load=true){if(!target(sc,e))return null;
  const z=state(e),sel=pose(sc,e),p=path(e.azRoyalSlotId,z.phase,sel.pose,sel.index);
  const im=load?image(p):CACHE.get(p);
  return im?{im,...sel,path:p,phase:z.phase}:null;
 }
 function kinetics(sc,e,f){
  const z=state(e),profile=window.__AZ_ROYAL_PRESENCE317?.profiles?.get(e.azRoyalSlotId),boss=F.byId.get(e.azRoyalSlotId);
  const shape=profile?.shape||'oval',mass=MASS[shape]||1,base=SCALE[shape]||1,role=boss?.role||'assault';
  const reduced=!!Save.data?.opt?.reducedMotion,phase=Math.max(1,Math.min(3,e.phase|0||1));
  let x=0,y=0,sx=base,sy=base,rot=0,alpha=.9,trail=0;
  if(!reduced){
   const gait=Math.sin(z.clock*(3.9/mass)+(profile?.index||0)*.43),breath=Math.sin(z.clock*(2.2/mass)+(profile?.index||0));
   y+=gait*(1.15/mass);sx*=1+breath*.018/mass;sy*=1-breath*.014/mass;
   if(f.pose==='windup'){
    const q=(f.index+1)/4,force=(LUNGE[role]||6)/mass;x-=force*(.28+.42*q);sx*=1-.075*q;sy*=1+.065*q;
    rot+=(profile?.index%2?1:-1)*.025*q;stats.anticipations++;
   }else if(f.pose==='attack'){
    const q=Math.sin(((f.index+1)/6)*Math.PI),force=(LUNGE[role]||6)/Math.sqrt(mass);x+=force*q;
    sx*=1+.14*q;sy*=1-.09*q;rot+=(profile?.index%2?1:-1)*.045*q;trail=q;stats.lunges++;
   }else if(f.pose==='hurt'){
    const q=1-f.index/4;x-=6*q/mass;sx*=1-.08*q;sy*=1+.1*q;rot+=(profile?.index%2?1:-1)*.1*q;alpha=.82;stats.recoils++;
   }else if(f.pose==='phase'){
    const q=Math.sin(((f.index+1)/4)*Math.PI),grow=.08+.035*phase;sx*=1+grow*q;sy*=1+grow*q;y-=2*q;alpha=.94;stats.phaseExpansions++;
   }
  }else stats.reducedMotionDraws++;
  return{x,y,sx,sy,rot,alpha,trail,facing:z.facing,shape,role,mass,reduced};
 }
 function paint(g,sc,e){const f=frame(sc,e,true);if(!f)return false;const k=kinetics(sc,e,f),cx=Math.round(e.x),cy=Math.round(e.y-5);
  g.save();g.imageSmoothingEnabled=false;
  // Contact shadow remains in world orientation, making lunges and heavy bodies legible.
  g.globalAlpha=.16;g.fillStyle='#02070a';g.beginPath();g.ellipse(cx,Math.round(e.y+10),18*k.sx,6.5/k.mass,0,0,Math.PI*2);g.fill();
  g.translate(cx,cy);g.rotate(k.facing);
  if(k.trail>0){g.globalAlpha=.18*k.trail;g.strokeStyle=F.byId.get(e.azRoyalSlotId)?.color||'#ead09b';g.lineWidth=3;
   g.beginPath();g.moveTo(-29-k.trail*8,-8);g.lineTo(-18,0);g.lineTo(-29-k.trail*8,8);g.stroke();}
  g.translate(k.x,k.y);g.rotate(k.rot);g.scale(k.sx,k.sy);g.globalAlpha=k.alpha;
  // Original 48px hitbox contract stays fixed; all transforms are visual only.
  g.drawImage(f.im,-24,-24,48,48);g.restore();
  stats.framesDrawn++;stats.directionalDraws++;stats.poses[f.pose]=(stats.poses[f.pose]||0)+1;
  stats.byShape[k.shape]=(stats.byShape[k.shape]||0)+1;stats.byRole[k.role]=(stats.byRole[k.role]||0)+1;return true;
 }
 function advance(sc,e,delta){const z=state(e),phase=Math.max(1,Math.min(3,e.phase|0||1));
  if(phase!==z.phase){z.phase=phase;z.phasePulse=.66;z.hit=0;z.attack=0;z.wasWarning=false;
   stats.phasesChanged++;}
  if(z.world!==sc.world||z.room!==sc.node){z.world=sc.world;z.room=sc.node;
   z.hit=0;z.attack=0;z.wasWarning=false;stats.resets++;}
  z.clock+=delta;z.hit=Math.max(0,z.hit-delta);z.phasePulse=Math.max(0,z.phasePulse-delta);
  z.attack=Math.max(0,z.attack-delta);
  const pl=sc.player;if(pl&&Number.isFinite(pl.x)&&Number.isFinite(pl.y))z.aim=Math.atan2(pl.y-e.y,pl.x-e.x);
  let turn=((z.aim-z.facing+Math.PI*3)%(Math.PI*2))-Math.PI;
  const profile=window.__AZ_ROYAL_PRESENCE317?.profiles?.get(e.azRoyalSlotId),mass=MASS[profile?.shape]||1;
  const maxTurn=delta*(3.8/mass);turn=bound(turn,-maxTurn,maxTurn);z.facing+=turn;if(Math.abs(turn)>.0001)stats.turnSteps++;
  const casting=castStamp(e),pending=warnings(sc,e).length>0;
  if(casting>z.cast){z.cast=casting;stats.attacks++;z.wasWarning=true;z.attack=0;}
  if(z.wasWarning&&!pending){z.attack=.5;z.wasWarning=false;}
  else if(pending){z.wasWarning=true;z.attack=0;}
 }
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const prev=this.clock||0,out=update0.apply(this,arguments),e=this.bossRef;
  if(!target(this,e)||UI.active)return out;
  const delta=bound((this.clock||0)-prev,0,.12);if(delta>0)advance(this,e,delta);
  return out;};
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(){const before=this.hp,out=hurt0.apply(this,arguments),sc=G.sc;
  if(target(sc,this)&&this.hp<before&&this.hp>0){state(this).hit=.38;stats.hits++;}return out;};
 const draw0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(g){const out=draw0.apply(this,arguments),e=this.bossRef;
  if(g&&target(this,e))try{paint(g,this,e)}catch(_){ /* F10 static fallback remains available */ }
  return out;};
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(){const out=enter0.apply(this,arguments);
  if(this.bossRef?.azRoyalSlotId)delete this.bossRef.__azRoyal303;
  return out;};
 const restore0=RunState.restore;
 RunState.restore=function(){const out=restore0.apply(this,arguments);
  if(out&&this===RunState&&arguments[0]?.bossRef?.azRoyalSlotId){delete arguments[0].bossRef.__azRoyal303;stats.restores++;}
  return out;};
 window.__AZ_F10_ANIM303=Object.freeze({version:'30.18',POSES,FPS,MASS,SCALE,LUNGE,stats,frame,paint,pose,state,target,readyFor,kinetics,advance,
  get status(){return{...stats,cached:CACHE.size,pending:LOADING.size,missing:MISSING.size}}});
})();
