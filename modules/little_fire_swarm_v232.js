'use strict';
/* ANT//ZERO v23.2 — little-fire offshoot inside the authored blast expedition. */
(function(){
 const VERSION='23.2-little-fire-swarm',TYPE='blast_micro',COL='#ff8e4f',MAX=12;
 const stats={packs:0,spawns:0,warnings:0,detonations:0,chains:0,queenWaves:0,restores:0};
 const base=ENEMY.blast_grunt,art=SPEC.blast_grunt;
 if(!base||!art||!window.__AZ_EX1_210?.ids.includes('blast'))throw Error('v23.2 requires Claude EX1 blast lineage');
 const blast=window.AZ_EX_DATA.colonies.blast,board=window.__AZ_TARGET200.boardOptions.find(o=>o.id==='blast');
 blast.tag+=' · 작은불개미 포위 분파';blast.lore+=' 작은불개미 분파는 낮은 체구로 측면을 에워싸고, 앞선 개체의 폭발을 뒤따르는 경고 신호로 사용한다.';
 if(board)board.desc+=` · 작은불개미 분파: 측면 포위와 예고 후 연쇄 자폭`;
 SPEC[TYPE]={...art,L:Math.max(13,Math.round((art.L||18)*.68)),head:(art.head||1)*.82,abd:(art.abd||1)*.83,mand:(art.mand||1)*.84};
 ENEMY[TYPE]={...base,name:'작은불개미 자폭 척후',hp:15,spd:87,dmg:9,r:3.5,xp:5,res:[0,1],spr:'blast_grunt',family:'blast',caste:'grunt',exFamily:'blast',exDeath:null,eliteGate:false,exRare:false,rar:'폭발개미 군체 · 작은불개미 분파'};
 const active=s=>s instanceof RunScene&&!s.training&&['blast','little_fire'].includes(s.target)&&!s.done&&s.world&&s.node;
 const count=w=>w.enemies.filter(e=>!e.dead&&e.type===TYPE).length;
 function startFuse(e,w,delay=.68,chain=0){if(e.dead||e.spawnT>0||e.state==='micro_fuse'||w.tele.length>=8)return false;
  e.state='micro_fuse';e.st=delay;e.__azMicroChain=chain;e.vx=e.vy=0;
  w.tele.push({kind:'circle',owner:e,x:e.x,y:e.y,r:25,t:0,dur:delay,col:COL,azMicro232:true});stats.warnings++;Sfx.play('warn');return true;
 }
 function detonate(e,p,w){if(e.dead)return;e.__noDeathFx=true;const x=e.x,y=e.y,chain=e.__azMicroChain||0;
  FX.ring(x,y,26,COL,.38,2);FX.burst(x,y,13,[COL,'#ffd786','#fff1bd'],76,.36,2);FX.shake=Math.max(FX.shake||0,2.2);Sfx.play('slam');
  if(Math.hypot(p.x-x,p.y-y)<25+p.r&&p.dashT<=0)p.hurt(e.dmg,x,y);
  e.die({src:'micro_detonation'});stats.detonations++;
  if(chain<2)for(const ally of w.enemies){if(ally===e||ally.dead||ally.type!==TYPE||ally.spawnT>0||Math.hypot(ally.x-x,ally.y-y)>55)continue;if(startFuse(ally,w,.42,chain+1))stats.chains++}
 }
 Enemy.prototype['ai_'+TYPE]=function(dt,p,w){if(this.state==='micro_fuse'){this.st-=dt;this.lunge=.65+Math.sin(this.st*32)*.25;if(this.st<=0)detonate(this,p,w);return}
  this.cd=Math.max(0,(this.cd||0)-dt);const d=Math.hypot(p.x-this.x,p.y-this.y);
  if(d<33&&this.cd<=0&&startFuse(this,w))return;
  const side=this.__azMicroSide??(this.__azMicroSide=(Math.floor(this.x*3+this.y)%2?1:-1)),a=Math.atan2(p.y-this.y,p.x-this.x),tx=p.x+Math.cos(a+side*1.25)*24,ty=p.y+Math.sin(a+side*1.25)*19;
  this.steer(dt,tx,ty,this.spd*(d>50?1:.72));
 };
 function pack(s,amount,x,y,phase=0){if(!active(s)||s.cleared||s.won)return 0;const w=s.world,available=Math.min(MAX-count(w),Math.max(0,(s.cap||45)-w.enemies.length-3)),n=Math.min(amount,available);if(n<=0)return 0;
  const seed=((s.node.seed||0)^Math.imul((s.__azMicroSerial||0)+1,0x5a23b9)^phase*7919)|0,rng=mulberry32(seed);s.__azMicroSerial=(s.__azMicroSerial||0)+1;let made=0;
  for(let i=0;i<n;i++){const a=(i+.35)*TAU/n+rng()*.18,r=phase?40+rng()*12:73+rng()*23,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.72;
   if(!w.inside(px,py,10)||w.obstacles.some(o=>Math.hypot(px-o.x,py-o.y)<o.r+11))continue;
   const e=s.spawnEnemy(TYPE,px,py);if(!e)continue;e.spawnT=Math.max(e.spawnT||0,.65+i*.05);e.__azMicroSide=i%2?1:-1;made++;
   if(w.tele.length<8)w.tele.push({kind:'circle',owner:null,x:px,y:py,r:10,t:0,dur:e.spawnT,col:COL,azMicro232:true});
  }
  if(made){stats.packs++;stats.spawns+=made;HUD.say(phase?`작은불개미 · 모후의 ${phase}막 증원`:'작은불개미 · 포위 분대',COL,'작은 원형 경고를 보고 자폭 전에 제거하거나 거리를 벌리세요')}
  return made;
 }
 const node0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts={}){const out=node0.apply(this,arguments);if(active(this)){
   this.__azMicroWaveCd=8;this.__azMicroBossPhase=0;this.__azMicroSerial=0;
   if(this.target==='blast'&&['combat','elite','midboss'].includes(n.type)&&(!opts.resume||Save.data.run?.stage==='entry')){const made=pack(this,Math.min(6,3+Math.floor(n.layer/2)),this.world.B.cx,this.world.B.cy);if(made&&!opts.resume)this.snapshot('entry')}
  }return out};
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(rdt){const out=update0.apply(this,arguments);if(!active(this)||this.cleared||this.won||UI.active||FX.hitstop>0)return out;
  const dt=Math.min(.05,rdt*(this.timeScale||1));
  if(this.node.type==='combat'&&this.spawned<this.quota){this.__azMicroWaveCd=(this.__azMicroWaveCd??8)-dt;if(this.__azMicroWaveCd<=0){this.__azMicroWaveCd=13.5;pack(this,3+Math.min(2,Math.floor(this.layer/2)),this.world.B.cx,this.world.B.cy)}}
  else if(this.node.type==='boss'&&this.bossRef&&!this.bossRef.dead){const phase=Math.max(1,Math.min(3,this.bossRef.azPhase||this.bossRef.phase||1));
   if(phase>(this.__azMicroBossPhase||0)){this.__azMicroBossPhase=phase;stats.queenWaves++;pack(this,2+phase,this.bossRef.x,this.bossRef.y,phase);this.__azMicroWaveCd=phase===1?13:10}
   else{this.__azMicroWaveCd=(this.__azMicroWaveCd??12)-dt;if(this.__azMicroWaveCd<=0){this.__azMicroWaveCd=phase===3?10:13;pack(this,2+phase,this.bossRef.x,this.bossRef.y,phase)}}}
  return out};
 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){if(this.type!==TYPE)return draw0.apply(this,arguments);c.save();c.translate(this.x,this.y);c.scale(.67,.67);c.translate(-this.x,-this.y);const out=draw0.apply(this,arguments);c.restore();if(this.state==='micro_fuse'){c.save();c.globalAlpha=.45+.4*Math.sin((G.time||0)*28);c.fillStyle=COL;c.fillRect(Math.round(this.x-1),Math.round(this.y-this.r-8),3,2);c.restore()}return out};
 const capture0=RunState.capture;RunState.capture=function(s){const q=capture0.apply(this,arguments);if(active(s))q.globals.azMicro232={version:1,wave:Math.max(0,Math.min(40,s.__azMicroWaveCd||0)),phase:Math.max(0,Math.min(3,s.__azMicroBossPhase||0)),serial:Math.max(0,Math.min(9999,s.__azMicroSerial||0))};return q};
 const restore0=RunState.restore;RunState.restore=function(s,q){const ok=restore0.apply(this,arguments),v=q?.globals?.azMicro232;if(ok&&active(s)){if(v?.version===1){s.__azMicroWaveCd=Math.max(1,Math.min(40,Number(v.wave)||8));s.__azMicroBossPhase=Math.max(0,Math.min(3,Number(v.phase)||0));s.__azMicroSerial=Math.max(0,Math.min(9999,Number(v.serial)||0))}
   for(const e of s.world.enemies)if(e.type===TYPE&&e.state==='micro_fuse'){e.state='chase';e.st=0;e.cd=1.2}stats.restores++}return ok};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_MICRO232={version:VERSION,type:TYPE,stats,startFuse,detonate,pack,count};
})();
