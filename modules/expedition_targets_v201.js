'use strict';
/* ANT//ZERO v20.3 — 3 additional rare fantasy target colony campaigns.
 * Focus: board choice -> coherent room composition -> six ranks -> bespoke attacks
 * -> target guardian & three-phase ruler -> live-save/resume.
 * Original 5 campaigns, 85 original hierarchy combinations, assets and world
 * effects are deliberately preserved. These are FICTIONAL ant lineages.
 */
(function(){
 const VERSION='20.3-target-colony-wave2';
 const COLONIES={
  thorn_savanna:{f:'thorn20',name:'가시초원 군체',sub:'건조 초원 · 가시 울타리',color:'#d8b267',dark:'#54351f',light:'#f5d99b',acc:'#809b45',base:'jaw',reward:'사냥 표적',
   desc:'장창 병정이 진로를 막고 가시 덫과 창진 돌격으로 몰아붙입니다.',
   ranks:{worker:'가시 수집꾼',soldier:'장창 병정',commander:'초원 몰이장',elite:'질주 척후',midboss:'덤불 파쇄자',queen:'가시왕관 모후'}},
  tideglass_littoral:{f:'tide20',name:'조유리 해안 군체',sub:'염습지 · 만조의 유리갑각',color:'#91e6ed',dark:'#284858',light:'#e2fcff',acc:'#5cabc3',base:'weave',reward:'사냥 표적',
   desc:'해수면의 밀침과 굴절 소금탄을 이용하는 조수형 분대입니다.',
   ranks:{worker:'염분 채집꾼',soldier:'파식 병정',commander:'만조 감시관',elite:'유리 사수',midboss:'염해 문지기',queen:'만조 여염후'}},
  fungal_ossuary:{f:'ossuary20',name:'백골포자 군체',sub:'시체 동굴 · 사체에서 자라는 균사',color:'#c2d7a6',dark:'#3f473a',light:'#f0f5d5',acc:'#9985ad',base:'leaf',reward:'사냥 표적',
   desc:'포자를 퍼뜨리고 쓰러진 동료를 제한적으로 재기동하는 부패형 군체입니다.',
   ranks:{worker:'포자 사육개미',soldier:'백골 병정',commander:'균사 장의관',elite:'부패 척살자',midboss:'포자 매장관',queen:'백골 모후'}},
  ashen_hellforge:{f:'ashen203',name:'회화지옥 군체',sub:'작열사막 · 재와 용암맥',color:'#f49b54',dark:'#4d201d',light:'#ffd0a0',acc:'#ff5c38',base:'fire',reward:'용광 갑각',
   desc:'불타는 균열과 붉은 화선을 이용해 도주로를 좁히는 용광 군체. 예고 후 화선·작열진이 폭발합니다.',
   ranks:{worker:'재노동개미',soldier:'도가니 병정',commander:'용혈 지휘개체',elite:'잿불 사냥꾼',midboss:'화로 수문장',queen:'불멸의 회왕'}},
  abyssal_gravecurrent:{f:'abyss203',name:'심연해구 군체',sub:'어비스 · 심해 수압 굴',color:'#8bd9f0',dark:'#14263d',light:'#d8f4ff',acc:'#346e9d',base:'jaw',reward:'심연 수압핵',
   desc:'압력 고리와 잠복 파동으로 플레이어의 위치를 예측하는 청흑색 심연 군체입니다.',
   ranks:{worker:'암수집개미',soldier:'압각 병정',commander:'해구 감응개체',elite:'침강 도살자',midboss:'수압 집행자',queen:'심연 모후 네레아'}},
  mana_bloom_canopy:{f:'mana203',name:'마나수림 군체',sub:'비전 수림 · 수정꽃 숲',color:'#8ce0c9',dark:'#21463d',light:'#f4d8ff',acc:'#ae8ce9',base:'weave',reward:'마나꽃 결정',
   desc:'수정꽃 봉오리와 연쇄 마나장으로 이동 경로를 예측하고 적을 속박하는 비전 군체입니다.',
   ranks:{worker:'수액 채집개미',soldier:'결정 수호병',commander:'비전 원예사',elite:'꽃바늘 창병',midboss:'수림 의장',queen:'만개 모후 플로라'}}
 };
 const keys=Object.keys(COLONIES),byFamily=Object.fromEntries(keys.map(k=>[COLONIES[k].f,k]));
 const selected=(s)=>keys.includes(s?.nextTarget)?s.nextTarget:'none';
 const normalize=(v)=>keys.includes(v)?v:'none';
 const family=(v)=>COLONIES[normalize(v)]?.f||null;
 const nameOf=(v)=>COLONIES[normalize(v)]?.name||'기본 군체';
 const targetOf=(scene)=>normalize(scene?.target);
 const familyForScene=(scene)=>family(scene?.target);
 const boardOptions=[{id:'none',name:'표적 군체 · 기본 전선',desc:'원래 5개 군체와 전선 구성으로 진행합니다.',color:'#b3b5b9',reward:'표적 해제'},
  ...keys.map(k=>({id:k,name:'표적 군체 · '+COLONIES[k].name,desc:COLONIES[k].sub+' / '+COLONIES[k].desc,color:COLONIES[k].color,reward:'7층 · 전용 보상' }))];
 const stats={boardChoices:0,spawned:0,individualAttacks:0,bossPhases:0,hazards:0,cadavers:0,restores:0,roomEntrances:0,signatureAttacks:0};
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+n)?+n:a));
 const sameWorld=(e,w)=>!e.dead&&!e.spawnT&&G.sc?.world===w;
 const canAttack=(w)=>w.tele.length<10&&w.projs.length<96;
 const ranks=['worker','soldier','commander','elite','midboss','queen'];
 // New taxonomy. Physical castes are game roles; all names are fantasy species.
 for(const [key,c] of Object.entries(COLONIES)){
  const f=c.f,original=ANT_COLONIES[c.base];
  ANT_COLONIES[f]={genus:'가상 종족',name:c.name,sub:c.sub,color:c.color,desc:c.desc,note:'가상의 군체. 현실 생물학의 종이나 속으로 분류하지 않습니다.',biome:'royal'};
  const colorPal=pal(c.color,c.dark,c.light,{acc:c.acc,glint:'#fff7df',eye:'#11191d'});
  for(const [index,rank] of ranks.entries()){
   const source=rank==='worker'?'worker':rank==='soldier'?'soldier':rank==='commander'?'commander':rank==='elite'?'soldier':'queen';
   const base=ENEMY[c.base+'_'+source],sp=SPEC[c.base+'_'+source],id=f+'_'+rank;
   if(!base||!sp)throw new Error('AZ target colony baseline missing: '+c.base+'_'+source);
   const specFlags=rank==='worker'?[]:rank==='soldier'?['armor','bigjaw']:rank==='commander'?['armor','crest']:rank==='elite'?['armor','spikes']:['armor','crest','royal','crown'];
   SPEC[id]={...sp,L:Math.max(20,Math.round((sp.L||24)*([.95,1.1,1.23,1.43,1.83,2.13][index]))),
    pal:colorPal,head:(sp.head||1)*([1,1.35,1.15,1.13,1.25,1.07][index]),abd:(sp.abd||1)*([1,1.05,1.1,1.25,1.33,1.56][index]),
    mand:(sp.mand||1)*([.95,1.45,1.3,1.62,1.8,1.7][index]),out:'#14181a',f:[...new Set([...sp.f,...specFlags]) ]};
   const hp=[30,91,250,390,1050,2050][index],dmg=[5.5,12.5,16,20,23,27][index];
   const r=(f==='thorn20'?[14.4,16.2,18.9,20.7,24.3,28.8]:[5.7,8.1,11,12,17,23])[index];
   ENEMY[id]={...base,name:c.ranks[rank],family:f,caste:rank,targetColony:key,skill:f,
    hp,spd:[55,46,38,73,33,29][index],dmg,xp:[7,16,55,86,205,390][index],r,
    res:rank==='worker'?[0,1]:rank==='soldier'?[1,3]:rank==='commander'?[3,5]:rank==='elite'?[5,9]:rank==='midboss'?[11,17]:[17,23],
    eliteGate:['elite','midboss','queen'].includes(rank),rankMidboss:rank==='midboss',superElite:rank==='elite',
    rar:c.name+' · '+rank,spr:id};
  }
  // Two tactical grades used internally by v19 director and v18 hierarchy patrols.
  for(const [rank,baseRank,k] of [['centurion','soldier',1.28],['captain','commander',1.18]]){
   const id=f+'_'+rank,b=ENEMY[f+'_'+baseRank];
   ENEMY[id]={...b,name:c.ranks[baseRank]+' · '+(rank==='captain'?'백인장':'십인장'),hp:Math.round(b.hp*k),dmg:b.dmg*k,
    xp:Math.round(b.xp*k),caste:rank,hierarchyRank:rank,eliteGate:false,spr:b.spr};
   SPEC[id]={...SPEC[f+'_'+baseRank]};
  }
  // v19 director PLAN is a mutable shared object, not a duplicate director.
  window.__AZ_DIRECTOR190?.PLAN && (window.__AZ_DIRECTOR190.PLAN[f]=
   {name:({thorn_savanna:'장창 몰이',tideglass_littoral:'염해 파식',fungal_ossuary:'포자 장의',ashen_hellforge:'용광 화선',abyssal_gravecurrent:'수압 포위',mana_bloom_canopy:'수정꽃 연계'})[key],
    front:key==='thorn_savanna'||key==='ashen_hellforge'?2:1,
    flanks:key==='tideglass_littoral'||key==='abyssal_gravecurrent'?2:1,color:c.color});
 }
 const active=sc=>!!(sc&&familyForScene(sc)&&!sc.training&&sc.world&&sc.node);
 function unit(sc,r){const f=familyForScene(sc),d=clamp(r,0,.999999),L=sc.layer||0;
  if(L<=0)return `${f}_${d>.84?'soldier':'worker'}`;
  if(L<3)return `${f}_${d>.68?'soldier':'worker'}`;
  return `${f}_${d>.955?'commander':d>.54?'soldier':'worker'}`;
 }
 const oldRooms={unit:AZColonyRooms.unit,opening:AZColonyRooms.opening,tactical:AZColonyRooms.tactical,
  gate:AZColonyRooms.gate,midboss:AZColonyRooms.midboss,normalize:AZColonyRooms.normalize,announce:AZColonyRooms.announce};
 AZColonyRooms.unit=function(sc,r){return active(sc)?unit(sc,r):oldRooms.unit.apply(this,arguments)};
 AZColonyRooms.opening=function(sc,r){return active(sc)?unit(sc,r):oldRooms.opening.apply(this,arguments)};
 AZColonyRooms.tactical=function(sc,type,r){return active(sc)?unit(sc,r):oldRooms.tactical.apply(this,arguments)};
 AZColonyRooms.gate=function(sc,n,prior){return active(sc)?familyForScene(sc)+'_elite':oldRooms.gate.apply(this,arguments)};
 AZColonyRooms.midboss=function(sc,n,prior){return active(sc)?familyForScene(sc)+'_midboss':oldRooms.midboss.apply(this,arguments)};
 AZColonyRooms.normalize=function(sc,type){if(!active(sc)||!['combat','elite','midboss'].includes(sc.node.type))return oldRooms.normalize.apply(this,arguments);
  const f=familyForScene(sc),D=ENEMY[type];if(!D||D.family===f||D.ecology||D.rankGuardian||D.rankMidboss)return type;
  if(D.family||['worker','soldier','centurion','captain','spitter','bomber','beetle','brooder'].includes(type)){
   const role=['commander','captain','general'].includes(D.caste)?'commander':D.caste==='soldier'?'soldier':D.caste==='centurion'?'centurion':'worker';
   return `${f}_${role}`;
  }return type};
 AZColonyRooms.announce=function(sc){if(!active(sc))return oldRooms.announce.apply(this,arguments);
  stats.roomEntrances++;const c=COLONIES[targetOf(sc)];
  HUD.say(c.name+' · 추적 원정',c.color,`가상 군체 · ${c.sub} · 전투 방식과 상대 계급이 달라집니다`);
 };
 // Single target selection applies to every room, including the checkpoint path.
 const enter0=RunScene.prototype.enter;
 RunScene.prototype.enter=function(){this.target=this.o?.resume?normalize(this.o.resume.target):normalize(this.o?.target||Save.data?.nextTarget);return enter0.apply(this,arguments)};
 const resume0=RunScene.prototype.enterResume;
 RunScene.prototype.enterResume=function(r){this.target=normalize(r?.target);this.azTargetBounty=!!r?.targetBounty;const result=resume0.apply(this,arguments);return result};
 const node0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const result=node0.apply(this,arguments);if(active(this)){this.azTargetHazardT=8.5;this.azTargetHazardSerial=0;this.azOssuaryReclaims=0;HUD.say('특수 군체 표적',COLONIES[this.target].color,COLONIES[this.target].desc)}return result};
 const spawn0=RunScene.prototype.spawnEnemy;
 RunScene.prototype.spawnEnemy=function(type,x,y){if(active(this)&&type==='queen'&&this.node.type==='boss')type=familyForScene(this)+'_queen';
  const e=spawn0.call(this,type,x,y);if(e?.D?.targetColony){stats.spawned++;if(e.D.caste==='queen'){e.azPhase=1;e.phase=1;e.spawnT=0}}return e};
 // Dedicated native AI: every attack warned, bounded by global bullet/telegraph budgets.
 const dx=(p,e)=>Math.atan2(p.y-e.y,p.x-e.x);
 function move(e,dt,p,style){const d=dist(e,p);
  if(style==='rear'){
   if(d<108)e.steer(dt,e.x-(p.x-e.x),e.y-(p.y-e.y),e.spd*.87);
   else if(d>175)e.steer(dt,p.x,p.y,e.spd);
   else e.face+=angDiff(e.face,dx(p,e))*Math.min(1,dt*7);
  }else e.melee(dt,p,e.r+p.r+3,e.spd);
 }
 function fire(e,p,w,count,color,venom=0,tangle=0,arc=.2,speed=116){if(!sameWorld(e,w)||!canAttack(w))return;
  const a=dx(p,e);for(let i=0;i<count&&w.projs.length<95;i++)w.projs.push(new Projectile(e.x,e.y,a+(i-(count-1)/2)*arc,speed,
   {team:'e',dmg:e.dmg*.50,col:color,life:2.85,r:2.6,venom,tangle}));Sfx.play('spit');stats.individualAttacks++;
 }
 function circle(e,p,w,rad,delay,color,effect){if(!canAttack(w))return false;
  const locked={x:p.x,y:p.y},source={x:e.x,y:e.y};
  e.state='colony_wind';e.st=delay;e.lunge=.4;Sfx.play('warn');
  w.tele.push({kind:'circle',owner:e,x:locked.x,y:locked.y,r:rad,t:0,dur:delay,col:color,
   fn:()=>{if(!sameWorld(e,w))return;FX.ring(locked.x,locked.y,rad+6,color,.35,2);if(Math.hypot(p.x-locked.x,p.y-locked.y)<rad+p.r&&p.dashT<=0)effect(p,source);stats.individualAttacks++;}});return true;
 }
 function spear(e,p,w,range,delay,color,scale=1.2){if(!canAttack(w)||!w.los(e.x,e.y,p.x,p.y))return false;
  const a=dx(p,e),origin={x:e.x,y:e.y};e.cx=a;e.state='colony_wind';e.st=delay;e.lunge=.3;
  if(e.D?.targetColony==='thorn_savanna')e.__azThornPattern=({soldier:'spear',commander:'command',elite:'dash',midboss:'crush',queen:'royal'})[e.D.caste]||'spear';
  Sfx.play('warn');
  w.tele.push({kind:'line',owner:e,x:origin.x,y:origin.y,a,len:range,w:15,t:0,dur:delay,col:color,
   fn:()=>{if(!sameWorld(e,w)||(e.D?.targetColony==='thorn_savanna'&&e.stun>0))return;
    if(e.D?.targetColony==='thorn_savanna')e.__azAttackRelease={kind:e.__azThornPattern,t:.18};
    FX.dir(origin.x,origin.y,a,15,[color,'#fff9d8'],105,.3,.2);
    const xx=p.x-origin.x,yy=p.y-origin.y,along=xx*Math.cos(a)+yy*Math.sin(a),cross=Math.abs(-xx*Math.sin(a)+yy*Math.cos(a));
    if(along>0&&along<range&&cross<p.r+9&&p.dashT<=0&&w.los(origin.x,origin.y,p.x,p.y))p.hurt(e.dmg*scale,origin.x,origin.y);
    Sfx.play('slam');stats.individualAttacks++;
   }});return true;
 }
 // v20.2: recovery timers are authored per rank/phase. The base colony helper
 // randomly overwrote them after a wind-up, erasing boss phase-3 acceleration.
 function targetWindUpdate(e,dt){if(e.state!=='colony_wind')return false;
  e.st-=dt;e.lunge=.6+Math.sin(e.st*28)*.15;
  if(e.st<=0){e.state='chase';e.cd=Math.max(0,Number(e.azTargetRecovery)||2.8);e.azTargetRecovery=0}return true;
 }
 // Signature attacks are additional phase-specific encounter mechanics, NOT
 // instant-hit callbacks. Every harmful area is presented by its own persistent
 // world-space warning and checked at resolution against the *locked* geometry.
 function signature(e,p,w,k,phase,c){
  if(w.tele.length>6||w.projs.length>75)return false;
  const a=dx(p,e),ox=e.x,oy=e.y,lx=p.x,ly=p.y;
  const dur=phase===3?.92:1.05,blocked=()=>!sameWorld(e,w)||(e.D?.caste==='queen'&&(e.azPhase||1)!==phase)||(k==='thorn_savanna'&&e.stun>0),col=c.color;
  const arm=()=>{e.state='colony_wind';e.st=dur;e.lunge=.55;if(k==='thorn_savanna')e.__azThornPattern=e.D.caste==='queen'?'royal':'crush';Sfx.play('warn');stats.signatureAttacks++};
  if(k==='thorn_savanna'){
   arm();const count=phase===3?3:2;
   for(let j=0;j<count;j++){
    const ang=a+(j-(count-1)/2)*.27;
    w.tele.push({kind:'line',owner:e,x:ox,y:oy,a:ang,len:215,w:13,t:0,dur,col,
     fn:()=>{if(blocked())return;if(j===0)e.__azAttackRelease={kind:e.__azThornPattern,t:.22};FX.dir(ox,oy,ang,10,[col,'#fff4ce'],110,.3,.2);
      const vx=p.x-ox,vy=p.y-oy,along=vx*Math.cos(ang)+vy*Math.sin(ang),cross=Math.abs(vx*Math.sin(ang)-vy*Math.cos(ang));
      if(along>0&&along<215&&cross<10+p.r&&p.dashT<=0&&w.los(ox,oy,p.x,p.y))p.hurt(e.dmg*.78,ox,oy);
     }});
   }
  }else if(k==='tideglass_littoral'){
   arm();const radius=phase===3?49:39;
   w.tele.push({kind:'circle',owner:e,x:lx,y:ly,r:radius,t:0,dur,col,
    fn:()=>{if(blocked())return;FX.ring(lx,ly,radius+5,col,.42,2);
     if(Math.hypot(p.x-lx,p.y-ly)<radius+p.r&&p.dashT<=0){if(p.hurt(e.dmg*.62,lx,ly))p.tangleT=Math.max(p.tangleT||0,.85)}
     const n=phase===3?10:7;for(let j=0;j<n&&w.projs.length<96;j++)w.projs.push(new Projectile(lx,ly,(j+.5)*TAU/n,118,
      {team:'e',dmg:e.dmg*.24,col,life:1.6,r:2.7,tangle:.45}));
    }});
  }else if(window.__AZ_TARGET203?.supports(k)){
   return window.__AZ_TARGET203.signature({e,p,w,k,phase,c,arm,dur,blocked,clamp});
  }else{
   arm();const count=phase===3?3:2;
   for(let j=0;j<count;j++){
    const x=clamp(lx+(j-(count-1)/2)*49,64,576),y=clamp(ly+(j%2?16:-14),66,290);
    w.tele.push({kind:'circle',owner:e,x,y,r:25,t:0,dur,col,
     fn:()=>{if(blocked())return;FX.ring(x,y,28,col,.4,2);
      if(Math.hypot(p.x-x,p.y-y)<25+p.r&&p.dashT<=0&&p.hurt(e.dmg*.49,x,y))p.venomT=Math.max(p.venomT||0,1.6);
     }});
   }
  }
  return true;
 }
 function attack(e,dt,p,w,k,rank){if(targetWindUpdate(e,dt))return;
  // The worker's signature is a close mandible bite. The old locked circle
  // could damage the player from far outside its visible jaw reach.
  if(k==='thorn_savanna'&&rank==='worker'){e.melee(dt,p,e.r+p.r+3,e.spd);return}
  const c=COLONIES[k],d=dist(e,p);e.cd=Math.max(-2,(e.cd||0)-dt);e.cd2=Math.max(-2,(e.cd2||0)-dt);
  const boss=rank==='queen'||rank==='midboss',elite=rank==='elite',leader=rank==='commander';
  if(boss){const desired=e.hp<e.maxhp*.33?3:e.hp<e.maxhp*.66?2:1;
   // Never regress a phase after a HP gate. Using `!==` here kept resetting phase 2 to 1 at the ceil(66%) threshold, making the boss immortal.
   if(rank==='queen'&&desired>(e.azPhase||1)){w.tele=w.tele.filter(t=>t.owner!==e);e.azPhase=desired;e.phase=desired}
  }
  if(e.cd<=0&&d<(boss?265:rank==='worker'?158:210)&&canAttack(w)){
   let used=false;const phase=e.azPhase||1;
   if(boss&&phase>=2&&e.azTargetPatternPhase!==phase){e.azTargetPatternPhase=phase;e.azTargetPatternStep=0}
   // First attack in each evolved boss phase is the colony signature; subsequent
   // attacks alternate. Count only attacks actually emitted (budget may defer).
   const special=boss&&phase>=2&&(e.azTargetForceSignature||(e.azTargetPatternStep||0)%2===0);
   if(special)used=signature(e,p,w,k,phase,c);
   else if(k==='thorn_savanna'){
    used=rank==='worker'?circle(e,p,w,20,.78,c.color,(t,s)=>{t.tangleT=Math.max(t.tangleT||0,.4);t.hurt(e.dmg*.45,s.x,s.y)}):
     spear(e,p,w,boss?235:rank==='soldier'?159:elite?188:147,boss?.67:.83,c.color,boss?1.42:1.16);
    if(boss&&e.cd2<=0&&w.enemies.length<29){const count=phase===3?3:2;for(let i=0;i<count;i++){
     const t=G.sc.spawnEnemy(c.f+'_soldier',e.x+(i-1)*18,e.y+14);if(t)t.spawnT=.85;}e.cd2=10.5;}
   }else if(k==='tideglass_littoral'){
    if(rank==='soldier'||rank==='midboss')used=circle(e,p,w,boss?40:28,boss?.84:.72,c.color,(t,s)=>{
     if(t.hurt(e.dmg*.68,s.x,s.y)){t.tangleT=Math.max(t.tangleT||0,.75);const a=Math.atan2(t.y-s.y,t.x-s.x);t.x+=Math.cos(a)*15;t.y+=Math.sin(a)*12;w.constrain(t)}});
    else {
     // Distinct attack from the push wave: a visibly warned, refracted saline volley.
     used=circle(e,p,w,16,.7,c.color,()=>{});
     if(used)w.tele[w.tele.length-1].fn=()=>{
      if(!sameWorld(e,w)||(rank==='queen'&&(e.azPhase||1)!==phase))return;fire(e,p,w,rank==='queen'?Math.min(7,3+phase*2):elite?3:2,c.color,0,rank==='worker'?.28:.55,.18,132);
     };
    }
   }else if(window.__AZ_TARGET203?.supports(k)){
    used=window.__AZ_TARGET203.attack({e,p,w,k,rank,phase,c,boss,elite,leader,circle,spear,fire,clamp});
   }else{
    if(rank==='soldier'||leader||boss)used=circle(e,p,w,boss?39:28,.86,c.color,(t,s)=>{
     if(t.hurt(e.dmg*.64,s.x,s.y))t.venomT=Math.max(t.venomT||0,1.8)});
    else used=circle(e,p,w,20,.69,c.color,(t,s)=>{if(t.hurt(e.dmg*.48,s.x,s.y))t.venomT=Math.max(t.venomT||0,1.2)});
    if(boss&&e.cd2<=0&&w.enemies.length<28){const count=Math.min(phase+1,4);
     for(let i=0;i<count;i++){const t=G.sc.spawnEnemy(c.f+'_worker',e.x+(i-(count-1)/2)*17,e.y+23);if(t)t.spawnT=.8;}
     e.cd2=11;}
   }
   if(used){if(boss&&phase>=2){e.azTargetPatternStep=(e.azTargetPatternStep||0)+1;if(special)e.azTargetForceSignature=false}
    e.cd=rank==='worker'?5.8:rank==='soldier'?4.3:leader?4.6:elite?3.3:rank==='midboss'?3.1:phase===3?2.8:3.6;
    e.azTargetRecovery=e.cd;
    if(boss&&!special&&w.projs.length<70&&w.tele.length){const warning=w.tele[w.tele.length-1],previous=warning.fn;warning.fn=()=>{if(rank==='queen'&&(e.azPhase||1)!==phase)return;previous?.();if(sameWorld(e,w))fire(e,p,w,phase===3?5:3,c.color,k==='fungal_ossuary'?1.2:0,k==='tideglass_littoral'?.4:0,.25,100)}}
   }
  }
  if(e.state==='colony_wind'){e.face+=angDiff(e.face,dx(p,e))*Math.min(1,dt*5);return;}
  move(e,dt,p,rank==='worker'&&k!=='thorn_savanna'?'rear':'front');
 }
 for(const [k,c] of Object.entries(COLONIES)){
  for(const rank of ranks){const typ=c.f+'_'+rank;Enemy.prototype['ai_'+typ]=function(dt,p,w){attack(this,dt,p,w,k,rank)}};
  Enemy.prototype['ai_'+c.f+'_centurion']=Enemy.prototype['ai_'+c.f+'_soldier'];
  Enemy.prototype['ai_'+c.f+'_captain']=Enemy.prototype['ai_'+c.f+'_commander'];
 }
 // Each new target is a *distinct board bounty*, not only a visual reskin.
 // Credit is staged in the run ledger before the existing transactional win
 // settlement; never directly mutate permanent Save.data wallet here.
 const bounty=Object.freeze({
  thorn_savanna:{resin:45,shards:3,name:'가시 전장의 표적'},
  tideglass_littoral:{resin:55,shards:4,name:'염유리 해역의 표적'},
  fungal_ossuary:{resin:65,shards:5,name:'백골포자 유산'},
  ashen_hellforge:{resin:82,shards:6,name:'용광 갑각'},
  abyssal_gravecurrent:{resin:95,shards:7,name:'심연 수압핵'},
  mana_bloom_canopy:{resin:78,shards:6,name:'마나꽃 결정'}
 });
 const clear0=RunScene.prototype.clearRoom;
 RunScene.prototype.clearRoom=function(){
  const b=bounty[this.target];
  if(b&&this.node?.type==='boss'&&!this.cleared&&!this.azTargetBounty&&this.bossRef?.dead){
   this.azTargetBounty=true;
   this.resinRun=(this.resinRun||0)+b.resin;
   this.shardsRun=(this.shardsRun||0)+b.shards;
   HUD.say('특수 표적 토벌 · '+b.name,COLONIES[this.target].color,`수액 +${b.resin} · 갑각 조각 +${b.shards} (승리 정산 시 확정)`);
   Sfx.play('coin');
  }
  return clear0.apply(this,arguments)
 };
 // Final rulers inherit the canonical Queen's anti-stunlock behavior without
 // replacing the canonical Queen object or interfering with damage gates.
 const enemyUpdate0=Enemy.prototype.update;
 Enemy.prototype.update=function(dt,w,p){
  if(this.D?.targetColony&&this.D.caste==='queen')this.stun=0;
  return enemyUpdate0.apply(this,arguments)
 };
 // Boss transition damage gates guarantee the three phases cannot be skipped by a burst hit.
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,kb,o){if(this.D?.targetColony&&this.D.caste==='queen'&&!this.dead&&this.spawnT<=0){
   if((this.invul||0)>0)return;let phase=this.azPhase||1,gate=phase===1?Math.ceil(this.maxhp*.66):phase===2?Math.ceil(this.maxhp*.33):0;
   if(gate){d=Math.min(d,Math.max(0,this.hp-gate));if(d<=0){const w=G.sc?.world;if(w?.tele)w.tele=w.tele.filter(t=>t.owner!==this);this.azPhase=phase+1;this.phase=this.azPhase;
     this.invul=1.2;this.cd=0;this.azTargetForceSignature=true;stats.bossPhases++;HUD.say('표적 군체 · 단계 '+this.azPhase,COLONIES[this.D.targetColony].color,'군체 전술이 변화합니다');Sfx.play('roar');return;}}
   const old=this.hp;const ret=hurt0.call(this,d,a,kb,o);
   if(!this.dead&&this.hp<=gate&&phase<3){const w=G.sc?.world;if(w?.tele)w.tele=w.tele.filter(t=>t.owner!==this);this.azPhase=phase+1;this.phase=this.azPhase;this.cd=0;this.invul=1.2;this.azTargetForceSignature=true;
    stats.bossPhases++;HUD.say('표적 군체 · 단계 '+this.azPhase,COLONIES[this.D.targetColony].color,'군체 전술이 변화합니다');Sfx.play('roar');}
   return ret;
  }return hurt0.apply(this,arguments);
 };
 // Environmental signature: one readable hazard every 14–18 seconds per active
 // combat chamber, never an obscuring full-screen effect or unavoidable hit.
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(rdt){const result=update0.apply(this,arguments);
  if(!active(this)||this.done||this.cleared||!['combat','elite','midboss','boss'].includes(this.node.type)||UI.active||FX.hitstop>0)return result;
  this.azTargetHazardT=(Number.isFinite(this.azTargetHazardT)?this.azTargetHazardT:8)-Math.min(.05,rdt*(this.timeScale||1));
  if(this.azTargetHazardT>0||this.world.tele.length>=9||!this.player||this.player.hp<=0)return result;
  const c=COLONIES[this.target],serial=(this.azTargetHazardSerial=(this.azTargetHazardSerial||0)+1),
   rng=mulberry32(((this.node.seed||0)^Math.imul(serial,0x51adfabc))|0),w=this.world,p=this.player;
  const x=clamp(p.x+(rng()-.5)*90,75,565),y=clamp(p.y+(rng()-.5)*70,84,292),rad=this.target==='thorn_savanna'?24:32;
  this.azTargetHazardT=14+rng()*4;
  if(window.__AZ_TARGET203?.supports(this.target)){
   window.__AZ_TARGET203.roomHazard({sc:this,p,w,c,x,y,rng,clamp});
   return result;
  }
  w.tele.push({kind:'circle',owner:null,x,y,r:rad,t:0,dur:1.2,col:c.color,
   fn:()=>{if(this.world!==w||this.done||this.cleared)return;stats.hazards++;FX.ring(x,y,rad+5,c.color,.35,2);
    if(Math.hypot(p.x-x,p.y-y)<rad+p.r&&p.dashT<=0){
     if(this.target==='thorn_savanna')p.hurt(5+this.layer*.6,x,y);
     else if(this.target==='tideglass_littoral')p.tangleT=Math.max(p.tangleT||0,.9);
     else {p.venomT=Math.max(p.venomT||0,1.45);p.hurt(3+this.layer*.55,x,y)}
    }Sfx.play('acid');}});
  return result;
 };
 // On normal save, target is part of the public run schema. This extra live
 // state extends v2 without changing the base schema or checkpoint parser.
 const capture0=RunState.capture;
 RunState.capture=function(s){const q=capture0.call(this,s);
  if(active(s))q.globals.azTarget201={version:1,target:s.target,bounty:!!s.azTargetBounty,hazard:clamp(s.azTargetHazardT,0,60),serial:clamp(s.azTargetHazardSerial,0,99999),reclaims:clamp(s.azOssuaryReclaims,0,2)};
  return q};
 const restore0=RunState.restore;
 RunState.restore=function(s,q){const okay=restore0.call(this,s,q);
  if(okay&&active(s)){const saved=q?.globals?.azTarget201;
   if(saved?.version===1&&normalize(saved.target)===s.target){s.azTargetHazardT=Math.max(2,clamp(saved.hazard,0,60));s.azTargetHazardSerial=clamp(saved.serial,0,99999);s.azOssuaryReclaims=clamp(saved.reclaims,0,2);s.azTargetBounty=!!saved.bounty}
   else{s.azTargetHazardT=6;s.azTargetHazardSerial=0;s.azOssuaryReclaims=0;}
   stats.restores++;
  }return okay};
 // Ossuary corpse reclamation is a real, capped on-death mechanic, not
 // unbounded enemy summoning. One delayed sprout is visible and dodgeable.
 const kill0=RunScene.prototype.onKill;
 RunScene.prototype.onKill=function(e){const out=kill0?.apply(this,arguments);
  if(this.target==='fungal_ossuary'&&!this.__az308&&e?.D?.targetColony===this.target&&this.node?.type==='combat'&&
     !this.cleared&&this.world.enemies.length<this.cap-3&&
     (this.azOssuaryReclaims||0)<2&&(this.roomKills||0)>0&&(this.roomKills||0)%17===0){
   this.azOssuaryReclaims=(this.azOssuaryReclaims||0)+1;
   const w=this.world,x=e.x,y=e.y,f=COLONIES[this.target].f;
   w.tele.push({kind:'circle',owner:null,x,y,r:18,t:0,dur:1.1,col:COLONIES[this.target].color,
    fn:()=>{if(this.world!==w||this.done||this.cleared||w.enemies.length>=this.cap)return;
     const sprout=this.spawnEnemy(f+'_worker',x,y);if(sprout){sprout.spawnT=1.0;stats.cadavers++;FX.ring(x,y,26,COLONIES[this.target].color,.3,1);}}});
  }return out;};
 const api={version:VERSION,COLONIES,keys,ranks,boardOptions,selected,normalize,family, familyForScene,targetOf,nameOf,stats,
  verifyRegistry:()=>({names:keys,roster:keys.map(k=>({id:k,units:ranks.map(rank=>({id:COLONIES[k].f+'_'+rank,registered:!!ENEMY[COLONIES[k].f+'_'+rank],ai:typeof Enemy.prototype['ai_'+COLONIES[k].f+'_'+rank]}))}))})};
 window.__AZ_TARGET200=api;
})();
