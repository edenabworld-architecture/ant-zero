'use strict';
/* ANT//ZERO v23.3 — the blast queen commands, and can lose, a living fuse relay. */
(function(){
 const VERSION='23.3-blast-queen-relay',COLOR='#ffc47f',stats={orders:0,armed:0,cancelled:0,countered:0,rewards:0,restores:0,draws:0};
 const valid=s=>s instanceof RunScene&&!s.training&&!s.done&&!s.cleared&&['blast','little_fire'].includes(s.target)&&s.node?.type==='boss'&&s.world&&s.bossRef&&!s.bossRef.dead;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function clearGroup(s,serial){for(const e of s.world?.enemies||[])if(e.type==='blast_micro'&&e.__azRelayGroup===serial){e.__azRelayApproachT=0;e.__azRelayGroup=0} }
 function cancel(s,reason){const order=s.__azRelay233;if(!order)return false;clearGroup(s,order.serial);s.world.tele=s.world.tele.filter(t=>!t.azRelay233);s.__azRelay233=null;s.__azRelayCd=Math.max(s.__azRelayCd||0,reason==='counter'?3.2:2.4);stats.cancelled++;
  if(reason==='counter'){stats.countered++;FX.ring(order.x,order.y,38,'#abf6dc',.48,2);HUD.say('점화 신호 차단','#abf6dc','지휘 개체를 처치해 연쇄 자폭 명령을 끊었습니다');Sfx.play('crit');
   if((s.__azRelayRewards||0)<2){const pk=new Pickup('exloot',order.x,order.y,1);pk.fam='blast';s.world.pickups.push(pk);s.__azRelayRewards=(s.__azRelayRewards||0)+1;stats.rewards++}s.snapshot('live')}
  return true}
 function command(s){const w=s.world,q=s.bossRef,p=s.player,phase=clamp(q.azPhase||q.phase||1,1,3),units=w.enemies.filter(e=>e.type==='blast_micro'&&!e.dead&&e.spawnT<=0&&e.state!=='micro_fuse');
  if(units.length<2||w.tele.length>5||w.projs.length>72)return false;
  units.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));const chosen=units.slice(0,Math.min(units.length,phase+2)),leader=chosen[0],serial=(s.__azRelaySerial||0)+1,lock={x:p.x,y:p.y};s.__azRelaySerial=serial;
  const dur=phase===3?.88:1.05;s.__azRelay233={serial,leader,x:lock.x,y:lock.y,t:dur,phase};
  chosen.forEach((e,i)=>{const a=i*TAU/chosen.length+Math.PI/4;e.__azRelayGroup=serial;e.__azRelayApproachT=dur;e.__azRelayX=lock.x+Math.cos(a)*27;e.__azRelayY=lock.y+Math.sin(a)*20});
  w.tele.push({kind:'circle',owner:null,x:lock.x,y:lock.y,r:47,t:0,dur,col:COLOR,azRelay233:true});
  HUD.say('모후의 점화 신호',COLOR,'표식된 작은불개미를 처치하면 명령이 끊깁니다');Sfx.play('warn');stats.orders++;return true
 }
 function resolve(s){const order=s.__azRelay233;if(!order)return 0;const leader=order.leader,w=s.world,p=s.player,q=s.bossRef;
  if(leader.dead||!w.enemies.includes(leader)||q.dead||q.invul>0||q.breakT>0){cancel(s,leader.dead?'counter':'interrupted');return 0}
  let armed=0;for(const e of w.enemies)if(e.type==='blast_micro'&&!e.dead&&e.spawnT<=0&&e.__azRelayGroup===order.serial){e.__azRelayApproachT=0;if(window.__AZ_MICRO232.startFuse(e,w,order.phase===3?.44:.56,0))armed++}
  clearGroup(s,order.serial);s.__azRelay233=null;stats.armed+=armed;s.__azRelayCd=order.phase===3?8.5:order.phase===2?10:12;
  if(armed){FX.ring(order.x,order.y,47,COLOR,.42,2);HUD.say('점화 명령 발동',COLOR,`${armed}개체 · 폭발 원 밖으로 이동하거나 대시하세요`)}return armed
 }
 const ai0=Enemy.prototype.ai_blast_micro;
 Enemy.prototype.ai_blast_micro=function(dt,p,w){if(this.__azRelayApproachT>0&&this.state!=='micro_fuse'){
   this.__azRelayApproachT=Math.max(0,this.__azRelayApproachT-dt);this.steer(dt,this.__azRelayX,this.__azRelayY,this.spd*.94);return}
  return ai0.apply(this,arguments)};
 const node0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,o){const out=node0.apply(this,arguments);if(['blast','little_fire'].includes(this.target)&&n?.type==='boss'){this.__azRelay233=null;this.__azRelayCd=5;this.__azRelaySerial=0;this.__azRelayRewards=0}return out};
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(rdt){const out=update0.apply(this,arguments);if(!valid(this)||UI.active||FX.hitstop>0)return out;
  const dt=clamp(rdt*(this.timeScale||1),0,.05),order=this.__azRelay233,q=this.bossRef;
  if(order){if(order.leader.dead||q.invul>0||q.breakT>0){cancel(this,order.leader.dead?'counter':'interrupted');return out}order.t-=dt;if(order.t<=0)resolve(this)}
  else{this.__azRelayCd=(this.__azRelayCd??5)-dt;if(this.__azRelayCd<=0){if(!command(this))this.__azRelayCd=2.2}}
  return out};
 const kill0=RunScene.prototype.onKill;
 RunScene.prototype.onKill=function(e){const out=kill0&&kill0.apply(this,arguments);if(e&&this.__azRelay233?.leader===e)cancel(this,e.__noDeathFx?'interrupted':'counter');return out};
 const front0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(c){const out=front0&&front0.apply(this,arguments),o=this.__azRelay233;if(!valid(this)||!o||UI.active||o.leader.dead)return out;
  const q=this.bossRef,e=o.leader,t=this.clock||0;c.save();c.strokeStyle=COLOR;c.globalAlpha=.48+.18*Math.sin(t*12);c.lineWidth=1.5;c.setLineDash([3,4]);c.beginPath();c.moveTo(q.x,q.y);c.lineTo(e.x,e.y);c.stroke();c.setLineDash([]);
  c.globalAlpha=.8;c.strokeStyle='#ffe9b8';c.beginPath();c.ellipse(e.x,e.y,e.r+9,(e.r+9)*.75,0,0,TAU);c.stroke();c.fillStyle='#fff3ca';c.fillRect(Math.round(e.x-2),Math.round(e.y-e.r-15),5,2);c.restore();stats.draws++;return out};
 const capture0=RunState.capture;
 RunState.capture=function(s){const q=capture0.apply(this,arguments);if(['blast','little_fire'].includes(s.target)&&s.node?.type==='boss')q.globals.azRelay233={version:1,cd:clamp(s.__azRelayCd||0,0,40),serial:clamp(s.__azRelaySerial||0,0,9999),rewards:clamp(s.__azRelayRewards||0,0,2)};return q};
 const restore0=RunState.restore;
 RunState.restore=function(s,q){const ok=restore0.apply(this,arguments),v=q?.globals?.azRelay233;if(ok&&['blast','little_fire'].includes(s.target)&&s.node?.type==='boss'){s.__azRelay233=null;s.__azRelayCd=clamp(Number(v?.cd)||3,2,40);s.__azRelaySerial=clamp(Number(v?.serial)||0,0,9999);s.__azRelayRewards=clamp(Number(v?.rewards)||0,0,2);
   for(const e of s.world.enemies)if(e.type==='blast_micro'){e.__azRelayGroup=0;e.__azRelayApproachT=0}stats.restores++}return ok};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_RELAY233={version:VERSION,stats,valid,command,resolve,cancel};
})();
