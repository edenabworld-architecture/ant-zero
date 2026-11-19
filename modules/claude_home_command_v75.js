'use strict';
/* v7.5 COMPAT: Claude ART4 v5.3 HOME COMMAND — 본진 군체 사령부
   1. 군체 계급(Rank)   : 처치·승리·표본·의뢰 점수로 무녀리 → 여제. 계급은 의뢰 슬롯/보상을 키운다.
   2. 사냥 의뢰(Bounty) : 종족·카스트 지정 사냥. 진행은 Save.seen 증가분으로 계산(처치 훅 없음, 세이브/로드 안전).
   3. 표본관(Specimen)  : 종족별 진열 돔. 7종 이상 카스트 표본을 채우면 완성 보상.
   4. 귀환 보고서       : 원정 직후 본진에서 처치/카스트/보상 요약 패널.
   5. 주민 대사         : 본진 주민이 진행도에 맞춰 한마디. 모든 상태는 Save.data.camp 한 곳, 체크섬 저장 안에 들어간다. */
(function(){
 const FAMS=['leaf','jaw','weave','fire','army'];
 const FN={leaf:'잎꾼',jaw:'덫턱',weave:'베짜기',fire:'불개미',army:'군대개미'};
 const FC={leaf:'#b9da78',jaw:'#f3aa7f',weave:'#83e6c4',fire:'#ff9970',army:'#e1c29d'};
 const CK_ALL=['runt','worker','soldier','centurion','captain','commander','maid','drone','princess','consort','super','champion','general','lord','king','emperor'];
 let CK=CK_ALL.slice();
 const resolveKinds=()=>{CK=CK_ALL.filter(c=>FAMS.every(f=>ENEMY[f+'_'+c]))};
 resolveKinds();
 const CKN={runt:'무녀리',worker:'일개미',soldier:'병정',centurion:'십인장',captain:'백인장',commander:'지휘개체',maid:'왕실 시녀',drone:'수개미',princess:'공주',super:'초대형 엘리트',consort:'왕(배우자)',champion:'챔피언',general:'장군',lord:'로드',king:'킹',emperor:'엠페러',queen:'여왕'};
 const BUILD='v7.5-claude-home-command';
 const RANKS=[['무녀리',0],['일개미',6],['병정개미',18],['지휘개체',40],['장군',75],['군주',130],['여제',220]];
 const BASE_REWARD={runt:5,worker:7,soldier:14,centurion:24,captain:38,commander:55,maid:72,drone:34,princess:110,super:150,consort:170,champion:190,general:210,lord:250,king:320,emperor:450};
 const NEEDS={runt:[8,14],worker:[8,14],soldier:[6,10],centurion:[3,6],captain:[2,4],commander:[2,3],maid:[2,3],drone:[3,6],princess:[1,2],super:[1,1],consort:[1,1],champion:[1,1],general:[1,1],lord:[1,1],king:[1,1],emperor:[1,1]};
 const num=(v,max)=>Number.isFinite(Number(v))?Math.max(0,Math.min(max,Math.floor(Number(v)))):0;
 const typeOf=(f,c)=>f+'_'+c;

 /* ---------- save ---------- */
 const blank=()=>({done:0,seq:0,bounties:[],archivedBounties:[],rerolls:0,claimedSet:{},report:null,reportShown:true});
 function norm(raw){const d=blank(),v=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
  d.done=num(v.done,1e6);d.seq=num(v.seq,1e6);d.rerolls=num(v.rerolls,1e6);d.reportShown=v.reportShown!==false;
  const validTask=b=>b&&FAMS.includes(b.fam)&&CK_ALL.includes(b.caste);
  const tasks=[...(Array.isArray(v.bounties)?v.bounties:[]),...(Array.isArray(v.archivedBounties)?v.archivedBounties:[])].slice(0,32).filter(validTask)
    .map(b=>({fam:b.fam,caste:b.caste,need:Math.max(1,num(b.need,60)),base:num(b.base,1e7),resin:num(b.resin,5000),shards:num(b.shards,50),claimed:!!b.claimed}));
  d.bounties=tasks.filter(b=>CK.includes(b.caste)).slice(0,6);
  // Preserve quests from older branches, but keep unavailable ranks out of active slots.
  // Re-running norm after a later module registers those ranks restores them automatically.
  d.archivedBounties=tasks.filter(b=>!CK.includes(b.caste)).slice(0,20);
  for(const f of FAMS)if(v.claimedSet&&v.claimedSet[f])d.claimedSet[f]=1;
  if(v.report&&typeof v.report==='object'){const r=v.report;d.report={win:!!r.win,quit:!!r.quit,rooms:num(r.rooms,7),kills:num(r.kills,99999),resin:num(r.resin,1e6),shards:num(r.shards,1e5),time:num(r.time,1e6),hard:!!r.hard,front:String(r.front||'origin').slice(0,12),
   castes:Array.isArray(r.castes)?r.castes.slice(0,12).map(c=>({k:String(c[0]||'').slice(0,24),n:num(c[1],9999)})):[]}}
  return d}
 const od=Save.def;Save.def=function(){const v=od.apply(this,arguments);v.camp=blank();return v};
 const ol=Save.load;Save.load=function(){const r=ol.apply(this,arguments);if(this.data)this.data.camp=norm(this.data.camp);return r};
 const camp=()=>{const S=Save.data;if(!S)return blank();if(!S.camp||typeof S.camp!=='object')S.camp=blank();return S.camp};
 function tx(edit){const S=Save.data,before=JSON.stringify({camp:S.camp,resin:S.resin,shards:S.shards}),ret=edit();
  if(ret&&ret.ok===false)return ret;if(!Save.save()){const b=JSON.parse(before);S.camp=b.camp;S.resin=b.resin;S.shards=b.shards;return{ok:false,why:'저장 실패 — 변경을 취소했습니다'}}return ret||{ok:true}}

 /* ---------- rank ---------- */
 const seen=(S,k)=>Math.max(0,Number(S.seen&&S.seen[k])||0);
 function distinct(S){let n=0;for(const k of Object.keys(S.seen||{}))if(ENEMY[k]&&ENEMY[k].family&&seen(S,k)>0)n++;return n}
 function score(S){const st=S.stats||{};return Math.floor((st.wins||0)*6+(st.kills||0)/60+(st.queenKills||0)*4+(S.camp&&S.camp.done||0)*3+distinct(S))}
 function rankInfo(S){const s=score(S);let i=0;for(let k=0;k<RANKS.length;k++)if(s>=RANKS[k][1])i=k;const nx=RANKS[i+1];return{i,name:RANKS[i][0],score:s,next:nx?nx[0]:null,need:nx?nx[1]:null}}
 const slots=S=>Math.min(5,3+(rankInfo(S).i>=2?1:0)+(rankInfo(S).i>=4?1:0));
 const rewardMul=S=>1+.1*rankInfo(S).i;

 /* ---------- bounties ---------- */
 function seenFamilies(S){const a=FAMS.filter(f=>CK.concat(['queen']).some(c=>seen(S,typeOf(f,c))>0));return a.length?a:['leaf']}
 function pool(S){const r=rankInfo(S).i;const p=['worker','soldier','runt'];if(r>=1)p.push('centurion','drone');if(r>=2)p.push('captain','commander','maid','princess');if(r>=3)p.push('super','champion','general');if(r>=4)p.push('consort','lord');if(r>=5)p.push('king');if(r>=6)p.push('emperor');return p.filter(c=>CK.includes(c))}
 function makeBounty(S,slot){const c=camp(),rng=mulberry32(((20261110+(S.stats&&S.stats.runs||0)*367+slot*0x9e3779b1+c.seq*7919+c.rerolls*104729)>>>0)|0);
  const fams=seenFamilies(S),f=fams[Math.floor(rng()*fams.length)],P=pool(S);if(!P.length)return null;const ca=P[Math.floor(rng()*P.length)],[lo,hi]=NEEDS[ca],need=lo+Math.floor(rng()*(hi-lo+1));
  const m=rewardMul(S),resin=Math.round(BASE_REWARD[ca]*need*m),shards=(['lord','king','emperor'].includes(ca)?4:['super','consort','champion','general'].includes(ca)?2:['centurion','captain','commander','maid','princess'].includes(ca)?1:0)*need;
  return{fam:f,caste:ca,need,base:seen(S,typeOf(f,ca)),resin,shards:Math.round(shards*(m>1.3?1.5:1)),claimed:false}}
 function ensure(S){
  const c=camp(),n=slots(S),maxChoices=Math.max(1,FAMS.length*CK.length);
  c.bounties=c.bounties.filter(b=>!b.claimed).slice(0,n);
  if(!CK.length)return; // No valid caste can be offered.
  let loops=0;
  while(c.bounties.length<n&&loops++<128){
   const b=makeBounty(S,c.bounties.length+c.seq*5);
   if(!b||!b.caste)break;
   if(c.bounties.some(x=>x.fam===b.fam&&x.caste===b.caste)){
    c.seq++;
    if(loops<32)continue;
    // Expand to another verified family instead of hanging if one family has only two ranks.
    const available=FAMS.flatMap(f=>pool(S).filter(k=>ENEMY[f+'_'+k]).map(k=>[f,k]));
    const choice=available.find(([f,k])=>!c.bounties.some(x=>x.fam===f&&x.caste===k));
    if(choice){b.fam=choice[0];b.caste=choice[1];b.base=seen(S,typeOf(b.fam,b.caste))}
    else if(c.bounties.length>=maxChoices)break;
    else break;
   }
   c.bounties.push(b);c.seq++;
  }
 }

 const prog=(S,b)=>Math.min(b.need,Math.max(0,seen(S,typeOf(b.fam,b.caste))-b.base));
 function claim(i){const S=Save.data;return tx(()=>{const b=camp().bounties[i];if(!b||prog(S,b)<b.need)return{ok:false,why:'아직 목표를 채우지 못했습니다'};
   S.resin+=b.resin;S.shards=(S.shards||0)+b.shards;camp().done++;camp().bounties.splice(i,1);camp().seq++;return{ok:true,b}})}
 function reroll(){const S=Save.data;return tx(()=>{if(S.resin<30)return{ok:false,why:'수액이 부족합니다'};S.resin-=30;camp().rerolls++;camp().bounties=[];return{ok:true}})}

 /* ---------- specimen hall ---------- */
 const famKinds=(S,f)=>CK.filter(c=>seen(S,typeOf(f,c))>0).length+(seen(S,typeOf(f,'queen'))>0?1:0);
 const FULL=()=>CK.length+1;
 function claimSpecimen(f){const S=Save.data;return tx(()=>{if(camp().claimedSet[f])return{ok:false,why:'이미 수령했습니다'};if(famKinds(S,f)<FULL())return{ok:false,why:'표본이 부족합니다'};camp().claimedSet[f]=1;S.resin+=250;S.shards=(S.shards||0)+4;return{ok:true}})}

 /* ---------- UI ---------- */
 function openBounty(hub,back){const S=Save.data;ensure(S);Save.save();
  const rows=()=>{ensure(S);const bs=camp().bounties.map(b=>{const p=prog(S,b),ready=p>=b.need,e=ENEMY[typeOf(b.fam,b.caste)];
    return{n:`${FN[b.fam]} ${CKN[b.caste]} ${b.need}마리 처치`,d:!CK.includes(b.caste)?'이전 판 의뢰 기록 보관 중 · 현재 전투 명단에서는 사용할 수 없습니다':`진행 ${p}/${b.need} · 보상 수액 ${b.resin}${b.shards?` · 갑각 ${b.shards}`:''}${e?` · ${e.rar||''}`:''}`,right:!CK.includes(b.caste)?'보관 중':ready?'수령':'진행 중',rc:ready&&CK.includes(b.caste)?COL.green:COL.dim,color:FC[b.fam],icon:b.fam,off:!CK.includes(b.caste)}});
   for(const b of camp().archivedBounties||[])bs.push({n:`[이전 판 기록] ${FN[b.fam]} ${CKN[b.caste]}`,d:`${b.need}마리 의뢰 · 호환되지 않는 계급 기록을 안전하게 보관 중`,right:'보관 중',rc:COL.dim,off:true});
   bs.push({n:'의뢰 갱신',d:'모든 의뢰를 새로 뽑습니다 (진행 중 의뢰는 사라집니다)',right:'30 수액',rc:S.resin>=30?COL.resin:COL.red});bs.push({n:'군체 게시판으로',d:'사령부 메뉴로 돌아갑니다',right:'뒤로'});return bs};
  const open=()=>UI.open({type:'list',title:'군체 사냥 의뢰',line:`계급 ${rankInfo(S).name} · 의뢰 슬롯 ${slots(S)} · 완료 ${camp().done}회 — 원정 중 처치가 자동으로 집계됩니다`,npc:'npc_merchant',currency:()=>`${S.resin} 수액 · 갑각 ${S.shards||0}`,rows,
   count:()=>camp().bounties.length+(camp().archivedBounties||[]).length+2,onPick:i=>{
    const n=camp().bounties.length,a=(camp().archivedBounties||[]).length;
    if(i>n+a){UI.close();if(back)back();return}
    if(i<n+a&&i>=n)return;
    if(i===n+a){const r=reroll();Sfx.play(r.ok?'buy':'deny');return}
    const r=claim(i);Sfx.play(r.ok?'buy':'deny');if(r.ok){HUD.say('의뢰 완료',FC[r.b.fam],`수액 +${r.b.resin}${r.b.shards?` · 갑각 +${r.b.shards}`:''}`);FX.ring(hub.player.x,hub.player.y,30,'#ffd96a',.5,2)}},esc:()=>{UI.close();if(back)back()}});
  open()}
 function openRank(back){const S=Save.data,r=rankInfo(S);
  const lines=[{t:`군체 계급 · ${r.name}`,c:COL.gold,s:24,h:40},{t:`점수 ${r.score}${r.next?` / 다음 ${r.next} ${r.need}`:' (최고 계급)'}`,c:COL.cream,s:18,h:32},
   {t:'점수 = 원정 승리×6 + 처치÷60 + 여왕 처치×4 + 완료 의뢰×3 + 발견한 종·계급 수',c:COL.dim,s:14,h:28},
   {t:'계급 이점: 병정개미 이상 의뢰 슬롯 +1 · 장군 이상 +1 · 계급마다 의뢰 보상 +10%',c:COL.gold,s:15,h:32},
   ...RANKS.map(([n,at],i)=>({t:`${i===r.i?'◆ ':'  '}${n}   ${at}점`,c:i<=r.i?COL.green:COL.dim,h:28})),
   {t:'(계급 명칭은 게임 시스템이며 실제 개미 계급 체계가 아닙니다)',c:COL.dim,s:12,h:26}];
  UI.open({type:'info',title:'군체 계급',lines,btn:'닫기',count:()=>1,onPick:()=>{UI.close();if(back)back()},esc:()=>{UI.close();if(back)back()}})}
 function openSpecimens(hub){const S=Save.data;
  const rows=()=>FAMS.map(f=>{const k=famKinds(S,f),done=!!camp().claimedSet[f],ready=k>=FULL()&&!done;
   return{n:`${FN[f]} 표본  ${k}/${FULL()}`,d:CK.concat(['queen']).map(c=>`${CKN[c]}${seen(S,typeOf(f,c))>0?'●':'○'}`).join(' ')+(done?'  · 수령 완료':ready?'  · 완성!':''),right:done?'완성':ready?'수령':'수집 중',rc:done?COL.green:ready?COL.gold:COL.dim,color:FC[f],icon:f}}).concat([{n:'돌아가기',d:'허브로 돌아갑니다',right:'닫기'}]);
  UI.open({type:'list',title:'표본관',line:`처치한 종·계급이 진열됩니다. 군체당 ${FULL()}종을 채우면 수액 250 + 갑각 4 완성 보상`,npc:'npc_archive',currency:()=>`${S.resin} 수액`,rows,count:()=>FAMS.length+1,
   onPick:i=>{if(i>=FAMS.length){UI.close();return}const r=claimSpecimen(FAMS[i]);Sfx.play(r.ok?'buy':'deny');if(r.ok)HUD.say('표본 완성',FC[FAMS[i]],'수액 +250 · 갑각 +4')},esc:()=>UI.close()})}
 function openBoardMenu(hub){const S=Save.data;ensure(S);
  const menu=()=>UI.open({type:'list',title:'군체 사령부 게시판',line:'출정 준비 · 사냥 의뢰 · 군체 계급',npc:'npc_merchant',currency:()=>`${S.resin} 수액`,
   rows:()=>{const ready=camp().bounties.filter(b=>prog(S,b)>=b.need).length;return[{n:'원정 게시판 · 출정 준비',d:'전선과 계약을 정하고 출정합니다.',right:'열기',rc:COL.gold},
    {n:'군체 사냥 의뢰',d:`슬롯 ${slots(S)} · 완료 ${camp().done}회`,right:ready?`${ready}건 수령 가능`:'열기',rc:ready?COL.green:COL.cyan},
    {n:'군체 계급',d:`${rankInfo(S).name} · 점수 ${rankInfo(S).score}`,right:'열기',rc:COL.cyan},
    {n:'돌아가기',d:'군체 허브로 돌아갑니다',right:'닫기'}]},
   count:()=>4,onPick:i=>{if(i===0){UI.close();openExpeditionBoard();return}if(i===1){openBounty(hub,menu);return}if(i===2){openRank(menu);return}UI.close()},esc:()=>UI.close()});
  menu()}

 /* ---------- hub integration ---------- */
 const H=HubScene.prototype;
 const en0=H.enter;
 H.enter=function(){const r=en0.apply(this,arguments);
  try{resolveKinds();Save.data.camp=norm(Save.data.camp);const c=camp();ensure(Save.data);if(!this.npcs.some(n=>n.id==='specimen'))this.npcs.push({id:'specimen',x:592,y:196,r:28,label:'표본관',spr:null});
   this.__bark=null;this.__barkT=rnd(3,6);
   if(c.report&&!c.reportShown){this.__report=c.report;c.reportShown=true;Save.save()}}catch(e){}
  return r};
 const in0=H.interact;
 H.interact=function(id){
  if(id==='board'){Sfx.play('click');return openBoardMenu(this)}
  if(id==='specimen'){Sfx.play('click');return openSpecimens(this)}
  return in0.call(this,id)};
 const up0=H.update;
 H.update=function(dt){
  if(this.__report&&!UI.active){this.t+=dt;G.time+=dt;FX.update(dt);HUD.update(dt);this.__repT=(this.__repT||0)+dt;
   if(this.__repT>.6&&(Input.use()||Input.mclick||Input.hit('Enter')||Input.hit('Space')||Input.hit('Escape')))this.__report=null,this.__repT=0;return}
  const r=up0.call(this,dt);
  try{if(!UI.active){this.__barkT-=dt;if(this.__bark){this.__bark.t-=dt;if(this.__bark.t<=0)this.__bark=null}
    if(this.__barkT<=0){this.__barkT=rnd(7,12);barkPick(this)}}}catch(e){}
  return r};
 const dB0=H.drawBack;
 H.drawBack=function(c){if(dB0)dB0.call(this,c);try{drawSpecimens(c,this.t)}catch(e){}};
 const hud0=H.hud;
 H.hud=function(x){hud0.call(this,x);
  try{const S=Save.data,r=rankInfo(S);
   T(x,`군체 계급 · ${r.name}`,1266,134,{s:14,a:'right',c:COL.gold});T(x,r.next?`점수 ${r.score}/${r.need}`:`점수 ${r.score}`,1266,152,{s:12,a:'right',c:COL.dim,b:false});
   const ready=camp().bounties.filter(b=>prog(S,b)>=b.need).length;if(ready)T(x,`수령 가능한 의뢰 ${ready}건 — 게시판`,1266,172,{s:13,a:'right',c:COL.green});
   if(this.__bark&&!UI.active){const b=this.__bark,n=b.n,px=n.x*SC,py=(n.y-34)*SC,w=Math.min(520,16+b.s.length*15);box(x,Math.round(px-w/2),Math.round(py-22),w,36,{cut:5,bd:FC[b.fam]||COL.gold});T(x,b.s,px,py+2,{s:15,a:'center',c:COL.cream,b:false})}
   if(this.__report&&!UI.active)drawReport(x,this.__report)}catch(e){}};
 /* barks */
 function barkPick(hub){const S=Save.data,p=hub.player,near=hub.npcs.filter(n=>n.alc&&n.alc.prog>=.65&&Math.hypot(n.x-p.x,n.y-p.y)<190);if(!near.length)return;
  const n=near[Math.floor(Math.random()*near.length)],r=rankInfo(S),c=camp(),ready=c.bounties.filter(b=>prog(S,b)>=b.need).length,pr=FAMS.reduce((a,f)=>a+seen(S,typeOf(f,'princess')),0),sup=FAMS.reduce((a,f)=>a+seen(S,typeOf(f,'super')),0),rep=c.report;
  const L={
   research:[pr?`공주 표본이 ${pr}개 모였어요. 혼인비행 연구가 진척 중입니다.`:'공주개미 표본이 필요합니다. 3층 너머에서 찾아보세요.',`지금 계급은 ${r.name}. 다음은 ${r.next||'없음 — 정점입니다'}.`],
   medic:[rep&&!rep.win?'다치셨죠? 무리하지 마세요, 상처는 군체가 기억합니다.':'숨 고르세요. 정원의 향이 상처를 덮어줍니다.','무녀리는 작지만 떼로 물어요. 방심하면 안 됩니다.'],
   merchant:[ready?'의뢰를 마치셨군요! 게시판에서 보상을 받으세요.':'게시판의 사냥 의뢰, 보수가 쏠쏠합니다.',sup?`초대형 병정을 ${sup}마리나 잡으셨다고요? 대단하군요.`:'초대형 병정은 3층 이후에 나타납니다.'],
   nursery:['아이들이 오늘도 힘차게 자라고 있어요.','수개미는 혼인비행이 끝나면 오래 못 삽니다… 그래서 더 빠르죠.'],
   archive:[`표본관에 ${FAMS.filter(f=>famKinds(S,f)>0).length}개 군체가 진열되어 있습니다.`,'기록되지 않은 개미는 존재하지 않은 것과 같습니다.'],
   forge:['갑각 조각이 모이면 더 좋은 장비를 만들어 드리죠.','불개미 독낭은 열에 약합니다. 그걸 노려요.'],
   board:[ready?'수령 가능한 의뢰가 있습니다!':'오늘의 의뢰, 확인하셨나요?'],
   training:['훈련장은 언제든 열려 있습니다.']}[n.id];
  if(!L)return;hub.__bark={n,s:L[Math.floor(Math.random()*L.length)],t:4.2,fam:null}}
 /* specimen domes */
 function drawSpecimens(c,t){const S=Save.data,cx=592,y0=150;
  c.save();c.fillStyle='rgba(20,14,26,.85)';c.beginPath();c.ellipse(cx,y0+52,16,70,0,0,TAU);c.fill();c.strokeStyle='rgba(180,150,110,.6)';c.lineWidth=1;c.stroke();
  FAMS.forEach((f,i)=>{const y=y0+i*24,k=famKinds(S,f),fill=k/FULL(),col=FC[f],done=k>=FULL();
   c.globalAlpha=1;c.fillStyle='#2a2030';c.beginPath();c.ellipse(cx,y+8,11,4,0,0,TAU);c.fill();
   c.globalAlpha=.22+.5*fill;c.fillStyle=k?col:'#3a3040';c.beginPath();c.arc(cx,y+4,9,Math.PI,TAU);c.lineTo(cx+9,y+8);c.lineTo(cx-9,y+8);c.closePath();c.fill();
   c.globalAlpha=.8;c.strokeStyle=done?'#ffd96a':'#c8d8e0';c.stroke();
   if(k){c.globalAlpha=.7+.3*Math.sin(t*3+i);c.fillStyle='#fff';c.fillRect(cx-1,y+1,2,3);const lit=Math.ceil(k/2);for(let j=0;j<lit&&j<5;j++){c.fillStyle=col;c.fillRect(cx-8+j*4,y+6,2,1)}}
   if(done){c.globalAlpha=.9;c.fillStyle='#ffd96a';c.fillRect(cx-3,y-8,6,1);c.fillRect(cx-3,y-10,1,2);c.fillRect(cx+2,y-10,1,2);c.fillRect(cx,y-11,1,3)}});
  c.restore()}
 /* report panel */
 function drawReport(x,r){const w=720,h=400,px=640-w/2,py=150;x.save();x.fillStyle='rgba(6,3,12,.72)';x.fillRect(0,0,1280,720);x.restore();
  box(x,px,py,w,h,{cut:12,bd:r.win?COL.gold:COL.red});
  T(x,r.win?'귀환 보고 · 원정 성공':r.quit?'귀환 보고 · 원정 포기':'귀환 보고 · 원정 실패',640,py+48,{s:28,a:'center',c:r.win?COL.gold:COL.red});
  const m=Math.floor(r.time/60),s=r.time%60;
  const L=[[`도달 층`,`${r.rooms}/7`],[`처치`,`${r.kills}`],[`원정 시간`,`${m}분 ${s}초`],[`획득 수액`,`+${r.resin}`],[`획득 갑각`,`+${r.shards}`],[`난이도`,r.hard?'깊은 둥지':'군체 외곽']];
  L.forEach(([a,b],i)=>{const cx=px+40+(i%2)*340,cy=py+96+Math.floor(i/2)*38;T(x,a,cx,cy,{s:17,c:COL.dim,b:false});T(x,b,cx+300,cy,{s:19,a:'right',c:COL.cream})});
  T(x,'이번 원정에서 새로 처치한 군체 계급',640,py+226,{s:16,a:'center',c:COL.gold});
  const cs=r.castes.slice(0,8).map(c=>Array.isArray(c)?{k:String(c[0]),n:c[1]}:c);if(!cs.length)T(x,'특이 계급 처치 없음',640,py+256,{s:15,a:'center',c:COL.dim,b:false});
  cs.forEach((c,i)=>{const e=ENEMY[c.k],col=e&&e.family?FC[e.family]:COL.cream,cx=px+40+(i%2)*340,cy=py+256+Math.floor(i/2)*26;T(x,`${e?e.name:c.k}`,cx,cy,{s:15,c:col,b:false});T(x,`×${c.n}`,cx+300,cy,{s:15,a:'right',c:COL.cream})});
  T(x,'[E] / 클릭 / Space 로 닫기',640,py+h-18,{s:14,a:'center',c:COL.dim,b:false})}
 /* ---------- run report capture ---------- */
 const R=RunScene.prototype,e0=R.enter;
 R.enter=function(){const r=e0.apply(this,arguments);try{if(!this.training){this.__seen0=JSON.parse(JSON.stringify(Save.data.seen||{}))}}catch(e){}return r};
 const f0=R.finish;
 R.finish=function(win,quit){
  const S=Save.data,was=this.done,r0=S.resin,s0=S.shards;
  const ret=f0.call(this,win,quit);
  try{if(!was&&!this.training&&this.__seen0){const d=[];for(const k of Object.keys(S.seen||{})){const n=seen(S,k)-(this.__seen0[k]||0);if(n>0&&ENEMY[k]&&ENEMY[k].family&&!/_(worker|soldier)$/.test(k))d.push([k,n])}
    d.sort((a,b)=>((ENEMY[b[0]].hp||0)-(ENEMY[a[0]].hp||0)));
    const c=camp();c.report={win:!!win,quit:!!quit,rooms:this.rooms||0,kills:(this.player&&this.player.kills)||0,resin:S.resin-r0,shards:(S.shards||0)-s0,time:Math.round(this.elapsed||0),hard:!!this.hard,front:this.campaign||'origin',castes:d.slice(0,12)};c.reportShown=false;Save.save()}}catch(e){}
  return ret};
 window.__HOME_CMD={version:BUILD,rankInfo,score,ensure,prog,claim,reroll,famKinds,openBounty,openRank,openSpecimens,camp,slots,norm,availableCastes:()=>CK.slice(),state:()=>({rank:rankInfo(Save.data),slots:slots(Save.data),bounties:camp().bounties.length,done:camp().done})};
})();
