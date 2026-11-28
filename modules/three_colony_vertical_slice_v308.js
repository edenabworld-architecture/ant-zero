'use strict';
/* ANT//ZERO v30.8 — three complete target-colony vertical slices.
 * One coherent seven-floor lesson is authored for Thorn Savanna, Tideglass
 * Littoral and Fungal Ossuary. Existing v201 actors, native target art, v281
 * formations and v282 breakable ecology nodes remain authoritative; this
 * layer turns them into a beginning-to-boss campaign instead of isolated
 * mechanics.
 */
(()=>{
 if(window.__AZ_VERTICAL308)return;
 const TARGET=window.__AZ_TARGET200,ECO=window.__AZ_ECOLOGY282;
 if(!TARGET||!ECO||typeof RunScene!=='function'||typeof Enemy!=='function')throw Error('v30.8 vertical slice dependencies missing');
 const VERSION='30.8-three-colony-vertical-slices',IDS=['thorn_savanna','tideglass_littoral','fungal_ossuary'];
 const PROFILES={
  thorn_savanna:{name:'가시초원 침공전',family:'thorn20',color:'#d8b267',mechanic:'뿌리심장과 장창 회랑',status:'pin',
   counter:'뿌리심장을 파괴해 장창 사선을 줄이고 측면으로 돌파',landmark:'가시 뿌리심장',boss:'가시왕관 모후',
   stages:[
    ['마른 초원의 전초','수집꾼의 가시 경고를 읽는다','worker'],['가시 울타리','장창 병정의 직선 예고를 측면 회피','soldier'],
    ['양익 사냥터','십인장과 양익진의 빈 중앙을 돌파','centurion'],['덤불 관문','질주 척후의 연속 창진을 차단','elite'],
    ['몰이장의 회랑','백인장을 먼저 쓰러뜨려 합동전술 해체','captain'],['왕관 전열','지휘개체와 뿌리심장을 동시에 압박','commander'],
    ['가시 심장부','뿌리심장을 파괴해 모후 노출 창 확보','queen']],
   mixes:[[['worker',.82],['soldier',1]],[['worker',.52],['soldier',1]],[['worker',.18],['soldier',.70],['centurion',1]],
    [['worker',.12],['soldier',.63],['centurion',.88],['captain',1]],[['worker',.10],['soldier',.50],['centurion',.76],['captain',1]],
    [['soldier',.42],['centurion',.69],['captain',.88],['commander',1]],[['soldier',.38],['centurion',.67],['commander',1]]],
   cadence:[9.8,9.3,8.8,8.3,7.8,7.2,6.8]},
  tideglass_littoral:{name:'조유리 만조전',family:'tide20',color:'#91e6ed',mechanic:'만조 역류와 염유리 프리즘',status:'slow',
   counter:'염유리핵을 깨서 역류 세기를 줄이고 파도 사이 안전대 유지',landmark:'염유리 프리즘',boss:'만조 여염후',
   stages:[
    ['썰물 갯벌','염분탄의 느린 궤도를 확인한다','worker'],['소금물 수로','파식 병정의 밀침 원을 대시로 통과','soldier'],
    ['굴절 사주','십인장과 교차 염분탄 사이를 지그재그 이동','centurion'],['유리 포대','유리 사수의 굴절 사격을 프리즘 뒤에서 끊는다','elite'],
    ['만조 수문','백인장을 처치해 파식진 재편성을 지연','captain'],['폭풍 해안','감시관과 역조가 만드는 이동 방향을 읽는다','commander'],
    ['조유리 심장부','프리즘을 부숴 모후의 만조 압력을 약화','queen']],
   mixes:[[['worker',.78],['soldier',1]],[['worker',.45],['soldier',1]],[['worker',.18],['soldier',.58],['centurion',1]],
    [['worker',.10],['soldier',.48],['centurion',.78],['captain',1]],[['worker',.08],['soldier',.42],['centurion',.70],['captain',1]],
    [['soldier',.35],['centurion',.62],['captain',.84],['commander',1]],[['soldier',.31],['centurion',.59],['commander',1]]],
   cadence:[10,9.5,9,8.5,8,7.5,7]},
  fungal_ossuary:{name:'백골포자 장의전',family:'ossuary20',color:'#c2d7a6',mechanic:'사체 포자와 균사 매장지',status:'venom',
   counter:'포자 온상을 먼저 파괴해 사체 재발아와 독성 개화를 차단',landmark:'포자 매장지',boss:'백골 모후',
   stages:[
    ['백골 입구','사육개미가 남기는 포자 지대를 벗어난다','worker'],['균사 납골실','백골 병정의 독성 원을 겹치지 않게 유도','soldier'],
    ['사체 배양지','십인장을 쓰러뜨리고 매장지를 우선 파괴','centurion'],['부패 도살장','척살자의 포자 폭발과 재발아를 끊는다','elite'],
    ['장의관 회랑','백인장의 호위막보다 포자핵을 먼저 제거','captain'],['왕실 매장실','장의관이 축적한 사체 부채를 빠르게 해소','commander'],
    ['백골 심장부','모후의 단계마다 포자 온상을 파괴해 노출','queen']],
   mixes:[[['worker',.90],['soldier',1]],[['worker',.66],['soldier',1]],[['worker',.48],['soldier',.72],['centurion',1]],
    [['worker',.40],['soldier',.65],['centurion',.86],['captain',1]],[['worker',.35],['soldier',.58],['centurion',.78],['captain',1]],
    [['worker',.32],['soldier',.51],['centurion',.70],['captain',.86],['commander',1]],[['worker',.28],['soldier',.48],['centurion',.66],['commander',1]]],
   cadence:[9.7,9.2,8.7,8.2,7.7,7.2,6.7]}
 };
 const stats={rooms:0,featured:0,casts:0,hits:0,dodges:0,nodeBreaks:0,exposures:0,phaseChanges:0,
  thornLanes:0,tideSurges:0,sporeBlooms:0,reanimations:0,saves:0,restores:0,draws:0,hud:0};
 const clamp=(v,a,b,fb=a)=>{v=Number(v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):fb};
 const cfg=sc=>PROFILES[sc?.target]||null,active=sc=>!!(sc&&G.sc===sc&&cfg(sc)&&!sc.training&&!sc.done&&sc.world&&sc.node&&
  ['combat','elite','midboss','boss'].includes(sc.node.type));
 const stageOf=sc=>clamp(Math.floor(sc?.node?.layer||0),0,6,0),now=sc=>clamp(sc?.elapsed,0,1e7,0);
 function pickRole(sc,r){const c=cfg(sc);if(!c)return null;const mix=c.mixes[stageOf(sc)],v=((clamp(r,0,.999999,0)+((sc.node?.seed||0)%97)/997)%1);
  for(const [role,edge] of mix)if(v<edge)return c.family+'_'+role;return c.family+'_worker';}
 const unit0=AZColonyRooms.unit,opening0=AZColonyRooms.opening,tactical0=AZColonyRooms.tactical;
 AZColonyRooms.unit=function(sc,r){return cfg(sc)&&sc.roomFactionCurve===1?pickRole(sc,r):unit0.apply(this,arguments)};
 AZColonyRooms.opening=function(sc,r){return cfg(sc)&&sc.roomFactionCurve===1?pickRole(sc,(r*.83+.071)%1):opening0.apply(this,arguments)};
 AZColonyRooms.tactical=function(sc,type,r){return cfg(sc)&&sc.roomFactionCurve===1?pickRole(sc,(r*.71+.193)%1):tactical0.apply(this,arguments)};
 function fresh(sc){const c=cfg(sc),stage=stageOf(sc),t=now(sc);return{version:1,target:sc.target,room:sc.node?.id??-1,stage,
  nextAt:t+4.8+stage*.18,phase:1,seenDead:sc.__az282?.nodes?.filter(n=>n.dead).length||0,exposedUntil:0,
  tideDir:((sc.node?.seed||0)&1)?1:-1,tideHigh:false,corpse:0,reanimated:0,serial:0,last:'',world:sc.world};}
 function serial(sc){const s=sc?.__az308;if(!s)return null;return{version:1,target:s.target,room:s.room,stage:s.stage,nextAt:clamp(s.nextAt,0,1e7),
  phase:clamp(s.phase,1,3),seenDead:clamp(s.seenDead,0,9),exposedUntil:clamp(s.exposedUntil,0,1e7),tideDir:s.tideDir<0?-1:1,
  tideHigh:!!s.tideHigh,corpse:clamp(s.corpse,0,20),reanimated:clamp(s.reanimated,0,3),serial:clamp(s.serial,0,99999),last:String(s.last||'').slice(0,60)};}
 function restore(sc,v){const s=fresh(sc);if(!v||v.version!==1||v.target!==s.target||v.room!==s.room)return s;
  Object.assign(s,{nextAt:clamp(v.nextAt,0,1e7,s.nextAt),phase:clamp(v.phase,1,3,1),seenDead:clamp(v.seenDead,0,9),
   exposedUntil:clamp(v.exposedUntil,0,1e7),tideDir:v.tideDir<0?-1:1,tideHigh:!!v.tideHigh,corpse:clamp(v.corpse,0,20),
   reanimated:clamp(v.reanimated,0,3),serial:clamp(v.serial,0,99999),last:String(v.last||'').slice(0,60)});stats.restores++;return s;}
 function nodeList(sc){return(sc.__az282?.nodes||[]).filter(n=>!n.dead)}
 function lineHit(p,m){const dx=p.x-m.x,dy=p.y-m.y,co=Math.cos(m.a),si=Math.sin(m.a),along=dx*co+dy*si,cross=Math.abs(-dx*si+dy*co);
  return p.dashT<=0&&along>=-(p.r||0)&&along<=m.len+(p.r||0)&&cross<=m.w/2+(p.r||0)}
 function circleHit(p,m){return p.dashT<=0&&Math.hypot(p.x-m.x,(p.y-m.y)/.76)<=m.r+(p.r||0)}
 function warnLine(sc,o){const w=sc.world,mark={kind:'line',owner:null,x:o.x,y:o.y,a:o.a,len:o.len,w:o.w,t:0,dur:o.dur,col:o.col,az308:sc.__az308.room,
  fn:()=>{if(sc.world!==w||!active(sc)||sc.cleared)return;const p=sc.player;if(lineHit(p,mark)){o.hit?.(p,mark);stats.hits++}else stats.dodges++;o.resolve?.(mark)}};w.tele.push(mark);return mark;}
 function warnCircle(sc,o){const w=sc.world,mark={kind:'circle',owner:null,x:o.x,y:o.y,r:o.r,t:0,dur:o.dur,col:o.col,az308:sc.__az308.room,
  fn:()=>{if(sc.world!==w||!active(sc)||sc.cleared)return;const p=sc.player;if(circleHit(p,mark)){o.hit?.(p,mark);stats.hits++}else stats.dodges++;o.resolve?.(mark)}};w.tele.push(mark);return mark;}
 function damage(sc,p,amount,x,y,status){const before=p.hp,ok=p.hurt(clamp(amount,1,10),x,y);if(!ok||p.hp>=before)return false;
  if(status==='pin')p.tangleT=Math.max(p.tangleT||0,.52);else if(status==='slow')p.tangleT=Math.max(p.tangleT||0,.68);else if(status==='venom')p.venomT=Math.max(p.venomT||0,.85);return true;}
 function castThorn(sc,s,c,nodes){const p=sc.player,stage=s.stage,count=stage>=5?2:1,node=nodes[s.serial%nodes.length],a=Math.atan2(p.y-node.y,p.x-node.x);
  for(let i=0;i<count;i++)warnLine(sc,{x:node.x,y:node.y,a:a+(i-(count-1)/2)*.28,len:235,w:14,dur:1.02,col:c.color,
   hit:(q,m)=>damage(sc,q,3.1+stage*.48,m.x,m.y,'pin'),resolve:()=>{try{FX.dir(node.x,node.y,a,8,[c.color,'#fff2c0'],90,.28,.18)}catch(_){}}});
  stats.thornLanes++;s.last='장창 뿌리회랑';}
 function castTide(sc,s,c,nodes){const p=sc.player,stage=s.stage,dir=s.tideDir*=-1;s.tideHigh=!s.tideHigh;const y=clamp(p.y+(s.tideHigh?-16:18),62,298),x=dir>0?48:592,a=dir>0?0:Math.PI,
  strength=clamp(11+nodes.length*6+stage,13,34);warnLine(sc,{x,y,a,len:544,w:s.tideHigh?38:27,dur:1.12,col:c.color,
   hit:(q,m)=>{if(damage(sc,q,2.2+stage*.34,m.x,m.y,'slow')){q.x+=dir*strength;sc.world.constrain(q)}},
   resolve:()=>{for(const q of sc.world.projs||[])if(q.team==='e')q.vx+=dir*(8+nodes.length*4);try{FX.dir(320,y,a,10,[c.color,'#e8ffff'],75,.35,.2)}catch(_){}}});
  stats.tideSurges++;s.last=s.tideHigh?'만조 역류':'썰물 반류';}
 function castFungus(sc,s,c,nodes){const p=sc.player,stage=s.stage,count=clamp(1+Math.floor(stage/3),1,3),base=(s.serial*.91)%6.28;
  for(let i=0;i<count;i++){const a=base+i*6.28/count,x=clamp(p.x+Math.cos(a)*30,62,578),y=clamp(p.y+Math.sin(a)*23,58,302);
   warnCircle(sc,{x,y,r:23+(stage>=5?3:0),dur:1.08+i*.12,col:c.color,hit:(q,m)=>damage(sc,q,2.5+stage*.41,m.x,m.y,'venom'),
    resolve:()=>{try{FX.ring(x,y,28,c.color,.35,2);for(let j=0;j<6;j++)FX.p(x+rnd(-12,12),y+rnd(-8,8),rnd(-9,9),rnd(-18,-3),.65,c.color,1)}catch(_){}}});}
  stats.sporeBlooms++;s.last='사체 포자개화';}
 function cast(sc,forced=false){const c=cfg(sc),s=sc.__az308;if(!active(sc)||!s||s.world!==sc.world||sc.cleared)return false;const t=now(sc),nodes=nodeList(sc);
  if(!nodes.length||(!forced&&t<s.nextAt)||sc.world.tele.length>6)return false;s.serial++;s.nextAt=t+c.cadence[s.stage]+(s.serial%3)*.55;
  if(sc.target==='thorn_savanna')castThorn(sc,s,c,nodes);else if(sc.target==='tideglass_littoral')castTide(sc,s,c,nodes);else castFungus(sc,s,c,nodes);
  stats.casts++;try{HUD.say(c.landmark+' · '+s.last,c.color,c.counter);Sfx.play('warn')}catch(_){}return true;}
 function syncNodes(sc){const s=sc.__az308,nodes=sc.__az282?.nodes||[],dead=nodes.filter(n=>n.dead).length;if(dead<=s.seenDead)return;
  const delta=dead-s.seenDead;s.seenDead=dead;s.exposedUntil=Math.max(s.exposedUntil,now(sc)+6+delta);stats.nodeBreaks+=delta;stats.exposures++;
  try{HUD.say(cfg(sc).landmark+' 파괴','#bfffd7',`환경공세 약화 · ${Math.ceil(s.exposedUntil-now(sc))}초 우두머리 노출`);Sfx.play('break')}catch(_){} }
 function syncPhase(sc){const s=sc.__az308,b=sc.bossRef;if(!b||b.dead)return;const phase=clamp(b.azPhase||b.phase||1,1,3);if(phase<=s.phase)return;s.phase=phase;s.nextAt=Math.min(s.nextAt,now(sc)+1.25);s.exposedUntil=Math.max(s.exposedUntil,now(sc)+4.5);stats.phaseChanges++;
  try{HUD.say(cfg(sc).boss+' · '+phase+'단계',cfg(sc).color,phase===2?'군체 고유 환경전이 강화됩니다':'최종 생태 패턴 · 지형핵을 파괴해 노출');Sfx.play('roar')}catch(_){} }
 function featured(sc,opts){if(opts?.resume||sc.node?.type!=='combat'||stageOf(sc)<2||!cfg(sc))return;const c=cfg(sc),role=c.stages[stageOf(sc)][2];if(!['centurion','captain','commander'].includes(role))return;
  if(sc.world.enemies.some(e=>e.D?.targetColony===sc.target&&e.D?.caste===role)){stats.featured++;return;}const q=sc.world.randomEdge(.72),e=sc.spawnEnemy(c.family+'_'+role,q.x,q.y);if(e){e.spawnT=Math.max(e.spawnT||0,1.05);stats.featured++;}}
 const node0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const out=node0.apply(this,arguments),c=cfg(this);if(c&&['combat','elite','midboss','boss'].includes(this.node?.type)){
   this.__az308=fresh(this);for(const node of this.__az282?.nodes||[]){node.az308Name=c.landmark;node.az308Kind=this.target;}
   featured(this,opts);stats.rooms++;const st=c.stages[stageOf(this)];try{HUD.say(`${stageOf(this)+1}/7 · ${st[0]}`,c.color,st[1]+' · '+c.counter)}catch(_){}
  }else this.__az308=null;return out;};
 const spawn0=RunScene.prototype.spawnEnemy;
 RunScene.prototype.spawnEnemy=function(){const e=spawn0.apply(this,arguments),c=cfg(this);if(e&&c&&e.D?.targetColony===this.target){const rank=e.D.caste||'worker',base={worker:5.8,soldier:4.7,centurion:4.2,captain:4.5,commander:4.4,elite:3.5,midboss:3.2,queen:3.4}[rank]||4.8;
   e.cd=clamp(base+((e.x+e.y)%7)*.12,3,6.7);e.cd2=clamp(8.2+stageOf(this)*.22,8.2,9.8);e.__az308Identity=this.target;}return e;};
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const out=update0.apply(this,arguments);if(!active(this)||UI.active||!this.__az308||this.__az308.world!==this.world)return out;
  syncNodes(this);syncPhase(this);cast(this);return out;};
 const kill0=RunScene.prototype.onKill;
 RunScene.prototype.onKill=function(e){const out=kill0.apply(this,arguments),s=this.__az308;if(!s||this.target!=='fungal_ossuary'||e?.D?.targetColony!==this.target||e.__az308Reborn||!active(this))return out;
  s.corpse++;const need=s.stage>=5?4:5;if(s.corpse<need||s.reanimated>=3||!nodeList(this).length||this.world.enemies.length>Math.min(this.cap||55,48))return out;
  s.corpse=0;s.reanimated++;const sc=this,w=this.world,x=e.x,y=e.y,c=cfg(this);warnCircle(this,{x,y,r:19,dur:1.25,col:c.color,hit:q=>{q.venomT=Math.max(q.venomT||0,.55)},resolve:()=>{
   if(sc.world!==w||!active(sc)||!nodeList(sc).length)return;const q=sc.spawnEnemy(c.family+'_worker',x,y);if(q){q.spawnT=1;q.__az308Reborn=true;stats.reanimations++;try{FX.ring(x,y,25,c.color,.35,2)}catch(_){}}}});return out;};
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,kb,o){const sc=G.sc,s=sc?.__az308;if(s&&active(sc)&&this.D?.targetColony===sc.target){
   if(sc.target==='thorn_savanna'&&nodeList(sc).length&&Math.hypot(this.x-(sc.__az282.nodes.find(n=>!n.dead)?.x||-999),this.y-(sc.__az282.nodes.find(n=>!n.dead)?.y||-999))<56)kb*=.72;
   if((this.D.caste==='queen'||this.D.caste==='midboss')&&now(sc)<s.exposedUntil)d*=nodeList(sc).length?1.15:1.24;
  }return hurt0.call(this,d,a,kb,o);};
 const drawBack0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){const out=drawBack0?.apply(this,arguments),s=this.__az308,C=cfg(this);if(!s||!C||s.world!==this.world||!c)return out;
  const nodes=this.__az282?.nodes||[];c.save();try{c.lineWidth=1;c.globalAlpha=.28;
   if(this.target==='thorn_savanna'){c.strokeStyle=C.color;for(const n of nodes){if(n.dead)continue;c.beginPath();c.moveTo(n.x,n.y);c.lineTo(320,180);c.stroke();for(let i=0;i<4;i++){const a=i*1.57+s.stage*.13;c.fillStyle=i&1?C.color:'#809b45';c.fillRect(Math.round(n.x+Math.cos(a)*15),Math.round(n.y+Math.sin(a)*11),2,5)}}}
   else if(this.target==='tideglass_littoral'){const phase=(G.time*18)%36;c.fillStyle='rgba(145,230,237,.16)';for(let y=70;y<310;y+=42)c.fillRect(45+(s.tideDir>0?phase:-phase),y,520,2);for(const n of nodes){if(n.dead)continue;c.translate(n.x,n.y);c.rotate(Math.PI/4);c.strokeStyle=C.color;c.strokeRect(-8,-8,16,16);c.rotate(-Math.PI/4);c.translate(-n.x,-n.y)}}
   else{c.strokeStyle=C.color;for(const n of nodes){if(n.dead)continue;for(let i=0;i<5;i++){const a=i*1.26+s.serial*.1;c.beginPath();c.moveTo(n.x,n.y);c.lineTo(n.x+Math.cos(a)*18,n.y+Math.sin(a)*13);c.stroke();c.fillStyle=i&1?'#f0f5d5':'#9985ad';c.fillRect(Math.round(n.x+Math.cos(a)*19),Math.round(n.y+Math.sin(a)*14),2,2)}}}
  }finally{c.restore();stats.draws++;}return out;};
 const drawEnemy0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){const out=drawEnemy0.apply(this,arguments);if(!this.D?.targetColony||!PROFILES[this.D.targetColony]||this.dead)return out;const C=PROFILES[this.D.targetColony],rank=this.D.caste;
  if(['commander','elite','midboss','queen'].includes(rank)){c.save();c.globalAlpha=.65;c.strokeStyle=C.color;c.lineWidth=1;const r=this.r+5+(rank==='queen'?4:0);c.beginPath();c.arc(Math.round(this.x),Math.round(this.y),r,0,6.28);c.stroke();
   const n=rank==='queen'?clamp(this.azPhase||this.phase||1,1,3):rank==='midboss'?2:1;c.fillStyle=C.color;for(let i=0;i<n;i++)c.fillRect(Math.round(this.x+(i-(n-1)/2)*5-1),Math.round(this.y-this.r-9),3,3);c.restore();}return out;};
 const objective0=RunScene.prototype.objective;
 RunScene.prototype.objective=function(){const text=objective0.apply(this,arguments),C=cfg(this);if(!C||!this.__az308)return text;return `${text} · ${C.stages[stageOf(this)][0]}`;};
 const hud0=RunScene.prototype.hud;
 RunScene.prototype.hud=function(c){const out=hud0.apply(this,arguments),s=this.__az308,C=cfg(this);if(!s||!C||!c)return out;const liveNodes=nodeList(this).length,total=this.__az282?.nodes?.length||0,
   phase=this.bossRef&&!this.bossRef.dead?` · 우두머리 ${s.phase}단계`:'';box(c,898,102,364,52,{cut:6,bd:C.color,f1:'rgba(13,20,24,.86)',f2:'rgba(8,12,16,.86)'});
  T(c,`${s.stage+1}/7 ${C.stages[s.stage][0]}${phase}`,916,124,{s:14,c:C.color});T(c,`${C.landmark} ${liveNodes}/${total} · ${s.last||C.mechanic}`,916,147,{s:12,c:liveNodes?'#e8ebd8':'#9bffd2',b:false});stats.hud++;return out;};
 const capture0=RunState.capture;
 RunState.capture=function(sc){const q=capture0.apply(this,arguments);if(q&&sc?.__az308&&cfg(sc)){q.globals=q.globals||{};q.globals.vertical308=serial(sc);stats.saves++;}return q;};
 const restore0=RunState.restore;
 RunState.restore=function(sc,q){const ok=restore0.apply(this,arguments);if(ok&&sc?.__az308&&q?.globals?.vertical308)sc.__az308=restore(sc,q.globals.vertical308);return ok;};
 const audit=()=>({targets:IDS.length,ids:[...IDS],stages:Object.fromEntries(IDS.map(id=>[id,PROFILES[id].stages.length])),
  mechanics:Object.fromEntries(IDS.map(id=>[id,PROFILES[id].mechanic])),counters:Object.fromEntries(IDS.map(id=>[id,PROFILES[id].counter])),
  families:Object.fromEntries(IDS.map(id=>[id,PROFILES[id].family])),cooldowns:{min:3,max:9.8},nativeActors:IDS.map(id=>PROFILES[id].family).filter(f=>window.__AZ_TARGET_ART201?.actors?.some(a=>a.startsWith(f))).length});
 const api={version:VERSION,IDS,PROFILES,stats,active,stageOf,serial,restore,cast,inspect:sc=>({profile:cfg(sc),state:serial(sc),nodes:sc?.__az282?.nodes||[]}),audit,
  composition:(id,layer,steps=20)=>{const fake={target:id,node:{layer,seed:layer*101+7}},out={};for(let i=0;i<steps;i++){const k=(pickRole(fake,i/steps)||'').split('_').pop();out[k]=(out[k]||0)+1}return out;}};
 window.__AZ_VERTICAL308=Object.freeze(api);if(window.AZ)window.AZ.version=VERSION;
})();
