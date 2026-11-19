'use strict';
/* ANT//ZERO v30.6 — Expedition Command Board.
 * One authoritative hub entry replaces the accumulated row-index patches.
 * Front, target colony, contract, discovered ecology, royal tracking and launch
 * readiness are visible together without changing combat, rewards or save data.
 */
(()=>{
 if(window.__AZ_EXPEDITION_BOARD306)return;
 const TARGET=window.__AZ_TARGET200,OPS=window.__AZ_OPERATIONS215;
 const ROSTER=window.__AZ_ROSTER288,F10=window.__AZ_F10_300,CODEX=window.__AZ_ROYAL_CODEX302;
 if(!TARGET||!OPS||!ROSTER||!F10||!CODEX||!Array.isArray(TARGET.keys)||TARGET.keys.length!==23)
  throw Error('v30.6 command board requires 23 colonies and the royal registries');
 const VERSION='30.6-expedition-command-board';
 const FILTERS=['all','new','open','won'];
 const FILTER_LABEL={all:'전체',new:'미정찰',open:'미정복',won:'정복 완료'};
 const GROUPS=[
  {key:'spear',name:'장창·포위',desc:'전열과 측면 우회',color:'#d9bd7b'},
  {key:'control',name:'지형·속박',desc:'안전 지대와 이동 경로',color:'#8ed6dc'},
  {key:'attrition',name:'균사·지속전',desc:'독·감염·장기 소환',color:'#a9cd83'},
  {key:'siege',name:'성채·봉쇄',desc:'장갑 전열과 포격 돌파',color:'#d2b4a1'},
  {key:'ambush',name:'심층·매복',desc:'잠복과 급습 예고',color:'#afa5d7'},
  {key:'rush',name:'기동·돌격',desc:'돌진·자폭·낙뢰의 틈',color:'#eea17c'}
 ];
 const stats={opens:0,frontMenus:0,targetMenus:0,dossiers:0,contracts:0,royalMenus:0,launches:0,saves:0,saveFailures:0};
 let filter='all';
 const S=()=>Save.data;
 const profile=id=>OPS.profiles?.[id]||null;
 const colony=id=>TARGET.COLONIES?.[id]||null;
 const targetId=()=>TARGET.keys.includes(S()?.nextTarget)?S().nextTarget:'none';
 const histories=id=>(S()?.campaignHistory||[]).filter(x=>x?.target===id);
 const wins=id=>histories(id).filter(x=>x.won).length;
 const attempts=id=>histories(id).length;
 const intel=id=>wins(id)>0?2:attempts(id)>0||targetId()===id?1:0;
 const groupOf=id=>profile(id)?.style||(id==='little_fire'?'rush':'control');
 const group=k=>GROUPS.find(g=>g.key===k)||GROUPS[1];
 function setValue(field,value,back){const save=S(),before=save[field];save[field]=value;
  if(!Save.save()){save[field]=before;stats.saveFailures++;try{Sfx.play('deny');HUD.say('작전 선택 저장 실패','#f09ba5',Save.lastError||'기존 선택을 유지합니다')}catch(_){ }return false}
  stats.saves++;try{Sfx.play('click')}catch(_){ }if(back)back();return true;
 }
 function readiness(){const save=S(),id=targetId(),front=campaignKey(save.nextCampaign),contract=save.nextContract||'none';
  return{front,id,contract,frontData:CAMPAIGNS[front],target:colony(id),profile:profile(id),contractData:CONTRACTS[contract]||CONTRACTS.none};
 }
 function royalStatus(){
  const a=ROSTER.state().track,b=F10.state().track;
  if(b!=='none'){const q=F10.byId.get(b);return{name:q?.name||b,target:q?.target||'none',kind:'독립 왕실',active:!!q&&q.target===targetId()&&S().nextCampaign==='origin'};}
  if(a!=='none'){const q=ROSTER.byId.get(a);return{name:q?.name||a,target:q?.target||'none',kind:q?.kind==='queen'?'모후 현상수배':'수호자 현상수배',active:!!q&&q.target===targetId()&&S().nextCampaign===q.region};}
  return{name:'지정 없음',target:'none',kind:'왕실 추적',active:true};
 }
 function threat(id){const p=profile(id),c=colony(id);return p?.threat||c?.desc||'혼합 군체 전술';}
 function counter(id){const p=profile(id);return p?.counter||'경고 범위를 읽고 지휘 개체를 우선 제거';}
 function chapter(id,n){return profile(id)?.chapters?.[n]||['외곽 정찰','중간 관문','군체 심장부'][n===0?0:n===3?1:2];}
 function targetName(id){return id==='none'?'기본 혼합 전선':colony(id)?.name||TARGET.nameOf?.(id)||id;}
 function progress(id){const a=attempts(id),w=wins(id);return w?`정복 ${w}회`:a?`정찰 ${a}회 · 미정복`:'미정찰';}
 function targetVisible(id){const a=attempts(id),w=wins(id);if(filter==='new')return a===0;if(filter==='open')return w===0;if(filter==='won')return w>0;return true;}
 function openFronts(){stats.frontMenus++;const save=S(),keys=CAMPAIGN_ORDER;
  const rows=()=>[...keys.map(k=>({n:(save.nextCampaign===k?'◆ ':'')+CAMPAIGNS[k].name,d:CAMPAIGNS[k].desc,
   right:campaignUnlocked(save,k)?`보상 ×${CAMPAIGNS[k].reward}`:'미해금',rc:CAMPAIGNS[k].color,off:!campaignUnlocked(save,k)})),
   {n:'지휘 게시판으로',d:'현재 전선 선택을 유지합니다',right:'돌아가기',rc:'#aebdc0'}];
  UI.open({type:'list',title:'작전 전선 선택',line:'침공 지역의 환경·압력·보상 배율을 결정합니다',npc:'npc_merchant',rows,count:()=>rows().length,
   onPick:i=>{if(i===keys.length)return openBoard();const k=keys[i];if(!campaignUnlocked(save,k))return Sfx.play('deny');setValue('nextCampaign',k,openBoard)},esc:openBoard});
 }
 function openContracts(){stats.contracts++;const save=S(),keys=Object.keys(CONTRACTS);
  const rows=()=>[...keys.map(k=>({n:(save.nextContract===k?'◆ ':'')+CONTRACTS[k].n,d:CONTRACTS[k].d,
   right:k==='none'?'기본 보상':k==='nightmare'?'수액 ×1.8':'수액 ×1.35',rc:CONTRACTS[k].c})),
   {n:'지휘 게시판으로',d:'현재 계약을 유지합니다',right:'돌아가기',rc:'#aebdc0'}];
  UI.open({type:'list',title:'위험 계약 선택',line:'위험 조건과 추가 보상을 출정 전에 확정합니다',npc:'npc_merchant',rows,count:()=>rows().length,
   onPick:i=>i===keys.length?openBoard():setValue('nextContract',keys[i],openBoard),esc:openBoard});
 }
 function openGroups(){stats.targetMenus++;const counts=k=>TARGET.keys.filter(id=>groupOf(id)===k&&targetVisible(id)).length;
  const rows=()=>[
   {n:`정찰 필터 · ${FILTER_LABEL[filter]}`,d:'선택하면 전체 → 미정찰 → 미정복 → 정복 완료 순서로 변경',right:'필터 변경',rc:'#e1c88f'},
   {n:(targetId()==='none'?'◆ ':'')+'기본 혼합 전선',d:'표적 군체를 고정하지 않고 기존 전선 조합으로 출정',right:'기본',rc:'#b9c3c5'},
   ...GROUPS.map(g=>({n:g.name,d:g.desc,right:`${counts(g.key)}군체`,rc:g.color,off:counts(g.key)===0})),
   {n:'지휘 게시판으로',d:'현재 표적 선택을 유지합니다',right:'돌아가기',rc:'#aebdc0'}];
  UI.open({type:'list',title:'23군체 생태 분류',line:'이름 나열이 아니라 전투 방식별로 침공 표적을 탐색합니다',npc:'npc_archive',rows,count:()=>rows().length,
   onPick:i=>{if(i===0){filter=FILTERS[(FILTERS.indexOf(filter)+1)%FILTERS.length];return openGroups()}
    if(i===1)return setValue('nextTarget','none',openBoard);if(i===GROUPS.length+2)return openBoard();const g=GROUPS[i-2];if(g)openTargets(g.key)},esc:openBoard});
 }
 function openTargets(style){const g=group(style),ids=TARGET.keys.filter(id=>groupOf(id)===style&&targetVisible(id));
  const rows=()=>[...ids.map(id=>({n:(targetId()===id?'◆ ':'')+targetName(id),d:`${threat(id)} · 대응: ${counter(id)}`,
   right:progress(id),rc:colony(id)?.color||g.color})),{n:'생태 분류로',d:`${FILTER_LABEL[filter]} 필터 유지`,right:'돌아가기',rc:'#aebdc0'}];
  UI.open({type:'list',title:`군체 정찰 · ${g.name}`,line:g.desc,npc:'npc_archive',rows,count:()=>rows().length,
   onPick:i=>i===ids.length?openGroups():openDossier(ids[i],()=>openTargets(style)),esc:openGroups});
 }
 function openDossier(id,back=openBoard){const c=colony(id),lv=intel(id),r=c?.ranks||{},g=group(groupOf(id));stats.dossiers++;
  const hidden=x=>lv>0?(x||'미확인'):'실루엣 미확인';
  const lines=[
   {t:`생태 분류 · ${g.name} / ${progress(id)}`,c:g.color,h:34},
   {t:`주요 위협 · ${threat(id)}`,c:'#f0c39e',h:34},
   {t:`권장 대응 · ${counter(id)}`,c:'#9de0d1',h:38},
   {t:`1층 외곽 · ${chapter(id,0)}`,c:'#d6d0bd'},
   {t:`4층 관문 · ${lv>0?chapter(id,3):'정찰 후 공개'}`,c:'#d6d0bd'},
   {t:`7층 심장부 · ${lv>1?chapter(id,6):'정복 정보 미확보'}`,c:'#d6d0bd',h:36},
   {t:`일개미 · ${hidden(r.worker)} / 병정 · ${hidden(r.soldier)}`,c:'#c5d2d2'},
   {t:`상위 개체 · ${lv>0?(r.elite||r.commander||'미확인'):'실루엣 미확인'}`,c:'#c5d2d2'},
   {t:`중간보스 · ${lv>0?(r.midboss||'미확인'):'정찰 후 공개'}`,c:'#d7b9e4'},
   {t:`모후 · ${lv>1?(r.queen||'미확인'):'정복 후 완전 기록'}`,c:'#e7c990'},
   {t:`기록 · 출정 ${attempts(id)}회 / 정복 ${wins(id)}회`,c:'#abb9bb'}
  ];
  UI.open({type:'info',title:`군체 정보 · ${c?.name||id}`,lines,btn:targetId()===id?'현재 추적 중 · 게시판으로':'이 군체를 침공 표적으로 지정',count:()=>1,
   onPick:()=>targetId()===id?openBoard():setValue('nextTarget',id,openBoard),esc:back});
 }
 function openRoyal(){stats.royalMenus++;const r=royalStatus();
  const rows=()=>[
   {n:'왕실 전술 도감 73',d:'3단계 전술·생태·대응법과 격파 기록',right:'도감',rc:'#d9c5eb'},
   {n:'실전 왕실 현상수배 38',d:'23 모후·15 중간보스의 실제 원정 추적',right:`${ROSTER.count()}/38`,rc:'#e5c290'},
   {n:'독립 왕실 원정 35',d:'왕실 변형 개체와 최초 격파 포상',right:`${F10.state().receipts.length}/35`,rc:'#c5a8e4'},
   {n:'현재 왕실 추적 해제',d:`${r.kind} · ${r.name}`,right:r.name==='지정 없음'?'없음':'해제',rc:'#d8a4a4',off:r.name==='지정 없음'},
   {n:'지휘 게시판으로',d:'현재 왕실 추적을 유지합니다',right:'돌아가기',rc:'#aebdc0'}];
  UI.open({type:'list',title:'왕실 기록 보관소',line:'23군체 침공 선택과 왕실 현상수배를 분리해 관리합니다',npc:'npc_archive',rows,count:()=>rows().length,
   onPick:i=>{if(i===0)return CODEX.openArchive();if(i===1)return ROSTER.openBoard();if(i===2)return F10.openBoard();
    if(i===3){const a=ROSTER.setTrack('none'),b=F10.setTrack('none');return a&&b?openRoyal():Sfx.play('deny')}return openBoard();},esc:openBoard});
 }
 function launch(){const save=S();stats.launches++;UI.close();openPrep(save.nextContract||'none',boardSeed(save),save.nextCampaign);}
 function button(g,ui,i,x,y,w,h,label,sub,color,off=false){const sel=ui.sel===i;ui.rects.push({x,y,w,h,off});
  box(g,x,y-(sel?3:0),w,h,{bd:off?'#423b47':sel?'#fff3d0':color,cut:8,f1:sel?'#30223c':'#1b1624'});
  T(g,label,x+w/2,y+28,{s:18,a:'center',c:off?COL.dim:COL.cream});if(sub)T(g,sub,x+w/2,y+h-15,{s:12,a:'center',c:off?COL.dim:color,b:false});
 }
 function panel(g,x,y,w,h,title,value,desc,color,selected){box(g,x,y,w,h,{bd:selected?'#fff1c8':color,cut:10,f1:selected?'#2b2037':'#17131e'});
  T(g,title,x+18,y+28,{s:13,c:color,b:false});T(g,value,x+18,y+61,{s:22,c:COL.cream});
  const ls=wrap(g,desc||'',w-36,14).slice(0,3);ls.forEach((l,j)=>T(g,l,x+18,y+91+j*20,{s:14,c:COL.dim,b:false}));
 }
 UI.draw_expboard=function(g,m){const d=readiness(),r=royalStatus(),id=d.id,c=d.target,ui=this;
  g.fillStyle='rgba(3,2,7,.82)';g.fillRect(0,0,1280,720);box(g,35,28,1210,654,{bd:'#6e5a42',cut:16,f1:'#100d15'});
  T(g,'원정 지휘 게시판',65,75,{s:32,c:COL.gold});T(g,'23군체 침공 정보 · 전선·생태·계약·왕실 추적을 한 화면에서 확정',65,103,{s:14,c:COL.dim,b:false});
  T(g,`갑각 ${S().shards||0} · 친위대 ${Math.min(S().loadout?.length||0,4)}기 · 원정 시드 ${boardSeed(S())}`,1210,77,{s:14,a:'right',c:'#a9dcca',b:false});
  const topY=126,pw=366,ph=150,gap=20;
  panel(g,55,topY,pw,ph,'1 · 작전 전선',d.frontData.name,d.frontData.desc,d.frontData.color,ui.sel===0);
  panel(g,55+pw+gap,topY,pw,ph,'2 · 상대 군체',targetName(id),id==='none'?'기존 전선 혼합 편성':`${progress(id)} · ${group(groupOf(id)).name}`,c?.color||'#b8c6c7',ui.sel===1);
  panel(g,55+(pw+gap)*2,topY,pw,ph,'3 · 위험 계약',d.contractData.n,d.contractData.d,d.contractData.c,ui.sel===2);
  ui.rects.push({x:55,y:topY,w:pw,h:ph});ui.rects.push({x:55+pw+gap,y:topY,w:pw,h:ph});ui.rects.push({x:55+(pw+gap)*2,y:topY,w:pw,h:ph});
  box(g,55,298,745,270,{bd:c?.color||'#7d8e8f',cut:12,f1:'#15121b'});T(g,'군체 정찰 정보',77,330,{s:18,c:c?.color||COL.cyan});
  T(g,id==='none'?'기본 혼합 군체':targetName(id),77,368,{s:27,c:COL.cream});
  T(g,`전투 유형 · ${id==='none'?'혼합':group(groupOf(id)).name}   /   ${id==='none'?'표적 기록 없음':progress(id)}`,77,396,{s:14,c:COL.dim,b:false});
  T(g,'주요 위협',77,433,{s:13,c:'#f1b791',b:false});T(g,id==='none'?'전선별 혼합 계급과 지역 위험':threat(id),180,433,{s:15,c:COL.cream,b:false});
  T(g,'권장 대응',77,466,{s:13,c:'#9fe0cf',b:false});T(g,id==='none'?'방 유형과 경고 범위를 먼저 확인':counter(id),180,466,{s:15,c:COL.cream,b:false});
  const road=id==='none'?'전선 정찰 → 관문 → 군체 심장부':`${chapter(id,0)} → ${intel(id)>0?chapter(id,3):'미확인 관문'} → ${intel(id)>1?chapter(id,6):'미확인 심장부'}`;
  T(g,'7층 작전',77,499,{s:13,c:'#d9c68d',b:false});T(g,road,180,499,{s:14,c:COL.cream,b:false});
  T(g,`왕실 추적 · ${r.kind} / ${r.name}${r.name!=='지정 없음'?(r.active?' · 현재 작전과 호환':' · 현재 작전과 불일치'):''}`,77,538,{s:14,c:r.active?'#d9c798':'#ef9b92',b:false});
  button(g,ui,3,824,298,188,78,'군체 상세 정보',id==='none'?'표적 선택 필요':'계급·층별 정보',c?.color||'#8fb8b8',id==='none');
  button(g,ui,4,1027,298,188,78,'왕실 기록 보관소','73 전술·추적','#c7a9df');
  button(g,ui,5,824,390,188,78,'전선 영구 연구',`${S().shards||0} 갑각`,'#7de6cb');
  button(g,ui,6,1027,390,188,78,'출정 준비','무기·난이도 선택',COL.gold);
  button(g,ui,7,824,484,391,64,'게시판 닫기','Esc','#9eaaad');
  T(g,'[1] 전선  [2] 군체  [3] 계약  ·  방향키/마우스 선택  ·  Enter 확정',640,645,{s:14,a:'center',c:COL.dim,b:false});
 };
 function openBoard(){stats.opens++;UI.open({type:'expboard',count:()=>8,onPick:i=>{
   if(i===0)return openFronts();if(i===1)return openGroups();if(i===2)return openContracts();if(i===3){const id=targetId();return id==='none'?openGroups():openDossier(id)}
   if(i===4)return openRoyal();if(i===5){UI.close();return openFrontResearch()}if(i===6)return launch();UI.close();
  },esc:()=>UI.close()});
 }
 // Last-loaded authoritative entry. Do not call the inherited board wrappers:
 // v30.0/v30.2 replace row 3 by index and would erase target intelligence.
 openExpeditionBoard=openBoard;
 const interact0=HubScene.prototype.interact;
 HubScene.prototype.interact=function(id){if(id==='board'){openBoard();return}return interact0.apply(this,arguments)};
 const api={version:VERSION,stats,GROUPS,readiness,royalStatus,intel,openBoard,openFronts,openGroups,openTargets,openDossier,openRoyal,
  audit:()=>({targets:TARGET.keys.length,profiled:TARGET.keys.filter(id=>profile(id)).length,groups:Object.fromEntries(GROUPS.map(g=>[g.key,TARGET.keys.filter(id=>groupOf(id)===g.key).length])),
   selected:readiness(),royal:royalStatus(),customRenderer:typeof UI.draw_expboard==='function'})};
 window.__AZ_EXPEDITION_BOARD306=Object.freeze(api);
 if(window.AZ)window.AZ.version=VERSION;
})();
