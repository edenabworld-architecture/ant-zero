'use strict';
/* ANT//ZERO v25.4 — COLONY ECONOMY / REAL SUPPLY NETWORK / SIEGE BLOCKADE.
 * Single-axis extension of the exact v25.3 build. NO art or combat weapon mutations.
 * Each resolved campaign turn produces food, supplies garrisons through owned
 * adjacency, pays bounded treasury resin and suffers real siege interdiction.
 */
(function(){
 const T=window.__AZ_TERRITORY250,L=window.__AZ_LEGION251,H=window.__AZ_COMMAND253,
       D=window.__AZ_DEFENSE252,C=window.__AZ_DIPLOMACY223;
 if(!T||!L||!H||!D||!C)throw Error('Territory Economy v25.4 requires Territory, Legion, Command, Defense, Council');
 const VERSION='25.4-territory-economy',MAX_STOCK=240,MAX_LEVEL=3;
 const COST={farm:{resin:80,influence:2},depot:{resin:95,influence:2},escort:{resin:45,influence:1},clear:{resin:65,influence:2},forage:{resin:30,influence:1}};
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,Number.isFinite(+x)?+x:a));
 const integer=(x,a,b)=>Math.floor(clamp(x,a,b));
 const ids=()=>window.__AZ_TARGET200?.keys?.slice()||[];
 const valid=id=>ids().includes(id),held=id=>valid(id)&&!!T.secured(id);
 const name=id=>window.__AZ_TARGET200?.nameOf?.(id)||id;
 const companies=s=>['shield','runner','sapper'].reduce((v,k)=>v+(s?.[k]||0),0);
 const stats={turns:0,produced:0,consumed:0,transferred:0,shortages:0,blockades:0,treasury:0,builds:0,escorts:0,breaks:0,forages:0,opens:0,restores:0,invalidSaves:0};
 const sector0=id=>({stock:30+ids().indexOf(id)%6*6,farm:0,depot:0,strain:0,blockade:0,blockadeTurns:0,
   escortUntil:-1,clearUntil:-1,upgradeTurn:-1,forageTurn:-1,lastIncome:0,lastNet:0,lastMoved:0});
 const newData=(turn=0)=>({version:1,lastTurn:integer(turn,0,999999),capital:null,sites:{},history:[],treasuryEarned:0,turnRevenue:0,
   totalProduced:0,totalConsumed:0,totalDelivered:0});
 function cleanSite(source,id){const a=source&&typeof source==='object'&&!Array.isArray(source)?source:{},s=sector0(id);
  s.farm=integer(a.farm,0,MAX_LEVEL);s.depot=integer(a.depot,0,MAX_LEVEL);s.stock=integer(a.stock,0,85+s.depot*45);
  s.strain=integer(a.strain,0,20);s.blockade=integer(a.blockade,0,100);s.blockadeTurns=integer(a.blockadeTurns,0,9999);
  s.escortUntil=integer(a.escortUntil,-1,999999);s.clearUntil=integer(a.clearUntil,-1,999999);
  s.upgradeTurn=integer(a.upgradeTurn,-1,999999);s.forageTurn=integer(a.forageTurn,-1,999999);
  s.lastIncome=integer(a.lastIncome,0,15);s.lastNet=integer(a.lastNet,-50,50);s.lastMoved=integer(a.lastMoved,0,100);
  return s;
 }
 function normalize(source,turn=0){const a=source&&typeof source==='object'&&!Array.isArray(source)?source:{},r=newData(turn);
  if(a.version!==1)return r;
  r.lastTurn=integer(a.lastTurn,0,integer(turn,0,999999));r.capital=valid(a.capital)?a.capital:null;
  for(const id of ids())r.sites[id]=cleanSite(a.sites?.[id],id);
  const actions=['income','shortage','relief','blockade','lost','farm','depot','escort','clear','forage','capital','convoy'];
  r.history=Array.isArray(a.history)?a.history.filter(x=>x&&valid(x.id)&&actions.includes(x.type)).slice(0,60).map(x=>({id:x.id,type:x.type,turn:integer(x.turn,0,999999),note:String(x.note||'').slice(0,110)})):[];
  for(const key of ['treasuryEarned','totalProduced','totalConsumed','totalDelivered'])r[key]=integer(a[key],0,999999999);
  r.turnRevenue=integer(a.turnRevenue,0,75);return r;
 }
 const def0=Save.def;Save.def=function(){const d=def0.apply(this,arguments);d.economy254=newData(0);return d};
 const load0=Save.load;Save.load=function(){const out=load0.apply(this,arguments);if(this.data){
  const prev=this.data.economy254;this.data.economy254=normalize(prev,this.data.territory250?.turn||0);
  if(prev?.version===1)stats.restores++;else if(prev)stats.invalidSaves++;
 }return out};
 function data(){if(!Save.data)Save.data=Save.def();if(!Save.data.economy254)Save.data.economy254=normalize(null,T.data().turn);return Save.data.economy254}
 function site(id){if(!valid(id))return null;const d=data();return d.sites[id]||(d.sites[id]=sector0(id))}
 function log(id,type,note){const d=data();d.history.unshift({id,type,turn:T.data().turn,note:String(note||'').slice(0,110)});d.history.length=Math.min(60,d.history.length)}
 function headquarters(){const d=data();if(!held(d.capital)){const found=ids().find(id=>T.record(id).owner==='player')||ids().find(held)||null;
   if(d.capital!==found&&found)log(found,'capital','군체 보급 본부 이전 · 인접 보급로 재구성');d.capital=found;
  }return d.capital}
 function siege(id){const s=H.signal(id);return s&&['march','siege'].includes(s.phase)?s:null}
 function interdicted(id,turn=T.data().turn){const a=site(id);return !!a&&held(id)&&a.clearUntil<turn&&a.escortUntil<turn&&(
   a.blockade>=60||!!siege(id));}
 // An unbroken, owned corridor is necessary to transfer strategic resources.
 // Search order is deterministic and never connects across enemy sectors.
 function paths(){const root=headquarters(),routes={};if(!root)return routes;
  const queue=[root];routes[root]=[root];for(let i=0;i<queue.length;i++){
   const here=queue[i];for(const next of T.neighbors(here)){
    if(!held(next)||routes[next]||interdicted(next)||interdicted(here))continue;
    routes[next]=routes[here].concat(next);queue.push(next)
   }
  }return routes;
 }
 function connected(id){return !!paths()[id]}
 function capacity(id){const s=site(id);return Math.min(MAX_STOCK,85+s.depot*45)}
 function production(id){const s=site(id),c=T.record(id);return integer(4+ids().indexOf(id)%4+s.farm*4+
    (c.owner==='ally'?-1:0)+(c.loyalty>=70?1:0),0,22)}
 function upkeep(id){const s=L.sector(id),c=T.record(id);return 3+companies(s)*2+c.fort}
 function income(id){const s=site(id);return T.record(id).owner==='player'?2+s.farm*2+Math.floor(s.depot/2):0}
 function defenseModifier(id){const x=site(id);if(!x||!held(id))return 0;
  return (connected(id)?2+x.depot*4:-8)-x.strain*3-(interdicted(id)?Math.min(12,2+Math.floor(x.blockade/8)):0)}
 function attackModifier(id){if(!H.enemy(id))return 0;
  const q=H.cmd(id),blocked=T.neighbors(id).filter(held);
  // Enemy whose outlets are sealed by player sappers and depots loses siege supply.
  const denied=blocked.reduce((v,k)=>v+Math.min(6,L.sector(k).sapper*2+site(k).depot),0);
  return -Math.min(12,denied)-Math.floor(Math.max(0,40-q.stock)/8);
 }
 function enemyRestockModifier(id){if(!H.enemy(id))return 0;
  const near=T.neighbors(id).filter(held);return -Math.min(5,near.reduce((v,k)=>v+L.sector(k).sapper+(site(k).depot>0?1:0),0));}
 // Handle all owned sectors on every authoritative strategic turn. Routes are
 // computed from the *current* ownership and blockade state. No passive timers.
 function tickOnce(turn){const d=data(),route=paths(),active=ids().filter(held),revenueLimit=75;
  d.lastTurn=turn;d.turnRevenue=0;stats.turns++;const net={};
  for(const id of ids()){
   const s=site(id);s.lastIncome=0;s.lastMoved=0;s.lastNet=0;
   if(!held(id)){s.blockade=0;s.blockadeTurns=0;s.strain=0;continue}
   const threatened=!!siege(id)&&s.clearUntil<turn&&s.escortUntil<turn;
   if(threatened){s.blockade=integer(s.blockade+((H.signal(id).phase==='siege')?32:21),0,100);s.blockadeTurns++;
    if(s.blockade>=60)stats.blockades++;
   }else{s.blockade=Math.max(0,s.blockade-35);s.blockadeTurns=0}
   const harvest=production(id),spoil=threatened?Math.min(5,Math.floor(s.blockade/20)):0;
   s.stock=Math.min(capacity(id),s.stock+harvest);s.stock=Math.max(0,s.stock-spoil);
   d.totalProduced+=harvest;stats.produced+=harvest;
   const need=upkeep(id),spent=Math.min(s.stock,need);s.stock-=spent;
   stats.consumed+=spent;d.totalConsumed+=spent;
   net[id]={need:need-spent,harvest,spent,spoil};s.lastNet=harvest-need-spoil;
  }
  // Adjacent held corridors carry food; path distance reduces throughput, and
  // senders must retain a 14-unit emergency ration. This is not teleportation.
  for(const dest of active){const missing=net[dest].need;if(!missing)continue;
   const reachable=Object.keys(route).filter(source=>source!==dest&&site(source).stock>14&&route[dest]&&
     // Supply can be routed through connected stockpiles only.
     route[source]&&T.neighbors(source).some(k=>k===dest||route[dest].includes(k)));
   // Connected long corridors fall back to the hub; surplus sources prioritized.
   const sourceList=reachable.length?reachable:Object.keys(route).filter(k=>k!==dest&&site(k).stock>14&&route[dest]);
   sourceList.sort((a,b)=>site(b).stock-site(a).stock||ids().indexOf(a)-ids().indexOf(b));
   for(const src of sourceList){if(net[dest].need<=0)break;
    const laneCost=Math.max(0,(route[src].length+route[dest].length-2));
    const maxMove=Math.max(1,8+site(src).depot*5+site(dest).depot*3-Math.floor(laneCost/2));
    const moved=Math.min(maxMove,site(src).stock-14,net[dest].need);
    if(moved<=0)continue;site(src).stock-=moved;net[dest].need-=moved;site(dest).lastMoved+=moved;
    stats.transferred+=moved;d.totalDelivered+=moved;
   }
  }
  for(const id of active){const s=site(id),missing=net[id].need,c=T.record(id),g=L.sector(id);
   if(missing){s.strain=Math.min(20,s.strain+1+Math.floor(missing/6));
    const penalty=4+Math.min(9,s.strain);g.readiness=Math.max(0,g.readiness-penalty);
    c.control=Math.max(1,c.control-Math.min(5,Math.ceil(missing/3)));
    c.loyalty=Math.max(0,c.loyalty-2);c.pressure=Math.min(100,c.pressure+3);
    stats.shortages++;if(s.strain===1||s.strain%4===0)log(id,'shortage',`보급 부족 ${missing} · 준비도 -${penalty}`);
   }else{if(s.strain>0&&s.stock>=10)log(id,'relief',`식량 보급 안정 · 군단 피로 회복 시작`);
    s.strain=Math.max(0,s.strain-2);if(connected(id)&&s.stock>=20&&companies(g)>0)g.readiness=Math.min(100,g.readiness+2);
   }
   // Reward *only* connected, player-owned and not-starving productive sectors.
   // Bounded cap prevents uncontrolled currency minting at 23 sectors.
   if(route[id]&&!missing&&s.stock>=8&&T.record(id).owner==='player'){
    const paid=Math.min(income(id),revenueLimit-d.turnRevenue);
    d.turnRevenue+=paid;s.lastIncome=paid;
   }
  }
  if(d.turnRevenue>0){Save.data.resin=integer((Save.data.resin||0)+d.turnRevenue,0,999999999);
    d.treasuryEarned+=d.turnRevenue;stats.treasury+=d.turnRevenue}
  if(d.turnRevenue)log(d.capital||active[0],'income',`보급망 생산세 수입 +${d.turnRevenue} 수액`);
  return true;
 }
 function turnStep(turn){const d=data(),now=integer(turn,0,999999);if(now<=d.lastTurn)return false;
  // Do not replay hundreds of old turns after imports. A strategy turn is
  // one resolved settlement, and only the current turn may change resources.
  return tickOnce(now);
 }
 const save0=Save.save;let saving=false;
 Save.save=function(){if(saving)return save0.apply(this,arguments);saving=true;
  let checkpoint=null;
  try{if(this.data?.economy254&&this.data?.territory250){const d=data(),turn=T.data().turn;
   if(turn>d.lastTurn){checkpoint={econ:JSON.stringify(d),resin:this.data.resin,sites:ids().map(id=>({id,
     front:{control:T.record(id).control,loyalty:T.record(id).loyalty,pressure:T.record(id).pressure},ready:L.sector(id).readiness}))};
    turnStep(turn);
   }
  }
  const result=save0.apply(this,arguments);
  if(result===false&&checkpoint){this.data.economy254=JSON.parse(checkpoint.econ);this.data.resin=checkpoint.resin;
   for(const item of checkpoint.sites){const f=T.record(item.id);Object.assign(f,item.front);L.sector(item.id).readiness=item.ready}}
  return result;
  }finally{saving=false}
 };
 function order(id,type){const s=site(id),p=C.data(),cost=COST[type];if(!s||!held(id)||!cost)return false;
  const turn=T.data().turn,available=(Save.data.resin||0)>=cost.resin&&p.influence>=cost.influence;
  if(!available||type==='farm'&&(s.farm>=MAX_LEVEL||s.upgradeTurn===turn)||
    type==='depot'&&(s.depot>=MAX_LEVEL||s.upgradeTurn===turn)||
    type==='escort'&&s.escortUntil>turn||type==='clear'&&!interdicted(id)||
    type==='forage'&&s.forageTurn===turn)return false;
  const original={resin:Save.data.resin,inf:p.influence,site:{...s}};
  Save.data.resin-=cost.resin;p.influence-=cost.influence;
  if(type==='farm'){s.farm++;s.upgradeTurn=turn}
  if(type==='depot'){s.depot++;s.upgradeTurn=turn}
  if(type==='escort'){s.escortUntil=turn+2;s.blockade=Math.max(0,s.blockade-35)}
  if(type==='clear'){s.clearUntil=turn+2;s.blockade=0;s.blockadeTurns=0}
  if(type==='forage'){s.stock=Math.min(capacity(id),s.stock+26+s.farm*3);s.forageTurn=turn}
  if(!Save.save()){Save.data.resin=original.resin;p.influence=original.inf;Object.assign(s,original.site);return false}
  if(type==='farm'||type==='depot')stats.builds++;
  if(type==='escort')stats.escorts++;if(type==='clear')stats.breaks++;if(type==='forage')stats.forages++;
  log(id,type,`${{farm:'채집지 강화',depot:'군수창고 증설',escort:'수송대 호위',clear:'봉쇄 돌파',forage:'긴급 보급'}[type]} · 수액 ${cost.resin}, 영향력 ${cost.influence}`);
  return true;
 }
 function openSector(id){if(!valid(id))return openMap();const s=site(id),f=T.record(id),q=C.data(),r=paths(),c=Object.keys(r).length;
  const cards=[{key:'farm',title:'생산지 확장',tag:`채집 ${s.farm}/3 · 수액 ${COST.farm.resin} / 영향력 ${COST.farm.influence}`,desc:'전략턴마다 식량 생산 +4 · 제국 수액 세수 +2',color:'#9ee1b7',off:!held(id)||s.farm>=MAX_LEVEL||s.upgradeTurn===T.data().turn},
   {key:'depot',title:'군수창고 건설',tag:`창고 ${s.depot}/3 · 수액 ${COST.depot.resin} / 영향력 ${COST.depot.influence}`,desc:'식량 보유량 +45 · 보급 수송량 증가 · 공성 수비력 상승',color:'#b0d8ef',off:!held(id)||s.depot>=MAX_LEVEL||s.upgradeTurn===T.data().turn},
   {key:'escort',title:'보급 호송대',tag:`수액 ${COST.escort.resin} / 영향력 ${COST.escort.influence}`,desc:'향후 2전략턴 동안 보급로 교란 무시 · 식량 수송 허용',color:'#dfcbb1',off:!held(id)||s.escortUntil>T.data().turn},
   {key:'clear',title:'적 보급 봉쇄 돌파',tag:`수액 ${COST.clear.resin} / 영향력 ${COST.clear.influence}`,desc:'봉쇄 수치 초기화 · 2턴 동안 공성 차단',color:'#f1b0a1',off:!interdicted(id)},
   {key:'forage',title:'긴급 식량 조달',tag:`수액 ${COST.forage.resin} / 영향력 ${COST.forage.influence}`,desc:'식량 +26~35 즉시 보충 · 전략턴마다 한 번',color:'#a4e0d1',off:!held(id)||s.forageTurn===T.data().turn},
   {key:'back',title:'경제 전략 지도로 돌아가기',tag:'돌아가기',desc:'장기 보급망 운영 지도로 복귀',color:'#c1cdd3'}];
  UI.open({type:'cards',title:`영토 경제·병참 · ${name(id)}`,sub:`${f.owner==='player'?'직할':f.owner==='ally'?'동맹':'미확보'} · 식량 ${s.stock}/${capacity(id)} · ${r[id]?'본부 연결':'공급 고립'} · 봉쇄 ${s.blockade}% · 군단 ${companies(L.sector(id))} · 수액 ${Save.data.resin} / 영향력 ${q.influence}`,cw:258,cards,
   onPick:i=>{const x=cards[i];if(!x)return;if(x.key==='back')return openMap();if(x.off||!order(id,x.key)){Sfx.play('deny');return}Sfx.play('buy');openSector(id)},esc:openMap})
 }
 function openMap(){stats.opens++;const keys=ids(),d=data(),routes=paths(),sc=keys.filter(held);
  const rows=()=>[...keys.map(id=>{const s=site(id),f=T.record(id),status=!held(id)?'미확보':interdicted(id)?'봉쇄':routes[id]?'연결':'고립';
   return{n:`${name(id)} · ${status}`,d:`식량 ${s.stock}/${capacity(id)} · 채집 ${s.farm}/3 · 창고 ${s.depot}/3 · 소모 ${held(id)?upkeep(id):'-'} · 군단 ${companies(L.sector(id))}`,right:held(id)?`세수 +${s.lastIncome} · 피로 ${s.strain}`:'잠금',rc:!held(id)?'#81949a':status==='봉쇄'?'#f3a18b':routes[id]?'#98ebcb':'#dfc39a'}}),
   {n:'영토 경제·보급망 종료',d:`보급 본부 ${d.capital?name(d.capital):'미확보'} · 세수 +${d.turnRevenue} · 연결 ${Object.keys(routes).length}/${sc.length} · [U]`,right:'나가기',rc:'#bbcbd0'}];
  UI.open({type:'list',title:'23군체 생산 경제 · 보급 전선',line:`[U] 전략턴 ${T.data().turn} · 식량 생산/소모/호송/봉쇄 · 금고 수액 ${Save.data.resin||0}`,npc:'npc_merchant',rows,count:()=>rows().length,
   onPick:i=>i>=keys.length?UI.close():openSector(keys[i]),esc:()=>UI.close()});
 }
 const update0=HubScene.prototype.update;HubScene.prototype.update=function(dt){if(!UI.active&&Input.hit('KeyU')){openMap();return}return update0.apply(this,arguments)};
 const hud0=HubScene.prototype.hud;HubScene.prototype.hud=function(c){const r=hud0.apply(this,arguments);
  if(!UI.active){const d=data();c.save();c.fillStyle='rgba(5,20,22,.80)';c.fillRect(950,594,289,31);c.strokeStyle='#5b9188';c.lineWidth=1;c.strokeRect(950,594,289,31);c.restore();TText(c,`[U] 영토 경제·보급망${d.turnRevenue?' · 수액 +'+d.turnRevenue:''}`,963,615,{s:13,c:'#9dd9bd',b:false})}return r};
 // Current native text renderer is T(c,...). Keep an unshadowed local reference
 // because T above names the territory module.
 function TText(){return window.__AZ_TEXT254.apply(null,arguments)}
 // Install using stable lexical access to the page's native T function.
 window.__AZ_TEXT254=(typeof window.T==='function'?window.T:T);
 const enter0=D.DefenseScene.prototype.enter;
 D.DefenseScene.prototype.enter=function(){const result=enter0.apply(this,arguments);
  if(!this.initMission.live){const s=site(this.id);
   if(s?.strain>=2||interdicted(this.id)){
    const drain=Math.min(.23,s.strain*.023+(interdicted(this.id)?.07:0));
    this.fortHp=Math.max(1,Math.round(this.fortHp*(1-drain)));
    this.readiness=Math.max(0,this.readiness-Math.min(22,s.strain*3));
    this.snapshot();
    HUD.say('군수 부족','#edb88f',`방어 보루 -${Math.round(drain*100)}% · 보급로를 먼저 회복하세요`);
   }
  }return result;
 };
 window.__AZ_ECONOMY254={version:VERSION,MAX_STOCK,MAX_LEVEL,COST,stats,normalize,data,site,headquarters,paths,connected,interdicted,
  production,upkeep,capacity,defenseModifier,attackModifier,enemyRestockModifier,turnStep,order,openMap,openSector};
})();
