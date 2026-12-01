/* ANT//ZERO 30.28 — breakable chambers and special-room ecology.
 * In-place add-on, retaining the authoritative projectile/melee attack, pickups,
 * RunState snapshots, 2-D grid doors and original game artwork.
 * All mutable device state lives on props so save/room cache persists unchanged.
 */
'use strict';
(()=>{
 if(window.__AZ_DESTRUCTIBLE328)return;
 const ver='30.28-destructible-chambers';
 const MODEL={
  resin_cache:  {hp:57,r:11,tag:'수액 저장낭',col:'#f7c16c'},
  acid_sac:    {hp:41,r:11,tag:'산성 주머니',col:'#96ee71'},
  spore_sac:   {hp:36,r:11,tag:'폭발 포자낭',col:'#c4a1e9'},
  silk_web:    {hp:48,r:13,tag:'실그물 뭉치',col:'#dde2e0'},
  thorn_root:  {hp:66,r:12,tag:'가시 뿌리',col:'#b9d57e'},
  barricade:   {hp:115,r:15,tag:'부서지는 갑각벽',col:'#ac9c8b',solid:1},
  crystal_vein:{hp:78,r:11,tag:'공명 수정광',col:'#87edff'},
  fungal_tower:{hp:68,r:12,tag:'균사 포자주',col:'#c4f58a'},
  honeycomb:   {hp:34,r:11,tag:'단물 저장낭',col:'#ffe18f'},
  bone_pile:   {hp:53,r:10,tag:'갑각 잔해',col:'#dfc9ad'},
  alarm_node:  {hp:76,r:13,tag:'여왕 경보 페로몬샘',col:'#ff947f'},
  seal_amber:  {hp:67,r:10,tag:'호박 수액 봉인',col:'#fbd578'},
  seal_cyan:   {hp:67,r:10,tag:'균사 청록 봉인',col:'#8bebee'},
  vault_core:  {hp:130,r:15,tag:'왕실 수액 봉인낭',col:'#ffe3a1'},
  fossil_plate:{hp:87,r:13,tag:'고대 화석판',col:'#d8b3a0'},
  sap_pillar:  {hp:97,r:12,tag:'수액 결정주',col:'#f4b76e',solid:1}
 };
 const IDS=Object.keys(MODEL),SET=new Set(IDS),stats={rooms:0,generated:0,fixtures:0,broken:0,
  chain:0,fields:0,enemyHits:0,playerHits:0,locks:0,vaults:0,saveChecks:0,solidContacts:0};
 for(const [kind,desc] of Object.entries(MODEL))BREAKABLE_PROP_DATA[kind]={hp:desc.hp,r:desc.r,tag:desc.tag};
 const random=s=>mulberry32(s|0),dist=(x,y,o)=>Math.hypot(x-o.x,y-o.y),
  roomKinds={
   rest:['honeycomb','honeycomb','silk_web','resin_cache','bone_pile'],
   relic:['crystal_vein','fossil_plate','resin_cache','barricade','sap_pillar'],
   event:['alarm_node','spore_sac','fungal_tower','silk_web','acid_sac'],
   secret:['crystal_vein','fossil_plate','resin_cache','sap_pillar','honeycomb'],
   shop:['resin_cache','resin_cache','honeycomb','bone_pile'],
   combat:['barricade','spore_sac','thorn_root','acid_sac','silk_web','sap_pillar'],
   elite:['alarm_node','barricade','fungal_tower','spore_sac','crystal_vein'],
   midboss:['alarm_node','thorn_root','sap_pillar','bone_pile'],
   boss:['sap_pillar','fossil_plate','crystal_vein']
  };
 function safe(inside,obstacles,hazards,props,x,y,r,solid=false){
  if(!inside(x,y,r+9))return false;
  // All four possible cardinal passages, player spawn and royal boss spawn
  // remain free; this reserve is applied to native props AND special devices.
  for(const [ax,ay,margin] of [[320,292,46],[320,110,54],[320,204,35],
   [104,204,25],[536,204,25],[320,80,25],[320,328,25]])
   if(Math.hypot(x-ax,y-ay)<r+margin+(solid?6:0))return false;
  for(const a of obstacles||[])if(dist(x,y,a)<r+a.r+13)return false;
  for(const a of hazards||[])if(dist(x,y,a)<r+a.r+12)return false;
  for(const a of props||[])if(!a.dead&&dist(x,y,a)<r+a.r+10)return false;
  return true;
 }
 const make=(kind,x,y,R)=>{const p=makeBreakableProp(kind,x,y,R);p.az328=1;p.az328EffectT=0;
  if(MODEL[kind]?.solid)p.az328Solid=1;return p};
 const oldBuild=buildBreakableProps;
 buildBreakableProps=function(kind,seed,inside,obstacles,hazards){
  const bag=oldBuild.apply(this,arguments);if(kind==='hub')return bag;
  const R=random((seed^0x328bbf31)|0),theme=kind==='boss'||kind==='heart'?'boss':kind==='relic'?'relic':kind==='rest'?'rest':kind==='elite'?'elite':'combat';
  // V30.33: Isaac-style open arena readability. Keep 24 species in the cross-room
  // ecology pool, but never clutter a single room with 16-20 fixtures.
  const pool=roomKinds[theme],goal=theme==='boss'?1:theme==='rest'?1:1+(R()*2|0),current=bag.props;
  for(let i=0,tries=0;i<goal&&tries<300;tries++){
   const kind=pool[(R()*pool.length)|0],model=MODEL[kind],x=Math.round(88+R()*464),y=Math.round(100+R()*212);
   if(!safe(inside,obstacles,hazards,current,x,y,model.r,!!model.solid))continue;
   current.push(make(kind,x,y,R));i++;
  }
  return bag;
 };
 const oldDrops=propDrops;
 propDrops=function(p){if(!SET.has(p.kind))return oldDrops.apply(this,arguments);
  const R=random((p.lootSeed^0x5c2aa4e7)|0),d=[],add=(type,val=1)=>d.push({type,val});
  switch(p.kind){
   case 'resin_cache':add('resin',3+(R()*5|0));if(R()<.32)add('xp',7);break;
   case 'acid_sac':if(R()<.55)add('resin',1);break;
   case 'spore_sac':if(R()<.35)add('xp',4);break;
   case 'silk_web':add('xp',5+(R()*7|0));if(R()<.2)add('dna',1);break;
   case 'thorn_root':add('resin',2+(R()*2|0));break;
   case 'barricade':if(R()<.48)add('resin',2);break;
   case 'crystal_vein':add('shard',1+(R()<.2?1:0));add('resin',2);break;
   case 'fungal_tower':add('xp',10);break;
   case 'honeycomb':add('heal',16+(R()*9|0));break;
   case 'bone_pile':add('resin',2);if(R()<.28)add('shard',1);break;
   case 'alarm_node':add('xp',8+(R()*5|0));break;
   case 'seal_amber':case 'seal_cyan':add('resin',2);break;
   case 'vault_core':add('shard',2);add('dna',2);add('resin',8+(R()*6|0));add('heal',13);break;
   case 'fossil_plate':add('xp',14);if(R()<.42)add('dna',1);break;
   case 'sap_pillar':add('resin',4+(R()*4|0));break;
  }
  return d;
 };
 // Sparse rooms still reward breaking ecology props. Every original pickup has
 // an independent seeded 20% chance to yield one additional identical item.
 const normalDrops=propDrops;
 propDrops=function(p){
  const drops=normalDrops.apply(this,arguments),R=random(((p.lootSeed||0)^0x20b0a72d)|0),out=[];
  for(const item of drops){out.push(item);if(R()<.20)out.push({...item});}
  return out;
 };
 function explode(sc,p){const w=sc.world,r=58;
  FX.ring(p.x,p.y,r,'#d3aff1',.32,2);FX.burst(p.x,p.y,14,['#f8defd','#ab8adb','#604e82'],77,.43,2);
  let count=0;for(const e of w.enemies){if(e.dead||e.spawnT>0||dist(p.x,p.y,e)>r+e.r)continue;
   e.hurt(13+sc.layer*2,Math.atan2(e.y-p.y,e.x-p.x),45,{src:'environment'});e.stun=Math.max(e.stun||0,.6);count++;stats.enemyHits++;if(count>=15)break;}
  // Chain at most six neighboring objects. Delayed effect state stored on the
  // destroyed pod prevents unbounded recursion even after save/reload.
  let chained=0;for(const target of w.props){if(target.dead||target===p||dist(p.x,p.y,target)>68)continue;
   if(chained>=6)break;chained++;stats.chain++;damageBreakableProp(w,target,42,Math.atan2(target.y-p.y,target.x-p.x));}
  if(dist(p.x,p.y,sc.player)<r+(sc.player.r||6)&&sc.player.dashT<=0&&sc.player.inv<=0){
   sc.player.hurt(3,p.x,p.y);stats.playerHits++;}
 }
 function onDestroyed(w,p){const sc=G.sc;
  stats.broken++;if(!(sc instanceof RunScene)||sc.world!==w)return;
  if(p.kind==='spore_sac'){p.az328EffectT=.5;FX.ring(p.x,p.y,58,'#d2a0ec',.5,2);
   if(stats.broken<6)HUD.say('폭발 포자낭','#d4b5ee','0.5초 후 파열 · 거리 확보!');}
  if(p.kind==='acid_sac'||p.kind==='fungal_tower'){
   p.az328FieldT=p.kind==='acid_sac'?4:3.2;p.az328Tick=.65;stats.fields++;
   FX.ring(p.x,p.y,p.kind==='acid_sac'?39:43,MODEL[p.kind].col,.4,2);
  }
  if(p.kind==='alarm_node'){
   sc.spawnT=Math.max(sc.spawnT||0,2.8);
   for(const e of w.enemies)if(dist(p.x,p.y,e)<145){e.stun=Math.max(e.stun||0,.65);e.colonyBoostT=0;}
   HUD.say('경보샘 침묵','#bff1e0','증원 지연 · 근처 적 기절');
  }
  if(p.kind==='silk_web'||p.kind==='thorn_root'){
   for(const e of w.enemies)if(dist(p.x,p.y,e)<63)e.stun=Math.max(e.stun||0,.3);
   if(p.kind==='silk_web'&&dist(p.x,p.y,sc.player)<65)sc.player.tangleT=0;
  }
  if(p.kind==='vault_core'){stats.vaults++;HUD.say('봉인 수액낭 개방','#ffe5a6','DNA · 갑각 조각 · 수액 확보');}
  if(p.kind==='seal_amber'||p.kind==='seal_cyan'){
   const left=w.props.filter(a=>!a.dead&&(a.kind==='seal_amber'||a.kind==='seal_cyan')).length;
   HUD.say(left?'봉인석 파괴':'봉인 해제',p.kind==='seal_amber'?'#fbd578':'#8bebee',left?`남은 봉인 ${left}개`:'중앙 수액 봉인낭을 파괴할 수 있습니다');
  }
 }
 const oldDamage=damageBreakableProp;
 damageBreakableProp=function(w,p,d,a){
  if(!p||p.dead)return false;
  if(p.kind==='vault_core'&&w.props?.some(q=>!q.dead&&(q.kind==='seal_amber'||q.kind==='seal_cyan'))){
   p.hitFlash=.12;stats.locks++;if(stats.locks%5===1)HUD.say('수액 봉인 유지','#fbd578','양쪽 봉인석부터 파괴하십시오');
   FX.ring(p.x,p.y,24,'#d4a8e4',.22,1);return true;
  }
  const alive=!p.dead,out=oldDamage.apply(this,arguments);
  if(alive&&p.dead&&SET.has(p.kind))onDestroyed(w,p);
  return out;
 };
 const oldDraw=drawBreakableProp;
 drawBreakableProp=function(c,p,t){if(!SET.has(p?.kind))return oldDraw.apply(this,arguments);if(p.dead)return;
  const desc=MODEL[p.kind],x=p.x,y=p.y,r=p.r,bob=Math.sin(t*1.6+p.wob)*.6;
  c.save();Spr.shadow(c,x+1,y+r*.6,r*1.1,r*.52,.38);
  c.translate(Math.round(x),Math.round(y+bob));c.fillStyle='#211c23';
  c.beginPath();c.ellipse(1,1,r+2,r*.8,0,0,TAU);c.fill();
  // Native-resolution, individually shaped silhouettes instead of recolored circles.
  const c0=desc.col,c1=p.kind==='barricade'?'#6a6062':'#524047';
  c.fillStyle=c1;c.fillRect(-r+2,-r*.5,2*r-4,r);
  const piece=(xx,yy,ww,hh,col=c0)=>{c.fillStyle=col;c.fillRect(Math.round(xx),Math.round(yy),Math.max(1,Math.round(ww)),Math.max(1,Math.round(hh)))};
  if(['barricade','sap_pillar','fossil_plate'].includes(p.kind)){
   piece(-r,-r*.63,r*.9,r*.5,'#83726d');piece(1,-r*.72,r*.85,r*.57,c0);
   piece(-r*.7,0,r*.8,r*.42,'#a49a88');piece(2,1,r*.72,r*.4,'#6a5050');
   if(p.kind==='sap_pillar'){piece(-3,-r*.65,5,r*1.3,c0);piece(-1,-r*.5,2,r,'#fff5cb');}
   if(p.kind==='fossil_plate')for(let i=-1;i<=1;i++)piece(i*5-1,-5,2,11,'#f6dbbd');
  }else if(['seal_amber','seal_cyan','vault_core','crystal_vein'].includes(p.kind)){
   c.beginPath();c.moveTo(0,-r);c.lineTo(r*.8,-2);c.lineTo(r*.47,r*.73);c.lineTo(-r*.48,r*.74);c.lineTo(-r*.8,-2);c.closePath();
   c.fillStyle=c0;c.fill();c.strokeStyle='#30283a';c.lineWidth=2;c.stroke();
   piece(-2,-r*.6,4,r*.75,'#fff4d9');
   if(p.kind==='vault_core'){
    piece(-r*.55,-3,r*1.1,6,'#523a50');piece(-2,-r*.65,4,r*1.3,'#b68554');
    const locked=G.sc?.world?.props?.some(q=>!q.dead&&(q.kind==='seal_amber'||q.kind==='seal_cyan'));
    if(locked){c.strokeStyle='#f5baf1';c.lineWidth=2;c.strokeRect(-r*.75,-r*.8,r*1.5,r*1.6);}
   }
  }else if(['acid_sac','spore_sac','honeycomb','resin_cache','fungal_tower'].includes(p.kind)){
   c.beginPath();c.ellipse(0,-1,r*.83,r*.65,0,0,TAU);c.fillStyle=c0;c.fill();
   if(p.kind==='fungal_tower'){piece(-3,-r*1.2,6,r*.85,'#d4d8ad');piece(-r*.6,-r*1.3,r*1.2,4,c0);}
   if(p.kind==='resin_cache'){piece(-r*.4,-r*.22,r*.8,r*.43,'#9c5c38');piece(-1,-r*.5,3,r*.94,'#fce29a');}
   if(p.kind==='honeycomb')for(let i=0;i<4;i++)piece(-r*.47+(i%2)*7,-r*.38+(i>>1)*6,4,4,'#fff5bd');
   if(p.kind==='acid_sac'||p.kind==='spore_sac')for(let i=-1;i<=1;i++)piece(i*5-1,-r*.33,3,4,'#fff6cf');
  }else if(p.kind==='alarm_node'){
   piece(-r*.4,-r*1.15,r*.8,r*.95,'#6e3447');piece(-r*.65,-r*1.1,r*1.3,4,'#db7982');
   piece(-r*.4,-r*.85,r*.8,5,c0);piece(-2,-r*.45,4,5,'#ffedb7');
  }else{
   piece(-r*.82,-r*.4,r*1.64,r*.8,c0);
   for(let i=0;i<3;i++){
    const ox=-r*.6+i*r*.55;piece(ox,-r*.63,3,3,p.kind==='silk_web'?'#ffffff':'#f6edc9');
    if(p.kind==='thorn_root')piece(ox,-r*.8,2,4,'#f1e5c0');
   }
  }
  const hp=Math.max(0,p.hp/Math.max(1,p.maxhp));if(hp<.999){piece(-r,-r-4,2*r,2,'#322326');piece(-r,-r-4,2*r*hp,2,hp<.3?'#fb836e':'#bfeaa2');}
  // Final source-locked renderer owns damage feedback. Never paint the
  // rectangular prop bounds: that legacy flash could appear as a white card
  // whenever a later art module was unavailable during startup.
  c.restore();
 };
 // Collidable obstacles are destructible and therefore have no static role in
 // World.obstacles; removing them immediately restores walking and line-of-sight.
 const oldConstrain=World.prototype.constrain,oldLos=World.prototype.los;
 function solids(w){
  if(w.__az328PropsRef!==w.props){w.__az328PropsRef=w.props;
   w.__az328SolidCache=(w.props||[]).filter(p=>p.az328Solid);}
  return w.__az328SolidCache||[];
 }
 World.prototype.constrain=function(e,pad=0){oldConstrain.apply(this,arguments);
  if(!this.props)return;const r=(e.r||5)+pad;
  for(const q of solids(this)){if(q.dead)continue;
   const dx=e.x-q.x,dy=e.y-q.y,dsq=dx*dx+dy*dy,limit=r+q.r*.91;
   if(dsq>=limit*limit)continue;const length=Math.sqrt(dsq),ux=length>.001?dx/length:1,uy=length>.001?dy/length:0;
   e.x=q.x+ux*limit;e.y=q.y+uy*limit;e.hitWall=true;stats.solidContacts++;
  }
  oldConstrain.call(this,e,pad);
 };
 World.prototype.los=function(x0,y0,x1,y1){if(!oldLos.apply(this,arguments))return false;
  const dx=x1-x0,dy=y1-y0,L=dx*dx+dy*dy||1;
  for(const p of solids(this)){if(p.dead)continue;
   // The barrier itself must remain hittable with native melee (the target
   // endpoint is its center); it only blocks LOS to things BEHIND it.
   if(Math.hypot(x1-p.x,y1-p.y)<p.r*1.05)continue;
   const t=Math.max(0,Math.min(1,((p.x-x0)*dx+(p.y-y0)*dy)/L));
   if(Math.hypot(x0+t*dx-p.x,y0+t*dy-p.y)<p.r*.8)return false;
  }return true;
 };
 function extraRoom(sc){const w=sc.world,n=sc.node;if(!w||!n||sc.training||n.type==='boss')return;
  if(w.props.some(p=>p.az328Fixture))return;
  const R=random((n.seed^Math.imul(n.id+1,0x37aac02d)^0x4d510fa3)|0),props=w.props,
   basic=roomKinds[n.type]||roomKinds.combat;
  const add=(kind,x,y)=>{const d=MODEL[kind];if(!d||props.length>=69)return false;
   if(!safe(w.inside,w.obstacles,w.hazards,props,x,y,d.r,!!d.solid))return false;
   const p=make(kind,x,y,R);p.az328Fixture=1;p.az328Node=n.id;props.push(p);w.__az328PropsRef=null;stats.fixtures++;return p;
  };
  // The vault is physically sealed until BOTH side beacons have been broken.
  // If existing scenery blocks the authored positions, settle on valid nearby
  // offsets. Never generate an unbreakable objective behind an occupied tile.
  if(n.type==='secret'||n.type==='relic'){
   const anchors=[[212,184],[428,184],[270,250]],want=['seal_amber','seal_cyan','vault_core'],made=[];
   for(let i=0;i<3;i++){
    let madeProp=null;
    for(let trial=0;trial<180&&!madeProp;trial++){
     const q=anchors[i],ang=trial*2.39996,r=trial===0?0:7+Math.sqrt(trial)*6,
      x=trial<55?Math.round(q[0]+Math.cos(ang)*r):Math.round(102+R()*436),
      y=trial<55?Math.round(q[1]+Math.sin(ang)*r*.65):Math.round(130+R()*152);
     madeProp=add(want[i],x,y);
    }
    if(madeProp)made.push(madeProp);
   }
   // If core cannot fit, the seals remain useful breakable fixtures without
   // creating an impossible unlock contract. Their rewards remain collectible.
   if(made.some(p=>p.kind==='vault_core'))stats.vaults++;
  }
  const total=n.type==='elite'?6:n.type==='event'?7:n.type==='secret'?7:n.type==='combat'?5:4;
  for(let i=0,tries=0;i<total&&tries<160;tries++){
   const kind=basic[(R()*basic.length)|0],x=Math.round(99+R()*442),y=Math.round(126+R()*163);
   if(add(kind,x,y))i++;
  }
  stats.rooms++;stats.generated+=props.filter(p=>p.az328).length;
  if(n.type==='secret'||n.type==='relic')HUD.say('왕실 수액 봉인낭','#fce7b4','봉인석 2개를 부수고 중앙 보관함을 파괴하세요');
  else if(n.type==='event')HUD.say('생태 기믹 발견','#d7eabb','경보 페로몬샘 · 포자 · 산성낭을 파괴해 전장을 바꾸세요');
  else if(n.type==='combat'&&((n.seed>>>0)%3===0))HUD.say('파괴 가능한 지형','#e6d3bd','갑각벽은 길을 막고, 포자낭은 연쇄 폭발합니다');
 }
 const oldEnter=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(){const out=oldEnter.apply(this,arguments);extraRoom(this);return out};
 // Directly resumed LIVE runs restore their props after enterNode executes. The
 // same fixtures are already part of RunState if present; older saves are grown.
 const oldStateRestore=RunState.restore;
 RunState.restore=function(sc,q){const ok=oldStateRestore.apply(this,arguments);
  if(ok&&sc instanceof RunScene&&!sc.world.props.some(p=>p.az328Fixture))extraRoom(sc);
  return ok;
 };
 const oldUpdate=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const prior=this.world,out=oldUpdate.apply(this,arguments);
  if(this.world!==prior||!prior||UI.active||this.done||this.won||this.training||!Number.isFinite(dt))return out;
  const step=Math.max(0,Math.min(.07,dt*(this.timeScale||1)));
  for(const p of prior.props||[]){if(!p.dead||!SET.has(p.kind))continue;
   if(p.kind==='spore_sac'&&p.az328EffectT>0){p.az328EffectT-=step;
    if(p.az328EffectT<=0){p.az328EffectT=0;explode(this,p);}
   }
   if((p.kind==='acid_sac'||p.kind==='fungal_tower')&&p.az328FieldT>0){
    p.az328FieldT=Math.max(0,p.az328FieldT-step);p.az328Tick=(p.az328Tick||.5)-step;
    if(p.az328Tick>0)continue;p.az328Tick=.56;
    const range=p.kind==='acid_sac'?36:40;
    if(dist(p.x,p.y,this.player)<range+(this.player.r||5)&&this.player.inv<=0&&this.player.dashT<=0){
     if(p.kind==='acid_sac'){this.player.hurt(1.8,p.x,p.y);stats.playerHits++;}
     else this.player.tangleT=Math.max(this.player.tangleT||0,.7);
    }
    let hit=0;for(const e of prior.enemies){if(e.dead||dist(p.x,p.y,e)>range+(e.r||5))continue;
     if(p.kind==='acid_sac')e.hurt(4,Math.atan2(e.y-p.y,e.x-p.x),5,{src:'environment'});
     else e.stun=Math.max(e.stun||0,.18);
     stats.enemyHits++;if(++hit>=12)break;
    }
   }
  }
  return out;
 };
 const oldFront=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(c){const out=oldFront?.apply(this,arguments),w=this.world;
  if(!w||!c||UI.active||this.training)return out;
  // Keep prop hints out of the combat focal area while an enemy is engaging.
  const engaged=!this.cleared&&(w.enemies||[]).some(e=>!e.dead&&e.spawnT<=0&&dist(this.player.x,this.player.y,e)<95);
  let near=null,distance=engaged||this.player.moving?0:36;
  for(const p of w.props||[]){if(p.dead){if((p.az328EffectT||0)>0||(p.az328FieldT||0)>0){
    const r=p.kind==='spore_sac'?58:39;
    c.save();c.strokeStyle=p.kind==='acid_sac'?'#97f978':p.kind==='spore_sac'?'#cfaaed':'#bedf95';
    c.globalAlpha=Math.max(.16,Math.min(.56,(p.az328EffectT||p.az328FieldT)/2));c.lineWidth=1.5;
    c.beginPath();c.ellipse(p.x,p.y,r,r*.68,0,0,TAU);c.stroke();c.restore();
   }continue;}
   if(!SET.has(p.kind))continue;const d=dist(this.player.x,this.player.y,p);
   if(d<distance){distance=d;near=p;}
  }
  if(near){const tag=MODEL[near.kind].tag,locked=near.kind==='vault_core'&&w.props.some(p=>!p.dead&&(p.kind==='seal_amber'||p.kind==='seal_cyan'));
   T(c,locked?`${tag} · 봉인됨`:`${tag} · 파괴 가능`,near.x,near.y-near.r-14,{s:10,a:'center',c:locked?'#e9aacb':MODEL[near.kind].col});
  }return out;
 };
 window.__AZ_DESTRUCTIBLE328={version:ver,stats,MODEL,ids:IDS,extraRoom,safe};
 if(window.AZ)window.AZ.version=ver;
})();
