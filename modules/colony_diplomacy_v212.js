'use strict';
/* ANT//ZERO v21.2 — COLONY DIPLOMACY / REBELLION FRONT
 * Persistent relations turn expedition outcomes into conquest, truce or alliance.
 * Hostility can create a harder rebel front; allied colonies support later runs. */
(function(){
 const VERSION='21.2-colony-diplomacy',NEUTRAL='#c6bca8',FRIEND='#73e8c3',ALLY='#9dff8a',HOSTILE='#ff9a6a',REBEL='#ff4f72';
 const stats={decisions:0,conquests:0,treaties:0,alliances:0,defeats:0,rebellions:0,rebelWaves:0,envoys:0,captures:0,restores:0,ledgerOpens:0,runEffects:0};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const ids=()=>window.__AZ_TARGET200?.keys?.slice()||[];
 const isTarget=k=>ids().includes(k);
 const fresh=()=>({rep:0,uprising:0,rebel:false,victories:0,defeats:0,conquests:0,treaties:0,alliances:0,envoys:0,last:'none'});
 function normalizeRecord(v){v=v&&typeof v==='object'&&!Array.isArray(v)?v:{};return{
  rep:clamp(Math.round(Number(v.rep)||0),-100,100),uprising:clamp(Math.round(Number(v.uprising)||0),0,100),rebel:!!v.rebel,
  victories:clamp(Math.floor(Number(v.victories)||0),0,9999),defeats:clamp(Math.floor(Number(v.defeats)||0),0,9999),
  conquests:clamp(Math.floor(Number(v.conquests)||0),0,9999),treaties:clamp(Math.floor(Number(v.treaties)||0),0,9999),alliances:clamp(Math.floor(Number(v.alliances)||0),0,9999),
  envoys:clamp(Math.floor(Number(v.envoys)||0),0,9999),last:['none','conquest','truce','alliance','defeat'].includes(v.last)?v.last:'none'}
 }
 function normalize(v){const out={version:1,colonies:{},history:[]},src=v&&typeof v==='object'&&!Array.isArray(v)?v:{};
  for(const id of ids())out.colonies[id]=normalizeRecord(src.colonies?.[id]);
  out.history=Array.isArray(src.history)?src.history.slice(0,40).filter(x=>x&&isTarget(x.target)&&['conquest','truce','alliance','defeat'].includes(x.choice)).map(x=>({target:x.target,choice:x.choice,rep:clamp(Math.round(Number(x.rep)||0),-100,100),uprising:clamp(Math.round(Number(x.uprising)||0),0,100),at:clamp(Number(x.at)||0,0,Number.MAX_SAFE_INTEGER)})):[];
  return out;
 }
 const oldDef=Save.def;Save.def=function(){const d=oldDef.apply(this,arguments);d.diplomacy=normalize(null);return d};
 const oldLoad=Save.load;Save.load=function(){const out=oldLoad.apply(this,arguments);if(this.data)this.data.diplomacy=normalize(this.data.diplomacy);return out};
 function data(){if(!Save.data.diplomacy)Save.data.diplomacy=normalize(null);return Save.data.diplomacy}
 function rec(id){const d=data();if(!d.colonies[id])d.colonies[id]=fresh();return d.colonies[id]}
 function sync(r){const before=r.rebel;r.rebel=!!(r.rebel&&r.uprising>=25||r.rep<=-25&&r.uprising>=60);if(r.rep>=20||r.uprising<25)r.rebel=false;if(!before&&r.rebel)stats.rebellions++;return r}
 function stateOf(id){const r=sync(rec(id));if(r.rebel)return'rebel';if(r.rep>=60)return'allied';if(r.rep>=25)return'friendly';if(r.rep<=-25)return'hostile';return'neutral'}
 const stateMeta=s=>({
  rebel:{name:'반란 전선',color:REBEL,desc:'정복 압력에 반발한 군체. 강화 병력과 추가 지휘 분대가 출현합니다.'},
  hostile:{name:'적대 군체',color:HOSTILE,desc:'전투 압력이 상승하지만 위험 보상이 증가합니다.'},
  neutral:{name:'중립 군체',color:NEUTRAL,desc:'외교 관계가 정해지지 않았습니다.'},
  friendly:{name:'우호 군체',color:FRIEND,desc:'정찰 정보와 원정 물자를 제공합니다.'},
  allied:{name:'동맹 군체',color:ALLY,desc:'이탈 분파 토벌에 전투 지원과 보급을 제공합니다.'}
 }[s]);
 const nameOf=id=>window.__AZ_TARGET200?.nameOf(id)||id;
 const colorOf=id=>window.__AZ_TARGET200?.COLONIES?.[id]?.color||NEUTRAL;
 function relationText(id){const r=rec(id),s=stateOf(id),m=stateMeta(s);return`${m.name} · 관계 ${r.rep>=0?'+':''}${r.rep} · 봉기 ${r.uprising}%`}
 function history(id,choice){const r=rec(id),d=data();d.history.unshift({target:id,choice,rep:r.rep,uprising:r.uprising,at:Date.now()});d.history=d.history.slice(0,40)}

 function openLedger(){stats.ledgerOpens++;const list=ids();
  const rows=()=>[...list.map(id=>{const r=rec(id),s=stateOf(id),m=stateMeta(s);return{n:`${nameOf(id)} · ${m.name}`,d:`관계 ${r.rep>=0?'+':''}${r.rep} · 봉기 ${r.uprising}% · 승 ${r.victories} / 패 ${r.defeats}`,right:s==='rebel'?'긴급 진압':s==='allied'?'공동 원정':s==='friendly'?'보급 지원':s==='hostile'?'위험 증가':'관계 수립',rc:m.color}}),
   {n:'외교 기록 닫기',d:'군체 본부로 돌아갑니다.',right:'나가기',rc:COL.dim}];
  UI.open({type:'list',title:'군체 외교·반란 전선',line:'G · 원정 결과가 군체 관계와 다음 전투 조건을 바꿉니다.',npc:'npc_merchant',rows,count:()=>rows().length,
   onPick:i=>{if(i>=list.length){UI.close();return}const id=list[i],r=rec(id),s=stateOf(id),m=stateMeta(s),last=data().history.filter(x=>x.target===id).slice(0,5);
    UI.open({type:'info',title:nameOf(id),lines:[
     `현재 관계: ${m.name}  (${r.rep>=0?'+':''}${r.rep})`,m.desc,`봉기 위험: ${r.uprising}%${r.rebel?' · 반란 발생':''}`,
     `승리 ${r.victories} · 패배 ${r.defeats} · 정복 ${r.conquests} · 휴전 ${r.treaties} · 동맹 ${r.alliances}`,
     `누적 전향 사절 ${r.envoys}`,'',
     ...(last.length?last.map(x=>`${{conquest:'정복',truce:'휴전',alliance:'동맹',defeat:'패배'}[x.choice]} · 관계 ${x.rep>=0?'+':''}${x.rep} · 봉기 ${x.uprising}%`):['아직 외교 기록이 없습니다.'])
    ],btn:'외교 현황으로',count:()=>1,onPick:openLedger,esc:openLedger})},esc:()=>UI.close()});
 }

 function onConvert(e){const sc=G.sc,id=sc?.target;if(!(sc instanceof RunScene)||!isTarget(id)||e.__dipEnvoy)return;e.__dipEnvoy=true;sc.__dipEnvoys=clamp((sc.__dipEnvoys||0)+1,0,99);stats.envoys++}
 function decisionCards(sc){const id=sc.target,r=rec(id),env=sc.__dipEnvoys||0,s=stateOf(id);return[
  {key:'conquest',title:'정복령 선포',tag:'압제 · 고위험 보상',desc:'군체를 굴복시키고 자원을 징발합니다. 관계와 봉기 위험이 크게 악화됩니다.',color:REBEL,note:'수액 +110 · 갑각 +4'},
  {key:'truce',title:'휴전 협정',tag:'안정 · 관계 회복',desc:'전투를 멈추고 포로를 돌려보냅니다. 관계가 개선되고 봉기 위험이 감소합니다.',color:FRIEND,note:'수액 +45 · 갑각 +2'},
  {key:'alliance',title:'전향 사절단 파견',tag:'동맹 · 공동 전선',desc:'전향 개체를 사절로 보내 영구 동맹을 추진합니다. 동맹은 다음 원정에 지원을 제공합니다.',color:ALLY,
   note:env>=2||r.rep>=25?`사절 ${env} · 관계 대폭 개선`:`사절 ${env}/2 또는 우호 관계 필요`,off:env<2&&r.rep<25},
  {key:'hold',title:'판단 보류',tag:'중립 유지',desc:'현재 관계를 크게 바꾸지 않고 전리품만 정산합니다.',color:colorOf(id),note:`현재 ${stateMeta(s).name}`}
 ]}
 function applyDecision(sc,key){const id=sc.target,r=rec(id),env=sc.__dipEnvoys||0,before=stateOf(id);r.victories++;r.envoys+=env;r.last=key==='hold'?'none':key;
  if(key==='conquest'){r.rep-=24;r.uprising+=34;r.conquests++;sc.resinRun=(sc.resinRun||0)+110;sc.shardsRun=(sc.shardsRun||0)+4;stats.conquests++}
  else if(key==='truce'){r.rep+=21;r.uprising-=32;r.treaties++;sc.resinRun=(sc.resinRun||0)+45;sc.shardsRun=(sc.shardsRun||0)+2;stats.treaties++}
  else if(key==='alliance'){r.rep+=env>=4?38:31;r.uprising=0;r.rebel=false;r.alliances++;sc.resinRun=(sc.resinRun||0)+65;sc.shardsRun=(sc.shardsRun||0)+3;stats.alliances++}
  else{r.rep+=2;r.uprising-=5}
  r.rep=clamp(r.rep,-100,100);r.uprising=clamp(r.uprising,0,100);sync(r);const after=stateOf(id);history(id,key==='hold'?'truce':key);stats.decisions++;
  sc.__dipResolved=true;sc.__dipDecision={key,before,after,rep:r.rep,uprising:r.uprising,envoys:env};Save.save();
 }
 function openDecision(sc,finish){const cards=decisionCards(sc);sc.__dipPending=true;
  UI.open({type:'cards',title:'군체 전쟁 종결안',sub:`${nameOf(sc.target)} · 전향 사절 ${sc.__dipEnvoys||0} · ${relationText(sc.target)}`,cw:260,cards,
   onPick:i=>{const c=cards[i];if(!c||c.off){Sfx.play('deny');return}applyDecision(sc,c.key);UI.close();Sfx.play(c.key==='conquest'?'roar':'evolve');finish()},
   esc:()=>{applyDecision(sc,'hold');UI.close();finish()},footer:'선택은 영구 관계와 다음 원정에 반영됩니다.'});
 }

 const recalc0=Player.prototype.recalc;Player.prototype.recalc=function(init){const out=recalc0.apply(this,arguments);if(this.__dipAlliance&&this.m){const k=this.__dipAlliance;this.m.dmg*=1+.08*k;this.m.comp*=1+.14*k;this.m.spd*=1+.035*k;this.m.resin*=1+.08*k}return out};
 const enter0=RunScene.prototype.enter;RunScene.prototype.enter=function(){const out=enter0.apply(this,arguments),id=this.target;if(!isTarget(id))return out;
  const r=rec(id),s=stateOf(id);this.__dipState=s;this.__dipEnvoys=clamp(Math.floor(Number(this.o?.resume?.diplomacyRun?.envoys)||0),0,99);this.__dipResolved=!!this.o?.resume?.diplomacyRun?.resolved;this.__dipWaveDone=false;this.__dipWaveT=4.5;
  if(s==='allied'){this.player.__dipAlliance=2;this.player.recalc();this.player.ward=(this.player.ward||0)+1;this.resinRun=(this.resinRun||0)+30;this.shardsRun=(this.shardsRun||0)+1;}
  else if(s==='friendly'){this.player.__dipAlliance=1;this.player.recalc();this.resinRun=(this.resinRun||0)+15;}
  stats.runEffects++;if(!this.o?.resume)HUD.say(stateMeta(s).name,stateMeta(s).color,s==='allied'?'동맹 보급·정찰 지원':s==='rebel'?'강화 분대·위험 보상 활성':relationText(id));return out};
 const enterNode0=RunScene.prototype.enterNode;RunScene.prototype.enterNode=function(n,o){const out=enterNode0.apply(this,arguments);this.__dipWaveDone=false;this.__dipWaveT=4.5;return out};
 const spawn0=RunScene.prototype.spawnEnemy;RunScene.prototype.spawnEnemy=function(type,x,y){const e=spawn0.apply(this,arguments);if(!e||!isTarget(this.target))return e;const s=this.__dipState||stateOf(this.target);
  if(s==='rebel'){e.maxhp=Math.round(e.maxhp*1.18);e.hp=e.maxhp;e.dmg*=1.15;e.spd*=1.05;e.__dipRebel=true;e.D={...e.D,name:`반란 ${e.D.name}`}}
  else if(s==='hostile'){e.maxhp=Math.round(e.maxhp*1.08);e.hp=e.maxhp;e.dmg*=1.07;e.__dipHostile=true}
  else if(s==='allied'){e.maxhp=Math.max(1,Math.round(e.maxhp*.92));e.hp=Math.min(e.hp,e.maxhp);e.dmg*=.94;e.D={...e.D,name:`이탈 분파 ${e.D.name}`}}
  return e};
 const update0=RunScene.prototype.update;RunScene.prototype.update=function(rdt){if(this.__dipState==='rebel'&&this.node?.type==='combat'&&!this.cleared&&!this.done&&!UI.active&&!this.__dipWaveDone){this.__dipWaveT-=rdt*(this.timeScale||1);if(this.__dipWaveT<=0){this.__dipWaveDone=true;const id=this.target,f=window.__AZ_TARGET200?.COLONIES?.[id]?.f||id,captain=`${f}_captain`,soldier=`${f}_soldier`,type=ENEMY[captain]?captain:soldier;if(ENEMY[type])this.spawnEnemy(type,320,92);if(ENEMY[soldier])for(let i=0;i<2;i++)this.spawnEnemy(soldier,260+i*120,108);stats.rebelWaves++;HUD.say('반란 지휘 분대',REBEL,'추가 백인장·병정 증원')}}return update0.apply(this,arguments)};
 const snapshot0=RunScene.prototype.snapshot;RunScene.prototype.snapshot=function(stageName){const ok=snapshot0.apply(this,arguments);if(ok&&Save.data.run&&isTarget(this.target)){Save.data.run.diplomacyRun={version:1,envoys:clamp(this.__dipEnvoys||0,0,99),resolved:!!this.__dipResolved,state:this.__dipState};Save.save();stats.captures++}return ok};
 const restore0=RunState.restore;RunState.restore=function(s,q){const ok=restore0.apply(this,arguments);if(ok&&isTarget(s?.target)){s.__dipEnvoys=clamp(Math.floor(Number(Save.data.run?.diplomacyRun?.envoys)||0),0,99);stats.restores++}return ok};
 const finish0=RunScene.prototype.finish;RunScene.prototype.finish=function(win,quit){
  if(win&&!quit&&isTarget(this.target)&&!this.__dipResolved&&!this.__dipPending){openDecision(this,()=>this.finish(true,false));return}
  if(!win&&!quit&&isTarget(this.target)&&!this.__dipDefeat){const r=rec(this.target);r.defeats++;r.rep=clamp(r.rep-5,-100,100);r.uprising=clamp(r.uprising+(r.rep<=-25?12:6),0,100);r.last='defeat';sync(r);history(this.target,'defeat');this.__dipDefeat=true;stats.defeats++;Save.save()}
  const out=finish0.apply(this,arguments);if(this.__dipDecision){const d=this.__dipDecision,m=stateMeta(d.after),label={conquest:'정복령',truce:'휴전 협정',alliance:'동맹 사절',hold:'판단 보류'}[d.key]||d.key;
   if(UI.modal?.type==='result'&&Array.isArray(UI.modal.rows))UI.modal.rows.splice(3,0,['외교 결말',`${label} · ${m.name} · 관계 ${d.rep>=0?'+':''}${d.rep}`,m.color]);
   const h=Save.data.campaignHistory?.[0];if(h&&h.target===this.target){h.diplomacy={choice:d.key,state:d.after,rep:d.rep,uprising:d.uprising,envoys:d.envoys};Save.save()}}
  return out};
 const hud0=RunScene.prototype.hud;RunScene.prototype.hud=function(c){const out=hud0.apply(this,arguments);if(isTarget(this.target)){const s=this.__dipState||stateOf(this.target),m=stateMeta(s),r=rec(this.target);T(c,`${m.name} · 관계 ${r.rep>=0?'+':''}${r.rep} · 봉기 ${r.uprising}% · 사절 ${this.__dipEnvoys||0}`,786,143,{s:13,c:m.color,b:false})}return out};

 const hubUpdate0=HubScene.prototype.update;HubScene.prototype.update=function(dt){if(!UI.active&&Input.hit('KeyG')){openLedger();return}return hubUpdate0.apply(this,arguments)};
 const hubHud0=HubScene.prototype.hud;HubScene.prototype.hud=function(c){return hubHud0.apply(this,arguments)};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_DIPLOMACY212={version:VERSION,stats,normalize,record:rec,stateOf,stateMeta,openLedger,onConvert,applyDecision,sync,verify:()=>({colonies:ids().length,records:Object.keys(normalize(data()).colonies).length,states:['rebel','hostile','neutral','friendly','allied'].every(k=>!!stateMeta(k)),choices:decisionCards({target:ids()[0],__dipEnvoys:2}).map(x=>x.key)})};
})();
