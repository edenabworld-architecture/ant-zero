'use strict';
/* ANT//ZERO F10: searchable-feeling complete royal tactics archive.
 * All 73 combat dossiers can be nominated; the 38 adapted, extant bosses
 * are not misrepresented as 38 biologically new art assets.
 */
(()=>{
 if(window.__AZ_ROYAL_CODEX302)return;
 const P=window.__AZ_ROYAL_PROFILES302,F=window.__AZ_F10_300,R=window.__AZ_ROSTER288;
 if(!P||!F||!R)throw Error('F10 royal tactics catalog dependencies');
 const stats={opens:0,details:0,tracked:0,failedSaves:0};
 const chosen=p=>p.kind==='independent'?F.state().track===p.id:R.state().track===p.id;
 const killCount=p=>p.kind==='independent'?(F.state().records?.[p.id]?.kills||0):R.record(p.id).kills;
 const back=()=>R.openBoard();
 function nominate(p){
  const ok=p.kind==='independent'?F.setTrack(p.id):(F.setTrack('none')&&R.setTrack(p.id));
  if(ok){stats.tracked++;try{HUD.say('왕실 원정 추적 지정 · '+p.name,p.color,
    `${p.kind==='independent'?'독립 왕실':'기존 왕실'} · ${P.LABELS[p.phaseSkills[0]]} · 7단계 원정`)}catch(_){}}
  else stats.failedSaves++;
  return ok;
 }
 function dossier(p){stats.details++;
  const commands=()=>[
   {n:'1단계 · '+P.LABELS[p.phaseSkills[0]],d:'첫 대치 · 피해 예고 확인',right:'기초',rc:p.color},
   {n:'2단계 · '+P.LABELS[p.phaseSkills[1]],d:'전황 반전 · 기존 경고 취소 후 새 공격',right:'전환',rc:'#a3d8e7'},
   {n:'3단계 · '+P.LABELS[p.phaseSkills[2]],d:'최후 저항 · 공격 리듬 가속',right:'결전',rc:'#efad88'},
   {n:`전술 리듬 ${p.tempo.toFixed(1)}초`,d:`${p.group} · ${p.behavior} · 모든 공격 사전 예고`,right:'특성'},
   {n:chosen(p)?'◆ 현재 추적 대상':'이 왕실을 추적하기',d:'기존 왕실 원정 경로를 지정 · 보상은 실제 처치 시 지급',right:'지정',rc:'#d8c597'},
   {n:'왕실 73종 도감으로',d:'기존 38종 + 신규 35종',right:'돌아가기'}];
  UI.open({type:'list',title:p.id+' · '+p.name,
   line:`전술 ${p.phaseSkills.map(x=>P.LABELS[x]).join(' → ')} · 현재 ${killCount(p)}회 격파`,
   npc:'npc_archive',rows:commands,count:()=>commands().length,onPick:i=>{
    if(i===4){if(nominate(p))dossier(p);else try{Sfx.play('deny')}catch(_){ } }
    else if(i===5)openArchive();},esc:openArchive});
 }
 function openArchive(){stats.opens++;
  const all=P.all;
  const rows=()=>[...all.map(p=>({n:(chosen(p)?'◆ ':'')+p.id+' · '+p.name,
   d:`${p.kind==='independent'?'독립 왕실 35':'기존 왕실 실전 38'} · ${p.group} · ${P.LABELS[p.phaseSkills[0]]}→${P.LABELS[p.phaseSkills[1]]}→${P.LABELS[p.phaseSkills[2]]}`,
   right:killCount(p)?`격파 ${killCount(p)}`:'전투',rc:chosen(p)?'#f2cd85':p.color})),
   {n:'원정 게시판으로',d:'기존 군체 도감·44 임무·전선·보상 유지',right:'뒤로'}];
  UI.open({type:'list',title:'왕실 대전 · 73종 3단계 실전',
   line:'기존 전술 연결 38 · 신규 왕실 35 · 73종 전술 식별 가능 · 원화 원본 보존',
   npc:'npc_archive',rows,count:()=>rows().length,onPick:i=>i<all.length?dossier(all[i]):back(),esc:back});
 }
 const prev=HubScene.prototype.interact;
 HubScene.prototype.interact=function(id){const result=prev.apply(this,arguments);
  if(id==='board'&&UI.modal?.type==='list'&&!UI.modal.__royal302Archive){const modal=UI.modal,pick=modal.onPick,rows=modal.rows;
   modal.__royal302Archive=true;
   modal.rows=()=>rows().map((r,i)=>i===3?{...r,n:'왕실 독립 전술 73 · 3단계 도감',d:'73개체 실전 AI · 개체별 3단계 고유 기술',right:'도감'}:r);
   modal.onPick=i=>i===3?openArchive():pick(i);
  }
  return result;
 };
 window.__AZ_ROYAL_CODEX302={version:'30.2',stats,nominate,openArchive,dossier};
})();
