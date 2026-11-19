'use strict';
/* ANT//ZERO v6.2 — one rare, fully routed Golden Brood Chamber.
   A distinct seven-layer map node, staged enemy encounter, telegraphed attacks,
   guaranteed salvage and brood loot, visual atlas and live-save compatibility.
   Never alters earlier checkpoint graphs or their node IDs/types. */
const AZGoldenChamber=(()=>{
 const RATE=.18, MAX_GUARDS=10;
 const ART_DIRS=16,ART_FRAMES=3,ART_TILE=96,ART_STATES=['idle','wind','attack','hurt'];
 const atlas={larva:null,mite:null},pending={};
 const counters={mapRolls:0,mapSpecials:0,entries:0,awards:0,goldDraws:0,failedImages:0};
 const name='황금 유충 격리실';
 ENEMY.gold_mite={hp:96,spd:50,r:7,dmg:10,xp:12,spr:'beetle',res:[1,2],rar:'희귀 특수곤충',name:'황금 갑각벌레'};
 ENEMY.gold_larva={hp:1450,spd:27,r:16,dmg:20,xp:120,spr:'broodmother',res:[9,12],rar:'희귀 유충 수호자',name:'황금 태고 유충',eliteGate:true};
 ROOMS.golden={n:'황금 유충 격리실',d:'희귀 2단계 특수전 · 황금 고치 노획',c:'#ffd66a'};
 function imgFor(k){if(atlas[k]||pending[k])return;const image=new Image();pending[k]=true;
  image.onload=()=>{pending[k]=false;if(image.naturalWidth===ART_TILE*ART_DIRS&&image.naturalHeight===ART_TILE*ART_FRAMES*ART_STATES.length)atlas[k]=image;else counters.failedImages++};
  image.onerror=()=>{pending[k]=false;counters.failedImages++};
  image.src=window.__AZ_GOLD_ART_TEST_ASSETS?.[k]||`assets/golden/gold_${k}.png`;
 }
 function prefetch(){imgFor('larva');imgFor('mite')}
 function state(e){if(e.flash>0||e.stun>0)return 'hurt';if(e.state.startsWith('gold_warn'))return 'wind';if(['gold_dash','gold_crush','gold_spray','gold_summon'].includes(e.state)||e.lunge>0.35)return 'attack';return e.state==='gold_recover'?'idle':e.moving?'idle':'idle'}
 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){
  const k=this.type==='gold_larva'?'larva':this.type==='gold_mite'?'mite':null;
  if(!k)return draw0.call(this,c);
  const image=atlas[k];if(!image){imgFor(k);return draw0.call(this,c)}
  const pose=state(this),p=ART_STATES.indexOf(pose),dir=((Math.round(this.face*ART_DIRS/TAU)%ART_DIRS)+ART_DIRS)%ART_DIRS;
  const frame=Math.floor((pose==='attack'?(1-Math.max(0,this.st||0))*8:(G.time*7+this.walk*1.4))%ART_FRAMES+ART_FRAMES)%ART_FRAMES;
  const scale=k==='larva'?.84:.57,side=ART_TILE*scale;
  c.save();c.imageSmoothingEnabled=false;Spr.shadow(c,this.x,this.y+10,k==='larva'?23:11,k==='larva'?6:3,.44);
  if(this.spawnT>0)c.globalAlpha=.65;
  c.drawImage(image,dir*ART_TILE,(p*ART_FRAMES+frame)*ART_TILE,ART_TILE,ART_TILE,
   Math.round(this.x-side/2),Math.round(this.y-side/2-(k==='larva'?1:0)),Math.round(side),Math.round(side));
  if(this.hp<this.maxhp&&this.spawnT<=0){const w=k==='larva'?60:25,hp=Math.max(0,this.hp/this.maxhp);c.globalAlpha=1;c.fillStyle='#20100a';c.fillRect(Math.round(this.x-w/2)-1,Math.round(this.y-this.r-27),w+2,6);
   c.fillStyle=k==='larva'?'#ffcf6f':'#f5ab62';c.fillRect(Math.round(this.x-w/2),Math.round(this.y-this.r-26),Math.round(w*hp),4)}
  c.restore();counters.goldDraws++;
 };
 const gen0=genMap;
 genMap=function(hard,seed){const m=gen0.apply(this,arguments);const n=m.layers[4]?.[0];
  if(!n||n.type!=='combat')return m;
  // Map contents are seeded by this node's original random seed; no reroll on page reload.
  const roll=mulberry32(((n.seed|0)^0x3dd0a549)|0)();counters.mapRolls++;
  if(roll<RATE){n.type='golden';counters.mapSpecials++}
  return m;
 };
 const biome0=biomeForNode;
 biomeForNode=function(n,c){if(n?.type==='golden')return 'relic';return biome0.apply(this,arguments)};
 function spawn(run,type,x,y){const e=run.spawnEnemy(type,x,y);if(type==='gold_larva'){
   // Monster HP is already scaled by original difficulty/region multipliers.
   e.spawnT=.8;e.goldPattern=0;e.goldPhase=1;e.goldCd=2.1;e.state='chase';run.bossRef=e;
  }else{e.spawnT=.35;e.goldCd=1.1+rnd(0,.5)}return e}
 function begin(run){const w=run.world,sg=mulberry32(((run.node.seed|0)^0x6750beef)|0);
  run.goldPhase=0;run.goldRewarded=false;run.goldWaveClock=0;run.goldWaveKills=0;run.goldBroodClaimed=false;
  run.ambient=.38;run.eventT=0;run.spawnT=1000;
  w.roomTheme='golden_lair';
  // Real destructible golden cocoons: persistent via the existing prop save layer.
  for(let i=0;i<Math.min(3,w.props?.length||0);i++){
   const p=w.props[i];p.kind='golden';p.maxhp=Math.round(98*(.95+sg()*.1));p.hp=p.maxhp;
  }
  w.lights.push({x:320,y:160,r:105,col:'rgba(255,194,80,1)',a:.62,fl:0});
  w.lights.push({x:210,y:255,r:70,col:'rgba(255,218,120,1)',a:.45,fl:1});
  const floor=w.bg?.getContext('2d');if(floor){floor.save();floor.globalAlpha=.57;
   for(let ring=0;ring<4;ring++){floor.strokeStyle=ring%2?'#b98535':'#f9d87d';floor.lineWidth=2;floor.beginPath();floor.ellipse(320,174,35+ring*25,18+ring*15,0,0,TAU);floor.stroke()}
   for(let i=0;i<34;i++){const a=sg()*TAU,r=55+sg()*140,x=320+Math.cos(a)*r,y=180+Math.sin(a)*r*.55;
    if(!w.inside(x,y,12))continue;P(floor,x,y,i%4===0?'#fff1a3':'#be8f3c',i%4===0?3:2,i%4===0?2:1)}floor.restore()}
  const guards=4;for(let i=0;i<guards;i++){
   const a=i*TAU/guards+sg()*.15;
   spawn(run,'gold_mite',320+Math.cos(a)*91,175+Math.sin(a)*65);
  }
  prefetch();counters.entries++;
  Music.set('boss');HUD.say('희귀 조우 · '+name,'#ffd96a','1차: 금빛 갑각벌레 무리 · 2차: 태고 유충 각성');
 }
 function resetAttack(e,delay){e.state='chase';e.st=0;e.goldCd=delay;e.lunge=0}
 function warn(e,w,tag,sec,line,r){e.state='gold_warn_'+tag;e.st=sec;e.cx=e.face;
  w.tele.push(line?{kind:'line',owner:e,x:e.x,y:e.y,a:e.cx,len:170,w:23,t:0,dur:sec,col:'#ffd875'}:
    {kind:'circle',owner:e,x:e.x,y:e.y,r,t:0,dur:sec,col:'#ffe9a3'});
  Sfx.play('warn')}
 Enemy.prototype.ai_gold_mite=function(dt,p,w){const d=dist(this,p);
  if(this.state==='gold_warn_dash'){this.st-=dt;this.lunge=.5;
   if(this.st<=0){this.state='gold_dash';this.st=.28;this.hitP=false}return}
  if(this.state==='gold_dash'){this.st-=dt;this.x+=Math.cos(this.cx)*Math.min(dt,.04)*235;
   this.y+=Math.sin(this.cx)*Math.min(dt,.04)*235;this.walk+=dt*20;
   if(!this.hitP&&dist(this,p)<this.r+p.r+5){this.hitP=true;p.hurt(this.dmg*1.25,this.x,this.y);Sfx.play('bite')}
   if(this.st<=0||this.hitWall)resetAttack(this,2.0);return}
  this.goldCd=(this.goldCd??1.6)-dt;
  if(d<125&&this.goldCd<=0){this.face=Math.atan2(p.y-this.y,p.x-this.x);warn(this,w,'dash',.48,true,0);return}
  if(d<20)this.melee(dt,p,this.r+p.r+2,this.spd);else this.steer(dt,p.x,p.y,this.spd*.82)
 };
 Enemy.prototype.ai_gold_larva=function(dt,p,w){const d=dist(this,p);
  this.goldPhase=this.hp<=this.maxhp*.5?2:1;
  if(this.state.startsWith('gold_warn_')){
   this.st-=dt;this.lunge=.55+.15*Math.sin(G.time*23);
   if(this.st>0)return;
   if(this.state==='gold_warn_crush'){
    FX.ring(this.x,this.y,64,'#ffd875',.35,3);FX.shake=Math.max(FX.shake,4);Sfx.play('slam');
    if(d<58&&p.dashT<=0)p.hurt(this.dmg*1.25,this.x,this.y);
   }else if(this.state==='gold_warn_fan'){
    const aim=this.cx,n=this.goldPhase===2?9:5;
    for(let i=0;i<n;i++)w.projs.push(new Projectile(this.x,this.y,aim+(i/(n-1)-.5)*1.24,120,
     {team:'e',dmg:this.dmg*.55,col:'#ffd875',r:3,life:2.8}));Sfx.play('spit');
   }else if(this.state==='gold_warn_ring'){
    const n=this.goldPhase===2?14:10;
    for(let i=0;i<n;i++)w.projs.push(new Projectile(this.x,this.y,i*TAU/n+this.face,93,
     {team:'e',dmg:this.dmg*.48,col:'#ffce6a',r:3,life:2.9}));Sfx.play('slam');
   }else if(this.state==='gold_warn_summon'){
    const living=w.enemies.filter(e=>!e.dead&&e.type==='gold_mite').length;
    for(let i=0;i<Math.min(this.goldPhase===2?4:2,Math.max(0,MAX_GUARDS-living));i++){
     const a=(i+1)*TAU/5+this.face;
     const x=this.x+Math.cos(a)*29,y=this.y+Math.sin(a)*24;
     if(w.inside(x,y,12))spawn(G.sc,'gold_mite',x,y)
    }FX.ring(this.x,this.y,51,'#fff2b0',.35,2);Sfx.play('egg');
   }
   resetAttack(this,this.goldPhase===2?1.9:2.7);return;
  }
  this.goldCd=(this.goldCd??1.9)-dt;
  if(this.goldCd<=0&&d<230){this.face=Math.atan2(p.y-this.y,p.x-this.x);this.goldPattern=(this.goldPattern||0)+1;
   const seq=this.goldPhase===2?['crush','fan','ring','summon']:['fan','crush','summon'];
   const a=seq[(this.goldPattern-1)%seq.length];
   warn(this,w,a,a==='crush'?.76:a==='summon'?.90:.67,a==='fan',a==='crush'?61:a==='summon'?55:75);
   return;
  }
  if(d>100)this.steer(dt,p.x,p.y,this.spd*.78);
  else if(d<60)this.steer(dt,this.x-(p.x-this.x),this.y-(p.y-this.y),this.spd*.45);
  else this.face+=angDiff(this.face,Math.atan2(p.y-this.y,p.x-this.x))*Math.min(1,dt*4)
 };
 function nextStage(run){const w=run.world;
  run.goldPhase=1;
  spawn(run,'gold_larva',320,140);
  for(let i=0;i<2;i++)spawn(run,'gold_mite',i?390:250,210);
  HUD.say('황금 태고 유충 출현','#ffd96a','금빛 탄막과 광역 충격을 회피하세요 · HP 50%에서 패턴 강화');
  Sfx.play('roar');
  if(!run.training)run.snapshot('live');
 }
 function reward(run){if(run.goldRewarded)return;run.goldRewarded=true;counters.awards++;
  const w=run.world,p=run.player;
  run.resinRun+=100;run.shardsRun+=3;
  // Guarantee one collectible special brood specimen, but never exceed cargo capacity.
  const cargo=Array.isArray(run.broodCargo)?run.broodCargo.length:0;
  const loose=w.pickups.filter(v=>v.type==='brood'&&!v.dead).length;
  if(cargo+loose<8){const pk=new Pickup('brood',p.x+12,p.y+6,1);pk.broodKind='golden';pk.family=run.roomFamily||'leaf';w.pickups.push(pk)}
  else {run.shardsRun+=2;HUD.say('보육 운반함 가득 참','#ffd96a','황금 유충 대신 갑각 조각 +2')}
  const k=new Pickup('heal',p.x-8,p.y,25);w.pickups.push(k);
  FX.ring(p.x,p.y,65,'#ffd96a',.6,3);
  HUD.say('황금 격리실 돌파','#ffd96a','수액 +100 · 갑각 +3 · 황금 유충 1기 노획 가능');
  run.clearRoom();
  if(!run.training)run.snapshot('live');
 }
 function tick(run){if(run.node?.type!=='golden'||run.cleared||run.done)return;
  if(run.goldPhase===0&&run.world.enemies.length===0)nextStage(run);
  else if(run.goldPhase===1&&run.world.enemies.length===0)reward(run)
 }
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(node,opts={}){
  const r=enter0.apply(this,arguments);
  if(node.type==='golden'){
   begin(this);
   if(!opts.resume&&!this.training)this.snapshot('entry');
  }
  return r;
 };
 const objective0=RunScene.prototype.objective;
 RunScene.prototype.objective=function(){if(this.node?.type==='golden'&&!this.cleared)return this.goldPhase===0?'희귀 전투 1/2 · 황금 갑각벌레 무리 격퇴':'희귀 전투 2/2 · 황금 태고 유충 사냥';return objective0.call(this)};
 const tick0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const r=tick0.apply(this,arguments);if(!UI.active)tick(this);return r};
 const capture0=RunState.capture;
 RunState.capture=function(s){const q=capture0.apply(this,arguments);if(s.node?.type==='golden'){
  q.globals.goldPhase=Math.min(1,Math.max(0,s.goldPhase||0));q.globals.goldRewarded=!!s.goldRewarded;
 }return q};
 const restore0=RunState.restore;
 RunState.restore=function(s,q){const ok=restore0.apply(this,arguments);if(!ok)return ok;
  if(s.node?.type==='golden'){
   s.goldPhase=q.globals?.goldPhase===1?1:0;s.goldRewarded=!!q.globals?.goldRewarded;
   s.bossRef=s.world.enemies.find(e=>e.type==='gold_larva')||null;
   // Non-serializable warning markers were discarded by the base loader. Cancel
   // a half-complete warning rather than inflicting an unavoidable first-frame hit.
   for(const e of s.world.enemies)if(e.type==='gold_larva'||e.type==='gold_mite'){
    if(e.state.startsWith('gold_warn_')||e.state==='gold_dash'){
     e.state='chase';e.goldCd=Math.max(.95,e.goldCd||0);e.st=0;e.wind=0;e.lunge=0;
    }
   }
  }return ok};
 // Capture the dedicated gold room's context on existing save format (v2).
 const api={version:'6.2-golden',RATE,get counters(){return {...counters}},tick,begin,prefetch,atlases:atlas};
 window.__AZ_GOLD_CHAMBER=api;
 return api;
})();
