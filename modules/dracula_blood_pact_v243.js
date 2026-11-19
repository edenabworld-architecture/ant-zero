'use strict';
/* ANT//ZERO v24.3 — DRACULA BLOOD PACT / RARE COLONY COMBAT
 * Existing Forge Adetomyrma fantasy encounter (not a claim of wild ants feeding
 * on their enemies): scout contact extraction, specialist forecast siphon,
 * champion redistribution of ONLY extracted blood, with fair counterplay.
 * All 3 roles reuse their original approved native sprites. No save migration.
 */
(function(){
 const VERSION='24.3-dracula-blood-pact',ID='dracula',INK='#d36d96',COUNTER='#c5ffe5';
 const ids=['scout','specialist','champion'].map(r=>`forge_${ID}_${r}`);
 if(!ids.every(k=>ENEMY[k]&&typeof Enemy.prototype['ai_'+k]==='function'))throw Error('Dracula v24.3 requires Colony Forge v16');
 const original=new Map(ids.map(k=>[k,Enemy.prototype['ai_'+k]]));
 const MAX={scout:18,specialist:32,champion:48};
 const stats={warnings:0,leaps:0,siphons:0,actualHits:0,blockedHits:0,bloodEarned:0,bloodSpent:0,healed:0,pacts:0,orders:0,interruptions:0,dashCuts:0,obstacleBlocks:0,budgetDeferrals:0,restores:0,visuals:0};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(Number(v))?Number(v):a));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const isDracula=e=>!!e&&!e.dead&&e.D?.forgeColony===ID&&ids.includes(e.type);
 const valid=(e,w)=>isDracula(e)&&G.sc instanceof RunScene&&!G.sc.training&&!G.sc.done&&!G.sc.cleared&&G.sc.world===w&&w.enemies.includes(e);
 const role=e=>e.D.forgeRole;
 const active=e=>e.azDCMode>0&&e.azDCMode<5;
 const hasLos=(w,a,b)=>typeof w.los!=='function'||w.los(a.x,a.y,b.x,b.y);
 const segmentDistance=(p,a,b)=>{const vx=b.x-a.x,vy=b.y-a.y,den=vx*vx+vy*vy||1,t=clamp(((p.x-a.x)*vx+(p.y-a.y)*vy)/den,0,1);return Math.hypot(p.x-(a.x+t*vx),p.y-(a.y+t*vy))};
 function init(e){
  if(!Number.isFinite(e.azDCCd))e.azDCCd=1.1+(Math.abs(Math.floor(e.x*7+e.y))%7)*.24;
  if(!Number.isFinite(e.azDCMode))e.azDCMode=0;
  if(!Number.isFinite(e.azDCClock))e.azDCClock=0;
  if(!Number.isFinite(e.azDCPulse))e.azDCPulse=0;
  if(!Number.isFinite(e.azDCBlood))e.azDCBlood=0;
  e.azDCBlood=clamp(e.azDCBlood,0,MAX[role(e)]||18);
 }
 const blood=e=>{init(e);return e.azDCBlood};
 function threatCount(w){return w.enemies.reduce((n,e)=>n+(isDracula(e)&&active(e)?1:0),0)}
 function clean(e,w){if(w?.tele)w.tele=w.tele.filter(t=>t.azDC243!==e)}
 function finish(e,w,mode=5){clean(e,w);e.azDCMode=mode;e.azDCClock=mode===5?.55:0;e.azDCPulse=0;e.azDCPactTo=null;e.azDCCd=Math.max(e.azDCCd||0,role(e)==='scout'?4.1:role(e)==='specialist'?5.7:7.2);e.state='chase';e.wind=0}
 function interrupt(e,w,why='hit'){
  if(!active(e))return false;
  finish(e,w);e.stun=Math.max(e.stun||0,why==='dash'?.62:.36);
  if(why==='dash')stats.dashCuts++;else stats.interruptions++;
  FX.ring(e.x,e.y,e.r+13,COUNTER,.31,2);return true;
 }
 function wounded(e,w){return w.enemies.filter(o=>o!==e&&!o.dead&&o.spawnT<=0&&isDracula(o)&&o.maxhp-o.hp>2&&dist(e,o)<150&&hasLos(w,e,o))
  .sort((a,b)=>(b.maxhp-b.hp)-(a.maxhp-a.hp)||dist(e,a)-dist(e,b))[0]||null}
 function available(e,w){return w.enemies.reduce((n,o)=>n+(isDracula(o)&&dist(e,o)<150?blood(o):0),0)}
 function collect(e,actual){if(!(actual>0))return 0;const was=blood(e),value=Math.min((MAX[role(e)]||18)-was,actual*.78);const gained=Math.max(0,value);e.azDCBlood=was+gained;stats.bloodEarned+=gained;return gained}
 function spendBlood(e,w,need){
  // The squad can only redistribute blood gained from REAL engine damage.
  const donors=w.enemies.filter(o=>isDracula(o)&&dist(e,o)<150&&blood(o)>0).sort((a,b)=>blood(b)-blood(a));
  let spent=0;for(const o of donors){const take=Math.min(need-spent,blood(o));o.azDCBlood=Math.max(0,blood(o)-take);spent+=take;if(spent>=need-.0001)break}
  stats.bloodSpent+=spent;return spent;
 }
 function start(e,p,w,act){
  if(!valid(e,w)||e.spawnT>0||e.stun>0||e.wind>0||active(e)||e.state==='forge_warn'||
     w.tele.length>=7||w.projs.length>=94||threatCount(w)>=2){stats.budgetDeferrals++;return false}
  const d=dist(e,p),s=role(e);
  if(act==='pact'){
   if(s!=='champion'||!wounded(e,w)||available(e,w)<2){stats.budgetDeferrals++;return false}
  }else if(d<25||d>(act==='leap'?130:180)||!hasLos(w,e,p)){stats.obstacleBlocks++;return false}
  const t=act==='pact'?wounded(e,w):p;if(!t)return false;
  const duration=act==='leap'?.75:act==='pact'?.83:.88;
  e.azDCMode=1;e.azDCAct=act;e.azDCClock=duration;e.azDCPulse=0;
  e.azDCAim=Math.atan2(t.y-e.y,t.x-e.x);e.azDCX=t.x;e.azDCY=t.y;e.azDCPactTo=act==='pact'?t:null;
  e.azDCCd=s==='scout'?4.2:s==='specialist'?6:8;
  e.state='chase';e.wind=0;
  w.tele.push({kind:act==='pact'?'circle':'line',owner:null,x:act==='pact'?t.x:e.x,y:act==='pact'?t.y:e.y,
   a:e.azDCAim,r:act==='pact'?26:undefined,len:act==='pact'?undefined:Math.min(205,d+20),w:act==='leap'?21:15,t:0,dur:duration,col:INK,azDC243:e});
  FX.ring(e.x,e.y,e.r+9,INK,.36,1);Sfx.play('warn');stats.warnings++;return true;
 }
 function struck(e,p,damage){const prev=p.hp,ok=p.hurt(damage,e.x,e.y),actual=ok?Math.max(0,prev-p.hp):0;
  if(actual>0){stats.actualHits++;collect(e,actual);p.venomT=Math.max(p.venomT||0,.65);FX.ring(e.x,e.y,e.r+10,INK,.28,2)}else stats.blockedHits++;
  return actual;
 }
 function safeStep(e,w,x,y){return x>=23&&y>=26&&x<=W-23&&y<=H-26&&
  (!w.inside||w.inside(x,y,e.r))&&!(w.obstacles||[]).some(o=>Math.hypot(x-o.x,y-o.y)<(o.r||0)+e.r+1)}
 function leap(e,p,w,dt){const step=235*dt,dx=Math.cos(e.azDCAim)*step,dy=Math.sin(e.azDCAim)*step,n=Math.max(1,Math.ceil(step/5));
  for(let i=0;i<n;i++){
   const x=e.x+dx/n,y=e.y+dy/n;if(!safeStep(e,w,x,y)){stats.obstacleBlocks++;finish(e,w);return}
   e.x=x;e.y=y;
   if(dist(e,p)<e.r+p.r+4){struck(e,p,e.dmg*1.07);finish(e,w);return}
  }
  e.walk+=dt*25;
 }
 function pactPulse(e,w){let to=e.azDCPactTo;if(!to||to.dead||!w.enemies.includes(to)||dist(e,to)>150||!hasLos(w,e,to)){finish(e,w);return false}
  const missing=Math.max(0,to.maxhp-to.hp);if(missing<=.1||available(e,w)<1){finish(e,w);return false}
  const gained=spendBlood(e,w,Math.min(8,missing));to.hp=Math.min(to.maxhp,to.hp+gained);
  if(gained>0){stats.healed+=gained;stats.pacts++;FX.ring(to.x,to.y,to.r+11,INK,.26,1);return true}finish(e,w);return false;
 }
 function tick(e,dt,p,w){init(e);const step=clamp(dt,0,.05);e.azDCCd=Math.max(0,e.azDCCd-step);
  if(e.state==='forge_warn'){e.state='chase';e.st=0}
  if(e.azDCMode===1){e.azDCClock-=step;e.face+=angDiff(e.face,e.azDCAim)*Math.min(1,step*12);
   if(e.azDCClock<=0){clean(e,w);
    if(e.azDCAct==='leap'){e.azDCMode=2;e.azDCClock=.39;stats.leaps++}
    else if(e.azDCAct==='siphon'){e.azDCMode=3;e.azDCClock=2.05;e.azDCPulse=.05;stats.siphons++}
    else{if(!wounded(e,w)||available(e,w)<2)finish(e,w);else{e.azDCPactTo=wounded(e,w);e.azDCMode=4;e.azDCClock=1.9;e.azDCPulse=.05;stats.orders++}}
   }return;
  }
  if(e.azDCMode===2){leap(e,p,w,step);if(e.azDCMode===2){e.azDCClock-=step;if(e.azDCClock<=0)finish(e,w)}return}
  if(e.azDCMode===3){if(dist(e,p)>182||!hasLos(w,e,p)){finish(e,w);return}
   e.azDCClock-=step;e.azDCPulse-=step;
   if(e.azDCPulse<=0){e.azDCPulse+=.68;struck(e,p,e.dmg*.60)}
   if(e.azDCClock<=0)finish(e,w);return;
  }
  if(e.azDCMode===4){e.azDCClock-=step;e.azDCPulse-=step;
   if(e.azDCPulse<=0){e.azDCPulse+=.48;pactPulse(e,w)}
   if(e.azDCMode===4&&e.azDCClock<=0)finish(e,w);return;
  }
  if(e.azDCMode===5){e.azDCClock-=step;if(e.azDCClock>0)return;e.azDCMode=0;e.azDCClock=0}
  if(e.azDCCd<=0){const s=role(e),act=s==='scout'?'leap':s==='champion'&&wounded(e,w)&&available(e,w)>=2?'pact':'siphon';
   if(start(e,p,w,act))return;e.azDCCd=.75;
  }
  const desired=role(e)==='scout'?54:role(e)==='specialist'?115:132,d=dist(e,p);
  if(d>desired+13)e.steer(step,p.x,p.y,e.spd*(role(e)==='scout'?1.07:.78));
  else if(d<desired-13)e.steer(step,e.x+(e.x-p.x),e.y+(e.y-p.y),e.spd*.68);
  else e.face+=angDiff(e.face,Math.atan2(p.y-e.y,p.x-e.x))*Math.min(1,step*6);
  if(d<e.r+p.r+3)e.melee(step,p,e.r+p.r+3,e.spd*.65);
 }
 for(const id of ids){const old=original.get(id);Enemy.prototype['ai_'+id]=function(dt,p,w){if(!valid(this,w))return old.call(this,dt,p,w);return tick(this,dt,p,w)}}
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,k,o){const was=this.hp,r=hurt0.apply(this,arguments);
  if(isDracula(this)&&this.hp<was&&active(this))interrupt(this,G.sc?.world,'hit');return r;
 };
 const die0=Enemy.prototype.die;
 Enemy.prototype.die=function(o){if(this.D?.forgeColony===ID)clean(this,G.sc?.world);return die0.apply(this,arguments)};
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){if(this.world&&this.player?.dashT>0&&this instanceof RunScene&&!this.training&&!this.done&&!this.cleared){
  const p=this.player,w=this.world;
  for(const e of w.enemies){if(!isDracula(e)||![1,3,4].includes(e.azDCMode))continue;
   const b=e.azDCMode===4?e.azDCPactTo:{x:e.azDCX,y:e.azDCY};
   if(b&&segmentDistance(p,e,b)<=p.r+13){if(interrupt(e,w,'dash')){FX.ring(p.x,p.y,22,COUNTER,.32,2);Sfx.play('dash')}}
  }}return update0.apply(this,arguments)};
 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){draw0.apply(this,arguments);if(!isDracula(this))return;
  init(this);c.save();try{const f=blood(this)/(MAX[role(this)]||18);
   c.lineWidth=2;c.strokeStyle=INK;c.globalAlpha=.22+.65*f;c.beginPath();c.arc(this.x,this.y,this.r+4,-Math.PI/2,-Math.PI/2+2*Math.PI*f);c.stroke();
   if([1,3,4].includes(this.azDCMode)){const to=this.azDCMode===4?this.azDCPactTo:{x:this.azDCX,y:this.azDCY};
    if(to){c.globalAlpha=.62;c.lineWidth=1.5;c.setLineDash([3,3]);c.beginPath();c.moveTo(this.x,this.y);c.lineTo(to.x,to.y);c.stroke();c.setLineDash([])}}
  }finally{c.restore()}stats.visuals++;
 };
 // Primitive resource and timers survive RunState; unresolved line/callbacks
 // never survive restore. Fair 1.8s cooldown before any new telegraph.
 const restore0=RunState.restore;
 RunState.restore=function(s,snap){const ok=restore0.apply(this,arguments);if(ok&&s.world){for(const e of s.world.enemies){if(!isDracula(e))continue;init(e);
   if(active(e))stats.restores++;e.azDCMode=0;e.azDCClock=0;e.azDCPulse=0;e.azDCPactTo=null;e.azDCAct='';e.state='chase';e.wind=0;e.st=0;
   e.azDCCd=Math.max(1.8,clamp(e.azDCCd,0,40));clean(e,s.world);
  }}return ok};
 window.__AZ_DRACULA243={version:VERSION,ids,stats,isDracula,init,blood,available,collect,spendBlood,wounded,valid,active,threatCount,start,tick,struck,leap,pactPulse,interrupt,segmentDistance};
})();
