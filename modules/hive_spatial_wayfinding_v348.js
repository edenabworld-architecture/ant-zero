'use strict';
/* ANT//ZERO v30.48 — source-locked physical four-facility hub access.
 * Uses the original Claude cutaway's walk mask, 9 rooms, existing room props,
 * lights, player/worker sprites and UI owners. Adds NO replacement artwork,
 * hidden teleportation, save fields, artificial unlocks or duplicate shops.
 * Physical route guidance only appears when requested with F while in the hub.
 */
(()=>{
 if(window.__AZ_HIVE_SPATIAL348)return;
 const NEST=window.__AZ_HUB_NEST260;
 const FOUR=window.__AZ_HIVE_FOUR346;
 if(!NEST||!FOUR||typeof HubScene!=='function')throw Error('v30.48 requires Claude cutaway and Four Facilities');
 const VERSION='30.48-source-locked-spatial-facilities';
 const WIDTH=640,HEIGHT=360,STEP=2,GW=WIDTH/STEP,GH=HEIGHT/STEP;
 const FACILITIES=Object.freeze([
  {id:'expedition',room:'board',name:'원정 작전실',color:'#ebc688'},
  {id:'research',room:'research',name:'형질 연구실',color:'#a9d0d4'},
  {id:'brood',room:'nursery',name:'친위 번식실',color:'#e8b6c0'},
  {id:'archive',room:'archive',name:'기록 표본실',color:'#b8a8e8'}
 ]);
 const byRoom=Object.fromEntries(FACILITIES.map(f=>[f.room,f]));
 const byId=Object.fromEntries(FACILITIES.map(f=>[f.id,f]));
 const stats={sceneEntries:0,anchorRefresh:0,pathsBuilt:0,pathNodes:0,unreachable:0,locked:0,
  keyboardCycles:0,liveDraws:0,saveWrites:0,originalAssetChanges:0,routeInteractions:0};
 const state={selected:-1,route:null,routeKey:'',lastStart:null,lastRoom:null,everEntered:false};
 const validWalk=(n,x,y,r=0)=>{
  if(!n||!n.walk||x<r||y<r||x>=WIDTH-r||y>=HEIGHT-r)return false;
  const ix=Math.round(x),iy=Math.round(y),W=n.walk;
  return W[iy*WIDTH+ix]===1&&W[iy*WIDTH+ix-r]===1&&W[iy*WIDTH+ix+r]===1&&
   W[(iy-r)*WIDTH+ix]===1&&W[(iy+r)*WIDTH+ix]===1;
 };
 function anchor(hub,id){
  const f=byId[id];if(!f||!hub?._nest?.walk)return null;
  const rm=NEST.rooms.find(r=>r.id===f.room);
  const npc=hub.npcs?.find(n=>n.id===f.room);
  if(!rm||!npc||!NEST.showAll&&!window.__AZ_QUEEN_NEST261?.roomOpen?.(f.room)&&rm.t>0)return null;
  return {id,room:rm,npc,x:npc.x,y:npc.y};
 }
 const nodeIndex=(x,y)=>y*GW+x;
 function sampleNearest(n,x,y){
  const tx=Math.min(GW-1,Math.max(0,Math.floor(x/STEP))),ty=Math.min(GH-1,Math.max(0,Math.floor(y/STEP)));
  for(let radius=0;radius<=14;radius++){
   for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){
    if(radius&&Math.max(Math.abs(dx),Math.abs(dy))!==radius)continue;
    const xx=tx+dx,yy=ty+dy,px=xx*STEP+1,py=yy*STEP+1;
    if(xx<0||yy<0||xx>=GW||yy>=GH||!validWalk(n,px,py,2))continue;
    return {x:xx,y:yy,index:nodeIndex(xx,yy)};
   }
  }
  return null;
 }
 const DELTAS=[[1,0],[-1,0],[0,1],[0,-1]];
 /* Breadth-first search on the AUTHORITATIVE cutaway's 1-bit walkable mask.
    Never cuts through locked rooms, unsafe corners, solid earth or background art. */
 function findRoute(hub,id,from=hub?.player){
  const n=hub?._nest,at=anchor(hub,id);
  if(!n?.walk||!at||!from)return null;
  const start=sampleNearest(n,from.x,from.y),end=sampleNearest(n,at.x,at.y);
  if(!start||!end)return null;
  const size=GW*GH,parent=new Int32Array(size);parent.fill(-1);
  const queue=new Int32Array(size);
  let head=0,tail=0,found=false;queue[tail++]=start.index;parent[start.index]=start.index;
  while(head<tail){
   const pos=queue[head++];if(pos===end.index){found=true;break;}
   const x=pos%GW,y=(pos/GW)|0;
   for(const [dx,dy] of DELTAS){
    const xx=x+dx,yy=y+dy;
    if(xx<0||yy<0||xx>=GW||yy>=GH)continue;
    const ni=nodeIndex(xx,yy);
    if(parent[ni]!==-1||!validWalk(n,xx*STEP+1,yy*STEP+1,2))continue;
    parent[ni]=pos;queue[tail++]=ni;
   }
  }
  stats.pathsBuilt++;
  if(!found){stats.unreachable++;return null;}
  const reverse=[];for(let pos=end.index;;pos=parent[pos]){
   reverse.push({x:(pos%GW)*STEP+1,y:((pos/GW)|0)*STEP+1});
   if(pos===start.index)break;
  }
  reverse.reverse();stats.pathNodes+=reverse.length;
  // Waypoints are sparse, but include corners: no drawing every ground cell.
  const points=[];
  for(let i=0;i<reverse.length;i++){
   const a=reverse[i],p=reverse[i-1],q=reverse[i+1];
   const corner=p&&q&&(a.x-p.x!==q.x-a.x||a.y-p.y!==q.y-a.y);
   if(i===0||i===reverse.length-1||corner||i%7===0)points.push(a);
  }
  return {id,room:at.room.id,length:reverse.length*STEP,points,origin:{x:from.x,y:from.y},end:{x:at.x,y:at.y}};
 }
 function refreshAnchors(hub){
  if(!hub?._nest?.walk)return;
  for(const f of FACILITIES){const npc=hub.npcs?.find(n=>n.id===f.room);if(!npc)continue;
   // Keep original NPC sprite/room structure; change only its truthful role label.
   if(npc.label!==f.name){npc.label=f.name;stats.anchorRefresh++;}
  }
 }
 const canGuide=(hub)=>hub instanceof HubScene&&!!hub._nest?.walk;
 function select(hub,id){
  if(!canGuide(hub))return false;
  if(!byId[id])return false;
  const a=anchor(hub,id);
  if(!a){stats.locked++;state.route=null;state.selected=FACILITIES.findIndex(f=>f.id===id);
   const f=byId[id];try{HUD.say(f.name+' · 미개통','#c4aa89','여왕 산실에서 해당 층의 굴을 개통하십시오.')}catch(_){};return false;}
  const route=findRoute(hub,id);
  if(!route){state.route=null;try{HUD.say('통로 미연결','#e5a4a4','현재 지형에서 걸어갈 수 있는 경로가 없습니다.')}catch(_){};return false;}
  state.selected=FACILITIES.findIndex(f=>f.id===id);state.route=route;state.lastStart={x:hub.player.x,y:hub.player.y};
  state.lastRoom=a.room.id;state.routeKey=hub._nest.walk;
  try{HUD.say(byId[id].name,byId[id].color,'실제 굴목 경로 안내 · E로 시설 이용 · F로 다음 시설')}catch(_){};
  return true;
 }
 function cycle(hub){
  stats.keyboardCycles++;
  // Skip unexcavated rooms in the default cycle, so a fresh colony can move.
  for(let i=1;i<=FACILITIES.length;i++){
   const next=(state.selected+i)%FACILITIES.length;
   if(anchor(hub,FACILITIES[next].id)){
    if(state.route?.id===FACILITIES[next].id){state.route=null;return true;}
    return select(hub,FACILITIES[next].id);
   }
  }
  return false;
 }
 const enter0=HubScene.prototype.enter;
 HubScene.prototype.enter=function(){
  const out=enter0.apply(this,arguments);stats.sceneEntries++;
  refreshAnchors(this);state.route=null;state.routeKey='';state.lastStart=null;state.lastRoom=null;state.selected=-1;state.everEntered=true;
  return out;
 };
 const update0=HubScene.prototype.update;
 HubScene.prototype.update=function(dt){
  if(!UI.active&&canGuide(this)&&Input.hit('KeyF')){
   Input.pressed.KeyF=false;cycle(this);
  }
  const result=update0.apply(this,arguments);
  if(!UI.active&&canGuide(this)){
   refreshAnchors(this);
   if(state.route){
    const at=anchor(this,state.route.id),p=this.player;
    if(!at){state.route=null;return result;}
    const moved=!state.lastStart||Math.hypot(p.x-state.lastStart.x,p.y-state.lastStart.y)>22;
    const changed=state.routeKey!==this._nest.walk||at.room.id!==state.lastRoom;
    if(moved||changed){const newRoute=findRoute(this,state.route.id);state.route=newRoute;
     state.lastStart={x:p.x,y:p.y};state.routeKey=this._nest.walk;state.lastRoom=at.room.id;}
    if(Math.hypot(p.x-at.x,p.y-at.y)<20)state.route=null;
   }
  }
  return result;
 };
 const interact0=HubScene.prototype.interact;
 HubScene.prototype.interact=function(id){
  // Route UI ownership remains untouched: board & entrance keep the proven
  // v30.44 fast sortie; other stations keep the v30.46 four-facility menus.
  if(byRoom[id]){stats.routeInteractions++;state.route=null;}
  return interact0.apply(this,arguments);
 };
 const front0=HubScene.prototype.drawFront;
 HubScene.prototype.drawFront=function(c){
  const result=front0.apply(this,arguments);const route=state.route;
  if(!canGuide(this)||!route||UI.active)return result;
  const color=byId[route.id].color,t=this._nest.t||0;
  c.save();c.imageSmoothingEnabled=false;
  // A few native ground pixels, aligned to the carved floor — never a portal,
  // full-screen shader, procedural substitute sprite, or synthetic background.
  const pts=route.points;
  for(let i=0;i<pts.length;i+=2){
   const p=pts[i];if(!validWalk(this._nest,p.x,p.y,1))continue;
   c.globalAlpha=.32+.18*Math.sin(t*3+i*.45);c.fillStyle=color;
   c.fillRect(p.x,p.y,2,1);
  }
  const e=route.end;
  c.globalAlpha=.65+.15*Math.sin(t*4);c.fillStyle=color;
  for(const [x,y,w,h] of [[e.x-4,e.y-9,3,1],[e.x+2,e.y-9,3,1],[e.x-4,e.y-9,1,4],[e.x+4,e.y-9,1,4]])c.fillRect(x,y,w,h);
  c.restore();stats.liveDraws++;return result;
 };
 const hud0=HubScene.prototype.hud;
 HubScene.prototype.hud=function(c){
  const result=hud0.apply(this,arguments);
  if(UI.active||!canGuide(this))return result;
  const target=state.route&&byId[state.route.id];
  // Text in the existing HUD plane only; does not alter source room pixels.
  T(c,target?`[F] 굴목 안내 변경 · ${target.name}`:'[F] 실제 굴목 길안내',640,686,
   {s:12,a:'center',c:target?target.color:'#b4a58c',b:false});
  return result;
 };
 const api={version:VERSION,FACILITIES,stats,state,anchor,findRoute,select,cycle,
  audit(hub){const h=hub||G.sc;return {facilities:FACILITIES.map(f=>({id:f.id,room:f.room,open:!!anchor(h,f.id)})),
   noTeleport:true,noSaveChanges:true,originalPixelArt:true,routeActive:!!state.route,routeLength:state.route?.length||0};}
 };
 window.__AZ_HIVE_SPATIAL348=Object.freeze(api);
 if(window.AZ)window.AZ.version=VERSION;
})();
