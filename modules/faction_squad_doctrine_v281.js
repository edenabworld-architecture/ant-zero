'use strict';
/* ANT//ZERO v28.1 — F07 / colony-coordinated battlefield doctrine.
 * 23 authored signatures. These are ATTACKS with visible warnings, bounded
 * damage, real hostile participants, a breakable leader, and saved cooldowns.
 * The 6 doctrine families reuse the existing v21.5 data; special signatures
 * are distinct at the 23-faction level. No original art or boss HP gate edits.
 */
(function(){
 if(window.__AZ_FACTION_TACTICS281)return;
 const OPS=window.__AZ_OPERATIONS215,TARGET=window.__AZ_TARGET200;
 if(!OPS||!TARGET||!window.__AZ_FIELD_COMMAND279||!window.__AZ_COMBOS280)throw Error('F07 requires operations, F05 and F06');
 const VERSION='28.1-faction-doctrines';
 // Names/status/mechanical formations are design-specific. They use only the
 // official expedition roster; imaginary species retain their fantasy labels.
 const DESIGN={
  thorn_savanna:['가시 장창 양익진','spears','pin',1.04],
  tideglass_littoral:['만조 염분 파식진','brine','slow',.94],
  fungal_ossuary:['백골 포자 포위진','fungus','venom',.91],
  ashen_hellforge:['지열 교차 화선','forge','burn',1.08],
  abyssal_gravecurrent:['해구 이중 수압진','abyssal','slow',.99],
  mana_bloom_canopy:['수림 삼각 개화진','mana','root',.95],
  gehenna:['게헨나 사슬 포박진','chain','root',1.03],
  mycel:['균맥 증식 포위진','mycel','venom',.89],
  tide:['해안 역조 밀어내기','tide','slow',.94],
  geode:['석영 굴절 교차광','geode','pin',1.02],
  abyss:['심연 유인등 매복','abyss','slow',.95],
  echo:['반향 이중 공명','echo','root',.98],
  dune:['사구 양익 사선돌격','dune','pin',1.04],
  rune:['세 겹 봉인룬','rune','root',.94],
  raider:['약탈 깃발 집중돌파','raider','pin',1.01],
  venom:['산액 세 갈래 포화','venom','venom',.95],
  blast:['연쇄 기폭 삼중점화','blast','burn',1.02],
  rime:['서리 동결 차단진','rime','slow',.92],
  storm:['뇌운 삼중 낙뢰선','storm','pin',1.05],
  ruin:['성채 방패 교차봉쇄','ruin','pin',1.03],
  bloom:['꽃가루 발아 삼각진','bloom','root',.93],
  tar:['흑수지 이중 점착진','tar','root',.91],
  little_fire:['점화척후 연쇄 포위','little_fire','burn',1.01]
 };
 const ROSTER={};
 for(const [id,[name,formation,status,mul]] of Object.entries(DESIGN)){
  const prof=OPS.profiles[id];if(!prof||!TARGET.COLONIES[id])throw Error('F07 missing target '+id);
  ROSTER[id]=Object.freeze({id,name,formation,status,mul,style:prof.style,color:prof.color,counter:prof.counter,family:TARGET.COLONIES[id].f});
 }
 if(Object.keys(ROSTER).length!==Object.keys(OPS.profiles).length)throw Error('F07 profile coverage incomplete');
 const clamp=(v,lo,hi,fb=lo)=>{const n=Number(v);return Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):fb};
 const metrics={calls:0,rooms:0,strikes:0,marks:0,hit:0,dodged:0,breaks:0,leadershipLoss:0,waits:0,restores:0,guarded:0,draws:0};
 const fresh=(sc)=>({version:1,target:sc?.target||'none',room:sc?.node?.id??-1,nextAt:clamp(sc?.elapsed,0,1e7)+8,
  attempts:0,landed:0,broken:0,last:'',pending:0,token:0,leader:null,breakPoints:0,breakGoal:0,
  origin:null,scheduled:[],lastBreakAt:-9999});
 function serial(sc){const s=sc?.__az281||fresh(sc);return{version:1,target:s.target,room:s.room,
  nextAt:clamp(s.nextAt,-1,1e7),attempts:Math.floor(clamp(s.attempts,0,1e6)),landed:Math.floor(clamp(s.landed,0,1e6)),
  broken:Math.floor(clamp(s.broken,0,1e6)),last:String(s.last||'').slice(0,50)};}
 function restore(sc,v){const s=fresh(sc);if(!v||v.version!==1||v.target!==s.target||v.room!==s.room)return s;
  s.nextAt=clamp(v.nextAt,-1,1e7,s.nextAt);s.attempts=Math.floor(clamp(v.attempts,0,1e6));
  s.landed=Math.floor(clamp(v.landed,0,1e6));s.broken=Math.floor(clamp(v.broken,0,1e6));
  s.last=String(v.last||'').slice(0,50);metrics.restores++;return s;
 }
 function live(sc){return!!(sc&&G.sc===sc&&!sc.done&&!sc.training&&!sc.cleared&&sc.player&&sc.world&&
  sc.roomFactionCurve===1&&ROSTER[sc.target]&&['combat','elite','midboss','boss'].includes(sc.node?.type));}
 function sameFaction(e,recipe){return!!(e&&!e.dead&&e.spawnT<=0&&e.hp>0&&
  (e.D?.targetColony===recipe.id||e.D?.family===recipe.family));}
 function leaderScore(e){const rank=e.D?.caste||'';
  return ({queen:100,midboss:90,elite:77,captain:73,centurion:66,commander:57,soldier:38,worker:20})[rank]||
  (e.type==='queen'?100:e.D?.rankNoble?90:e.D?.rankGeneral?77:25);
 }
 function findLeader(sc,r){const enemies=sc.world.enemies;let leader=null,score=-1,n=0;
  for(const e of enemies){if(!sameFaction(e,r))continue;const d=Math.hypot(e.x-sc.player.x,e.y-sc.player.y);
   if(d>295)continue;n++;const s=leaderScore(e)-d*.085;
   if(s>score){score=s;leader=e;}}
  // A queen may execute a personal royal order. Other cases require a squad.
  if(n<2&&!(sc.node.type==='boss'&&leader&&leaderScore(leader)>=90))return null;
  return leader;
 }
 function bound(sc,x,y){const w=sc.world,B=w.B||{cx:320,cy:180,rx:220,ry:140};
  const point={x:clamp(x,68,572,320),y:clamp(y,55,302,178),r:4};
  try{if(!w.inside(point.x,point.y,point.r))w.constrain(point);}catch(_){ }
  return{x:point.x,y:point.y};
 }
 function part(sc,r,leader){const p=sc.player,near=bound(sc,p.x,p.y),from=bound(sc,leader.x,leader.y);
  return {tx:near.x,ty:near.y,ox:from.x,oy:from.y,angle:Math.atan2(near.y-from.y,near.x-from.x),
   color:r.color,damage:clamp((4+clamp(sc.layer,0,6)*.52)*r.mul,3.2,9.5),boss:sc.node.type==='boss',mode:r.status};
 }
 function geometry(sc,r,from){const {tx:x,ty:y,ox,oy,angle:a,boss}=from,offset=boss?1.12:1;
  const c=(dx,dy,rad,wait=0)=>({kind:'circle',...bound(sc,x+dx,y+dy),r:clamp(rad*offset,14,66),lag:wait});
  const l=(px,py,aa,dist,width,wait=0)=>({kind:'line',...bound(sc,px,py),a:aa,len:dist,w:width*offset,lag:wait});
  const aimed=(tilt=0,startX=ox,startY=oy,len=230,width=17,wait=0)=>l(startX,startY,a+tilt,len,width,wait);
  const side=(dx,dy,ang,width=15,wait=0)=>l(x+dx,y+dy,ang,180,width,wait);
  switch(r.formation){
   case 'spears':return[aimed(-.25,ox,oy,230,15),aimed(.25,ox,oy,230,15,.15)];
   case 'brine':return[c(-29,-6,29),c(25,8,31,.25)];
   case 'fungus':return[c(-25,-20,27),c(22,18,31,.23)];
   case 'forge':return[side(-85,-40,Math.PI*.25,19),side(-85,44,-Math.PI*.25,19,.2)];
   case 'abyssal':return[c(0,0,39),c(0,0,63,.32)];
   case 'mana':return[c(0,-26,23),c(-30,23,22,.23),c(30,23,22,.36)];
   case 'chain':return[aimed(0,ox,oy,220,18),c(0,0,27,.28)];
   case 'mycel':return[c(-35,0,27),c(0,-24,28,.25),c(35,0,27,.45)];
   case 'tide':return[side(-90,-32,0,19),side(-90,27,0,19,.25)];
   case 'geode':return[side(-78,-67,Math.PI*.25,16),side(-78,67,-Math.PI*.25,16,.25)];
   case 'abyss':return[c(0,-10,42),c(40,15,20,.31)];
   case 'echo':return[c(0,0,24),c(0,0,49,.47)];
   case 'dune':return[side(-74,-55,Math.PI*.2,16),side(-74,55,-Math.PI*.2,16,.22)];
   case 'rune':return[c(-31,14,22),c(31,14,22,.24),c(0,-31,22,.45)];
   case 'raider':return[aimed(0,ox,oy,235,19),c(0,0,26,.25)];
   case 'venom':return[aimed(-.33,ox,oy,208,12),aimed(0,ox,oy,208,12,.13),aimed(.33,ox,oy,208,12,.26)];
   case 'blast':return[c(-31,0,26),c(0,3,25,.27),c(31,0,26,.52)];
   case 'rime':return[c(-28,-5,25),c(28,5,25,.23),side(-74,-18,0,16,.32)];
   case 'storm':return[side(-34,-82,Math.PI*.5,15),side(0,-82,Math.PI*.5,15,.25),side(34,-82,Math.PI*.5,15,.5)];
   case 'ruin':return[side(-90,-20,0,22),side(0,-76,Math.PI*.5,20,.22)];
   case 'bloom':return[c(-31,26,24),c(31,26,24,.2),c(0,-30,24,.38)];
   case 'tar':return[c(-26,0,36),c(30,0,36,.3)];
   case 'little_fire':return[c(-34,9,25),aimed(0,ox,oy,205,13,.16),c(27,-9,26,.42)];
  }
  return [];
 }
 function danger(sc,r,shape,from){const p=sc.player;if(!p||p.hp<=0||p.dashT>0)return false;
  if(shape.kind==='circle')return Math.hypot((p.x-shape.x),(p.y-shape.y)/.72)<=shape.r+(p.r||0);
  const dx=p.x-shape.x,dy=p.y-shape.y,cos=Math.cos(shape.a),sin=Math.sin(shape.a);
  const along=dx*cos+dy*sin,edge=Math.abs(-dx*sin+dy*cos);
  return along>=-(p.r||0)&&along<=shape.len+(p.r||0)&&edge<=shape.w/2+(p.r||0);
 }
 function canCommand(sc,mode){return sc.command===mode&&!!window.__AZ_FIELD_COMMAND279.permitted(sc,mode);}
 function resolve(sc,r,shape,from,token){const s=sc.__az281;if(!s||s.pending!==token||!live(sc))return;
  const p=sc.player;if(!danger(sc,r,shape,from)){metrics.dodged++;return;}
  let damage=from.damage*(from.boss?1.15:1);
  if(canCommand(sc,'phalanx')){damage*=.66;metrics.guarded++;}
  if(canCommand(sc,'redeploy'))damage*=.82;
  // The old authoritative player hurt/ward/IFRAME handler remains in control.
  const oldHp=p.hp;const dealt=p.hurt(Math.max(1,damage),shape.x,shape.y);
  if(!dealt||p.hp>=oldHp)return;
  metrics.hit++;s.landed++;
  const dwell=r.status==='root'?1.00:r.status==='slow'?.68:r.status==='venom'?.38:0;
  if(dwell>0){const mult=canCommand(sc,'redeploy')?.42:1;
   p.tangleT=Math.max(p.tangleT||0,dwell*mult+(sc.world.kind==='flood'?.12:0));}
  if(r.status==='venom')p.venomT=Math.max(p.venomT||0,.65);
  if(r.status==='burn'){try{FX.ring(p.x,p.y,15,r.color,.22,1);}catch(_){} }
 }
 function cancel(sc,why){const s=sc?.__az281;if(!s||!s.pending)return false;
  const w=sc.world,old=s.pending;s.pending=0;s.leader=null;s.breakPoints=0;s.scheduled=[];
  for(let i=w.tele.length-1;i>=0;i--){const t=w.tele[i];if(t?.az281===old)w.tele.splice(i,1);}
  s.broken++;s.lastBreakAt=clamp(sc.elapsed,0,1e7);metrics.breaks++;
  if(why==='defeat')metrics.leadershipLoss++;
  try{HUD.say('적 합동전술 차단', '#9bf8dc', why==='defeat'?'지휘 개체 처치 · 군체 전술 해체':'지휘 개체 집중 공격 · 전술 중단');
   FX.ring(sc.player.x,sc.player.y,27,'#9bf8dc',.28,1);}catch(_){}
  return true;
 }
 function strike(sc,force=false){if(!live(sc))return false;const r=ROSTER[sc.target],s=sc.__az281||(sc.__az281=fresh(sc));
  if(s.target!==r.id||s.room!==sc.node.id)sc.__az281=fresh(sc);
  const state=sc.__az281,at=clamp(sc.elapsed,0,1e7);
  if(!force&&at<state.nextAt)return false;
  if(state.pending)return false;
  if(sc.world.tele.length>6||sc.world.enemies.length>47){state.nextAt=at+1.6;metrics.waits++;return false;}
  const leader=findLeader(sc,r);
  if(!leader){state.nextAt=at+2.4;metrics.waits++;return false;}
  const from=part(sc,r,leader),set=geometry(sc,r,from);
  if(!set.length||sc.world.tele.length+set.length>9){state.nextAt=at+1.6;return false;}
  const token=++state.token;state.pending=token;state.leader=leader;state.breakPoints=0;
  const focus=canCommand(sc,'focus'),flank=canCommand(sc,'flank');
  state.breakGoal=clamp(leader.maxhp*(focus?.082:flank?.10:.13),9,96,25);
  state.nextAt=at+clamp(15+(sc.node.type==='boss'?1.5:0)+(sc.layer%3)*1.6,15,21);
  state.attempts++;state.last=r.name;metrics.strikes++;
  const w=sc.world,windup=clamp(1.15+(sc.node.type==='boss'?.12:0),.85,1.5);
  for(const sh of set){const marker={kind:sh.kind,owner:null,x:sh.x,y:sh.y,
   r:sh.r,a:sh.a,len:sh.len,w:sh.w,col:r.color,t:0,dur:windup+sh.lag,az281:token,
   fn:()=>{if(sc.__az281!==state||state.pending!==token||leader.dead||sc.world!==w)return;
    resolve(sc,r,sh,from,token);}};
   state.scheduled.push(marker);w.tele.push(marker);metrics.marks++;
  }
  try{HUD.say('적 군체 합동전술 · '+r.name,r.color,
   '지휘 개체를 공격해 차단 / 경고선을 회피 · '+r.counter);
   FX.ring(leader.x,leader.y,Math.max(20,leader.r+12),r.color,.4,1);Sfx.play('warn');}catch(_){ }
  return true;
 }
 function inspect(sc){const s=sc?.__az281,recipe=ROSTER[sc?.target];return {target:sc?.target,signature:recipe?.name||null,
  effect:recipe?.status,pattern:recipe?.formation,active:!!s?.pending,counters:serial(sc),
  breakPoints:s?.breakPoints||0,breakGoal:s?.breakGoal||0,marks:sc?.world?.tele?.filter(t=>t?.az281===s?.pending).length||0};}
 // Wrapping the F06-finalized damage method allows companion combo bonuses to
 // count toward disrupting the enemy's real tactical leader.
 const oldHurt=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(amount,angle,kb,options){
  // F06 may recursively call Enemy.hurt while resolving a combo. Count the
  // total HP delta at the outermost call ONCE, not once per nested hit.
  if(this.__az281HurtNested)return oldHurt.apply(this,arguments);
  const sc=G.sc,s=sc?.__az281;
  const eligible=!!(live(sc)&&s?.pending&&s.leader===this);
  const oldHP=eligible?this.hp:0;
  let result;this.__az281HurtNested=true;
  try{result=oldHurt.apply(this,arguments);}finally{this.__az281HurtNested=false;}
  if(eligible&&s.pending&&sc.world){
   const loss=clamp(oldHP-this.hp,0,1e6,0);
   if(loss>0)s.breakPoints+=loss;
   if(this.dead||this.hp<=0)cancel(sc,'defeat');
   else if(s.breakPoints>=s.breakGoal)cancel(sc,'damage');
  }return result;
 };
 const oldEnter=RunScene.prototype.enter;
 RunScene.prototype.enter=function(){const result=oldEnter.apply(this,arguments);
  const v=this.o?.resume?.factionTactics281;
  this.__az281=v?restore(this,v):fresh(this);
  return result;
 };
 const oldNode=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(){const result=oldNode.apply(this,arguments);
  this.__az281=fresh(this);metrics.rooms++;return result;
 };
 const oldUpdate=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const out=oldUpdate.apply(this,arguments),s=this.__az281;
  metrics.calls++;
  if(!s)return out;
  if(s.pending){const t=clamp(this.elapsed,0,1e7);
   if(!live(this)){
    // Room completion does not count as a tactical leader being defeated.
    for(let i=this.world.tele.length-1;i>=0;i--)if(this.world.tele[i]?.az281===s.pending)this.world.tele.splice(i,1);
    s.pending=0;s.scheduled=[];s.leader=null;s.breakPoints=0;
   }else if(!s.leader||s.leader.dead){cancel(this,'defeat');}
   else if(!this.world.tele.some(w=>w.az281===s.pending)||t-(s.nextAt-15)>3.8){
    s.pending=0;s.scheduled=[];s.leader=null;s.breakPoints=0;
   }
  }
  if(live(this)&&!UI.active)strike(this);
  return out;
 };
 const oldHud=RunScene.prototype.hud;
 RunScene.prototype.hud=function(ctx){const result=oldHud.apply(this,arguments);
  const s=this.__az281,r=ROSTER[this.target];if(!r||!s||!ctx)return result;
  try{const now=clamp(this.elapsed,0,1e7);
   T(ctx,`적 군체 전술 · ${r.name}  ${s.pending?'[지휘 개체 차단!]':'재편성 '+Math.ceil(Math.max(0,s.nextAt-now))+'초'}`,
    26,370,{s:10,c:s.pending?'#ffe9a9':r.color});metrics.draws++;}catch(_){}
  return result;
 };
 window.__AZ_FACTION_TACTICS281={version:VERSION,ROSTER,metrics,serialize:serial,restore,
  active:live,inspect,trigger:sc=>strike(sc,true),interrupt:cancel,
  formations:Object.freeze(Object.fromEntries(Object.entries(ROSTER).map(([k,v])=>[k,v.formation])))};
})();
