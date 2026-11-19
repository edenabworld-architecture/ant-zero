/* ANT//ZERO v30.23 — spatial seeded route and direct colony selector.
   Nodes continue to use the authoritative stage/save schema.  This is a
   branching spatial route map, NOT a claim of Isaac-equivalent door traversal. */
'use strict';
(()=>{
 if(window.__AZ_SPATIAL_ROUTE323)return;
 const version='30.24-spatial-map-colony-grid',originalGen=genMap;
 const counts={maps:0,gridOpens:0,gridSelections:0,saveFailures:0,routeOpens:0};
 const rng=s=>{let a=s>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
 const sig=map=>map.layers.map(L=>L.map(n=>`${n.id}:${n.layer}:${n.gridX},${n.gridY}:${n.type}:${n.next.join('.')}`).join('|')).join('/');
 function spatialize(map,seed){
  const R=rng((Number(seed)||0)^0x5c7a9e13),L=map.layers;
  // Retain original 7-chapter boss and secret contract, while varying each route's topology.
  const ys=[[3],[1,5],[0,3,6],[3],[0,3,6,7],[1,5],[3]];
  const offsets=[0,0,0,0,0,0,0];
  // Room positions now vary with the run seed, independently of the encounter seeds.
  // Preserve row ordering and minimum spacing for selectable hit targets.
  for(let li=0;li<7;li++) offsets[li]=Math.floor(R()*3)-1;
  for(let li=0;li<L.length;li++)for(let j=0;j<L[li].length;j++){
   const n=L[li][j];n.gridX=li*2+1;
   n.gridY=Math.max(0,Math.min(8,(ys[li][j]!==undefined?ys[li][j]:7)+offsets[li]));
   // Preserve legacy stage index, biome, loot and checkpoint seed.
   n.mapSymbol=n.type==='secret'?'?':n.type==='midboss'?'♛':n.type==='boss'?'♛':undefined;
  }
  // Rewire ordinary links deterministically.  No dead ends, all nodes reachable,
  // always one guardian gate and one final queen path.
  for(let li=0;li<L.length-1;li++){
   const A=L[li],B=L[li+1].filter(n=>n.type!=='secret');
   for(const a of A){
    if(a.secret){a.next=[B[Math.floor(R()*B.length)].id];continue}
    const sorted=B.map(b=>({b,dist:Math.abs(a.gridY-b.gridY)+R()*3})).sort((u,v)=>u.dist-v.dist);
    a.next=sorted.slice(0,Math.min(sorted.length,R()<.54?2:1)).map(v=>v.b.id);
   }
   for(const b of B)if(!A.some(a=>a.next.includes(b.id))){
    const a=A.filter(n=>!n.secret).sort((u,v)=>Math.abs(u.gridY-b.gridY)-Math.abs(v.gridY-b.gridY))[0];if(a)a.next.push(b.id);
   }
  }
  const secret=L[4]?.find(n=>n.secret);if(secret){
   const gate=L[3][0];if(gate&&!gate.next.includes(secret.id))gate.next.push(secret.id);
   secret.next=[L[5][Math.min(1,L[5].length-1)].id];
  }
  return map;
 }
 genMap=function(hard,seed){const map=spatialize(originalGen(hard,seed),seed);counts.maps++;return map};
 // Resumed checkpoints created by earlier versions never have to regenerate
 // their route data.  Use their stored connections and stable display coordinates.
 const coords=map=>{
  if(map.layers[0]?.[0]?.gridX!==undefined)return;
  const L=map.layers,ys=[[3],[1,5],[0,3,6],[3],[0,3,6,7],[1,5],[3]];
  L.forEach((nodes,li)=>nodes.forEach((n,j)=>{
   n.gridX=li*2+1;n.gridY=ys[li]?.[j]??7;
  }));
 };
 const TARGET=window.__AZ_TARGET200,OPS=window.__AZ_OPERATIONS215,BOARD=window.__AZ_EXPEDITION_BOARD306;
 const GROUPS=BOARD?.GROUPS||[];
 if(!TARGET||!BOARD||!OPS)throw Error('v323 requires expedition board and target registry');
 const targetName=id=>id==='none'?'기본 혼합 전선':TARGET.COLONIES?.[id]?.name||id;
 const threat=id=>OPS.profiles?.[id]?.threat||TARGET.COLONIES?.[id]?.desc||'혼합 적군';
 const counter=id=>OPS.profiles?.[id]?.counter||'공격 예고와 우회 경로 확인';
 const family=id=>OPS.profiles?.[id]?.style||'control';
 const recent=id=>(Save.data?.campaignHistory||[]).filter(v=>v?.target===id);
 const wins=id=>recent(id).filter(v=>v.won).length;
 const saves=()=>Save.data;
 let category='all',candidate='none';
 const visible=()=>['none',...TARGET.keys.filter(id=>category==='all'||family(id)===category)];
 const groupCount=k=>TARGET.keys.filter(id=>family(id)===k).length;
 const marks=()=>visible().length;
 function changeTarget(id){const old=saves().nextTarget;saves().nextTarget=id;if(!Save.save()){
  saves().nextTarget=old;counts.saveFailures++;HUD.say('군체 저장 실패','#ff9696',Save.lastError||'이전 군체 선택을 유지합니다');return false;
  }counts.gridSelections++;return true}
 function pickGrid(){counts.gridOpens++;candidate=TARGET.keys.includes(saves().nextTarget)?saves().nextTarget:'none';category='all';
  UI.open({type:'colony_grid323',count:()=>marks()+2,onPick:(i)=>{
    const v=visible();if(i<v.length){candidate=v[i];return}
    if(i===v.length){if(changeTarget(candidate)){BOARD.openBoard()}return}
    BOARD.openBoard();
   },esc:()=>BOARD.openBoard()});
 }
 function button(g,x,y,w,h,txt,col,active){box(g,x,y,w,h,{bd:active?'#fff0cd':col,f1:active?'#322944':'#171b28',cut:7});
  T(g,txt,x+w/2,y+h/2+6,{s:15,a:'center',c:active?'#fff0cd':col});}
 UI.draw_colony_grid323=function(g){
  const all=visible(),cur=TARGET.keys.includes(saves().nextTarget)?saves().nextTarget:'none';
  g.fillStyle='rgba(2,5,12,.92)';g.fillRect(0,0,1280,720);
  box(g,25,20,1230,675,{bd:'#a99a72',f1:'#161d2b',f2:'#101321',cut:14});
  T(g,'원정 대상 군체 선택',51,63,{s:30,c:COL.gold});
  T(g,'23개 군체 · 전술별 필터 · 정보 미리보기 후 확정 · Esc 뒤로',52,89,{s:14,c:COL.dim,b:false});
  T(g,`현재 표적  ${targetName(cur)}`,1221,62,{s:15,a:'right',c:'#94dfbe'});
  const filters=[{key:'all',label:'전체 23'},...GROUPS.map(a=>({key:a.key,label:`${a.name} ${groupCount(a.key)}`}))];
  for(let i=0;i<filters.length;i++){const f=filters[i],x=53+i*166;
   button(g,x,111,157,39,f.label,GROUPS.find(z=>z.key===f.key)?.color||'#bbb3a2',category===f.key);
   // Category buttons are clicked directly; they do not steal keyboard indices.
  }
  this.rects=all.map(()=>({x:-10000,y:-10000,w:0,h:0}));
  const cardW=160,cardH=78;
  all.forEach((id,i)=>{
   const row=Math.floor(i/5),col=i%5,x=53+col*169,y=171+row*85,c=TARGET.COLONIES?.[id],selected=candidate===id,active=this.sel===i,current=cur===id;
   const bd=active?'#fff1cb':selected?'#9de5cb':c?.color||'#667580';
   box(g,x,y,cardW,cardH,{bd,f1:active?'#352944':selected?'#193a3d':'#1b2331',cut:7});
   const label=targetName(id),short=label.length>11?label.slice(0,10)+'…':label;
   T(g,short,x+12,y+28,{s:16,c:COL.cream});
   const description=id==='none'?'전선 혼합':(wins(id)?`정복 ${wins(id)}회`:recent(id).length?`정찰 ${recent(id).length}회`:'미정찰');
   T(g,description,x+12,y+53,{s:13,c:current?'#8fdfbd':COL.dim,b:false});
   if(id!=='none'){const gr=GROUPS.find(z=>z.key===family(id));g.fillStyle=gr?.color||'#8d9faf';g.fillRect(x+cardW-12,y+9,4,27)}
   if(current)T(g,'◆',x+cardW-13,y+53,{s:14,a:'right',c:'#87edbb'});
   this.rects[i]={x,y,w:cardW,h:cardH,off:false,node:id};
  });
  const dx=914,dy=172,dw=306,chosen=TARGET.COLONIES?.[candidate],group=GROUPS.find(z=>z.key===family(candidate));
  box(g,dx,dy,dw,416,{bd:chosen?.color||'#92bdbc',f1:'#192334',f2:'#111824',cut:10});
  T(g,'선택 미리보기',dx+18,dy+30,{s:17,c:'#bbd2e1'});
  T(g,`${wins(candidate)}회 정복 · ${recent(candidate).length}회 정찰`,dx+dw-18,dy+29,{s:12,a:'right',c:'#b8cfba',b:false});
  T(g,targetName(candidate),dx+18,dy+71,{s:22,c:COL.cream});
  T(g,group?.name||'혼합 군체',dx+18,dy+103,{s:15,c:group?.color||COL.cyan});
  T(g,'주요 위협',dx+18,dy+147,{s:14,c:'#eac59a'});
  wrap(g,candidate==='none'?'지역의 여러 개미 종족이 섞인 혼합 원정':threat(candidate),dw-36,15).slice(0,3).forEach((v,j)=>T(g,v,dx+18,dy+172+j*21,{s:15,c:COL.cream,b:false}));
  T(g,'추천 대응',dx+18,dy+249,{s:14,c:'#90e2ce'});
  wrap(g,candidate==='none'?'정예 예고와 보상 분기를 확인하세요':counter(candidate),dw-36,15).slice(0,4).forEach((v,j)=>T(g,v,dx+18,dy+275+j*21,{s:15,c:COL.cream,b:false}));
  const actionY=602,idx=all.length;
  button(g,914,actionY,306,43,'이 군체로 확정',COL.gold,this.sel===idx);
  this.rects[idx]={x:914,y:actionY,w:306,h:43};
  button(g,914,655,306,29,'변경 없이 돌아가기','#9dabb7',this.sel===idx+1);
  this.rects[idx+1]={x:914,y:655,w:306,h:29};
  T(g,`표시 ${all.length-1}/23군체  ·  방향키/Enter 선택  ·  Q/E 필터  ·  ◆ 현재 표적`,52,675,{s:13,c:COL.dim,b:false});
 };
 const update0=UI.update;
 UI.update=function(dt){if(this.modal?.type!=='colony_grid323')return update0.call(this,dt);
  this.t+=dt;const ids=visible(),total=ids.length+2;
  const previousFilter=Input.hit('KeyQ'),nextFilter=Input.hit('KeyE');
  if(previousFilter||nextFilter){
    const fs=['all',...GROUPS.map(z=>z.key)],delta=previousFilter?-1:1;
    category=fs[(fs.indexOf(category)+fs.length+delta)%fs.length];this.sel=0;
  }
  if(Input.hit('ArrowLeft')||Input.hit('KeyA'))this.sel=this.sel<ids.length?Math.max(0,this.sel-1):Math.max(0,ids.length-1);
  if(Input.hit('ArrowRight')||Input.hit('KeyD'))this.sel=Math.min(total-1,this.sel+1);
  if(Input.hit('ArrowUp')||Input.hit('KeyW'))this.sel=Math.max(0,this.sel<ids.length?this.sel-5:ids.length-1);
  if(Input.hit('ArrowDown')||Input.hit('KeyS'))this.sel=Math.min(total-1,this.sel+5);
  for(let i=0;i<this.rects.length;i++){const r=this.rects[i];if(r.hover!==false&&Input.moved&&Input.mx>=r.x&&Input.mx<=r.x+r.w&&Input.my>=r.y&&Input.my<=r.y+r.h)this.sel=i}
  if(Input.hit('Enter')||Input.hit('Space'))this.pick(this.sel);
  else if(Input.mclick){
    let found=false;for(let i=0;i<this.rects.length;i++){
     const r=this.rects[i];if(Input.mx>=r.x&&Input.mx<=r.x+r.w&&Input.my>=r.y&&Input.my<=r.y+r.h){this.sel=i;this.pick(i);found=true;break}
    }
    if(!found&&Input.my>=111&&Input.my<=150){const i=Math.floor((Input.mx-53)/166),fs=['all',...GROUPS.map(g=>g.key)];if(i>=0&&i<fs.length&&Input.mx>=53+i*166&&Input.mx<=53+i*166+157){category=fs[i];this.sel=0}}
  }
  if(Input.hit('Escape'))BOARD.openBoard();
 };
 // Install on the existing authoritative board action without changing its save schema.
 const originalBoard=BOARD.openBoard;
 const openBoard0=UI.open;
 UI.open=function(modal){
  if(modal?.type==='expboard'){
   const previous=modal.onPick;modal.onPick=function(i,r){if(i===1)return pickGrid();return previous(i,r)};
  }
  return openBoard0.call(this,modal);
 };
 // Complete redraw of the spatial map with seeded corridors and legible route preview.
 UI.draw_map=function(g,m){
  coords(m.map);counts.routeOpens++;
  g.fillStyle='rgba(3,6,13,.87)';g.fillRect(0,0,1280,720);
  box(g,35,26,1210,666,{bd:'#9c926e',f1:'#141c29',f2:'#101421',cut:12});
  T(g,'개미굴 탐사 지도',66,71,{s:31,c:COL.gold});
  T(g,'원정 시드별 공간 배치·연결 변경  ·  밝은 방만 진입 가능  ·  Enter / 클릭',67,101,{s:14,c:COL.dim,b:false});
  const pos=n=>({x:150+n.gridX*65,y:170+n.gridY*53});
  const reach=m.reach();
  for(const layer of m.map.layers)for(const n of layer)for(const id of n.next){const to=m.map.byId[id];if(!to||((n.secret||to.secret)&&!m.secretUnlocked))continue;
   const a=pos(n),b=pos(to),active=n.id===m.cur?.id||n.visited&&to.visited;
   g.save();g.lineWidth=active?4:2;g.strokeStyle=active?'#f9d593':'#647786';if(!active)g.setLineDash([5,7]);
   // An orthogonal hallway, rather than the old diagonal stage line.
   const mid=(a.x+b.x)/2;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(mid,a.y);g.lineTo(mid,b.y);g.lineTo(b.x,b.y);g.stroke();g.restore();
  }
  this.rects=reach.map(n=>{const p=pos(n);return{x:p.x-28,y:p.y-28,w:56,h:56,node:n}});
  const types={combat:'전투',elite:'정예',relic:'유물',rest:'회복',shop:'상점',event:'사건',secret:'비밀',midboss:'수호자',boss:'여왕'};
  for(const L of m.map.layers)for(const n of L){if(n.secret&&!m.secretUnlocked)continue;
   const p=pos(n),available=reach.some(r=>r.id===n.id),selected=reach[this.sel]?.id===n.id,current=m.cur?.id===n.id,cc=ROOMS[n.type]?.c||'#d4ac82';
   g.save();g.globalAlpha=n.visited&&!current?.5:available||current?1:.62;
   box(g,p.x-25,p.y-24,50,48,{bd:selected?'#fff6cc':current?'#ffd56e':cc,f1:selected?'#3b2a3e':'#192636',cut:7});
   g.drawImage(rune(n.type,cc),p.x-13,p.y-13,26,26);g.restore();
   if(current)T(g,'현재',p.x,p.y+39,{s:13,a:'center',c:'#ffd98f'});
   else if(n.visited)T(g,'✓',p.x,p.y+37,{s:15,a:'center',c:'#8bdbb3'});
   else if(selected)T(g,'선택',p.x,p.y+37,{s:13,a:'center',c:'#fff5d8'});
  }
  const n=reach[this.sel];
  box(g,149,622,979,59,{bd:n?(ROOMS[n.type]?.c||'#d4b78f'):'#687b82',f1:'#182337',cut:8});
  if(n){const type=types[n.type]||n.type;
   T(g,`${n.layer+1}층  ·  ${type}`,175,645,{s:19,c:COL.cream});
   const desc=n.type==='boss'?'여왕 전투 · 최종 관문':n.type==='midboss'?'수호자 전투 · 고유 공격 예고':n.type==='elite'?'위험도 높음 · DNA와 상위 보상':n.type==='rest'?'회복 및 재정비':n.type==='relic'?'유물·강화':n.type==='secret'?'생태 단서로 열리는 숨은 보물방':n.type==='event'?'지역 사건':n.type==='shop'?'장비·유물 상점':'전투와 전술 성장';
   T(g,desc,480,646,{s:16,c:'#b5ccd1',b:false});
   T(g,'Enter  /  클릭 → 입장',1100,648,{s:15,a:'right',c:'#e5c993'});
  }else T(g,'이동 가능한 방이 없습니다',175,650,{s:17,c:COL.dim});
  T(g,'■ 현재  □ 선택 가능  ✓ 방문  ·  7구역 진행형 원정 (자유 문 이동/역주행은 추후 구현)',79,598,{s:13,c:'#b3c0b6',b:false});
 };
 window.__AZ_SPATIAL_ROUTE323={version,counts,spatialize,sig,openPicker:pickGrid,visible,category:()=>category,selected:()=>candidate};
 if(window.AZ)window.AZ.version=version;
})();
