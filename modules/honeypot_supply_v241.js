'use strict';
/* ANT//ZERO v24.1 — MYRMECOCYSTUS HONEY-POT SUPPLY LINE
 * A genuinely finite colony logistics system, not another projectile skin.
 * The real honey-pot ant stores food in repletes; combat medicine and raid
 * command are deliberate fictional gameplay adaptations.
 * Every transfer is announced, non-lethal, cancellable and resource capped.
 */
(function(){
 const VERSION='24.1-honeypot-supply', ID='honeypot', C='#f6c96b';
 const ids=['scout','specialist','champion'].map(r=>'forge_honeypot_'+r);
 if(!ids.every(k=>ENEMY[k]&&typeof Enemy.prototype['ai_'+k]==='function'))throw Error('Honey-pot v24.1 needs v16 colony forge');
 const original=new Map(ids.map(k=>[k,Enemy.prototype['ai_'+k]]));
 const RESERVE={scout:35,specialist:80,champion:130};
 const stats={links:0,windups:0,transfers:0,healed:0,exhausted:0,interruptions:0,dashCuts:0,failedTargets:0,budgetDeferrals:0,restores:0,visuals:0};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(Number(v))?Number(v):a));
 const isHoney=e=>!!e&&!e.dead&&e.D?.forgeColony===ID&&ids.includes(e.type);
 const active=(s,w)=>s instanceof RunScene&&!s.training&&!s.done&&!s.cleared&&s.world===w&&!!s.player;
 const loaded=e=>e.azHoneyReserve!==undefined;
 function init(e){if(!loaded(e)){e.azHoneyReserve=RESERVE[e.D.forgeRole]||35;e.azHoneyCd=1.5+(Math.floor(e.x+e.y)%7)*.3;e.azHoneyMode=0;e.azHoneyClock=0;e.azHoneyPulse=0;}}
 const pool=e=>{init(e);return clamp(e.azHoneyReserve,0,RESERVE[e.D.forgeRole]||35)};
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function validTarget(e,t,w){return !!t&&t!==e&&!t.dead&&t.spawnT<=0&&w.enemies.includes(t)&&
   (isHoney(t)||t.D?.family===e.D.family)&&distance(e,t)<134&&t.maxhp>0&&t.hp<t.maxhp-2&&
   (!w.los||w.los(e.x,e.y,t.x,t.y));}
 function select(e,w){
  const eligible=w.enemies.filter(t=>validTarget(e,t,w));
  eligible.sort((a,b)=>(b.maxhp-b.hp)-(a.maxhp-a.hp)||distance(e,a)-distance(e,b));
  return eligible[0]||null;
 }
 function count(w){return w.enemies.filter(e=>isHoney(e)&&e.azHoneyMode>0).length;}
 function clearTele(e,w){if(w?.tele)w.tele=w.tele.filter(t=>t.azHoney241!==e);}
 function stop(e,w,why='interrupt'){
  if(!e.azHoneyMode)return false;
  clearTele(e,w);e.azHoneyMode=0;e.azHoneyClock=0;e.azHoneyPulse=0;e.azHoneyTo=null;
  e.azHoneyCd=Math.max(e.azHoneyCd||0,why==='empty'?7.5:6.3);
  if(why==='empty')stats.exhausted++;else stats.interruptions++;
  return true;
 }
 function start(e,w,t){
  if(!isHoney(e)||e.spawnT>0||e.stun>0||e.wind>0||e.azHoneyMode||pool(e)<2||
    !active(G.sc,w)||count(w)>=2||w.tele.length>=7||w.projs.length>=105){stats.budgetDeferrals++;return false}
  const to=t||select(e,w);
  if(!validTarget(e,to,w)){stats.failedTargets++;return false}
  e.state='chase';e.wind=0;e.azHoneyMode=1;e.azHoneyClock=.84;e.azHoneyPulse=0;e.azHoneyTo=to;
  e.azHoneyCd=6.5+(e.D.forgeRole==='champion'?0:1.8);
  w.tele.push({kind:'circle',owner:null,x:e.x,y:e.y,r:24,t:0,dur:.84,col:C,azHoney241:e});
  FX.ring(e.x,e.y,e.r+17,C,.84,1);Sfx.play('warn');stats.windups++;return true;
 }
 function healPulse(e,w){
  const t=e.azHoneyTo;
  if(!validTarget(e,t,w)){stop(e,w);return false}
  const avail=pool(e),missing=t.maxhp-t.hp;
  const amount=Math.min(avail,missing,Math.max(3,Math.min(10,t.maxhp*.045)));
  if(amount<=0.01){stop(e,w,'empty');return false}
  t.hp=Math.min(t.maxhp,t.hp+amount);e.azHoneyReserve=Math.max(0,avail-amount);
  stats.transfers++;stats.healed+=amount;
  FX.ring(t.x,t.y,t.r+8,C,.24,1);
  if(e.azHoneyReserve<1)stop(e,w,'empty');
  return true;
 }
 function tick(e,dt,p,w){
  init(e);const s=G.sc;
  if(!active(s,w)||!isHoney(e)||e.spawnT>0)return;
  const step=clamp(dt,0,.05);e.azHoneyCd=Math.max(0,(e.azHoneyCd||0)-step);
  if(e.azHoneyMode===1){
   if(!validTarget(e,e.azHoneyTo,w)){stop(e,w);return}
   e.azHoneyClock-=step;
   if(e.azHoneyClock<=0){e.azHoneyMode=2;e.azHoneyClock=2.45;e.azHoneyPulse=.05;clearTele(e,w);stats.links++}
   return;
  }
  if(e.azHoneyMode===2){
   if(!validTarget(e,e.azHoneyTo,w)){stop(e,w);return}
   e.azHoneyClock-=step;e.azHoneyPulse-=step;
   if(e.azHoneyPulse<=0){e.azHoneyPulse+=.45;healPulse(e,w)}
   if(e.azHoneyClock<=0&&e.azHoneyMode===2)stop(e,w,'duration');
   return;
  }
  if(pool(e)>1&&e.azHoneyCd<=0&&select(e,w)&&start(e,w))return;
  // Keep the base combat loop, but remove the old generic circular blast and
  // replace it with deliberate supply support / readable melee pressure.
  if(e.state==='forge_warn'){e.state='chase';e.st=0}
  const role=e.D.forgeRole,dist=distance(e,p),desired=role==='scout'?48:role==='specialist'?93:104;
  if(dist>desired+14)e.steer(step,p.x,p.y,e.spd*(role==='scout'?1.04:.72));
  else if(dist<desired-15)e.steer(step,e.x+(e.x-p.x),e.y+(e.y-p.y),e.spd*.64);
  else e.face+=angDiff(e.face,Math.atan2(p.y-e.y,p.x-e.x))*Math.min(1,step*5);
  if(dist<e.r+p.r+3)e.melee(step,p,e.r+p.r+3,e.spd*.7);
 }
 for(const id of ids){const prev=original.get(id);Enemy.prototype['ai_'+id]=function(dt,p,w){
  if(!active(G.sc,w))return prev.call(this,dt,p,w);
  return tick(this,dt,p,w);
 }}
 // Cutting a healing line with a dash is available to all weapons.
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){
  if(active(this,this.world)&&this.player.dashT>0){
   const p=this.player,w=this.world;
   for(const e of w.enemies){if(!isHoney(e)||e.azHoneyMode!==2||!validTarget(e,e.azHoneyTo,w))continue;
    const a=e,b=e.azHoneyTo,dx=b.x-a.x,dy=b.y-a.y,den=dx*dx+dy*dy||1;
    const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/den,0,1),nx=a.x+t*dx,ny=a.y+t*dy;
    if(Math.hypot(p.x-nx,p.y-ny)>15+p.r)continue;
    if(stop(e,w,'dash')){e.stun=Math.max(e.stun||0,.65);e.azHoneyCd=Math.max(e.azHoneyCd,8);stats.dashCuts++;
     FX.ring(nx,ny,23,'#baffdf',.35,2);Sfx.play('dash');}
   }
  }
  return update0.apply(this,arguments);
 };
 // An attack interrupts an active transfer, never negates the incoming damage.
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,k,o){
  if(isHoney(this)&&this.azHoneyMode>0&&Number(d)>0){stop(this,G.sc?.world,'hit');this.stun=Math.max(this.stun||0,.25)}
  return hurt0.apply(this,arguments);
 };
 const die0=Enemy.prototype.die;
 Enemy.prototype.die=function(o){if(isHoney(this))stop(this,G.sc?.world,'death');return die0.apply(this,arguments)};
 // A visible reservoir and the tether are rendered using current native art.
 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){draw0.apply(this,arguments);if(!isHoney(this))return;
  init(this);c.save();try{
   const f=clamp(pool(this)/(RESERVE[this.D.forgeRole]||35),0,1);
   c.lineWidth=2;c.strokeStyle=C;c.globalAlpha=.35+.5*f;c.beginPath();c.arc(this.x,this.y,this.r+4,Math.PI*.1,Math.PI*(.1+1.8*f));c.stroke();
   if(this.azHoneyMode===2&&this.azHoneyTo&&!this.azHoneyTo.dead){c.strokeStyle='#ffe7a6';c.globalAlpha=.62;c.lineWidth=1.5;
    c.setLineDash([3,3]);c.beginPath();c.moveTo(this.x,this.y);c.lineTo(this.azHoneyTo.x,this.azHoneyTo.y);c.stroke();c.setLineDash([])}
  }finally{c.restore()}stats.visuals++;
 };
 // Native RunState serializes primitive reserve/timers. It deliberately does
 // not serialize object references or telegraph callbacks. Resuming always
 // cancels the link, preserves spent nectar and enforces an honest re-windup.
 const restore0=RunState.restore;
 RunState.restore=function(s,snap){const ok=restore0.apply(this,arguments);if(ok&&s.world){for(const e of s.world.enemies)if(isHoney(e)){
   init(e);const mode=e.azHoneyMode||0;e.azHoneyMode=0;e.azHoneyClock=0;e.azHoneyPulse=0;e.azHoneyTo=null;
   e.azHoneyReserve=pool(e);e.azHoneyCd=Math.max(2,clamp(e.azHoneyCd||0,0,50));
   clearTele(e,s.world);if(mode>0)stats.restores++;
  }}return ok;
 };
 window.__AZ_HONEY241={version:VERSION,ids,stats,isHoney,init,pool,select,start,tick,healPulse,stop,count,RESERVE};
})();
