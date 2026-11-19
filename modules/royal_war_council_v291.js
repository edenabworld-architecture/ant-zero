'use strict';
/* ANT//ZERO 29.1 / G03: Royal War Council.
 * The original diplomacy, territory and legion systems remain authoritative.
 * Player-paid royal directives are coupled to REAL queen genes, brood, dug
 * facilities, strategic turns, field expeditions and sector defense.
 * No offline timers, free armies, duplicate save rewards or fabricated species.
 */
(()=>{
 if(window.__AZ_WAR_COUNCIL291)return;
 const T=window.__AZ_TERRITORY250,L=window.__AZ_LEGION251,D=window.__AZ_DIPLOMACY212,
       C=window.__AZ_DIPLOMACY223,Q=window.__AZ_QUEEN_NEST261,
       GEN=window.__AZ_QUEEN_GENOME262,BROOD=window.__AZ_BROOD_LOOP,
       H=window.__AZ_HIVE_PROGRESS263,E=window.__AZ_ECONOMY254;
 if(!T||!L||!D||!C||!Q||!GEN||!BROOD||!H||!E)throw Error('G03 needs existing territory, armies, queen, brood, genetics, hive and logistics');
 const VERSION='29.1-royal-war-council',COLORS={bulwark:'#91e9c9',assault:'#f7b987',concord:'#bdc6ff'},
       NAMES={bulwark:'왕실 성채령',assault:'혈통 선봉령',concord:'군체 결속령'},
       NOTES={bulwark:'국경 방어·습격 피해 완충·주둔군 재정비',assault:'선발 원정 강화·정복 후 통제력 정착',concord:'반란 억제·충성 회복·여왕 페로몬 결속'},
       COST={bulwark:{resin:55,food:12,influence:1},assault:{resin:75,food:16,influence:2},concord:{resin:48,food:14,influence:1}},
       VALID=GEN.names(),KINDS=Object.keys(NAMES),n=(v,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(+v)?+v:lo)),i=(v,lo,hi)=>Math.floor(n(v,lo,hi)),
       inTarget=id=>VALID.includes(id),name=id=>window.__AZ_TARGET200?.nameOf?.(id)||id;
 const blank=()=>({version:1,regent:'none',orders:{},lastIssueTurn:-1,issued:0,conquests:0,defenses:0,peace:0,history:[],serial:0});
 function clean(raw){const a=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{},o=blank();
  o.regent=inTarget(a.regent)&&GEN.state().learned[a.regent]?a.regent:'none';
  o.lastIssueTurn=i(a.lastIssueTurn,-1,999999);o.issued=i(a.issued,0,999999);o.conquests=i(a.conquests,0,999999);o.defenses=i(a.defenses,0,999999);o.peace=i(a.peace,0,999999);o.serial=i(a.serial,0,999999);
  if(a.orders&&typeof a.orders==='object')for(const id of VALID){const v=a.orders[id];if(!v||!KINDS.includes(v.kind))continue;
   const born=i(v.born,0,999999),until=i(v.until,0,999999),power=i(v.power,1,4);
   if(until<=born||until>born+3)continue;
   o.orders[id]={kind:v.kind,born,until,power,serial:i(v.serial,0,999999),used:!!v.used,gene:inTarget(v.gene)?v.gene:'none',rewards:!!v.rewards};
  }
  o.history=Array.isArray(a.history)?a.history.filter(v=>v&&inTarget(v.id)&&KINDS.includes(v.kind)).slice(0,60).map(v=>({id:v.id,kind:v.kind,turn:i(v.turn,0,999999),note:String(v.note||'').slice(0,130)})):[];
  return o;
 }
 function state(){if(!Save.data)return blank();if(!Save.data.warCouncil291)Save.data.warCouncil291=blank();return Save.data.warCouncil291}
 const def0=Save.def;Save.def=function(){const d=def0.apply(this,arguments);d.warCouncil291=blank();return d};
 const load0=Save.load;Save.load=function(){const r=load0.apply(this,arguments);if(this.data)this.data.warCouncil291=clean(this.data.warCouncil291);return r};
 const stats={issued:0,denied:0,warRuns:0,warRestores:0,conquests:0,frontActions:0,raidInterceptions:0,peaceTurns:0,rollbacks:0,opens:0,expired:0};
 const turn=()=>T.data().turn;
 const genes=()=>VALID.filter(id=>!!GEN.state().learned[id]);
 function liveBrood(){const s=BROOD.state();return (s?.units||[]).filter(u=>u&&['egg','larva','cocoon'].includes(u.kind)).length}
 function royalLevel(){const held=VALID.filter(id=>T.secured(id)).length,g=genes().length,b=liveBrood(),d=Q.state().digs.length;
  // Genuine advancement, never a switch that grants technology for free.
  if(!Q.roomOpen('nursery')||(!g&&!Q.state().offered))return 0;
  let lv=1;if(held>=2&&g>=2&&Q.roomOpen('research'))lv=2;
  if(held>=5&&g>=5&&b>=3&&d>=5&&H.hqTotal()>=4)lv=3;
  return lv;
 }
 function power(){const g=genes().length,b=liveBrood(),training=H.level('training'),nest=H.level('nursery');
  return i(1+Math.floor(g/5)+Math.floor(b/8)+Math.floor((training+nest)/3),1,4);
 }
 function current(id){const v=state().orders[id];return v&&turn()<v.until?v:null}
 function log(id,kind,note){const s=state();s.history.unshift({id,kind,turn:turn(),note:String(note).slice(0,130)});s.history.length=Math.min(60,s.history.length)}
 function selectRegent(id){if(id!=='none'&&(!inTarget(id)||!GEN.state().learned[id]))return false;
  const S=Save.data,old=state().regent;state().regent=id;
  if(!Save.save()){state().regent=old;stats.rollbacks++;return false}return true;
 }
 function allowed(id,kind){if(!inTarget(id)||!KINDS.includes(kind))return'유효하지 않은 전선 또는 명령';
  if(royalLevel()<1)return'보육실 굴착과 여왕 혈통 계승/봉헌이 필요합니다';
  const secure=T.secured(id),f=T.record(id),s=state();
  if(s.lastIssueTurn===turn())return'한 전략 턴에 왕실 칙령은 한 번만 발령할 수 있습니다';
  if(current(id))return'이 전선에는 이미 진행 중인 칙령이 있습니다';
  if(kind==='assault'&&secure)return'적대 또는 미확보 전선에만 선봉령을 발령할 수 있습니다';
  if(kind==='assault'&&(s.regent==='none'||!GEN.state().learned[s.regent]))return'승리한 군체의 DNA를 연구하고 혈통 섭정을 지정하세요';
  if(kind!=='assault'&&!secure)return'성채령·결속령은 확보한 점령지/동맹에만 발령할 수 있습니다';
  if(kind==='concord'&&royalLevel()<2)return'연구실·2개 계승 DNA·2개 영토를 확보해 왕실 Lv2가 필요합니다';
  if(kind==='concord'&&f.owner==='contested')return'반란 영토를 먼저 원정에서 수복해야 합니다';
  const c=COST[kind],st=Save.data.hiveOps?.stock;
  if(!st)return'군체 식량 보급 시설이 아직 작동하지 않습니다';
  if((Save.data.resin||0)<c.resin||(st.food||0)<c.food||(C.data().influence||0)<c.influence)return`재료 부족 · 수액 ${c.resin} / 식량 ${c.food} / 영향력 ${c.influence}`;
  return'';
 }
 function issue(id,kind){const reason=allowed(id,kind);if(reason){stats.denied++;return{ok:false,why:reason}};
  const S=Save.data,before=JSON.stringify({resin:S.resin,hiveOps:S.hiveOps,diplomacyEndgame:S.diplomacyEndgame,legions251:S.legions251,
   territory250:S.territory250,diplomacy:S.diplomacy,warCouncil291:S.warCouncil291});
  const council=C.data(),influenceBefore=council.influence,st=S.hiveOps.stock,c=COST[kind],f=T.record(id),r=D.record(id);
  try{
   S.resin-=c.resin;st.food-=c.food;council.influence-=c.influence;
   const war=state(),serial=++war.serial;war.orders[id]={kind,born:turn(),until:turn()+2,power:power(),serial,used:false,rewards:false,gene:kind==='assault'?war.regent:'none'};
   war.lastIssueTurn=turn();war.issued++;
   if(kind==='concord'){
    f.loyalty=i(f.loyalty+18,0,100);f.pressure=i(f.pressure-20,0,100);f.control=i(f.control+8,0,100);
    r.rep=i(r.rep+10,-100,100);r.uprising=i(r.uprising-28,0,100);D.sync(r);war.peace++;
   }else if(kind==='bulwark'){
    f.pressure=i(f.pressure-10,0,100);
    const sec=L.sector(id);sec.readiness=i(sec.readiness+12,0,100);
   }
   log(id,kind,`${NAMES[kind]} 발령 · 위력 ${war.orders[id].power} · 2전략턴`);
   if(!Save.save())throw Error(Save.lastError||'저장 실패');stats.issued++;
   return{ok:true,id,kind,power:war.orders[id].power,until:war.orders[id].until};
  }catch(e){
   const old=JSON.parse(before);S.resin=old.resin;S.hiveOps=old.hiveOps;S.territory250=old.territory250;S.diplomacy=old.diplomacy;S.diplomacyEndgame=old.diplomacyEndgame;S.legions251=old.legions251;S.warCouncil291=old.warCouncil291;
   // Restore the authoritative royal treasury/council and all side-effects.
   C.data().influence=influenceBefore;stats.rollbacks++;return{ok:false,why:String(e?.message||e)};
  }
 }
 // Running army orders are integrated into the ORIGINAL territory strategic turn.
 const oldFront=L.frontAction;L.frontAction=function(id,record,t){
  const order=current(id);
  if(order&&T.secured(id)){
   if(order.kind==='bulwark'){
    record.pressure=i(record.pressure-7-order.power*3,0,100);
    record.control=i(record.control+order.power,0,100);
    const unit=L.sector(id);if(unit&&unit.readiness<100)unit.readiness=i(unit.readiness+3+order.power*2,0,100);
    stats.frontActions++;
   }else if(order.kind==='concord'){
    record.loyalty=i(record.loyalty+3+order.power*2,0,100);record.pressure=i(record.pressure-3-order.power,0,100);
    const r=D.record(id);r.uprising=i(r.uprising-4-order.power*2,0,100);r.rep=i(r.rep+2,-100,100);D.sync(r);
    stats.peaceTurns++;
   }
  }
  return oldFront.apply(this,arguments);
 };
 const oldIntercept=L.interceptRaid;L.interceptRaid=function(id,threat){
  const order=current(id);
  if(!order||order.kind!=='bulwark'||!T.secured(id))return oldIntercept.apply(this,arguments);
  const reduced={...threat,hit:Math.max(0,threat.hit-4-order.power),loyalty:Math.max(0,threat.loyalty-2-order.power)};
  const out=oldIntercept.call(this,id,reduced);
  stats.raidInterceptions++;
  if(out)return{...out,repelled:out.hit===0,hit:Math.max(0,out.hit),loyalty:Math.max(0,out.loyalty)};
  return{hit:reduced.hit,loyalty:reduced.loyalty,repelled:reduced.hit===0,reduction:threat.hit-reduced.hit};
 };
 // Settlement is the sole source of conquest rewards. A single issued assault
 // cannot be claimed by a different run, duplicate result, or checkpoint reload.
 const oldOutcome=L.onOutcome;L.onOutcome=function(id,record,outcome){const r=oldOutcome.apply(this,arguments),scene=G.sc;
  const run=scene?.__azWar291,order=state().orders[id];
  if(outcome?.win&&outcome.decision==='conquest'&&run?.kind==='assault'&&run.id===id&&!run.rewarded&&order?.serial===run.serial&&order.used){
   record.control=i(record.control+7+run.power*4,0,100);
   record.loyalty=i(record.loyalty+3+run.power*2,0,100);
   record.pressure=i(record.pressure-8-run.power*3,0,100);
   run.rewarded=true;order.rewards=true;state().conquests++;stats.conquests++;log(id,'assault','혈통 선봉군 정복 성공 · 통제력 정착');
  }
  return r;
 };
 // Persist exactly one expedition bonus; resume must never replenish ward/resin.
 function runValue(x){if(!x||x.version!==1||!inTarget(x.id)||x.kind!=='assault')return null;
  return{version:1,id:x.id,kind:'assault',serial:i(x.serial,0,999999),power:i(x.power,1,4),gene:inTarget(x.gene)?x.gene:'none',rewarded:!!x.rewarded,applied:true};
 }
 const start0=RunScene.prototype.enter;RunScene.prototype.enter=function(){const out=start0.apply(this,arguments);
  if(this.training||!inTarget(this.target))return out;
  const saved=runValue(this.__azWar291)||runValue(this.o?.resume?.royalWar291)||runValue(this.o?.resume?.live?.globals?.royalWar291);
  if(this.o?.resume){this.__azWar291=saved;stats.warRestores+=!!saved;return out}
  const order=current(this.target);if(!order||order.kind!=='assault'||order.used)return out;
  order.used=true;this.__azWar291=runValue({version:1,id:this.target,kind:'assault',serial:order.serial,power:order.power,gene:order.gene});
  const p=this.player;if(p){p.recalc?.(false);p.ward=i((p.ward||0)+1+Math.floor(order.power/2),0,99)}
  this.resinRun=(this.resinRun||0)+10+order.power*4;
  if(Save.data.run){Save.data.run.royalWar291={...this.__azWar291};Save.data.run.resinRun=this.resinRun;if(Save.data.run.p&&p)Save.data.run.p.ward=p.ward}
  Save.save();stats.warRuns++;
  try{HUD.say('왕실 혈통 선봉','#ffce96',`${name(this.target)} · 원정 위력 ${order.power} · 보호막·수액·공격 강화`)}catch(_){}
  return out;
 };
 const recalc0=Player.prototype.recalc;Player.prototype.recalc=function(init){const out=recalc0.apply(this,arguments),run=G.sc?.__azWar291;
  if(run&&this===G.sc.player&&this.m&&run.kind==='assault'){
   const validGene=run.gene!=='none'&&GEN.state().learned[run.gene];
   this.m.dmg*=1+(.07+.03*run.power)*(validGene?1.15:1);
   this.m.comp*=1+.025*run.power;
  }
  return out;
 };
 const snap0=RunScene.prototype.snapshot;RunScene.prototype.snapshot=function(){const out=snap0.apply(this,arguments);
  if(out&&this.__azWar291&&Save.data.run){Save.data.run.royalWar291={...this.__azWar291};Save.save()}
  return out;
 };
 const cap0=RunState.capture,restore0=RunState.restore;
 RunState.capture=function(sc){const result=cap0.apply(this,arguments);
  if(result?.globals&&sc?.__azWar291)result.globals.royalWar291={...sc.__azWar291};return result};
 RunState.restore=function(sc,snapshot){const r=restore0.apply(this,arguments);
  if(r&&sc&&snapshot?.globals?.royalWar291){sc.__azWar291=runValue(snapshot.globals.royalWar291);if(sc.__azWar291)stats.warRestores++}return r};
 // Remove expired directives on confirmed strategic-turn resolution only.
 const finish0=RunScene.prototype.finish;RunScene.prototype.finish=function(win,quit){const before=turn(),out=finish0.apply(this,arguments);
  if(this.done&&turn()>before){const orders=state().orders;for(const id of VALID){if(orders[id]&&orders[id].until<=turn()){delete orders[id];stats.expired++}}
   Save.save()}
  return out;
 };
 const formatOrder=id=>{const o=current(id);return o?`${NAMES[o.kind]} · ${Math.max(0,o.until-turn())}턴 잔여${o.used?' · 원정 소진':''}`:'칙령 없음'};
 function sendNotice(res){try{Sfx.play(res.ok?'buy':'deny');HUD.say(res.ok?'왕실 칙령 발령':'왕실 칙령 거부',res.ok?'#99f2d1':'#f0a4a4',res.ok?`${name(res.id)} · ${NAMES[res.kind]} · ${res.power}단계`:res.why)}catch(_){}return res}
 function openRegent(){const available=genes(),rows=()=>[...available.map(id=>({n:`${name(id)} · ${GEN.detail(id)?.trait||'군체 유전자'}`,d:`영구 계승 완료 · ${state().regent===id?'현 왕실 섭정':'선봉 전략 유전자'}`,right:state().regent===id?'재임':'지정',rc:state().regent===id?'#a2efc6':'#d8d8bd'})),{n:'섭정 해제',d:'왕실 혈통 선봉령 발령 전 반드시 다시 지정해야 합니다',right:'해제'},{n:'왕실 전쟁 의회로',d:'선봉·수비·결속 전선',right:'뒤로'}];
  UI.open({type:'list',title:'여왕 혈통 섭정 · 전쟁 계보',line:`영구 계승 DNA ${available.length}/23 · 현 섭정 ${state().regent==='none'?'미지정':name(state().regent)}`,npc:'npc_nurse',rows,count:()=>rows().length,onPick:k=>{if(k===available.length+1)return openCouncil();const id=k===available.length?'none':available[k];sendNotice({ok:selectRegent(id),id:id==='none'?VALID[0]:id,kind:'assault',power:power(),why:'DNA 미계승 또는 저장 실패'});openRegent()},esc:openCouncil});
 }
 function openSector(id){if(!inTarget(id))return openCouncil();const r=T.record(id),held=T.secured(id),o=current(id),cost=kind=>COST[kind],cards=KINDS.map(kind=>({key:kind,title:NAMES[kind],tag:`수액 ${cost(kind).resin} · 식량 ${cost(kind).food} · 영향력 ${cost(kind).influence}`,desc:`${NOTES[kind]}${allowed(id,kind)?` · ${allowed(id,kind)}`:''}`,color:COLORS[kind],off:!!allowed(id,kind)}));
  cards.push({key:'back',title:'23개 전선 왕실 지도',tag:'돌아가기',desc:'왕실 지휘체계와 영토 전선으로 돌아갑니다',color:'#c3cdd0'});
  UI.open({type:'cards',title:`왕실 전선 · ${name(id)}`,sub:`${held?'우리 영토':'적대·미확보'} · 충성 ${r.loyalty}% · 통제 ${r.control}% · 압박 ${r.pressure}% · ${formatOrder(id)}`,cw:270,cards,onPick:k=>{const x=cards[k];if(!x||x.key==='back')return openCouncil();if(x.off){sendNotice({ok:false,why:allowed(id,x.key)});return openSector(id)}sendNotice(issue(id,x.key));openSector(id)},esc:openCouncil});
 }
 function openCouncil(){stats.opens++;const lv=royalLevel(),s=state(),r=T.status(),rows=()=>[
  {n:'혈통 섭정 지정 · 왕실 전쟁 계보',d:`영구 DNA ${genes().length}종 · 살아 있는 왕실 보육 ${liveBrood()}개체 · 현재 ${s.regent==='none'?'미지정':name(s.regent)}`,right:'섭정',rc:'#e8c996'},
  ...VALID.map(id=>{const c=T.record(id);return{n:`${name(id)} · ${c.owner==='player'?'직할':c.owner==='ally'?'동맹':c.owner==='contested'?'반란':c.owner==='hostile'?'적대':'미확보'}`,d:`통제 ${c.control}% · 압박 ${c.pressure}% · 충성 ${c.loyalty}%`,right:formatOrder(id),rc:current(id)?COLORS[current(id).kind]:'#c4cbd0'}}),
  {n:'전쟁 의회 종료',d:`발령 ${s.issued}회 · 정복 지원 ${s.conquests}회 · 전쟁 지원 등급 ${lv}/3`,right:'닫기'}];
  UI.open({type:'list',title:'왕실 전쟁 의회 · 23개 군체 전선',line:`왕실 Lv${lv}/3 · 지휘 위력 ${power()}/4 · 확보 ${r.player} · 동맹 ${r.ally} · 수액 ${Save.data?.resin||0} · 식량 ${Save.data?.hiveOps?.stock?.food||0} · 영향력 ${C.data().influence}`,npc:'npc_merchant',rows,count:()=>rows().length,onPick:k=>k===0?openRegent():k>VALID.length?UI.close():openSector(VALID[k-1]),esc:()=>UI.close()});return true;
 }
 // Preserve existing home-nexus indexes: insert one functional entry before Close.
 const open0=UI.open;UI.open=function(opt){if(opt?.title==='나의 둥지 · 군체 중추'&&opt.type==='list'&&!opt.__war291){
   const before=opt.rows,beforeCount=opt.count,beforePick=opt.onPick;
   const index=8,row={key:'war',n:'왕실 전쟁 의회 · 23개 전선',d:`Lv${royalLevel()}/3 · 유전 섭정·방어·정복·군체 결속`,right:'전쟁',rc:'#f2cb9c'};
   opt={...opt,__war291:true,rows:()=>{const a=before();return[...a.slice(0,index),row,...a.slice(index)]},count:()=>beforeCount()+1,onPick:k=>k===index?openCouncil():beforePick(k>index?k-1:k)};
  }return open0.call(this,opt)};
 const hubUpdate0=HubScene.prototype.update;HubScene.prototype.update=function(dt){if(!UI.active&&Input.hit('KeyZ')){Input.pressed.KeyZ=false;openCouncil();return}return hubUpdate0.apply(this,arguments)};
 const hubHud0=HubScene.prototype.hud;HubScene.prototype.hud=function(c){const out=hubHud0.apply(this,arguments);if(!UI.active){try{TText(c,'[Z] 왕실 전쟁 의회',963,635,{s:12,c:'#f2cf9e',b:false})}catch(_){}}return out};
 const TText=(typeof window.T==='function'?window.T:null)||((...args)=>{});
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version='29.1';return out};
 window.__AZ_WAR_COUNCIL291={version:VERSION,stats,KINDS,NAMES,COST,clean,state,genes,liveBrood,royalLevel,power,current,allowed,issue,selectRegent,openCouncil,openSector,openRegent,runValue,verify:()=>({targets:VALID.length,orders:Object.keys(state().orders).length,level:royalLevel(),power:power(),genes:genes().length,brood:liveBrood()})};
})();
