'use strict';
/* ANT//ZERO v30.11 — WORK.I06 native projectile + impulse system.
 * Every shot uses the authoritative Projectile.update swept collision and damage
 * pipeline. Species ammo, telegraphs, bounces, split timing, splash, hit force,
 * and persistent primitive snapshots are bounded and do not replace native AI.
 */
(()=>{
 if(window.__AZ_BALLISTICS311)return;
 const VERSION='30.11-I06';
 const TYPES=Object.freeze({
  needle:{name:'침탄',col:'#f1d29b',speed:176,kick:55,period:6.3},
  acid:{name:'부식탄',col:'#b9ff72',speed:132,kick:36,venom:1.5,period:7.1},
  silk:{name:'실그물탄',col:'#77e3c2',speed:114,kick:28,tangle:1.3,period:8.4},
  shock:{name:'충격탄',col:'#ffbe85',speed:104,kick:145,period:9.0},
  barbed:{name:'가시침탄',col:'#e2b1d9',speed:151,kick:80,pierce:1,period:8.2},
  ricochet:{name:'도탄',col:'#9ed8f1',speed:169,kick:64,bounce:1,period:7.8},
  splitter:{name:'분열탄',col:'#d8c2ff',speed:115,kick:58,split:2,period:9.3},
  seeker:{name:'추적탄',col:'#f3a9b2',speed:119,kick:57,turn:1.3,period:10.1},
  pulse:{name:'공명탄',col:'#edd78d',speed:128,kick:65,pulse:1,period:10.2},
  slow:{name:'압각탄',col:'#99b9f4',speed:123,kick:125,tangle:.45,period:7.5},
  spore:{name:'포자탄',col:'#b8da9c',speed:107,kick:31,venom:2.5,period:8.8},
  piercing:{name:'관통침',col:'#fcaa7c',speed:214,kick:94,pierce:2,period:10.6}
 });
 const KINDS=Object.freeze(Object.keys(TYPES));
 const stats={shotsTagged:0,hostileShots:0,friendlyShots:0,ammoCasts:0,warningCasts:0,hitEffects:0,knockbacks:0,
  bounce:0,splits:0,fragments:0,pulses:0,wallImpacts:0,guarded:0,restored:0,captured:0};
 const safe=(v,a,b,f=a)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):f;
 const hash=s=>{let h=2166136261>>>0;for(let i=0;i<String(s).length;i++){h^=String(s).charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h>>>0};
 const familyOf=e=>e?.D?.family||e?.D?.ecology||e?.type||'spitter';
 const familyKind=(id,role='')=>{
  const s=String(id||'');
  if(/(?:weave|silk|web)/i.test(s))return 'silk';
  if(/(?:fire|ashen|volcan)/i.test(s))return 'acid';
  if(/(?:tide|flood|marsh)/i.test(s))return 'ricochet';
  if(/(?:thorn|spiny|barb)/i.test(s))return 'barbed';
  if(/(?:ossuary|fung|spore|leaf)/i.test(s))return 'spore';
  if(/(?:jaw|trap|snap)/i.test(s))return 'shock';
  if(/(?:army|legion)/i.test(s))return 'piercing';
  const h=hash(s+'|'+role);return KINDS[h%KINDS.length];
 };
 const variant=(e,pr,sc)=>{
  if(pr?.az311Kind&&TYPES[pr.az311Kind])return pr.az311Kind;
  if(pr?.team==='p')return pr?.poison?'acid':pr?.pierce>0?'piercing':'needle';
  const key=familyOf(e);let kind=familyKind(key,e?.D?.caste||e?.D?.rankNoble||'');
  if(!e && sc?.target && sc.target!=='none')kind=familyKind(sc.target);
  if(!e && sc?.campaign && sc.campaign!=='origin')kind=familyKind(sc.campaign);
  return kind;
 };
 const active=(sc,w)=>!!(sc&&sc instanceof RunScene&&sc.world===w&&!sc.cleared&&!sc.done&&!UI.active);
 const locateShooter=(w,pr)=>{
  let best=null,d2=40*40;
  for(const e of w.enemies||[]){if(e.dead||e.spawnT>0||e.__azRoyalSeal305)continue;
   const dx=pr.x-e.x,dy=pr.y-e.y,t=dx*dx+dy*dy;
   if(t<d2){best=e;d2=t;}}
  return best;
 };
 function mark(pr,kind,source=''){
  if(pr.az311Init&&TYPES[pr.az311Kind])return pr;
  const t=TYPES[kind]||TYPES.needle;
  pr.az311Kind=kind in TYPES?kind:'needle';pr.az311Init=true;pr.az311Source=String(source||'').slice(0,60);
  pr.az311Bounces=t.bounce||0;pr.az311Splits=t.split||0;pr.az311PulseUsed=false;
  pr.az311StartLife=safe(pr.life,.1,8,2.4);pr.az311Tick=0;
  if(t.pierce)pr.pierce=Math.max(pr.pierce||0,t.pierce);
  if(t.venom)pr.venom=Math.max(pr.venom||0,t.venom);
  if(t.tangle)pr.tangle=Math.max(pr.tangle||0,t.tangle);
  if(pr.az311Native)pr.col=t.col;
  stats.shotsTagged++;if(pr.team==='p')stats.friendlyShots++;else stats.hostileShots++;
  return pr;
 }
 function spawn(w,{kind='needle',x,y,ang=0,dmg=4,team='e',life=2.5,source='native',child=false}={}){
  if(!w||!w.projs||w.projs.length>=128||!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(ang)){
   stats.guarded++;return null;}
  const t=TYPES[kind];if(!t)return null;
  const pr=new Projectile(x,y,ang,t.speed,{team,dmg:safe(dmg,.1,500,4),life:safe(life,.3,5,2.5),
   col:t.col,r:kind==='shock'?3.5:kind==='pulse'?3.1:2.5,big:kind==='shock'||kind==='pulse'});
  pr.az311Native=true;mark(pr,kind,source);if(child){pr.az311Splits=0;pr.az311Child=true;pr.dmg*=.42;}
  w.projs.push(pr);return pr;
 }
 function volley(sc,e,kind){
  const w=sc.world,p=sc.player,t=TYPES[kind],a=Math.atan2(p.y-e.y,p.x-e.x);
  if(!t||!active(sc,w)||!e||e.dead||w.projs.length>110||w.tele.length>=7)return false;
  if(!w.los(e.x,e.y,p.x,p.y))return false;
  const shotCount=kind==='barbed'||kind==='slow'?2:1;
  for(let i=0;i<shotCount;i++){const offset=shotCount===1?0:(i===0?-.095:.095);
   spawn(w,{kind,x:e.x,y:e.y,ang:a+offset,dmg:Math.max(.7,e.dmg*(e.D?.rankNoble ? .24 : .34)),source:e.type});}
  try{FX.dir(e.x,e.y,a,3,[t.col,'#fff4d4'],66,.18,.22);Sfx.play('spit')}catch(_){}
  stats.ammoCasts++;return true;
 }
 const enemy0=Enemy.prototype.update;
 Enemy.prototype.update=function(dt,w,p){
  const out=enemy0.apply(this,arguments),sc=G.sc;
  if(!active(sc,w)||this.dead||this.__azRoyalSeal305||this.spawnT>0||!this.D?.family||!Number.isFinite(dt))return out;
  const eligible=['soldier','commander','elite','midboss','queen','general','noble'].includes(this.D.caste||'')||
   !!(this.D.rankGeneral||this.D.rankMidboss||this.D.rankNoble||this.D.eliteGate);
  if(!eligible||w.enemies.length>100)return out;
  this.az311Cooldown=safe((this.az311Cooldown??(2.9+(hash(this.type)%35)*.11))-dt,-1,30,4);
  if(this.az311Cooldown>0||w.az311GlobalCd>0||w.tele.length>=6||w.projs.length>=100)return out;
  const kind=variant(this,null,sc),rule=TYPES[kind];this.az311Cooldown=rule.period+(hash(this.type+'|ammo')%25)*.14;
  if(Math.hypot(this.x-p.x,this.y-p.y)>250||!w.los(this.x,this.y,p.x,p.y))return out;
  const a=Math.atan2(p.y-this.y,p.x-this.x),origin={x:this.x,y:this.y};
  w.az311GlobalCd=1.10;const owner=this,room=sc.node?.id,angle=a;
  w.tele.push({kind:'line',x:origin.x,y:origin.y,owner:null,a,len:Math.min(220,Math.hypot(p.x-this.x,p.y-this.y)+28),w:9,
   col:rule.col,t:0,dur:.65,az311:true,
   fn:()=>{if(!active(sc,w)||sc.node?.id!==room||owner.dead||owner.hp<=0||!w.enemies.includes(owner))return;
    volley(sc,owner,kind);}});
  stats.warningCasts++;return out;
 };
 const run0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){if(this.world)this.world.az311GlobalCd=Math.max(0,(this.world.az311GlobalCd||0)-safe(dt,0,.1,0));return run0.apply(this,arguments)};
 const collide=(pr,w,dt)=>{
  const dx=pr.vx*dt,dy=pr.vy*dt,a=dx*dx+dy*dy;if(a<1e-8)return null;
  let best=null;
  for(const o of w.obstacles||[]){const r=o.r+pr.r*.45,ox=pr.x-o.x,oy=pr.y-o.y,b=2*(ox*dx+oy*dy),c=ox*ox+oy*oy-r*r;
   if(c<=0)continue;const disc=b*b-4*a*c;if(disc<0)continue;
   const t=(-b-Math.sqrt(disc))/(2*a);if(t<0||t>1||best&&best.t<=t)continue;
   const hx=pr.x+dx*t,hy=pr.y+dy*t,nx=(hx-o.x)/r,ny=(hy-o.y)/r;
   best={t,hx,hy,nx,ny};}
  return best;
 };
 const pulse=(pr,w)=>{if(pr.az311PulseUsed)return;pr.az311PulseUsed=true;
  if(pr.team==='p'){
   let count=0;for(const e of w.enemies||[]){if(e.dead||e.spawnT>0||pr.hit.has(e))continue;
    const r=26+e.r;if(Math.hypot(e.x-pr.x,e.y-pr.y)>r)continue;
    e.hurt(pr.dmg*.27,Math.atan2(e.y-pr.y,e.x-pr.x),28,{src:'proj'});if(++count>=3)break;}
  }
  try{FX.ring(pr.x,pr.y,25,'#edd78d',.24,2)}catch(_){}stats.pulses++;
 };
 const pr0=Projectile.prototype.update;
 Projectile.prototype.update=function(dt,w){
  const sc=G.sc;
  if(!this.az311Init){const e=this.team==='e'?locateShooter(w,this):null;mark(this,variant(e,this,sc),e?.type||'ambient');}
  if(this.team==='p'&&!this.az311HitList)this.az311HitList=new WeakSet(this.hit||[]);
  const k=this.az311Kind,t=TYPES[k]||TYPES.needle,previous={x:this.x,y:this.y,hp:sc?.player?.hp,inv:sc?.player?.inv,ward:sc?.player?.ward,
   hits:this.hit?.size||0,vx:this.vx,vy:this.vy};
  if(k==='seeker'&&this.life>.38){let target=null;
   if(this.team==='e')target=sc?.player;
   else{let d=Infinity;for(const e of w.enemies||[]){if(e.dead||e.spawnT>0)continue;const v=(e.x-this.x)**2+(e.y-this.y)**2;if(v<d){d=v;target=e;}}}
   if(target){const before=Math.atan2(this.vy,this.vx),goal=Math.atan2(target.y-this.y,target.x-this.x);
    let delta=((goal-before+Math.PI*3)%(Math.PI*2))-Math.PI;const heading=before+safe(delta,-t.turn*dt,t.turn*dt,0);
    const speed=Math.hypot(this.vx,this.vy);this.vx=Math.cos(heading)*speed;this.vy=Math.sin(heading)*speed;}
  }
  const wall=(k==='ricochet'&&this.az311Bounces>0)?collide(this,w,dt):null;
  // Only the original swept collision can authorize damage and death.
  const out=pr0.apply(this,arguments);
  if(!this.az311Init||!active(sc,w))return out;
  if(this.team==='p'){
   for(const e of this.hit||[]){if(e?.dead||!e||e.spawnT>0)continue;
    if(this.az311HitList.has(e))continue;this.az311HitList.add(e);
    const boss=e.type==='queen'||e.D?.rankNoble,kb=boss?0:(e.type==='elite'||e.D?.rankMidboss?.32:1);
    if(kb){const a=Math.atan2(this.vy,this.vx),f=safe(t.kick,0,175,60)*kb;e.kx=safe((e.kx||0)+Math.cos(a)*f,-320,320,0);e.ky=safe((e.ky||0)+Math.sin(a)*f,-320,320,0);stats.knockbacks++;}
    stats.hitEffects++;
   }
  }else if(sc?.player&&Number.isFinite(previous.hp)&&sc.player.hp<previous.hp){
   const p=sc.player,ang=Math.atan2(previous.vy,previous.vx),f=safe(t.kick,0,165,50)*.36;
   // Knockback is additive to the native 90px impulse, not a teleport.
   p.vx=safe((p.vx||0)+Math.cos(ang)*f,-260,260,0);p.vy=safe((p.vy||0)+Math.sin(ang)*f,-260,260,0);
   if(t.tangle)p.tangleT=Math.max(p.tangleT||0,t.tangle);
   if(t.venom)p.venomT=Math.max(p.venomT||0,t.venom);
   stats.hitEffects++;stats.knockbacks++;
  }
  if(k==='splitter'&&!this.az311Child&&!this.az311SplitDone&&this.life>0&&this.life<this.az311StartLife*.57){
   this.az311SplitDone=true;const a=Math.atan2(this.vy,this.vx);
   for(const side of [-1,1]){if(w.projs.length>=128){stats.guarded++;break;}
    if(spawn(w,{kind:'needle',x:this.x,y:this.y,ang:a+side*.36,team:this.team,dmg:this.dmg*.65,life:Math.min(this.life,1.2),source:'splitter',child:true}))stats.fragments++;}
   stats.splits++;
  }
  if(k==='pulse'&&this.dead&&this.life>0)pulse(this,w);
  if(k==='ricochet'&&wall&&this.dead&&this.az311Bounces>0&&this.life>0){
   const propBefore=(w.props||[]).some(o=>!o.dead&&(()=>{const a=previous.vx*dt,b=previous.vy*dt,dd=a*a+b*b;if(dd<1e-8)return false;const t=safe(((o.x-previous.x)*a+(o.y-previous.y)*b)/dd,0,1,0);return t<=wall.t&&Math.hypot(previous.x+a*t-o.x,previous.y+b*t-o.y)<=o.r*.9+this.r;})());
   const p=sc?.player;const playerContact=this.team==='e'&&p&&
    (p.hp!==previous.hp||p.inv!==previous.inv||p.ward!==previous.ward);
   const enemyContact=this.team==='p'&&this.hit?.size>previous.hits;
   if(!playerContact&&!enemyContact&&!propBefore){
    const dot=previous.vx*wall.nx+previous.vy*wall.ny;
    this.vx=previous.vx-2*dot*wall.nx;this.vy=previous.vy-2*dot*wall.ny;
    this.x=wall.hx+wall.nx*1.1;this.y=wall.hy+wall.ny*1.1;
    this.dead=false;this.az311Bounces--;stats.bounce++;stats.wallImpacts++;
   }
  }
  return out;
 };
 const draw0=Projectile.prototype.draw;
 Projectile.prototype.draw=function(c){const out=draw0.apply(this,arguments),k=this.az311Kind;if(!TYPES[k])return out;
  const x=Math.round(this.x),y=Math.round(this.y),col=TYPES[k].col;
  c.save();c.globalAlpha=.86;c.fillStyle=col;
  if(k==='ricochet'){c.strokeStyle='#ffffff';c.strokeRect(x-4,y-4,8,8);}
  else if(k==='silk'||k==='slow'){c.strokeStyle=col;c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.stroke();}
  else if(k==='shock'||k==='pulse'){c.fillRect(x-5,y-1,10,2);c.fillRect(x-1,y-5,2,10);}
  else if(k==='seeker'){c.fillRect(x-3,y-3,2,2);c.fillRect(x+2,y+2,2,2);}
  else if(k==='splitter'){c.fillRect(x-4,y-3,3,3);c.fillRect(x+2,y+1,3,3);}
  else if(k==='spore'||k==='acid'){c.fillRect(x-4,y-1,2,2);c.fillRect(x+3,y-3,2,2);}
  else {c.fillRect(x-5,y,10,1);}
  c.restore();return out;
 };
 const cap0=RunState.capture,rest0=RunState.restore;
 RunState.capture=function(sc){const q=cap0.apply(this,arguments);
  if(q?.globals&&sc?.world){q.globals.az311GlobalCd=safe(sc.world.az311GlobalCd||0,0,2,0);stats.captured++;}
  return q;
 };
 RunState.restore=function(sc,q){const out=rest0.apply(this,arguments);if(out&&sc?.world){
   sc.world.az311GlobalCd=safe(q?.globals?.az311GlobalCd,0,2,1);
   for(const pr of sc.world.projs||[]){if(pr.az311Init&&TYPES[pr.az311Kind]){
     pr.az311HitList=new WeakSet(pr.hit||[]);stats.restored++;}}
   for(const e of sc.world.enemies||[])if(e.az311Cooldown!==undefined)e.az311Cooldown=Math.max(.75,e.az311Cooldown);
  }return out;};
 window.__AZ_BALLISTICS311=Object.freeze({version:VERSION,kinds:KINDS,types:TYPES,stats,variant,familyKind,mark,spawn,volley});
})();
