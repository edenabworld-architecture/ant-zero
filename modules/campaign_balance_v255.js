'use strict';
/* ANT//ZERO v25.5 — WAR CAMPAIGN BALANCE DIRECTOR
 * Single-axis feature: optional strategic difficulty + multi-turn pressure pacing,
 * readable 23-front risk forecasts, resilient enemy campaign parameters.
 * v25.4 standard is numerically identical. No assets or expedition loot modified.
 * All difficulty effects are deterministic from the authoritative strategy turn.
 */
(function(){
 const T=window.__AZ_TERRITORY250,L=window.__AZ_LEGION251,H=window.__AZ_COMMAND253,
  E=window.__AZ_ECONOMY254,D=window.__AZ_DEFENSE252;
 if(!T||!L||!H||!E||!D)throw Error('Balance v25.5 requires v25.0-25.4 modules');
 const VERSION='25.5-campaign-balance';
 const MODES={
  standard:{label:'표준 · 원본 v25.4',tag:'기존 난이도 · 기존 공성 수치·빈도 그대로',atk:0,step:0,stock:0,cap:4,wave:0},
  frontier:{label:'전선전 · 숙련',tag:'공성 압박 상승 · 저점 보호 · 전선 전략 필요',atk:6,step:2,stock:1,cap:4,wave:.08},
  nightmare:{label:'악몽 · 고난도',tag:'강한 군단·병참 경쟁 · 동시 작전 5개',atk:12,step:4,stock:3,cap:5,wave:.17},
  abyss:{label:'심연 · 극한전',tag:'정예 집단 공세 · 동시 작전 6개',atk:19,step:6,stock:5,cap:6,wave:.24}
 };
 const keys=()=>window.__AZ_TARGET200?.keys||[];
 const valid=id=>keys().includes(id);
 const name=id=>window.__AZ_TARGET200?.nameOf?.(id)||String(id);
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,Number.isFinite(+x)?+x:min));
 const num=(x,min,max)=>Math.floor(clamp(x,min,max));
 const fresh=(turn=0)=>({version:1,lastTurn:num(turn,0,999999),mode:'standard',lastChangeTurn:-999,
  battle:null,outcomes:[],history:[],turns:0,enemyWins:0,enemyLosses:0,pressurePeak:0,avgRisk:0});
 const stats={ticks:0,modeChanges:0,earlyCushions:0,forecastCalls:0,manualDefenses:0,attackerVictories:0,defenderVictories:0,
  tacticalBuffs:0,restores:0,invalid:0,failedSaves:0};
 const cleanOutcome=o=>({turn:num(o.turn,0,999999),id:valid(o.id)?o.id:null,target:valid(o.target)?o.target:null,attackerWon:!!o.attackerWon});
 function normalize(raw,turn=0){const r=fresh(turn),s=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:null;
  if(s?.version!==1)return r;
  r.lastTurn=num(s.lastTurn,0,num(turn,0,999999));r.mode=Object.hasOwn(MODES,s.mode)?s.mode:'standard';
  r.lastChangeTurn=num(s.lastChangeTurn,-999,999999);
  r.outcomes=Array.isArray(s.outcomes)?s.outcomes.slice(0,12).filter(o=>o&&valid(o.id)&&valid(o.target)).map(cleanOutcome):[];
  r.history=Array.isArray(s.history)?s.history.slice(0,48).filter(o=>o&&Number.isFinite(+o.turn)).map(o=>({turn:num(o.turn,0,999999),
   owned:num(o.owned,0,23),fronts:num(o.fronts,0,23),active:num(o.active,0,6),risk:num(o.risk,0,100),phase:num(o.phase,0,4),income:num(o.income,0,75)})):[];
  r.turns=num(s.turns,0,999999);r.enemyWins=num(s.enemyWins,0,999999);r.enemyLosses=num(s.enemyLosses,0,999999);
  r.pressurePeak=num(s.pressurePeak,0,100);r.avgRisk=num(s.avgRisk,0,100);
  if(s.battle&&typeof s.battle==='object'&&valid(s.battle.id)&&valid(s.battle.target)&&typeof s.battle.nonce==='string'){
   r.battle={nonce:s.battle.nonce.slice(0,90),id:s.battle.id,target:s.battle.target,
    rmul:clamp(s.battle.rmul,0,.5),wave:clamp(s.battle.wave,0,.5)};
  }
  return r;
 }
 const def0=Save.def;Save.def=function(){const d=def0.apply(this,arguments);d.balance255=fresh(0);return d};
 const load0=Save.load;Save.load=function(){const v=load0.apply(this,arguments);if(this.data){const orig=this.data.balance255;
  this.data.balance255=normalize(orig,this.data.territory250?.turn||0);
  if(orig?.version===1)stats.restores++;else if(orig)stats.invalid++;
 }return v};
 function data(){if(!Save.data)Save.data=Save.def();if(!Save.data.balance255)Save.data.balance255=fresh(T.data().turn);return Save.data.balance255}
 const cfg=()=>MODES[data().mode];
 function owned(){return keys().filter(id=>T.record(id).owner==='player').length}
 function stage(turn=T.data().turn){return Math.min(4,Math.floor(Math.max(0,num(turn,0,999999)-4)/17))}
 function cycle(turn=T.data().turn){const n=num(turn,0,999999)%12;
  return n<4?{tag:'정찰·재편',factor:0}:n<9?{tag:'전선 압박',factor:1}:{tag:'군단 총공세',factor:2}}
 function recentLosses(){const now=T.data().turn;return data().outcomes.filter(x=>x.attackerWon&&now-x.turn<=9).length}
 function strained(){return keys().filter(id=>T.secured(id)).filter(id=>{
  const f=T.record(id),r=L.sector(id),s=E.site(id);
  return f.control<35||r.readiness<23||s.strain>=9;
 }).length}
 // Enemy damage modifiers: warned 12-turn pressure cycles, campaign phase ramp,
 // bounded anti-snowball on repeated defender losses. Never affect standard mode.
 function attackModifier(id){const m=cfg();if(m.atk===0||!H.enemy(id))return 0;
  const growth=stage()*m.step+Math.min(8,Math.floor(owned()/4)*2),surge=cycle().factor*(m.step===2?1:m.step===4?2:3);
  const safety=Math.min(18,recentLosses()*5+Math.min(9,strained()*3));
  return num(Math.max(3,m.atk+growth+surge-safety),0,60)
 }
 function defenderModifier(id){if(cfg().atk===0||!T.secured(id))return 0;
  const s=E.site(id);return -Math.min(8,Math.floor(stage()*cfg().step/3)+(s.strain>=8?3:0))
 }
 function restockModifier(id){if(cfg().atk===0||!H.enemy(id))return 0;
  return num(cfg().stock+(cycle().factor===2?1:0)-Math.min(3,recentLosses()),0,7)
 }
 function maxCampaigns(){const m=cfg();if(m.atk===0)return 4;
  const crisis=strained()>=2||recentLosses()>=3;
  return crisis?Math.max(2,m.cap-2):m.cap
 }
 function targetModifier(target,id){if(cfg().atk===0||!T.secured(target)||!H.enemy(id))return 0;
  const e=E.site(target),f=T.record(target);
  return num((e.depot>=2?4:0)+(e.stock<=12?7:0)+(f.fort===0?5:0),0,16)
 }
 function onSiege(id,target,attackerWon){if(!valid(id)||!valid(target))return;
  const d=data(),rec={turn:T.data().turn,id,target,attackerWon:!!attackerWon};
  // A commander's single campaign resolves only once through v25.3 reset.
  const prev=d.outcomes[0];if(prev&&prev.turn===rec.turn&&prev.id===id&&prev.target===target&&prev.attackerWon===rec.attackerWon)return;
  d.outcomes.unshift(rec);d.outcomes.length=Math.min(12,d.outcomes.length);
  if(attackerWon){d.enemyWins++;stats.attackerVictories++}else{d.enemyLosses++;stats.defenderVictories++}
  if(d.battle?.id===id&&d.battle.target===target){d.battle=null;stats.manualDefenses++}
 }
 function risk(target){stats.forecastCalls++;if(!valid(target)||!T.secured(target))return null;
  const f=T.record(target),g=L.sector(target),s=E.site(target),neigh=T.neighbors(target),hostile=neigh.filter(id=>H.enemy(id));
  const threats=hostile.map(id=>({id,atk:H.attackPower(id),cmd:H.cmd(id)})).sort((a,b)=>b.atk-a.atk);
  const imminent=threats.filter(x=>x.cmd.target===target&&['rally','march','siege'].includes(x.cmd.phase));
  const attacker=Math.max(0,...threats.map(x=>x.atk));
  const defenders=H.defenders(target);const shortage=s.strain>=4||s.stock<12;
  const lead=imminent.some(x=>x.cmd.phase==='siege')?29:imminent.some(x=>x.cmd.phase==='march')?18:imminent.length?9:0;
  const diff=num((attacker-defenders)*.42,-24,35);
  const severity=num(4+hostile.length*8+f.pressure*.33+(100-f.control)*.12+
   (shortage?11:0)+(E.interdicted(target)?10:0)+lead+diff,0,100);
  return{target,name:name(target),severity,level:severity>=72?'심각':severity>=48?'높음':severity>=25?'주의':'안정',
   atk:attacker,def:defenders,near:hostile.length,imminent:imminent.length,control:f.control,loyalty:f.loyalty,
   stock:s.stock,strain:s.strain,blocked:E.interdicted(target),shortage,fort:f.fort,
   commander:imminent[0]?.id||null,phase:imminent[0]?.cmd?.phase||null};
 }
 function forecast(){return keys().filter(id=>T.secured(id)).map(risk).sort((a,b)=>b.severity-a.severity||keys().indexOf(a.target)-keys().indexOf(b.target))}
 function tick(turn){const d=data(),now=num(turn,0,999999);if(now<=d.lastTurn)return false;
  d.lastTurn=now;d.turns++;stats.ticks++;
  const active=forecast(),fronts=active.filter(x=>x.near>0).length;
  const avg=active.length?Math.round(active.reduce((a,x)=>a+x.severity,0)/active.length):0;
  const row={turn:now,owned:owned(),fronts,active:H.operations(),risk:avg,phase:stage(now),income:E.data().turnRevenue};
  if(strained()>=2||recentLosses()>=3)stats.earlyCushions++;
  d.history.unshift(row);d.history.length=Math.min(48,d.history.length);
  d.avgRisk=avg;d.pressurePeak=Math.max(d.pressurePeak,...active.map(x=>x.severity),0);
  // The record tracks only one authoritative strategy turn, not wall-clock time.
  return true
 }
 const save0=Save.save;let saving=false;
 Save.save=function(){if(saving)return save0.apply(this,arguments);saving=true;
  let prev=null;
  try{if(this.data?.balance255&&this.data?.territory250&&T.data().turn>data().lastTurn){
   prev=JSON.stringify(data());tick(T.data().turn);
  }
   const ok=save0.apply(this,arguments);
   if(ok===false&&prev){this.data.balance255=JSON.parse(prev);stats.failedSaves++}
   return ok;
  }catch(err){if(prev)this.data.balance255=JSON.parse(prev);throw err}finally{saving=false}
 };
 function setMode(mode){if(!Object.hasOwn(MODES,mode))return false;
  const d=data(),turn=T.data().turn;
  if(d.mode===mode||turn<d.lastChangeTurn+4||D.data().active||!!Save.data.run)return false;
  const old=JSON.stringify(d);d.mode=mode;d.lastChangeTurn=turn;
  if(!Save.save()){Save.data.balance255=JSON.parse(old);return false}
  stats.modeChanges++;return true
 }
 function getBattle(id,target,nonce){if(!id||!valid(id)||!valid(target)||!nonce)return null;
  const d=data();if(d.battle?.nonce===nonce&&d.battle.id===id)return d.battle;
  const rank=stage(),m=cfg(),front=T.record(target);
  const s={nonce:String(nonce).slice(0,90),id,target,
   rmul:clamp(m.wave*(.6+rank*.1)+(front.pressure>=75?.025:0),0,.36),
   wave:clamp(m.wave*(.8+rank*.08),0,.36)};
  const previous=d.battle;d.battle=s;if(!Save.save()){d.battle=previous;return null}return s
 }
 const Scene=D.DefenseScene,enter0=Scene.prototype.enter;
 Scene.prototype.enter=function(){const out=enter0.apply(this,arguments);
  if(this.azCommander253){const spec=getBattle(this.azCommander253,this.id,this.nonce);
   if(spec){this.rmul=clamp(this.rmul+spec.rmul,1,2.35);this.azBalance255=spec;
    if(spec.rmul>0)stats.tacticalBuffs++}
  }return out
 };
 const spawn0=Scene.prototype.spawnEnemy;
 Scene.prototype.spawnEnemy=function(){const unit=spawn0.apply(this,arguments),s=this.azBalance255;
  if(unit&&s?.wave>0){const mul=1+s.wave;
   unit.maxhp=Math.max(1,Math.round(unit.maxhp*mul));unit.hp=Math.max(1,Math.round(unit.hp*mul));
  }return unit
 };
 function openTarget(id){const r=risk(id);if(!r)return openMap();
  const cards=[{key:'command',title:'적 군단 정보·정찰·전선 동원',tag:'[I] 지휘실',desc:'다가오는 적 작전을 정찰·교란하거나 주둔군을 동원합니다.',color:'#f0be9c'},
   {key:'supply',title:'보급로·시설·봉쇄 대응',tag:'[U] 경제',desc:'식량 생산과 수송로를 보호하고 적 봉쇄를 돌파합니다.',color:'#a3ddca'},
   {key:'legion',title:'군단 배치 및 파병 관리',tag:'[M] 군단',desc:'방어 부대를 배치·이동시켜 위협 전선을 보강합니다.',color:'#b5cce9'},
   {key:'back',title:'전략 위험도 현황으로 돌아가기',tag:'돌아가기',desc:'다른 전선을 비교합니다.',color:'#b9c5c6'}];
  UI.open({type:'cards',title:`전선 위험도 ${r.severity}/100 · ${r.name}`,
   sub:`적 공격력 ${r.atk} / 우리 방어력 ${r.def} · 통제 ${r.control}% · 식량 ${r.stock} · 적 인접 ${r.near} · ${r.level}`,cw:270,cards,
   onPick:i=>{const q=cards[i];if(!q)return;
    if(q.key==='command')return H.openMap();if(q.key==='supply')return E.openSector(id);
    if(q.key==='legion')return L.openMap();return openMap()
   },esc:openMap});
 }
 function openMode(){const d=data(),turn=T.data().turn,locked=turn<d.lastChangeTurn+4||!!D.data().active||!!Save.data.run;
  const cards=Object.entries(MODES).map(([key,m])=>({key,title:m.label,tag:m.tag,desc:key===d.mode?'현재 선택된 난이도 · 기존 진행 유지':
   locked?`난이도 전환 잠금 · ${Math.max(0,d.lastChangeTurn+4-turn)}전략턴 또는 진행 중 전투 종료 필요`:
   '전선 전투·공성 전력·동시 작전 상한을 영구 프로필에 적용',color:key===d.mode?'#9fe0c9':'#dcc59e',off:key===d.mode||locked}));
  cards.push({key:'back',title:'위험도 지도 복귀',tag:'돌아가기',desc:'23개 군체 위협도와 예상 전투력 표시',color:'#b6c9ce'});
  UI.open({type:'cards',title:'전략 전쟁 난이도 · 캠페인 조정',sub:`현재 ${MODES[d.mode].label} · 전략턴 ${turn} · 4턴 변경 제한 · 보상/원화 수정 없음`,cw:295,cards,
   onPick:i=>{const item=cards[i];if(!item||item.off)return; if(item.key==='back')return openMap();
    if(setMode(item.key)){Sfx.play('buy');openMode()}else Sfx.play('deny')},esc:openMap});
 }
 function openMap(){const d=data(),rows=forecast(),phase=cycle(),hot=rows.filter(x=>x.severity>=72).length;
  const opts=[...rows.map(x=>({n:`${x.name} · ${x.level} ${x.severity}/100`,d:`적 ${x.atk} / 수비 ${x.def} · 통제 ${x.control}% · 식량 ${x.stock} · ${x.phase||'인접 위협'} · ${x.blocked?'차단':'수송 가능'}`,right:x.severity>=72?'긴급':x.severity>=48?'경계':'검토',rc:x.severity>=72?'#ec9487':x.severity>=48?'#e9c28a':'#93dac1'})),
   {n:'전쟁 난이도 설정',d:`${MODES[d.mode].label} · 현재 ${phase.tag} · 확장 단계 ${stage()+1}/5`,right:'변경',rc:'#edcf96'},
   {n:'전선 위험도 지도 닫기',d:`전략턴 ${T.data().turn} · 고위험 ${hot}곳 · 최근 적 승리 ${d.enemyWins} / 패배 ${d.enemyLosses}`,right:'나가기',rc:'#b7c9cb'}];
  UI.open({type:'list',title:'23군체 군단전쟁 · 전략 난이도·위험도',
   line:`[Y] ${MODES[d.mode].label} · 전쟁 ${phase.tag} · 평균 위협 ${rows.length?Math.round(rows.reduce((sum,x)=>sum+x.severity,0)/rows.length):0}/100 · 작전 ${H.operations()}개`,npc:'npc_merchant',rows:()=>opts,count:()=>opts.length,
   onPick:i=>i<rows.length?openTarget(rows[i].target):i===rows.length?openMode():UI.close(),esc:()=>UI.close()})
 }
 const hub0=HubScene.prototype.update;HubScene.prototype.update=function(dt){if(!UI.active&&Input.hit('KeyY')){openMap();return}return hub0.apply(this,arguments)};
 const hud0=HubScene.prototype.hud;HubScene.prototype.hud=function(c){const o=hud0.apply(this,arguments);
  if(!UI.active){const d=data();TText(c,`[Y] 전쟁 난이도·전선 위험도 · ${d.mode==='standard'?'표준':MODES[d.mode].label.split(' · ')[0]}`,950,578,{s:12,c:'#e5c8a2',b:false})}
  return o;
 };
 const TText=(typeof window.T==='function'?window.T:(...args)=>{});
 window.__AZ_BALANCE255={version:VERSION,MODES,stats,normalize,data,stage,cycle,attackModifier,defenderModifier,restockModifier,maxCampaigns,targetModifier,
  recentLosses,risk,forecast,tick,onSiege,setMode,getBattle,openMap,openMode,openTarget};
})();
