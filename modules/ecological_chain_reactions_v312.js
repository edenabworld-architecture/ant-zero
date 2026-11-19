'use strict';
/* ANT//ZERO 30.12 · WORK.I11 — destructible habitat-chain simulation.
 * Authoritative hit/loot remains damageBreakableProp. All secondary reactions
 * are delayed, limited, dodgeable, serialized and scoped to the original room.
 * The non-obstructing scars persist on re-entry; saved colony ecology memory
 * changes the strength of later outbreaks without breaking route geometry.
 */
(()=>{
 if(window.__AZ_ECO_CHAIN312)return;
 if(typeof RunScene!=='function'||typeof RunState!=='object'||typeof damageBreakableProp!=='function'||!window.__AZ_CHAMBERS310)
  throw Error('I11 needs RunScene, breakable props and seeded chambers');
 const VERSION='30.12-ecology-chain',MAX_QUEUE=36,MAX_SCARS=24,MAX_ARCHIVE=21;
 const RULES=Object.freeze({
  rock:     {name:'낙석 분진',color:'#afa598',radius:37,link:102,damage:42,burst:3,period:2.4},
  ore:      {name:'광맥 전도',color:'#8ceeff',radius:49,link:139,damage:78,burst:8,period:1.85},
  mushroom: {name:'포자 확산',color:'#bde887',radius:45,link:132,damage:64,burst:3,period:2.15},
  egg:      {name:'산란 경보',color:'#ffe1a8',radius:40,link:109,damage:66,burst:3,period:2.3},
  cocoon:   {name:'점착 실그물',color:'#e6caa3',radius:44,link:122,damage:60,burst:3,period:2.25},
  carcass:  {name:'부패 가스',color:'#ce9f9a',radius:47,link:128,damage:69,burst:5,period:1.9},
  aphid:    {name:'수액 분출',color:'#89eeb4',radius:42,link:105,damage:58,burst:0,period:2.0},
  golden:   {name:'황금 진동',color:'#ffd96a',radius:62,link:151,damage:95,burst:11,period:2.25}
 });
 const KINDS=Object.freeze(Object.keys(RULES)),stats={rooms:0,breaks:0,bursts:0,links:0,chainKills:0,
  enemiesHit:0,playerHit:0,fields:0,fieldTicks:0,regional:0,restored:0,revisted:0,guarded:0};
 const num=(x,lo,hi,def=lo)=>Number.isFinite(+x)?Math.max(lo,Math.min(hi,+x)):def;
 const hash=(s)=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(36)};
 const idOf=p=>`${p.kind}:${Math.round(p.x*10)}:${Math.round(p.y*10)}:${p.lootSeed|0}`;
 const roomId=sc=>`${sc.target||'origin'}:${sc.node?.id??0}:${sc.node?.seed??0}:${sc.layer||0}`;
 function compatible(sc,z){return !!(sc&&sc.world===z?.world&&sc.__az312===z&&G.sc===sc&&!sc.done);}
 function memory(){const d=Save.data;if(!d)return Object.create(null);if(!d.ecologyMemory312||typeof d.ecologyMemory312!=='object'||Array.isArray(d.ecologyMemory312))d.ecologyMemory312={};return d.ecologyMemory312;}
 function region(sc){const r=memory(),t=sc.target||'origin';if(!r[t]||typeof r[t]!=='object')r[t]={broken:0,kinds:{},recent:[]};
  const q=r[t];if(!Array.isArray(q.recent))q.recent=[];if(!q.kinds||typeof q.kinds!=='object')q.kinds={};return q;}
 function onRegionBreak(sc,p){if(sc.training||!Save.data)return false;const q=region(sc),receipt=hash(roomId(sc)+'|'+idOf(p));
  if(q.recent.includes(receipt))return false;
  q.recent.push(receipt);if(q.recent.length>96)q.recent.splice(0,q.recent.length-96);
  q.kinds[p.kind]=num(q.kinds[p.kind],0,100000,0)+1;q.broken=num(q.broken,0,1000000,0)+1;stats.regional++;return true;
 }
 function index(z){z.byId=new Map();for(const p of z.world.props||[]){if(!RULES[p.kind])continue;const id=idOf(p);p.az312Id=id;z.byId.set(id,p);}}
 function state(sc){const w=sc.world,z={version:1,world:w,key:roomId(sc),room:sc.node?.id,phase:0,
   queue:[],scars:[],seen:new Set(),triggered:0,chainCount:0,summons:0,byId:new Map(),savedAt:sc.elapsed||0};
  index(z);return z;}
 function packed(z){return {key:z.key,seen:[...z.seen].slice(-72),scars:z.scars.slice(0,MAX_SCARS).map(s=>
    ({id:s.id,kind:s.kind,x:s.x,y:s.y,r:s.r,tick:s.tick})),queue:z.queue.slice(0,MAX_QUEUE).map(e=>
    ({id:e.id,kind:e.kind,x:e.x,y:e.y,r:e.r,delay:e.delay,depth:e.depth})),
   triggered:z.triggered,chainCount:z.chainCount,summons:z.summons};}
 function applySaved(z,q,sc){if(!q||q.key!==z.key)return false;
  z.seen=new Set((q.seen||[]).filter(x=>typeof x==='string'&&x.length<120).slice(-72));
  z.scars=(Array.isArray(q.scars)?q.scars:[]).slice(0,MAX_SCARS).filter(s=>RULES[s.kind]&&Number.isFinite(s.x)&&Number.isFinite(s.y)).map(s=>({
   id:String(s.id||'').slice(0,120),kind:s.kind,x:num(s.x,0,640),y:num(s.y,0,360),
   r:num(s.r,12,80,RULES[s.kind].radius),tick:num(s.tick,0,5,0)}));
  z.queue=(Array.isArray(q.queue)?q.queue:[]).slice(0,MAX_QUEUE).filter(e=>RULES[e.kind]&&Number.isFinite(e.x)&&Number.isFinite(e.y)).map(e=>({
   id:String(e.id||'').slice(0,120),kind:e.kind,x:num(e.x,0,640),y:num(e.y,0,360),
   r:num(e.r,12,80,RULES[e.kind].radius),delay:num(e.delay,0,2,0),depth:num(e.depth,0,12,0)}));
  z.triggered=num(q.triggered,0,2000,0);z.chainCount=num(q.chainCount,0,2000,0);z.summons=num(q.summons,0,4,0);
  // Re-entry is not allowed to respawn a previously destroyed landmark.
  for(const p of z.world.props||[])if(z.seen.has(idOf(p))){p.dead=true;p.hp=0;}
  stats.restored++;return true;
 }
 function snapshotArchive(sc){const z=sc.__az312;if(!z)return;const a=sc.__az312Archive||(sc.__az312Archive=Object.create(null));
  if(a[z.key])delete a[z.key];a[z.key]=packed(z);
  const keys=Object.keys(a);while(keys.length>MAX_ARCHIVE){delete a[keys.shift()];}
 }
 function enter(sc){if(!sc.world||!sc.node)return null;
  if(sc.__az312)snapshotArchive(sc);
  const z=state(sc);sc.__az312=z;const old=sc.__az312Archive?.[z.key];if(old){applySaved(z,old,sc);stats.revisted++;}
  stats.rooms++;return z;
 }
 function onBreak(sc,w,p){const z=sc.__az312;if(!compatible(sc,z)||!RULES[p.kind])return false;
  const id=idOf(p);if(!z.byId.has(id)){if(!(w.props||[]).includes(p))return false;z.byId.set(id,p);}if(z.seen.has(id))return false;z.seen.add(id);stats.breaks++;onRegionBreak(sc,p);
  const rule=RULES[p.kind];if(z.queue.length>=MAX_QUEUE){stats.guarded++;return false;}
  const clean=region(sc).kinds.mushroom||0;
  const damp=p.kind==='mushroom'?1-.025*Math.min(8,clean):1;
  const e={id,kind:p.kind,x:p.x,y:p.y,r:rule.radius*damp,delay:.36,depth:0};
  z.queue.push(e);try{FX.ring(p.x,p.y,e.r,rule.color,.36,1);if(z.triggered<2)HUD.say(rule.name,rule.color,'파괴 연쇄반응 · 표시된 범위를 벗어나세요');}catch(_){}
  z.triggered++;return true;
 }
 // Read the result only after the base routine has executed native loot, FX,
 // room campaign callbacks and stable projectile hit resolution.
 const originalDamage=damageBreakableProp;
 damageBreakableProp=function(w,p,d,a){const wasAlive=!!p&&!p.dead,sc=G.sc;const out=originalDamage.apply(this,arguments);
  if(wasAlive&&p?.dead&&sc instanceof RunScene&&sc.world===w)onBreak(sc,w,p);return out;};
 function enemyDamage(sc,e,x,y,amount,kind){if(!e||e.dead||e.spawnT>0||e.__azRoyalSeal305)return false;
  const ang=Math.atan2(e.y-y,e.x-x);try{e.hurt(amount,ang,kind==='golden'?95:kind==='rock'?65:23,{src:'environment'});
   stats.enemiesHit++;return true;}catch(_){return false;}}
 function playerDamage(sc,field,amount){const p=sc.player;if(!p||p.hp<=0||p.dashT>0||p.inv>0)return false;
  try{p.hurt(amount,field.x,field.y);stats.playerHit++;return true;}catch(_){return false;}}
 function playerStatus(sc,field){const p=sc.player;if(!p)return;
  switch(field.kind){
   case 'rock':p.tangleT=Math.max(p.tangleT||0,.2);break;
   case 'mushroom':p.venomT=Math.max(p.venomT||0,1.3);break;
   case 'cocoon':p.tangleT=Math.max(p.tangleT||0,.8);break;
   case 'carcass':p.venomT=Math.max(p.venomT||0,1.0);break;
   case 'egg':p.tangleT=Math.max(p.tangleT||0,.28);break;
   case 'ore':p.ward=Math.max(0,(p.ward||0)-.35);break;
   case 'golden':p.tangleT=Math.max(p.tangleT||0,.18);break;
  }
 }
 function burst(sc,z,b){const w=z.world,r=RULES[b.kind];if(!r||!compatible(sc,z))return;
  stats.bursts++;const rad=b.r;try{FX.ring(b.x,b.y,rad,r.color,.28,2);FX.burst(b.x,b.y,9,[r.color,'#fff2d4'],45,.3,1);}catch(_){}
  // Simultaneous friendly-fire and player risk: a tactical use of cover, not
  // a cosmetic effect. Dash/invulnerability are honored by native combat.
  if(Math.hypot(sc.player.x-b.x,sc.player.y-b.y)<rad+(sc.player.r||5)){
   if(b.kind==='aphid')sc.player.heal(7,true);
   else if(playerDamage(sc,b,r.burst))playerStatus(sc,b);
  }
  let enemies=0;for(const e of w.enemies||[]){if(e.dead||e.spawnT>0)continue;
   if(Math.hypot(e.x-b.x,e.y-b.y)>rad+(e.r||7))continue;
   if(b.kind==='aphid'){e.hp=Math.min(e.maxhp,e.hp+5);}
   else{enemyDamage(sc,e,b.x,b.y,Math.max(2,r.burst*1.4),b.kind);
    if(b.kind==='mushroom'||b.kind==='carcass')e.pois=Math.max(e.pois||0,2);
    if(b.kind==='rock'||b.kind==='cocoon')e.stun=Math.max(e.stun||0,.26);}
   if(++enemies>=12)break;
  }
  if(b.kind==='egg'&&z.summons<2&&w.enemies.length<Math.min(45,sc.cap||45)&&!sc.cleared){
   const type=(ENEMY[(sc.target||'')+'_worker']?(sc.target+'_worker'):'worker');
   const x=b.x+23,y=b.y+10;if(w.inside(x,y,8)&&w.los(x,y,sc.player.x,sc.player.y)){
    try{sc.spawnEnemy(type,x,y);z.summons++;}catch(_){} }
  }
  // The terrain mark never becomes a blocking wall, so escape routes remain open.
  if(z.scars.length<MAX_SCARS){z.scars.push({id:b.id,kind:b.kind,x:b.x,y:b.y,r:Math.max(17,rad*.67),tick:0});stats.fields++;}
  // Native damage is called once per target, and the break callback only queues
  // a *future* blast. No recursion, no duplicated loot and no infinite loops.
  if(b.depth>=12||z.chainCount>=24)return;
  const candidates=(w.props||[]).filter(p=>!p.dead&&p!==z.byId.get(b.id)&&RULES[p.kind]).map(p=>({
   p,d:Math.hypot(p.x-b.x,p.y-b.y)})).filter(x=>x.d<=r.link).sort((a,b)=>a.d-b.d).slice(0,7);
  for(const {p,d} of candidates){if(z.chainCount>=24)break;
   const strength=Math.max(.32,1-d/(r.link*1.28));const dmg=r.damage*strength;
   const before=p.dead;originalDamage(w,p,dmg,Math.atan2(p.y-b.y,p.x-b.x));stats.links++;
   if(!before&&p.dead){z.chainCount++;stats.chainKills++;onBreak(sc,w,p);
    const next=z.queue[z.queue.length-1];if(next?.id===idOf(p))next.depth=b.depth+1;}
  }
 }
 function tickScar(sc,z,s){const w=z.world,r=RULES[s.kind];if(!r)return;const p=sc.player;
  const radius=s.r+(p?.r||5),near=p&&Math.hypot(p.x-s.x,p.y-s.y)<radius;
  if(near){if(s.kind==='aphid')p.heal(1.2,true);
   else if(s.kind==='cocoon'||s.kind==='rock'||s.kind==='egg'){if(p.dashT<=0)playerStatus(sc,s);}
   else if(s.kind==='ore'||s.kind==='golden'||s.kind==='carcass'){if(playerDamage(sc,s,s.kind==='golden'?2:1))playerStatus(sc,s);}
   else if(s.kind==='mushroom'&&p.dashT<=0)playerStatus(sc,s);
  }
  let hit=0;for(const e of w.enemies||[]){if(e.dead||e.spawnT>0||Math.hypot(e.x-s.x,e.y-s.y)>s.r+(e.r||5))continue;
   if(s.kind==='aphid')e.hp=Math.min(e.maxhp,e.hp+1.5);
   else if(['ore','golden','carcass','mushroom'].includes(s.kind))enemyDamage(sc,e,s.x,s.y,s.kind==='golden'?4:2,s.kind);
   else if(s.kind==='cocoon'||s.kind==='rock')e.stun=Math.max(e.stun||0,.14);
   if(++hit>=10)break;
  }
  stats.fieldTicks++;
 }
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(){const out=enter0.apply(this,arguments);enter(this);return out;};
 const upd0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const before=this.world,z=this.__az312,wasActive=z&&compatible(this,z)&&!UI.active&&!this.cleared&&!this.training&&FX.hitstop<=0;
  const out=upd0.apply(this,arguments);
  if(!wasActive||!compatible(this,z)||this.world!==before||UI.active||this.cleared||this.done)return out;
  const step=num(dt,0,.1,0)*num(this.timeScale,0,1,1);if(step<=0)return out;
  let handled=0;
  for(let i=0;i<z.queue.length&&handled<4;){const e=z.queue[i];e.delay-=step;
   if(e.delay>0){i++;continue;}
   z.queue.splice(i,1);burst(this,z,e);handled++;
  }
  for(const f of z.scars){f.tick+=step;if(f.tick>=RULES[f.kind].period){f.tick-=RULES[f.kind].period;tickScar(this,z,f);}}
  return out;
 };
 const draw0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){const out=draw0?.apply(this,arguments),z=this.__az312;
  if(!z||z.world!==this.world||!c)return out;
  c.save();c.imageSmoothingEnabled=false;
  for(const s of z.scars){const rule=RULES[s.kind];c.strokeStyle=rule.color;c.fillStyle=rule.color;c.globalAlpha=.12;
   c.beginPath();c.ellipse(s.x,s.y,s.r,s.r*.72,0,0,Math.PI*2);c.fill();c.globalAlpha=.32;c.lineWidth=1;c.stroke();
   c.globalAlpha=.5;c.fillRect(Math.round(s.x)-2,Math.round(s.y)-2,4,4);}
  for(const e of z.queue){const rule=RULES[e.kind],pulse=.2+.18*Math.sin((1-e.delay/.36)*Math.PI*2);
   c.globalAlpha=Math.max(.18,pulse);c.strokeStyle=rule.color;c.lineWidth=2;
   c.beginPath();c.ellipse(e.x,e.y,e.r,e.r*.78,0,0,Math.PI*2);c.stroke();
   c.fillRect(Math.round(e.x)-1,Math.round(e.y-e.r),3,4);}
  c.restore();return out;
 };
 const cap0=RunState.capture;
 RunState.capture=function(sc){const q=cap0.apply(this,arguments);if(!q?.globals||!sc?.__az312)return q;
  snapshotArchive(sc);const entries=Object.entries(sc.__az312Archive||{}).slice(-MAX_ARCHIVE);
  q.globals.ecology312={version:1,archive:entries};return q;
 };
 const restore0=RunState.restore;
 RunState.restore=function(sc,q){const ok=restore0.apply(this,arguments);if(!ok||!sc?.__az312)return ok;
  const raw=q?.globals?.ecology312;const a=Object.create(null);
  if(raw?.version===1&&Array.isArray(raw.archive))for(const [k,v] of raw.archive.slice(-MAX_ARCHIVE))if(typeof k==='string'&&k.length<130&&v?.key===k)a[k]=v;
  sc.__az312Archive=a;const z=sc.__az312;index(z);applySaved(z,a[z.key],sc);return ok;
 };
 const inspect=sc=>{const z=sc?.__az312;return z?{version:VERSION,key:z.key,queued:z.queue.length,scars:z.scars.map(s=>({kind:s.kind,x:s.x,y:s.y})),
  destroyed:[...z.seen],chainCount:z.chainCount,regional:{...region(sc).kinds},archiveRooms:Object.keys(sc.__az312Archive||{}).length}:null;};
 window.__AZ_ECO_CHAIN312=Object.freeze({version:VERSION,kinds:KINDS,rules:RULES,stats,inspect,roomId,trigger:(sc,prop,damage)=>
  damageBreakableProp(sc.world,prop,damage,0)});
})();
