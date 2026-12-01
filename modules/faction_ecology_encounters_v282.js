'use strict';
/* ANT//ZERO v28.2 · E03 — 23 target-colony ecology encounter layer.
 * Real 23-faction combat identity, covering castes, destructible environmental
 * structures, warning-based hazards and queen phase counterplay. This layer
 * EXTENDS (never replaces) v201 individual attacks and v281 squad signatures.
 * All new hazards are counterable: dash out of telegraph or destroy habitat
 * nodes. Nodes are *not* enemies, never count for room kills, XP, DNA or loot.
 */
(function(){
 if(window.__AZ_ECOLOGY282)return;
 const TARGET=window.__AZ_TARGET200,OPS=window.__AZ_OPERATIONS215,F07=window.__AZ_FACTION_TACTICS281;
 if(!TARGET||!OPS||!F07)throw Error('E03 requires target colony operations + F07');
 const VERSION='28.2-ecology-encounters';
 // Unique species fantasy identity: movement stance, environmental shape,
 // effect, interval, vent points, arena color and counterplay are individually
 // authored for each selectable faction. No invented real-world species claims.
 const DATA={
  thorn_savanna:['가시 전초선','flank','picket','pin',19.2,2,'가시 측면에서 비켜나거나 뿌리 심장을 파괴'],
  tideglass_littoral:['조유리 만조 분출','kite','crosswave','slow',20.5,2,'밀려오는 염수 두 줄 사이로 이동'],
  fungal_ossuary:['백골 포자 배양지','swarm','spores','venom',19.8,3,'포자 온상을 부숴 재발아 차단'],
  ashen_hellforge:['회화 용광 균열','guard','forge','burn',21.5,2,'작열 균열이 닫히기 전에 통로 확보'],
  abyssal_gravecurrent:['심해 압력 수로','ambush','pressure','slow',20.2,2,'압력 고리 사이 빈 공간으로 회피'],
  mana_bloom_canopy:['마나꽃 뿌리망','flank','triad','root',20.7,3,'발광꽃을 먼저 제거해 연쇄 포박 차단'],
  gehenna:['연옥 사슬석','guard','chain','root',21.1,2,'사슬 회전선의 측면으로 빠져나가기'],
  mycel:['균사 생장대','swarm','mycelium','venom',19.4,3,'균맥핵 제거·독성 영역 이탈'],
  tide:['조수 방파벽','shield','tide','slow',20.0,2,'파도 장벽의 틈을 이용'],
  geode:['석영 굴절기','guard','crystal','pin',22.3,2,'교차하는 수정광의 중심을 비우기'],
  abyss:['심연 유인등','ambush','lure','slow',20.8,2,'유인등 가까이 정체하지 않기'],
  echo:['동심 반향공','kite','echo','root',20.4,2,'첫 충격 뒤 두 번째 고리 피하기'],
  dune:['유사 바람길','flank','sand','pin',19.9,2,'엇갈린 모래바람선을 횡단'],
  rune:['고대 봉인각','shield','seal','root',22.1,3,'삼각 봉인 중심에서 이탈'],
  raider:['약탈 기치','swarm','banner','pin',20.1,2,'깃발 파괴·기수 분대 격파'],
  venom:['산액 배출구','kite','acid','venom',19.7,3,'산액 사선 사이의 안전각 활용'],
  blast:['점화 연결관','swarm','blast','burn',20.3,3,'순차 폭발에 맞춰 반대편으로 이동'],
  rime:['빙맥 결정층','shield','frost','slow',22.4,2,'냉기 원과 얼음결정 분리'],
  storm:['고지대 뇌뢰석','ambush','lightning','pin',21.6,3,'낙뢰선 예고에서 양옆으로 이동'],
  ruin:['폐허 돌갑 성벽','guard','walls','pin',22.2,2,'정면 석벽을 우회해 측면 진입'],
  bloom:['발아 화단','flank','blossom','root',20.6,3,'세 꽃봉오리가 닫히기 전 빈 방향 선택'],
  tar:['흑수지 점착지','kite','tar','root',21.2,2,'점착 웅덩이에서 벗어나기'],
  little_fire:['작은불개미 점화지','swarm','ember','burn',19.8,3,'점화원과 불씨선 제거 후 돌입']
 };
 const STANCES={flank:0,kite:1,swarm:2,guard:3,ambush:4,shield:5};
 const ROSTER=Object.freeze(Object.fromEntries(Object.entries(DATA).map(([id,[name,stance,pattern,status,interval,cores,counter]],i)=>{
  if(!F07.ROSTER[id]||!TARGET.COLONIES[id]||!OPS.profiles[id]||!(stance in STANCES))throw Error('E03 invalid faction '+id);
  return[id,Object.freeze({id,name,stance,pattern,status,interval,cores,counter,phaseBias:((i%4)+1)*.18,
   seed:i+1,color:TARGET.COLONIES[id].color,family:TARGET.COLONIES[id].f,flank:(i%2?1:-1),
   speed:1+((i%7)-3)*.016,attackScale:.94+(i%6)*.018})];
 })));
 if(Object.keys(ROSTER).length!==23)throw Error('E03 incomplete faction registry');
 const clamp=(v,a,b,otherwise=a)=>{v=Number(v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):otherwise};
 const stats={rooms:0,spawns:0,redirects:0,ventAttacks:0,ventHits:0,ventDodges:0,
  nodesBroken:0,quietPeriods:0,bossWindows:0,restores:0,draws:0,avoids:0};
 const active=sc=>!!(sc&&G.sc===sc&&!sc.training&&!sc.cleared&&!sc.done&&sc.world&&sc.node&&
  ROSTER[sc.target]&&['combat','elite','midboss','boss'].includes(sc.node.type));
 const inRoom=(sc,z)=>active(sc)&&sc.__az282===z&&z.world===sc.world&&z.room===sc.node.id&&z.target===sc.target;
 function point(sc,x,y){const w=sc.world,p={x:clamp(x,51,589,320),y:clamp(y,52,308,180),r:9};
  try{if(!w.inside(p.x,p.y,p.r))w.constrain(p,2);}catch(_){}
  return {x:clamp(p.x,40,600,320),y:clamp(p.y,38,318,180)};}
 function positions(sc,cfg){const N=cfg.cores,n=sc.node?.seed||1,extra=clamp(sc.layer||0,0,6,0),coords=[];
  const a=((N%311)/311)*Math.PI*2+(cfg.seed*.62);for(let i=0;i<N;i++){
   const rad=85+(i%2)*24+extra*2,ang=a+i*(Math.PI*2/N);
   coords.push(point(sc,320+Math.cos(ang)*rad,180+Math.sin(ang)*rad*.80));
  }return coords;}
 function fresh(sc){const cfg=ROSTER[sc.target],z={version:1,target:sc.target,room:sc.node?.id??-1,world:sc.world,
  nodes:[],nextAt:clamp(sc.elapsed,0,1e7)+8+((cfg.seed%4)*.48),silencedUntil:0,
  phase:1,cast:0,avoided:0,broken:0,last:'',lastWarn:0};
  const ps=positions(sc,cfg);for(let i=0;i<ps.length;i++)z.nodes.push({id:i,x:ps[i].x,y:ps[i].y,r:11,
   maxhp:Math.round(34+(sc.layer||0)*7+(sc.node.type==='boss'?20:0)),hp:Math.round(34+(sc.layer||0)*7+(sc.node.type==='boss'?20:0)),dead:false});
  return z;}
 function serial(sc){const z=sc?.__az282;if(!z)return null;return {version:1,target:z.target,room:z.room,
  nextAt:clamp(z.nextAt,0,1e7),silencedUntil:clamp(z.silencedUntil,0,1e7),
  phase:z.phase,cast:z.cast,avoided:z.avoided,broken:z.broken,last:String(z.last||'').slice(0,80),
  nodes:z.nodes.map(p=>({id:p.id,hp:clamp(p.hp,0,10000)}))};}
 function restore(sc,saved){const z=fresh(sc);if(!saved||saved.version!==1||saved.target!==z.target||saved.room!==z.room)return z;
  z.nextAt=clamp(saved.nextAt,0,1e7,z.nextAt);z.silencedUntil=clamp(saved.silencedUntil,0,1e7);
  z.phase=clamp(saved.phase,1,3,1);z.cast=clamp(saved.cast,0,100000,0);z.avoided=clamp(saved.avoided,0,100000,0);
  z.broken=clamp(saved.broken,0,100000,0);z.last=String(saved.last||'').slice(0,80);
  for(const p of z.nodes){const q=saved.nodes?.find(q=>q?.id===p.id);if(q){p.hp=clamp(q.hp,0,p.maxhp,p.maxhp);p.dead=p.hp<=0;}}
  stats.restores++;return z;}
 function enabled(z){return z&&z.nodes.some(n=>!n.dead);}
 function interrupt(sc,z,why='break'){
  if(!inRoom(sc,z))return false;
  z.silencedUntil=Math.max(z.silencedUntil,clamp(sc.elapsed,0,1e7)+7.5);z.nextAt=Math.max(z.nextAt,z.silencedUntil+3.0);
  const w=sc.world;for(let i=w.tele.length-1;i>=0;i--)if(w.tele[i]?.az282===z.room)w.tele.splice(i,1);
  try{HUD.say('군체 생태 진지 무력화','#c8ffe0',why==='break'?'지형핵 파괴 · 환경공세 잠시 중단':'지휘 개체 처치 · 환경공세 억제');
   Sfx.play('break');}catch(_){}
  stats.quietPeriods++;return true;}
 function breakNode(sc,node,damage){const z=sc.__az282;if(!node||node.dead||!inRoom(sc,z))return false;
  const amount=clamp(damage,1,100000,1);node.hp=Math.max(0,node.hp-amount);
  try{FX.text(node.x,node.y-12,Math.round(amount),'#d7ffdb');FX.ring(node.x,node.y,16,ROSTER[sc.target].color,.15,1);}catch(_){}
  if(node.hp>0)return true;node.dead=true;z.broken++;stats.nodesBroken++;
  try{FX.burst(node.x,node.y,15,[ROSTER[sc.target].color,'#e1ffcf','#5f5841'],65,.32,1);}catch(_){}
  interrupt(sc,z,'break');return true;}
 function geometry(sc,z,cfg){const nodes=z.nodes.filter(n=>!n.dead);if(!nodes.length)return [];
  const p=sc.player,idx=z.cast%nodes.length,em=nodes[idx],x=p.x,y=p.y,fx=em.x,fy=em.y,
   a=Math.atan2(y-fy,x-fx),r=sc.node.type==='boss'?1.10:1;
  const pt=(dx=0,dy=0)=>point(sc,x+dx,y+dy),
   circle=(dx,dy,R,delay=0)=>({kind:'circle',...pt(dx,dy),r:clamp(R*r,16,65),lag:delay}),
   line=(ox,oy,aa,L=205,width=15,delay=0)=>({kind:'line',...point(sc,ox,oy),a:aa,len:L,w:width*r,lag:delay});
  switch(cfg.pattern){
   case 'picket':return[line(fx,fy,a-.27,230,14),line(fx,fy,a+.27,230,14,.20)];
   case 'crosswave':return[line(fx,fy,0,238,22),line(fx,fy+25,0,238,15,.25)];
   case 'spores':return[circle(-28,-21,29),circle(30,22,31,.26)];
   case 'forge':return[line(x-80,y-54,Math.PI/4,180,18),line(x-75,y+55,-Math.PI/4,185,18,.29)];
   case 'pressure':return[circle(0,0,35),circle(0,0,56,.34)];
   case 'triad':return[circle(0,-35,24),circle(-32,20,24,.25),circle(32,20,24,.46)];
   case 'chain':return[line(fx,fy,a,230,14),circle(0,0,27,.33)];
   case 'mycelium':return[circle(-33,10,27),circle(0,-27,25,.27),circle(33,10,27,.48)];
   case 'tide':return[line(x-90,y-40,0,190,21),line(x-90,y+27,0,190,21,.28)];
   case 'crystal':return[line(x-72,y-68,Math.PI/4,215,15),line(x-72,y+68,-Math.PI/4,215,15,.26)];
   case 'lure':return[circle(0,-5,42),circle(38,18,19,.38)];
   case 'echo':return[circle(0,0,27),circle(0,0,52,.43)];
   case 'sand':return[line(x-83,y-58,Math.PI/5,210,15),line(x-83,y+58,-Math.PI/5,210,15,.22)];
   case 'seal':return[circle(-31,17,23),circle(31,17,23,.19),circle(0,-30,23,.38)];
   case 'banner':return[line(fx,fy,a,222,17),circle(0,0,27,.25)];
   case 'acid':return[line(fx,fy,a-.29,210,12),line(fx,fy,a,210,12,.15),line(fx,fy,a+.29,210,12,.31)];
   case 'blast':return[circle(-34,0,26),circle(0,4,25,.25),circle(34,0,27,.49)];
   case 'frost':return[circle(-29,-5,26),circle(29,5,27,.29)];
   case 'lightning':return[line(x-37,y-70,Math.PI/2,180,13),line(x,y-70,Math.PI/2,180,13,.23),line(x+37,y-70,Math.PI/2,180,13,.45)];
   case 'walls':return[line(x-85,y-20,0,190,22),line(x-5,y-71,Math.PI/2,158,21,.27)];
   case 'blossom':return[circle(-31,26,23),circle(31,26,23,.22),circle(0,-31,23,.42)];
   case 'tar':return[circle(-30,0,36),circle(30,0,36,.31)];
   case 'ember':return[circle(-31,8,25),line(fx,fy,a,210,13,.18),circle(30,-11,26,.38)];
  }return[];}
 function intersects(sc,shape){const p=sc.player;if(!p||p.hp<=0||p.dashT>0)return false;
  if(shape.kind==='circle')return Math.hypot(p.x-shape.x,(p.y-shape.y)/.75)<=shape.r+(p.r||0);
  const dx=p.x-shape.x,dy=p.y-shape.y,co=Math.cos(shape.a),si=Math.sin(shape.a),along=dx*co+dy*si,cross=Math.abs(-dx*si+dy*co);
  return along>=-p.r&&along<=shape.len+p.r&&cross<=(shape.w/2)+p.r;
 }
 function effect(sc,z,cfg,mark){if(!inRoom(sc,z)||!enabled(z))return;
  if(!intersects(sc,mark)){stats.ventDodges++;z.avoided++;return;}
  const p=sc.player,base=clamp(2.4+sc.layer*.45,2.4,6),boss=sc.node.type==='boss',dmg=clamp(base*(boss?1.25:1)*cfg.attackScale,2,8.8);
  const before=p.hp,ok=p.hurt(dmg,mark.x,mark.y);if(!ok||p.hp>=before)return;
  stats.ventHits++;if(cfg.status==='root')p.tangleT=Math.max(p.tangleT||0,.80);
  if(cfg.status==='slow')p.tangleT=Math.max(p.tangleT||0,.46);
  if(cfg.status==='pin')p.tangleT=Math.max(p.tangleT||0,.22);
  if(cfg.status==='venom')p.venomT=Math.max(p.venomT||0,.48);
  if(cfg.status==='burn'){
   p.__burnT=Math.max(p.__burnT||0,1.0);
   p.__burnD=Math.max(p.__burnD||0,1);
   try{FX.ring(p.x,p.y,18,cfg.color,.24,2);}catch(_){}
  }
 }
 function cast(sc,forced=false){if(!active(sc))return false;const cfg=ROSTER[sc.target],z=sc.__az282;if(!inRoom(sc,z)||!enabled(z))return false;
  const t=clamp(sc.elapsed,0,1e7),w=sc.world;
  if(t<z.silencedUntil||(!forced&&t<z.nextAt)||w.tele.length>3||w.enemies.length>50){stats.avoids++;return false;}
  // Boss phases accelerate a FIELD ability only; the original royal HP gates,
  // arena vulnerability window, F07 attack timing, and escorts are untouched.
  const boss=sc.node.type==='boss',phase=clamp(sc.bossRef?.azPhase||sc.bossRef?.phase||1,1,3,1);
  if(boss&&phase>z.phase){z.phase=phase;z.nextAt=t+2.2;stats.bossWindows++;if(!forced)return false;}
  const form=geometry(sc,z,cfg);if(!form.length||form.length+w.tele.length>8)return false;
  z.cast++;z.last=cfg.name;z.nextAt=t+cfg.interval-(boss?Math.min(2.4,(phase-1)*1.2):0);
  const room=z.room,world=w;
  for(const sh of form){const mark={kind:sh.kind,owner:null,x:sh.x,y:sh.y,r:sh.r,a:sh.a,len:sh.len,w:sh.w,
   t:0,dur:1.17+sh.lag,col:cfg.color,az282:room,
   fn:()=>{if(sc.world!==world||!inRoom(sc,z)||z.silencedUntil>clamp(sc.elapsed,0,1e7))return;effect(sc,z,cfg,sh);}};
   world.tele.push(mark);}
  try{HUD.say('생태 진지 · '+cfg.name,cfg.color,'지형핵을 물어뜯으면 환경공세가 멈춥니다 · '+cfg.counter);Sfx.play('warn');}catch(_){}
  stats.ventAttacks++;return true;}
 // 23 distinctive caste compositions inherit their native v201 attacks. AI
 // movement offsets are bounded and never used for queens or elite gates.
 const steer0=Enemy.prototype.steer;
 Enemy.prototype.steer=function(dt,tx,ty,spd){const sc=G.sc,cfg=ROSTER[this.D?.targetColony];
  if(!active(sc)||sc.target!==cfg?.id||this.spawnT>0||this.dead||this.stun>0||
   !['worker','soldier','centurion','captain','commander','elite'].includes(this.D?.caste)||!sc.player||
   Math.hypot(tx-sc.player.x,ty-sc.player.y)>100)return steer0.apply(this,arguments);
  const p=sc.player,a=Math.atan2(p.y-this.y,p.x-this.x),now=clamp(sc.elapsed,0,1e7),sgn=(this.__az282Side??((this.x*11+this.y*17|0)%2?1:-1));
  this.__az282Side=sgn;const d=Math.hypot(this.x-p.x,this.y-p.y),pace=cfg.speed;
  let side=0,back=0;
  if(cfg.stance==='flank')side=sgn*(20+(cfg.seed%4)*5);
  else if(cfg.stance==='kite'){side=sgn*14;back=d<76?46:-8;}
  else if(cfg.stance==='swarm')side=sgn*(10+(cfg.seed%3)*4)*Math.sin(now*1.55+(this.x%7));
  else if(cfg.stance==='guard')back=this.D.caste==='worker'?22:-5;
  else if(cfg.stance==='ambush'){side=sgn*(24+(cfg.seed%4)*3);back=d>140?-17:9;}
  else if(cfg.stance==='shield'){side=sgn*10;back=this.D.caste==='soldier'?-16:18;}
  tx+=Math.sin(a)*side-Math.cos(a)*back;ty-=Math.cos(a)*side+Math.sin(a)*back;
  stats.redirects++;return steer0.call(this,dt,tx,ty,spd*pace);
 };
 const spawn0=RunScene.prototype.spawnEnemy;
 RunScene.prototype.spawnEnemy=function(){const e=spawn0.apply(this,arguments);if(e?.D?.targetColony===this.target&&ROSTER[this.target]){
   e.__az282Caste=e.D.caste;stats.spawns++;}return e;};
 const oldNode=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const result=oldNode.apply(this,arguments);
  if(ROSTER[this.target]&&['combat','elite','midboss','boss'].includes(this.node?.type)){
   this.__az282=fresh(this);stats.rooms++;try{HUD.say('군체 환경 · '+ROSTER[this.target].name,ROSTER[this.target].color,
    '생태 진지를 공격하면 환경공세를 차단할 수 있습니다');}catch(_){}}
  else this.__az282=null;return result;};
 const oldEnter=RunScene.prototype.enter;
 RunScene.prototype.enter=function(){const ret=oldEnter.apply(this,arguments);
  const snap=this.o?.resume?.ecology282;if(snap&&this.__az282)this.__az282=restore(this,snap);return ret;};
 const capture0=RunState.capture;
 RunState.capture=function(sc){const q=capture0.apply(this,arguments);
  if(q&&sc?.__az282&&ROSTER[sc.target])q.ecology282=serial(sc);
  return q;};
 const restore0=RunState.restore;
 RunState.restore=function(sc,snap){const ok=restore0.apply(this,arguments);
  if(ok&&sc?.__az282&&snap?.ecology282)sc.__az282=restore(sc,snap.ecology282);return ok;};
 // A real commander death suppresses habitats; no duplicate kill rewards.
 const onKill0=RunScene.prototype.onKill;
 RunScene.prototype.onKill=function(e){const out=onKill0.apply(this,arguments),z=this.__az282;
  if(z&&e?.D?.targetColony===this.target&&['captain','commander','elite','midboss'].includes(e.D.caste))interrupt(this,z,'commander');
  return out;};
 const attack0=Player.prototype.attack;
 Player.prototype.attack=function(w){const out=attack0.apply(this,arguments),sc=G.sc,z=sc?.__az282;
  if(!inRoom(sc,z)||!enabled(z)||w!==sc.world)return out;
  const reach=clamp(30+(this.m?.range||0),24,90),eligible=z.nodes.filter(n=>!n.dead&&Math.hypot(n.x-this.x,n.y-this.y)<reach+n.r);
  if(!eligible.length)return out;
  let target=null,score=1e9;
  for(const node of eligible){const a=Math.atan2(node.y-this.y,node.x-this.x),d=Math.hypot(node.x-this.x,node.y-this.y);
   if(this.atkT>0&&Math.abs(angDiff(this.face,a))>1.35)continue;
   if(d<score){score=d;target=node;}}
  if(!target)return out;
  // The base Player.attack sets atkT only when a genuine enemy is struck.
  // When only a destructible field node is in reach, attack it explicitly.
  if(this.atkT<=0){this.atkT=this.atkInt;this.lunge=1;this.openT=.14;
   this.face=Math.atan2(target.y-this.y,target.x-this.x);this.atkFace=.20;
   try{Sfx.play('bite');}catch(_){}
  }
  breakNode(sc,target,clamp((18+(this.lvl||1)*.9)*(this.m?.dmg||1),5,400));
  return out;};
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const result=update0.apply(this,arguments);
  if(!active(this)||UI.active||!Number.isFinite(dt)||dt<=0)return result;
  const z=this.__az282;if(!inRoom(this,z))return result;
  if(!enabled(z)&&clamp(this.elapsed,0,1e7)>z.silencedUntil)z.silencedUntil=1e7;
  cast(this);return result;};
 const drawBack0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){const ret=drawBack0?.apply(this,arguments),z=this.__az282;
  if(!z||z.world!==this.world||z.target!==this.target||!ROSTER[this.target]||!c)return ret;
  const cfg=ROSTER[this.target];c.save();try{
   c.globalCompositeOperation='source-over';for(const p of z.nodes){if(p.dead)continue;
    const x=Math.round(p.x),y=Math.round(p.y),v=clamp(p.hp/p.maxhp,0,1);
    // Irregular root and shell silhouette replaces the rejected square core.
    c.fillStyle='#29211d';c.beginPath();c.moveTo(x-13,y+4);c.lineTo(x-9,y-5);c.lineTo(x-3,y-10);c.lineTo(x+6,y-8);c.lineTo(x+12,y-2);c.lineTo(x+10,y+7);c.lineTo(x+3,y+11);c.lineTo(x-8,y+9);c.closePath();c.fill();
    c.fillStyle='#6d5136';c.beginPath();c.moveTo(x-9,y+3);c.lineTo(x-6,y-5);c.lineTo(x+2,y-8);c.lineTo(x+9,y-2);c.lineTo(x+7,y+5);c.lineTo(x,y+8);c.closePath();c.fill();
    c.fillStyle='#ad8651';c.beginPath();c.moveTo(x-6,y-4);c.lineTo(x-1,y-7);c.lineTo(x+5,y-5);c.lineTo(x+8,y-1);c.lineTo(x+2,y-3);c.closePath();c.fill();
    c.fillStyle='#292b21';c.beginPath();c.ellipse(x+1,y+2,4,3,0,0,Math.PI*2);c.fill();
    c.globalAlpha=.35+.55*v;c.fillStyle=v<.3?'#e9a66d':cfg.color;c.beginPath();c.ellipse(x+1,y+1,2.4,1.8,0,0,Math.PI*2);c.fill();c.globalAlpha=1;
    c.strokeStyle='#4e392a';c.lineWidth=2;for(const side of [-1,1]){c.beginPath();c.moveTo(x+side*8,y+6);c.lineTo(x+side*13,y+11);c.lineTo(x+side*16,y+11);c.stroke()}
    stats.draws++;
   }}finally{c.restore();}return ret;};
 const inspect=sc=>({active:active(sc),target:sc?.target,profile:ROSTER[sc?.target]||null,
  ecology:serial(sc),nodes:sc?.__az282?.nodes?.map(q=>({id:q.id,hp:q.hp,dead:q.dead,x:q.x,y:q.y}))||[]});
 window.__AZ_ECOLOGY282={version:VERSION,ROSTER,STANCES,stats,active,inspect,serial,restore,
  trigger:sc=>cast(sc,true),damageNode:(sc,id,damage)=>breakNode(sc,sc?.__az282?.nodes?.[id],damage),
  suppress:interrupt};
})();
