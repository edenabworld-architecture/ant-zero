'use strict';
/* ANT//ZERO v24.8 — NATIVE ROYAL CHOREOGRAPHY (22 queens + 15 midbosses)
 * Completion axis: boss visual acting / attack synchronization under load.
 * Pixel art is drawn by the ORIGINAL renderer; presentation-only transforms
 * do not move collision geometry, affect health, speed, projectiles or loot.
 * Zero per-frame canvas allocation, bounded strokes and reduced-motion path.
 */
(function(){
 const mid=window.__AZ_DUEL247,bosses=window.__AZ_BOSS216;
 if(!mid||mid.native.length!==15||!bosses)throw Error('v24.8 needs v24.7 royal duel and v21.6 queen theatre');
 const MID=new Set(mid.native);
 const MAX=Object.freeze({phase:1.05,hit:.16,release:.29,break:.65});
 const stat={activeFrames:0,draws:0,poses:0,readouts:0,phaseSignals:0,realHits:0,casts:0,releases:0,interrupts:0,resetOnRestore:0,limited:0,visualEffects:0};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
 const reduced=()=>!!Save.data?.opt?.reducedMotion;
 const quality=()=>window.__AZ_JUICE_PERF?.quality??2;
 const active=(s,e=s?.bossRef)=>!!(s instanceof RunScene && s===G.sc&&!s.training&&!s.cleared&&!s.done&&
  s.world&&s.player&&e===s.bossRef&&e&&!e.dead&&e.hp>0&&e.spawnT<=0&&
  (s.node?.type==='midboss'&&MID.has(e.type)||
   s.node?.type==='boss'&&((e.D?.caste==='queen'&&!!window.__AZ_TARGET200?.COLONIES?.[s.target])||e.type==='queen')));
 const phase=e=>clamp(Math.floor(e.mbPhase||e.azPhase||e.phase||1),1,3)|0;
 const color=e=>ANT_COLONIES?.[e.D?.family]?.color||('#'+(e.type==='queen'?'ff879e':'eab8a0'));
 const windy=e=>!!(e&&(mid.WIND.has(e.state)||['wind','roar','colony_wind','needle_wind','jump_wind','aim','slam'].includes(e.state)));
 const warning=(s,e)=>{let count=0,near=null;
  for(let i=0;i<s.world.tele.length;i++){
   const t=s.world.tele[i];if(t.owner!==e&&!(s.node?.type==='boss'&&t.azBossCue219?.source==='theatre'))continue;
   if(!Number.isFinite(t.dur)||t.dur<=0||!Number.isFinite(t.t)||t.t>=t.dur)continue;
   if(++count>16)break;
   if(!near||t.t/t.dur>near.t/near.dur)near=t;
  }
  return {count,progress:near?clamp(near.t/near.dur,0,1):0};
 };
 function make(e){return{phase:phase(e),state:String(e.state||''),hp:e.hp,age:0,
  phaseT:0,hitT:0,releaseT:0,breakT:0,combo:0,attack:0,lastWarn:0,visualSerial:0,
  interruptCount:e.__azDuel247?.interrupts||0};}
 function ensure(e){return e.__azRoyal248||(e.__azRoyal248=make(e));}
 function reset(e){e.__azRoyal248=make(e);return e.__azRoyal248;}
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,kb,o){const s=G.sc,yes=active(s,this),before=this.hp;
  const result=hurt0.apply(this,arguments);
  if(yes&&this.hp<before){const z=ensure(this),amount=before-this.hp;
   z.hitT=MAX.hit;z.combo=clamp(amount/Math.max(this.maxhp,.001)*15,.12,1);
   stat.realHits++;
   // The core and previous modules already own SFX, damage and hitstop.
   // This layer never duplicates sound or changes combat damage.
  }
  return result;
 };
 // Driven by the real simulation clock; no appearance timers advance in menus,
 // hitstop, tab background, autosave or paused frames.
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const before=this.clock||0,result=update0.apply(this,arguments);
  if(!active(this)||!Number.isFinite(dt)||dt<=0||this.clock<=before)return result;
  const e=this.bossRef,z=ensure(e),step=clamp(this.clock-before,0,.06),current=phase(e),w=warning(this,e),isWind=windy(e);
  if(current!==z.phase){z.phase=current;z.phaseT=MAX.phase;z.breakT=0;z.releaseT=0;z.lastWarn=0;z.attack=0;stat.phaseSignals++;}
  if(e.state!==z.state){
   if(isWind){z.attack++;stat.casts++;}
   if(!isWind&&['wind','mb_wind_fan','mb_wind_call','mb_wind_ring','mb_wind_lunge','mb_wind_silk','mb_wind_charge','mb_wind_slam','roar'].includes(z.state)){
    if(e.state!=='mb_recover'||e.__azDuel247?.weak<=0){z.releaseT=MAX.release;stat.releases++;}
   }
   z.state=String(e.state||'');
  }
  const interrupt=e.__azDuel247?.interrupts||0;
  if(interrupt>z.interruptCount){z.breakT=MAX.break;z.releaseT=0;stat.interrupts+=interrupt-z.interruptCount;}
  z.interruptCount=interrupt;
  z.age+=step;z.phaseT=Math.max(0,z.phaseT-step);z.hitT=Math.max(0,z.hitT-step);
  z.releaseT=Math.max(0,z.releaseT-step);z.breakT=Math.max(0,z.breakT-step);
  z.lastWarn=w.progress;z.hp=e.hp;stat.activeFrames++;
  return result;
 };
 const status=(s,e)=>{const z=ensure(e),w=warning(s,e),weak=!!(e.__azDuel247?.weak>0||e.breakT>0||s.__azCounter218?.window>0);
  if(z.phaseT>0)return{kind:'phase',v:z.phaseT/MAX.phase,label:'페이즈 전환',col:'#f5dd9e'};
  if(z.breakT>0||weak)return{kind:'break',v:z.breakT>0?z.breakT/MAX.break:1,label:'반격 기회',col:'#a6f6f3'};
  if(w.count>0)return{kind:'warning',v:w.progress,label:'공격 예고',col:'#ffb27a'};
  if(windy(e))return{kind:'warning',v:Math.max(.12,1-clamp(e.st/(e.stMax||1),0,1)),label:'공격 준비',col:'#ffb27a'};
  if(z.releaseT>0)return{kind:'release',v:z.releaseT/MAX.release,label:'공격 발동',col:'#ffdfbd'};
  if(z.hitT>0)return{kind:'hit',v:z.hitT/MAX.hit,label:'피격',col:'#f4e7dd'};
  return{kind:'idle',v:0,label:'',col:color(e)};
 };
 function pose(c,e,draw,args){const s=G.sc;if(!active(s,e))return draw.apply(e,args);
  const z=ensure(e);stat.draws++;
  if(reduced()||quality()===0)return draw.apply(e,args);
  const st=status(s,e);let sx=1,sy=1,rot=0,dx=0,dy=0;
  if(st.kind==='phase'){const pulse=Math.sin((1-st.v)*Math.PI*2);sx=1+.032*pulse;sy=1-.025*pulse;dy=-1.3*Math.abs(pulse);}
  else if(st.kind==='warning'){const p=st.v;
   sx=1-.026*p;sy=1+.038*p;dx=-Math.cos(e.face||0)*2*p;dy=-Math.sin(e.face||0)*1.5*p;rot=.012*Math.sin(z.age*14);
  }else if(st.kind==='release'){sx=1+.06*st.v;sy=1-.047*st.v;dx=Math.cos(e.face||0)*2.5*st.v;}
  else if(st.kind==='hit'){const p=st.v*z.combo;sx=1-.046*p;sy=1+.035*p;dx=-Math.cos(e.face||0)*2*p;}
  else if(st.kind==='break'){sy=1-.018*st.v;sx=1+.012*st.v;}
  if(Math.abs(sx-1)+Math.abs(sy-1)+Math.abs(dx)+Math.abs(dy)<.002)return draw.apply(e,args);
  c.save();c.translate(e.x+dx,e.y+dy);c.rotate(rot);c.scale(sx,sy);c.translate(-e.x,-e.y);
  try{const result=draw.apply(e,args);stat.poses++;return result;}finally{c.restore();}
 }
 const enemyDraw=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){return pose(c,this,enemyDraw,arguments)};
 // The legacy five-front Queen owns a separate draw override, unlike the
 // twenty-two target queens (native Enemy). Both render the SAME art asset.
 const queenDraw=Queen.prototype.draw;
 Queen.prototype.draw=function(c){return pose(c,this,queenDraw,arguments)};
 const back0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){const out=back0?.apply(this,arguments);if(!active(this)||UI.active)return out;
  const e=this.bossRef,st=status(this,e),q=quality();if(st.kind==='idle'||q===0){stat.limited++;return out;}
  const r=Math.max(17,e.r+8),x=Math.round(e.x),y=Math.round(e.y+3),p=clamp(st.v,0,1);
  c.save();c.globalCompositeOperation='source-over';c.lineWidth=1;
  c.strokeStyle=st.col;c.globalAlpha=.35+.22*p;
  c.beginPath();c.ellipse(x,y,r+3,r*.77,0,-Math.PI/2,-Math.PI/2+Math.PI*2*(st.kind==='warning'?p:1));c.stroke();
  if(q>1&&st.kind==='phase'){
   c.globalAlpha=.24*p;for(let i=0;i<6;i++){
    const a=(Math.PI*2*i/6)+(1-p)*.28,cx=Math.cos(a),cy=Math.sin(a),rr=r+4;
    c.beginPath();c.moveTo(x+cx*rr,y+cy*rr*.75);c.lineTo(x+cx*(rr+10),y+cy*(rr+10)*.75);c.stroke();
   }
  }
  c.restore();stat.visualEffects++;return out;
 };
 const front0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(c){const out=front0?.apply(this,arguments);if(!active(this)||UI.active)return out;
  const e=this.bossRef,st=status(this,e),q=quality();if(st.kind==='idle'||q===0){stat.limited++;return out;}
  const x=Math.round(clamp(e.x,46,594)),y=Math.round(clamp(e.y-e.r-33,34,309)),w=54;
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=.89;
  c.fillStyle='#0b1c28';c.fillRect(x-w/2,y,w,10);
  c.strokeStyle=st.col;c.lineWidth=1;c.strokeRect(x-w/2+.5,y+.5,w-1,9);
  c.fillStyle=st.col;c.fillRect(x-w/2+2,y+7,Math.round((w-4)*clamp(st.v,0,1)),2);
  c.font='7px monospace';c.textAlign='center';c.textBaseline='top';c.fillStyle='#fff7df';c.fillText(st.label,x,y+1);
  c.restore();stat.readouts++;return out;
 };
 const restore0=RunState.restore;
 RunState.restore=function(s,snap){const ok=restore0.apply(this,arguments);
  if(ok&&active(s)){reset(s.bossRef);stat.resetOnRestore++;}
  return ok;
 };
 window.__AZ_ROYAL248={version:'24.8',roster:{midboss:MID.size,queens:Object.keys(window.__AZ_TARGET200?.COLONIES||{}).length},stat,
  active,ensure,reset,status,warning,phase};
})();
