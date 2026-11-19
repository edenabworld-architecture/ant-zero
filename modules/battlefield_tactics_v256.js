'use strict';
/* ANT//ZERO v25.6 — ACTIVE BATTLEFIELD TUNING
 * Narrow scope: player-facing fairness, counterplay, lane warnings and legible
 * difficulty in the existing three-wave defense.  v25.5 standard is untouched.
 * No expedition loot or territory outcome is modified here.
 */
(function(){
 const B=window.__AZ_BALANCE255,D=window.__AZ_DEFENSE252,H=window.__AZ_COMMAND253;
 if(!B||!D||!H)throw Error('v25.6 requires active defense and campaign balance');
 const S=D.DefenseScene,version='25.6-battlefield-tactics';
 const profiles={
  frontier:{extra:[1,1,2],simultaneous:3,interval:2.6},
  nightmare:{extra:[2,2,3],simultaneous:3,interval:2.25},
  abyss:{extra:[2,3,4],simultaneous:4,interval:1.95}
 };
 const roles={shield:{label:'방패진 · 돌파 억제',color:'#8be3c9'},runner:{label:'척후대 · 돌파조 요격',color:'#a5ccff'},sapper:{label:'공병대 · 보루 긴급 보수',color:'#efc98c'},none:{label:'주둔 부대 없음',color:'#a3b6bd'}};
 const minmax=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
 const int=(v,a,b)=>Math.floor(minmax(v,a,b));
 const idValid=id=>(window.__AZ_TARGET200?.keys||[]).includes(id);
 const defaultState=()=>({version:1,active:null,history:[]});
 const stats={missions:0,resumes:0,stanceChanges:0,blockActions:0,intercepts:0,repairs:0,bonusSpawns:0,staggered:0,warnings:0,settled:0};
 function sanitize(s,mission){
  if(!s||!mission||s.nonce!==mission.nonce||s.id!==mission.id||!profiles[s.mode])return null;
  const p=profiles[s.mode],u=mission.units||{};
  const formation=['shield','runner','sapper'].includes(s.formation)&&int(u[s.formation],0,6)>0?s.formation:available(u)[0];
  return{nonce:String(s.nonce).slice(0,90),id:s.id,mode:s.mode,
   formation,wave:int(s.wave,0,3),extra:int(s.extra,0,9),spawnAt:minmax(s.spawnAt,0,7200),
   abilityAt:minmax(s.abilityAt,0,7200),repairsWave:int(s.repairsWave,0,3),
   warningWave:int(s.warningWave,0,3),warningPulse:String(s.warningPulse||'').slice(0,40),
   spawnCount:int(s.spawnCount,0,40),blockCount:int(s.blockCount,0,4000),
   interceptCount:int(s.interceptCount,0,4000),repairCount:int(s.repairCount,0,40),
   lane:int(s.lane,-1,2),laneUntil:minmax(s.laneUntil,0,7200),staggerCount:int(s.staggerCount,0,9999)};
 }
 function available(u){return ['shield','runner','sapper'].filter(k=>int(u?.[k],0,6)>0).concat('none').slice(0,3)}
 function sanitizeProfile(raw,mission){
  const out=defaultState(),s=raw&&typeof raw==='object'?raw:{};
  if(s.version!==1)return out;
  out.active=sanitize(s.active,mission);
  out.history=Array.isArray(s.history)?s.history.filter(x=>x&&idValid(x.id)&&profiles[x.mode]&&typeof x.nonce==='string')
   .slice(0,24).map(x=>({nonce:x.nonce.slice(0,90),id:x.id,mode:x.mode,win:!!x.win,
    fortRatio:minmax(x.fortRatio,0,1),elapsed:int(x.elapsed,0,7200),kills:int(x.kills,0,10000),
    bonusSpawns:int(x.bonusSpawns,0,40),blocks:int(x.blocks,0,4000),intercepts:int(x.intercepts,0,4000),repairs:int(x.repairs,0,40)})):[];
  return out;
 }
 const def0=Save.def;
 Save.def=function(){const s=def0.apply(this,arguments);s.tactics256=defaultState();return s};
 const load0=Save.load;
 Save.load=function(){const r=load0.apply(this,arguments);
  if(this.data)this.data.tactics256=sanitizeProfile(this.data.tactics256,this.data.defense252?.active);
  return r;
 };
 function data(){if(!Save.data)Save.data=Save.def();if(!Save.data.tactics256)Save.data.tactics256=defaultState();return Save.data.tactics256}
 function newTactic(sc,mode){const u=sc.units;
  return{nonce:sc.nonce,id:sc.id,mode,formation:available(u)[0],wave:0,extra:0,
   spawnAt:0,abilityAt:0,repairsWave:0,warningWave:0,warningPulse:'',
   spawnCount:0,blockCount:0,interceptCount:0,repairCount:0,lane:-1,laneUntil:0,staggerCount:0};
 }
 function setWave(sc){const a=sc.azTactics256;if(!a||a.wave===sc.wave||sc.phase==='break')return;
  const cfg=profiles[a.mode],count=cfg.extra[sc.wave-1]||0;
  a.wave=sc.wave;a.extra=count;a.spawnAt=sc.elapsed+1.35;a.repairsWave=0;a.abilityAt=Math.max(sc.elapsed+.4,a.abilityAt);
  HUD.say('증원 교대 · '+sc.wave+'차 침공',roles[a.formation].color,`추가 돌파병 ${count} · [X] 군단 전술 전환`);
 }
 function lanePoint(sc,lane){const b=sc.world.B;
  return[{x:b.cx-b.rx*.66,y:b.cy-b.ry*.23},{x:b.cx+b.rx*.66,y:b.cy-b.ry*.23},{x:b.cx,y:b.cy+b.ry*.62}][lane%3]}
 function signal(sc,lane,msg){const a=sc.azTactics256;if(!a)return;
  a.lane=lane%3;a.laneUntil=sc.elapsed+2.2;stats.warnings++;
  HUD.say('전선 돌파 경보','#f1b38d',msg+' · 방향 '+(a.lane+1)+'번');Sfx.play('warn');
 }
 function spawnBonus(sc){const a=sc.azTactics256;if(!a?.extra||sc.world.enemies.length>=32)return false;
  const commander=sc.azCommander253||sc.id;
  const faction=window.__AZ_TARGET200?.COLONIES?.[commander]?.f||'army';
  const type=(a.extra%3===0&&ENEMY[faction+'_soldier'])?faction+'_soldier':ENEMY[faction+'_worker']?faction+'_worker':ENEMY.soldier?'soldier':'worker';
  const lane=(sc.wave+a.spawnCount+(H.cmd(commander)?.doctrine||0))%3,p=lanePoint(sc,lane);
  const e=sc.spawnEnemy(type,p.x+(a.extra%3-1)*8,p.y+((a.spawnCount%3)-1)*7);
  if(!e)return false;
  e.azDef252=true;e.azDefRole252='breach';e.azDefLane252=lane;e.azFortCD252=1.0;
  e.spawnT=Math.max(.65,e.spawnT||0);
  a.extra--;a.spawnCount++;a.spawnAt=sc.elapsed+profiles[a.mode].interval;
  stats.bonusSpawns++;return true;
 }
 function chooseFormation(sc){const a=sc.azTactics256,opts=available(sc.units).filter(k=>k!=='none');if(!a||opts.length<2)return false;
  const at=opts.indexOf(a.formation),previous=a.formation,ready=a.abilityAt;
  a.formation=opts[(at+1)%opts.length];a.abilityAt=Math.max(sc.elapsed+.35,a.abilityAt);
  if(!Save.save()){a.formation=previous;a.abilityAt=ready;return false}
  stats.stanceChanges++;HUD.say('군단 전술 변경',roles[a.formation].color,roles[a.formation].label+' · 보루 수비');Sfx.play('click');return true;
 }
 function stagger(sc){const a=sc.azTactics256;if(!a)return;
  const close=sc.world.enemies.filter(e=>e.azDef252&&!e.dead&&e.spawnT<=0&&
   Math.hypot(e.x-sc.fortX,e.y-sc.fortY)<35&&e.azFortCD252<=.07)
   .sort((x,y)=>Math.hypot(x.x-sc.fortX,x.y-sc.fortY)-Math.hypot(y.x-sc.fortX,y.y-sc.fortY));
  const n=profiles[a.mode].simultaneous;
  if(close.length<=n)return;
  for(let i=n;i<close.length;i++)close[i].azFortCD252=.22+((i-n)%4)*.16;
  a.staggerCount+=close.length-n;stats.staggered+=close.length-n;
 }
 function combatOrder(sc){const a=sc.azTactics256;if(!a||sc.elapsed<a.abilityAt||sc.done||sc.phase==='break')return;
  const role=a.formation,count=sc.units[role]||0;if(!count)return;
  const candidates=sc.world.enemies.filter(e=>!e.dead&&e.spawnT<=0&&e.azDef252)
   .sort((x,y)=>Math.hypot(x.x-sc.fortX,x.y-sc.fortY)-Math.hypot(y.x-sc.fortX,y.y-sc.fortY));
  if(role==='shield'){
   const e=candidates.find(e=>Math.hypot(e.x-sc.fortX,e.y-sc.fortY)<=62);
   if(!e)return;
   e.azFortCD252=Math.max(e.azFortCD252||0,.73);
   e.hurt(Math.round(4+count*2),Math.atan2(e.y-sc.fortY,e.x-sc.fortX),32,{src:'defense-tactics256'});
   FX.ring(sc.fortX,sc.fortY,34,'#8be3c9',.23,2);
   a.blockCount++;stats.blockActions++;a.abilityAt=sc.elapsed+Math.max(1.7,2.5-count*.13);
  }else if(role==='runner'){
   const e=candidates.find(e=>Math.hypot(e.x-sc.fortX,e.y-sc.fortY)<=175);
   if(!e)return;
   const ang=Math.atan2(e.y-sc.fortY,e.x-sc.fortX);
   e.hurt(Math.round(7+count*4),ang,36,{src:'defense-tactics256'});
   FX.dir(sc.fortX,sc.fortY,ang,2,'#a5ccff',105,.18,.2);
   a.interceptCount++;stats.intercepts++;a.abilityAt=sc.elapsed+Math.max(1.4,2.4-count*.13);
  }else if(role==='sapper'){
   if(a.repairsWave>=2||sc.fortHp>=sc.fortMax-3)return;
   const gain=Math.min(sc.fortMax-sc.fortHp,Math.round(5+count*3));
   sc.fortHp+=gain;a.repairsWave++;a.repairCount++;stats.repairs++;
   a.abilityAt=sc.elapsed+11;
   FX.ring(sc.fortX,sc.fortY,28,'#eacb87',.32,1.5);
   HUD.say('공병대 긴급 보수','#eacb87',`보루 +${Math.ceil(gain)} · ${a.repairsWave}/2회`);
   sc.snapshot(); // checkpoint immediately: repair cannot be duplicated by reload
  }
 }
 function announce(sc){const a=sc.azTactics256;if(!a||sc.done)return;
  if(sc.phase==='break'&&sc.interlude<=2.1&&sc.interlude>0&&a.warningWave!==sc.wave){
   a.warningWave=sc.wave;signal(sc,sc.wave%3,`${sc.wave}파 적 선봉 접근`);
  }
  const commander=sc.azCommander253,c=commander&&H.cmd(commander);
  if(!c||!['spawn','fight'].includes(sc.phase)||sc.wave<2||c.pulses>=5)return;
  const key=`${sc.wave}:${c.pulses}`;
  if(c.nextPulse>0&&c.nextPulse-sc.elapsed>0&&c.nextPulse-sc.elapsed<=2.1&&a.warningPulse!==key){
   a.warningPulse=key;signal(sc,(c.doctrine+sc.wave+c.pulses)%3,'적 지휘관 측면 증원');
  }
 }
 const enter0=S.prototype.enter;
 S.prototype.enter=function(){const result=enter0.apply(this,arguments),mode=B.data().mode;
  if(!profiles[mode]){this.azTactics256=null;return result}
  const d=data(),prior=d.active;
  if(!prior||prior.nonce!==this.nonce||prior.id!==this.id){d.active=newTactic(this,mode);stats.missions++}
  else stats.resumes++;
  this.azTactics256=d.active;
  // A replayed defense cannot acquire fresh difficulty or additional wave troops.
  if(this.phase!=='break'&&this.azTactics256.wave===0)setWave(this);
  if(!prior||prior.nonce!==this.nonce)Save.save();
  HUD.say('전선 전술 개방',roles[this.azTactics256.formation].color,`[X] 군단 전술 변경 · ${this.azTactics256.mode} · 적 돌파 방향 예고`);
  return result;
 };
 const update0=S.prototype.update;
 S.prototype.update=function(rdt){const a=this.azTactics256;
  if(!a||this.done)return update0.apply(this,arguments);
  if(!UI.active&&Input.hit('KeyX'))chooseFormation(this);
  if(!UI.active){announce(this);stagger(this);
   // Spawn the outstanding reinforcement before the base scene can clear a wave.
   if(this.phase==='fight'&&this.world.enemies.length===0&&a.extra>0)spawnBonus(this);
  }
  const before=this.phase,result=update0.apply(this,arguments);
  if(this.done||UI.active)return result;
  if(before==='break'&&this.phase==='spawn'||this.phase==='spawn'&&a.wave!==this.wave)setWave(this);
  if(this.phase==='spawn'||this.phase==='fight'){
   if(a.extra>0&&this.elapsed>=a.spawnAt)spawnBonus(this);
   combatOrder(this);
  }
  return result;
 };
 const drawBack0=S.prototype.drawBack;
 S.prototype.drawBack=function(c){const result=drawBack0.apply(this,arguments),a=this.azTactics256;
  if(a&&a.lane>=0&&a.laneUntil>this.elapsed){const p=lanePoint(this,a.lane),fade=minmax((a.laneUntil-this.elapsed)/2.2,0,1);
   c.save();c.globalAlpha=.55*fade;c.strokeStyle='#f9ad86';c.lineWidth=2;c.setLineDash([5,6]);
   c.beginPath();c.moveTo(p.x,p.y);c.lineTo(this.fortX,this.fortY);c.stroke();c.setLineDash([]);
   c.beginPath();c.arc(p.x,p.y,16,0,Math.PI*2);c.stroke();c.restore();
  }return result;
 };
 const hud0=S.prototype.hud;
 S.prototype.hud=function(c){const result=hud0.apply(this,arguments),a=this.azTactics256;
  if(a){const r=roles[a.formation];
   c.save();c.fillStyle='rgba(8,21,27,.84)';c.fillRect(378,599,524,60);
   c.strokeStyle='#426e6e';c.lineWidth=1;c.strokeRect(378,599,524,60);c.restore();
   T(c,`전선 전술 [X] ${r.label} · 증원 대기 ${a.extra} · 보루 ${Math.round(this.fortHp/this.fortMax*100)}%`,640,622,
    {s:13,a:'center',c:r.color});
   T(c,a.laneUntil>this.elapsed?`! ${a.lane+1}번 방면 적군 접근 · 돌파 대비`:
    `추가 침공 ${profiles[a.mode].extra.reduce((x,y)=>x+y,0)}개체 · 보루 방어전`,640,645,
    {s:12,a:'center',c:a.laneUntil>this.elapsed?'#ffc19a':'#a5c3c0'});
  }return result;
 };
 const finish0=S.prototype.finish;
 S.prototype.finish=function(win,quit){const a=this.azTactics256,d=data();
  if(!a||this.done||D.data().active?.nonce!==this.nonce)return finish0.apply(this,arguments);
  const row={nonce:this.nonce,id:this.id,mode:a.mode,win:!!win,fortRatio:minmax(this.fortHp/this.fortMax,0,1),
   elapsed:int(this.elapsed,0,7200),kills:int(this.kills,0,10000),bonusSpawns:a.spawnCount,
   blocks:a.blockCount,intercepts:a.interceptCount,repairs:a.repairCount};
  const history=d.history.slice();const prev=d.active;
  if(!d.history.some(x=>x.nonce===this.nonce))d.history.unshift(row);
  d.history.length=Math.min(24,d.history.length);d.active=null;
  const result=finish0.apply(this,arguments);
  if(!result){d.history=history;d.active=prev}else stats.settled++;
  return result;
 };
 window.__AZ_TACTICS256={version,profiles,roles,stats,data,sanitizeProfile,available,spawnBonus,chooseFormation,setWave,stagger};
})();
