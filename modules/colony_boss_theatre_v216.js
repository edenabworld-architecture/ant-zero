'use strict';
/* ANT//ZERO v21.6 — TARGET-COLONY QUEEN ENCOUNTER THEATRE
 * Adds one coherent, bounded boss-encounter axis to the v21.5 game.
 * 22 target-specific 3-act scripts; 6 mechanically different counterplay
 * patterns; destructible phase-one escort guard; checkpoint continuity.
 * Zero art replacements. Does not override original queen AI, EX1 moves,
 * healing, reward rolls, balance damage, diplomacy or spawn director.
 */
(function(){
 const OPS=window.__AZ_OPERATIONS215,T=window.__AZ_TARGET200;
 if(!OPS||!T)throw Error('boss theatre v216 requires operations v215 + target registry');
 const Scripts={
  thorn_savanna:['방패가 세운 창의 경계','부러진 창끝의 역습','가시왕관의 최후 돌격'],
  tideglass_littoral:['간조의 결정 방진','가라앉는 소금의 파식선','만조의 유리 폭풍'],
  fungal_ossuary:['백골 수호자들의 맹세','죽은 균사가 일어선다','포자 모후의 마지막 개화'],
  ashen_hellforge:['재의 봉인을 열다','용광의 심장이 갈라진다','회왕의 최후 용해'],
  abyssal_gravecurrent:['심층 감시의 유인광','압력이 거꾸로 흐른다','네레아의 바닥 없는 심연'],
  mana_bloom_canopy:['마나꽃 의장대','결정꽃이 스스로 피어난다','플로라의 마지막 만개'],
  gehenna:['검은 사슬로 맺은 서약','연옥의 봉인이 끊어진다','게헨나 집행의 마지막 명령'],
  mycel:['균핵을 둘러싼 숙주','포자의 결속이 흔들린다','균사 모체의 최후 포식'],
  tide:['조개 갑각 친위대','수맥의 역류','만조왕의 최후 해일'],
  geode:['정동의 유리 방벽','공명 결절 붕괴','석영 군주의 최후 분열'],
  abyss:['유인등 호위병','빛이 빨려드는 시간','아귀가 깨어나는 어둠'],
  echo:['진동을 듣는 파수꾼','동굴 공명이 무너진다','침묵의 여왕이 내는 소리'],
  dune:['뜨거운 바람의 선봉대','신기루가 부서진다','사막 대공의 마지막 질주'],
  rune:['최초 봉인의 서기들','룬 결속의 붕괴','고문자의 마지막 금언'],
  raider:['약탈왕의 전리품 호위','마지막 깃발이 무너진다','전리품 왕좌의 발악'],
  venom:['산액 방위진','녹아내리는 독갑','산액 여왕의 최후 분사'],
  blast:['점화의 호위대','도화선의 폭주','폭쇄 군주의 최후 폭염'],
  rime:['백색 방패 진형','갈라지는 얼음 왕관','서리 군주의 마지막 동결'],
  storm:['하늘을 지키는 선발대','난류 속 피뢰침','뇌운 군주의 마지막 낙뢰'],
  ruin:['붕괴를 막는 돌갑대','성채 기둥이 부서진다','유적 군주의 마지막 포위'],
  bloom:['개화를 지키는 꽃병정','꽃가루가 몰아친다','꽃의 모체왕좌가 피어난다'],
  tar:['점착 장벽 수비대','끊어진 수지 사슬','점액 군주의 마지막 구속']
 };
 const motifs={
  spear:{label:'창진 사선',counter:'창 끝을 피해 옆으로 돌파하세요',period:12.3,delay:1.06},
  control:{label:'지형 동시 봉쇄',counter:'서로 겹치지 않은 공간으로 이동하세요',period:13.2,delay:1.14},
  attrition:{label:'부식 확산',counter:'착탄 지점 밖으로 이동하세요',period:14.1,delay:1.15},
  siege:{label:'공성 파열',counter:'충격선과 낙하 지점을 나누어 피하세요',period:12.7,delay:1.08},
  ambush:{label:'잠복 공습',counter:'고정된 예고 지점에서 벗어나세요',period:13.7,delay:1.22},
  rush:{label:'군체 횡단 돌격',counter:'돌진선 위에 오래 머물지 마세요',period:12.5,delay:1.12}
 };
 const stats={rooms:0,encounters:0,escortSpawns:0,guardBroken:0,phaseChanges:0,casts:0,cancelled:0,overloadDeferrals:0,restores:0,legacyRestores:0,impacts:0};
 const c=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+x)?+x:a));
 const allowed=s=>!!(s&&s.world&&s.player&&!s.training&&!s.done&&!s.cleared&&s.node?.type==='boss'&&s.roomFactionCurve===1&&OPS.profiles[s.target]);
 const row=s=>OPS.profiles[s?.target];
 const boss=s=>{const q=s?.bossRef;return q&&!q.dead&&q.D?.caste==='queen'?q:null};
 const initial=s=>({version:1,target:s.target,seed:Number(s.node?.seed)||0,phase:1,seenPhase:0,escortCount:0,escortsReady:false,guardBroken:false,cooldown:3.6,casts:0,impacts:0,serial:0,observed:false,halt:0});
 function ensure(s){if(!s.__azBoss216||s.__azBoss216.target!==s.target||s.__azBoss216.seed!==(Number(s.node?.seed)||0))s.__azBoss216=initial(s);return s.__azBoss216}
 function liveEscorts(s){return s.world.enemies.filter(e=>!e.dead&&e.azBoss216Escort===1&&e.azBoss216Target===s.target)}
 function setup(s,q){const z=ensure(s);if(z.escortsReady)return;
  z.escortsReady=true;z.observed=true;z.seenPhase=1;stats.encounters++;
  const p=row(s),unit=T.COLONIES[s.target].f+'_soldier';
  // The boss room owns a small finite escort group. No recursive summons.
  if(ENEMY[unit]&&s.world.enemies.length<22){
   for(const dir of [-1,1]){
    const px=c(q.x+dir*55,62,578),py=c(q.y+44,72,288);
    if(typeof s.world.inside==='function'&&!s.world.inside(px,py,10))continue;
    const e=s.spawnEnemy(unit,px,py);if(!e)continue;
    e.azBoss216Escort=1;e.azBoss216Target=s.target;e.spawnT=Math.max(.72,e.spawnT||0);
    z.escortCount++;stats.escortSpawns++;
    if(s.world.tele.length<9)s.world.tele.push({kind:'circle',x:px,y:py,r:13,t:0,dur:.72,col:p.color});
   }
  }
  if(z.escortCount===0)z.guardBroken=true;
  HUD.say(`${T.COLONIES[s.target].ranks.queen} · ${Scripts[s.target][0]}`,p.color,
   z.escortCount?'호위 병정을 먼저 처치하면 여왕 갑각 보호가 사라집니다':p.counter);
 }
 function guardTick(s,z,q){if(z.guardBroken||!z.escortCount)return;
  if(liveEscorts(s).length===0){z.guardBroken=true;z.halt=Math.max(z.halt,2.5);z.cooldown=Math.max(z.cooldown,2.8);
   stats.guardBroken++;FX.ring(q.x,q.y,52,row(s).color,.46,2);
   HUD.say('군체 호위 붕괴',row(s).color,'모후의 갑각 보호가 해제됐습니다');Sfx.play('break');}
 }
 function phaseTick(s,z,q){const ph=c(Math.floor(q.azPhase||q.phase||1),1,3);
  if(ph<=z.phase)return;
  z.phase=ph;z.seenPhase=ph;z.halt=2.2;z.cooldown=Math.max(z.cooldown,2.7);
  const p=row(s);stats.phaseChanges++;
  FX.ring(q.x,q.y,64+ph*13,p.color,.65,2);
  HUD.say(`${p.name} · ${ph}막`,p.color,`${Scripts[s.target][ph-1]} · ${p.counter}`);
  Sfx.play('roar');
 }
 function canCast(s,q,z){const w=s.world;return !s.done&&!s.cleared&&s.player?.hp>0&&q&&!q.dead&&q.spawnT<=0&&
   !(typeof UI!=='undefined'&&UI.active)&&!(typeof FX!=='undefined'&&FX.hitstop>0)&&
   w.tele.length<5&&(w.projs?.length||0)<62&&(w.enemies?.length||0)<25&&
   !(q.breakT>0)&&!(q.invul>0);
 }
 function warn(s,z,q,kind,loc,cb){const w=s.world,p=row(s);let t=null;
  if(kind==='circle')t={kind:'circle',x:loc.x,y:loc.y,r:loc.r,t:0,dur:loc.delay,col:p.color};
  else t={kind:'line',x:loc.x,y:loc.y,a:loc.a,len:loc.len,w:loc.w,t:0,dur:loc.delay,col:p.color};
  const intended=s.target,world=w,phase=z.phase,serial=z.serial;
  t.fn=()=>{if(G.sc!==s||s.world!==world||s.target!==intended||s.cleared||s.done||q.dead||z.serial!==serial||z.phase!==phase)return;
   cb(s.player);stats.impacts++;z.impacts++;
  };
  t.azBossCue219={source:'theatre',kind:p.style,phase:z.phase};if(window.__AZ_FEEDBACK219)window.__AZ_FEEDBACK219.register(s,t);w.tele.push(t);return t;
 }
 function circleHit(p,x,y,r){const dx=(p.x-x)/r,dy=(p.y-y)/(r*.72);return dx*dx+dy*dy<=Math.pow(1+(p.r||0)/r,2)}
 function lineHit(p,x,y,a,len,width){const dx=p.x-x,dy=p.y-y,u=dx*Math.cos(a)+dy*Math.sin(a),v=-dx*Math.sin(a)+dy*Math.cos(a);
  return u>=-p.r&&u<=len+p.r&&Math.abs(v)<=width/2+p.r;
 }
 function affect(s,p,q,x,y,kind){if(!p||p.hp<=0||p.dashT>0)return;
  const dmg=c(q.dmg*.27+(s.hard?1.7:0),2.5,15);
  const landed=p.hurt(dmg,x,y);
  if(landed&&kind==='attrition')p.venomT=Math.max(p.venomT||0,2.3);
  if(landed&&(kind==='control'||kind==='ambush'))p.tangleT=Math.max(p.tangleT||0,.65);
  FX.ring(x,y,19,row(s).color,.28,1);
 }
 function choreography(s,z,q){const p=row(s),m=motifs[p.style],w=s.world,ph=z.phase,delay=m.delay+(ph===3?-.10:0),
  cx=c(s.player.x,85,555),cy=c(s.player.y,82,285),sx=c(q.x,75,565),sy=c(q.y,68,300);
  z.serial++;z.casts++;stats.casts++;
  // All six archetypes share the same warning contract: >0.9 seconds of
  // visible safe movement, no instant hits, no hidden targeting after warning.
  if(p.style==='spear'){
   const a=Math.atan2(cy-sy,cx-sx);for(let i=0;i<(ph===3?2:1);i++){
    const ang=a+(i?-.24:0);
    warn(s,z,q,'line',{x:sx,y:sy,a:ang,len:Math.min(350,Math.hypot(cx-sx,cy-sy)+52),w:ph===3?15:12,delay},pp=>{
     if(lineHit(pp,sx,sy,ang,350,ph===3?15:12))affect(s,pp,q,sx,sy,'spear');});
   }
  }else if(p.style==='control'){
   for(let i=0;i<2;i++){
    const x=c(cx+(i?37:-37),68,572),y=c(cy+(i?20:-20),75,285),r=ph===3?26:22;
    warn(s,z,q,'circle',{x,y,r,delay},pp=>{if(circleHit(pp,x,y,r))affect(s,pp,q,x,y,'control')});
   }
  }else if(p.style==='attrition'){
   const x=c(cx+((z.casts%2)?27:-27),70,570),y=c(cy,70,287),r=ph===3?43:32;
   warn(s,z,q,'circle',{x,y,r,delay},pp=>{if(circleHit(pp,x,y,r))affect(s,pp,q,x,y,'attrition')});
  }else if(p.style==='siege'){
   const a=Math.atan2(cy-sy,cx-sx),len=Math.min(330,Math.hypot(cx-sx,cy-sy)+40);
   warn(s,z,q,'line',{x:sx,y:sy,a,len,w:ph===3?19:15,delay},pp=>{if(lineHit(pp,sx,sy,a,len,ph===3?19:15))affect(s,pp,q,sx,sy,'siege')});
   if(ph===3){const x=c(cx+42,60,580),y=c(cy+21,75,289),r=24;
    warn(s,z,q,'circle',{x,y,r,delay},pp=>{if(circleHit(pp,x,y,r))affect(s,pp,q,x,y,'siege')});}
  }else if(p.style==='ambush'){
   for(let i=0;i<(ph===3?2:1);i++){
    const x=c(cx+(i?51:0),72,568),y=c(cy+(i?-21:0),74,286),r=ph===3?34:26;
    warn(s,z,q,'circle',{x,y,r,delay},pp=>{if(circleHit(pp,x,y,r))affect(s,pp,q,x,y,'ambush')});
   }
  }else if(p.style==='rush'){
   const x=(z.casts%2)?40:600,a=x<320?0:Math.PI,y=cy+(ph===3?12:0);
   warn(s,z,q,'line',{x,y,a,len:560,w:ph===3?22:16,delay},pp=>{if(lineHit(pp,x,y,a,560,ph===3?22:16))affect(s,pp,q,x,y,'rush')});
  }
  FX.ring(q.x,q.y,30,p.color,.3,1);Sfx.play('warn');
  const escortSlow=(z.escortCount>0&&!z.guardBroken)?1.5:1;
  z.cooldown=c((m.period-(ph-1)*1.15)*escortSlow,8,24);
 }
 const node0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const out=node0.apply(this,arguments);
  if(allowed(this)){this.__azBoss216=initial(this);stats.rooms++}else this.__azBoss216=null;
  return out;
 };
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const out=update0.apply(this,arguments);
  if(!allowed(this)||!Number.isFinite(dt)||dt<=0)return out;
  const q=boss(this),z=ensure(this);if(!q)return out;
  if(!z.observed||!z.escortsReady)setup(this,q);
  guardTick(this,z,q);phaseTick(this,z,q);
  if(UI.active||FX.hitstop>0)return out;
  const adv=Math.min(.05,dt*(this.timeScale||1));
  z.halt=Math.max(0,z.halt-adv);z.cooldown=Math.max(0,z.cooldown-adv);
  if(z.halt<=0&&z.cooldown<=0){if(canCast(this,q,z))choreography(this,z,q);
   else{z.cooldown=.38;stats.overloadDeferrals++}}
  return out;
 };
 // Escort guard modifies only the final boss' current incoming damage. It is
 // explicitly telegraphed and permanently disappears after both escorts die.
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,kb,o){
  const s=G.sc;
  if(s&&boss(s)===this&&allowed(s)&&Number.isFinite(d)&&d>0){
   const z=ensure(s);if(z.escortsReady&&!z.guardBroken&&liveEscorts(s).length>0){d*=.88;}
  }
  return hurt0.call(this,d,a,kb,o);
 };
 const capture0=RunState.capture;
 RunState.capture=function(s){const snap=capture0.apply(this,arguments);
  if(allowed(s)&&snap?.globals){const z=ensure(s);snap.globals.azBossTheatre216={version:1,target:s.target,seed:z.seed,phase:z.phase,seenPhase:z.seenPhase,escortCount:z.escortCount,escortsReady:z.escortsReady,guardBroken:z.guardBroken,cooldown:z.cooldown,casts:z.casts,impacts:z.impacts,serial:z.serial,observed:z.observed,halt:z.halt};}
  return snap;
 };
 const restore0=RunState.restore;
 RunState.restore=function(s,snap){const ok=restore0.apply(this,arguments);if(!ok)return ok;
  if(!allowed(s))return ok;
  const z=ensure(s),v=snap?.globals?.azBossTheatre216;
  if(v?.version===1&&v.target===s.target&&v.seed===z.seed){
   z.phase=c(v.phase,1,3)|0;z.seenPhase=c(v.seenPhase,0,3)|0;
   z.escortCount=c(v.escortCount,0,2)|0;z.escortsReady=!!v.escortsReady;z.guardBroken=!!v.guardBroken;
   z.cooldown=Math.max(2.2,c(v.cooldown,0,25));z.casts=c(v.casts,0,999)|0;z.impacts=c(v.impacts,0,999)|0;
   z.serial=(c(v.serial,0,999)|0)+1;z.observed=!!v.observed;z.halt=Math.max(1.1,c(v.halt,0,8));
   stats.restores++;
  }else{
   // Legacy saves already contain enemies but no escort markers. Avoid
   // introducing extra mobs or an unannounced shield on restore.
   if(boss(s)){z.observed=true;z.escortsReady=true;z.guardBroken=true;z.phase=c(boss(s).azPhase||boss(s).phase||1,1,3)|0;
    z.seenPhase=z.phase;z.cooldown=3;z.halt=1.6;}
   stats.legacyRestores++;
  }
  return ok;
 };
 // Public read-only gameplay diagnostics, no effects on global save schema.
 window.__AZ_BOSS216={version:'21.6',scripts:Scripts,motifs,stats,active:allowed,ensure,liveEscorts,
  current:()=>{const s=G.sc;if(!allowed(s))return null;const z=ensure(s);return{target:s.target,phase:z.phase,acts:Scripts[s.target].slice(),escorts:liveEscorts(s).length,guardBroken:z.guardBroken,casts:z.casts,impacts:z.impacts,cooldown:z.cooldown}}};
})();
