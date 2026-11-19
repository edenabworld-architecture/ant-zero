'use strict';
/* ANT//ZERO v7.0 — Illustrated colony cutaway (art candidate, NOT approved GOLD).
 * A separate, optional interactive headquarters view: it never replaces the
 * top-down collision map, station sprites, NPC movement, or authoritative UI.
 * B opens / closes; arrows or W/S navigate; Enter/E invokes existing station;
 * mouse/touch hits illustration pins or the station list.
 * The illustrated cross-section is a conceptual diagram, not a navmesh.
 */
const AZHiveCutaway70=(()=>{
 const PATH='assets/hive/colony_cutaway_candidate_v70.png';
 const SRC=[640,360], FRAME={x:22,y:108,w:956,h:538};
 const ids=[
  {id:'home',     name:'나의 둥지',  sub:'군체 지휘부 · 본부 건설', x:106,y:65, col:'#ffd48d'},
  {id:'nursery',  name:'보육실',    sub:'알 · 고치 · 친위대 육성', x:423,y:72, col:'#f2baaa'},
  {id:'research', name:'연구실',    sub:'DNA · 영구 연구', x:129,y:147,col:'#b893f7'},
  {id:'board',    name:'원정 게시판',sub:'전선 · 계약 · 원정 선택',x:290,y:163,col:'#eacb84'},
  {id:'merchant', name:'상점',      sub:'재화 · 보급 · 거래', x:537,y:148,col:'#ffe1a4'},
  {id:'forge',    name:'갑각 대장간',sub:'무기 · 갑각 · 제작', x:92,y:257,col:'#ffb074'},
  {id:'entrance', name:'원정 입구', sub:'던전 진입 · 출정', x:242,y:258,col:'#82dfff'},
  {id:'training', name:'훈련장',    sub:'무기·전투 연습', x:323,y:302,col:'#91a9fb'},
  {id:'archive',  name:'기록 보관소',sub:'도감 · 전투 기록', x:420,y:253,col:'#d8c3ff'},
  {id:'medic',    name:'의무 개미', sub:'치료 · 해독 · 회복', x:548,y:272,col:'#a9efc5'}
 ];
 const state={open:false,selected:0,loaded:false,failed:false,opens:0,closes:0,activations:0,
  renders:0,loadErrors:0,keyboardNav:0,mouseNav:0,runNav:0,uiAtOpen:false};
 const img=new Image();img.onload=()=>{state.loaded=img.naturalWidth===SRC[0]&&img.naturalHeight===SRC[1];if(!state.loaded){state.failed=true;state.loadErrors++}};
 img.onerror=()=>{state.failed=true;state.loadErrors++};img.src=PATH;
 let hub=null;let pulse=0;let reportMsg='';let reportT=0;
 const rect=(c,x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
 const text=(c,t,x,y,size,color,weight='normal',align='left')=>{
  c.font=`${weight} ${size}px 'Do Hyeon','Noto Sans KR',sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y);
 };
 function roundRect(c,x,y,w,h,r,fill,stroke){
  c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}
 }
 function open(s){
  if(!s||!(s instanceof HubScene)||UI.active)return false;
  hub=s;state.open=true;state.opens++;state.uiAtOpen=false;
  return true;
 }
 function close(){if(!state.open)return false;state.open=false;state.closes++;return true}
 function toggle(s){return state.open?close():open(s)}
 function activate(index){
  if(!state.open||!hub||!(hub instanceof HubScene))return false;
  const d=ids[index];if(!d)return false;
  state.selected=index;close();state.activations++;
  if(d.id==='entrance')state.runNav++;
  // Go through the authoritative existing interaction dispatcher; do not
  // duplicate purchase, saving, unlock, or combat-entry logic here.
  try{hub.interact(d.id);return true}
  catch(err){reportMsg='시설 연결 오류: '+String(err).slice(0,65);reportT=performance.now()+3500;return false}
 }
 function hitArt(mx,my){
  let best=-1,bestDist=999;
  for(let i=0;i<ids.length;i++){
   const p=ids[i],x=FRAME.x+p.x*FRAME.w/SRC[0],y=FRAME.y+p.y*FRAME.h/SRC[1];
   const d=Math.hypot(mx-x,my-y);
   if(d<23&&d<bestDist){best=i;bestDist=d}
  }return best;
 }
 function update(s,dt){
  if(!state.open)return false;
  pulse+=Math.min(.06,dt||0); // No background allocations.
  if(UI.active){close();return true}
  if(Input.hit('KeyB')||Input.hit('Escape')){close();return true}
  if(Input.hit('ArrowUp')||Input.hit('KeyW')||Input.hit('ArrowLeft')||Input.hit('KeyA')){
   state.selected=(state.selected+ids.length-1)%ids.length;state.keyboardNav++;
  }else if(Input.hit('ArrowDown')||Input.hit('KeyS')||Input.hit('ArrowRight')||Input.hit('KeyD')){
   state.selected=(state.selected+1)%ids.length;state.keyboardNav++;
  }
  if(Input.hit('KeyE')||Input.hit('Enter')||Input.hit('Space')){activate(state.selected);return true}
  if(Input.mclick){
   const x=Input.mx,y=Input.my;
   if(x>1180&&y>42&&y<96){close();Input.mclick=false;return true}
   const spot=hitArt(x,y);
   if(spot>=0){
    if(state.selected===spot)activate(spot);else{state.selected=spot;state.mouseNav++}
    Input.mclick=false;return true;
   }
   const sx=1001,sy=162,step=46;
   if(x>=sx&&x<1257&&y>=sy&&y<sy+ids.length*step){
    const i=Math.floor((y-sy)/step);if(i>=0&&i<ids.length){activate(i);Input.mclick=false;return true}
   }
   if(x>=1000&&y>=635&&y<694){activate(state.selected);Input.mclick=false;return true}
  }
  // Freeze regular hub locomotion, NPC interactions, save shortcuts while
  // the full-screen illustrated overview owns the input.
  return true;
 }
 function draw(c){
  if(!state.open)return;state.renders++;
  c.save();c.imageSmoothingEnabled=false;
  rect(c,0,0,1280,720,'rgba(4,7,13,.98)');
  const g=c.createLinearGradient(0,0,1280,720);g.addColorStop(0,'rgba(37,20,49,.55)');g.addColorStop(.55,'rgba(13,31,43,.3)');g.addColorStop(1,'rgba(24,13,38,.8)');rect(c,0,0,1280,720,g);
  rect(c,0,0,1280,99,'#0b0d17');rect(c,0,98,1280,2,'#785973');
  text(c,'ANT // ZERO',24,38,28,'#f2dfc6','bold');
  text(c,'제0군체 · 군체 입체도',248,39,25,'#f8d9ab','bold');
  text(c,'지하 군체의 시설을 선택하여 실제 게임 기능으로 이동합니다',24,78,16,'#b9aec6');
  roundRect(c,1167,26,91,54,9,'#251d2b','#c49a80');text(c,'B 닫기',1212,53,19,'#ffe2b8','bold','center');
  roundRect(c,15,102,968,550,8,'#0e1020','#655173');
  if(state.loaded)c.drawImage(img,FRAME.x,FRAME.y,FRAME.w,FRAME.h);
  else{rect(c,FRAME.x,FRAME.y,FRAME.w,FRAME.h,'#111a24');text(c,state.failed?'군체 원화 파일 로딩 실패':'군체 원화 불러오는 중…',FRAME.x+FRAME.w/2,FRAME.y+FRAME.h/2,24,'#ffcfb8','bold','center')}
  // low-opacity dimension lines imply an annotated cross-section, not a
  // collision-accurate minimap. Only a few highlights, to preserve artwork.
  for(let i=0;i<ids.length;i++){
   const d=ids[i],x=FRAME.x+d.x*FRAME.w/640,y=FRAME.y+d.y*FRAME.h/360;
   const chosen=i===state.selected,r=chosen?15:9;
   c.save();c.globalAlpha=chosen?.95:.68;
   c.beginPath();c.arc(x,y,r+3,0,Math.PI*2);c.fillStyle='rgba(10,8,25,.65)';c.fill();
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.lineWidth=chosen?3:2;c.strokeStyle=d.col;c.stroke();
   const glint=chosen?0.72+0.28*Math.sin(pulse*3):.32;
   c.globalAlpha=glint;c.beginPath();c.arc(x,y,chosen?5:3,0,Math.PI*2);c.fillStyle=d.col;c.fill();
   if(chosen){
    const yy=y-30;roundRect(c,x-74,yy-12,148,25,6,'rgba(12,11,23,.94)',d.col);
    text(c,d.name,x,yy,15,'#fff5db','bold','center');
   }
   c.restore();
  }
  roundRect(c,994,102,274,555,9,'#0e121c','#625578');
  text(c,'군체 시설 선택',1011,133,23,'#f4dcc5','bold');
  text(c,'방향키 · 선택 / E · 진입',1012,153,13,'#a9b5c7');
  const sy=162,step=46;
  for(let i=0;i<ids.length;i++){
   const d=ids[i],y=sy+i*step,sel=i===state.selected;
   roundRect(c,1002,y,255,42,5,sel?'#343042':'#1c202a',sel?'#e1b577':'#353845');
   rect(c,1007,y+8,3,26,d.col);
   text(c,`${i+1}`.padStart(2,'0'),1019,y+14,12,d.col,'bold');
   text(c,d.name,1046,y+15,17,sel?'#fff5e8':'#dbdce1',sel?'bold':'normal');
   text(c,d.sub,1046,y+33,12,sel?'#d8c0ab':'#a4a5b4');
  }
  // Dynamic game data, never baked into the image.
  const st=Save?.data, res=st?.resin||0, squad=(st?.loadout||[]).length;
  roundRect(c,21,658,957,47,7,'rgba(10,13,22,.97)','#5b4866');
  text(c,`수액 ${res}  ·  친위대 ${squad}기  ·  본부 시설 ${window.__AZ_HIVE_V41?.levels?.()||0}/9`,35,677,17,'#efd9ae');
  text(c,'원화 후보 · 탑다운 충돌 맵과 별개의 군체 단면도 · 미술 승인 전',968,697,12,'#b1b3c9','normal','right');
  roundRect(c,998,664,263,42,7,'#744a65','#e7a9a0');
  text(c,'[E] 선택한 시설로 이동',1130,685,18,'#fff3dc','bold','center');
  if(reportT>performance.now())text(c,reportMsg,20,89,15,'#ffafaf');
  c.restore();
 }
 const update0=HubScene.prototype.update,hud0=HubScene.prototype.hud;
 HubScene.prototype.update=function(dt){
  if(state.open){update(this,dt);return}
  if(Input.hit('KeyB')&&!UI.active){open(this);return}
  return update0.apply(this,arguments);
 };
 HubScene.prototype.hud=function(c){const r=hud0.apply(this,arguments);
  if(!state.open&&!UI.active){
   c.save();roundRect(c,18,108,168,24,5,'rgba(12,15,27,.91)','#75617c');text(c,'[B] 군체 입체도',27,125,14,'#eed7b5','bold');c.restore();
  }
  if(state.open)draw(c);return r;
 };
 const api={version:'7.0',state,spots:ids,open,close,toggle,activate,draw,hitArt};
 window.__AZ_HIVE_CUTAWAY70=api;return api;
})();
