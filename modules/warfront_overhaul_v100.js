'use strict';
/* ANT//ZERO v10.0 — Five-front battlefield overhaul.
 *
 * A single focused system: every expedition front now owns one large, readable
 * battlefield event. Events use warning -> action -> recovery timing, deterministic
 * room seeds, bounded effects, faction-aware behaviour, mastery rewards and live
 * checkpoint persistence. No actor art or canonical boss pattern is replaced.
 */
(function(){
 const FRONT={
  origin:{title:'굴착층 붕괴',short:'붕괴 낙석',color:'#f2c15a',warn:1.15,active:.62,recover:.55,period:17,
   desc:'금빛 파열 원 밖으로 이동하세요 · 낙석은 적도 기절시킵니다'},
  fungal:{title:'균사 포자 개화',short:'포자 개화',color:'#b9ff72',warn:1.25,active:4.2,recover:.55,period:20,
   desc:'맥동하는 포자 군락을 벗어나세요 · 대시는 포자 피해를 무시합니다'},
  war:{title:'왕실 교차사격',short:'교차사격',color:'#ff829a',warn:1.05,active:1.5,recover:.55,period:18,
   desc:'교차 예고선의 사각으로 피하세요 · 군체별 탄종이 달라집니다'},
  flood:{title:'검은 수맥 해일',short:'수맥 해일',color:'#6fe4e3',warn:1.2,active:1.85,recover:.62,period:19,
   desc:'흰 포말을 대시로 관통하세요 · 해류가 모든 개체를 밀어냅니다'},
  ancient:{title:'고대 왕령 격자',short:'왕령 격자',color:'#eacb84',warn:1.32,active:1.35,recover:.72,period:21,
   desc:'룬 연결선에서 벗어나세요 · 세 차례 순차 맥동합니다'}
 };
 const FAMILY={
  leaf:{color:'#b9da78',mark:'방진 공명'},jaw:{color:'#f3aa7f',mark:'덫턱 공명'},
  weave:{color:'#83e6c4',mark:'실샘 공명'},fire:{color:'#ff9970',mark:'독샘 공명'},
  army:{color:'#e1c29d',mark:'행군 공명'}
 };
 const stats={rooms:0,events:0,dodges:0,hits:0,rewards:0,restores:0,
  origin:0,fungal:0,war:0,flood:0,ancient:0,peakProjectiles:0};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
 const safe=fn=>{try{return fn()}catch(_){} };
 const eligible=s=>!!(s instanceof RunScene&&!s.training&&!s.done&&!s.cleared&&s.world&&
  ['combat','elite','midboss','boss'].includes(s.node?.type)&&FRONT[s.campaign]);
 const reduced=()=>!!Save.data?.opt?.reducedMotion;
 const quality=()=>cap(window.__AZ_JUICE_PERF?.quality??2,0,2);
 const hash=(seed,n)=>Math.imul(((seed|0)^Math.imul((n|0)+1,0x45d9f3b))|0,0x27d4eb2d)>>>0;
 const rngFor=s=>mulberry32(hash((s.node?.seed||0)^0x100a71,s.__az100?.serial||0));
 const family=s=>FAMILY[s.roomFamily]||FAMILY.leaf;
 const pointLine=(x,y,o)=>{
  const dx=Math.cos(o.a),dy=Math.sin(o.a),px=x-o.x,py=y-o.y;
  const along=cap(px*dx+py*dy,-(o.len||520)/2,(o.len||520)/2);
  return Math.hypot(x-(o.x+dx*along),y-(o.y+dy*along));
 };
 const pointSeg=(x,y,a,b)=>{
  const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1,t=cap(((x-a.x)*dx+(y-a.y)*dy)/l,0,1);
  return Math.hypot(x-(a.x+dx*t),y-(a.y+dy*t));
 };
 const hurt=(s,d,x,y)=>{
  if(s.player.dashT>0||s.noHurt)return false;
  const amount=s.campaign==='fungal'?frontAcidDamage(d,'acid',Save.data):
   s.campaign==='ancient'?frontPulseDamage(d,'ancient',Save.data):d;
  if(!s.player.hurt(amount,x,y))return false;
  const q=s.__az100;if(q&&!q.hit){q.hit=true;stats.hits++;}
  return true;
 };
 function validPoint(w,x,y,r){return w.inside(x,y,r+7)&&
  !w.obstacles.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+r+7)}
 function roomPoint(s,rng,r=24){
  const w=s.world;
  for(let i=0;i<80;i++){
   const x=82+rng()*476,y=92+rng()*212;
   if(validPoint(w,x,y,r)&&Math.hypot(x-s.player.x,y-s.player.y)>42)return{x,y,r};
  }
  return{x:320+(rng()-.5)*160,y:185+(rng()-.5)*70,r};
 }
 function idleState(s){
  const first=5.8+hash(s.node?.seed||0,3)%32/10;
  return {version:1,front:s.campaign,phase:'idle',t:0,cd:first,serial:0,hit:false,
   dodges:0,marks:[],dir:1,step:0,tick:0,rewarded:false};
 }
 function begin(s){
  const q=s.__az100,p=FRONT[s.campaign],rng=rngFor(s),f=family(s);
  q.front=s.campaign;q.phase='warn';q.t=0;q.hit=false;q.step=0;q.tick=0;q.serial++;
  q.marks=[];q.dir=rng()<.5?-1:1;
  if(s.campaign==='origin'){
   const count=s.layer>=4?5:4;
   for(let i=0;i<count;i++)q.marks.push(roomPoint(s,rng,18+rng()*6));
  }else if(s.campaign==='fungal'){
   for(let i=0;i<3;i++){const m=roomPoint(s,rng,27+rng()*5);m.phase=rng()*2;q.marks.push(m);}
  }else if(s.campaign==='war'){
   const a=(rng()-.5)*.8;
   q.marks=[{x:320,y:188,a,len:570,w:27},{x:320,y:188,a:a+Math.PI/2,len:390,w:25}];
  }else if(s.campaign==='flood'){
   q.marks=[{x:q.dir>0?42:598,y:190,a:q.dir>0?0:Math.PI,len:540,w:22}];
  }else{
   const a=rng()*TAU,rx=110,ry=72;
   for(let i=0;i<3;i++){const z=a+i*TAU/3;q.marks.push({x:320+Math.cos(z)*rx,y:188+Math.sin(z)*ry,r:18});}
  }
  stats.events++;stats[s.campaign]++;
  safe(()=>{HUD.say(p.title,p.color,`${p.desc} · ${ANT_COLONIES[s.roomFamily]?.name||'군체'} ${f.mark}`);Sfx.play('warn')});
 }
 function originImpact(s,q){
  for(const m of q.marks){
   if(Math.hypot(s.player.x-m.x,(s.player.y-m.y)/.74)<m.r+s.player.r)hurt(s,7+s.layer,m.x,m.y);
   for(const e of s.world.enemies){if(e.dead||e.spawnT>0)continue;
    if(Math.hypot(e.x-m.x,(e.y-m.y)/.74)<m.r+e.r){e.stun=Math.max(e.stun||0,.72);e.__az100Dust=.45;}}
   safe(()=>{FX.ring(m.x,m.y,m.r+10,FRONT.origin.color,.38,2);FX.burst(m.x,m.y,7,['#f2c15a','#8a6038','#3d291c'],68,.5,2,{g:70})});
  }
  safe(()=>{FX.shake=Math.max(FX.shake,4);Sfx.play('slam')});
 }
 function fungalTick(s,q,dt){
  q.tick-=dt;if(q.tick>0)return;q.tick=.72;
  const f=s.roomFamily;
  for(const m of q.marks){
   if(Math.hypot(s.player.x-m.x,(s.player.y-m.y)/.78)<m.r+s.player.r){
    if(hurt(s,3.5+s.layer*.55,m.x,m.y)){s.player.venomT=Math.max(s.player.venomT||0,1.25);s.player.tangleT=Math.max(s.player.tangleT||0,.28);}
   }
   for(const e of s.world.enemies){if(e.dead||e.spawnT>0||Math.hypot(e.x-m.x,e.y-m.y)>m.r+e.r)continue;
    if(['leaf','weave'].includes(e.D?.family))e.colonyBoostT=Math.max(e.colonyBoostT||0,1.05);
   }
  }
 }
 function warVolley(s,q){
  const w=s.world,p=FRONT.war,f=s.roomFamily,fc=family(s).color;
  if(w.projs.length>164)return;
  for(const lane of q.marks){
   const a=lane.a+(q.step%2?Math.PI:0),nx=-Math.sin(a),ny=Math.cos(a),dx=Math.cos(a),dy=Math.sin(a);
   for(let i=-2;i<=2;i++){
    const offset=i*18+(q.step%2?9:0),x=lane.x-dx*265+nx*offset,y=lane.y-dy*265+ny*offset;
    w.projs.push(new Projectile(x,y,a,175+(f==='army'?35:0),{team:'e',dmg:6+s.layer*.72,
     col:fc,life:3.1,r:f==='jaw'?3.7:2.8,big:f==='jaw',poison:f==='fire',tangle:f==='weave'?.45:0}));
   }
  }
  stats.peakProjectiles=Math.max(stats.peakProjectiles,w.projs.length);
  safe(()=>{FX.shake=Math.max(FX.shake,1.7);Sfx.play(q.step===1?'spit':'dash')});
 }
 function floodTick(s,q,dt){
  const u=cap(q.t/FRONT.flood.active,0,1),x=q.dir>0?44+552*u:596-552*u,p=s.player,w=s.world;
  const push=q.dir*34*dt;
  p.x+=push;w.constrain(p);
  for(const e of w.enemies){if(e.dead||e.spawnT>0)continue;e.x+=push*.46;w.constrain(e);}
  if(q.step===0&&Math.abs(p.x-x)<p.r+11){
   q.step=1;
   if(p.dashT<=0){hurt(s,7+s.layer,x,p.y);p.tangleT=Math.max(p.tangleT||0,.55);}
   safe(()=>FX.ring(p.x,p.y,20,FRONT.flood.color,.3,2));
  }
 }
 function ancientPulse(s,q){
  const p=s.player,n=q.marks,threshold=9+p.r;
  let struck=n.some(m=>Math.hypot(p.x-m.x,(p.y-m.y)/.75)<m.r+p.r);
  if(!struck)for(let i=0;i<n.length;i++)if(pointSeg(p.x,p.y,n[i],n[(i+1)%n.length])<threshold){struck=true;break;}
  if(struck)hurt(s,7.5+s.layer,n[q.step%3].x,n[q.step%3].y);
  for(const e of s.world.enemies){if(e.dead||e.spawnT>0)continue;
   if((e.D?.rankNoble||e.D?.rankGeneral||e.D?.rankMidboss)&&n.some(m=>Math.hypot(e.x-m.x,e.y-m.y)<m.r+e.r+8))e.colonyBoostT=Math.max(e.colonyBoostT||0,1.2);
  }
  const m=n[q.step%3];safe(()=>{FX.ring(m.x,m.y,42,FRONT.ancient.color,.38,3);Sfx.play('acid')});
 }
 function enterActive(s,q){
  q.phase='active';q.t=0;q.step=0;q.tick=0;
  if(s.campaign==='origin')originImpact(s,q);
  if(s.campaign==='war'){
   for(const lane of q.marks)if(pointLine(s.player.x,s.player.y,lane)<lane.w*.5+s.player.r)hurt(s,7+s.layer,lane.x,lane.y);
   warVolley(s,q);q.step=1;
  }
  safe(()=>Sfx.play(s.campaign==='flood'?'dash':s.campaign==='fungal'?'egg':'slam'));
 }
 function finishEvent(s,q){
  if(!q.hit){q.dodges=(q.dodges||0)+1;s.__az100Dodges=(s.__az100Dodges||0)+1;stats.dodges++;
   safe(()=>FX.text(s.player.x,s.player.y-27,'전장 회피',FRONT[s.campaign].color,true));}
  q.phase='idle';q.t=0;q.hit=false;q.marks=[];
  q.cd=FRONT[s.campaign].period+(hash(s.node?.seed||0,q.serial)%50)/10;
 }
 function tick(s,dt){
  if(!eligible(s))return;
  const q=s.__az100||(s.__az100=idleState(s)),p=FRONT[s.campaign];
  if(q.front!==s.campaign)s.__az100=idleState(s);
  const st=s.__az100;
  if(st.phase==='idle'){st.cd-=dt;if(st.cd<=0)begin(s);return;}
  st.t+=dt;
  if(st.phase==='warn'){if(st.t>=p.warn)enterActive(s,st);return;}
  if(st.phase==='active'){
   if(s.campaign==='fungal')fungalTick(s,st,dt);
   else if(s.campaign==='war'){
    const wanted=1+Math.floor(st.t/.39);
    while(st.step<Math.min(4,wanted)){warVolley(s,st);st.step++;}
   }else if(s.campaign==='flood')floodTick(s,st,dt);
   else if(s.campaign==='ancient'){
    const wanted=Math.min(3,1+Math.floor(st.t/.42));
    while(st.step<wanted){ancientPulse(s,st);st.step++;}
   }
   if(st.t>=p.active){st.phase='recover';st.t=0;}return;
  }
  if(st.phase==='recover'&&st.t>=p.recover)finishEvent(s,st);
 }
 function ellipse(c,x,y,rx,ry,fill,stroke,alpha=1){
  c.save();c.globalAlpha=alpha;if(fill){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.stroke()}c.restore();
 }
 function drawAmbient(c,s,front){
  const w=s.world,t=w.t,rm=reduced(),q=quality(),count=q===0?6:q===1?10:15,col=FRONT[front].color;
  c.save();
  if(front==='fungal'){
   c.globalAlpha=.05;c.fillStyle=col;c.fillRect(0,72,640,288);
  }else if(front==='war'){
   c.globalAlpha=.045;c.fillStyle='#ff4668';c.fillRect(0,72,640,288);
  }else if(front==='flood'){
   c.globalAlpha=.08;c.fillStyle='#28758c';c.fillRect(0,260,640,100);
   c.globalAlpha=.12;c.strokeStyle=col;for(let i=0;i<4;i++){c.beginPath();c.moveTo(0,278+i*18);for(let x=0;x<=640;x+=32)c.lineTo(x,278+i*18+Math.sin(x*.035+(rm?0:t*.7)+i)*3);c.stroke()}
  }else if(front==='ancient'){
   c.globalAlpha=.07;c.strokeStyle=col;for(let i=0;i<3;i++){c.beginPath();c.arc(320,188,68+i*34,0,TAU);c.stroke()}
  }
  for(let i=0;i<count;i++){
   const h=hash(w.seed||0,i+17),phase=(h%1000)/1000,x=(h>>>10)%640;
   let y=(phase*340+(rm?0:t*(front==='flood'?11:front==='origin'?17:7)))%340+14;
   const drift=rm?0:Math.sin(t*.7+i)*8;
   c.globalAlpha=.14+(i%3)*.06;c.fillStyle=i%4===0?'#fff4cf':col;
   if(front==='flood')c.fillRect(Math.round((x+t*12)%650-5),Math.round(352-y),3,1);
   else if(front==='war')c.fillRect(Math.round(x+drift),Math.round(354-y),1,2);
   else c.fillRect(Math.round(x+drift),Math.round(354-y),i%5===0?2:1,i%5===0?2:1);
  }
  c.restore();
 }
 function drawEventBack(c,s){
  const q=s.__az100;if(!q||q.phase==='idle'||!q.marks?.length)return;
  const p=FRONT[s.campaign],warn=q.phase==='warn',active=q.phase==='active',pulse=.62+.2*Math.sin(G.time*9),u=warn?cap(q.t/p.warn,0,1):1;
  c.save();
  if(s.campaign==='origin')for(const m of q.marks){
   ellipse(c,m.x,m.y,m.r*(.68+.32*u),m.r*.72*(.68+.32*u),warn?'rgba(242,193,90,.08)':'rgba(70,44,24,.24)',p.color,warn?.45*pulse:.35);
   c.globalAlpha=.55;for(let i=0;i<6;i++){const a=i*TAU/6+(m.x%9)*.1;c.fillStyle=i%2?'#f2c15a':'#6f4929';c.fillRect(Math.round(m.x+Math.cos(a)*m.r*.65),Math.round(m.y+Math.sin(a)*m.r*.45),2,2)}
  }else if(s.campaign==='fungal')for(const m of q.marks){
   const grow=warn?.55+.45*u:1;ellipse(c,m.x,m.y,m.r*grow,m.r*.76*grow,active?'rgba(174,255,100,.16)':'rgba(174,255,100,.06)',p.color,active?.62:.36*pulse);
   c.globalAlpha=active?.65:.35;for(let i=0;i<9;i++){const a=i*TAU/9+m.phase;c.fillStyle=i%3?'#b9ff72':'#f1ffc8';c.fillRect(Math.round(m.x+Math.cos(a+G.time*.15)*m.r*.58),Math.round(m.y+Math.sin(a+G.time*.15)*m.r*.43),2,2)}
  }else if(s.campaign==='war')for(const lane of q.marks){
   c.translate(lane.x,lane.y);c.rotate(lane.a);c.globalAlpha=warn?.18+.3*u:.22;c.fillStyle=p.color;c.fillRect(-lane.len/2,-lane.w/2,lane.len,lane.w);c.globalAlpha=.72;c.fillStyle='#fff0bf';c.fillRect(-lane.len/2,-1,lane.len,2);c.setTransform(1,0,0,1,0,0);
  }else if(s.campaign==='flood'){
   const x=warn?(q.dir>0?44:596):(q.dir>0?44+552*cap(q.t/p.active,0,1):596-552*cap(q.t/p.active,0,1));
   c.globalAlpha=warn?.18+.22*u:.35;c.fillStyle=p.color;c.fillRect(Math.round(x-11),76,22,264);c.globalAlpha=.8;
   for(let y=88;y<332;y+=13){c.fillStyle=(y/13|0)%2?'#e9ffff':'#88edf2';c.fillRect(Math.round(x-9+Math.sin(y*.1+G.time*4)*4),y,5,2)}
  }else{
   for(let i=0;i<q.marks.length;i++){const a=q.marks[i],b=q.marks[(i+1)%q.marks.length];
    c.globalAlpha=warn?.18+.32*u:active?.58:.24;c.strokeStyle=p.color;c.lineWidth=active?3:2;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
    ellipse(c,a.x,a.y,a.r*(.7+.3*u),a.r*.75*(.7+.3*u),active?'rgba(234,203,132,.18)':null,'#fff0b1',.65);
   }
  }
  c.restore();
 }
 function drawFrontFx(c,s){
  const q=s.__az100;if(!q||q.phase==='idle')return;
  const p=FRONT[s.campaign],total=q.phase==='warn'?p.warn:q.phase==='active'?p.active:p.recover;
  const u=cap(q.t/total,0,1),f=family(s);
  c.save();c.globalAlpha=.92;c.fillStyle='#100c14';c.fillRect(246,76,148,15);
  c.fillStyle=p.color;c.fillRect(248,78,144*(q.phase==='warn'?u:1-u),3);
  c.font='10px "Do Hyeon",sans-serif';c.textAlign='center';c.fillStyle='#fff4dd';
  c.fillText(`${p.short} · ${q.phase==='warn'?'예고':q.phase==='active'?'발동':'회복'}`,320,89);
  c.fillStyle=f.color;c.fillRect(250,93,140,1);c.restore();
 }
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const r=enter0.apply(this,arguments);
  this.__az100=idleState(this);this.__az100Dodges=0;this.__az100Rewarded=false;
  if(['combat','elite','midboss','boss'].includes(n?.type)&&!this.training){stats.rooms++;
   safe(()=>HUD.say('전장 변이 · '+FRONT[this.campaign].short,FRONT[this.campaign].color,FRONT[this.campaign].desc));}
  return r;
 };
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const before=this.clock||0,w=this.world,r=update0.apply(this,arguments);
  if(this.world===w&&this.clock>before)tick(this,cap(this.clock-before,0,.05));return r;
 };
 const back0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){if(back0)back0.apply(this,arguments);
  if(!this.world||!FRONT[this.campaign]||this.training)return;
  drawAmbient(c,this,this.campaign);drawEventBack(c,this);
 };
 const front0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(c){if(front0)front0.apply(this,arguments);
  if(this.world&&FRONT[this.campaign]&&!this.training)drawFrontFx(c,this);
 };
 const objective0=RunScene.prototype.objective;
 RunScene.prototype.objective=function(){const base=objective0.apply(this,arguments),q=this.__az100;
  if(!eligible(this)||!q||q.phase==='idle')return base;
  return `${base} · 전장 ${FRONT[this.campaign].short} ${q.phase==='warn'?'예고':q.phase==='active'?'발동':'회복'}`;
 };
 const clear0=RunScene.prototype.clearRoom;
 RunScene.prototype.clearRoom=function(){const award=eligible(this)&&!this.__az100Rewarded&&(this.__az100Dodges||0)>=2;
  const dodges=this.__az100Dodges||0;if(award){this.__az100Rewarded=true;const resin=10+dodges*5,shard=dodges>=3?1:0;
   this.resinRun=(this.resinRun||0)+resin;this.shardsRun=(this.shardsRun||0)+shard;stats.rewards++;
   safe(()=>HUD.say('전장 지배 보상','#fff0a8',`대형 기믹 ${dodges}회 회피 · 수액 +${resin}${shard?' · 갑각 +1':''}`));
  }
  return clear0.apply(this,arguments);
 };
 const capture0=RunState.capture,restore0=RunState.restore;
 RunState.capture=function(s){const data=capture0.apply(this,arguments),q=s.__az100;
  if(q)data.azWarfront100={version:1,front:q.front,phase:q.phase,t:q.t,cd:q.cd,serial:q.serial,hit:!!q.hit,
   dodges:q.dodges||0,dir:q.dir||1,step:q.step||0,tick:q.tick||0,rewarded:!!s.__az100Rewarded,
   roomDodges:s.__az100Dodges||0,marks:(q.marks||[]).slice(0,6).map(m=>({x:m.x,y:m.y,r:m.r||0,a:m.a||0,len:m.len||0,w:m.w||0,phase:m.phase||0}))};
  return data;
 };
 RunState.restore=function(s,data){const ok=restore0.apply(this,arguments);if(!ok)return false;
  const a=data?.azWarfront100,p=FRONT[s.campaign];
  if(a&&a.version===1&&a.front===s.campaign&&p&&['idle','warn','active','recover'].includes(a.phase)){
   const finite=n=>Number.isFinite(n),marks=Array.isArray(a.marks)?a.marks.filter(m=>m&&finite(m.x)&&finite(m.y)).slice(0,6):[];
   s.__az100={version:1,front:s.campaign,phase:a.phase,t:cap(a.t,0,8),cd:cap(a.cd,0,40),serial:cap(a.serial,0,99999)|0,
    hit:!!a.hit,dodges:cap(a.dodges,0,99)|0,dir:a.dir<0?-1:1,step:cap(a.step,0,8)|0,tick:cap(a.tick,0,2),rewarded:!!a.rewarded,
    marks:marks.map(m=>({x:cap(m.x,0,640),y:cap(m.y,0,360),r:cap(m.r,0,60),a:finite(m.a)?m.a:0,len:cap(m.len,0,640),w:cap(m.w,0,60),phase:finite(m.phase)?m.phase:0}))};
   s.__az100Dodges=cap(a.roomDodges,0,99)|0;s.__az100Rewarded=!!a.rewarded;stats.restores++;
  }else{s.__az100=idleState(s);s.__az100Dodges=0;s.__az100Rewarded=false;}
  return true;
 };
 window.__AZ_WARFRONT100={version:'10.0',FRONT,FAMILY,stats,eligible,begin,tick};
})();
