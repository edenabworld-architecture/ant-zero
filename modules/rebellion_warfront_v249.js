'use strict';
/* ANT//ZERO v24.9 — REBELLION WARFRONT
 * One bounded tactical siege per rebellious target expedition. A signal-network
 * objective couples 3 destructible relays, enemy morale, finite reinforcements,
 * pheromone defectors, actual player attacks and permanent diplomacy settlement.
 * Does not modify existing art, the campaign topology, or base enemy damage.
 */
(function(){
 const VERSION='24.9-rebellion-warfront', DIP=window.__AZ_DIPLOMACY212,COUNCIL=window.__AZ_DIPLOMACY223;
 if(!DIP||!COUNCIL)throw Error('Rebellion Warfront v24.9 requires v21.2 and v22.3 diplomacy');
 const RED='#ff6f8a',GOLD='#ffe0a2',BREAK='#8ff4ce',DIM='#879db0';
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(Number(v))?Number(v):a));
 const boundedInt=(v,a,b)=>Math.floor(clamp(v,a,b));
 const ids=()=>window.__AZ_TARGET200?.keys||[];
 const valid=sc=>!!sc&&!sc.training&&ids().includes(sc.target);
 const active=sc=>valid(sc)&&sc.__azWar249?.active===true&&sc.node?.type==='combat'&&String(sc.node.id)===String(sc.__azWar249.nodeId)&&!sc.done;
 const stats={sieges:0,relayHits:0,relayBroken:0,orders:0,squadSpawns:0,converted:0,officers:0,crushed:0,failed:0,settlements:0,restores:0,snapshots:0,draws:0,blockedByCap:0};
 const SEATS=[[170,145],[320,125],[470,145],[210,205],[430,205],[130,205],[510,205],[260,140],[380,140],[250,250],[390,250],[110,110],[530,110],[310,210]];
 function ensureData(){if(!Save.data)Save.data=Save.def();if(!Save.data.rebellion249)Save.data.rebellion249={version:1,colonies:{}};return Save.data.rebellion249}
 function record(id){const d=ensureData(),raw=d.colonies[id];const r=raw&&typeof raw==='object'?raw:{};return d.colonies[id]={wins:boundedInt(r.wins,0,9999),failures:boundedInt(r.failures,0,9999),relays:boundedInt(r.relays,0,99999),defectors:boundedInt(r.defectors,0,99999),squads:boundedInt(r.squads,0,99999)}}
 function empty(){return {version:1,started:false,active:false,finished:false,settled:false,outcome:'none',nodeId:null,elapsed:0,morale:78,orders:0,timer:8,commanderKills:0,defectors:0,relays:[],counterT:0,dashArmed:true}}
 function normalize(v){const s=v&&typeof v==='object'&&!Array.isArray(v)?v:{},o=empty();o.started=!!s.started;o.active=!!s.active;o.finished=!!s.finished;o.settled=!!s.settled;o.outcome=['none','crushed','failed'].includes(s.outcome)?s.outcome:'none';o.nodeId=(typeof s.nodeId==='number'||typeof s.nodeId==='string')?s.nodeId:null;o.elapsed=clamp(s.elapsed,0,9000);o.morale=boundedInt(s.morale,0,100);o.orders=boundedInt(s.orders,0,2);o.timer=clamp(s.timer,0,30);o.commanderKills=boundedInt(s.commanderKills,0,12);o.defectors=boundedInt(s.defectors,0,99);o.counterT=clamp(s.counterT,0,8);o.dashArmed=s.dashArmed!==false;
  o.relays=Array.isArray(s.relays)?s.relays.slice(0,3).filter(x=>x&&typeof x==='object').map(x=>({x:clamp(x.x,40,600),y:clamp(x.y,48,320),hp:boundedInt(x.hp,0,3),maxhp:boundedInt(x.maxhp,1,3)})):[];
  if(!o.started){o.active=false;o.finished=false;o.outcome='none';o.relays=[]}
  if(o.finished)o.active=false;
  return o}
 function ensure(sc){if(!valid(sc))return null;if(!sc.__azWar249)sc.__azWar249=normalize(sc.o?.resume?.siege249);return sc.__azWar249}
 function sites(sc){const w=sc.world,chosen=[];for(const p of SEATS){if(chosen.length===3)break;const [x,y]=p;if(!w||((!w.inside||w.inside(x,y,22))&&(!w.inside||w.inside(x-38,y,12))&&(!w.los||w.los(x-38,y,x,y)))){chosen.push({x,y,hp:sc.hard?3:2,maxhp:sc.hard?3:2})}}return chosen}
 function warn(txt,desc,color=RED){if(typeof HUD!=='undefined'&&HUD.say)HUD.say(txt,color,desc)}
 function prepare(sc){const q=ensure(sc);if(!q||q.finished||q.started||sc.node?.type!=='combat'||sc.done)return false;
  if(DIP.stateOf(sc.target)!=='rebel')return false;
  q.started=true;q.active=true;q.nodeId=sc.node.id;q.morale=sc.hard?86:78;q.timer=7.5;q.relays=sites(sc);
  if(!q.relays.length){q.started=false;q.active=false;return false}
  stats.sieges++;warn('반란군 통신망 발견','신호 중계기 3기를 파괴해 증원과 사기를 붕괴시키세요');return true}
 function count(q){return q.relays.filter(r=>r.hp>0).length}
 function applyCollapse(sc,q){if(!active(sc)||count(q)>0||q.finished)return;
  q.morale=0;q.active=false;q.finished=true;q.outcome='crushed';q.counterT=5.5;stats.crushed++;
  for(const e of sc.world?.enemies||[])weaken(e);
  warn('반란군 지휘망 붕괴','증원 차단 · 반란군 사기 붕괴 · 남은 적에게 반격',BREAK);
  if(typeof Sfx!=='undefined')Sfx.play('clear');
 }
 function weaken(e){if(!e||e.dead||!e.__dipRebel||e.__azWarBroken249)return false;e.__azWarBroken249=true;e.spd*=.90;e.dmg*=.91;e.stun=Math.max(e.stun||0,.3);return true}
 function damageRelay(sc,q,r,damage){
   const old=r.hp;r.hp=Math.max(0,old-Math.max(1,Math.floor(damage)));stats.relayHits++;
   if(typeof FX!=='undefined'){FX.ring(r.x,r.y,18,r.hp?GOLD:BREAK,.32,1);FX.text(r.x,r.y-29,r.hp?`중계기 ${r.hp}/${r.maxhp}`:'신호 단절',r.hp?GOLD:BREAK)}
   if(old>0&&!r.hp){q.morale=Math.max(0,q.morale-26);stats.relayBroken++;warn('반란군 통신기 파괴',`남은 신호기 ${count(q)} · 적 사기 ${q.morale}%`,BREAK)}
   applyCollapse(sc,q);return true
 }
 function strike(sc,x,y,aim,reach,arc,damage){const q=ensure(sc);if(!active(sc)||!sc.player||!sc.world)return false;
  const p=sc.player,targets=q.relays.filter(r=>r.hp>0).map(r=>({...r,ref:r,d:Math.hypot(r.x-p.x,r.y-p.y)})).filter(r=>r.d<=reach+12);
  targets.sort((a,b)=>a.d-b.d);for(const r of targets){const a=Math.atan2(r.y-p.y,r.x-p.x);const delta=Math.atan2(Math.sin(a-aim),Math.cos(a-aim));if(Math.abs(delta)>arc/2)continue;
   if(r.d>55&&sc.world.los&&!sc.world.los(p.x,p.y,r.x,r.y))continue;
   return damageRelay(sc,q,r.ref,damage)}
  return false}
 function army(sc){const q=ensure(sc),w=sc.world;if(!active(sc)||!q||!w||q.finished||q.orders>=2||count(q)===0)return false;
  const max=Math.min(sc.cap||55,60);if(w.enemies.filter(e=>!e.dead).length>=max-5){stats.blockedByCap++;q.timer=2.2;return false}
  const f=window.__AZ_TARGET200?.COLONIES?.[sc.target]?.f;if(!f)return false;
  const lead=[`${f}_captain`,`${f}_soldier`,`${f}_worker`].find(k=>ENEMY[k]);const basic=[`${f}_soldier`,`${f}_worker`].find(k=>ENEMY[k]);if(!lead||!basic)return false;
  const alive=count(q),squad=Math.min(3,alive+1,max-w.enemies.filter(e=>!e.dead).length),rx=q.relays.find(r=>r.hp>0)||q.relays[0];
  let spawned=0;for(let i=0;i<squad;i++){const x=clamp(rx.x+(i%3-1)*22,55,585),y=clamp(rx.y+35+(i%2)*18,50,315);if(w.inside&&!w.inside(x,y,12))continue;const e=sc.spawnEnemy(i===0?lead:basic,x,y);if(!e)continue;e.__azWarUnit249=true;e.__azWarOfficer249=i===0;spawned++}
  if(!spawned){stats.blockedByCap++;q.timer=2.5;return false}
  q.orders++;q.morale=boundedInt(q.morale+Math.min(6,alive*2),0,100);q.timer=9.5+q.orders*.6;stats.orders++;stats.squadSpawns+=spawned;
  warn('반란군 신호 증원',`전술분대 ${q.orders}/2 · 살아 있는 중계기 ${alive}기`);if(typeof Sfx!=='undefined')Sfx.play('warn');return true}
 function tick(sc,dt){const q=ensure(sc);if(!q||sc.done||!sc.world)return;
  if(q.finished){q.counterT=Math.max(0,q.counterT-dt);if(q.counterT>0)for(const e of sc.world.enemies)weaken(e);return}
  if(!active(sc)||sc.cleared)return;
  if(sc.player){
   if((sc.player.dashT||0)<=0)q.dashArmed=true;
   else if(q.dashArmed){const r=q.relays.find(r=>r.hp>0&&Math.hypot(sc.player.x-r.x,sc.player.y-r.y)<=23);
    if(r){q.dashArmed=false;damageRelay(sc,q,r,1)}}
  }
  if(!Number.isFinite(dt)||dt<=0)return;q.elapsed=Math.min(9000,q.elapsed+dt);q.timer-=dt;
  for(const e of sc.world.enemies||[]){if(!e||e.dead||e.spawnT>0||!e.__phConverted||e.__azWarDefector249)continue;e.__azWarDefector249=true;q.defectors++;q.morale=Math.max(0,q.morale-9);stats.converted++;if(typeof FX!=='undefined')FX.text(e.x,e.y-e.r-12,'전향 신호',BREAK)}
  if(q.timer<=0&&q.orders<2)army(sc);
  if(q.orders>=2&&q.timer<0)q.timer=30;
 }
 function score(sc,win,quit){const q=ensure(sc);if(!q||q.settled||!win||quit||!sc.done||!q.started)return null;
  q.settled=true;const good=q.outcome==='crushed',r=record(sc.target);if(good){r.wins++;r.relays+=q.relays.filter(x=>x.hp<=0).length;r.defectors+=q.defectors;r.squads+=q.orders;
   const rel=DIP.record(sc.target),pol=COUNCIL.colony(sc.target),d=COUNCIL.data();rel.uprising=Math.max(0,rel.uprising-18);rel.rep=Math.min(100,rel.rep+6);DIP.sync(rel);pol.exhaustion=Math.max(0,pol.exhaustion-14);d.influence=Math.min(9999,d.influence+1);
   Save.data.resin=Math.min(99999999,(Save.data.resin||0)+40);stats.settlements++;warn('반란군 공성작전 성공','봉기 −18 · 저항 피로 −14 · 영향력 +1 · 수액 +40',BREAK);
  }else{r.failures++}Save.save();return {outcome:q.outcome,relays:q.relays.filter(x=>x.hp===0).length,defectors:q.defectors,reinforcements:q.orders};}
 function finalizeRoom(sc){const q=ensure(sc);if(!q||q.finished||!active(sc))return false;
  q.active=false;q.finished=true;q.outcome=count(q)===0?'crushed':'failed';if(q.outcome==='crushed')stats.crushed++;else{stats.failed++;warn('반란 통신망 존속','중계기 잔존 · 군체 간 장기 전쟁은 계속됩니다',RED)}return true}
 const def0=Save.def;Save.def=function(){const d=def0.apply(this,arguments);d.rebellion249={version:1,colonies:{}};return d};
 const load0=Save.load;Save.load=function(){const out=load0.apply(this,arguments);if(this.data){const s=this.data.rebellion249;if(!s||typeof s!=='object')this.data.rebellion249={version:1,colonies:{}};else{const r={version:1,colonies:{}};for(const id of ids())if(s.colonies?.[id])r.colonies[id]=s.colonies[id];this.data.rebellion249=r;for(const id of Object.keys(r.colonies))record(id)}}return out};
 const enterNode0=RunScene.prototype.enterNode;RunScene.prototype.enterNode=function(n,o){const out=enterNode0.apply(this,arguments),q=ensure(this);if(q){if(!q.started){prepare(this)} }return out};
 const enter0=RunScene.prototype.enter;RunScene.prototype.enter=function(){const out=enter0.apply(this,arguments),q=ensure(this);if(q&&this.o?.resume?.siege249)this.__azWar249=normalize(this.o.resume.siege249);if(q&&!this.__azWar249?.started)prepare(this);return out};
 const atk0=Player.prototype.attack;Player.prototype.attack=function(w){const before=this.atkT||0,out=atk0.apply(this,arguments),sc=G.sc;
  if(valid(sc)&&sc.player===this&&active(sc)&&(this.atkT||0)>before+0.015&&this.atkT>0){const weapon=this.weapon||'jaw',ram=weapon==='ram',lance=weapon==='lance',spit=weapon==='spit',reach=spit?170:(30+this.m.range)*(ram?1.3:lance?2.2:1)+12,arc=spit?.27:lance?.65:ram?2.8:1.9;
   strike(sc,this.x,this.y,this.face,reach,arc,ram||lance?2:1)}return out};
 const die0=Enemy.prototype.die;Enemy.prototype.die=function(o){const was=!!this.dead,sc=G.sc,q=active(sc)?sc.__azWar249:null;const out=die0.apply(this,arguments);if(q&&!was&&this.dead&&this.__azWarOfficer249&&!this.__azWarKilled249){this.__azWarKilled249=true;q.commanderKills++;q.morale=Math.max(0,q.morale-14);stats.officers++;if(typeof FX!=='undefined')FX.text(this.x,this.y-18,'지휘관 격파',BREAK)}return out};
 const update0=RunScene.prototype.update;RunScene.prototype.update=function(rdt){const q=ensure(this);const before=this.clock||0,out=update0.apply(this,arguments),elapsed=Math.max(0,(this.clock||0)-before);if(q&&elapsed>0)tick(this,elapsed);return out};
 const clear0=RunScene.prototype.clearRoom;RunScene.prototype.clearRoom=function(){finalizeRoom(this);return clear0.apply(this,arguments)};
 const spawn0=RunScene.prototype.spawnEnemy;RunScene.prototype.spawnEnemy=function(){const e=spawn0.apply(this,arguments),q=ensure(this);if(e&&q?.outcome==='crushed'&&q.counterT>0)weaken(e);return e};
 const snap0=RunScene.prototype.snapshot;RunScene.prototype.snapshot=function(stage){const out=snap0.apply(this,arguments);if(out&&valid(this)&&Save.data.run){Save.data.run.siege249=normalize(ensure(this));Save.save();stats.snapshots++}return out};
 const capture0=RunState.capture;RunState.capture=function(sc){const q=capture0.apply(this,arguments);if(q?.globals&&valid(sc))q.globals.siege249=normalize(ensure(sc));return q};
 const restore0=RunState.restore;RunState.restore=function(sc,q){const ok=restore0.apply(this,arguments);if(ok&&valid(sc)){sc.__azWar249=normalize(q?.globals?.siege249||sc.o?.resume?.siege249);stats.restores++}return ok};
 const finish0=RunScene.prototype.finish;RunScene.prototype.finish=function(win,quit){const out=finish0.apply(this,arguments);const result=score(this,!!win,!!quit);if(result&&UI.modal?.type==='result'&&Array.isArray(UI.modal.rows))UI.modal.rows.splice(6,0,['반란군 공성작전',result.outcome==='crushed'?'통신망 파괴 · 봉기 진압':`중계기 ${3-result.relays}기 잔존`,result.outcome==='crushed'?BREAK:RED]);return out};
 const hud0=RunScene.prototype.hud;RunScene.prototype.hud=function(c){const out=hud0.apply(this,arguments),q=ensure(this);if(!q||!q.started||(!active(this)&&!q.counterT))return out;
  if(active(this))T(c,`반란 통신망 ${count(q)}/3 · 사기 ${q.morale}% · 증원 ${q.orders}/2  |  [공격/대시] 신호기 파괴`,785,183,{s:12,c:count(q)?RED:BREAK,b:true});
  else if(q.counterT>0)T(c,`반란군 사기 붕괴 · 반격 ${q.counterT.toFixed(1)}초`,785,183,{s:12,c:BREAK,b:true});return out};
 const draw0=RunScene.prototype.drawFront;RunScene.prototype.drawFront=function(c){const out=draw0.apply(this,arguments),q=ensure(this);if(!active(this)||!c||!q)return out;
  const low=Save.data?.opt?.reducedMotion;for(const r of q.relays){if(!r.hp)continue;stats.draws++;c.save();c.globalAlpha=.88;c.strokeStyle=RED;c.lineWidth=1.5;c.setLineDash([3,4]);if(!low)c.lineDashOffset=-(this.clock||0)*7;c.beginPath();c.arc(r.x,r.y,21,0,Math.PI*2);c.stroke();c.setLineDash([]);c.globalAlpha=.96;c.fillStyle='#2d1727';c.fillRect(r.x-7,r.y-7,14,14);c.fillStyle=r.hp===r.maxhp?'#f9ce8d':BREAK;c.fillRect(r.x-4,r.y-4,8,8);c.strokeStyle='#ffe0a2';c.beginPath();c.moveTo(r.x,r.y-15);c.lineTo(r.x,r.y-8);c.moveTo(r.x-15,r.y);c.lineTo(r.x-8,r.y);c.moveTo(r.x+8,r.y);c.lineTo(r.x+15,r.y);c.stroke();c.restore()}
  return out};
 window.__AZ_REBELLION249={version:VERSION,stats,empty,normalize,ensure,prepare,active,count,strike,army,tick,finalizeRoom,score,record,verify:()=>({targets:ids().length,maxOrders:2,relayCount:3,combatOnly:true})};
})();
