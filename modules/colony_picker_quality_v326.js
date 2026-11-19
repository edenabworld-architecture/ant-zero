/* ANT//ZERO 30.26 — high legibility 23-colony picker.
 * 12 large cards/page, doctrine + reconnaissance filters, unchanged Save.nextTarget.
 */
'use strict';
(()=>{
 if(window.__AZ_PICKER326)return;
 const TARGET=window.__AZ_TARGET200,OPS=window.__AZ_OPERATIONS215,BOARD=window.__AZ_EXPEDITION_BOARD306;
 if(!TARGET||TARGET.keys.length!==23||!BOARD||!OPS)throw Error('ANT//ZERO colony picker prerequisites missing');
 const groups=[{key:'all',name:'전체'},...BOARD.GROUPS.map(({key,name,color})=>({key,name,color}))],
 statuses=[{key:'all',name:'모든 기록'},{key:'new',name:'미정찰'},{key:'open',name:'미정복'},{key:'won',name:'정복 완료'}];
 const state={group:'all',status:'all',page:0,candidate:'none',opens:0,picks:0,saves:0,saveErrors:0};
 const data=id=>TARGET.COLONIES?.[id]||{},profile=id=>OPS.profiles?.[id]||{},
 name=id=>id==='none'?'기본 혼합 군체':data(id).name||id,
 history=id=>(Save.data?.campaignHistory||[]).filter(v=>v?.target===id),
 wins=id=>history(id).filter(v=>v.won).length,
 colour=id=>data(id).color||'#93aebe',style=id=>profile(id).style||(id==='none'?'all':'control'),
 styleName=id=>groups.find(x=>x.key===style(id))?.name||'혼합 전술',
 vis=()=>['none',...TARGET.keys.filter(id=>{
  const w=wins(id),h=history(id).length;
  return (state.group==='all'||style(id)===state.group)&&
   (state.status==='all'||state.status==='new'&&h===0||state.status==='open'&&w===0||state.status==='won'&&w>0);
 })],
 total=()=>Math.max(1,Math.ceil(vis().length/12)),pageItems=()=>vis().slice(state.page*12,state.page*12+12);
 const save=id=>{const S=Save.data,before=S.nextTarget;S.nextTarget=id;
  if(!Save.save()){S.nextTarget=before;state.saveErrors++;HUD.say('원정 선택 저장 실패','#fa9aa2',Save.lastError||'이전 선택을 유지합니다');Sfx.play('deny');return false}
  state.saves++;BOARD.openBoard();return true};
 function open(){state.opens++;state.group='all';state.status='all';state.candidate=TARGET.keys.includes(Save.data?.nextTarget)?Save.data.nextTarget:'none';
  state.page=Math.max(0,vis().indexOf(state.candidate)/12|0);
  UI.open({type:'az_colony326',count:()=>pageItems().length+2,onPick:i=>{
   const ids=pageItems();if(i<ids.length){state.candidate=ids[i];state.picks++;return}
   if(i===ids.length)return save(state.candidate);BOARD.openBoard();
  },esc:()=>BOARD.openBoard()});
 }
 const open0=UI.open;
 UI.open=function(m){if(m?.type==='colony_grid323'){open();return}return open0.apply(this,arguments)};
 // Original picker calls UI.open({type:'colony_grid323'}) inside its own closure;
 // intercept before the old keyboard patch and use the new 12-card layout.
 const jump=(group,status)=>{if(group!==undefined)state.group=group;if(status!==undefined)state.status=status;
  state.page=0;UI.sel=0;Sfx.play('click')};
 function textFit(g,txt,w,sz=16){g.font=`${sz}px ${FONT}`;let v=String(txt);
  while(v.length>2&&g.measureText(v).width>w)v=v.slice(0,-2)+'…';return v;}
 function chip(g,x,y,w,h,label,active,accent){box(g,x,y,w,h,{bd:active?'#f6e5bd':'#526775',f1:active?'#35464c':'#182733',cut:6});
  T(g,label,x+w/2,y+h/2+6,{s:15,a:'center',c:active?'#f8e7c9':accent||'#bdcbd1'});}
 UI.draw_az_colony326=function(g,m){const ids=pageItems(),current=Save.data?.nextTarget||'none',candidate=state.candidate,detail=data(candidate),prof=profile(candidate),chosen=colour(candidate);
  g.fillStyle='rgba(3,6,14,.96)';g.fillRect(0,0,1280,720);
  box(g,25,18,1230,685,{bd:'#a99a72',f1:'#111b29',f2:'#0d1522',cut:12});
  T(g,'침공 대상 · 군체 선택',50,57,{s:30,c:COL.gold});
  T(g,`전체 23군체  |  한 화면 12개  |  선택과 확정을 분리해 오선택 방지`,53,84,{s:15,c:'#a8bdca',b:false});
  T(g,`현재 지정  ${textFit(g,name(current),300)}`,1222,59,{s:16,a:'right',c:'#9cddbc'});
  this.__azFilter326=[];this.__azStatus326=[];
  groups.forEach((a,i)=>{const x=51+i*165,w=155;chip(g,x,104,w,38,`${a.name} ${a.key==='all'?23:TARGET.keys.filter(id=>style(id)===a.key).length}`,
   state.group===a.key,a.color);this.__azFilter326.push({x,y:104,w,h:38,key:a.key})});
  statuses.forEach((a,i)=>{const x=52+i*168;chip(g,x,152,159,36,a.name,state.status===a.key);
   this.__azStatus326.push({x,y:152,w:159,h:36,key:a.key})});
  chip(g,736,152,60,36,'◀',false);chip(g,805,152,60,36,'▶',false);
  T(g,`${state.page+1} / ${total()} 페이지`,941,177,{s:14,c:'#b5cbd0'});
  const top=205,cw=263,ch=83,gapX=14,gapY=11;
  this.rects=[];
  ids.forEach((id,i)=>{const col=i%3,row=Math.floor(i/3),x=50+col*(cw+gapX),y=top+row*(ch+gapY),active=state.candidate===id,hover=this.sel===i,now=current===id,
    f=groups.find(a=>a.key===style(id));
   box(g,x,y,cw,ch,{bd:hover?'#fff1cb':active?'#91e6c8':colour(id),f1:hover?'#2f3042':active?'#193b3a':'#192739',cut:7});
   g.fillStyle=f?.color||'#96aeb9';g.fillRect(x+9,y+12,4,35);
   T(g,textFit(g,name(id),cw-43,19),x+23,y+31,{s:19,c:COL.cream});
   const extra=id==='none'?'혼합 전선 · 고정 표적 없음':`${f?.name||'전술 미상'} · ${wins(id)>0?'정복 '+wins(id)+'회':history(id).length>0?'정찰 '+history(id).length+'회':'미정찰'}`;
   T(g,textFit(g,extra,cw-35,14),x+23,y+58,{s:14,c:'#aabfcb',b:false});
   if(now)T(g,'◆',x+cw-14,y+20,{s:14,a:'right',c:'#94efc1'});
   if(active)T(g,'선택',x+cw-12,y+74,{s:12,a:'right',c:'#9ff3cd'});
   this.rects.push({x,y,w:cw,h:ch,node:id});
  });
  box(g,906,202,317,388,{bd:chosen,f1:'#172738',f2:'#0e1725',cut:10});
  T(g,'선택 군체 · 작전 정보',924,231,{s:18,c:'#c1d6d9'});
  T(g,textFit(g,name(candidate),284,24),923,274,{s:24,c:'#fff0d2'});
  T(g,styleName(candidate),923,303,{s:15,c:chosen});
  T(g,`출정 ${history(candidate).length}회  |  정복 ${wins(candidate)}회`,922,331,{s:14,c:'#a8bfbf',b:false});
  g.strokeStyle='#4d707c';g.beginPath();g.moveTo(925,347);g.lineTo(1203,347);g.stroke();
  T(g,'주요 위협',922,376,{s:15,c:'#f0be9b'});
  const threat=candidate==='none'?'다양한 종족이 섞여 전술이 수시로 변화합니다.':prof.threat||detail.desc||'군체 위협 기록 없음';
  wrap(g,threat,280,16).slice(0,3).forEach((v,i)=>T(g,v,922,404+i*23,{s:16,c:COL.cream,b:false}));
  T(g,'권장 대응',922,488,{s:15,c:'#8bdfc9'});
  const counter=candidate==='none'?'우세 지형과 출현 예고를 확인하세요.':prof.counter||'지형과 적의 예고 공격을 우선 관찰';
  wrap(g,counter,280,16).slice(0,3).forEach((v,i)=>T(g,v,922,514+i*21,{s:15,c:COL.cream,b:false}));
  const idx=ids.length;
  chip(g,906,601,317,46,`이 군체로 확정  ${candidate===current?'(현재 선택)':''}`,this.sel===idx,'#dfc796');
  this.rects[idx]={x:906,y:601,w:317,h:46,action:'confirm'};
  chip(g,906,653,317,34,'변경하지 않고 돌아가기',this.sel===idx+1,'#9bb3c5');
  this.rects[idx+1]={x:906,y:653,w:317,h:34,action:'back'};
  T(g,`표시 ${vis().length-1}/23 · Q/E 전술 탭 · F 정찰 필터 · PgUp/PgDn 페이지 · 방향키/Enter 선택`,51,677,{s:13,c:'#99acb8',b:false});
 };
 const update0=UI.update;
 UI.update=function(dt){if(this.modal?.type!=='az_colony326')return update0.call(this,dt);
  this.t+=dt;const ids=pageItems(),old=this.sel;
  const fs=groups.map(x=>x.key),ix=fs.indexOf(state.group);
  if(Input.hit('KeyQ'))jump(fs[(ix+fs.length-1)%fs.length],undefined);
  if(Input.hit('KeyE'))jump(fs[(ix+1)%fs.length],undefined);
  if(Input.hit('KeyF')){const k=statuses.findIndex(x=>x.key===state.status);jump(undefined,statuses[(k+1)%statuses.length].key)}
  const nextPage=Input.hit('PageDown')||Input.hit('KeyV'),prevPage=Input.hit('PageUp')||Input.hit('KeyC');
  if(nextPage||prevPage){state.page=(state.page+total()+(nextPage?1:-1))%total();this.sel=0}
  if(Input.hit('ArrowLeft')||Input.hit('KeyA'))this.sel=Math.max(0,this.sel-1);
  if(Input.hit('ArrowRight')||Input.hit('KeyD'))this.sel=Math.min(ids.length+1,this.sel+1);
  if(Input.hit('ArrowUp')||Input.hit('KeyW'))this.sel=Math.max(0,this.sel<ids.length?this.sel-3:ids.length-1);
  if(Input.hit('ArrowDown')||Input.hit('KeyS'))this.sel=Math.min(ids.length+1,this.sel+3);
  if(old!==this.sel)Sfx.play('click');
  const within=r=>r&&Input.mx>=r.x&&Input.mx<=r.x+r.w&&Input.my>=r.y&&Input.my<=r.y+r.h;
  if(Input.moved)this.rects.forEach((r,i)=>{if(within(r))this.sel=i});
  if(Input.mclick){
   const gf=this.__azFilter326?.find(within);if(gf){jump(gf.key,undefined);return}
   const sf=this.__azStatus326?.find(within);if(sf){jump(undefined,sf.key);return}
   if(within({x:736,y:152,w:60,h:36})){state.page=(state.page+total()-1)%total();this.sel=0;return}
   if(within({x:805,y:152,w:60,h:36})){state.page=(state.page+1)%total();this.sel=0;return}
   const i=this.rects.findIndex(within);if(i>=0){this.sel=i;this.pick(i);return}
  }
  if(Input.hit('Enter')||Input.hit('Space'))this.pick(this.sel);
  if(Input.hit('Escape'))BOARD.openBoard();
 };
 window.__AZ_PICKER326={version:'30.26-colony-selection',state,vis,total,pageItems,open};
})();
