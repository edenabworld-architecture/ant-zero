'use strict';
/* ANT//ZERO v7.8 — ROYAL COURT / CLAUDE ART4 integration.
 * One focused system: five colony queen gates become a readable royal-siege
 * encounter with a winged consort, two oath guards, and a half-HP flight phase.
 * The final THE ZERO QUEEN, existing midbosses, legacy saves, and approved PNGs
 * remain unchanged. Delayed strikes NEVER use callbacks / setTimeout.
 * v7.9 fairness fixes: flight target LOCK, complete fan warning, blocked landing,
 * and a short timed exposure window after dismantling a royal shield.
 */
(function(){
 const F={
  leaf:{n:'잎꾼',c:'#b9da78'},jaw:{n:'덫턱',c:'#f3aa7f'},
  weave:{n:'베짜기',c:'#83e6c4'},fire:{n:'불개미',c:'#ff9970'},
  army:{n:'군대개미',c:'#e1c29d'}
 };
 const stats={registered:0,courts:0,guards:0,consorts:0,princesses:0,drones:0,shieldHits:0,shieldsBroken:0,consortCharges:0,princessFans:0,droneDives:0,royalRages:0,flightPhases:0,restores:0,cancelledWindups:0,skippedRooms:0,fanWarns:0,lockedDiveMarks:0,blockedDives:0,blockedCharges:0,exposureTriggers:0,exposureHits:0};
 const max=(v,l,h)=>Math.max(l,Math.min(h,Number.isFinite(v)?v:l));
 const live=e=>!!(e&&!e.dead&&e.hp>0&&e.spawnT<=0);
 const scene=()=>G.sc instanceof RunScene&&G.sc.world?G.sc:null;
 const safe=fn=>{try{fn()}catch(_){}};
 const fam=e=>e?.D?.family;
 const owned=e=>!!(e?.__az78Court&&F[fam(e)]);
 const queen=e=>owned(e)&&e.D.caste==='queen'&&e.type===fam(e)+'_queen';
 // v8.0: preserve high-rank lord/king/emperor AI, but their already-existing
 // elite gate now receives the same royal court as the two queen-type gates.
 const leader=e=>owned(e)&&['queen','leader'].includes(e.__az78Role)&&
  (queen(e)||!!e.D.rankNoble);
 const courtMembers=(w,f,role)=>w.enemies.filter(e=>live(e)&&owned(e)&&fam(e)===f&&(!role||e.__az78Role===role));
 const toward=(e,p)=>Math.atan2(p.y-e.y,p.x-e.x);
 const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const canSpawn=(s,x,y)=>s?.world?.inside(x,y,10)&&!s.world.obstacles.some(o=>Math.hypot(o.x-x,o.y-y)<(o.r||0)+11);
 const courtLeader=(w,f)=>w?.enemies?.find(e=>leader(e)&&fam(e)===f&&!e.dead);
 // These missing ART4 castes get independent game identities without editing
 // any PNG: explicit sprite fallbacks remain deliberately *unapproved* art.
 for(const [f,d] of Object.entries(F)){
  const base=ENEMY[f+'_worker'],queenData=ENEMY[f+'_queen'];
  const body=SPEC[f+'_worker'],queenBody=SPEC[f+'_queen'];
  if(!base||!queenData||!body||!queenBody)continue;
  const antBase=(k)=>({family:f,caste:k,eliteGate:false,rankNoble:false,rankGeneral:false,royalSupport:true});
  SPEC[f+'_drone']={...body,L:29,head:.78,abd:.8,mand:.55,thx:1.28,f:[...(body.f||[]),'wings']};
  ENEMY[f+'_drone']={...base,...antBase('drone'),hp:75,spd:73,dmg:13,r:7,xp:19,res:[1,3],spr:f+'_drone',name:d.n+' 날개 수개미',rar:'왕실 · 혼인비행 지원'};
  SPEC[f+'_princess']={...queenBody,L:36,abd:1.37,head:.9,thx:1.42,mand:1.0,f:[...new Set([...(queenBody.f||[]),'wings','royal'])]};
  ENEMY[f+'_princess']={...queenData,...antBase('princess'),hp:170,spd:41,dmg:14,r:10,xp:40,res:[3,5],spr:f+'_princess',name:d.n+' 공주개미',rar:'왕실 · 비행 계급'};
  SPEC[f+'_consort']={...queenBody,L:31,abd:.7,head:.78,mand:.6,thx:1.3,f:[...new Set([...(queenBody.f||[]),'wings','crest'])]};
  ENEMY[f+'_consort']={...base,...antBase('consort'),hp:265,spd:54,dmg:17,r:10,xp:66,res:[5,7],spr:f+'_consort',name:d.n+' 왕실 배우자',rar:'왕실 · 호위 방패의 핵심'};
  for(const k of ['drone','princess','consort'])if(typeof COLONY_ROSTER==='object')COLONY_ROSTER[f+'_'+k]=ENEMY[f+'_'+k];
  stats.registered+=3;
 }
 function warn(e,p,w,pattern,duration,range,width){
  e.state='r78_wind';e.st=duration;e.__az78Pattern=pattern;
  e.cx=toward(e,p);e.__az78MarkX=p.x;e.__az78MarkY=p.y;
  // Air dives lock to the TARGET POINT at warning time. The ordinary
  // updateTele() follows owners of circles/lines, so their owner MUST be null.
  // Keep a separate actor for cancellation without moving the warning marker.
  const f=F[fam(e)];
  if(pattern==='flight'){
   e.__az78DiveR=Math.max(26,p.r+24);
   e.__az78DiveX=p.x;e.__az78DiveY=p.y;
   w.tele.push({kind:'circle',owner:null,royalActor:e,royalLocked:true,
    x:p.x,y:p.y,r:e.__az78DiveR,t:0,dur:duration,col:f.c});
   stats.lockedDiveMarks++;
  }else if(pattern==='princess'){
   const n=e.__az78Alt%3===0?7:5;
   w.tele.push({kind:'royal_fan',owner:e,x:e.x,y:e.y,a:e.cx,
    r:range,span:(n-1)*.19,t:0,dur:duration,col:f.c});
   stats.fanWarns++;
  }else{
   w.tele.push({kind:'line',owner:e,x:e.x,y:e.y,a:e.cx,
    len:range,w:width,t:0,dur:duration,col:f.c});
  }
  e.lunge=.55;safe(()=>Sfx.play('warn'));
 }
 function fire(e,p,w){
  const f=fam(e),a=e.cx||0,k=e.__az78Pattern;
  if(!live(e)||scene()?.world!==w)return;
  if(k==='consort'){
   stats.consortCharges++;
   // Committed heading; player can dodge sideways during .72s telegraph.
   const dx=p.x-e.x,dy=p.y-e.y,along=dx*Math.cos(a)+dy*Math.sin(a),cross=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));
   if(along>0&&along<125&&cross<e.r+p.r+5&&p.dashT<=0&&w.los(e.x,e.y,p.x,p.y))p.hurt(e.dmg*1.48,e.x,e.y);
   const x=e.x+Math.cos(a)*90,y=e.y+Math.sin(a)*90;
   // v8.0 fairness: a valid landing square alone is not sufficient. Without
   // a swept path check the consort can TELEPORT THROUGH a solid rock even
   // though damage correctly respects LOS. Cancel only the impossible move;
   // its existing warning/attack cadence remains unchanged.
   if(canSpawn(scene(),x,y)&&w.los(e.x,e.y,x,y)){e.x=x;e.y=y;}
   else {stats.blockedCharges++;safe(()=>FX.ring(e.x,e.y,e.r+12,F[f].c,.22,1));}
   safe(()=>{FX.dir(e.x,e.y,a,11,['#fff4ca',F[f].c],118,.32,.26);Sfx.play('slam')});
  }else if(k==='princess'){
   stats.princessFans++;
   const n=e.__az78Alt%3===0?7:5;
   if(w.projs.length<170)for(let i=0;i<n;i++)w.projs.push(new Projectile(e.x,e.y,a+(i-(n-1)/2)*.19,138,{team:'e',dmg:e.dmg*.64,col:F[f].c,life:2.1,r:3,tangle:f==='weave'?.7:0}));
   safe(()=>{FX.ring(e.x,e.y,39,F[f].c,.3,2);Sfx.play('spit')});
  }else if(k==='flight'){
   stats.droneDives++;
   const x=e.__az78DiveX,y=e.__az78DiveY,r=e.__az78DiveR||30;
   const hasPath=w.los(e.x,e.y,x,y);
   if(!hasPath){stats.blockedDives++;}
   else{
    // The impact region uses the same flattened ellipse as drawTele().
    // No damage outside the actual on-screen warning, including its Y edge.
    const dx=(p.x-x)/r,dy=(p.y-y)/(r*.72);
    if(dx*dx+dy*dy<1&&p.dashT<=0)p.hurt(e.dmg*1.17,x,y);
    if(canSpawn(scene(),x,y)){e.x=x;e.y=y;}
    safe(()=>{FX.ring(x,y,r,F[f].c,.35,2);Sfx.play('dash')});
   }
  }
  e.__az78Pattern='';e.state='chase';e.st=0;e.cd=k==='consort'?3.9:k==='princess'?3.25:4.2;
 }
 function royalAI(e,dt,p,w){
  if(e.state==='r78_wind'){
   e.st-=dt;e.face+=angDiff(e.face,e.cx)*Math.min(1,dt*11);
   if(e.st<=0)fire(e,p,w);return;
  }
  if(e.state!=='chase')e.state='chase';
  e.cd=(e.cd??2.5)-dt;
  const d=near(e,p),k=e.D.caste;
  if(e.cd<=0&&w.tele.length<60&&d<(k==='princess'?220:k==='consort'?155:180)){
   e.__az78Alt=(e.__az78Alt||0)+1;
   warn(e,p,w,k==='consort'?'consort':k==='princess'?'princess':'flight',k==='consort'?.72:k==='princess'?.82:.9,k==='consort'?125:k==='princess'?290:26,k==='consort'?25:16);return;
  }
  if(k==='princess'){
   if(d>125)e.steer(dt,p.x,p.y,e.spd*.8);
   else if(d<70)e.steer(dt,e.x-(p.x-e.x),e.y-(p.y-e.y),e.spd*.85);
  }else if(k==='drone'){
   if(d>80)e.steer(dt,p.x,p.y,e.spd);
   else if(d<42)e.steer(dt,e.x-(p.x-e.x),e.y-(p.y-e.y),e.spd*.7);
  }else{
   const q=courtLeader(w,fam(e));
   if(q&&near(e,q)>104)e.steer(dt,q.x,q.y,e.spd*.88);
   else if(d>50)e.steer(dt,p.x,p.y,e.spd*.8);
   else if(d<26)e.steer(dt,e.x-(p.x-e.x),e.y-(p.y-e.y),e.spd*.65);
  }
  if(d<e.r+p.r+4)e.melee(dt,p,e.r+p.r+2,e.spd*.7);
 }
 for(const f of Object.keys(F))for(const k of ['consort','princess','drone'])Enemy.prototype['ai_'+f+'_'+k]=function(dt,p,w){royalAI(this,dt,p,w)};
 const enemyHurt=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,k,o){
  const s=scene(),w=s?.world;
  if(w&&leader(this)&&w.enemies.includes(this)&&this.spawnT<=0&&d>0){
   const fs=fam(this),mate=courtMembers(w,fs,'consort')[0];
   const guards=courtMembers(w,fs,'guard').filter(g=>near(this,g)<170);
   const reduction=Math.min(.59,(mate?.35:0)+Math.min(2,guards.length)*.12);
   if(reduction>0){d*=1-reduction;stats.shieldHits++;this.__az78ShieldFlash=.22;
    if(stats.shieldHits%3===1)safe(()=>FX.ring(this.x,this.y,Math.max(26,this.r+13),'#ffe8a1',.22,1));}
  }
  if(leader(this)&&this.__az79ExposeT>0&&d>0){d*=1.25;stats.exposureHits++;}
  return enemyHurt.call(this,d,a,k,o||{});
 };
 function drawLink(c,a,b,color){
  c.strokeStyle=color;c.globalAlpha=.34+.14*Math.sin(G.time*3+a.x*.01);c.lineWidth=1.35;
  c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2-10,b.x,b.y);c.stroke();
 }
 const enemyDie=Enemy.prototype.die;
 Enemy.prototype.die=function(o){
  if(this.dead)return enemyDie.call(this,o);
  const role=owned(this)?this.__az78Role:null,f=fam(this),s=scene(),w=s?.world;
  const out=enemyDie.call(this,o);
  // A frozen landing marker must not persist after its caster dies.
  if(this.dead&&w&&owned(this))w.tele=w.tele.filter(t=>t.royalActor!==this&&t.owner!==this);
  if(this.dead&&['consort','guard'].includes(role)&&s&&w&&w.enemies.includes(this)){
   const q=courtLeader(w,f);
   if(q&&!q.dead){q.__az79ExposeT=Math.max(q.__az79ExposeT||0,2.4);
    stats.exposureTriggers++;
    safe(()=>{FX.ring(q.x,q.y,40,'#fff3b0',.3,2);Sfx.play('break')});
   }
  }
  if(this.dead&&role==='consort'&&s&&w&&w.enemies.includes(this)){
   const q=courtLeader(w,f);
   if(q&&!q.__az78Enraged){q.__az78Enraged=true;q.spd*=1.15;
    q.cd=Math.max(.55,Math.min(q.cd||1,.85));q.cd2=Math.max(.55,Math.min(q.cd2||1,.8));
    stats.royalRages++;stats.shieldsBroken++;
    safe(()=>{FX.ring(q.x,q.y,65,'#ff5c7e',.55,3);HUD.say('왕실 방패 파괴',F[f].c,'배우자가 쓰러져 여왕이 격노합니다 · 이제 호위병을 제거하세요');Sfx.play('roar')});
   }
  }
  return out;
 };
 function summon(s,id,x,y,role){
  if(!s?.world||s.world.enemies.length>=Math.min(72,s.cap||52)||!canSpawn(s,x,y))return null;
  const e=s.spawnEnemy(id,x,y);
  if(e){e.__az78Court=true;e.__az78Role=role;e.__az78CourtId=1;
   e.spawnT=Math.max(.36,e.spawnT||0);
   if(role==='consort')stats.consorts++;
   else if(role==='guard')stats.guards++;
   else if(role==='princess')stats.princesses++;
   else if(role==='drone')stats.drones++;
  }return e;
 }
 function nearValid(s,q,ang,r){
  for(let delta of [0,.5,-.5,1,-1]){
   const a=ang+delta,x=q.x+Math.cos(a)*r,y=q.y+Math.sin(a)*r*.8;
   if(canSpawn(s,x,y))return{x,y};
  }return null;
 }
 const sp0=RunScene.prototype.spawnEnemy;
 RunScene.prototype.spawnEnemy=function(type,x,y){
  const e=sp0.call(this,type,x,y);
  if(!e)return e;
  if(!this.__az78Spawning&&!this.training&&this.node?.type==='elite'&&this.roomFactionCurve===1&&this.layer>=3&&
    (e.type===fam(e)+'_queen'||!!e.D.rankNoble)&&F[fam(e)]&&!e.__az78Court){
   const w=this.world,f=fam(e),isQueen=e.type===f+'_queen';
   e.__az78Court=true;e.__az78Role=isQueen?'queen':'leader';
   e.__az78CourtId=1;e.__az78Phase=1;e.__az78Enraged=false;
   this.__az78Spawning=true;
   try{
    const c=nearValid(this,e,-1.25,53);
    if(c)summon(this,f+'_consort',c.x,c.y,'consort');
    // Noble gates already spawn their own 1 soldier + 1 worker. Promote the
    // existing soldier to an oath guard rather than spawn a duplicate escort.
    const reused=w.enemies.filter(g=>g!==e&&!g.__az78Court&&g.D?.family===f&&
     g.D.caste==='soldier'&&near(e,g)<78).slice(0,2);
    for(const g of reused){g.__az78Court=true;g.__az78Role='guard';g.__az78CourtId=1;stats.guards++;}
    let guards=reused.length;
    for(const a of [1.55,2.65]){if(guards>=2)break;
     const p=nearValid(this,e,a,48);
     if(p&&summon(this,f+'_soldier',p.x,p.y,'guard'))guards++;
    }
   }finally{this.__az78Spawning=false;}
   stats.courts++;
   safe(()=>HUD.say('왕실 호위 관문 · '+F[f].n,F[f].c,
    '금빛 연결을 끊으세요 · 호위병과 배우자를 먼저 처치하면 왕실 지도자의 방어가 약해집니다'));
  }
  return e;
 };
 const tick0=Enemy.prototype.update;
 Enemy.prototype.update=function(dt,w,p){
  const r=tick0.call(this,dt,w,p);
  const s=scene();if(!s||w!==s.world||!leader(this)||this.dead||this.spawnT>0||s.cleared)return r;
  if(this.__az79ExposeT>0)this.__az79ExposeT=Math.max(0,this.__az79ExposeT-dt);
  // Half-HP court phase: ONE princess and ONE drone. Never during tutorial,
  // final ZERO QUEEN, or a room loaded with this phase already completed.
  if((this.__az78Phase||1)===1&&this.hp<=this.maxhp*.5){
   this.__az78Phase=2;stats.flightPhases++;
   const f=fam(this);s.__az78Spawning=true;
   try{
    for(const [role,a,rad] of [['princess',-2.05,62],['drone',-.45,68]]){
     const pos=nearValid(s,this,a,rad);
     if(pos)summon(s,f+'_'+role,pos.x,pos.y,role);
    }
   }finally{s.__az78Spawning=false;}
   safe(()=>{FX.ring(this.x,this.y,65,F[f].c,.55,3);HUD.say('왕실 혼인비행 · 마지막 방어선',F[f].c,'공주와 수개미의 비행 공격이 추가됩니다 · 예고 원형에서 벗어나세요');Sfx.play('warn')});
  }
  if(this.__az78Enraged){this.cd=Math.max(0,(this.cd||0)-dt*.18);this.cd2=Math.max(0,(this.cd2||0)-dt*.14);}
  return r;
 };
 const draw0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){if(draw0)draw0.call(this,c);
  if(!this.world||!['elite'].includes(this.node?.type))return;
  for(const q of this.world.enemies){if(!leader(q)||!live(q))continue;
   c.save();for(const e of this.world.enemies){if(!live(e)||!owned(e)||e===q||fam(e)!==fam(q))continue;
    if(['consort','guard'].includes(e.__az78Role))drawLink(c,q,e,e.__az78Role==='consort'?'#ffdf8f':'#c5dfaa');
   }c.restore();
  }
 };
 const drawEnemy0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){drawEnemy0.call(this,c);
  if(!owned(this)||this.dead||this.spawnT>0)return;
  const f=F[fam(this)],x=Math.round(this.x),y=Math.round(this.y-this.r-16);
  c.save();c.globalAlpha=.85;c.fillStyle='#170f1b';
  c.fillRect(x-5,y-4,11,3);c.fillStyle=this.__az78Role==='consort'?'#ffe29a':this.__az78Role==='princess'?'#f0c4ef':f.c;
  c.fillRect(x-4,y-3,9,1);
  if(this.__az78Role==='consort'){c.fillRect(x-1,y-7,3,4);c.fillRect(x-5,y-6,2,3);c.fillRect(x+4,y-6,2,3);}
  if(leader(this)){
   const w=scene()?.world;
   if(w){const m=courtMembers(w,fam(this),'consort').length;
    const g=courtMembers(w,fam(this),'guard').filter(e=>near(this,e)<170).length;
    c.fillStyle='#1b121b';c.fillRect(x-18,y-12,36,3);
    c.fillStyle='#ffe09e';c.fillRect(x-17,y-11,Math.round(34*Math.min(.59,(m?.35:0)+Math.min(2,g)*.12)/.59),1);
   }
   if(this.__az79ExposeT>0){c.fillStyle='#fff0a5';c.fillRect(x-18,y-16,Math.min(36,Math.round(36*this.__az79ExposeT/2.4)),2);}
   if(this.__az78Enraged){c.strokeStyle='#fa607b';c.beginPath();c.arc(x,this.y,this.r+12,0,Math.PI*2);c.stroke();}
  }else if(this.state==='r78_wind'){
   c.strokeStyle='#fff3b2';c.beginPath();c.arc(this.x,this.y,this.r+8,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-max(this.st/.95,0,1)));c.stroke();
  }
  c.restore();
 };
 const objective0=RunScene.prototype.objective;
 RunScene.prototype.objective=function(){
  if(this.node?.type==='elite'&&this.bossRef&&!this.bossRef.dead&&leader(this.bossRef)&&!this.cleared){
   const w=this.world,q=this.bossRef,f=fam(q);
   const count=role=>w.enemies.filter(e=>e&&!e.dead&&e.hp>0&&owned(e)&&fam(e)===f&&e.__az78Role===role).length;
   return `왕실 호위 · 배우자 ${count('consort')?'생존':'격파'} · 방패 ${count('guard')} · ${q.__az78Phase===2?'비행 단계':'호위 단계'}`;
  }return objective0.call(this);
 };
 const restore0=RunState.restore;
 RunState.restore=function(sc,q){
  const ok=restore0.call(this,sc,q);if(!ok)return false;
  const w=sc.world;
  for(const e of w.enemies){if(!owned(e))continue;
   if(e.state==='r78_wind'||e.wind>0&&e.D.royalSupport){
    e.state='chase';e.st=0;e.wind=0;e.cd=Math.max(1.35,e.cd||0);e.__az78Pattern='';
    stats.cancelledWindups++;
   }
   if(queen(e)&&(!Number.isFinite(e.__az78Phase)||e.__az78Phase<1))e.__az78Phase=1;
  }
  stats.restores++;return true;
 };
 window.__AZ_ROYAL78={version:'8.0-royal-courts',families:F,stats,queen,leader,courtMembers,royalAI};
})();
