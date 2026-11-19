'use strict';
/* ANT//ZERO v25.1 — PERSISTENT LEGION MUSTER, DISPATCH & SECTOR DEFENSE.
 * Surgical hooks in territory_fronts_v250.js make this an extension, not a
 * replacement. No new bitmap art, no original enemy HP/damage edits.
 * All strategic simulation advances ONLY on settled expedition turns.
 */
(function(){
 const TERR=window.__AZ_TERRITORY250,COUNCIL=window.__AZ_DIPLOMACY223;
 if(!TERR||!COUNCIL)throw Error('Legion Dispatch v25.1 requires Territory v25.0 and Council v22.3');
 const VERSION='25.1-legion-dispatch',MAX_ARMY=24,MAX_SECTOR=6;
 const TYPES={shield:{name:'방패병',cost:70,influence:1,block:11,description:'적 기습 방어·원정 보호막'},
  runner:{name:'척후병',cost:55,influence:1,block:6,description:'압박 정찰·원정 수액'},
  sapper:{name:'공병',cost:95,influence:2,block:9,description:'방어 장벽·원정 병참'}};
 const TYPE_KEYS=Object.keys(TYPES),STANCES=['hold','screen','strike'];
 const STANCE_NAME={hold:'수비',screen:'정찰',strike:'원정 지원'};
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,Number.isFinite(Number(x))?Number(x):a));
 const int=(x,a,b)=>Math.floor(clamp(x,a,b)),empty=()=>({shield:0,runner:0,sapper:0});
 const ids=()=>window.__AZ_TARGET200?.keys?.slice()||[];
 const valid=id=>ids().includes(id),secured=id=>TERR.secured(id),name=id=>window.__AZ_TARGET200?.nameOf?.(id)||id;
 const sum=o=>TYPE_KEYS.reduce((acc,k)=>acc+(o?.[k]||0),0);
 const stats={recruited:0,deployed:0,withdrawn:0,transferred:0,scouts:0,raids:0,repelled:0,losses:0,retreated:0,casualties:0,assists:0,sorties:0,refits:0,snapshots:0,restores:0,opens:0};
 const freshSector=()=>({...empty(),stance:'hold',readiness:100,refitTurn:-1,raids:0,defended:0,lost:0,sorties:0});
 const fresh=()=>({version:1,reserve:empty(),sectors:{},history:[]});
 function normUnit(u){const v={};for(const k of TYPE_KEYS)v[k]=int(u?.[k],0,MAX_ARMY);return v}
 function normSector(u){const s=u&&typeof u==='object'&&!Array.isArray(u)?u:{},o={...freshSector(),...normUnit(s)};
  o.stance=STANCES.includes(s.stance)?s.stance:'hold';o.readiness=int(s.readiness,0,100);o.refitTurn=int(s.refitTurn,-1,999999);
  for(const k of ['raids','defended','lost','sorties'])o[k]=int(s[k],0,999999);return o;
 }
 function normalize(v){const x=v&&typeof v==='object'&&!Array.isArray(v)?v:{},out=fresh();out.reserve=normUnit(x.reserve);
  for(const id of ids())out.sectors[id]=normSector(x.sectors?.[id]);
  // Malformed/imported saves cannot bypass the army or sector limits.
  for(const id of ids()){const s=out.sectors[id];let over=sum(s)-MAX_SECTOR;
   for(const k of [...TYPE_KEYS].reverse()){const n=Math.min(s[k],Math.max(0,over));s[k]-=n;over-=n}}
  let excess=sum(out.reserve)+ids().reduce((n,id)=>n+sum(out.sectors[id]),0)-MAX_ARMY;
  for(const id of [...ids()].reverse())for(const k of [...TYPE_KEYS].reverse()){
   const s=out.sectors[id],n=Math.min(s[k],Math.max(0,excess));s[k]-=n;excess-=n}
  for(const k of [...TYPE_KEYS].reverse()){const n=Math.min(out.reserve[k],Math.max(0,excess));out.reserve[k]-=n;excess-=n}
  out.history=Array.isArray(x.history)?x.history.filter(e=>e&&valid(e.id)&&typeof e.action==='string').slice(0,48).map(e=>({id:e.id,action:String(e.action).slice(0,24),turn:int(e.turn,0,999999),note:String(e.note||'').slice(0,110)})):[];
  return out}
 const def0=Save.def;Save.def=function(){const d=def0.apply(this,arguments);d.legions251=fresh();return d};
 const load0=Save.load;Save.load=function(){const r=load0.apply(this,arguments);if(this.data)this.data.legions251=normalize(this.data.legions251);return r};
 function data(){if(!Save.data)Save.data=Save.def();if(!Save.data.legions251)Save.data.legions251=normalize(null);return Save.data.legions251}
 function sector(id){if(!valid(id))return null;const d=data();return d.sectors[id]||(d.sectors[id]=freshSector())}
 const armyTotal=()=>sum(data().reserve)+ids().reduce((n,id)=>n+sum(sector(id)),0);
 const history=(id,action,note)=>{const d=data();d.history.unshift({id,action,turn:TERR.data().turn,note:String(note||'').slice(0,110)});d.history.length=Math.min(48,d.history.length)};
 const save=()=>Save.save();
 function recruit(type){const m=TYPES[type],d=data(),q=COUNCIL.data();if(!m||armyTotal()>=MAX_ARMY||q.influence<m.influence||(Save.data.resin||0)<m.cost)return false;
  q.influence-=m.influence;Save.data.resin-=m.cost;d.reserve[type]++;stats.recruited++;history(ids()[0],'recruit',`${m.name} 모집`);save();return true}
 function dispatch(id,type){const s=sector(id),d=data();if(!s||!secured(id)||!TYPES[type]||d.reserve[type]<1||sum(s)>=MAX_SECTOR)return false;
  d.reserve[type]--;s[type]++;stats.deployed++;history(id,'deploy',`${TYPES[type].name} 배치`);save();return true}
 function withdraw(id,type){const s=sector(id),d=data();if(!s||!TYPES[type]||s[type]<1)return false;
  s[type]--;d.reserve[type]++;s.readiness=Math.max(0,s.readiness-3);stats.withdrawn++;history(id,'withdraw',`${TYPES[type].name} 철수`);save();return true}
 function transfer(from,to,type){const a=sector(from),b=sector(to);if(!a||!b||!secured(from)||!secured(to)||!TYPES[type]||a[type]<1||sum(b)>=MAX_SECTOR||!TERR.neighbors(from).includes(to))return false;
  a[type]--;b[type]++;a.readiness=Math.max(0,a.readiness-8);b.readiness=Math.min(b.readiness,85);stats.transferred++;history(to,'transfer',`${name(from)}에서 ${TYPES[type].name} 이동`);save();return true}
 function stance(id,mode){const s=sector(id);if(!s||!secured(id)||!STANCES.includes(mode)||!sum(s))return false;
  s.stance=mode;history(id,'stance',`${STANCE_NAME[mode]} 태세 변경`);save();return true}
 function refit(id){const s=sector(id),q=COUNCIL.data();if(!s||!secured(id)||!sum(s)||s.readiness>=100||s.refitTurn===TERR.data().turn||q.influence<1||(Save.data.resin||0)<40)return false;
  q.influence--;Save.data.resin-=40;s.readiness=Math.min(100,s.readiness+35);s.refitTurn=TERR.data().turn;stats.refits++;history(id,'refit',`재정비 · 준비도 ${s.readiness}%`);save();return true}
 // Called by the existing authoritative territory-turn simulation.
 function frontAction(id,c,turn){const s=sector(id);if(!s||!secured(id)||!sum(s))return;
  if(s.stance==='screen'&&s.runner&&s.readiness>=12){const reduction=Math.min(12,4+s.runner*3);
   c.pressure=Math.max(0,c.pressure-reduction);s.readiness=Math.max(0,s.readiness-5);stats.scouts++}
  else if(s.stance==='hold'&&s.readiness<100)s.readiness=Math.min(100,s.readiness+3);
 }
 function interceptRaid(id,threat){const s=sector(id);if(!s||!secured(id)||!sum(s)||s.readiness<12)return null;
  const base=TYPES.shield.block*s.shield+TYPES.runner.block*s.runner+TYPES.sapper.block*s.sapper;
  const multiplier=s.stance==='hold'?1.22:s.stance==='screen'?.92:.75;
  const reduction=Math.floor(base*multiplier*(.40+s.readiness/160));
  const hit=Math.max(0,threat.hit-reduction),loyalty=Math.max(0,threat.loyalty-Math.floor(reduction*.6));
  s.raids++;stats.raids++;s.readiness=Math.max(0,s.readiness-11-Math.floor(hit/3));
  if(s.readiness<14&&sum(s)>0){const casualty=TYPE_KEYS.find(k=>s[k]>0);s[casualty]--;s.lost++;stats.casualties++;history(id,'casualty',`${TYPES[casualty].name} 사상`)}
  const repelled=hit===0;if(repelled){s.defended++;stats.repelled++;history(id,'repel',`기습 방어 성공 · 군단 준비도 ${s.readiness}%`)}
  else history(id,'raid',`군단 교전 · 피해 ${threat.hit} → ${hit}`);
  return{hit,loyalty,repelled,reduction};
 }
 // On complete loss/revolt we evacuate survivors and pay deterministic casualties.
 function onLoss(id,kind){const s=sector(id);if(!s||!sum(s))return;
  const d=data(),total=sum(s);let evacs=0,lost=0;
  for(const k of TYPE_KEYS){const n=s[k],survivors=Math.ceil(n/2);d.reserve[k]+=survivors;s[k]=0;evacs+=survivors;lost+=n-survivors}
  s.stance='hold';s.readiness=60;s.lost+=lost;stats.losses++;stats.retreated+=evacs;stats.casualties+=lost;
  history(id,'evacuate',`${kind==='revolt'?'봉기':'영토 상실'} · 철수 ${evacs} · 전사 ${lost}`);
 }
 // Attacking a sector from adjacent, already secured strike-postured lanes.
 function onOutcome(id,c,result){if(!result.win||result.decision!=='conquest')return;
  let support=0;for(const near of TERR.neighbors(id)){const s=sector(near);if(!secured(near)||s?.stance!=='strike'||s.readiness<25)continue;
   const strength=Math.min(3,sum(s));if(!strength)continue;support+=strength*3;s.readiness=Math.max(0,s.readiness-9);s.sorties++;stats.sorties++}
  if(support){const bonus=Math.min(18,support);c.control=Math.min(100,c.control+bonus);c.pressure=Math.max(0,c.pressure-Math.ceil(bonus/2));history(id,'sortie',`인접 파병 지원 · 통제 +${bonus}`)}
 }
 function expeditionSupport(target){const out={ward:0,resin:0,sources:[]};if(!valid(target))return out;
  let seenShield=false,seenScout=false,seenSapper=false;
  for(const near of TERR.neighbors(target)){
   const s=sector(near);if(!secured(near)||s?.stance!=='strike'||s.readiness<25||!sum(s))continue;
   if(s.shield)seenShield=true;if(s.runner)seenScout=true;if(s.sapper)seenSapper=true;
   out.sources.push(near);
  }
  out.ward=(seenShield?1:0)+(seenSapper?1:0);out.resin=(seenScout?8:0)+(seenSapper?12:0);
  return out;
 }
 const enter0=RunScene.prototype.enter;RunScene.prototype.enter=function(){const result=enter0.apply(this,arguments);
  if(!valid(this.target)||this.training)return result;
  const saved=this.o?.resume?.legionRun251;
  if(this.o?.resume){this.__azLegionRun251=saved?.version===1?{version:1,applied:true,ward:int(saved.ward,0,2),resin:int(saved.resin,0,20),sources:[]}: {version:1,applied:true,ward:0,resin:0,sources:[]};stats.restores++;return result}
  const support=expeditionSupport(this.target);this.__azLegionRun251={version:1,applied:true,...support};
  if((support.ward||support.resin)&&this.player){
   this.player.ward=Math.min(99,(this.player.ward||0)+support.ward);this.resinRun=(this.resinRun||0)+support.resin;
   for(const id of support.sources){const s=sector(id);s.readiness=Math.max(0,s.readiness-5)}stats.assists++;
   if(typeof HUD!=='undefined')HUD.say('군단 원정 지원','#93f6cd',`보호막 +${support.ward} · 수액 +${support.resin}`);
  }
  if(Save.data.run){Save.data.run.legionRun251={version:1,applied:true,ward:support.ward,resin:support.resin};
   Save.data.run.resinRun=this.resinRun;if(Save.data.run.p&&this.player)Save.data.run.p.ward=this.player.ward;save()}
  return result};
 const snapshot0=RunScene.prototype.snapshot;RunScene.prototype.snapshot=function(){const out=snapshot0.apply(this,arguments);
  if(out&&Save.data.run&&this.__azLegionRun251){const s=this.__azLegionRun251;
   Save.data.run.legionRun251={version:1,applied:true,ward:int(s.ward,0,2),resin:int(s.resin,0,20)};stats.snapshots++;save()}return out};
 const capture0=RunState.capture,restore0=RunState.restore;
 RunState.capture=function(sc){const out=capture0.apply(this,arguments);if(out?.globals&&sc.__azLegionRun251)out.globals.legionRun251={version:1,applied:true,ward:sc.__azLegionRun251.ward,resin:sc.__azLegionRun251.resin};return out};
 RunState.restore=function(sc,q){const out=restore0.apply(this,arguments);if(out&&q?.globals?.legionRun251?.version===1){const v=q.globals.legionRun251;
  sc.__azLegionRun251={version:1,applied:true,ward:int(v.ward,0,2),resin:int(v.resin,0,20),sources:[]};stats.restores++}return out};
 const colors={shield:'#91f0dc',runner:'#a6c7fb',sapper:'#f8d692'};
 function actionList(title,items,back){UI.open({type:'list',title,line:'군단 총량 최대 24 · 전선별 배치 최대 6 · 전투 준비도 관리',npc:'npc_merchant',rows:()=>[...items.map(i=>({n:i.name,d:i.detail,right:i.right||'',rc:i.color||'#d2dbdf'})),{n:'이전 화면으로',d:'군단 명령을 취소하고 돌아갑니다',right:'돌아가기',rc:'#b7c5cd'}],count:()=>items.length+1,onPick:i=>{if(i>=items.length)return back();const a=items[i];if(a.disabled){if(typeof Sfx!=='undefined')Sfx.play('deny');return}a.act();if(typeof Sfx!=='undefined')Sfx.play('buy')},esc:back})}
 function openRecruit(id){const d=data();const items=[...TYPE_KEYS.map(k=>({name:`${TYPES[k].name} 모집`,detail:`수액 ${TYPES[k].cost} · 영향력 ${TYPES[k].influence} · ${TYPES[k].description}`,right:`예비군 ${d.reserve[k]}`,color:colors[k],disabled:armyTotal()>=MAX_ARMY||COUNCIL.data().influence<TYPES[k].influence||(Save.data.resin||0)<TYPES[k].cost,act:()=>{recruit(k);openRecruit(id)}})),
  ...TYPE_KEYS.map(k=>({name:`${TYPES[k].name} 전선 배치`,detail:`예비군 ${d.reserve[k]} · 해당 전선 ${sector(id)[k]} · 주둔 ${sum(sector(id))}/${MAX_SECTOR}`,right:'배치',color:colors[k],disabled:!secured(id)||!d.reserve[k]||sum(sector(id))>=MAX_SECTOR,act:()=>{dispatch(id,k);openRecruit(id)}}))];
  actionList(`군단 모집·배치 · ${name(id)}`,items,()=>openSector(id))}
 function openWithdraw(id){const s=sector(id);actionList(`군단 철수 · ${name(id)}`,TYPE_KEYS.map(k=>({name:`${TYPES[k].name} 1개 부대 철수`,detail:`현지 ${s[k]} · 예비군 ${data().reserve[k]}`,color:colors[k],right:'철수',disabled:!s[k],act:()=>{withdraw(id,k);openWithdraw(id)}})),()=>openSector(id))}
 function openTransfer(id){const items=[];for(const near of TERR.neighbors(id))if(secured(near))for(const k of TYPE_KEYS)items.push({name:`${TYPES[k].name} → ${name(near)}`,detail:`현지 ${sector(id)[k]} · 목적지 ${sum(sector(near))}/${MAX_SECTOR} · 직통 보급로`,right:'이동',color:colors[k],disabled:!sector(id)[k]||sum(sector(near))>=MAX_SECTOR,act:()=>{transfer(id,near,k);openTransfer(id)}});
  actionList(`인접 전선 파병 · ${name(id)}`,items,()=>openSector(id))}
 function openSector(id){const s=sector(id),held=secured(id),total=sum(s),q=COUNCIL.data(),d=data(),cards=[
  {key:'recruit',title:'예비군 모집·현지 배치',tag:`예비군 ${sum(d.reserve)} · 군단 총 ${armyTotal()}/${MAX_ARMY}`,desc:'방패병·척후병·공병 모집 및 배치. 부대별 전투 비용 지불',color:'#a3dfc9'},
  {key:'withdraw',title:'주둔군 철수',tag:`현지 ${total}/${MAX_SECTOR}`,desc:'남은 병력을 예비군으로 회수해 다른 전선으로 재배치',color:'#c4d8e7',off:!total},
  {key:'transfer',title:'인접 전선 직접 파병',tag:'인접 점령·동맹 군체',desc:'현재 전선의 병종을 인접 전선으로 이동·방어',color:'#e1ce90',off:!total||!TERR.neighbors(id).some(n=>secured(n))},
  {key:'stance',title:'군단 교전 태세 변경',tag:STANCE_NAME[s.stance],desc:'수비 → 정찰(압박 감소) → 원정 지원(공격 병참)',color:'#bfaef6',off:!held||!total},
  {key:'refit',title:'전선 재정비',tag:'수액 40 · 영향력 1',desc:`준비도 ${s.readiness}% → 최대 35 회복. 전략 턴당 한 번`,color:'#a6eac7',off:!held||!total||s.readiness===100||s.refitTurn===TERR.data().turn||q.influence<1||(Save.data.resin||0)<40},
  {key:'back',title:'영토 전선 지도로',tag:'[M] 지도',desc:'다른 군체의 병력 편제와 방어 위험을 확인',color:'#afbac3'}];
  UI.open({type:'cards',title:`군단 작전실 · ${name(id)}`,sub:`${held?'확보 영토':'미확보'} · ${STANCE_NAME[s.stance]} · 준비도 ${s.readiness}% · 방어 ${s.defended}회 · 손실 ${s.lost} · 영향력 ${q.influence}`,cw:260,cards,onPick:i=>{
   const item=cards[i];if(!item||item.off){if(typeof Sfx!=='undefined')Sfx.play('deny');return}
   if(item.key==='back'){openMap();return}if(item.key==='recruit'){openRecruit(id);return}if(item.key==='withdraw'){openWithdraw(id);return}if(item.key==='transfer'){openTransfer(id);return}
   if(item.key==='stance'){stance(id,STANCES[(STANCES.indexOf(s.stance)+1)%STANCES.length]);openSector(id);return}
   if(item.key==='refit'){refit(id);openSector(id);return}
  },esc:openMap})}
 function openMap(){stats.opens++;const keys=ids(),d=data();const rows=()=>[...keys.map(id=>{const s=sector(id),c=TERR.record(id);return{n:`${name(id)} · ${sum(s)}개 부대`,d:`${c.owner==='player'?'점령':c.owner==='ally'?'동맹':'미확보'} · 방패 ${s.shield} / 척후 ${s.runner} / 공병 ${s.sapper} · 준비 ${s.readiness}%`,right:`${STANCE_NAME[s.stance]} · 압박 ${c.pressure}%`,rc:sum(s)?'#94ecd6':'#c4cad1'}}),{n:'군단 전략 지도 닫기',d:`총 ${armyTotal()}/${MAX_ARMY} · 예비군 ${sum(d.reserve)} · 공격/방어 명령은 전략 턴마다 반영`,right:'나가기',rc:'#b8c8d0'}];
  UI.open({type:'list',title:'군단 작전 · 23개 전선 편제',line:`[M] 23군체 · 총 병력 ${armyTotal()}/${MAX_ARMY} · 예비군 ${sum(d.reserve)} · 원정 완료 시 전선 자동 진행`,npc:'npc_merchant',rows,count:()=>rows().length,onPick:i=>i>=keys.length?UI.close():openSector(keys[i]),esc:()=>UI.close()})}
 const hubUpdate0=HubScene.prototype.update;HubScene.prototype.update=function(dt){if(!UI.active&&Input.hit('KeyM')){openMap();return}return hubUpdate0.apply(this,arguments)};
 const hubHud0=HubScene.prototype.hud;HubScene.prototype.hud=function(c){const out=hubHud0.apply(this,arguments);if(!UI.active)T(c,'[M] 군단 편제 · 파병',32,702,{s:12,c:'#a1eed0',b:false});return out};
 window.__AZ_LEGION251={version:VERSION,stats,TYPES,STANCES,MAX_ARMY,MAX_SECTOR,normalize,data,sector,armyTotal,recruit,dispatch,withdraw,transfer,stance,refit,frontAction,interceptRaid,onLoss,onOutcome,expeditionSupport,openMap,openSector};
})();
