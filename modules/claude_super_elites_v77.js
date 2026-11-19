'use strict';
/* ANT//ZERO v7.7 — Claude ART4 five-colony SUPER SOLDIER integration.
 * Integration boundary: works on canonical Enemy/RunScene, no delayed setTimeout,
 * no enemy-type replacement in boss/elite/tutorial encounters, no image overwrite.
 * Visual sprite uses pre-existing commander art until approved original is available.
 * All temporary world hazards, timers and attack windups are bounded and save-safe.
 */
(function(){
 const F={
  leaf:{n:'방패 거병',c:'#b9da78',hp:430,spd:26,dmg:20,r:13,tip:'전방 갑각을 피하고 측후방으로 접근하세요'},
  jaw:{n:'대턱 사냥꾼',c:'#f3aa7f',hp:310,spd:42,dmg:19,r:12,tip:'직선 덫턱 예고를 벗어나 착지 후 반격하세요'},
  weave:{n:'실샘 제사장',c:'#83e6c4',hp:300,spd:35,dmg:17,r:12,tip:'실 장판을 피하거나 대시로 통과하세요'},
  fire:{n:'독샘 거병',c:'#ff9970',hp:355,spd:37,dmg:18,r:12,tip:'방사형 독침과 남겨진 독 웅덩이를 피하세요'},
  army:{n:'낫턱 대병정',c:'#e1c29d',hp:410,spd:34,dmg:21,r:13,tip:'넓은 낫 공격의 예고를 확인하고 측면으로 이동하세요'}
 };
 const LIMIT=2;
 const stats={registered:0,spawned:0,suppressed:0,shieldBlocks:0,leafBashes:0,jawBites:0,weaveFields:0,weaveTouches:0,fireBlooms:0,armyCleave:0,armyEscorts:0,deaths:0,restores:0};
 const cap=(v,min,max)=>Math.max(min,Math.min(max,Number.isFinite(v)?v:min));
 const active=e=>e&&!e.dead&&e.hp>0&&e.spawnT<=0;
 const current=()=>G.sc instanceof RunScene?G.sc:null;
 const effects=fn=>{try{fn()}catch(_){}};
 const id=f=>f+'_super';
 /* `superElite` is also a shared rank flag used by later colony packs.  This
  * module may decorate only its five registered ART4 actors; otherwise F[] is
  * undefined and every newer colony elite crashes while drawing. */
 const owner=e=>!!(e?.D?.superElite&&F[e.D.family]&&e.type===id(e.D.family));
 const toward=(e,p)=>Math.atan2(p.y-e.y,p.x-e.x);
 // Reuse approved/current commander sprite. A caste marker makes the elite legible
 // without silently replacing any historic or approved art PNG.
 for(const [f,d] of Object.entries(F)){
  const base=ENEMY[f+'_commander'];
  if(!base)continue;
  ENEMY[id(f)]={...base,hp:d.hp,spd:d.spd,dmg:d.dmg,r:d.r,xp:92,
   res:[5,8],spr:base.spr,name:ANT_COLONIES[f].name+' · '+d.n,
   rar:ANT_COLONIES[f].name+' · 초대형 병정 (게임 정예)',family:f,caste:'super',
   superElite:true,eliteGate:false,rankNoble:false,rankGeneral:false};
  if(typeof COLONY_ROSTER==='object')COLONY_ROSTER[id(f)]=ENEMY[id(f)];
  stats.registered++;
 }
 // 5 distinct, fully telegraphed attacks. Telegraphs are visual-only; damage
 // resolves in the deterministic AI timer, never in a serialized callback.
 function wind(e,w,p,power,duration,shape,range,width){
  e.state='s77_wind';e.st=duration;e.__s77Action=power;
  e.cx=toward(e,p);e.__s77X=p.x;e.__s77Y=p.y;
  const o={kind:shape,owner:e,x:shape==='line'?e.x:(power==='weave'?p.x:e.x),
    y:shape==='line'?e.y:(power==='weave'?p.y:e.y),
    a:e.cx,r:range,len:range,w:width||15,t:0,dur:duration,col:F[e.D.family].c};
  w.tele.push(o);e.lunge=.35;
  effects(()=>Sfx.play('warn'));return true;
 }
 function perform(e,p,w){
  if(!active(e)||w!==current()?.world)return;
  const a=e.cx||0,f=e.D.family;
  if(f==='leaf'){
   stats.leafBashes++;effects(()=>{FX.ring(e.x,e.y,60,F[f].c,.4,2);Sfx.play('slam')});
   if(Math.hypot(p.x-e.x,p.y-e.y)<61&&p.dashT<=0){p.hurt(e.dmg*1.2,e.x,e.y);
    const ang=toward(e,p),x=p.x+Math.cos(ang)*30,y=p.y+Math.sin(ang)*30;
    if(w.inside(x,y,7)){p.x=x;p.y=y;}}
  }else if(f==='jaw'){
   stats.jawBites++;effects(()=>{FX.dir(e.x,e.y,a,13,['#fff1c6','#f3aa7f'],130,.4,.24);Sfx.play('slam')});
   const dx=p.x-e.x,dy=p.y-e.y,along=dx*Math.cos(a)+dy*Math.sin(a),cross=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));
   if(along>0&&along<132&&cross<p.r+14&&p.dashT<=0&&w.los(e.x,e.y,p.x,p.y))p.hurt(e.dmg*1.7,e.x,e.y);
   // Attack spread happens in one frame; never leave delayed callbacks after room change.
   if(w.projs.length<180)for(let i=-1;i<=1;i++)w.projs.push(new Projectile(e.x,e.y,a+i*.21,150,{team:'e',dmg:e.dmg*.27,col:F[f].c,life:.8,r:2.5}));
   e.__s77Retreat=.34;e.__s77RetreatA=Math.atan2(e.y-p.y,e.x-p.x);
  }else if(f==='weave'){
   const zones=w.__s77Webs=w.__s77Webs||[];if(zones.length>=4)zones.shift();
   zones.push({x:e.__s77X,y:e.__s77Y,r:42,t:5.2});stats.weaveFields++;
   effects(()=>{FX.ring(e.__s77X,e.__s77Y,42,F[f].c,.5,2);Sfx.play('egg')});
  }else if(f==='fire'){
   stats.fireBlooms++;effects(()=>{FX.ring(e.x,e.y,55,F[f].c,.4,2);Sfx.play('spit')});
   const pools=w.__azVenomPools=w.__azVenomPools||[];if(pools.length>=9)pools.shift();
   pools.push({x:e.x,y:e.y,r:27,t:5.2,age:0});
   if(w.projs.length<175)for(let i=0;i<8;i++)w.projs.push(new Projectile(e.x,e.y,a+i*Math.PI/4,125,{team:'e',dmg:e.dmg*.32,col:F[f].c,venom:1.5,life:1.9,r:3}));
  }else if(f==='army'){
   stats.armyCleave++;effects(()=>{FX.ring(e.x,e.y,68,F[f].c,.4,3);Sfx.play('slam')});
   if(Math.hypot(p.x-e.x,p.y-e.y)<67&&p.dashT<=0)p.hurt(e.dmg*1.55,e.x,e.y);
   const sc=current();if(!sc||sc.node?.type!=='combat'||sc.spawned>=sc.quota||w.enemies.length>=sc.cap-2)return;
   const n=Math.min(2,sc.quota-sc.spawned,sc.cap-w.enemies.length);
   sc.__s77Escort=true;
   try{for(let i=0;i<n;i++){
    const side=i?1:-1,x=e.x+side*24,y=e.y+19;
    if(!w.inside(x,y,9))continue;
    const escort=sc.spawnEnemy('army_worker',x,y);
    if(escort){sc.spawned++;stats.armyEscorts++;}
   }}finally{sc.__s77Escort=false;}
  }
 }
 function superAI(e,dt,p,w){
  if(e.state==='s77_wind'){
   e.st-=dt;e.lunge=.5+Math.sin(e.st*22)*.12;
   e.face+=angDiff(e.face,e.cx)*Math.min(1,dt*12);
   if(e.st<=0){e.st=0;e.state='chase';e.cd=F[e.D.family].cd||4.8;perform(e,p,w);}
   return;
  }
  if(e.__s77Retreat>0){const step=Math.min(dt,e.__s77Retreat),a=e.__s77RetreatA||0;
   e.__s77Retreat=Math.max(0,e.__s77Retreat-dt);
   const x=e.x+Math.cos(a)*140*step,y=e.y+Math.sin(a)*140*step;
   if(w.inside(x,y,10)){e.x=x;e.y=y;}e.walk+=dt*25;return;
  }
  if(e.state!=='chase')e.state='chase';
  e.cd=(e.cd??3)-dt;e.cd2=(e.cd2??2)-dt;
  const f=e.D.family,d=Math.hypot(e.x-p.x,e.y-p.y);
  if(f==='leaf'&&e.cd2<=0){e.cd2=2.2;
   for(const a of w.enemies)if(a!==e&&active(a)&&a.D.family==='leaf'&&Math.hypot(a.x-e.x,a.y-e.y)<85)a.colonyBoostT=Math.max(a.colonyBoostT||0,1.5);
  }
  if(e.cd<=0&&d<(f==='jaw'?152:f==='weave'?190:110)&&w.tele.length<55){
   const delay=f==='army'?.95:f==='jaw'?.75:f==='fire'?.9:.85;
   wind(e,w,p,f,delay,f==='jaw'?'line':'circle',f==='jaw'?135:f==='weave'?42:64,f==='jaw'?28:15);
   return;
  }
  if(d>74&&f!=='jaw')e.steer(dt,p.x,p.y,e.spd);
  else if(d<36&&f==='weave')e.steer(dt,e.x-(p.x-e.x),e.y-(p.y-e.y),e.spd*.7);
  else e.melee(dt,p,e.r+p.r+4,e.spd);
 }
 for(const f of Object.keys(F))Enemy.prototype['ai_'+id(f)]=function(dt,p,w){superAI(this,dt,p,w);};
 const originalHurt=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,k,o){
  if(owner(this)&&active(this)){
   k*=.34;
   if(this.D.family==='leaf'&&!['poison','corrode'].includes(o?.src)&&Number.isFinite(a)&&Math.abs(angDiff(this.face,a+Math.PI))<1.05){
    d*=.45;stats.shieldBlocks++;this.__s77ShieldFlash=.25;
    effects(()=>FX.ring(this.x,this.y,this.r*1.8,'#b9da78',.2,1));
   }
  }
  return originalHurt.call(this,d,a,k,o||{});
 };
 const originalDie=Enemy.prototype.die;
 Enemy.prototype.die=function(o){
  const was=this.dead,sc=current();const out=originalDie.call(this,o);
  if(!was&&this.dead&&owner(this)&&sc?.world){
   sc.shardsRun=(sc.shardsRun||0)+2;stats.deaths++;
   effects(()=>{FX.ring(this.x,this.y,45,F[this.D.family].c,.4,2);FX.text(this.x,this.y-24,'초병정 격파 +갑각 2',F[this.D.family].c,true)});
  }
  return out;
 };
 const originalDraw=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){originalDraw.call(this,c);
  if(!owner(this)||this.dead||this.spawnT>0)return;
  const f=F[this.D.family],x=Math.round(this.x),y=Math.round(this.y-this.r-11);
  c.save();c.strokeStyle=f.c;c.lineWidth=1;c.globalAlpha=.55;
  c.beginPath();c.ellipse(x,this.y,this.r+6,(this.r+6)*.65,0,0,TAU);c.stroke();
  c.globalAlpha=1;c.fillStyle='#130f17';c.fillRect(x-18,y-7,36,4);
  c.fillStyle=f.c;c.fillRect(x-17,y-6,Math.max(1,Math.round(34*cap(this.hp/this.maxhp,0,1))),2);
  if(this.state==='s77_wind'){c.strokeStyle='#ffefcb';c.beginPath();c.arc(x,this.y,this.r+10,-Math.PI/2,-Math.PI/2+2*Math.PI*(1-cap(this.st/1.2,0,1)));c.stroke();}
  if(this.__s77ShieldFlash>0){this.__s77ShieldFlash=Math.max(0,this.__s77ShieldFlash-.016);c.globalAlpha=.8;c.strokeStyle='#d9f3a8';c.beginPath();c.arc(x,this.y,this.r+9,this.face-1.05,this.face+1.05);c.stroke();}
  c.restore();
 };
 const scProto=RunScene.prototype,enter0=scProto.enterNode,spawn0=scProto.spawnEnemy;
 scProto.enterNode=function(n,opts){
  // Reset BEFORE the original encounter populates the new world.
  this.__s77Count=0;this.__s77Announced=false;
  const r=enter0.call(this,n,opts);
  this.__s77Count=Math.max(this.__s77Count,this.world?.enemies?.filter(e=>owner(e)).length||0);
  return r;};
 function candidate(sc,type){
  if(sc.__s77Escort||sc.training||sc.cleared||sc.node?.type!=='combat'||sc.layer<3||sc.roomFactionCurve!==1)return false;
  const m=/^(leaf|jaw|weave|fire|army)_(soldier|commander)$/.exec(type||'');
  if(!m||!ENEMY[id(m[1])]||sc.roomFamily!==m[1]||sc.world.enemies.length>=(sc.cap||50)-1)return false;
  const count=sc.world.enemies.filter(e=>owner(e)&&!e.dead).length;
  if(count>=LIMIT||(sc.__s77Count||0)>=LIMIT)return false;
  // Rare seeded encounter: 10-15% of commander slots or 4% soldier slots;
  // NEVER early rooms or bosses. Combining room seed and encounter sequence avoids
  // a per-frame Math.random() roll. No guaranteed early-game super spawns.
  const seed=(sc.node.seed||0)|0,sequence=(sc.spawned||0)*47+(sc.roomKills||0)*3+sc.world.enemies.length;
  const h=Math.imul((seed^Math.imul(sequence+1,2654435761))|0,1597334677)>>>0;
  return h%1000<(m[2]==='commander'?135:40);
 }
 scProto.spawnEnemy=function(type,x,y){
  const activeCount=this.world?.enemies?.filter(e=>owner(e)&&!e.dead).length||0;
  if(ENEMY[type]?.superElite&&((this.__s77Count||0)>=LIMIT||activeCount>=LIMIT)){
   type=ENEMY[type].family+'_soldier';stats.suppressed++;
  }
  const upgrade=candidate(this,type);
  if(upgrade)type=type.split('_')[0]+'_super';
  const e=spawn0.call(this,type,x,y);
  if(e&&owner(e)){
   this.__s77Count=(this.__s77Count||0)+1;stats.spawned++;
   if(!this.__s77Announced){this.__s77Announced=true;
    effects(()=>{HUD.say('군체 초대형 병정',F[e.D.family].c,F[e.D.family].tip);Sfx.play('roar')});}
  }
  return e;
 };
 const tick0=scProto.update;
 scProto.update=function(dt){const r=tick0.call(this,dt),w=this.world,p=this.player;
  if(!w||!p||this.cleared||!this.node||UI.active)return r;
  const t=cap(dt||0,0,.05),zones=w.__s77Webs||[];
  for(let i=zones.length-1;i>=0;i--){const z=zones[i];z.t-=t;if(z.t<=0){zones.splice(i,1);continue;}
   if(p.dashT<=0&&Math.hypot(p.x-z.x,(p.y-z.y)/.75)<z.r){
    if((p.tangleT||0)<.2)stats.weaveTouches++;
    p.tangleT=Math.max(p.tangleT||0,.47);
   }
  }
  return r;
 };
 const bg0=scProto.drawBack;
 scProto.drawBack=function(c){bg0&&bg0.call(this,c);
  const zones=this.world?.__s77Webs||[];if(!zones.length)return;
  c.save();for(const z of zones){const a=cap(z.t/.8,0,1);
   c.globalAlpha=.2*a;c.fillStyle='#8cffe5';c.beginPath();c.ellipse(z.x,z.y,z.r,z.r*.75,0,0,Math.PI*2);c.fill();
   c.globalAlpha=.62*a;c.strokeStyle='#c0ffeb';c.lineWidth=1;
   for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(z.x,z.y);c.lineTo(z.x+Math.cos(a)*z.r,z.y+Math.sin(a)*z.r*.75);c.stroke();}
  }c.restore();};
 const capture0=RunState.capture,restore0=RunState.restore;
 RunState.capture=function(sc){const q=capture0.call(this,sc),w=sc.world;
  q.azSuper77={version:1,slots:cap(sc.__s77Count||0,0,LIMIT),
   webs:(w.__s77Webs||[]).slice(0,4).map(z=>({x:z.x,y:z.y,r:z.r,t:z.t}))};return q;};
 RunState.restore=function(sc,q){const ok=restore0.call(this,sc,q);if(!ok)return false;
  const w=sc.world,data=q?.azSuper77,valid=z=>z&&Number.isFinite(z.x)&&Number.isFinite(z.y)&&Number.isFinite(z.r)&&Number.isFinite(z.t);
  w.__s77Webs=Array.isArray(data?.webs)?data.webs.filter(valid).slice(0,4).map(z=>({x:cap(z.x,0,640),y:cap(z.y,0,360),r:cap(z.r,8,55),t:cap(z.t,0,7)})):[];
  sc.__s77Count=Math.max(w.enemies.filter(e=>owner(e)).length,cap(data?.slots||0,0,LIMIT));
  // The base loader cancels all telegraph callbacks. Cancel any v7.7 windup too:
  // a restored elite must re-telegraph before its next damage event.
  for(const e of w.enemies)if(owner(e)){
   if(e.state==='s77_wind'){e.state='chase';e.st=0;e.cd=Math.max(1.15,e.cd||0);e.__s77Action='';}
   if(e.__s77Retreat>0)e.__s77Retreat=0;
  }
  sc.__s77Announced=sc.__s77Count>0;stats.restores++;return true;
 };
 window.__AZ_SUPER77={version:'7.7',roster:F,stats,limit:LIMIT,candidate,perform};
})();
