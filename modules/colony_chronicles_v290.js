'use strict';
/* ANT//ZERO v29.0 — E05: authored 44-colony quest operations, field interceptions,
 * first-clear unlocks, one equipped permanent field-technique and save recovery.
 * All enemies use existing tested species AI; no pretend boss or unearned DNA.
 */
(()=>{
 if(window.__AZ_CHRONICLE290)return;
 const ECO=window.__AZ_ECOLOGY287,ROY=window.__AZ_ROSTER288;
 if(!ECO||!ROY||ECO.ALL.length!==44)throw Error('E05 requires E04 44 colonies and F09 live roster');
 const VERSION='29.0-colony-chronicles',clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(+x)?+x:lo));
 const MODES=[
  {id:'fortress',name:'철갑 돌파',target:'장갑 지휘개체를 무너뜨려 방어진을 해체',bonus:'dr',label:'갑각 완충',cue:'방어진을 파쇄하라'},
  {id:'venom',name:'산액 역류',target:'독성 보급관을 차단하고 산액 진형을 돌파',bonus:'poison',label:'산액 내성',cue:'산액 보급선을 끊어라'},
  {id:'ambush',name:'그림자 추적',target:'기습 선봉의 도약을 견디고 차단',bonus:'dash',label:'추격 신경',cue:'양익 매복을 파악하라'},
  {id:'supply',name:'육아고 확보',target:'유충 보급대의 이동을 저지',bonus:'hp',label:'생체 영양',cue:'왕실 보육로를 차단하라'},
  {id:'swarm',name:'군단 해체',target:'군단 집결 개체를 제거해 포위 진형 돌파',bonus:'atk',label:'연속 타격',cue:'군단 집결을 차단하라'},
  {id:'trap',name:'굴 입구 함정',target:'함정 관리자와 호위대를 뚫고 돌파',bonus:'crit',label:'절단 안목',cue:'함정 진지를 확보하라'},
  {id:'scout',name:'정찰망 교란',target:'원거리 척후 관제 개체를 제압',bonus:'spd',label:'회피 감각',cue:'정찰망을 파괴하라'},
  {id:'royal',name:'봉인된 왕실',target:'왕실 문지기를 무너뜨려 봉인 기록 탈취',bonus:'ward',label:'왕실 보호막',cue:'여왕의 인장을 회수하라'}
 ];
 const strata=['서식지 침투','신경 신호 추적','왕실 보급 차단','비밀 통로 확보','군락 지도 복원','영양선 차단','외곽 관측','왕실 방어 분석'];
 const chapterNames=['정찰 기록 수집','전술 수호자 제압','군체 최종 소탕','완료'];
 const manifest=Object.freeze(ECO.ALL.map((d,i)=>{
  const mode=MODES[(i*5+(d.kind==='rare'?1:d.kind==='native'?3:0))%MODES.length];
  const potency=(i%7)+1;
  const artifact=`${d.name.replace(/ 부대$| 기동대$| 곡물수비대$| 수목수비대$| 유물추적대$/,'')} · ${mode.label} ${String(i+1).padStart(2,'0')}`;
  const mission=Object.freeze({id:d.id,index:i,kind:d.kind,name:d.name,color:d.color,region:d.region,
   lore:d.desc||d.sub||'',method:d.counter,mode:mode.id,modeName:mode.name,
   title:`${strata[i%strata.length]} · ${d.name}`,recon:`${d.name}의 실제 전투종을 추적해 생태 증거 3건 확보`,
   intercept:mode.target,finale:d.kind==='target'?'해당 군체 여왕을 격파하고 원정 완수':d.kind==='rare'?'해당 희귀 선봉을 제압한 뒤 원정 완수':'기초 군체의 전선을 돌파하고 원정 완수',
   unlock:artifact,trait:mode.bonus,potency,lockedUntil:'해당 군체 3단계 임무 완수',
   briefing:`${d.sub||'군체 외곽'} · ${d.desc||'전선 정보 미확보'} / ${mode.cue}`});
  return mission;
 }));
 const BY=Object.fromEntries(manifest.map(d=>[d.id,d]));if(Object.keys(BY).length!==44||new Set(manifest.map(d=>d.unlock)).size!==44)throw Error('E05 44 distinct records required');
 const data0=()=>({version:1,track:'none',equip:'none',entries:{}});
 const defaultRecord=()=>({phase:0,kills:0,intercepts:0,wins:0,claimed:false});
 function clean(raw){const ret=data0();if(!raw||typeof raw!=='object'||Array.isArray(raw))return ret;
  ret.track=BY[raw.track]?raw.track:'none';
  if(raw.entries&&typeof raw.entries==='object')for(const [id,entry] of Object.entries(raw.entries)){
   if(!BY[id]||!entry||typeof entry!=='object')continue;
   const v={phase:Math.floor(clamp(entry.phase,0,3)),kills:Math.floor(clamp(entry.kills,0,100000)),
    intercepts:Math.floor(clamp(entry.intercepts,0,10000)),wins:Math.floor(clamp(entry.wins,0,10000)),claimed:entry.claimed===true};
   if(v.claimed)v.phase=3;ret.entries[id]=v;
  }
  ret.equip=BY[raw.equip]&&ret.entries[raw.equip]?.claimed?raw.equip:'none';return ret;
 }
 function state(){if(!Save.data)return data0();if(!Save.data.chronicles290)Save.data.chronicles290=data0();return Save.data.chronicles290;}
 const rec=id=>{if(!BY[id])return null;const s=state();return s.entries[id]||(s.entries[id]=defaultRecord())};
 const SaveDef=Save.def;Save.def=function(){const s=SaveDef.apply(this,arguments);s.chronicles290=data0();return s};
 const SaveLoad=Save.load;Save.load=function(){const out=SaveLoad.apply(this,arguments);if(this.data)this.data.chronicles290=clean(this.data.chronicles290);return out};
 const stats={selected:0,recon:0,fieldSpawns:0,intercepts:0,completed:0,claimed:0,techRuns:0,restored:0,recovered:0,rollbacks:0};
 function mutate(action){const S=Save.data;if(!S)return false;const before=JSON.stringify({chronicles290:state(),nextCampaign:S.nextCampaign,nextTarget:S.nextTarget,eco287:S.eco287,royalRoster288:S.royalRoster288});
  let ok=false;try{ok=action(S)!==false}catch(e){ok=false}
  if(!ok||!Save.save()){const old=JSON.parse(before);for(const [k,v] of Object.entries(old))S[k]=v;stats.rollbacks++;return false}
  return true;
 }
 function setMission(id){if(id!=='none'&&!BY[id])return false;
  const ok=mutate(S=>{state().track=id;
   if(id==='none')return true;
   const d=BY[id],eco=ECO.BY[id];
   if(d.kind==='target'){S.nextCampaign='origin';S.nextTarget=id;S.eco287.track='none';}
   else if(d.kind==='rare'){
    const region=eco.regions.find(k=>campaignUnlocked(S,k));if(!region)return false;
    S.nextCampaign=region;S.nextTarget='none';S.eco287.track=eco.forge;
   }else{S.nextCampaign='origin';S.nextTarget='none';S.eco287.track='none';}
   if(S.royalRoster288)S.royalRoster288.track='none';
   return true;});if(ok)stats.selected++;return ok;
 }
 function equip(id){if(id!=='none'&&(!BY[id]||!rec(id).claimed))return false;
  const ok=mutate(()=>{state().equip=id;return true});return ok;
 }
 const player0=Player.prototype.recalc;
 Player.prototype.recalc=function(init){const result=player0.apply(this,arguments),s=state(),a=BY[s.equip];if(!a||!rec(a.id).claimed)return result;
  const m=this.m,b=a.potency;
  switch(a.trait){
   case'dr':m.dr=Math.min(.64,m.dr+.012+.002*b);break;
   case'poison':m.dr=Math.min(.64,m.dr+.007+.0015*b);m.poison=(m.poison||0)+.03+.008*b;break;
   case'dash':m.dashCd*=1-(.035+.006*b);break;
   case'hp':{const ratio=init?1:this.hp/Math.max(1,this.maxhp);this.maxhp+=5+b*2;this.hp=init?this.maxhp:Math.min(this.maxhp,Math.round(this.maxhp*ratio));m.maxhp=this.maxhp;break;}
   case'atk':m.atk*=1+.026+.006*b;break;
   case'crit':m.crit=Math.min(.72,m.crit+.012+.004*b);break;
   case'spd':m.spd*=1+.02+.006*b;break;
   case'ward':m.ward=Math.min(6,(m.ward||0)+1);m.dr=Math.min(.64,m.dr+.002*b);break;
  }
  return result;
 };
 function same(sc,id){const d=BY[id];if(!d||sc?.training||!sc?.world||!sc?.node)return false;
  if(d.kind==='target')return sc.target===id;
  if(d.kind==='rare')return sc.target==='none'&&sc.__eco287?.hunt===ECO.BY[id].forge;
  return sc.target==='none'&&sc.campaign==='origin';
 }
 const live=sc=>sc?.__chronicle290?.id&&BY[sc.__chronicle290.id]&&same(sc,sc.__chronicle290.id);
 // Native missions must deploy their ACTUAL origin-family species. The
 // original campaign normalizer maps foreign worker types to its home family;
 // allow only the quest's declared native lineage through, then delegate.
 const normalize0=AZColonyRooms.normalize;
 AZColonyRooms.normalize=function(sc,type){const id=sc?.__chronicle290?.id,d=BY[id];
  if(d?.kind==='native'&&same(sc,id)&&typeof type==='string'&&
   type.startsWith(ECO.BY[id].base+'_')&&ENEMY[type])return type;
  return normalize0.apply(this,arguments);
 };
 function unit(d){if(d.kind==='target')return __AZ_TARGET200.COLONIES[d.id].f+'_commander';
  if(d.kind==='rare')return `forge_${ECO.BY[d.id].forge}_champion`;
  return `${ECO.BY[d.id].base}_soldier`;
 }
 function escorts(d){const id=d.kind==='target'?__AZ_TARGET200.COLONIES[d.id].f:d.kind==='rare'?`forge_${ECO.BY[d.id].forge}`:ECO.BY[d.id].base;
  return d.kind==='rare'?[id+'_specialist',id+'_scout']:[id+'_soldier',id+'_worker'];
 }
 function sceneState(sc,raw){const id=raw?.id||state().track;if(!BY[id])return null;
  return{id,spawnNode:Number.isInteger(raw?.spawnNode)?raw.spawnNode:-1,spawned:!!raw?.spawned,intercepted:!!raw?.intercepted,
   aliveType:typeof raw?.aliveType==='string'&&ENEMY[raw.aliveType]?raw.aliveType:'',markedX:clamp(raw?.markedX,0,640),markedY:clamp(raw?.markedY,0,360),
   reconSpawns:Math.floor(clamp(raw?.reconSpawns,0,6)),artifact:state().equip};
 }
 function announce(text,color,detail){try{HUD.say(text,color,detail);Sfx.play('click')}catch(_){}}
 // Intercepting a REAL enemy is mandatory. Existing species behavior, phase gates,
 // pre-attack cues and faction arts remain intact.
 function spawnField(sc,n,restore=false){if(!live(sc)||sc.done||sc.cleared||!['combat','elite'].includes(n?.type)||n.layer<1||n.layer>5)return false;
  const x=sc.__chronicle290,d=BY[x.id],r=rec(d.id);
  if(r.phase!==1||x.intercepted||x.spawnNode===n.id&&x.spawned)return false;
  if(sc.world.enemies.length>(sc.cap||50)-4)return false;
  const type=unit(d);if(!ENEMY[type])return false;
  const edge=sc.world.randomEdge(.62),e=sc.spawnEnemy(type,edge.x,edge.y);if(!e)return false;
  e.__azMission290=d.id;e.__azMissionQuest290=true;e.spawnT=Math.max(.65,e.spawnT||0);e.hp=Math.max(1,Math.round(e.hp*1.18));e.maxhp=Math.max(e.maxhp,e.hp);
  const side=escorts(d);for(let i=0;i<2;i++){
   const t=ENEMY[side[i]]?side[i]:type,z=sc.spawnEnemy(t,clamp(edge.x+(i?24:-24),22,618),clamp(edge.y+12,27,328));if(z)z.spawnT=Math.max(z.spawnT||0,.7);
  }
  x.spawnNode=n.id;x.spawned=true;x.aliveType=type;x.markedX=e.x;x.markedY=e.y;stats.fieldSpawns++;
  announce('군체 특별 작전 · '+d.modeName,d.color,`${d.name} · ${d.intercept}`);
  if(!restore&&!UI.active)sc.snapshot?.('live');return true;
 }
 function guaranteeNative(sc,n){const x=sc.__chronicle290,d=BY[x?.id];if(!d||d.kind!=='native'||!same(sc,d.id)||rec(d.id).phase!==0||x.reconSpawns>=3||!['combat','elite'].includes(n?.type)||n.layer>4)return;
  const type=ENEMY[`${ECO.BY[d.id].base}_worker`]?`${ECO.BY[d.id].base}_worker`:'worker';let made=0;
  for(let i=0;i<3;i++){const p=sc.world.randomEdge(.6),e=sc.spawnEnemy(type,p.x,p.y);if(e){e.spawnT=Math.max(e.spawnT||0,.8);made++}}
  if(made)x.reconSpawns+=made;
 }
 const enter0=RunScene.prototype.enter;
 RunScene.prototype.enter=function(){this.__chronicle290=sceneState(this,this.o?.resume?.chronicle290||{id:state().track});const result=enter0.apply(this,arguments);
  if(this.__chronicle290&&!same(this,this.__chronicle290.id))this.__chronicle290=null;
  if(this.__chronicle290&&state().equip!=='none'&&!this.o?.resume)stats.techRuns++;
  return result;
 };
 const node0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opt){const res=node0.apply(this,arguments);
  if(live(this)){const x=this.__chronicle290;x.spawned=false;x.spawnNode=-1;x.intercepted=false;x.aliveType='';
   if(!opt?.resume){guaranteeNative(this,n);spawnField(this,n);}
  }return res;
 };
 function commitPhase(id,phase,sc){const r=rec(id);if(!r||phase<=r.phase)return false;
  // Stage is retained before a scene snapshot; save failure does not award a false completion.
  const before={...r};r.phase=phase;if(!Save.save()){Object.assign(r,before);stats.rollbacks++;return false}
  if(phase===1){stats.recon++;announce('군체 1막 완료 · 정찰',BY[id].color,`증거 ${r.kills}건 확보 · 다음 전투방에서 특별 지휘개체가 출현`)}
  if(phase===2){stats.intercepts++;announce('군체 2막 완료 · 전술 봉쇄',BY[id].color,'특별 지휘개체 격파 · 원정 최종 승리 필요')}
  if(sc&&!UI.active&&sc.node&&Save.data.run)sc.snapshot?.('live');return true;
 }
 const kill0=RunScene.prototype.onKill;
 RunScene.prototype.onKill=function(e){const q=live(this)?this.__chronicle290:null,mission=q&&BY[q.id],type=e?.D;
  // The base-native ENEMY variants carry an older exFamily alias that E04 may
  // prioritize over native:family. Validate the actual live enemy lineage too.
  const own=q&&(ECO.infer(e,this)===q.id||(BY[q.id]?.kind==='native'&&
   e?.D?.family===ECO.BY[q.id]?.base&&!e?.D?.forgeColony)),
   marked=q&&e?.__azMission290===q.id&&e.__azMissionQuest290===true;
  const result=kill0.apply(this,arguments);
  if(!q||this.training||this.done||!e?.dead||!type)return result;
  const r=rec(q.id);
  if(marked&&r.phase===1){r.intercepts=Math.min(10000,r.intercepts+1);q.intercepted=true;commitPhase(q.id,2,this);}
  else if(own&&r.phase===0){r.kills=Math.min(100000,r.kills+1);if(r.kills>=3)commitPhase(q.id,1,this);}
  return result;
 };
 // Finish only after the original real run settlement has determined victory.
 const finish0=RunScene.prototype.finish;
 RunScene.prototype.finish=function(win,quit){const active=live(this)?this.__chronicle290.id:null;
  const shouldClaim=!!(active&&!this.done&&!this.training&&win&&!quit&&rec(active).phase===2);
  const result=finish0.apply(this,arguments);
  if(!shouldClaim||!this.done)return result;
  const d=BY[active],r=rec(active),old=JSON.stringify(state());
  // For targets, a true run win necessarily includes the live queen. For rares,
  // the special forge champion must have been intercepted in this tracked run.
  if(d.kind==='target'&&this.target!==active)return result;
  if(d.kind==='rare'&&this.__eco287?.hunt!==ECO.BY[active].forge)return result;
  r.wins=Math.min(10000,r.wins+1);r.phase=3;r.claimed=true;
  const S=Save.data,oldRes=S.resin,oldSh=S.shards;
  S.resin+=25+Math.floor(d.index/6)*5;S.shards+=1+(d.index%3===0?1:0);
  if(!Save.save()){S.chronicles290=clean(JSON.parse(old));S.resin=oldRes;S.shards=oldSh;stats.rollbacks++;announce('군체 전승 보상 저장 실패','#e89b91','보상과 기록을 되돌렸습니다');return result;}
  stats.completed++;stats.claimed++;announce('군체 전승 완성 · '+d.unlock,d.color,`영구 해금 · 보상 수액 ${S.resin-oldRes} · 갑각 ${S.shards-oldSh}`);
  return result;
 };
 // Full checkpoint continuity, also resistant to older v28 saves.
 const snap0=RunScene.prototype.snapshot;
 RunScene.prototype.snapshot=function(stage){const ok=snap0.apply(this,arguments);
  if(ok&&Save.data.run&&this.__chronicle290){Save.data.run.chronicle290=sceneState(this,this.__chronicle290);if(!Save.save())stats.rollbacks++;}
  return ok;
 };
 const cap0=RunState.capture;
 RunState.capture=function(sc){const v=cap0.apply(this,arguments);if(v&&sc.__chronicle290){v.globals=v.globals||{};v.globals.chronicle290=sceneState(sc,sc.__chronicle290);}return v;};
 const restore0=RunState.restore;
 RunState.restore=function(sc,v){const ok=restore0.apply(this,arguments);if(!ok||!sc.__chronicle290)return ok;
  const saved=v?.globals?.chronicle290;
  if(saved&&saved.id===sc.__chronicle290.id){sc.__chronicle290=sceneState(sc,saved);stats.restored++;}
  const x=sc.__chronicle290,r=rec(x.id);
  if(x.spawned&&!x.intercepted&&r.phase===1){const match=sc.world.enemies.find(e=>e.__azMission290===x.id&&e.__azMissionQuest290);
   if(!match){x.spawned=false;x.spawnNode=-1;spawnField(sc,sc.node,true);stats.recovered++;}}
  return ok;
 };
 const hud0=RunScene.prototype.hud;
 RunScene.prototype.hud=function(c){const out=hud0.apply(this,arguments),q=this.__chronicle290;
  if(q&&live(this)&&!this.done){const d=BY[q.id],r=rec(q.id);const detail=r.phase===0?`조사 ${Math.min(3,r.kills)}/3`:r.phase===1?'특수 지휘개체 격파':r.phase===2?'최종 원정 승리':'전승 완수';
   try{T(c,'군체 전승 · '+d.name+' · '+detail,1018,194,{s:11,c:d.color,b:false})}catch(_){}}
  return out;
 };
 // The existing F09 six-row royal board stays the hub's original entry.
 // Its final option links to this E05 portal; legacy F09/E04 selection indices
 // and all direct board APIs remain backward-compatible.
 function openBoard(){const selected=BY[state().track],equipped=BY[state().equip],rows=()=>[
  {n:'군체 전승 임무 · 44',d:'정찰 → 특별 지휘개체 → 진군 승리 · 군체별 고유 전술 사건',right:'작전',rc:'#ecb887'},
  {n:'해금된 전승 각인 · 선택',d:`44종 중 완수 ${manifest.filter(d=>rec(d.id).claimed).length} · 장착 ${equipped?.unlock||'없음'}`,right:'각인',rc:'#91dabf'},
  {n:'기존 왕실 현상수배 · F09',d:'23모후·15수호자 실전 추적 및 왕실 총람',right:'왕실',rc:'#d1b5ed'},
  {n:'기존 군체 생태 44 · E04',d:'원정 표적·희귀 추적·생태 도감·전선',right:'생태',rc:'#b0d7cd'},
  {n:'군체 전승 추적 해제',d:selected?.name||'추적 없음',right:'해제',rc:'#a7a4a1'},
  {n:'허브로',d:'원정 준비 및 전력 편성',right:'닫기'}];
  UI.open({type:'list',title:'원정 게시판 · 제0군체 전승',line:`전승 완료 ${manifest.filter(d=>rec(d.id).claimed).length}/44 · 진행 중 ${selected?.name||'없음'}`,
   npc:'npc_merchant',rows,count:()=>rows().length,onPick:i=>i===0?openQuests():i===1?openArtifacts():i===2?ROY.openBoard():i===3?ECO.openBoard():i===4?(setMission('none')?openBoard():Sfx.play('deny')):UI.close(),esc:()=>UI.close()});
 }
 function openQuests(){const categories=[['target','왕실 군체 · 23'],['rare','희귀 군체 · 15'],['native','기초 군체 · 6']];
  const rows=()=>[...categories.map(([kind,name])=>({n:name,d:`완수 ${manifest.filter(d=>d.kind===kind&&rec(d.id).claimed).length}/${manifest.filter(d=>d.kind===kind).length}`,right:'작전',rc:'#e2c899'})),{n:'게시판으로',d:'돌아가기',right:'뒤로'}];
  UI.open({type:'list',title:'군체 전승 작전 · 44',line:'실제 적을 처치해야 다음 장이 열립니다. 원정 승리 후 영구 각인이 해금됩니다.',npc:'npc_archive',rows,count:()=>rows().length,
   onPick:i=>i<3?openCategory(categories[i][0]):openBoard(),esc:openBoard});
 }
 function openCategory(kind){const group=manifest.filter(d=>d.kind===kind);
  const rows=()=>[...group.map(d=>{const r=rec(d.id),active=state().track===d.id;
    return{n:(active?'◆ ':'')+d.name,d:d.title+' · '+chapterNames[r.phase],right:r.claimed?'완수':'추적',rc:r.claimed?'#a0e6af':active?'#f0d18e':d.color}}),{n:'전승 목록으로',right:'뒤로'}];
  UI.open({type:'list',title:kind==='target'?'왕실 군체 전승':kind==='rare'?'희귀 군체 전승':'기초 군체 전승',
   line:`완수 ${group.filter(d=>rec(d.id).claimed).length}/${group.length}`,npc:'npc_archive',rows,count:()=>rows().length,
   onPick:i=>i===group.length?openQuests():openQuestDetails(group[i],()=>openCategory(kind)),esc:openQuests});
 }
 function openQuestDetails(d,back){const r=rec(d.id),obj=[d.recon,d.intercept,d.finale];
  const lines=[`작전: ${d.title}`,`정체: ${d.briefing}`,`위협 전술: ${d.method||d.modeName}`,
   `Ⅰ. ${obj[0]} · ${r.kills}/3 ${r.phase>=1?'✓':''}`,`Ⅱ. ${obj[1]} · 지휘개체 ${r.intercepts}기 ${r.phase>=2?'✓':''}`,
   `Ⅲ. ${obj[2]} · 원정승리 ${r.wins}회 ${r.claimed?'✓':''}`,
   `영구 해금: ${d.unlock} · 실제 출정 능력 강화`,
   r.claimed?'완수. 이후 전승 각인 메뉴에서 장착 가능.':'추적 지정 시 해당 전선·군체에 자동 배정됩니다.',
   '기존 군체 도감·계급 생산·왕실 현상수배 기록은 보존됩니다.'];
  UI.open({type:'info',title:d.name+' · '+chapterNames[r.phase],lines,btn:r.claimed?'각인 목록으로':'추적 지정',count:()=>1,
   onPick:()=>{if(r.claimed)return openArtifacts();if(setMission(d.id)){Sfx.play('click');back()}else{Sfx.play('deny');openQuestDetails(d,back)}},esc:back});
 }
 function openArtifacts(){const unlocked=manifest.filter(d=>rec(d.id).claimed),s=state();
  const rows=()=>[...unlocked.map(d=>({n:(s.equip===d.id?'◆ ':'')+d.unlock,d:`전승 각인 · ${d.trait} ${d.potency}/7`,right:s.equip===d.id?'장착 중':'장착',rc:d.color})),
   {n:'각인 장착 해제',d:'전승 효과 없이 출정',right:'해제',rc:'#af9d99'},{n:'원정 게시판으로',right:'뒤로'}];
  UI.open({type:'list',title:'완수한 군체 전승 각인',line:`획득 ${unlocked.length}/44 · 출정당 한 개 장착 · 영구 보존`,npc:'npc_archive',rows,count:()=>rows().length,
   onPick:i=>i===unlocked.length+1?openBoard():equip(i===unlocked.length?'none':unlocked[i]?.id)?(Sfx.play('click'),openArtifacts()):Sfx.play('deny'),esc:openBoard});
 }
 const API={version:VERSION,manifest,BY,MODES,state,clean,rec,stats,setMission,equip,same,unit,spawnField,sceneState,openBoard,openQuests,openArtifacts,
  inspect:()=>({total:manifest.length,targets:manifest.filter(x=>x.kind==='target').length,rare:manifest.filter(x=>x.kind==='rare').length,native:manifest.filter(x=>x.kind==='native').length,
   uniqueUnlocks:new Set(manifest.map(d=>d.unlock)).size,claimed:manifest.filter(d=>rec(d.id).claimed).length,track:state().track,equip:state().equip})};
 window.__AZ_CHRONICLE290=API;
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
})();
