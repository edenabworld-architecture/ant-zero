'use strict';
/* ANT//ZERO v30.39 — fully playable ecology resonances.
 * CODE ONLY: the approved v30.36/38 ant-burrow art remains untouched.
 * Extends the original eight reaction types (v30.12) and v30.28 spore/acid/
 * mycelium effects, instead of competing with their damage or loot handlers.
 * Effects have a visible fuse, capped propagation, dodging, and save-safe
 * scalar timers on destructible props. No generated raster art or placeholders.
 */
(()=>{
 if(window.__AZ_ECO_REACTIONS339)return;
 if(!window.__AZ_COLONY_ECO339||!window.__AZ_ECO_CHAIN312||!window.__AZ_DESTRUCTIBLE328)throw Error('v30.39 ecological reaction dependencies missing');
 const VERSION='30.39-ecological-resonances';
 const NATIVE=new Set(['rock','ore','mushroom','egg','cocoon','carcass','aphid','golden']);
 const PREVIOUS=new Set(['spore_sac','acid_sac','fungal_tower']);
 const RULES=Object.freeze({
  resin_cache:{label:'수액 회복 파동',family:'fluid',tone:'#f5c777',r:38,fuse:.4,mode:'nectar',field:3.2,chain:['honeycomb','sap_pillar']},
  silk_web:{label:'응결 실그물',family:'fiber',tone:'#d8e8e1',r:45,fuse:.62,mode:'snare',field:2.6,chain:['spore_sac','cocoon']},
  thorn_root:{label:'가시뿌리 역장',family:'fiber',tone:'#c0d788',r:45,fuse:.64,mode:'thorn',field:1.9,chain:['barricade','thorn_root','silk_web']},
  barricade:{label:'갑각벽 붕괴',family:'mineral',tone:'#b6aa95',r:48,fuse:.54,mode:'shard',field:0,chain:['thorn_root','sap_pillar']},
  crystal_vein:{label:'염유리 공명',family:'mineral',tone:'#93e9e8',r:58,fuse:.82,mode:'conductor',field:1.8,chain:['ore','crystal_vein','acid_sac']},
  honeycomb:{label:'단물 방출',family:'fluid',tone:'#ffe1a2',r:42,fuse:.34,mode:'nectar',field:3.1,chain:[]},
  bone_pile:{label:'갑각 분진',family:'remains',tone:'#ddc7ad',r:45,fuse:.6,mode:'bone',field:1.6,chain:['fossil_plate','carcass']},
  alarm_node:{label:'경보 페로몬 붕괴',family:'gland',tone:'#f6a5a1',r:49,fuse:.35,mode:'silence',field:1.8,chain:[]},
  seal_amber:{label:'호박 수액 봉인 해체',family:'fluid',tone:'#e6ad67',r:30,fuse:.32,mode:'seal',field:0,chain:[]},
  seal_cyan:{label:'청록 균사 봉인 해체',family:'fluid',tone:'#8bdce3',r:30,fuse:.32,mode:'seal',field:0,chain:[]},
  vault_core:{label:'왕실 저장낭 해방',family:'fluid',tone:'#ffdf9f',r:55,fuse:.3,mode:'vault',field:0,chain:[]},
  fossil_plate:{label:'화석 공명 충격파',family:'mineral',tone:'#c8b49e',r:49,fuse:.72,mode:'shard',field:0,chain:['barricade','ore']},
  sap_pillar:{label:'수액 응결장',family:'fluid',tone:'#edb572',r:43,fuse:.55,mode:'sap',field:2.7,chain:['resin_cache','thorn_root']}
 });
 const NEW=Object.keys(RULES),MAX_REACT=12,MAX_LINKS=2,MAX_PER_FRAME=3;
 const stats={queued:0,bursts:0,chainHits:0,chainBreaks:0,depthStopped:0,budgetStopped:0,
  playerHits:0,enemyHits:0,enemySlows:0,healing:0,fieldTicks:0,telegraphs:0,rooms:0,saved:0,restored:0,errors:0};
 const clamp=(v,a,b,d=a)=>Number.isFinite(+v)?Math.max(a,Math.min(b,+v)):d;
 const sq=(x,y,a)=>{const dx=x-a.x,dy=y-a.y;return dx*dx+dy*dy};
 const inside=(p,x,y,r)=>sq(x,y,p)<(r+(p.r||6))**2;
 function ready(sc,w){return sc instanceof RunScene&&sc.world===w&&G.sc===sc&&!sc.training&&!sc.done&&!sc.won;}
 function count(w){return(w.props||[]).filter(p=>p.az339Spent||p.az339Scheduled).length;}
 function signal(sc,p,r){try{
   FX.ring(p.x,p.y,r.r,r.tone,r.fuse,1);
   if((sc.az339Notices||0)<2){HUD.say(r.label,r.tone,'생태 반응 · 예고 범위를 벗어나거나 활용하세요');sc.az339Notices=(sc.az339Notices||0)+1;}
  }catch(_){stats.errors++;}}
 function mark(sc,w,p){const r=RULES[p?.kind];if(!r||!ready(sc,w)||!p.dead||p.az339Scheduled||p.az339Spent)return false;
  if(count(w)>=MAX_REACT){p.az339Spent=1;stats.budgetStopped++;return false;}
  p.az339Scheduled=1;p.az339Time=r.fuse;p.az339Spent=0;p.az339Field=0;p.az339FieldClock=0;
  p.az339Depth=clamp(p.az339Depth,0,3,0);stats.queued++;signal(sc,p,r);return true;}
 const damage0=damageBreakableProp;
 damageBreakableProp=function(w,p,d,angle){const before=!!p&&!p.dead,sc=G.sc;const res=damage0.apply(this,arguments);
  if(before&&p?.dead&&ready(sc,w))mark(sc,w,p);return res;};
 function hurtEnemies(sc,p,r,damage,stun=0,poison=0){let hits=0;
  for(const e of sc.world.enemies||[]){if(e.dead||e.spawnT>0||!inside(e,p.x,p.y,r.r))continue;
   if(damage>0){try{e.hurt(damage,Math.atan2(e.y-p.y,e.x-p.x),18,{src:'environment'});stats.enemyHits++;}catch(_){stats.errors++;}}
   if(stun>0){e.stun=Math.max(e.stun||0,stun);stats.enemySlows++;}
   if(poison>0)e.pois=Math.max(e.pois||0,poison);
   if(++hits>=12)break;
  }return hits;}
 function harmPlayer(sc,p,r,damage,status){if(sc.cleared)return false;
  const player=sc.player;if(!player||player.inv>0||player.dashT>0||player.hp<=0||!inside(player,p.x,p.y,r.r))return false;
  if(damage>0){const h=player.hp;try{player.hurt(damage,p.x,p.y);}catch(_){stats.errors++;return false;}
   if(player.hp<h)stats.playerHits++;}
  if(status==='snare')player.tangleT=Math.max(player.tangleT||0,.7);
  if(status==='sap')player.tangleT=Math.max(player.tangleT||0,.38);
  if(status==='poison')player.venomT=Math.max(player.venomT||0,.85);
  return true;}
 function rewardPlayer(sc,p,r,amount){const player=sc.player;if(!player||player.hp<=0||!inside(player,p.x,p.y,r.r))return;
  try{if(typeof player.heal==='function'){player.heal(amount,true);stats.healing++;}}catch(_){stats.errors++;}}
 function propagate(sc,p,r){const w=sc.world,depth=clamp(p.az339Depth,0,3,0);
  if(depth>=2){stats.depthStopped++;return;}
  const consumed=count(w);if(consumed>=MAX_REACT)return;
  let fired=0;
  const list=w.props.filter(q=>!q.dead&&!q.az339Scheduled&&!q.az339Spent&&q!==p&&r.chain.includes(q.kind)&&
   sq(p.x,p.y,q)<=Math.pow(r.r+q.r+18,2)).sort((a,b)=>sq(p.x,p.y,a)-sq(p.x,p.y,b));
  for(const q of list){if(fired>=MAX_LINKS||count(w)>=MAX_REACT)break;
   q.az339Depth=depth+1;const old=q.hp;
   damageBreakableProp(w,q,Math.max(12,Math.round((14+(sc.layer||0)*2)*(1-depth*.16))),Math.atan2(q.y-p.y,q.x-p.x));
   if(q.hp<old){fired++;stats.chainHits++;if(q.dead)stats.chainBreaks++;}
  }
 }
 function burst(sc,p){if(!ready(sc,sc.world))return;const r=RULES[p.kind];if(!r)return;
  p.az339Scheduled=0;p.az339Spent=1;p.az339Time=0;p.az339Field=r.field;stats.bursts++;
  try{FX.ring(p.x,p.y,r.r,r.tone,.32,2);FX.burst(p.x,p.y,7,[r.tone,'#dfd7c1','#675c55'],36,.27,1);}catch(_){stats.errors++;}
  const dmg=7+Math.min(6,Math.floor((sc.layer||0)*.8));
  switch(r.mode){
   case 'thorn':hurtEnemies(sc,p,r,dmg+3,.28);harmPlayer(sc,p,r,2.5,'snare');break;
   case 'shard':hurtEnemies(sc,p,r,dmg+2,.20);harmPlayer(sc,p,r,2.1);break;
   case 'conductor':hurtEnemies(sc,p,r,dmg+4,.8);harmPlayer(sc,p,r,2.0,'snare');break;
   case 'bone':hurtEnemies(sc,p,r,dmg,.25,1.2);harmPlayer(sc,p,r,1.7,'poison');break;
   case 'snare':hurtEnemies(sc,p,r,0,.9);harmPlayer(sc,p,r,0,'snare');break;
   case 'sap':hurtEnemies(sc,p,r,1,.48);harmPlayer(sc,p,r,0,'sap');break;
   case 'nectar':rewardPlayer(sc,p,r,p.kind==='honeycomb'?9:6);break;
   case 'silence':hurtEnemies(sc,p,r,0,.4);sc.spawnT=Math.max(sc.spawnT||0,3.5);break;
   case 'vault':rewardPlayer(sc,p,r,10);break;
   // Seals already use v30.28 native quest logic; never chain their destruction.
   case 'seal':break;
  }
  if(r.chain.length)propagate(sc,p,r);
 }
 function fieldTick(sc,p,r){if(!ready(sc,sc.world))return;stats.fieldTicks++;
  switch(r.mode){
   case 'nectar':rewardPlayer(sc,p,r,2.2);break;
   case 'thorn':hurtEnemies(sc,p,r,2,.15);harmPlayer(sc,p,r,0,'snare');break;
   case 'snare':hurtEnemies(sc,p,r,0,.32);harmPlayer(sc,p,r,0,'snare');break;
   case 'conductor':hurtEnemies(sc,p,r,1,.25);break;
   case 'bone':hurtEnemies(sc,p,r,1,0,.7);break;
   case 'sap':hurtEnemies(sc,p,r,1,.25);harmPlayer(sc,p,r,0,'sap');break;
   case 'silence':hurtEnemies(sc,p,r,0,.25);break;
  }
 }
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const w=this.world,out=update0.apply(this,arguments);
  if(!ready(this,w)||UI.active||!w?.props||FX.hitstop>0)return out;
  const step=clamp(dt,0,.09,0)*clamp(this.timeScale,0,1,1);if(step<=0)return out;
  let triggers=0;
  for(const p of w.props){if(!p.dead||!RULES[p.kind])continue;
   // Older checkpoints may contain a dead prop without v30.39 reaction state.
   // Do not retroactively explode it (nor grant duplicated rewards).
   if(p.az339Scheduled){p.az339Time=Math.max(0,clamp(p.az339Time,0,6,0)-step);
    if(p.az339Time<=0&&triggers<MAX_PER_FRAME){burst(this,p);triggers++;}
   }else if(p.az339Spent&&p.az339Field>0){p.az339Field=Math.max(0,p.az339Field-step);
    p.az339FieldClock=clamp(p.az339FieldClock,0,10,0)+step;
    if(p.az339FieldClock>=.72){p.az339FieldClock-=.72;fieldTick(this,p,RULES[p.kind]);}
   }
  }return out;
 };
 // Tiny translucent fissures, droplets and dotted rings. This is a timed
 // attack TELEGRAPH, not a replacement art sprite or an overlay on the HUD.
 const back0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){const out=back0?.apply(this,arguments),w=this.world;
  if(!c||!w?.props||UI.active)return out;
  c.save();c.imageSmoothingEnabled=false;
  for(const p of w.props){const r=RULES[p.kind];if(!p.dead||!r||(!p.az339Scheduled&&!(p.az339Field>0)))continue;
   const fuse=!!p.az339Scheduled,k=fuse?1-clamp(p.az339Time/r.fuse,0,1,1):Math.min(1,p.az339Field/r.field);
   c.strokeStyle=r.tone;c.globalAlpha=fuse?.30+.28*k:.14+.10*k;c.lineWidth=fuse?2:1;
   c.beginPath();c.ellipse(Math.round(p.x),Math.round(p.y),r.r,r.r*.77,0,0,Math.PI*2);c.stroke();
   // Staggered boundary pixels remain visible behind hostile attack bullets.
   if(fuse){const n=10;for(let i=0;i<n;i++){const a=i*2*Math.PI/n,xx=Math.round(p.x+Math.cos(a)*r.r),yy=Math.round(p.y+Math.sin(a)*r.r*.77);
     c.fillStyle=r.tone;c.fillRect(xx-1,yy-1,3,3);}
    stats.telegraphs++;
   }
  }c.restore();return out;
 };
 const restore0=RunState.restore;
 RunState.restore=function(sc,q){const ok=restore0.apply(this,arguments);if(ok&&sc?.world){
   // Safe on old v30.38 saves: dead objects without a pending fuse stay spent;
   // native scalar timers are restored by RunState.fields, no new save schema.
   for(const p of sc.world.props||[]){if(!p.dead||!RULES[p.kind])continue;
    if(!p.az339Scheduled&&!p.az339Spent){p.az339Spent=1;continue;}
    if(p.az339Scheduled)p.az339Time=clamp(p.az339Time,0,6,RULES[p.kind].fuse);
    p.az339Field=clamp(p.az339Field,0,6,0);
   }stats.restored++;
  }return ok;};
 const inspect=sc=>({version:VERSION,theme:sc?.target||'origin',props:sc?.world?.props?.length||0,
  native:sc?.world?.props?.filter(p=>p.az339Native).length||0,
  pending:sc?.world?.props?.filter(p=>p.az339Scheduled).length||0,
  spent:sc?.world?.props?.filter(p=>p.az339Spent).length||0,
  byKind:Object.fromEntries([...new Set((sc?.world?.props||[]).map(p=>p.kind))].map(k=>[k,sc.world.props.filter(p=>p.kind===k).length]))});
 window.__AZ_ECO_REACTIONS339=Object.freeze({version:VERSION,stats,RULES,NATIVE:[...NATIVE],PREVIOUS:[...PREVIOUS],inspect,trigger:(sc,p,d)=>damageBreakableProp(sc.world,p,d,0)});
})();
