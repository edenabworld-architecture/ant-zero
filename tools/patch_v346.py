from pathlib import Path
root=Path(__file__).resolve().parents[1]
p=root/'modules/hive_four_facilities_v346.js'
s=p.read_text(encoding='utf8')
s=s.replace('if(window.__AZ_HIVE_FOUR345)return;', 'if(window.__AZ_HIVE_FOUR346)return;')
s=s.replace('/* ANT//ZERO v30.45 — Four-Facility Hub Command Router', '/* ANT//ZERO v30.46 — Four-Facility Hub Command Router & safe nested navigation')
s=s.replace("const VERSION='30.45-four-facility-command';", "const VERSION='30.46-four-facility-return-navigation';")
s=s.replace("operationDelegations:0,legacyDelegations:0,saveMenuOpens:0,failedDelegations:0", "operationDelegations:0,legacyDelegations:0,saveMenuOpens:0,failedDelegations:0,childReturnByKey:0,childReturnByClick:0")
s=s.replace("const runtime={lastFacility:'expedition',lastRoute:null};", "const runtime={lastFacility:'expedition',lastRoute:null,childReturn:null,focusByRoute:Object.create(null)};")
s=s.replace("const seal=(fn)=>{stats.legacyDelegations++;try{return fn()}catch(e){stats.failedDelegations++;try{console.error('FourFacility legacy owner failure',e)}catch(_){};return false}};", """// A facility may delegate to a deeply nested legacy owner. That owner stays
 // authoritative for purchases, crafting and saves. A separate B/Backspace
 // affordance returns to the originating facility without rerunning the action.
 const seal=(fn)=>{
  stats.legacyDelegations++;
  const origin=runtime.lastRoute==='depot'?'depot':runtime.lastFacility;
  const before=UI.modal;
  runtime.childReturn=origin;
  try{
   const result=fn();
   if(!hub()||!UI.active||UI.modal===before||UI.modal?.__azHubMenu346)runtime.childReturn=null;
   return result;
  }catch(e){
   runtime.childReturn=null;
   stats.failedDelegations++;
   try{console.error('FourFacility legacy owner failure',e)}catch(_){};
   return false;
  }
 };""")
s=s.replace("const show=(title,line,rows,onPick,back=openHome)=>{\n  UI.open({", """const show=(title,line,rows,onPick,back=openHome)=>{
  const origin=runtime.lastRoute;
  runtime.childReturn=null;
  UI.open({""")
s=s.replace("if(i<0||i>=rows.length)return false;\n    return onPick(i);", "if(i<0||i>=rows.length)return false;\n    if(origin)runtime.focusByRoute[origin]=i;\n    return onPick(i);")
s=s.replace("esc:back});\n  return true;", """esc:back,__azHubMenu346:true});
  // Returning from a child screen restores its parent option, rather than
  // snapping to the first row (which can trigger an unintended sortie).
  UI.sel=Math.min(rows.length,Math.max(0,runtime.focusByRoute[origin]||0));
  return true;""")
s=s.replace("function openHome(){\n  if(!hub())return false;\n  stats.homeOpens++;", "function openHome(){\n  if(!hub())return false;\n  runtime.lastRoute='home';\n  stats.homeOpens++;")
s=s.replace(" const API={version:VERSION,facilities:FACILITIES,stationRoute:STATION_ROUTE,stats,runtime,", """ // These hooks are limited to an open legacy child menu while *physically*
 // inside the hub. Other scenes and stand-alone settings retain their owner.
 const canReturn=()=>!!(hub()&&runtime.childReturn&&UI.active&&!UI.modal?.__azHubMenu346);
 function goBackToOrigin(method){
  if(!canReturn())return false;
  const destination=runtime.childReturn;
  runtime.childReturn=null;
  if(method==='key')stats.childReturnByKey++;
  else stats.childReturnByClick++;
  return destination==='depot'?openDepot():openFacility(destination);
 }
 const uiUpdate0=UI.update;
 UI.update=function(dt){
  if(canReturn()){
   const click=Input.mclick&&Input.mx>=1020&&Input.mx<=1262&&Input.my>=4&&Input.my<=56;
   const key=Input.hit('Backspace')||Input.hit('KeyB');
   if(key||click){Input.mclick=false;return goBackToOrigin(key?'key':'click')}
  }
  return uiUpdate0.apply(this,arguments);
 };
 const uiDraw0=UI.draw;
 UI.draw=function(c){
  const result=uiDraw0.apply(this,arguments);
  if(canReturn()){
   c.save();
   box(c,1020,8,242,44,{cut:6,bd:'#9cbfc3',f1:'#1b2931',f2:'#0f1b24'});
   T(c,'[B / ←] 이전 시설',1141,37,{s:17,a:'center',c:'#f1e2c7'});
   c.restore();
  }
  return result;
 };
 const API={version:VERSION,facilities:FACILITIES,stationRoute:STATION_ROUTE,stats,runtime,
  canReturn,goBackToOrigin,""")
s=s.replace("window.__AZ_HIVE_FOUR345=Object.freeze(API);", "window.__AZ_HIVE_FOUR346=Object.freeze(API);")
assert 'const canReturn=' in s and 'const origin=runtime.lastRoute' in s
p.write_text(s,encoding='utf8')
p=root/'PLAY_ANT_ZERO_DIRECTIONAL.html'
s=p.read_text(encoding='utf8')
s=s.replace("'ArrowRight','Tab','F6'", "'ArrowRight','Backspace','Tab','F6'")
assert "'ArrowRight','Backspace','Tab'" in s
p.write_text(s,encoding='utf8')
print('patched',len(s))
