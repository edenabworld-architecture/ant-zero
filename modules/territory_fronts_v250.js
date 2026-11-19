'use strict';
/* ANT//ZERO v25.0 — PERSISTENT TERRITORY / MULTI-FRONT CAMPAIGN
 * Strategic turns occur ONLY at resolved expeditions, never in idle/background.
 * This builds on v21.2 diplomatic decisions, v22.3 council, and v24.9 siege.
 * No new PNG, combat damage changes, or modifications to original missions.
 */
(function(){
 const VERSION='25.0-territory-fronts',DIP=window.__AZ_DIPLOMACY212,COUNCIL=window.__AZ_DIPLOMACY223;
 if(!DIP||!COUNCIL||!window.__AZ_REBELLION249)throw Error('Territory Fronts v25.0 requires diplomacy and rebellion v24.9');
 const COLOR={player:'#93f6cd',ally:'#93d8ff',contested:'#ffa77c',neutral:'#a5abb5',hostile:'#ff6c89'};
 const TAG={player:'점령',ally:'동맹',contested:'반란',neutral:'미확보',hostile:'적대'};
 const lim=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(Number(v))?Number(v):a)),num=(v,a,b)=>Math.floor(lim(v,a,b));
 const ids=()=>window.__AZ_TARGET200?.keys?.slice()||[];
 const valid=id=>ids().includes(id);
 const name=id=>window.__AZ_TARGET200?.nameOf?.(id)||id;
 const initial=()=>({owner:'neutral',control:0,pressure:0,loyalty:50,fort:0,wins:0,defenses:0,raids:0,reliefTurn:-1,last:'none'});
 function cleanCol(v){const s=v&&typeof v==='object'&&!Array.isArray(v)?v:{},r=initial();
  r.owner=['neutral','player','ally','hostile','contested'].includes(s.owner)?s.owner:'neutral';
  r.control=num(s.control,0,100);r.pressure=num(s.pressure,0,100);r.loyalty=num(s.loyalty,0,100);r.fort=num(s.fort,0,3);
  r.wins=num(s.wins,0,9999);r.defenses=num(s.defenses,0,9999);r.raids=num(s.raids,0,9999);r.reliefTurn=num(s.reliefTurn,-1,999999);
  r.last=['none','conquest','alliance','truce','hold','defeat','raid','defense','revolt','lost','relief','fort'].includes(s.last)?s.last:'none';
  if(r.owner==='neutral'||r.owner==='hostile'){r.fort=0;r.control=0}
  if(r.owner==='contested')r.loyalty=Math.min(r.loyalty,24);
  return r;
 }
 const initialMap=()=>({version:1,turn:0,history:[],colonies:{}});
 function normalize(v){const a=v&&typeof v==='object'&&!Array.isArray(v)?v:{},out=initialMap();out.turn=num(a.turn,0,999999);
  for(const id of ids())out.colonies[id]=cleanCol(a.colonies?.[id]);
  const allowed=['conquest','alliance','truce','hold','defeat','raid','defense','revolt','lost','relief','fort'];
  out.history=Array.isArray(a.history)?a.history.filter(e=>e&&valid(e.id)&&allowed.includes(e.kind)).slice(0,60).map(e=>({id:e.id,kind:e.kind,turn:num(e.turn,0,999999),note:typeof e.note==='string'?e.note.slice(0,100):''})):[];
  return out;
 }
 const stats={resolved:0,captures:0,alliances:0,raids:0,revolts:0,losses:0,reinforcements:0,fortifications:0,reliefs:0,turns:0,opens:0,restores:0};
 const def0=Save.def;Save.def=function(){const d=def0.apply(this,arguments);d.territory250=initialMap();return d};
 const load0=Save.load;Save.load=function(){const x=load0.apply(this,arguments);if(this.data)this.data.territory250=normalize(this.data.territory250);return x};
 function data(){if(!Save.data)Save.data=Save.def();if(!Save.data.territory250)Save.data.territory250=normalize(null);return Save.data.territory250}
 function record(id){if(!valid(id))return null;const d=data();return d.colonies[id]||(d.colonies[id]=initial())}
 // Stable strategic corridors, ordered by the canonical target registry. The two
 // adjacent lanes per colony are intentional virtual supply routes, not geography.
 function neighbors(id){const k=ids(),i=k.indexOf(id);if(i<0||k.length<2)return[];return [...new Set([k[(i+k.length-1)%k.length],k[(i+1)%k.length]])].filter(x=>x!==id)}
 function log(id,kind,note){const d=data();d.history.unshift({id,kind,turn:d.turn,note:String(note||'').slice(0,100)});d.history.length=Math.min(60,d.history.length)}
 function secured(id){const c=record(id);return c&&(c.owner==='player'||c.owner==='ally')}
 function supply(id){if(!valid(id))return 0;return Math.min(3,neighbors(id).reduce((n,k)=>{const c=record(k);return n+(secured(k)?1+(c.fort>=2?1:0):0)},0))}
 function status(){const a={player:0,ally:0,contested:0,hostile:0,neutral:0,fronts:0,turn:data().turn};
  for(const id of ids()){const c=record(id);a[c.owner]++;if(secured(id)&&neighbors(id).some(k=>!secured(k)))a.fronts++}return a}
 function stategate(id){const c=record(id);if(!c)return;if(c.owner==='player'||c.owner==='ally'){
  const rel=DIP.record(id);if(rel.rebel&&c.loyalty<=25){c.owner='contested';c.loyalty=Math.min(c.loyalty,20);c.fort=Math.max(0,c.fort-1);stats.revolts++;window.__AZ_LEGION251?.onLoss?.(id,'revolt');log(id,'revolt','봉기 확산으로 영토 통제가 흔들립니다')}
 }}
 function lose(id,c,why){c.owner='hostile';c.control=0;c.fort=0;c.last='lost';stats.losses++;
  // A fallen sector must become hostile in the authoritative diplomatic state,
  // otherwise the original game may incorrectly spawn friendly weak enemies.
  window.__AZ_LEGION251?.onLoss?.(id,'lost');const r=DIP.record(id);r.rep=Math.min(-30,r.rep-45);r.uprising=Math.max(75,r.uprising);r.rebel=true;DIP.sync(r);
  const council=COUNCIL.colony(id);council.exhaustion=Math.max(70,council.exhaustion);
  log(id,'lost',why||'방어선 붕괴 · 영토 상실');
 }
 function tickFronts(skipId){const d=data();d.turn=Math.min(999999,d.turn+1);stats.turns++;
  // One bounded, deterministic strategic turn per completed expedition.
  // New captures cannot immediately be raided on the same settlement.
  for(const id of ids()){
   if(id===skipId)continue;
   const c=record(id);if(!secured(id))continue;stategate(id);if(!secured(id))continue;
   const near=neighbors(id),hostile=near.filter(n=>{const t=record(n);return t.owner==='hostile'||t.owner==='contested'||['hostile','rebel'].includes(DIP.stateOf(n))}).length;
   const open=near.filter(n=>!secured(n)).length;
   const cover=near.filter(n=>secured(n)).length;
   const gain=Math.max(0,3+hostile*8+open*3-cover*3-c.fort*6);
   c.pressure=num(c.pressure+gain,0,100);
   window.__AZ_LEGION251?.frontAction?.(id,c,d.turn);
   if(c.pressure>=70){c.pressure=25;c.raids++;stats.raids++;const hit=Math.max(7,20-c.fort*4),loy=Math.max(3,12-c.fort*3);
    const defense=window.__AZ_LEGION251?.interceptRaid?.(id,{hit,loyalty:loy,turn:d.turn,hostile,open});
    const actualHit=num(defense?.hit??hit,0,hit),actualLoy=num(defense?.loyalty??loy,0,loy);
    c.control=Math.max(0,c.control-actualHit);c.loyalty=Math.max(0,c.loyalty-actualLoy);
    if(defense?.repelled){c.defenses++;c.last='defense';log(id,'defense',`주둔 군단 방어 성공 · 통제력 손실 0`)}
    else{c.last='raid';log(id,'raid',`전선 기습 · 통제력 -${actualHit}`);const rel=DIP.record(id);rel.uprising=num(rel.uprising+Math.max(2,10-c.fort*2),0,100);DIP.sync(rel)}
    if(c.control<=0)lose(id,c,'방어선 붕괴 · 영토 상실')
    else stategate(id);
   }
  }
 }
 function resolve(sc,win,quit){if(!sc||sc.training||!sc.done||!valid(sc.target)||sc.__azTerritorySettled250||quit)return null;
  const id=sc.target,c=record(id),before=c.owner,decision=win?(sc.__dipDecision?.key||'hold'):'defeat';
  sc.__azTerritorySettled250=true;c.last=decision;c.wins+=win?1:0;
  if(win){
   if(decision==='conquest'){
    c.owner='player';c.control=num(Math.max(c.control,45)+25+(sc.__azWar249?.outcome==='crushed'?10:0),0,100);
    c.loyalty=num(c.loyalty-4,0,100);c.pressure=Math.max(0,c.pressure-14);c.defenses+=(before==='player'?1:0);stats.captures++;
   }else if(decision==='alliance'){
    c.owner='ally';c.control=Math.max(75,c.control);c.loyalty=Math.max(80,c.loyalty);c.pressure=Math.max(0,c.pressure-35);stats.alliances++;
   }else if(decision==='truce'){
    c.pressure=Math.max(0,c.pressure-24);c.loyalty=Math.min(100,c.loyalty+13);c.control=Math.min(100,c.control+(secured(id)?12:0));
    if(before==='contested'){c.owner='neutral';c.control=0;c.fort=0}
   }else{
    c.pressure=Math.max(0,c.pressure-8);c.loyalty=Math.min(100,c.loyalty+3);
   }
  }else{
   c.pressure=num(c.pressure+22,0,100);if(secured(id)){c.control=Math.max(0,c.control-20);c.loyalty=Math.max(0,c.loyalty-8);if(c.control===0)lose(id,c,'원정 패배 · 영토 상실')}
  }
  window.__AZ_LEGION251?.onOutcome?.(id,c,{win:!!win,decision,turn:data().turn+1});
  log(id,decision,win?`원정 승리 · ${TAG[c.owner]}`:'원정 패배 · 방어선 후퇴');
  tickFronts(id);stategate(id);stats.resolved++;Save.save();
  return{decision,owner:c.owner,control:c.control,pressure:c.pressure,supply:supply(id),turn:data().turn};
 }
 // Only a preexisting neighboring holding supplies this run. Reload cannot
 // regenerate supplies, and older saves do not gain retroactive bonuses.
 const enter0=RunScene.prototype.enter;RunScene.prototype.enter=function(){const out=enter0.apply(this,arguments);if(!valid(this.target)||this.training)return out;
  const saved=this.o?.resume?.territoryRun250;
  if(saved&&saved.version===1){this.__azSupply250=num(saved.supply,0,3);this.__azSupplyApplied250=!!saved.applied;stats.restores++;return out}
  this.__azSupply250=this.o?.resume?0:supply(this.target);this.__azSupplyApplied250=true;
  if(!this.o?.resume&&this.__azSupply250>0&&this.player){
   this.player.ward=num((this.player.ward||0)+1,0,99);this.resinRun=(this.resinRun||0)+this.__azSupply250*8;
   stats.reinforcements++;if(typeof HUD!=='undefined')HUD.say('인접 영토 군단 보급','#93f6cd',`보급로 ${this.__azSupply250} · 보호막 +1 · 수액 +${this.__azSupply250*8}`);
  }return out;
 };
 const snap0=RunScene.prototype.snapshot;RunScene.prototype.snapshot=function(k){const out=snap0.apply(this,arguments);if(out&&valid(this.target)&&Save.data.run){Save.data.run.territoryRun250={version:1,supply:num(this.__azSupply250||0,0,3),applied:true};Save.save()}return out};
 const cap0=RunState.capture,restore0=RunState.restore;
 RunState.capture=function(sc){const q=cap0.apply(this,arguments);if(q?.globals&&valid(sc?.target))q.globals.territoryRun250={version:1,supply:num(sc.__azSupply250||0,0,3),applied:true};return q};
 RunState.restore=function(sc,q){const out=restore0.apply(this,arguments);if(out&&valid(sc?.target)){sc.__azSupply250=num(q?.globals?.territoryRun250?.supply,0,3);sc.__azSupplyApplied250=true;stats.restores++}return out};
 const fin0=RunScene.prototype.finish;RunScene.prototype.finish=function(win,quit){const out=fin0.apply(this,arguments),r=resolve(this,!!win,!!quit);
  if(r&&UI.modal?.type==='result'&&Array.isArray(UI.modal.rows))UI.modal.rows.splice(6,0,['영토 전선',`${TAG[r.owner]} · 통제 ${r.control}% · 압박 ${r.pressure}% · 전략 턴 ${r.turn}`,COLOR[r.owner]]);
  return out};
 // Defense/relief costs are bounded, permanent and require an owned or allied lane.
 function fortify(id){const c=record(id),d=COUNCIL.data();if(!c||!secured(id)||c.fort>=3)return false;
  const inf=1+c.fort,resin=75+c.fort*50;if(d.influence<inf||(Save.data.resin||0)<resin)return false;
  d.influence-=inf;Save.data.resin-=resin;c.fort++;c.pressure=Math.max(0,c.pressure-12);c.last='fort';stats.fortifications++;
  log(id,'fort',`수비대 Lv${c.fort}/3 · 압박 -12`);Save.save();return true}
 function relief(id){const c=record(id),d=COUNCIL.data();if(!c||!secured(id)||c.reliefTurn===data().turn||d.influence<1||(Save.data.resin||0)<35)return false;
  d.influence-=1;Save.data.resin-=35;c.reliefTurn=data().turn;c.pressure=Math.max(0,c.pressure-25);c.loyalty=Math.min(100,c.loyalty+20);c.last='relief';stats.reliefs++;
  log(id,'relief','현지 구호 · 압박 -25 · 충성 +20');Save.save();return true}
 function list(){const s=status();stats.opens++;
  const keys=ids(),rows=()=>[...keys.map(id=>{const c=record(id);return{n:`${name(id)} · ${TAG[c.owner]}`,d:`통제 ${c.control}% · 압박 ${c.pressure}% · 충성 ${c.loyalty}% · 수비대 ${c.fort}/3`,right:`보급 +${supply(id)}`,rc:COLOR[c.owner]}}),{n:'전선 지도 닫기',d:`전략 턴 ${s.turn} · 점령 ${s.player} · 동맹 ${s.ally} · 전선 ${s.fronts}`,right:'돌아가기',rc:COLOR.neutral}];
  UI.open({type:'list',title:'군단 전선 · 영토 전략 지도',line:`N · 전략 턴 ${s.turn} · 점령 ${s.player} · 동맹 ${s.ally} · 반란 ${s.contested} · 기습 ${stats.raids}`,npc:'npc_merchant',rows,count:()=>rows().length,onPick:i=>i>=keys.length?UI.close():detail(keys[i]),esc:()=>UI.close()})
 }
 function detail(id){const c=record(id),near=neighbors(id),q=COUNCIL.data(),costInf=1+c.fort,costRes=75+c.fort*50,held=secured(id);
  const cards=[{key:'expedition',title:'이 군체로 출정',tag:'표적 변경',desc:'기존 원정 게시판에서 무기·난이도·계약을 선택합니다.',color:'#ffe19a'},
   {key:'fort',title:'전선 주둔군 강화',tag:`영향력 ${costInf} · 수액 ${costRes}`,desc:`수비대 Lv${c.fort}/3 · 적 기습을 막고 압박을 감소시킵니다.`,color:COLOR.player,off:!held||c.fort>=3||q.influence<costInf||(Save.data.resin||0)<costRes},
   {key:'relief',title:'페로몬 구호령',tag:'영향력 1 · 수액 35',desc:'압박 -25 · 충성 +20. 한 전략 턴에 한 번만 적용합니다.',color:COLOR.ally,off:!held||c.reliefTurn===data().turn||q.influence<1||(Save.data.resin||0)<35},
   {key:'return',title:'영토 전략 지도로',tag:'돌아가기',desc:`인접 전선 ${near.map(n=>name(n)).join(' / ')} · 통제 ${c.control}% · 압박 ${c.pressure}%`,color:COLOR.neutral}];
  UI.open({type:'cards',title:`영토 작전 · ${name(id)}`,sub:`${TAG[c.owner]} · 군체 충성 ${c.loyalty}% · 인접 ${near.length}전선 · 보유 영향력 ${q.influence}`,cw:260,cards,onPick:i=>{
   const item=cards[i];if(!item||item.off){if(typeof Sfx!=='undefined')Sfx.play('deny');return}
   if(item.key==='return'){list();return}
   if(item.key==='expedition'){Save.data.nextTarget=id;Save.save();UI.close();openExpeditionBoard();return}
   const ok=item.key==='fort'?fortify(id):relief(id);if(!ok){if(typeof Sfx!=='undefined')Sfx.play('deny');return}
   if(typeof Sfx!=='undefined')Sfx.play('buy');detail(id)
  },esc:list});
 }
 const update0=HubScene.prototype.update;HubScene.prototype.update=function(dt){if(!UI.active&&Input.hit('KeyN')){list();return}return update0.apply(this,arguments)};
 const hud0=HubScene.prototype.hud;HubScene.prototype.hud=function(x){const out=hud0.apply(this,arguments);if(!UI.active)T(x,'[N] 영토 전략 지도',32,685,{s:12,c:COLOR.ally,b:false});return out};
 window.__AZ_TERRITORY250={version:VERSION,stats,initial,normalize,data,record,neighbors,secured,supply,status,tickFronts,resolve,fortify,relief,list,detail};
})();
