'use strict';
/* ANT//ZERO: three readable intermediate-boss combat archetypes.
   Uses established five colony families and their silhouettes. Does not replace
   the scripted 3-phase ZERO QUEEN. One gate boss per chamber, never additive. */
const AZMidboss = (()=>{
 const TYPES=['princess','winged_royal','war_captain'];
 const META={
  princess:{role:'공주개미',label:'왕실 보육 · 호위 호출',hp:660,dmg:16,spd:26,r:15,xp:114,
   note:'산란 호위 / 독립 탄막 / 후반 꽃잎 폭풍',base:'queen',palette:['#b99288','#573348','#ffe4bf'],f:['wings','crown','royal','crest']},
  winged_royal:{role:'왕실 수개미',label:'날개 도약 · 포박 물기',hp:520,dmg:17,spd:47,r:12,xp:120,
   note:'도약 예고 / 돌진 물기 / 포박 탄환',base:'soldier',palette:['#826d8c','#302938','#c7b1ef'],f:['wings','crest','silk']},
  war_captain:{role:'병정 지휘관',label:'갑각 장갑 · 연속 돌파',hp:780,dmg:20,spd:36,r:16,xp:130,
   note:'호위 대열 / 2단 돌파 / 강력한 물기',base:'commander',palette:['#ae7849','#43301e','#f1c88c'],f:['armor','crest','bigjaw','spikes']}
 };
 const ids=[];
 const familyIds=Object.keys(ANT_COLONIES);
 for(const family of familyIds)for(const kind of TYPES){
  const p=META[kind],id=`mid_${family}_${kind}`,src=SPEC[`${family}_${p.base}`],b=ENEMY[`${family}_${p.base}`];
  const accent=COLONY_PALETTES[family];
  SPEC[id]={...src,L:kind==='war_captain'?46:kind==='princess'?48:39,
   abd:kind==='princess'?1.38:kind==='winged_royal'?.72:1.08,
   head:kind==='war_captain'?1.67:kind==='princess'?.94:.78,
   mand:kind==='war_captain'?2.65:kind==='princess'?1.38:1.17,
   pal:pal(p.palette[0],accent.dark||p.palette[1],p.palette[2],{acc:ANT_COLONIES[family].color,eye:'#1a1017',glint:'#fff4dd'}),
   f:[...new Set([...(src.f||[]),...p.f])]};
  ENEMY[id]={...b,hp:p.hp,dmg:p.dmg,spd:p.spd,r:p.r,xp:p.xp,spr:id,
   res:[9,14],name:`${ANT_COLONIES[family].name.replace(' 군체','')} ${p.role}`,
   rar:`군체 중간보스 · ${p.label}`,eliteGate:true,rankMidboss:true,rankGuardian:false,
   caste:kind,family,ecology:undefined,rankNoble:false,rankGeneral:false};
  ids.push(id);
 }
 const config=(e)=>META[e.type.split('_').slice(2).join('_')];
 function choose(sc,node,prior){
  if(sc.midbossFeature!==1||sc.roomFactionCurve!==1)return prior;
  const seed=(Number(node.seed)||0)|0,roll=mulberry32((seed^0x753a21d9)|0)();
  // Retain 1/4 of pre-existing authored regional guardian encounters.
  if(roll<.25)return prior;
  const kind=TYPES[Math.min(2,Math.floor((roll-.25)*4))];
  const family=AZColonyRooms.family(sc.campaign,node.layer,node.seed);
  return `mid_${family}_${kind}`;
 }
 function tele(e,w,kind,seconds,range,col,width){
  if(kind==='line')w.tele.push({kind:'line',owner:e,x:e.x,y:e.y,a:e.cx,len:range,w:width||16,t:0,dur:seconds,col});
  else w.tele.push({kind:'circle',owner:e,x:e.x,y:e.y,r:range,t:0,dur:seconds,col});
  Sfx.play('warn');
 }
 function start(e,state,seconds,p,w,teleKind,range,col,width){
  e.state=state;e.st=seconds;e.cx=Math.atan2(p.y-e.y,p.x-e.x);e.face=e.cx;
  tele(e,w,teleKind,seconds,range,col,width);
 }
 function phase(e){
  if(!e.mbPhase)e.mbPhase=1;
  if(e.hp<e.maxhp*.49&&e.mbPhase===1){
   e.mbPhase=2;e.mbCd=Math.max(.4,(e.mbCd||0)*.55);
   FX.ring(e.x,e.y,52,ANT_COLONIES[e.D.family].color,.6,3);
   Sfx.play('roar');HUD.say(e.D.name+' · 격노',ANT_COLONIES[e.D.family].color,'후반 패턴이 강화됩니다');
  }
 }
 function escort(e,w,kind,count){
  const sc=G.sc,f=e.D.family,ty=`${f}_${kind}`;
  if(!sc||sc.world!==w||w.enemies.length>Math.min(30,(sc.cap||50)-count))return 0;
  let n=0;
  for(let i=0;i<count;i++){
   const a=e.face+(i-(count-1)/2)*1.3+Math.PI,r=27+(i%2)*10;
   let x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r;
   if(!w.inside(x,y,9)||w.obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<o.r+10))continue;
   const a2=sc.spawnEnemy(ty,x,y);
   if(a2){a2.spawnT=Math.max(a2.spawnT||0,.75);n++}
  }
  if(n){FX.ring(e.x,e.y,35,'#e9cc9b',.36,2);Sfx.play('egg')}
  return n;
 }
 function fireFan(e,p,w,n,wide=1.0,speed=130,col='#e4bca0',tangle=0){
  const a=Math.atan2(p.y-e.y,p.x-e.x);
  for(let i=0;i<n;i++){
   const theta=a+(i/(n-1)-.5)*wide;
   w.projs.push(new Projectile(e.x,e.y,theta,speed,{team:'e',dmg:e.dmg*.65,
    col,r:2.8,life:2.8,tangle}));
  }
  FX.dir(e.x,e.y,a,9,['#fff',col],78,.32,.25);Sfx.play('spit');
 }
 function meleeClose(e,p,dt){e.melee(dt,p,e.r+p.r+4,e.spd*.88)}
 function resetIdle(e,seconds=1.0){e.state='chase';e.st=0;e.mbCd=seconds;e.cd=Math.max(e.cd||0,.6)}
 function aiPrincess(e,dt,p,w){
  phase(e);
  if(e.state==='mb_wind_fan'){
   e.st-=dt;e.lunge=.6;if(e.st<=0){fireFan(e,p,w,e.mbPhase===2?9:5,e.mbPhase===2?1.55:1.08,125,'#f4b8e8');resetIdle(e,e.mbPhase===2?2.5:3.6)}return;
  }
  if(e.state==='mb_wind_call'){
   e.st-=dt;e.lunge=.5;if(e.st<=0){escort(e,w,e.mbPhase===2?'soldier':'worker',e.mbPhase===2?4:3);resetIdle(e,e.mbPhase===2?4.1:5.5)}return;
  }
  if(e.state==='mb_wind_ring'){
   e.st-=dt;if(e.st<=0){const n=12,offset=e.face;
    for(let j=0;j<n;j++)w.projs.push(new Projectile(e.x,e.y,offset+j*TAU/n,90,
     {team:'e',dmg:e.dmg*.43,col:'#f8d995',life:3,r:2.7}));
    FX.ring(e.x,e.y,60,'#f8d995',.42,3);Sfx.play('slam');resetIdle(e,3.1)
   }return;
  }
  e.mbCd=(e.mbCd??1.8)-dt;e.mbAlt=(e.mbAlt||0);
  const d=dist(e,p);
  if(d>116)e.steer(dt,p.x,p.y,e.spd*.7);
  else if(d<68)e.steer(dt,e.x-(p.x-e.x),e.y-(p.y-e.y),e.spd*.82);
  else e.face+=angDiff(e.face,Math.atan2(p.y-e.y,p.x-e.x))*Math.min(1,dt*4);
  if(e.mbCd<=0&&d<245){e.mbAlt++;
   if(e.mbPhase===2&&e.mbAlt%4===0)start(e,'mb_wind_ring',.93,p,w,'circle',65,'#f8d995');
   else if(e.mbAlt%3===0)start(e,'mb_wind_call',1.0,p,w,'circle',39,'#f7d1a5');
   else start(e,'mb_wind_fan',.74,p,w,'line',180,'#e9a8da',26);
  }else if(d<e.r+p.r+4)meleeClose(e,p,dt);
 }
 function aiWinged(e,dt,p,w){
  phase(e);
  if(e.state==='mb_wind_lunge'){
   e.st-=dt;e.lunge=.6+.12*Math.sin(e.st*24);
   e.face+=angDiff(e.face,e.cx)*Math.min(1,dt*10);
   if(e.st<=0){e.state='mb_lunge';e.st=.33;e.hitP=false;Sfx.play('dash')}return;
  }
  if(e.state==='mb_lunge'){
   const step=Math.min(dt,.04)*315;e.st-=dt;e.x+=Math.cos(e.cx)*step;e.y+=Math.sin(e.cx)*step;e.walk+=dt*22;
   if(!e.hitP&&dist(e,p)<e.r+p.r+4){e.hitP=true;const ok=p.hurt(e.dmg*1.5,e.x,e.y);
    if(ok)p.tangleT=Math.max(p.tangleT||0,.95);
    FX.ring(p.x,p.y,19,'#d1a6f0',.24,2);Sfx.play('bite')}
   if(e.st<=0||e.hitWall){e.state='mb_recover';e.st=.65;}
   return;
  }
  if(e.state==='mb_wind_silk'){
   e.st-=dt;if(e.st<=0){fireFan(e,p,w,e.mbPhase===2?5:3,.68,155,'#c6b4f2',1.45);resetIdle(e,2.7)}return;
  }
  if(e.state==='mb_recover'){
   e.st-=dt;if(e.st<=0)resetIdle(e,e.mbPhase===2?1.5:2.35);return;
  }
  e.mbCd=(e.mbCd??1.7)-dt;e.mbAlt=e.mbAlt||0;
  const d=dist(e,p);
  if(e.mbCd<=0&&d<200){e.mbAlt++;
   if(e.mbAlt%3===0||d<=36)start(e,'mb_wind_silk',.68,p,w,'line',165,'#cbb0eb',26);
   else start(e,'mb_wind_lunge',.65,p,w,'line',115,'#cfb7ff',15);
  }else if(d>e.r+p.r+8){
   const a=Math.atan2(p.y-e.y,p.x-e.x)+Math.sin(G.time*4+e.x*.007)*.29;
   e.steer(dt,e.x+Math.cos(a)*40,e.y+Math.sin(a)*40,e.spd*.91);
  }else meleeClose(e,p,dt);
 }
 function aiCaptain(e,dt,p,w){
  phase(e);
  if(e.state==='mb_wind_charge'){
   e.st-=dt;e.lunge=.6;if(e.st<=0){e.state='mb_charge';e.st=.31;e.hitP=false;Sfx.play('dash')}
   return;
  }
  if(e.state==='mb_charge'){
   e.st-=dt;const speed=e.mbPhase===2?310:275;
   e.x+=Math.cos(e.cx)*Math.min(dt,.04)*speed;
   e.y+=Math.sin(e.cx)*Math.min(dt,.04)*speed;e.walk+=dt*27;
   if(!e.hitP&&dist(e,p)<e.r+p.r+5){e.hitP=true;p.hurt(e.dmg*1.75,e.x,e.y);
    FX.shake=Math.max(FX.shake,3);FX.ring(e.x,e.y,28,'#ffbd79',.29,2);Sfx.play('bite')}
   if(e.st<=0||e.hitWall){
    if(e.mbPhase===2&&e.mbChain!==1){e.mbChain=1;e.cx=Math.atan2(p.y-e.y,p.x-e.x);start(e,'mb_wind_charge',.42,p,w,'line',95,'#ffaf7d',18)}
    else{e.mbChain=0;e.state='mb_recover';e.st=.65}
   }return;
  }
  if(e.state==='mb_wind_slam'){
   e.st-=dt;e.lunge=.65;if(e.st<=0){FX.ring(e.x,e.y,52,'#eebd8d',.42,3);
    if(dist(e,p)<49&&p.dashT<=0)p.hurt(e.dmg*1.22,e.x,e.y);
    Sfx.play('slam');resetIdle(e,e.mbPhase===2?2.7:3.8)}return;
  }
  if(e.state==='mb_recover'){
   e.st-=dt;if(e.st<=0)resetIdle(e,e.mbPhase===2?1.65:2.5);return;
  }
  e.mbCd=(e.mbCd??2.3)-dt;e.mbAlt=e.mbAlt||0;e.face+=angDiff(e.face,Math.atan2(p.y-e.y,p.x-e.x))*Math.min(1,dt*6);
  const d=dist(e,p);
  if(e.mbCd<=0&&d<184){e.mbAlt++;
   if(e.mbAlt%4===0){escort(e,w,'soldier',e.mbPhase===2?3:2);e.mbCd=3.2}
   else if(e.mbAlt%3===0)start(e,'mb_wind_slam',.79,p,w,'circle',53,'#ffb587');
   else{e.mbChain=0;start(e,'mb_wind_charge',.78,p,w,'line',113,'#ffaf7d',17)}
  }else if(d<e.r+p.r+4)meleeClose(e,p,dt);
  else e.steer(dt,p.x,p.y,e.spd*.73);
 }
 for(const id of ids){
  const k=id.split('_').slice(2).join('_');
  Enemy.prototype['ai_'+id]=function(dt,p,w){
   if(k==='princess')aiPrincess(this,dt,p,w);
   else if(k==='winged_royal')aiWinged(this,dt,p,w);
   else aiCaptain(this,dt,p,w);
  };
 }
 const previous=AZColonyRooms.midboss;
 AZColonyRooms.midboss=(s,node,prior)=>choose(s,node,previous(s,node,prior));
 const beforeEnter=RunScene.prototype.enter;
 RunScene.prototype.enter=function(){
  // Old checkpoints remain on their original boss, new runs opt in.
  if(!this.o?.resume)this.midbossFeature=1;
  return beforeEnter.call(this);
 };
 const beforeResume=RunScene.prototype.enterResume;
 RunScene.prototype.enterResume=function(r){
  this.midbossFeature=r.midbossFeature===1?1:0;
  return beforeResume.call(this,r);
 };
 const oldRender=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){
  oldRender.call(this,c);
  if(!this.D.rankMidboss)return;
  const cc=ANT_COLONIES[this.D.family].color;
  const flicker=.5+.5*Math.sin(G.time*3+this.x*.025);
  c.save();c.globalAlpha=.12+.09*flicker;c.strokeStyle=cc;c.lineWidth=1;
  c.beginPath();c.ellipse(this.x,this.y+5,26,18,0,0,TAU);c.stroke();
  c.restore();
  if(this.mbPhase===2){c.fillStyle=cc;c.fillRect(Math.round(this.x-2),Math.round(this.y-this.r-15),4,3)}
 };
 const oldGateText=RunScene.prototype.objective;
 RunScene.prototype.objective=function(){
  if(this.node?.type==='midboss'&&this.bossRef?.D.rankMidboss&&!this.cleared)
   return `${this.bossRef.D.name} · ${this.bossRef.mbPhase===2?'격노':'1단계'} · 패턴 예고에 대응`;
  return oldGateText.call(this);
 };
 window.__AZ_MIDBOSS={version:'1.0',ids,choose,meta:META};
 return {ids,choose};
})();
