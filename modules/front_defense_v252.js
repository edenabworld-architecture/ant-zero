'use strict';
/* ANT//ZERO 25.2 — active 23-colony territorial defense.
 * A three-wave battle inside the EXISTING native pixel combat renderer.
 * The mission is deliberately independent of normal expedition settlement,
 * loot and progression. A bounded live snapshot and settlement nonce prevent
 * replay/duplication after saving or reopening the game.
 */
(function(){
 const Front=window.__AZ_TERRITORY250,L=window.__AZ_LEGION251,DIP=window.__AZ_DIPLOMACY212;
 if(!Front||!L||!DIP)throw Error('Front Defense 25.2 requires territories, legions and diplomacy');
 const VERSION='25.2-active-front-defense',N=3,COL='#8debd1';
 const cap=(v,min,max)=>Math.max(min,Math.min(max,Number.isFinite(Number(v))?Number(v):min));
 const nint=(v,min,max)=>Math.floor(cap(v,min,max));
 const ids=()=>window.__AZ_TARGET200?.keys||[];
 const valid=id=>ids().includes(id),name=id=>window.__AZ_TARGET200?.nameOf(id)||id;
 const held=id=>valid(id)&&!!Front.secured(id);
 const family=id=>window.__AZ_TARGET200?.COLONIES?.[id]?.f||'army';
 const isType=key=>['shield','runner','sapper'].includes(key);
 const sum=s=>['shield','runner','sapper'].reduce((a,k)=>a+(s?.[k]||0),0);
 const stats={started:0,resumed:0,wins:0,losses:0,enemySpawned:0,fortHits:0,allyHits:0,checkpoints:0,settlements:0,opens:0};
 const defaultState=()=>({version:1,nextId:1,active:null,history:[]});
 function cleanActive(src){
  if(!src||src.version!==1||!valid(src.id)||!['jaw','spit','ram','lance'].includes(src.weapon)||!RunState.valid(src.live))return null;
  const g=src.g||src.allyCD||{},teams={};for(const k of ['shield','runner','sapper'])teams[k]=nint(src.units?.[k],0,6);
  if(sum(teams)>6)return null;
  return{version:1,id:src.id,nonce:String(src.nonce||'').slice(0,90),weapon:src.weapon,seed:nint(src.seed,1,2147483646),
   wave:nint(src.wave,1,N),remaining:nint(src.remaining,0,42),interlude:cap(src.interlude,0,8),fortHp:cap(src.fortHp,0,9999),fortMax:nint(src.fortMax,1,9999),
   kills:nint(src.kills,0,1000),elapsed:cap(src.elapsed,0,7200),phase:['spawn','fight','break'].includes(src.phase)?src.phase:'fight',
   spawnClock:cap(src.spawnClock,0,8),units:teams,readiness:nint(src.readiness,0,100),
   allyCD:{shield:cap(g.shield,0,12),runner:cap(g.runner,0,12),sapper:cap(g.sapper,0,12)},
   live:src.live};
 }
 function clean(v){const out=defaultState(),a=v&&typeof v==='object'&&!Array.isArray(v)?v:{};
  out.nextId=nint(a.nextId,1,999999999);out.active=cleanActive(a.active);
  out.history=Array.isArray(a.history)?a.history.filter(q=>q&&valid(q.id)&&typeof q.nonce==='string')
   .slice(0,24).map(q=>({nonce:q.nonce.slice(0,90),id:q.id,win:!!q.win,turn:nint(q.turn,0,999999),fort:nint(q.fort,0,9999)})):[];
  return out;
 }
 const def0=Save.def;Save.def=function(){const v=def0.apply(this,arguments);v.defense252=defaultState();return v};
 const load0=Save.load;Save.load=function(){const out=load0.apply(this,arguments);if(this.data)this.data.defense252=clean(this.data.defense252);return out};
 function data(){if(!Save.data)Save.data=Save.def();if(!Save.data.defense252)Save.data.defense252=defaultState();return Save.data.defense252}
 function eligible(id){return held(id)&&!data().active&&(!Save.data.run||!Save.validRun(Save.data.run))}
 function waveSize(s,w){const pressure=nint(Front.record(s.id).pressure,0,100),strength=sum(s.units);return nint(7+w*5+Math.floor(pressure/25)-Math.floor(strength/3),8,34)}
 function loadout(id){const s=L.sector(id);return{shield:s.shield,runner:s.runner,sapper:s.sapper}}
 function begin(id,weapon='jaw'){
  if(!eligible(id)||!['jaw','spit','ram','lance'].includes(weapon))return false;
  const d=data(),nonce=`${Front.data().turn}-${d.nextId++}-${id}`,units=loadout(id),c=Front.record(id);
  const mission={version:1,id,nonce,weapon,seed:((Front.data().turn*1103515245+d.nextId*7919+ids().indexOf(id)*1709)>>>0)||252,
   units,readiness:L.sector(id).readiness,fortMax:Math.round(190+c.fort*75+units.sapper*24+units.shield*12),
   fortHp:0,wave:1,remaining:0,interlude:3.2,phase:'break',spawnClock:0,kills:0,elapsed:0,allyCD:{shield:0,runner:0,sapper:0}};
  mission.fortHp=mission.fortMax;
  d.active={...mission,live:null};
  // No strategic progress or currency should be charged before the scene can be opened.
  if(!Save.save()){d.active=null;return false}
  stats.started++;UI.close();go(new DefenseScene(mission));return true;
 }
 function resume(){const s=data().active;if(!s||!held(s.id))return false;UI.close();go(new DefenseScene(s));return true}
 function fortDamage(sc,dmg,x,y){if(sc.done||sc.fortHp<=0)return;
  const shield=sc.units.shield,armor=Math.min(.47,shield*.065+(Front.record(sc.id).fort||0)*.035);
  const n=Math.max(1,Math.round(dmg*(1-armor)));
  sc.fortHp=Math.max(0,sc.fortHp-n);stats.fortHits++;FX.ring(x,y,15,'#ef8d79',.28,2);FX.text(x,y-23,n,'#ffa39b',false);
  if(sc.fortHp<=0)sc.finish(false);
 }
 function armyShot(sc,type){const units=sc.units[type];if(!units||sc.done)return;
  const stat={shield:{range:84,interval:1.12,damage:7,col:'#8ee9d7'},runner:{range:163,interval:.76,damage:5,col:'#a5caff'},sapper:{range:128,interval:1.75,damage:12,col:'#f5cb80'}}[type];
  const target=sc.world.enemies.filter(e=>!e.dead&&e.spawnT<=0&&Math.hypot(e.x-sc.fortX,e.y-sc.fortY)<stat.range)
   .sort((a,b)=>Math.hypot(a.x-sc.fortX,a.y-sc.fortY)-Math.hypot(b.x-sc.fortX,b.y-sc.fortY))[0];
  if(!target)return;
  // Each deployed company contributes an actual attack; no invented soldiers,
  // no new sprites, and no scaling beyond the existing six-unit sector cap.
  const shots=Math.min(3,units);for(let j=0;j<shots&&target&&!target.dead;j++){
   const dx=target.x-sc.fortX,dy=target.y-sc.fortY,ang=Math.atan2(dy,dx),damage=Math.round(stat.damage*(.72+sc.readiness/250));
   target.hurt(damage,ang,type==='shield'?58:32,{src:'legion252'});stats.allyHits++;
   FX.dir(sc.fortX,sc.fortY,ang,2,stat.col,type==='runner'?105:62,.15,.22);
  }
  sc.allyCD[type]=stat.interval;
 }
 function pickType(sc,index){const f=family(sc.id),has=k=>ENEMY[f+'_'+k]?(f+'_'+k):ENEMY[k]?k:'worker';
  if(sc.wave===1)return index%4===0?has('soldier'):has('worker');
  if(sc.wave===2)return index%3===0?has('soldier'):has('worker');
  if(index===0)return has('captain');
  return index%2===0?has('soldier'):has('worker');
 }
 function spawn(sc){if(sc.remaining<=0||sc.world.enemies.length>=38)return false;
  const wave=sc.wave,idx=waveSize(sc,wave)-sc.remaining;
  // Three major approach lanes with deliberate wave-to-wave direction change.
  const side=(wave+idx%3)%3,B=sc.world.B;
  const points=[{x:B.cx-B.rx*.66,y:B.cy-B.ry*.23},{x:B.cx+B.rx*.66,y:B.cy-B.ry*.23},{x:B.cx,y:B.cy+B.ry*.62}];
  const pt=points[side],e=sc.spawnEnemy(pickType(sc,idx),pt.x+(idx%4-1.5)*9,pt.y+(idx%3-1)*7);
  if(!e)return false;
  e.azDef252=true;e.azDefRole252=(idx%4===0||wave===3&&idx%5===0)?'breach':'assault';e.azFortCD252=1.0+idx*.047;
  e.azDefLane252=side;e.spawnT=Math.max(e.spawnT,.48);sc.remaining--;stats.enemySpawned++;return true;
 }
 class DefenseScene extends RunScene{
  constructor(mission){super({training:true,weapon:mission.weapon,hard:false,contract:'none',campaign:'origin'});this.initMission=mission}
  enter(){
   G.sc=this;FX.reset();const m=this.initMission;this.id=m.id;this.target=m.id;this.training=true;this.done=false;this.won=false;
   this.node={id:-252,type:'defense',layer:2,seed:m.seed,next:[],visited:true};this.layer=2;this.rmul=cap(1+Front.record(this.id).pressure/140,1,1.72);
   this.campaign='origin';this.contract='none';this.hard=false;this.timeScale=1;this.ambient=.38;this.elapsed=cap(m.elapsed,0,7200);
   this.rooms=1;this.clock=0;this.roomT=0;this.roomHits=0;this.roomKills=0;this.spawned=0;this.pendingLv=0;this.pendingEquip=[];this.geneReady=false;
   this.quota=1;this.cap=42;this.spawnT=99;this.rush=[true,true];this.reinT=99;this.eventT=0;this.clearT=0;this.vacuum=false;this.cleared=false;
   this.regionHazardCd=0;this.hazardT=0;this.command='guard';this.rallyPoint=null;this.autosaveClock=0;this.comps=[];
   this.world=new World('combat',m.seed);this.world.hazards=[];this.world.obstacles=this.world.obstacles.filter(o=>Math.hypot(o.x-this.world.B.cx,o.y-this.world.B.cy)>84);
   this.world.comps=this.comps;
   this.fortX=this.world.B.cx;this.fortY=this.world.B.cy-12;
   this.player=new Player();const p=this.player;p.weapon=m.weapon;p.frontCampaign='origin';p.x=this.fortX;p.y=this.fortY+73;p.inv=1;p.revive=0;
   Save.data.loadout.slice(0,Math.min(4,2+Save.data.upg.slot)).forEach((role,i)=>{if(ROLES[role])this.comps.push(new Companion(role,i,p))});
   this.units={shield:nint(m.units.shield,0,6),runner:nint(m.units.runner,0,6),sapper:nint(m.units.sapper,0,6)};
   this.readiness=nint(m.readiness,0,100);this.wave=nint(m.wave,1,3);this.remaining=nint(m.remaining,0,42);
   this.interlude=cap(m.interlude,0,8);this.phase=m.phase||'break';this.spawnClock=cap(m.spawnClock,0,8);this.kills=nint(m.kills,0,1000);
   this.fortMax=nint(m.fortMax,1,9999);this.fortHp=cap(m.fortHp,0,this.fortMax);this.nonce=m.nonce;
   this.allyCD={shield:cap(m.allyCD?.shield,0,12),runner:cap(m.allyCD?.runner,0,12),sapper:cap(m.allyCD?.sapper,0,12)};
   Music.set('dungeon');
   if(m.live&&RunState.valid(m.live)){
    if(RunState.restore(this,m.live)){stats.resumed++;HUD.say('영토 수비 복원',COL,`${name(this.id)} · ${this.wave}/3파 · 보루 ${Math.ceil(this.fortHp)}`)}
   }else{this.snapshot('defense-entry');HUD.say('적 군단 침공',COL,`${name(this.id)} · 보루를 지키며 3차 침공을 격퇴하세요`)}
  }
  spawnEnemy(type,x,y){if(!ENEMY[type]||!this.world||this.world.enemies.length>=42)return null;
   const e=new Enemy(type,x,y,this.rmul);this.world.enemies.push(e);return e}
  onKill(e){this.kills++;this.roomKills++;}
  // Keep this mission on a separate save track: never mint expedition resin or
  // DNA, never accidentally advance campaign progression or boss achievements.
  collect(pk){if(pk.type==='heal')this.player.heal(Math.min(12,pk.val||0));}
  queueLevel(){}
  checkEvo(){}
  snapshot(){if(this.done||!data().active||data().active.nonce!==this.nonce)return false;
   if(UI.modal?.type==='cards')return false;
   const active={version:1,id:this.id,nonce:this.nonce,weapon:this.player.weapon,seed:this.world.seed,
    wave:this.wave,remaining:this.remaining,interlude:this.interlude,fortMax:this.fortMax,fortHp:this.fortHp,
    kills:this.kills,elapsed:this.elapsed,phase:this.phase,spawnClock:this.spawnClock,units:{...this.units},readiness:this.readiness,
    g:{...this.allyCD},live:RunState.capture(this)};
   const d=data(),prev=d.active;d.active=active;
   if(!Save.save()){d.active=prev;return false}stats.checkpoints++;return true;
  }
  update(rdt){
   if(this.done){if(UI.active)UI.update(rdt);return}
   // Defense-only operations menu: do not expose ordinary expedition-forfeit
   // economics (60% resin) or the unrelated expedition save track.
   if(!UI.active&&Input.hit('Escape')){
    UI.open({type:'menu',y0:232,count:()=>5,rows:()=>[
     {n:'전선 수비 계속'},
     {n:'현재 전선 수비 저장'},
     {n:'저장 · 백업 관리'},
     {n:'수비 저장 후 타이틀로'},
     {n:'전선 수비 포기 · 해당 영토 약화'}],
     onPick:i=>{UI.close();if(i===1)SaveUX.manual('수비전 저장');
      else if(i===2)SaveUX.center();
      else if(i===3){if(this.snapshot())go(new TitleScene());else HUD.say('전선 수비 저장 실패','#ff7b8b',Save.lastError||'타이틀로 이동하지 않았습니다')}
      else if(i===4)this.finish(false,true)},esc:()=>UI.close()});return;
   }
   // K and the existing save button use the independent v25.2 checkpoint.
   const before=this.clock||0;
   RunScene.prototype.update.call(this,rdt);
   if(this.done||UI.active||FX.hitstop>0)return;
   const dt=Math.max(0,Math.min(.05,(this.clock||0)-before));if(dt<=0)return;
   const w=this.world,p=this.player;// The base RunScene already advances mission time.
   for(const type of ['shield','runner','sapper']){
    this.allyCD[type]=Math.max(0,this.allyCD[type]-dt);
    if(this.allyCD[type]===0)armyShot(this,type);
   }
   for(const e of w.enemies){if(!e.azDef252||e.dead||e.spawnT>0)continue;
    e.azFortCD252=Math.max(0,(e.azFortCD252||0)-dt);
    if(e.azDefRole252==='breach'&&!['wind','dash','pounce','charge'].includes(e.state)){
     const d=Math.hypot(e.x-this.fortX,e.y-this.fortY);
     if(d>35)e.steer(dt*.65,this.fortX,this.fortY,e.spd*.56);
    }
    if(Math.hypot(e.x-this.fortX,e.y-this.fortY)<=35&&e.azFortCD252===0){
     e.azFortCD252=1.2;fortDamage(this,e.D?.rankGeneral?16:e.azDefRole252==='breach'?10:5,e.x,e.y);
     if(this.done)return;
    }
   }
   if(this.phase==='break'){
    this.interlude-=dt;
    if(this.interlude<=0){this.phase='spawn';this.remaining=waveSize(this,this.wave);this.spawnClock=.1;
     HUD.say(`${this.wave}차 적 군단 침공`,'#f6b48b',this.wave===3?'지휘관 돌격 · 보루 최종 방어':`침공 규모 ${this.remaining} · 적 종족 ${name(this.id)}`);Sfx.play('warn');this.snapshot()}
   }else if(this.phase==='spawn'){
    this.spawnClock-=dt;
    if(this.spawnClock<=0){if(spawn(this))this.spawnClock=Math.max(.28,.62-this.wave*.075);else this.spawnClock=.19}
    if(!this.remaining)this.phase='fight';
   }else if(this.phase==='fight'&&this.remaining===0&&!w.enemies.length){
    if(this.wave===N){this.finish(true);return}
    this.wave++;this.phase='break';this.interlude=3.3;this.player.heal(13,true);
    HUD.say('방어선 유지',COL,`${this.wave-1}차 침공 격퇴 · 보루 ${Math.ceil(this.fortHp)}/${this.fortMax}`);Sfx.play('clear');this.snapshot();
   }
   this.autosaveClock+=dt;
   if(this.autosaveClock>=18){this.autosaveClock=0;if(Save.data.opt.autoSave!==false)this.snapshot()}
   if(p.hp<=0)this.finish(false);
  }
  finish(win,quit=false){if(this.done)return false;this.done=true;this.won=!!win;
   // Emptying active and storing the nonce in history happen in the same
   // persisted profile transaction. Reentering a finished mission is refused.
   const d=data();if(!d.active||d.active.nonce!==this.nonce||d.history.some(x=>x.nonce===this.nonce))return false;
   const c=Front.record(this.id);const was={owner:c.owner,control:c.control,pressure:c.pressure,loyalty:c.loyalty,defenses:c.defenses,last:c.last};
   if(win){c.control=nint(c.control+Math.max(9,Math.round(15*this.fortHp/this.fortMax)),0,100);
    c.pressure=nint(c.pressure-35,0,100);c.loyalty=nint(c.loyalty+10,0,100);c.defenses++;c.last='defense';
   }else{c.control=nint(c.control-(quit?12:29),0,100);c.pressure=nint(c.pressure+(quit?9:18),0,100);
    c.loyalty=nint(c.loyalty-(quit?3:8),0,100);c.last='raid';
    if(c.control===0){c.owner='hostile';c.fort=0;L.onLoss(this.id,'lost');const rel=DIP.record(this.id);
     rel.rep=Math.min(-30,rel.rep-45);rel.uprising=Math.max(75,rel.uprising);rel.rebel=true;DIP.sync(rel)}
   }
   if(held(this.id)){const s=L.sector(this.id);s.readiness=nint(s.readiness-(win?8:18),0,100);if(win)s.defended++}
   const event={nonce:this.nonce,id:this.id,win:!!win,turn:Front.data().turn+1,fort:nint(this.fortHp,0,9999)};
   const prev=d.active;d.active=null;d.history.unshift(event);d.history.length=Math.min(24,d.history.length);
   Front.tickFronts(this.id);
   const ok=Save.save();stats.settlements++;if(win)stats.wins++;else stats.losses++;
   Music.stop();Sfx.play(win?'win':'lose');
   UI.open({type:'info',title:win?'영토 수비 성공':'영토 수비 실패',lines:[
    `${name(this.id)} · ${win?'3차 침공 격퇴':'보루 방어 실패'}`,
    `보루 잔존 ${Math.ceil(this.fortHp)} / ${this.fortMax} · 적 처치 ${this.kills}`,
    `통제력 ${was.control}% → ${c.control}% · 전선 압박 ${was.pressure}% → ${c.pressure}%`,
    `군단 준비도 ${held(this.id)?L.sector(this.id).readiness+'%':'철수'} · 전략 턴 ${Front.data().turn}`,
    '일반 원정 수액·갑각·정복 보상은 지급되지 않습니다.',
    ...(ok?[]:['저장 실패: 게임 종료 전 저장 상태를 확인하세요'])],btn:'군체 허브로 귀환',count:()=>1,
    onPick:()=>{UI.close();go(new HubScene())},esc:()=>{UI.close();go(new HubScene())}});
   return true;
  }
  // The bastion and deployed units are drawn in native 640x360 pixels,
  // independent of original source PNG art; there is NO bitmap overwrite.
  drawBack(c){const x=this.fortX,y=this.fortY,ratio=this.fortHp/this.fortMax;
   c.save();c.fillStyle='rgba(7,14,16,.7)';c.beginPath();c.ellipse(x,y+6,39,17,0,0,Math.PI*2);c.fill();
   c.strokeStyle=ratio<.3?'#e77a69':'#649e90';c.lineWidth=3;c.beginPath();c.ellipse(x,y+2,32,22,0,0,Math.PI*2);c.stroke();
   for(let i=-2;i<=2;i++){c.fillStyle=i%2===0?'#587772':'#395b57';c.fillRect(x-23+i*8,y-16-(i%2)*3,7,11)}
   c.fillStyle='#172b2c';c.fillRect(x-13,y-12,26,29);c.fillStyle='#87c2b3';c.fillRect(x-12,y-12,24,3);
   c.fillStyle=ratio<.28?'#df726b':'#b3d8ba';c.fillRect(x-11,y-8,22,2);c.restore();
   const formation=[['shield',-50,15,'c_guard'],['runner',48,18,'c_ranged'],['sapper',0,37,'c_guard']];
   for(const [type,dx,dy,spr] of formation){const count=this.units[type];if(!count)continue;
    for(let i=0;i<Math.min(3,count);i++){const px=x+dx+(i-1)*11,py=y+dy+((i%2)*6);
     Spr.shadow(c,px,py+5,6,2,.3);Spr.draw(c,Spr.ant(spr,Math.atan2(-dy,-dx),G.time*7+i,false,true),px,py)}
   }
  }
  drawFront(c){const x=this.fortX,y=this.fortY,ratio=this.fortHp/this.fortMax;
   c.save();c.fillStyle='#0d171a';c.fillRect(x-37,y-38,74,8);c.fillStyle=ratio<.3?'#ed706d':'#8bdfb0';c.fillRect(x-35,y-36,Math.round(70*ratio),4);c.strokeStyle='#a8dbce';c.strokeRect(x-37,y-38,74,8);c.restore()}
  render(c){renderWorld(c,this.world,this.player,this)}
  objective(){return `전선 방어 ${this.wave}/${N}파 · 보루 ${Math.ceil(this.fortHp)}/${this.fortMax} · 적 잔존 ${this.world.enemies.length+this.remaining}`}
  hud(c){HUD.draw(c,this);T(c,`영토 수비 · ${name(this.id)} · ${this.wave}/${N}파`,640,133,{s:18,a:'center',c:'#9de7d4'});
   T(c,`보루 ${Math.ceil(this.fortHp)}/${this.fortMax} · 주둔 방패 ${this.units.shield} / 척후 ${this.units.runner} / 공병 ${this.units.sapper}`,640,160,{s:14,a:'center',c:'#f1d8af'});
   T(c,`적 군단 ${this.world.enemies.length+this.remaining} · 총 처치 ${this.kills} · [K] 수비 저장 · [Esc] 작전 메뉴`,640,690,{s:12,a:'center',c:'#c5d7ce'});
   SaveUX.buttonDraw(c)
  }
 }
 // Preserve ordinary RunScene save/menu behavior; defense saves the independent
 // battle and can safely be resumed from the hub without replacing Save.run.
 const manual0=SaveUX.manual;SaveUX.manual=function(kind){if(G.sc instanceof DefenseScene){const ok=G.sc.snapshot();HUD.say(ok?'전선 수비 저장 완료':'전선 수비 저장 실패',ok?COL:'#ff7b8b',ok?'3차 침공 · 보루·적 상태 저장':Save.lastError||'저장 실패');return ok}return manual0.apply(this,arguments)};
 const exit0=SaveUX.onExit;SaveUX.onExit=function(){if(G.sc instanceof DefenseScene&&!G.sc.done){G.sc.snapshot();return}return exit0.apply(this,arguments)};
 const hubUpdate0=HubScene.prototype.update;HubScene.prototype.update=function(dt){if(!UI.active&&Input.hit('KeyL')){openBoard();return}return hubUpdate0.apply(this,arguments)};
 const hud0=HubScene.prototype.hud;HubScene.prototype.hud=function(c){const out=hud0.apply(this,arguments);if(!UI.active)T(c,'[L] 전선 실전 수비',32,666,{s:12,c:COL,b:false});return out};
 function openBoard(){stats.opens++;const keys=ids();const rows=()=>[
  ...(data().active?[{n:`▶ 진행 중인 수비전 · ${name(data().active.id)}`,d:`${data().active.wave}/3파 · 저장된 방어전 계속하기`,right:'이어하기',rc:COL}]:[]),
  ...keys.map(id=>{const c=Front.record(id),s=L.sector(id),isHeld=held(id);return{n:`${name(id)} · ${isHeld?'수비 출정':'미확보'}`,
   d:`통제 ${c.control}% · 압박 ${c.pressure}% · 보루 ${c.fort}/3 · 주둔 ${sum(s)}/6`,right:isHeld?'3파 수비':'잠김',rc:isHeld?COL:'#7b868a',off:!isHeld}}),
  {n:'전선 수비 게시판 닫기',d:'실전 수비 결과는 해당 영토에만 정산',right:'나가기',rc:'#a4b8b6'}];
  UI.open({type:'list',title:'23군체 · 직접 참가하는 전선 수비',line:'[L] 주둔 군단이 보루를 지킵니다 · 3차 침공 방어 · 원정 보상 별도',npc:'npc_merchant',rows,count:()=>rows().length,onPick:i=>{
   const active=data().active;if(active){if(i===0){resume();return}i--}
   if(i>=keys.length){UI.close();return}const id=keys[i];if(!held(id)){Sfx.play('deny');return}openDetail(id)
  },esc:()=>UI.close()});
 }
 function openDetail(id){const c=Front.record(id),s=L.sector(id),power=sum(s);const weapons=[['jaw','강철 턱'],['spit','산성 분사'],['ram','가시 곤봉'],['lance','신경 충격창']];
  UI.open({type:'cards',title:`영토 직접 수비 · ${name(id)}`,sub:`통제 ${c.control}% · 압박 ${c.pressure}% · 주둔 ${power}/6 · 준비도 ${s.readiness}%`,cw:265,
   cards:[...weapons.map(([key,title])=>({key,title,tag:'3파 방어 출정',desc:'아군 주둔군 자동 공격 · 적 지휘관 3차 침공 · 보루 보호 · 보상 별도',color:COL,off:!eligible(id)})),
    {key:'back',title:'전선 선택으로 돌아가기',tag:'취소',desc:'현재 군단 편제 및 영토를 유지합니다.',color:'#a7b9bb'}],
   onPick:i=>i===4?openBoard():begin(id,weapons[i]?.[0]),esc:openBoard});
 }
 window.__AZ_DEFENSE252={version:VERSION,stats,clean,cleanActive,data,held,eligible,waveSize,begin,resume,openBoard,openDetail,DefenseScene};
})();
