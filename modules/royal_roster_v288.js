'use strict';
/* ANT//ZERO v28.8 F09 — Royal operational roster and bounty campaign.
 * 73 zoological/design references are NOT 73 original, independently drawn bosses.
 * 38 current genuine native-animated bosses (23 target queens, 15 native midbosses)
 * are paired with thematically compatible reference dossiers. The other 35
 * designs remain explicitly planned and cannot fabricate DNA samples/rewards.
 * An opt-in royal hunt guarantees the nominated real boss at the existing
 * 7-layer expedition's correct gate, adds one of six telegraphed challenges,
 * and awards an audited, once-only royal bounty on a genuine kill.
 */
(()=>{
 if(window.__AZ_ROSTER288)return;
 const T=window.__AZ_TARGET200,R=window.__AZ_RARE_DNA283,ART=window.__AZ_ROYAL258;
 if(!T||!R||!ART||T.keys.length!==23||ART.mids.length!==15||R.SLOTS.length!==73)
  throw Error('F09: missing 23 target queens / 15 native midbosses / 73 reference designs');
 const V='28.8-royal-roster',colors={queen:'#e5c290',midboss:'#b7d7f5',planned:'#807d94'};
 const titles={assault:'낫턱 강습',bulwark:'갑각 충격파',toxin:'산액 침식',dash:'기습 돌파',scout:'추적 표식',sustain:'양육 지원'};
 const clamp=(v,lo,hi)=>Number.isFinite(+v)?Math.max(lo,Math.min(hi,+v)):lo;
 const live=[];
 for(const id of T.keys){const d=T.COLONIES[id],type=d.f+'_queen';if(!ENEMY[type])throw Error('F09 queen not registered: '+type);
  live.push({id:'q:'+id,kind:'queen',target:id,type,name:d.ranks.queen,family:d.base||'army',col:d.color,region:'origin'});}
 for(const type of [...ART.mids]){const E=ENEMY[type];if(!E||!E.rankMidboss)throw Error('F09 midboss missing: '+type);
  const fam=E.family||type.split('_')[1];live.push({id:'m:'+type,kind:'midboss',target:'none',type,name:E.name,family:fam,col:ANT_COLONIES[fam]?.color||colors.midboss,region:'origin'});}
 const used=new Set();
 // Deterministic one-to-one affinities, not a claim of biological equivalence.
 // Preserve existing source naming and species provenance in the reference catalog.
 for(const boss of live){
  const options=R.SLOTS.filter(s=>!used.has(s.id));
  const found=options.find(s=>s.family===boss.family)||options[0];
  if(!found)throw Error('F09 missing reference slot');
  used.add(found.id);boss.slot=found.id;boss.refName=found.name;boss.refSource=found.source;
  boss.role=found.role;boss.tactic=titles[found.role]||titles.scout;
 }
 const reference=R.SLOTS.map(s=>{
  const host=live.find(b=>b.slot===s.id);
  return Object.freeze({id:s.id,name:s.name,source:s.source,role:s.role,family:s.family,
   status:host?'adapted':'planned',hostId:host?.id||null,hostName:host?.name||null});
 });
 if(reference.filter(x=>x.status==='adapted').length!==38||new Set(live.map(x=>x.type)).size!==38)
  throw Error('F09 roster uniqueness invariant failed');
 const byId=new Map(live.map(b=>[b.id,b])),bySlot=new Map(reference.map(r=>[r.id,r]));
 const fresh=()=>({version:1,track:'none',records:{},receipts:[]});
 const norm=v=>{
  const s=fresh();if(!v||typeof v!=='object'||Array.isArray(v))return s;
  if(byId.has(v.track))s.track=v.track;
  for(const b of live){const x=v.records?.[b.id];if(!x||typeof x!=='object'||Array.isArray(x))continue;
   const kills=Math.floor(clamp(x.kills,0,99999)),bounties=Math.floor(clamp(x.bounties,0,99999));
   if(kills||bounties)s.records[b.id]={kills,bounties:Math.min(kills,bounties)};
  }
  s.receipts=Array.isArray(v.receipts)?[...new Set(v.receipts.filter(k=>byId.has(k)))].slice(0,38):[];
  return s;
 };
 const state=()=>{if(!Save.data)return fresh();if(!Save.data.royalRoster288)Save.data.royalRoster288=fresh();return Save.data.royalRoster288};
 const def0=Save.def;Save.def=function(){const s=def0.apply(this,arguments);s.royalRoster288=fresh();return s};
 const load0=Save.load;Save.load=function(){const o=load0.apply(this,arguments);if(this.data)this.data.royalRoster288=norm(this.data.royalRoster288);return o};
 const record=id=>state().records[id]||{kills:0,bounties:0};
 const count=()=>live.filter(b=>record(b.id).bounties>0).length;
 const fit=(id,campaign,target)=>{const b=byId.get(id);return !!(b&&campaign===b.region&&target===b.target)};
 const selected=s=>s?.azRoyalHunt288&&byId.get(s.azRoyalHunt288)||null;
 const stats={launches:0,rooms:0,spawns:0,cues:0,impacts:0,reinforcements:0,damage:0,kills:0,bounties:0,restores:0,draws:0,failedSaves:0};
 function setTrack(id){const S=Save.data,b=byId.get(id);if(id!=='none'&&!b)return false;
  const before=JSON.stringify({royalRoster288:state(),nextCampaign:S.nextCampaign,nextTarget:S.nextTarget,eco287:S.eco287});
  state().track=id;
  if(b){S.nextCampaign=b.region;S.nextTarget=b.target;if(S.eco287)S.eco287.track='none';}
  if(!Save.save()){const old=JSON.parse(before);for(const k of Object.keys(old))S[k]=old[k];stats.failedSaves++;return false;}
  return true;
 }
 function validateRun(s,id){return !!(byId.has(id)&&!s.training&&fit(id,s.campaign,s.target));}
 const entId=(s,e)=>{
  if(!s||s.training||s.done||!s.world||!s.node||!e||s.bossRef!==e||!e.D||!e.dead||e.hp>0)return null;
  if(s.node.type==='boss'&&T.COLONIES[s.target]&&e.D.caste==='queen')return 'q:'+s.target;
  if(s.node.type==='midboss'&&ART.mids.includes(e.type)&&e.D.rankMidboss)return 'm:'+e.type;
  return null;
 };
 const win0=RunScene.prototype.onKill;
 RunScene.prototype.onKill=function(e){const id=entId(this,e),isHunt=id&&this.azRoyalHunt288===id;
  const out=win0.apply(this,arguments);
  if(!id||!Save.data)return out;
  const S=Save.data,backup=JSON.stringify(state()),oldRes=S.resin,oldSh=S.shards;
  const q=state(),x=q.records[id]||(q.records[id]={kills:0,bounties:0});x.kills=Math.min(99999,x.kills+1);stats.kills++;
  let bounty=false;
  if(isHunt){x.bounties=Math.min(99999,x.bounties+1);
   if(!q.receipts.includes(id)){
    bounty=true;q.receipts.push(id);S.resin=Math.max(0,(S.resin||0)+110);S.shards=Math.max(0,(S.shards||0)+4);
   }
  }
  if(!Save.save()){
   S.royalRoster288=JSON.parse(backup);S.resin=oldRes;S.shards=oldSh;stats.failedSaves++;
   try{HUD.say('왕실 기록 보류','#f4b3ad','저장 실패 · 재화는 되돌렸습니다')}catch(_){ }
  }else if(bounty){stats.bounties++;try{HUD.say('왕실 현상금 첫 제압','#f5d6a0',`${byId.get(id).name} · 수액 +110 · 갑각 +4`);Sfx.play('win')}catch(_){ }}
  return out;
 };
 // Actual guaranteed midboss mission choice. The original scripted, animated
 // native elite is spawned, rather than a decorative mock boss.
 const mid0=AZColonyRooms.midboss;
 AZColonyRooms.midboss=function(sc,node,prior){
  const b=selected(sc);if(b&&node?.type==='midboss'&&b.kind==='midboss'&&validateRun(sc,b.id))return b.type;
  return mid0.apply(this,arguments);
 };
 const enter0=RunScene.prototype.enter;
 RunScene.prototype.enter=function(){
  const o=this.o||{},res=o.resume,track=res?.royalHuntF09||(!res?state().track:'none');
  this.azRoyalHunt288=byId.has(track)?track:null;
  const ret=enter0.apply(this,arguments);
  if(this.azRoyalHunt288&&!validateRun(this,this.azRoyalHunt288))this.azRoyalHunt288=null;
  if(this.azRoyalHunt288&&!res)stats.launches++;
  return ret;
 };
 const enterNode0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opt){const out=enterNode0.apply(this,arguments),b=selected(this);
  if(b&&validateRun(this,b.id)&&n?.type===(b.kind==='queen'?'boss':'midboss')){
   stats.rooms++;
   try{HUD.say('왕실 현상수배 · '+b.name,b.col,`전술 ${b.tactic} · 본래 전투 AI + 도전 기술 · 한 번만 포상`)}catch(_){ }
  }
  return out;
 };
 const spawn0=RunScene.prototype.spawnEnemy;
 RunScene.prototype.spawnEnemy=function(type,x,y){const e=spawn0.apply(this,arguments),b=selected(this);
  if(!e||!b||!validateRun(this,b.id)||this.node?.type!==(b.kind==='queen'?'boss':'midboss'))return e;
  if(type!==b.type&&!(b.kind==='queen'&&e.D?.caste==='queen'))return e;
  if(e.__azRoyalHunt288)return e;
  e.__azRoyalHunt288=b.id;e.maxhp=Math.round(e.maxhp*1.16);e.hp=Math.min(e.maxhp,Math.round(e.hp*1.16));e.dmg*=1.09;
  stats.spawns++;return e;
 };
 // Signals are fixed in screen space, use the same rendered flattened-circle
 // and swept line regions as the native telegraph renderer. Callback is
 // canceled after scene/boss/phase changes, preventing stale post-load hits.
 const dist=(p,x,y,r)=>((p.x-x)/r)**2+((p.y-y)/(r*.72))**2<=(1+(p.r||0)/r)**2;
 const line=(p,x,y,a,len,width)=>{const dx=p.x-x,dy=p.y-y,u=dx*Math.cos(a)+dy*Math.sin(a),v=-dx*Math.sin(a)+dy*Math.cos(a);
  return u>=-p.r&&u<=len+p.r&&Math.abs(v)<=width/2+p.r;};
 const active=(sc,b,e)=>!!(sc===G.sc&&sc.world&&sc.player?.hp>0&&!sc.done&&!sc.cleared&&e&&!e.dead&&sc.bossRef===e&&
  e.__azRoyalHunt288===b?.id&&sc.node?.type===(b.kind==='queen'?'boss':'midboss'));
 const advance=(sc,dt)=>{const b=selected(sc),e=sc?.bossRef;if(!b||!active(sc,b,e)||UI.active||!Number.isFinite(dt)||dt<=0)return;
  const z=sc.__azRoyalF09||(sc.__azRoyalF09={id:b.id,node:sc.node.id,cd:6.5,casts:0});
  if(z.id!==b.id||z.node!==sc.node.id){sc.__azRoyalF09={id:b.id,node:sc.node.id,cd:6.5,casts:0};return;}
  z.cd-=clamp(dt,0,.07);if(z.cd>0)return;
  const w=sc.world,p=sc.player;
  if((w.tele?.length||0)>6||(w.projs?.length||0)>70||(w.enemies?.length||0)>25||e.spawnT>0||e.breakT>0){z.cd=.6;return;}
  const col=b.col,role=b.role,r=Math.max(18,Math.round(e.r*2.1)),delay=1.0,phase=Math.floor(e.azPhase||e.mbPhase||e.phase||1);
  const sx=e.x,sy=e.y,px=clamp(p.x,55,585),py=clamp(p.y,55,305),a=Math.atan2(py-sy,px-sx);
  const previousWorld=w,nodeId=sc.node.id,serial=++z.casts;
  const still=()=>active(sc,b,e)&&sc.world===previousWorld&&sc.node.id===nodeId&&z.casts===serial;
  const damage=(x,y,kind)=>{if(!still()||p.dashT>0)return;const dealt=p.hurt(Math.min(19,e.dmg*.42),x,y);
   if(dealt){stats.impacts++;if(kind==='toxin')p.venomT=Math.max(p.venomT||0,1.55);else if(kind==='scout'||kind==='dash')p.tangleT=Math.max(p.tangleT||0,.54);}};
  if(role==='sustain'){
   // A fixed, capped rally: one escort and a small heal only after warning.
   w.tele.push({kind:'circle',x:sx,y:sy,r:30,t:0,dur:delay,col,
    fn:()=>{if(!still())return;e.hp=Math.min(e.maxhp,e.hp+Math.round(e.maxhp*.016));
     const soldier=ENEMY[b.family+'_soldier']?b.family+'_soldier':'soldier';
     if(w.enemies.length<19&&w.inside(sx+35,sy+24,8)){sc.spawnEnemy(soldier,sx+35,sy+24);stats.reinforcements++;}
     FX.ring(sx,sy,37,col,.36,1);}});
  }else if(role==='assault'||role==='dash'){
   const len=Math.min(380,Math.hypot(px-sx,py-sy)+45),width=role==='assault'?20:16;
   w.tele.push({kind:'line',x:sx,y:sy,a,len,w:width,t:0,dur:delay,col,
    fn:()=>{if(still()&&line(p,sx,sy,a,len,width))damage(sx,sy,role);
     if(still()&&role==='dash'){const nx=sx+Math.cos(a)*Math.min(56,len*.4),ny=sy+Math.sin(a)*Math.min(56,len*.4);
      if(w.inside(nx,ny,e.r+4)&&w.los(sx,sy,nx,ny)){e.x=nx;e.y=ny;}}}});
  }else if(role==='scout'){
   const x=clamp(px+(p.vx||0)*.10,54,586),y=clamp(py+(p.vy||0)*.10,54,306);
   w.tele.push({kind:'circle',x,y,r:25,t:0,dur:delay,col,fn:()=>{if(still()&&dist(p,x,y,25))damage(x,y,role)}});
  }else{
   const x=role==='bulwark'?sx:px,y=role==='bulwark'?sy:py,rad=role==='bulwark'?r+14:31;
   w.tele.push({kind:'circle',x,y,r:rad,t:0,dur:delay,col,fn:()=>{if(still()&&dist(p,x,y,rad))damage(x,y,role);
    if(still())FX.ring(x,y,rad+8,col,.33,1)}});
  }
  stats.cues++;z.cd=clamp(10.4-phase*.95,6.4,11.8);
  if(typeof Sfx!=='undefined')Sfx.play('warn');
 };
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const t=this.clock||0,out=update0.apply(this,arguments);
  if((this.clock||0)>t)advance(this,(this.clock||0)-t);return out;
 };
 const snap0=RunScene.prototype.snapshot;
 RunScene.prototype.snapshot=function(stage){const ok=snap0.apply(this,arguments);
  if(ok&&Save.data?.run&&this.azRoyalHunt288){Save.data.run.royalHuntF09=this.azRoyalHunt288;return Save.save();}
  return ok;
 };
 const cap0=RunState.capture;
 RunState.capture=function(sc){const out=cap0.apply(this,arguments);if(out&&sc.azRoyalHunt288){out.globals=out.globals||{};
  const z=sc.__azRoyalF09;out.globals.royalHuntF09=z?{id:z.id,node:z.node,cd:clamp(z.cd,0,12),casts:Math.floor(clamp(z.casts,0,999999))}:null;}return out;
 };
 const restore0=RunState.restore;
 RunState.restore=function(sc,q){const ok=restore0.apply(this,arguments);if(!ok)return ok;
  const b=selected(sc),z=q?.globals?.royalHuntF09;
  if(b&&validateRun(sc,b.id)&&z?.id===b.id&&z.node===sc.node?.id)
   sc.__azRoyalF09={id:b.id,node:z.node,cd:Math.max(1.8,clamp(z.cd,0,12)),casts:Math.floor(clamp(z.casts,0,999999))+1};
  else sc.__azRoyalF09=null;
  stats.restores++;return ok;
 };
 const draw0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(c){const out=draw0?.apply(this,arguments),b=selected(this),e=this.bossRef;
  if(!c||!b||!active(this,b,e)||UI.active)return out;
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=.9;c.fillStyle='#10151f';c.fillRect(400,68,223,35);
  c.strokeStyle=b.col;c.lineWidth=1;c.strokeRect(400.5,68.5,222,34);
  c.font='11px sans-serif';c.textAlign='left';c.fillStyle=b.col;c.fillText('왕실 현상수배 · '+b.tactic,409,82);
  c.fillStyle='#f1ebde';c.fillText(b.name.slice(0,24),409,96);c.restore();stats.draws++;return out;
 };
 // New board entry preserves the entire v28.7 ecology and expedition board.
 const priorInteract=HubScene.prototype.interact;
 HubScene.prototype.interact=function(id){if(id==='board')return openBoard();return priorInteract.apply(this,arguments);};
 function openBoard(){const rows=()=>[
  {n:'기존 원정 게시판·군체 생태 44',d:'모든 기존 전선, 표적, 희귀 추적, 계약 보존',right:'기존',rc:'#9ed7c8'},
  {n:'왕실 현상수배 · 모후 23',d:'실제 7층 여왕전 지정 · 현상금 실전',right:'추적',rc:colors.queen},
  {n:'왕실 현상수배 · 수호자 15',d:'실제 중간보스 개체 지정 · 원정 관문에서 조우',right:'추적',rc:colors.midboss},
  {n:'왕실 전술·생태 총람 73',d:'실전 연결 38 · 별도 원화·기술 필요 35 · 출처 분리',right:'도감',rc:'#d9c5eb'},
  {n:'왕실 추적 취소',d:state().track==='none'?'현상수배 없음':byId.get(state().track)?.name||'',right:'취소',rc:'#ad969a'},
  {n:'군체 전승 임무 · 44',d:'E05 · 생태별 3단계 실전 작전 및 영구 각인',right:'임무',rc:'#e9be86'}];
  UI.open({type:'list',title:'군체 왕실 원정 · F09',line:`현상금 완수 ${count()}/38 · 현재 표적 ${byId.get(state().track)?.name||'없음'}`,npc:'npc_merchant',rows,count:()=>rows().length,
   onPick:i=>i===0?window.__AZ_ECOLOGY287.openBoard():i===1?openHunts('queen'):i===2?openHunts('midboss'):i===3?openCatalog():i===4?(setTrack('none')?openBoard():Sfx.play('deny')):(window.__AZ_CHRONICLE290?window.__AZ_CHRONICLE290.openBoard():UI.close()),esc:()=>UI.close()});}
 function openHunts(kind){const items=live.filter(b=>b.kind===kind);
  const rows=()=>[...items.map(b=>{const z=record(b.id),chosen=state().track===b.id;
   return{n:(chosen?'◆ ':'')+b.name,d:`${b.tactic} · ${z.kills}회 처치 · 포상 ${z.bounties?'획득':'미획득'}`,
    right:chosen?'추적 중':z.bounties?'재도전':'현상수배',rc:z.bounties?'#b4e3c2':b.col};}),
   {n:'왕실 게시판으로',d:'38개 실전 로스터 · 기존 전선 선택 유지',right:'뒤로'}];
  UI.open({type:'list',title:kind==='queen'?'모후 현상수배 · 23':'중간보스 현상수배 · 15',
   line:'원정 준비에서 출발하십시오 · 지정 전투에서 실전 격파해야 첫 보상 수령',npc:'npc_merchant',rows,count:()=>rows().length,
   onPick:i=>{if(i===items.length)return openBoard();const b=items[i];if(!b)return;
    if(!setTrack(b.id)){Sfx.play('deny');return;}Sfx.play('click');openHunts(kind);},esc:openBoard});}
 function openCatalog(){const rows=()=>[...reference.map(d=>{const b=byId.get(d.hostId),r=b?record(b.id):null;
  return{n:`${d.id} · ${d.name}`,d:`${d.source} · ${b?'실전 전술 유사형 '+b.name:'독립 보스 미구현'}`,
   right:b?(r.bounties?'현상금 완료':'전술 연결'):'설계',rc:b?(r.bounties?'#b5e1c8':'#e7c69e'):'#78778d'};}),
   {n:'왕실 게시판으로',d:'73 설계 색인 · 38 실전 유사형 · 35 미제작',right:'뒤로'}];
  UI.open({type:'list',title:'왕실 총람 73 · 실전 38',
   line:'실전 유사형은 기존 보스의 전술 모형이며, 해당 실제 종의 독립 보스나 DNA가 아닙니다.',npc:'npc_archive',rows,count:()=>rows().length,
   onPick:i=>{if(i===73)return openBoard();const s=reference[i];if(!s)return;const b=byId.get(s.hostId);
    UI.open({type:'info',title:s.id+' · '+s.name,lines:[`생태 원형: ${s.source}`,`전술 역할: ${titles[s.role]||'추적 표식'}`,
     b?`연결된 실전 적: ${b.name}`:'상태: 고유 전투/원화 미구현',
     b?'유사형 추적은 기존 원정 보스에서 진행되며 별도 생물학적 동일 개체가 아닙니다.':'실제 격파·표본 생산은 해당 고유 보스가 구현되기 전까지 불가.',
     b?`처치 ${record(b.id).kills}회 · 왕실 포상 ${record(b.id).bounties}회`:'73 고유 보스 실전 제작은 F10 작업',
     '현상수배는 원정 게시판에서 지정 가능합니다.'],count:()=>1,btn:'도감으로',onPick:openCatalog,esc:openCatalog});},esc:openBoard});}
 window.__AZ_ROSTER288={version:V,live,reference,byId,bySlot,titles,stats,state,norm,record,count,fit,
  setTrack,selected,entId,validateRun,advance,openBoard,openHunts,openCatalog,
  inspect:()=>({designs:reference.length,adapted:reference.filter(x=>x.status==='adapted').length,unbuilt:reference.filter(x=>x.status==='planned').length,
   liveQueens:live.filter(x=>x.kind==='queen').length,liveMidbosses:live.filter(x=>x.kind==='midboss').length,firstBounties:count()})};
})();
