'use strict';
/* ANT//ZERO v28.7 E04: 44-colony expedition ecology, hunt and discovery progression.
 * 23 established sovereign targets + 15 independently spawnable rare guilds
 * (9 original + 6 new named forms) + 6 native/motherland strains.
 * Localized integration only: existing target, queen, battle, save keys remain intact.
 */
(function(){
 if(window.__AZ_ECOLOGY287)return;
 const V='28.7-ecology-campaign', T=window.__AZ_TARGET200,F=window.__AZ_COLONY_FORGE160;
 if(!T||!F||T.keys.length!==23||F.manifests.length!==9)throw Error('E04 baseline registry mismatch');
 const CANDIDATES=[
  {id:'doorhead',name:'문지기머리개미 부대',genus:'Colobopsis',base:'army',pattern:'shield',regions:['origin','fungal','ancient'],color:'#b8aa88',dark:'#413c30',pale:'#ffebbc',shape:{head:1.95,abd:.88,mand:.73},features:['armor','plate','bighead'],rarity:.28,note:'머리 갑각으로 좁은 통로를 틀어막는 방패진 · 전투 연출은 각색'},
  {id:'blackcrazy',name:'검은미친개미 기동대',genus:'Paratrechina',base:'weave',pattern:'blink',regions:['origin','flood','war'],color:'#a39cbe',dark:'#252331',pale:'#d6d0ef',shape:{head:.87,abd:.75,mand:.9},features:['long','silk'],rarity:.32,note:'불규칙한 장거리 이동과 측후방 급습 · 점멸은 게임적 각색'},
  {id:'yellowcrazy',name:'노랑미친개미 산액군',genus:'Anoplolepis',base:'fire',pattern:'swarm',regions:['fungal','flood','war'],color:'#f0d37c',dark:'#54451a',pale:'#fff2af',shape:{head:.82,abd:.85,mand:.93},features:['long','venom'],rarity:.31,note:'개미산과 다수개체 전술 · 원형 독탄은 판타지'},
  {id:'harvester',name:'수확개미 곡물수비대',genus:'Pogonomyrmex',base:'jaw',pattern:'trap',regions:['origin','war','ancient'],color:'#dc9866',dark:'#4a281a',pale:'#ffe1ad',shape:{head:1.27,abd:1.05,mand:1.44},features:['spikes','armor'],rarity:.3,note:'씨앗 비축을 지키는 경계 대열 · 함정 지뢰는 게임적 각색'},
  {id:'carpenter',name:'목수개미 수목수비대',genus:'Camponotus',base:'leaf',pattern:'thorn',regions:['origin','fungal','ancient'],color:'#b88c67',dark:'#33251d',pale:'#eed8ad',shape:{head:1.18,abd:1.29,mand:1.2},features:['armor','crest'],rarity:.3,note:'수목 둥지를 수비하는 대형 군체 · 가시 탄막은 가상'},
  {id:'dinosaur',name:'공룡개미 유물추적대',genus:'Nothomyrmecia',base:'jaw',pattern:'blink',regions:['origin','ancient'],color:'#9dbd9a',dark:'#273e33',pale:'#dfedd1',shape:{head:1.31,abd:.91,mand:1.58},features:['long','bigjaw'],rarity:.17,note:'희귀 고대형 개미를 모티브로 한 추적부대 · 순간이동은 가상'}
 ];
 for(const d of CANDIDATES){const result=F.register(d);if(!result.ok)throw Error('E04 forge register '+d.id+': '+result.error)}
 const ROOT=['leaf','jaw','weave','fire','army','littlefire'];
 const rootName=id=>ANT_COLONIES[id]?.name||'제0군체';
 const mkTarget=id=>{const q=T.COLONIES[id];return{id,kind:'target',name:q.name,sub:q.sub||'',color:q.color,region:'전용 표적 원정',desc:q.desc||'',counter:window.__AZ_ECOLOGY282?.ROSTER?.[id]?.counter||'지휘 병력을 먼저 제압',need:8,queen:true,unlock:'원정 표적 선택 → 7층 여왕 토벌',base:q.f}};
 const mkRare=d=>({id:'rare:'+d.id,kind:'rare',name:d.name,sub:d.genus+' · '+d.regions.map(k=>CAMPAIGNS[k]?.short||k).join(' / '),color:d.color,region:d.regions[0],regions:d.regions,desc:d.note,counter:'추적 원정에서 전투종 2기·왕실 선봉 처치',need:3,queen:false,unlock:'원정 게시판의 추적 임무 → 왕실 선봉 격파',base:d.base,forge:d.id});
 const mkNative=id=>({id:'native:'+id,kind:'native',name:rootName(id),sub:ANT_COLONIES[id]?.genus+' · '+(ANT_COLONIES[id]?.sub||'기초 전선'),color:ANT_COLONIES[id]?.color||'#b6c5a0',region:'기초 전선',desc:ANT_COLONIES[id]?.note||'',counter:'군체 개체 6기 탐색·연속 처치',need:6,queen:false,unlock:'기초 원정 중 발견 → 전투 연구 → 전선 클리어',base:id});
 const ALL=[...T.keys.map(mkTarget),...F.manifests.map(mkRare),...CANDIDATES.map(mkRare),...ROOT.map(mkNative)];
 const BY=Object.fromEntries(ALL.map(x=>[x.id,x]));
 if(ALL.length!==44||Object.keys(BY).length!==44)throw Error('E04 registry must have 44 distinct entries');
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(Number(v))?Number(v):a));
 const valid=id=>!!BY[id];
 const fresh=()=>({stage:0,kills:0,wins:0,champions:0,first:0});
 const stats={discovered:0,studied:0,secured:0,tracked:0,spawns:0,championKills:0,records:0,restores:0,entries:0,bookOpens:0,questRewards:0};
 function normalize(d){const out={version:1,track:'none',entries:{}};
  if(!d||typeof d!=='object')return out;
  out.track=(typeof d.track==='string'&&valid('rare:'+d.track))?d.track:'none';
  if(d.entries&&typeof d.entries==='object')for(const [id,r] of Object.entries(d.entries))if(valid(id)&&r&&typeof r==='object')out.entries[id]={stage:clamp(Math.floor(r.stage),0,3),kills:clamp(Math.floor(r.kills),0,999999),wins:clamp(Math.floor(r.wins),0,99999),champions:clamp(Math.floor(r.champions),0,99999),first:clamp(Math.floor(r.first),0,1)};
  return out;
 }
 function state(){const S=Save.data;if(!S)return normalize(null);if(!S.eco287||S.eco287.version!==1)S.eco287=normalize(S.eco287);return S.eco287;}
 function rec(id){const d=state();if(!valid(id))return null;return d.entries[id]||(d.entries[id]=fresh())}
 const stageName=n=>['미발견','발견','전술 연구','군체 제압'][n]||'미발견';
 function promote(id,level,sc,announce=true){const q=rec(id),d=BY[id];if(!q||q.stage>=level)return false;
  const old=q.stage;q.stage=level;
  for(let n=old+1;n<=level;n++){
   if(n===1)stats.discovered++;else if(n===2)stats.studied++;else if(n===3)stats.secured++;
   if(n===2&&sc&&!sc.training&&!sc.done){sc.resinRun=(sc.resinRun||0)+20;stats.questRewards++}
   if(n===3&&sc&&!sc.training&&!sc.done){sc.resinRun=(sc.resinRun||0)+45;sc.shardsRun=(sc.shardsRun||0)+2;stats.questRewards++}
  }
  if(announce&&sc){try{HUD.say('생태 임무 · '+stageName(level),d.color,d.name+(level===3?' · 수액 +45 · 갑각 +2':level===2?' · 전술 해독 · 수액 +20':''));Sfx.play('pick')}catch(_){}}
  return true;
 }
 function readQuest(id){const d=BY[id],r=rec(id);if(!d)return null;
  return{...d,stage:r.stage,kills:r.kills,champions:r.champions,wins:r.wins,need:d.need,progress:Math.min(d.need,r.kills),done:r.stage===3};}
 const freshRun=(hunt='none')=>({version:1,hunt:valid('rare:'+hunt)?hunt:'none',spawned:false,huntKilled:false,kills:{},claimed:false});
 function cleanRun(q){const x=freshRun(q?.hunt||'none');if(q&&typeof q==='object'){
  x.spawned=!!q.spawned;x.huntKilled=!!q.huntKilled;x.claimed=!!q.claimed;
  if(q.kills&&typeof q.kills==='object')for(const [id,v] of Object.entries(q.kills))if(valid(id))x.kills[id]=clamp(Math.floor(v),0,50000);
 }return x;}
 function current(sc){return sc?.__eco287||null;}
 function infer(e,sc){if(!e?.D)return null;
  const D=e.D;if(D.forgeColony&&valid('rare:'+D.forgeColony))return 'rare:'+D.forgeColony;
  if(D.targetColony&&valid(D.targetColony))return D.targetColony;
  if(D.exFamily&&valid(D.exFamily))return D.exFamily;
  if(sc?.target&&valid(sc.target)&&T.COLONIES[sc.target]?.f===D.family)return sc.target;
  if(D.family&&valid('native:'+D.family))return 'native:'+D.family;
  return null;}
 function onEnemyKilled(sc,e){if(!sc||sc.training||sc.done||!e?.D)return false;
  const id=infer(e,sc);if(!id)return false;
  const x=current(sc)||freshRun(),r=rec(id),d=BY[id];sc.__eco287=x;
  r.kills=clamp(r.kills+1,0,999999);x.kills[id]=clamp((x.kills[id]||0)+1,0,50000);stats.records++;
  promote(id,1,sc);
  const studied=r.kills>=d.need&&promote(id,2,sc); 
  let newlyClaimed=false;
  if(d.kind==='rare'&&e.D.forgeRole==='champion'){
   r.champions=clamp(r.champions+1,0,99999);stats.championKills++;
   if(x.hunt===d.forge&&!x.huntKilled){x.huntKilled=true;promote(id,3,sc);x.claimed=true;newlyClaimed=true;try{HUD.say('희귀 군체 추적 성공',d.color,d.name+' · 전술 개방 · 이후 추적도 가능');Sfx.play('win')}catch(_){}}
  }
  if((studied||newlyClaimed)&&!UI.active&&sc.node&&Save.data.run)sc.snapshot('live');
  return true;}
 function finishCampaign(sc){if(sc?.training||!sc?.done||!sc.__eco287||sc.__eco287.claimed&&sc.target==='none'&&!sc.__eco287.huntKilled)return 0;
  let won=0;
  if(valid(sc.target)){
   const r=rec(sc.target);r.wins=clamp(r.wins+1,0,99999);if(promote(sc.target,3,null,false))won++;
  }
  for(const id of ROOT){const key='native:'+id,within=sc.__eco287.kills[key]||0;
   if(within>=BY[key].need){const r=rec(key);r.wins=clamp(r.wins+1,0,99999);if(promote(key,3,null,false))won++;}}
  return won;}
 function baseBook(back){stats.bookOpens++;const groups=[['target','왕실 표적군체 · 23'],['rare','희귀 원정군 · 15'],['native','기초 원정군 · 6']];
  function home(){const rows=()=>[...groups.map(([id,label])=>({n:label,d:'발견 → 전술 연구 → 완전 제압 · 영구 진행 보존',right:`${ALL.filter(d=>d.kind===id&&rec(d.id).stage===3).length}/${ALL.filter(d=>d.kind===id).length}`,rc:COL.gold})),{n:'전체 원정 게시판으로',d:'전선·계약·표적 선택',right:'뒤로',rc:COL.cyan}];
   UI.open({type:'list',title:'군체 생태 총람 · 44',line:`발견 ${ALL.filter(d=>rec(d.id).stage>=1).length}/44 · 전술 연구 ${ALL.filter(d=>rec(d.id).stage>=2).length}/44 · 제압 ${ALL.filter(d=>rec(d.id).stage>=3).length}/44`,npc:'npc_archive',rows,count:()=>rows().length,onPick:i=>i===3?back():list(groups[i][0]),esc:back})}
  function list(kind){const arr=ALL.filter(d=>d.kind===kind);
   const rows=()=>[...arr.map(d=>{const q=rec(d.id);return{n:(q.stage>=1?'◆ ':'◇ ')+d.name,d:q.stage>=1?d.sub:'아직 충분히 관찰하지 못했습니다',right:stageName(q.stage),rc:q.stage===3?COL.green:q.stage===2?COL.cyan:q.stage===1?COL.gold:COL.dim}}),{n:'군체 총람으로 돌아가기',d:'분류 선택',right:'뒤로',rc:COL.dim}];
   UI.open({type:'list',title:({target:'왕실 표적군체',rare:'희귀 원정군',native:'기초 원정군'})[kind],line:`수집 현황 ${arr.filter(d=>rec(d.id).stage===3).length}/${arr.length}`,npc:'npc_archive',rows,count:()=>rows().length,onPick:i=>i===arr.length?home():details(arr[i],()=>list(kind)),esc:home})}
  function details(d,prev){const q=readQuest(d.id);if(!q)return prev();const lines=[`분류: ${d.kind==='target'?'여왕 원정':d.kind==='rare'?'희귀 파견대':'기초 군체'}`,`생태: ${d.sub}`,`특성: ${d.desc}`,`전술: ${d.counter}`,`진척: ${stageName(q.stage)} · 처치 ${q.kills} · 수호자 ${q.champions} · 승리 ${q.wins}`,`연구 목표: 실제 전투 처치 ${q.progress}/${q.need}`,`해금 목표: ${d.unlock}`,'전술 연구 보상: 수액 +20 (첫 달성)', '군체 제압 보상: 수액 +45 · 갑각 +2 (첫 달성)','이미 받은 보상은 반복 지급되지 않습니다.'];
   UI.open({type:'info',title:d.name,lines,btn:'목록으로',count:()=>1,onPick:prev,esc:prev})}
  home();}
 function openHunts(back){const rarities=ALL.filter(x=>x.kind==='rare');
  const rows=()=>[...rarities.map(d=>{const r=rec(d.id),active=state().track===d.forge,area=d.regions.find(k=>campaignUnlocked(Save.data,k));return{n:(active?'◆ ':'')+d.name,d:d.sub+' · '+stageName(r.stage),right:area?'추적 지정':'전선 미개방',rc:area?d.color:COL.dim,off:!area,area}}),{n:'희귀 추적 해제',d:'기본 전선·표적 원정에 집중',right:'해제',rc:COL.dim},{n:'원정 게시판으로',d:'전선·표적·계약',right:'뒤로',rc:COL.cyan}];
  UI.open({type:'list',title:'희귀 군체 추적 · 15',line:'전선을 선택하고 3층 이후 실제 왕실 선봉을 토벌하십시오. 별도 모형 전투가 아닙니다.',npc:'npc_merchant',rows,count:()=>rows().length,
   onPick:i=>{if(i===rarities.length+1)return back();if(i===rarities.length){state().track='none';Save.save();return back()}
    const r=rows()[i],d=rarities[i];if(!d||r.off)return Sfx.play('deny');const S=Save.data,old={track:state().track,campaign:S.nextCampaign,target:S.nextTarget};state().track=d.forge;S.nextCampaign=d.regions.includes(S.nextCampaign)&&campaignUnlocked(S,S.nextCampaign)?S.nextCampaign:r.area;S.nextTarget='none';
    if(!Save.save()){state().track=old.track;S.nextCampaign=old.campaign;S.nextTarget=old.target;return Sfx.play('deny')}
    stats.tracked++;Sfx.play('click');back();},esc:back});}
 const SaveDef=Save.def;Save.def=function(){const d=SaveDef.apply(this,arguments);d.eco287=normalize(null);return d};
 const SaveLoad=Save.load;Save.load=function(){const out=SaveLoad.apply(this,arguments);this.data.eco287=normalize(this.data.eco287);return out};
 const oldBoard=openExpeditionBoard;
 const openEcologyCommandMenu=function(){const S=Save.data;const rows=()=>[
  {n:'기존 전선·계약·표적 원정',d:`현재 표적 ${T.nameOf(S.nextTarget)} · ${CAMPAIGNS[S.nextCampaign]?.short}`,right:'전선 선택',rc:COL.gold},
  {n:'군체 생태 총람 · 44',d:`발견 ${ALL.filter(d=>rec(d.id).stage>=1).length}/44 · 전술 연구 ${ALL.filter(d=>rec(d.id).stage>=2).length}/44`,right:'도감',rc:COL.cyan},
  {n:'희귀 군체 추적 · 15',d:state().track==='none'?'현재 추적 없음':F.catalog.get(state().track)?.name||state().track,right:'표적 지정',rc:'#dfb785'},
  {n:'기존 원정 게시판 바로가기',d:'기존 보드·연구·저장 호환 유지',right:'계속',rc:COL.dim}];
  const menu=()=>UI.open({type:'list',title:'원정 게시판 · 군체 생태 전선',line:'44종 발견·전술·정복 기록은 원정과 연동됩니다.',npc:'npc_merchant',rows,count:()=>rows().length,onPick:i=>i===1?baseBook(menu):i===2?openHunts(menu):oldBoard(),esc:()=>UI.close()});menu();};
 const oldHubInteract=HubScene.prototype.interact;
 HubScene.prototype.interact=function(id){if(id==='board'){try{Sfx.play('click')}catch(_){}return openEcologyCommandMenu()}return oldHubInteract.apply(this,arguments)};
 const enter0=RunScene.prototype.enter;
 RunScene.prototype.enter=function(){this.__eco287=cleanRun(this.o?.resume?.eco287||{hunt:state().track});const result=enter0.apply(this,arguments);
  if(!this.training&&!this.done&&!this.o?.resume&&this.target&&valid(this.target)){if(promote(this.target,1,this))Save.save();}
  if(!this.training&&this.player){const studied=this.target&&valid(this.target)&&rec(this.target).stage>=2||(this.__eco287.hunt!=='none'&&rec('rare:'+this.__eco287.hunt)?.stage>=2&&this.target==='none');
   if(studied&&!this.o?.resume&&!this.__eco287.__knowledgeBuff){this.player.ward=(this.player.ward||0)+1;this.__eco287.__knowledgeBuff=true;try{HUD.say('생태 연구 · 출정 지원','#91e7c8','연구 완료 군체 대응 · 보호막 +1')}catch(_){}}}
  stats.entries++;return result;};
 const node0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opt){const ret=node0.apply(this,arguments),x=current(this),hunt=x?.hunt,d=BY['rare:'+hunt];
  if(!this.training&&this.target==='none'&&!opt?.resume&&x&&!x.spawned&&!x.huntKilled&&d?.kind==='rare'&&d.regions.includes(this.campaign)&&
   n?.layer>=2&&n.layer<=5&&['combat','elite'].includes(n.type)&&this.world&&this.world.enemies.length<(this.cap||55)-4){
   x.spawned=true;const where=this.world.randomEdge(.66),champ=this.spawnEnemy('forge_'+hunt+'_champion',where.x,where.y);
   if(champ){champ.spawnT=Math.max(champ.spawnT||0,1.4);for(let i=0;i<2;i++){const wing=this.spawnEnemy('forge_'+hunt+'_specialist',where.x+(i?27:-27),where.y+15);if(wing)wing.spawnT=Math.max(wing.spawnT||0,1.0)}stats.spawns++;try{HUD.say('추적군 왕실 선봉 출현',d.color,d.name+' · 격파하면 희귀 군체 해독')}catch(_){}}
   else x.spawned=false;
  }
  if(x?.spawned&&this.target==='none'&&this.world?.enemies.some(e=>e.D?.forgeColony===hunt&&e.D?.forgeRole==='champion')&&!UI.active&&!opt?.resume&&Save.data.run?.stage!=='live')this.snapshot('live');
  return ret;};
 const kill0=RunScene.prototype.onKill;
 RunScene.prototype.onKill=function(e){const out=kill0.apply(this,arguments);onEnemyKilled(this,e);return out};
 const snap0=RunScene.prototype.snapshot;
 RunScene.prototype.snapshot=function(stage){const ok=snap0.apply(this,arguments);if(ok&&Save.data.run&&current(this)){Save.data.run.eco287=cleanRun(this.__eco287);Save.save()}return ok};
 const cap0=RunState.capture;
 RunState.capture=function(sc){const q=cap0.apply(this,arguments);if(q&&current(sc)){q.globals=q.globals||{};q.globals.eco287=cleanRun(sc.__eco287)}return q};
 const rest0=RunState.restore;
 RunState.restore=function(sc,q){const ret=rest0.apply(this,arguments);if(ret&&q?.globals?.eco287){sc.__eco287=cleanRun(q.globals.eco287);stats.restores++}return ret};
 const finish0=RunScene.prototype.finish;
 RunScene.prototype.finish=function(win,quit){const before=!!this.done,hadTargets=this.target&&valid(this.target);const out=finish0.apply(this,arguments);
  if(!before&&this.done&&!this.training&&win&&!quit){const saved=JSON.stringify(state()),oldRes=Save.data.resin,oldSh=Save.data.shards;
   const count=finishCampaign(this);if(count){Save.data.resin+=count*45;Save.data.shards+=count*2;if(!Save.save()){Save.data.eco287=normalize(JSON.parse(saved));Save.data.resin=oldRes;Save.data.shards=oldSh;try{HUD.say('생태 보상 저장 실패','#f5a2ab','저장 공간 점검 후 다시 시도하세요')}catch(_){}}else if(UI.modal?.type==='result'&&Array.isArray(UI.modal.rows))UI.modal.rows.splice(3,0,['생태 제압',`${count}개 군체 · 수액 +${count*45} · 갑각 +${count*2}`,COL.green]);}}
  return out;};
 const api={version:V,ALL,BY,CANDIDATES,ROOT,stats,normalize,state,rec,readQuest,stageName,promote,infer,onEnemyKilled,cleanRun,openBook:baseBook,openHunts,openBoard:openEcologyCommandMenu,finishCampaign,verify:()=>({colonies:ALL.length,targets:ALL.filter(x=>x.kind==='target').length,rares:ALL.filter(x=>x.kind==='rare').length,natives:ALL.filter(x=>x.kind==='native').length,newEnemies:CANDIDATES.flatMap(d=>['scout','specialist','champion'].map(r=>'forge_'+d.id+'_'+r)).filter(id=>!!ENEMY[id]).length})};
 window.__AZ_ECOLOGY287=api;
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=V;return out};
})();
