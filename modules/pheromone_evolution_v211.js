'use strict';
/* ANT//ZERO v21.1 — PHEROMONE SOVEREIGNTY
 * A full player evolution axis: signal charge, fear/paralysis/confusion,
 * allegiance branding, temporary defections and small in-room faction wars. */
(function(){
 const VERSION='21.1-pheromone-sovereignty',COLOR='#e7a6ff',ALLY='#8dffcf',CHAOS='#ff78c8';
 const stats={casts:0,brands:0,conversions:0,reversions:0,fear:0,paralysis:0,confusion:0,allyAttacks:0,factionHits:0,retired:0,captures:0,restores:0};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
 const liveScene=()=>G.sc instanceof RunScene&&!G.sc.training&&!G.sc.done?G.sc:null;
 const boss=e=>e?.type==='queen'||e?.D?.caste==='queen'||e?.D?.rankMidboss||e?.D?.exBoss||e?.__azEcho;
 const active=e=>e&&!e.dead&&e.spawnT<=0;
 const converted=e=>active(e)&&(e.__phConverted||0)>0;
 const hostiles=w=>w.enemies.filter(e=>active(e)&&!converted(e));
 const allies=w=>w.enemies.filter(converted);
 const nearest=(from,list,range=1e9)=>{let best=null,bd=range;for(const e of list){if(e===from)continue;const d=Math.hypot(e.x-from.x,e.y-from.y);if(d<bd){bd=d;best=e}}return best};
 const stage=p=>cap(Math.floor(Number(p?.evoStage)||0),0,3);
 const power=p=>1+(Number(p?.m?.pheromonePower)||0);
 const maxAllies=p=>p?.m?.pheroFinal==='rebel'?7:p?.m?.pheroFinal==='matriarch'?5:p?.m?.pheroMode==='dominion'?3:1;
 const duration=p=>p?.m?.pheroFinal==='matriarch'?25:p?.m?.pheroFinal==='rebel'?17:p?.m?.pheroMode==='dominion'?14:9;

 SPEC.player_pheromone={...(SPEC.player_neural||SPEC.player),L:31,pal:pal('#8d4fb1','#321c4e','#f2c6ff',{acc:'#8dffcf',eye:'#16091e',glint:'#fff'}),
  abd:1.22,head:1.08,mand:1.04,legs:1.1,out:'#24102f',f:['antenna','armor','crest','royal']};
 EVO.pheromone={
  n:'페로몬 지배형',sub:'PHEROMONE SOVEREIGN',c:COLOR,spr:'player_pheromone',
  d:'공격으로 충성도를 흔들고 C로 지배파를 방출합니다. 공포에 빠진 적은 달아나며 약한 개체는 전향합니다.',
  ap:m=>{m.pheromone=1;m.pheromonePower=(m.pheromonePower||0)+.12;m.comp*=1.1},
  s2:[
   {id:'dominion',n:'왕권 신호',d:'지배파가 마비를 부여하고 충성도를 크게 누적합니다. 전향 한도 3개체.',ap:m=>{m.pheroMode='dominion';m.pheromonePower=(m.pheromonePower||0)+.32;m.comp*=1.16}},
   {id:'discord',n:'불화 신호',d:'지배파가 혼란을 일으켜 적끼리 교전시킵니다. 공격 속도와 충전량 증가.',ap:m=>{m.pheroMode='discord';m.pheromonePower=(m.pheromonePower||0)+.25;m.atk*=1.1}}
  ],
  s3:[
   {id:'matriarch',n:'전장 모후',d:'전향 한도 5개체, 지속시간 증가. 발동 시 전향군과 친위대를 회복합니다.',ap:m=>{m.pheroFinal='matriarch';m.pheromonePower=(m.pheromonePower||0)+.4;m.comp*=1.28;m.hp+=24}},
   {id:'rebel',n:'반란 군주',d:'전향 한도 7개체. 혼란과 공격적인 반란군으로 방 안에 군체전을 일으킵니다.',ap:m=>{m.pheroFinal='rebel';m.pheromonePower=(m.pheromonePower||0)+.5;m.dmg*=1.12;m.atk*=1.08}}
  ]
 };
 const cross={
  war:{n:'지배 포식자',d:'충성 표식과 공포파 획득 · 턱 피해 +8%',ap:m=>{m.pheromone=1;m.pheromonePower=.1;m.dmg*=1.08}},
  acid:{n:'신호 독샘',d:'페로몬 지배파와 중독의 동시 운용 · 충전량 증가',ap:m=>{m.pheromone=1;m.pheromonePower=.18;m.poison+=1}},
  shell:{n:'왕실 갑각',d:'지배파 획득 · 체력 +26 · 동료 피해 +12%',ap:m=>{m.pheromone=1;m.pheromonePower=.12;m.hp+=26;m.comp*=1.12}},
  neural:{n:'신경 신호망',d:'지배파 획득 · 공격 속도 +9% · 회피 대기 감소',ap:m=>{m.pheromone=1;m.pheromonePower=.16;m.atk*=1.09;m.dashCd*=.9}}
 };
 HYBRIDS.pheromone={war:cross.war,acid:cross.acid,shell:cross.shell,neural:cross.neural};
 HYBRIDS.war.pheromone={n:'왕의 큰턱',d:'공포 지배파 · 피해 +8% · 동료 공격 +10%',ap:m=>{m.pheromone=1;m.pheromonePower=.12;m.dmg*=1.08;m.comp*=1.1}};
 HYBRIDS.acid.pheromone={n:'복종 독무',d:'공포 지배파 · 중독된 적의 충성도 누적 강화',ap:m=>{m.pheromone=1;m.pheromonePower=.18;m.poison+=1}};
 HYBRIDS.shell.pheromone={n:'모후의 성채',d:'공포 지배파 · 체력 +28 · 동료 공격 +12%',ap:m=>{m.pheromone=1;m.pheromonePower=.12;m.hp+=28;m.comp*=1.12}};
 if(HYBRIDS.neural)HYBRIDS.neural.pheromone={n:'군체 신경망',d:'공포 지배파 · 신경 전도와 충성 신호 동시 운용',ap:m=>{m.pheromone=1;m.pheromonePower=.18;m.neural=Math.max(1,m.neural||0)}};

 function initPlayer(p){
  if(!Number.isFinite(p.pheromoneCharge))p.pheromoneCharge=p.m?.pheromone?40:0;
  p.pheromoneCharge=cap(p.pheromoneCharge,0,100);
  if(!Number.isFinite(p.pheromoneCd))p.pheromoneCd=0;
  p.pheromoneCd=cap(p.pheromoneCd,0,30);
  if(!Number.isFinite(p.pheromoneCasts))p.pheromoneCasts=0;
 }
 function addCharge(p,n){if(!p?.m?.pheromone)return;p.pheromoneCharge=cap((p.pheromoneCharge||0)+n*(1+(p.m.pheromonePower||0)*.35),0,100)}
 function canConvert(e,p){
  if(!active(e)||converted(e)||boss(e))return false;
  if(e.D?.rankGeneral||e.D?.rankRoyal||e.D?.rankEmperor)return false;
  if((e.D?.eliteGate||e.D?.superElite)&&!(p?.m?.pheroFinal&&e.hp<=e.maxhp*.3))return false;
  return true;
 }
 function convert(e,p,w){
  if(!canConvert(e,p)||allies(w).length>=maxAllies(p))return false;
  e.__phConverted=duration(p);e.__phLoyalty=100;e.__phAllyCd=.25;e.__phOldState=e.state;e.state='pheromone_ally';
  e.wind=0;e.st=0;e.stun=0;e.kx=0;e.ky=0;e.__phPower=power(p)*(p.m.pheroFinal==='rebel'?1.25:1);
  stats.conversions++;window.__AZ_DIPLOMACY212?.onConvert?.(e,p,w);FX.ring(e.x,e.y,e.r+18,ALLY,.45,3);FX.text(e.x,e.y-e.r-13,'전향',ALLY,true);Sfx.play('evolve');
  return true;
 }
 function brand(e,amount,p,w){
  if(!canConvert(e,p))return false;
  const before=e.__phLoyalty||0;e.__phLoyalty=cap(before+amount,0,100);
  if(Math.floor(before/25)<Math.floor(e.__phLoyalty/25)){stats.brands++;FX.text(e.x,e.y-e.r-12,`충성 ${Math.round(e.__phLoyalty)}%`,COLOR)}
  if(e.__phLoyalty>=100)return convert(e,p,w);
  return false;
 }
 function retire(e){
  if(!e||e.dead)return;e.dead=true;e.__phConverted=0;e.__phLoyalty=0;stats.retired++;
  FX.ring(e.x,e.y,e.r+12,ALLY,.28,2);
 }
 function pulse(sc){
  const p=sc.player,w=sc.world;if(!p?.m?.pheromone||p.pheromoneCd>0||p.pheromoneCharge<40||sc.done||sc.won||UI.active)return false;
  p.pheromoneCharge-=40;p.pheromoneCd=p.m.pheroFinal?5.2:p.m.pheroMode?6:6.8;p.pheromoneCasts++;stats.casts++;
  const radius=150+stage(p)*18,mode=p.m.pheroMode,final=p.m.pheroFinal,targets=hostiles(w).filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<=radius+e.r);
  for(const e of targets){
   if(boss(e)){e.__phExpose=Math.max(e.__phExpose||0,5+stage(p));continue;}
   const d=Math.hypot(e.x-p.x,e.y-p.y),fall=1-cap(d/radius,0,.65),gain=(mode==='dominion'?48:mode==='discord'?35:30)*power(p)*fall;
   brand(e,gain,p,w);
   if(converted(e))continue;
   if(mode==='discord'||final==='rebel'){e.__phConfuse=Math.max(e.__phConfuse||0,final==='rebel'?6:4.4);stats.confusion++}
   else if(mode==='dominion'||final==='matriarch'){e.stun=Math.max(e.stun||0,1.05+.25*stage(p));e.__phParalyze=Math.max(e.__phParalyze||0,1.05+.25*stage(p));stats.paralysis++}
   else{e.__phFear=Math.max(e.__phFear||0,2.4);stats.fear++}
  }
  if(final==='matriarch'){
   for(const e of allies(w))e.hp=Math.min(e.maxhp,e.hp+e.maxhp*.25);
   for(const c of sc.comps||[])if(!c.down)c.hp=Math.min(c.maxHp,c.hp+c.maxHp*.22);
  }
  if(final==='rebel')for(const e of targets.filter(e=>canConvert(e,p)).sort((a,b)=>(b.__phLoyalty||0)-(a.__phLoyalty||0)).slice(0,2))brand(e,35,p,w);
  for(let i=0;i<3;i++)FX.ring(p.x,p.y,55+i*52,i===1?ALLY:COLOR,.5+i*.12,3);
  FX.flash=Math.max(FX.flash||0,.18);FX.flashCol=COLOR;Sfx.play('roar');
  HUD.say(final==='rebel'?'반란 군체 봉기':final==='matriarch'?'모후의 대명령':mode==='discord'?'불화 페로몬':'지배 페로몬',COLOR,`${targets.length}개체 영향 · 충성 신호 확산`);
  return true;
 }
 function duel(e,target,dt,w,mult,confused=false){
  e.__phAllyCd=Math.max(0,(e.__phAllyCd||0)-dt);e.face+=angDiff(e.face,Math.atan2(target.y-e.y,target.x-e.x))*Math.min(1,dt*10);
  const d=Math.hypot(target.x-e.x,target.y-e.y),ranged=!confused&&(e.D?.caste==='commander'||e.D?.caste==='captain'||/spitter|archer|lord/.test(e.type));
  const reach=ranged?112:e.r+target.r+7;
  if(d>reach)e.steer(dt,target.x,target.y,e.spd*(confused?.82:1.04));
  else if(e.__phAllyCd<=0){
   e.__phAllyCd=ranged?1.05:.72;e.lunge=1;const a=Math.atan2(target.y-e.y,target.x-e.x),damage=Math.max(2,e.dmg*mult);
   if(ranged&&w.projs.length<180)w.projs.push(new Projectile(e.x,e.y,a,165,{team:'p',dmg:damage,col:confused?CHAOS:ALLY,life:1.4,r:2.6}));
   else target.hurt(damage,a,105,{src:'pheromone_faction'});
   FX.dir(target.x,target.y,a,4,[confused?CHAOS:ALLY,'#ffffff'],75,.3,.18);stats.factionHits++;if(!confused)stats.allyAttacks++;
  }
  w.constrain(e);
 }
 function proxyTarget(ally,attacker){
  return {x:ally.x,y:ally.y,r:ally.r,hp:ally.hp,maxhp:ally.maxhp,dashT:0,inv:0,tangleT:0,venomT:0,
   hurt(d,sx,sy){const a=Math.atan2(ally.y-attacker.y,ally.x-attacker.x);ally.hurt(d,a,75,{src:'pheromone_faction'});return true}};
 }

 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,k,o={}){
  const sc=liveScene(),p=sc?.player,w=sc?.world;
  if(converted(this)&&o?.src!=='pheromone_faction')return false;
  if(this.__phExpose>0&&p?.m?.pheromone&&o?.src!=='poison')d*=1.1+.02*stage(p);
  const hp=this.hp,out=hurt0.call(this,d,a,k,o||{}),dealt=Math.max(0,hp-this.hp);
  if(dealt>0&&p?.m?.pheromone&&!this.dead&&!converted(this)){
   const toxic=o?.poison||o?.src==='poison',gain=2.2+dealt/Math.max(1,this.maxhp)*(toxic?96:72)*power(p);
   brand(this,gain,p,w);addCharge(p,.65+dealt/Math.max(1,this.maxhp)*16);
  }
  return out;
 };
 const die0=Enemy.prototype.die;
 Enemy.prototype.die=function(o){const was=!this.dead,ally=converted(this),out=die0.apply(this,arguments),p=liveScene()?.player;if(was&&this.dead&&p?.m?.pheromone&&!ally)addCharge(p,4.5);return out};

 const update0=Enemy.prototype.update;
 Enemy.prototype.update=function(dt,w,p){
  this.__phExpose=Math.max(0,(this.__phExpose||0)-dt);this.__phParalyze=Math.max(0,(this.__phParalyze||0)-dt);
  if(converted(this)){
   this.__phConverted=Math.max(0,this.__phConverted-dt);this.flash=Math.max(0,this.flash-dt);this.lunge=Math.max(0,this.lunge-dt*6);
   if(this.__phConverted<=0){this.__phLoyalty=48;this.state='chase';stats.reversions++;FX.ring(this.x,this.y,this.r+12,CHAOS,.3,2);return update0.call(this,dt,w,p)}
   if(this.spawnT>0){this.spawnT=Math.max(0,this.spawnT-dt);return}
   const target=nearest(this,hostiles(w));if(target)duel(this,target,dt,w,.72*(this.__phPower||1));
   else{const a=(G.time*.7+(this.x+this.y)*.01)%TAU,tx=p.x+Math.cos(a)*36,ty=p.y+Math.sin(a)*24;if(Math.hypot(this.x-tx,this.y-ty)>13)this.steer(dt,tx,ty,this.spd*.8);w.constrain(this)}
   return;
  }
  if((this.__phFear||0)>0&&!boss(this)){
   this.__phFear=Math.max(0,this.__phFear-dt);this.face=Math.atan2(this.y-p.y,this.x-p.x);this.x+=Math.cos(this.face)*this.spd*1.18*dt;this.y+=Math.sin(this.face)*this.spd*1.18*dt;this.walk+=dt*this.spd*.16;w.constrain(this);return;
  }
  if((this.__phConfuse||0)>0&&!boss(this)){
   this.__phConfuse=Math.max(0,this.__phConfuse-dt);const target=nearest(this,hostiles(w).filter(x=>x!==this));if(target){duel(this,target,dt,w,.48,true);return}
  }
  const ally=!boss(this)?nearest(this,allies(w),82):null;
  return update0.call(this,dt,w,ally?proxyTarget(ally,this):p);
 };

 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){const out=draw0.apply(this,arguments),lo=this.__phLoyalty||0;if(!lo&&!converted(this)&&!(this.__phFear>0)&&!(this.__phConfuse>0)&&!(this.__phExpose>0))return out;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=converted(this)?.65:this.__phExpose>0?.5:.28;c.strokeStyle=converted(this)?ALLY:this.__phConfuse>0?CHAOS:COLOR;c.lineWidth=converted(this)||this.__phExpose>0?2:1;
  c.beginPath();c.ellipse(this.x,this.y+2,this.r+8,(this.r+8)*.62,0,0,TAU);c.stroke();
  if(converted(this)){c.globalAlpha=.35;c.drawImage(glow(24,'rgba(120,255,205,.35)'),Math.round(this.x-24),Math.round(this.y-24));}
  c.globalCompositeOperation='source-over';if(lo>0&&!converted(this)){c.globalAlpha=.9;c.fillStyle='#160c1d';c.fillRect(Math.round(this.x-14),Math.round(this.y-this.r-11),28,3);c.fillStyle=COLOR;c.fillRect(Math.round(this.x-13),Math.round(this.y-this.r-10),Math.round(26*cap(lo/100,0,1)),1)}c.restore();return out};

 const runUpdate0=RunScene.prototype.update;
 RunScene.prototype.update=function(rdt){
  const p=this.player;if(p){initPlayer(p);const dt=rdt*(this.timeScale||1);p.pheromoneCd=Math.max(0,p.pheromoneCd-dt);
   const clicked=Input.mclick&&Input.mx>=458&&Input.mx<=713&&Input.my>=124&&Input.my<=142;if(clicked)Input.mclick=false;
   if(!UI.active&&p.m?.pheromone&&(Input.hit('KeyC')||clicked))pulse(this);
   if(this.world){const hs=hostiles(this.world);if(!hs.length)for(const e of allies(this.world))retire(e);}}
  return runUpdate0.apply(this,arguments);
 };
 const hud0=RunScene.prototype.hud;
 RunScene.prototype.hud=function(c){const out=hud0.apply(this,arguments),p=this.player;if(!p?.m?.pheromone)return out;initPlayer(p);
  const x=458,y=124,w=255,k=cap(p.pheromoneCharge/100,0,1),ready=p.pheromoneCharge>=40&&p.pheromoneCd<=0;
  c.save();c.fillStyle='rgba(12,7,19,.88)';c.fillRect(x,y,w,18);c.fillStyle=ready?ALLY:COLOR;c.fillRect(x+2,y+2,Math.round((w-4)*k),14);c.strokeStyle=ready?'#eafff6':'#522d68';c.strokeRect(x+.5,y+.5,w-1,17);
  T(c,`[C/클릭] 페로몬 ${Math.round(p.pheromoneCharge)}%${p.pheromoneCd>0?' · '+p.pheromoneCd.toFixed(1)+'초':' · '+(ready?'발동 가능':'신호 축적')}`,x+w/2,y+14,{s:12,a:'center',c:ready?'#10251d':'#fff',b:true});c.restore();return out};

 const snapshot0=RunScene.prototype.snapshot;
 RunScene.prototype.snapshot=function(stageName){const ok=snapshot0.apply(this,arguments);if(ok&&Save.data.run?.p&&this.player){const p=this.player;Save.data.run.p.pheromoneCharge=cap(Number(p.pheromoneCharge)||0,0,100);Save.data.run.p.pheromoneCd=cap(Number(p.pheromoneCd)||0,0,30);Save.data.run.p.pheromoneCasts=cap(Math.floor(Number(p.pheromoneCasts)||0),0,9999);Save.save();stats.captures++}return ok};
 const enter0=RunScene.prototype.enter;
 RunScene.prototype.enter=function(){const out=enter0.apply(this,arguments),r=this.o?.resume?.p,p=this.player;if(p){p.pheromoneCharge=cap(Number(r?.pheromoneCharge??p.pheromoneCharge??(p.m?.pheromone?40:0)),0,100);p.pheromoneCd=cap(Number(r?.pheromoneCd)||0,0,30);p.pheromoneCasts=cap(Math.floor(Number(r?.pheromoneCasts)||0),0,9999);initPlayer(p);if(r&&p.m?.pheromone)stats.restores++}return out};
 const restore0=RunState.restore;
 RunState.restore=function(s,q){const ok=restore0.apply(this,arguments);if(ok&&s?.player){initPlayer(s.player);for(const e of s.world.enemies){e.__phLoyalty=cap(Number(e.__phLoyalty)||0,0,100);e.__phConverted=cap(Number(e.__phConverted)||0,0,30);e.__phFear=cap(Number(e.__phFear)||0,0,8);e.__phConfuse=cap(Number(e.__phConfuse)||0,0,10)}stats.restores++}return ok};

 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_PHEROMONE211={version:VERSION,stats,EVO:EVO.pheromone,pulse,brand,convert,verify:()=>({branch:!!EVO.pheromone,stages:EVO.pheromone.s2.length+EVO.pheromone.s3.length,hybrids:Object.keys(HYBRIDS.pheromone||{}).length,reverseHybrids:['war','acid','shell','neural'].filter(k=>HYBRIDS[k]?.pheromone).length,key:'C'})};
})();
