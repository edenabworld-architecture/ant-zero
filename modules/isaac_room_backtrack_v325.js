/* ANT//ZERO v30.25 — bidirectional cleared-room travel.
   Preserves 7-chapter run contract, pre-existing save schema and unrewarded revisits.
   Only completed rooms can be revisited, to prevent bypassing encounters. */
'use strict';
(()=>{
 if(window.__AZ_BACKTRACK325)return;
 const stats={maps:0,backtracks:0,revisits:0,blocked:0};
 const neighbors=(sc)=>{
  const current=sc.node,by=sc.map.byId,ids=new Set(current.next);
  for(const layer of sc.map.layers)for(const room of layer){
   if(room.id!==current.id&&room.visited&&room.next.includes(current.id))ids.add(room.id);
  }
  return [...ids].map(id=>by[id]).filter(n=>n&&n.id!==current.id&&(!n.secret||sc.secretClues>=4)&&
   (current.next.includes(n.id)||n.visited));
 };
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts={}){
  const hadVisited=!!n.visited&&!opts.resume,oldRooms=this.rooms;
  const result=enter0.call(this,n,opts);
  if(hadVisited){
   // A room can only be left after clearance, so previously visited rooms
   // are cleared. Do not recreate enemies, loot or interactive rewards.
   const w=this.world;
   if(w){for(const name of ['enemies','pickups','bullets','projectiles','tele'])if(Array.isArray(w[name]))w[name].length=0;
    if(Array.isArray(w.props))w.props.length=0;
   }
   this.rooms=oldRooms;this.cleared=true;this.vacuum=false;this.clearT=3;
   this.spawnT=1e8;this.reinT=1e8;this.eventT=0;this.bossT=0;
   this.rush=[true,true];this.roomKills=0;this.quota=0;this.cap=0;this.bossRef=null;
   this.__azExit231=null;
   stats.revisits++;
   HUD.say('방 재방문','#9ee4c5','적과 보상은 재생성되지 않습니다 · 이동 통로로 돌아갈 수 있습니다');
   this.snapshot('live');
  }
  return result;
 };
 RunScene.prototype.openMap=function(){
  if(!this.cleared){stats.blocked++;HUD.say('이동 불가','#ffb08b','현재 방을 먼저 정리하세요');return}
  this.snapshot('map');stats.maps++;
  const cur=this.node,reach=()=>neighbors(this);
  UI.open({type:'map',map:this.map,cur,hard:this.hard,campaign:this.campaign,
   target:this.target,rankCurve:this.rankCurve,roomFactionCurve:this.roomFactionCurve,
   midbossFeature:this.midbossFeature,secretUnlocked:this.secretClues>=4,
   reach,count:()=>reach().length,
   onPick:(i,r)=>{
    const n=r?.node;if(!n||!reach().some(x=>x.id===n.id))return;
    if(n.visited)stats.backtracks++;
    UI.close();Sfx.play('door');this.enterNode(n);
   }});
 };
 const draw0=UI.draw_map;
 UI.draw_map=function(g,m){
  draw0.call(this,g,m);
  // In-map instructions use accessible state, not hypothetical future features.
  box(g,73,113,580,35,{bd:'#759f95',f1:'#132b30',cut:5});
  T(g,'클리어한 방으로 되돌아가기 가능  ·  방문한 방은 재보상 없음',88,137,
   {s:14,c:'#b8eddf',b:false});
  const visited=m.reach().filter(n=>n.visited).length;
  if(visited)T(g,`되돌아갈 방 ${visited}개`,1147,137,{s:14,a:'right',c:'#9ee4c5'});
 };
 window.__AZ_BACKTRACK325={version:'30.25-bidirectional-cleared-room-travel',stats,neighbors};
 if(window.AZ)window.AZ.version='30.25-map-backtrack';
})();
