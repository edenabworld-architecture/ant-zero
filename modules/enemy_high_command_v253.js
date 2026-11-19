'use strict';
/* ANT//ZERO v25.3 — 23-FACTION ENEMY HIGH COMMAND / CAMPAIGN SIEGES.
 * Persistent, deterministic, strictly turn-based strategy over v25.0 territory,
 * v25.1 legions and v25.2 playable defense. No art mutation or expedition loot.
 * Every order, operation and receipt has bounded permanent save representation.
 */
(function(){
 const TERR=window.__AZ_TERRITORY250,L=window.__AZ_LEGION251,D=window.__AZ_DEFENSE252;
 const DIP=window.__AZ_DIPLOMACY212,COUNCIL=window.__AZ_DIPLOMACY223;
 if(!TERR||!L||!D||!DIP||!COUNCIL)throw Error('High Command v25.3 requires Territory, Legion, Defense, Diplomacy');
 const VERSION='25.3-enemy-high-command',MAX_CAMPAIGNS=4,MAX_TARGET=2;
 const DOCTRINES=['포위·공성','기동·측면돌파','충격·돌격','소모·압박','기만·기습'];
 const PHASE={idle:'전력 회복',rally:'군단 집결',march:'진군 중',siege:'공성 임박',cooldown:'패잔병 재편'};
 const ORDERS={
  intel:{name:'정찰망 가동',cost:25,inf:1,desc:'적 집결·공격 방향 파악 · 방어력 +18'},
  raid:{name:'보급선 교란',cost:55,inf:2,desc:'적 보급 -24 · 침공 전력 직접 약화'},
  mobilize:{name:'전선 총동원',cost:45,inf:1,desc:'주둔 준비도 +24 · 방어력 +13'}
 };
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,Number.isFinite(+x)?+x:a));
 const int=(x,a,b)=>Math.floor(clamp(x,a,b));
 const ids=()=>window.__AZ_TARGET200?.keys?.slice()||[];
 const valid=id=>ids().includes(id),held=id=>!!TERR.secured(id),name=id=>window.__AZ_TARGET200?.nameOf?.(id)||id;
 const units=s=>['shield','runner','sapper'].reduce((n,k)=>n+(s?.[k]||0),0);
 const stats={turns:0,planned:0,marched:0,sieges:0,repelled:0,breaches:0,losses:0,manual:0,orders:0,scouts:0,raids:0,mobilized:0,spawns:0,flanks:0,opens:0,loadRejects:0};
 const freshCommander=(id)=>({phase:'idle',target:null,stageTurn:0,cooldown:0,stock:75+ids().indexOf(id)%6*9,morale:66,
  doctrine:ids().indexOf(id)%DOCTRINES.length,ops:0,victories:0,defeats:0,battleNonce:'',orders:[],lastTarget:null,pulses:0,nextPulse:0});
 const fresh=()=>{const d={version:1,lastTurn:0,commanders:{},history:[]};for(const id of ids())d.commanders[id]=freshCommander(id);return d};
 function cleanCommander(raw,id){const s=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{},c=freshCommander(id);
  c.phase=Object.hasOwn(PHASE,s.phase)?s.phase:'idle';c.target=valid(s.target)&&TERR.neighbors(id).includes(s.target)?s.target:null;
  c.stageTurn=int(s.stageTurn,0,999999);c.cooldown=int(s.cooldown,0,18);c.stock=int(s.stock,0,150);c.morale=int(s.morale,10,100);
  c.doctrine=ids().indexOf(id)%DOCTRINES.length;c.ops=int(s.ops,0,999999);c.victories=int(s.victories,0,999999);c.defeats=int(s.defeats,0,999999);
  c.battleNonce=typeof s.battleNonce==='string'?s.battleNonce.slice(0,90):'';
  c.orders=Array.isArray(s.orders)?[...new Set(s.orders.filter(k=>Object.hasOwn(ORDERS,k)))].slice(0,3):[];
  c.lastTarget=valid(s.lastTarget)?s.lastTarget:null;c.pulses=int(s.pulses,0,5);c.nextPulse=clamp(s.nextPulse,0,7200);
  if(!c.target||!['rally','march','siege'].includes(c.phase)){if(['rally','march','siege'].includes(c.phase))c.phase='idle';c.target=null;c.battleNonce='';c.orders=[];c.pulses=0;c.nextPulse=0}
  return c;
 }
 function normalize(v,turn){const s=v&&typeof v==='object'&&!Array.isArray(v)?v:{},d=fresh();
  d.lastTurn=int(s.version===1?s.lastTurn:turn,0,999999);
  for(const id of ids())d.commanders[id]=cleanCommander(s.commanders?.[id],id);
  const allowed=['rally','march','siege','repel','breach','manual','loss','counter','cancel'];
  d.history=Array.isArray(s.history)?s.history.filter(e=>e&&valid(e.id)&&valid(e.target)&&allowed.includes(e.kind)).slice(0,60)
   .map(e=>({id:e.id,target:e.target,kind:e.kind,turn:int(e.turn,0,999999),note:String(e.note||'').slice(0,100)})):[];
  return d;
 }
 const def0=Save.def;Save.def=function(){const d=def0.apply(this,arguments);d.highCommand253=fresh();return d};
 const load0=Save.load;Save.load=function(){const out=load0.apply(this,arguments);if(this.data){
  const prev=this.data.highCommand253;this.data.highCommand253=normalize(prev,this.data.territory250?.turn||0);
  if(prev&&prev.version===1&&Object.keys(prev.commanders||{}).length>ids().length)stats.loadRejects++;
 }return out};
 function data(){if(!Save.data)Save.data=Save.def();if(!Save.data.highCommand253)Save.data.highCommand253=normalize(null,TERR.data().turn);return Save.data.highCommand253}
 function cmd(id){if(!valid(id))return null;return data().commanders[id]||(data().commanders[id]=freshCommander(id))}
 function log(id,target,kind,note){const d=data();d.history.unshift({id,target,kind,turn:TERR.data().turn,note:String(note||'').slice(0,100)});d.history.length=Math.min(60,d.history.length)}
 function enemy(id){if(!valid(id)||held(id))return false;const c=TERR.record(id);
  return c.owner==='hostile'||c.owner==='contested'||['hostile','rebel'].includes(DIP.stateOf(id));}
 function engagedFor(target,except){return ids().filter(id=>id!==except&&cmd(id).target===target&&['rally','march','siege'].includes(cmd(id).phase)).length}
 function operations(){return ids().reduce((n,id)=>n+(['rally','march','siege'].includes(cmd(id).phase)?1:0),0)}
 function signal(id){if(!valid(id))return null;const camps=ids().map(k=>({from:k,c:cmd(k)})).filter(e=>e.c.target===id&&['rally','march','siege'].includes(e.c.phase));
  camps.sort((a,b)=>({siege:0,march:1,rally:2}[a.c.phase]-{siege:0,march:1,rally:2}[b.c.phase])||ids().indexOf(a.from)-ids().indexOf(b.from));
  return camps.length?{from:camps[0].from,...camps[0].c}:null}
 function defenders(target){const s=L.sector(target),c=TERR.record(target);return Math.floor(units(s)*8*(0.35+s.readiness/120)) +c.fort*14+Math.floor(c.control/16)+Math.floor(c.loyalty/20)+
   TERR.neighbors(target).reduce((n,k)=>n+(held(k)?6:0),0)+(s.stance==='hold'?8:0)+(window.__AZ_ECONOMY254?.defenseModifier?.(target)||0)+(window.__AZ_BALANCE255?.defenderModifier?.(target)||0)}
 function attackPower(id){const c=cmd(id);const atk=22+Math.floor(c.stock*.30)+Math.floor(c.morale*.20)+[15,10,17,8,12][c.doctrine];return Math.max(0,atk+(window.__AZ_ECONOMY254?.attackModifier?.(id)||0)+(window.__AZ_BALANCE255?.attackModifier?.(id)||0))}
 function readyFor(id,target){const c=cmd(id);if(!enemy(id)||!held(target)||!TERR.neighbors(id).includes(target))return false;
  if(!['rally','march','siege'].includes(c.phase)||c.target!==target)return false;
  return true}
 function reset(id,win,settled=false){const c=cmd(id),target=c.target;if(settled)window.__AZ_BALANCE255?.onSiege?.(id,target,win);c.phase='cooldown';c.cooldown=win?4:3;c.lastTarget=c.target;c.target=null;c.battleNonce='';c.orders=[];c.pulses=0;c.nextPulse=0;
  c.morale=int(c.morale+(win?8:-12),10,100);c.stock=int(c.stock-(win?24:37),0,150);if(win)c.victories++;else c.defeats++}
 function lost(target,c,id){if(!held(target))return;
  c.owner='hostile';c.control=0;c.fort=0;c.last='lost';TERR.stats.losses++;L.onLoss(target,'lost');
  const rel=DIP.record(target);rel.rep=Math.min(-30,rel.rep-45);rel.uprising=Math.max(75,rel.uprising);rel.rebel=true;DIP.sync(rel);
  COUNCIL.colony(target).exhaustion=Math.max(70,COUNCIL.colony(target).exhaustion);
  log(id,target,'loss','적 군단 공성으로 영토 상실');stats.losses++;
 }
 function autoSiege(id,turn){const c=cmd(id),target=c.target;
  if(!readyFor(id,target)){if(c.target)log(id,c.target,'cancel','전선이 변경되어 작전을 종료합니다');reset(id,false);return}
  // The player must be able to finish a saved battle before strategic auto-resolution.
  if(Save.data.defense252?.active?.id===target)return;
  let attack=attackPower(id),defense=defenders(target);
  if(c.orders.includes('intel'))defense+=18;
  if(c.orders.includes('mobilize'))defense+=13;
  const s=L.sector(target),front=TERR.record(target),old=front.control;
  const won=attack>defense;
  if(won){const hit=int(9+Math.floor((attack-defense)/2.25),9,34);
   front.control=Math.max(0,front.control-hit);front.loyalty=Math.max(0,front.loyalty-Math.floor(hit*.34));front.pressure=Math.min(100,front.pressure+12);
   s.readiness=Math.max(0,s.readiness-12);front.raids++;TERR.stats.raids++;stats.breaches++;
   if(front.control===0)lost(target,front,id);
   else{front.last='raid';const rel=DIP.record(target);rel.uprising=int(rel.uprising+6,0,100);DIP.sync(rel)}
   log(id,target,'breach',`적 지휘관 돌파 · 통제 ${old} → ${front.control}`);
  }else{front.control=Math.min(100,front.control+3);front.pressure=Math.max(0,front.pressure-12);front.defenses++;
   s.readiness=Math.max(0,s.readiness-5);s.defended++;stats.repelled++;
   log(id,target,'repel',`주둔군 공성 격퇴 · 공격 ${attack} / 방어 ${defense}`);
  }
  reset(id,won,true);
 }
 function chooseTarget(id){const c=cmd(id);const choices=TERR.neighbors(id).filter(k=>held(k)&&engagedFor(k,id)<MAX_TARGET);
  if(!choices.length)return null;
  choices.sort((a,b)=>{
   const score=k=>{const v=TERR.record(k),s=L.sector(k);
    return Math.floor((100-v.control)*.35+v.pressure*.28+20-v.fort*8-units(s)*7-s.readiness*.03+
     (v.owner==='player'?8:0)+(c.lastTarget===k?-14:0)+(ids().indexOf(k)%3)+(window.__AZ_BALANCE255?.targetModifier?.(k,id)||0));};
   return score(b)-score(a)||ids().indexOf(a)-ids().indexOf(b);
  });return choices[0]
 }
 function turnStep(turn){const d=data(),k=int(turn,0,999999);if(k<=d.lastTurn)return false;
  // Advance once per committed strategic turn, never per render-frame or save.
  d.lastTurn=k;stats.turns++;
  for(const id of ids()){
   const c=cmd(id);
   if(!enemy(id)){if(['rally','march','siege'].includes(c.phase)&&c.target)log(id,c.target,'cancel','군체 외교 상태 변경 · 공격 중단');
    c.phase='idle';c.target=null;c.battleNonce='';c.orders=[];c.cooldown=0;continue}
   c.stock=int(c.stock+6+ids().indexOf(id)%5+(window.__AZ_ECONOMY254?.enemyRestockModifier?.(id)||0)+(window.__AZ_BALANCE255?.restockModifier?.(id)||0),0,150);
   c.morale=int(c.morale+1,10,100);
   if(c.phase==='cooldown'){if(--c.cooldown<=0)c.phase='idle';continue}
   if(c.phase==='idle')continue;
   if(!c.target||!held(c.target)){if(c.target)log(id,c.target,'cancel','전선 소유 변경 · 진격 취소');reset(id,false);continue}
   if(c.battleNonce)continue;
   if(c.stageTurn>=k)continue;
   if(c.phase==='rally'){c.phase='march';c.stageTurn=k;stats.marched++;log(id,c.target,'march','적 군단 진군 중 · 요격/정찰 가능')}
   else if(c.phase==='march'){c.phase='siege';c.stageTurn=k;stats.sieges++;log(id,c.target,'siege','공성 경보 · 직접 수비로 결전 가능')}
   else if(c.phase==='siege')autoSiege(id,k);
  }
  // Rallies are capped globally and never jump straight into damage.
  const order=ids().filter(id=>enemy(id)&&cmd(id).phase==='idle'&&cmd(id).stock>=30);
  order.sort((a,b)=>cmd(b).stock-cmd(a).stock||ids().indexOf(a)-ids().indexOf(b));
  for(const id of order){if(operations()>=(window.__AZ_BALANCE255?.maxCampaigns?.()||MAX_CAMPAIGNS))break;
   const target=chooseTarget(id);if(!target)continue;
   const c=cmd(id);c.phase='rally';c.target=target;c.stageTurn=k;c.ops++;c.orders=[];stats.planned++;
   log(id,target,'rally',`${DOCTRINES[c.doctrine]} · 적 군단 집결 경고`);
  }return true;
 }
 function assignBattle(){const active=Save.data?.defense252?.active;
  if(!active?.nonce||!valid(active.id))return;
  const found=ids().find(id=>{const c=cmd(id);return c.target===active.id&&c.phase==='siege'&&(!c.battleNonce||c.battleNonce===active.nonce)});
  if(!found)return;const c=cmd(found);c.battleNonce=active.nonce;
 }
 const save0=Save.save;let saving=false;
 Save.save=function(){if(saving)return save0.apply(this,arguments);saving=true;
  try{if(this.data?.highCommand253&&this.data?.territory250){
   // Every existing v25.0/v25.2 settlement invokes Save.save AFTER tickFronts.
   const d=data(),turn=TERR.data().turn;if(turn>d.lastTurn)turnStep(turn);
   assignBattle();
  }return save0.apply(this,arguments)}finally{saving=false}
 };
 function order(id,type){const c=cmd(id),o=ORDERS[type];if(!o||!c?.target||!readyFor(id,c.target)||c.battleNonce||c.orders.includes(type))return false;
  const q=COUNCIL.data();if(q.influence<o.inf||(Save.data.resin||0)<o.cost)return false;
  const prevRes=Save.data.resin,prevInf=q.influence,prevOrders=[...c.orders],prevStock=c.stock,prevReady=L.sector(c.target).readiness;
  Save.data.resin-=o.cost;q.influence-=o.inf;c.orders.push(type);
  if(type==='raid')c.stock=Math.max(0,c.stock-24);
  if(type==='mobilize')L.sector(c.target).readiness=Math.min(100,prevReady+24);
  if(!Save.save()){Save.data.resin=prevRes;q.influence=prevInf;c.orders=prevOrders;c.stock=prevStock;L.sector(c.target).readiness=prevReady;return false}
  stats.orders++;if(type==='intel')stats.scouts++;if(type==='raid')stats.raids++;if(type==='mobilize')stats.mobilized++;
  log(id,c.target,'counter',`${o.name} 시행 · 일회성 군단 대응`);return true;
 }
 // Battle integration: a playable defense consumes a specific commander's siege,
 // not a second expedition/raid receipt. The v25.2 settlement stays authoritative.
 const Scene=D.DefenseScene;
 const enter0=Scene.prototype.enter;Scene.prototype.enter=function(){const r=enter0.apply(this,arguments);
  const d=data(),id=ids().find(k=>d.commanders[k]?.battleNonce===this.nonce&&d.commanders[k].target===this.id);
  this.azCommander253=id||null;
  if(id){const c=cmd(id);this.rmul=clamp(this.rmul+(c.stock/150)*.15,1,1.9);
   if(!this.initMission.live&&c.orders.includes('intel'))this.player.ward=Math.min(99,(this.player.ward||0)+1);
   HUD.say('적 지휘관 공성전','#f2b28e',`${name(id)} · ${DOCTRINES[c.doctrine]} · 제3파 정예 돌파`)}
  return r;
 };
 const spawn0=Scene.prototype.spawnEnemy;Scene.prototype.spawnEnemy=function(type,x,y){const id=this.azCommander253,c=id?cmd(id):null;
  if(c&&this.wave>=2){
   const p=(this.world?.enemies?.length||0)+this.kills;
   // Commander doctrine concentrates two of every three troop movements.
   if(p%3!==0){const B=this.world.B,lane=(c.doctrine+this.wave)%3;
    const pts=[{x:B.cx-B.rx*.68,y:B.cy-B.ry*.23},{x:B.cx+B.rx*.68,y:B.cy-B.ry*.23},{x:B.cx,y:B.cy+B.ry*.61}];
    const v=pts[lane];x=v.x+(p%5-2)*6;y=v.y+(p%4-1.5)*6;stats.flanks++;
   }
  }
  const e=spawn0.call(this,type,x,y);
  if(e&&c){e.maxhp=Math.round(e.maxhp*(1.08+c.morale/360));e.hp=Math.round(e.hp*(1.08+c.morale/360));
   if(this.wave===3)e.azDefRole252='breach';stats.spawns++}
  return e;
 };
 const update0=Scene.prototype.update;Scene.prototype.update=function(dt){const r=update0.apply(this,arguments);
  const id=this.azCommander253;if(!id||this.done||UI.active||this.phase==='break'||this.wave<2)return r;
  const c=cmd(id);if(!c||c.battleNonce!==this.nonce)return r;
  if(c.nextPulse===0)c.nextPulse=Math.max(8,this.elapsed+8);
  if(this.elapsed>=c.nextPulse&&c.pulses<(c.orders.includes('raid')?3:5)&&this.world.enemies.length<34){
   const f=window.__AZ_TARGET200?.COLONIES?.[id]?.f,unit=ENEMY[f+'_soldier']?f+'_soldier':'soldier';
   const B=this.world.B,side=(c.doctrine+this.wave+c.pulses)%3;
   const x=side===0?B.cx-B.rx*.7:side===1?B.cx+B.rx*.7:B.cx;
   const y=side===2?B.cy+B.ry*.64:B.cy-B.ry*.22;
   for(let i=0;i<2&&this.world.enemies.length<38;i++){
    const e=this.spawnEnemy(unit,x+i*10,y+i*7);if(e){e.azDef252=true;e.azDefRole252='breach';e.azFortCD252=.7;e.azDefLane252=side}}
   c.pulses++;c.nextPulse=this.elapsed+9.2;
   HUD.say('적 지휘관 증원 명령','#e7a087',`측면 ${side+1}번 · 돌파조 증원 ${c.pulses}/${c.orders.includes('raid')?3:5}`);
  }return r;
 };
 const hud0=Scene.prototype.hud;Scene.prototype.hud=function(c){const result=hud0.apply(this,arguments);
  if(this.azCommander253){c.save();c.fillStyle='rgba(6,20,25,.86)';c.fillRect(14,292,286,25);c.strokeStyle='#886b53';c.strokeRect(14,292,286,25);T(c,`적 지휘관 ${name(this.azCommander253)} · ${DOCTRINES[cmd(this.azCommander253).doctrine]}`,25,309,{s:11,c:'#f3ba97'});c.restore()}
  return result;
 };
 const finish0=Scene.prototype.finish;Scene.prototype.finish=function(win,quit){const id=this.azCommander253;
  if(!this.done&&id&&cmd(id)?.battleNonce===this.nonce){
   // Resolve before base finish advances the strategic clock; no auto siege can
   // run in between. Only the v25.2 mission modifies front control / loot.
   const target=cmd(id).target;reset(id,!win,true);stats.manual++;log(id,target,'manual',win?'플레이어 지휘로 공성 격퇴':'실전 공성전 패배 · 패잔병 재편');
  }return finish0.apply(this,arguments)};
 function openSector(id){const c=cmd(id);if(!c?.target){openMap();return}
  const target=c.target,v=TERR.record(target),s=L.sector(target),q=COUNCIL.data(),signalText=DOCTRINES[c.doctrine],busy=!!Save.data.defense252?.active;
  const cards=[...Object.entries(ORDERS).map(([key,o])=>({key,title:o.name,tag:`수액 ${o.cost} · 영향력 ${o.inf}`,desc:o.desc,color:'#a4e3c7',
   off:c.orders.includes(key)||!!c.battleNonce||q.influence<o.inf||(Save.data.resin||0)<o.cost})),
   {key:'fight',title:'직접 영토 수비전 출격',tag:'실전 3파 전투',desc:'침공 군단의 지휘 체계를 실전에서 저지합니다.',color:'#e9ae87',off:c.phase!=='siege'||busy||!D.eligible(target)},
   {key:'back',title:'전쟁 지휘실로 돌아가기',tag:'돌아가기',desc:'진행 중인 군단 작전을 보존합니다.',color:'#c1d2d2'}];
  UI.open({type:'cards',title:`적 군단 ${PHASE[c.phase]} · ${name(id)}`,sub:`표적 ${name(target)} · ${signalText} · 적 전력 ${c.orders.includes('intel')?attackPower(id):'정찰 전 미상'} · 방어선 통제 ${v.control}% · 주둔 ${units(s)}/6`,cw:265,cards,
   onPick:i=>{const z=cards[i];if(!z||z.off){Sfx.play('deny');return}if(z.key==='back')return openMap();
    if(z.key==='fight')return D.openDetail(target);
    if(order(id,z.key)){Sfx.play('buy');openSector(id)}else Sfx.play('deny')},esc:openMap});
 }
 function openMap(){stats.opens++;const active=ids().map(id=>({id,c:cmd(id)})).filter(x=>['rally','march','siege'].includes(x.c.phase));
  const rows=()=>[...active.map(({id,c})=>({n:`${name(id)} · ${PHASE[c.phase]}`,d:`공격 표적 ${name(c.target)} · ${DOCTRINES[c.doctrine]} · 대응 ${c.orders.length}/3`,right:c.phase==='siege'?'공성 경보':'위협 분석',rc:c.phase==='siege'?'#efa287':'#e1c98d'})),
    {n:'작전 일지',d:`적 23군체 지휘관 · 진행 중 ${active.length}개 작전 · 전략 턴 ${TERR.data().turn}`,right:'기록',rc:'#9ad6cb'},
    {n:'전쟁 지휘실 종료',d:'[I] 조작 · 기존 [L] 직접 수비, [M] 군단, [N] 영토 유지',right:'돌아가기',rc:'#afc2c0'}];
  UI.open({type:'list',title:'23군체 적 군단 · 고급 지휘 AI 전황',line:`[I] 군단 집결 → 진군 → 공성 · 최대 동시 ${window.__AZ_BALANCE255?.maxCampaigns?.()||MAX_CAMPAIGNS}개 작전 · 공격 전 대응 명령`,npc:'npc_merchant',rows,count:()=>rows().length,
   onPick:i=>{if(i<active.length)return openSector(active[i].id);
    if(i===active.length){const items=data().history.slice(0,22);return UI.open({type:'list',title:'군단전쟁 작전 일지',line:'최신 전황 기록',npc:'npc_merchant',rows:()=>[...items.map(x=>({n:`${name(x.id)} → ${name(x.target)}`,d:x.note,right:`${x.turn}턴`,rc:'#d6c79e'})),{n:'지휘실로 돌아가기',d:'',right:'돌아가기'}],count:()=>items.length+1,onPick:openMap,esc:openMap})}
    UI.close()},esc:()=>UI.close()});
 }
 const hubUpdate0=HubScene.prototype.update;HubScene.prototype.update=function(dt){if(!UI.active&&Input.hit('KeyI')){openMap();return}return hubUpdate0.apply(this,arguments)};
 const hubHud0=HubScene.prototype.hud;HubScene.prototype.hud=function(c){const r=hubHud0.apply(this,arguments);
  if(!UI.active){const n=operations();T(c,`[I] 적 군단 전쟁 지휘실${n?' · 위협 '+n:''}`,32,646,{s:12,c:n?'#edba93':'#a9d6ce',b:false})}return r};
 window.__AZ_COMMAND253={version:VERSION,stats,MAX_CAMPAIGNS,DOCTRINES,PHASE,ORDERS,normalize,data,cmd,enemy,signal,defenders,attackPower,
  operations,turnStep,autoSiege,order,openMap,openSector};
})();
