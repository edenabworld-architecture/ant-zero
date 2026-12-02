/* ANT//ZERO 30.26 — seeded two-dimensional chambers, cardinal exits, save-safe revisits.
 * Does not replace original art, combat, campaign cadence or save identity.
 * The 7 chapter labels remain authoritative for enemy/royal scripts; geometry is 2D.
 */
'use strict';
(()=>{
 if(window.__AZ_GRID326)return;
 const V='30.30-natural-passage-grid',DIR=[{k:'N',dx:0,dy:-1,word:'북'},{k:'E',dx:1,dy:0,word:'동'},
 {k:'S',dx:0,dy:1,word:'남'},{k:'W',dx:-1,dy:0,word:'서'}];
 const stat={generated:0,entered:0,returned:0,doorPassages:0,roomRestores:0,mapViews:0,saveRestores:0};
 // Memoize only finalized topology: v327 expands and relays a validated v326
 // graph during creation. Caching the intermediate map would hide bad links.
 const spatialCache=new WeakMap();
 const rand=seed=>{let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
 const all=m=>m.layers.flat(),key=(x,y)=>`${x},${y}`;
 const lattice=n=>Number.isInteger(n?.gridX)&&Number.isInteger(n?.gridY)&&Math.abs(n.gridX)<33&&Math.abs(n.gridY)<33;
 function spatial(m){
  if(!m)return false;
  const revision=m.__az327?(m.__az327.complete?'final:'+m.__az327.extra:null):'legacy';
  if(revision&&spatialCache.get(m)===revision)return true;
  const nodes=all(m);if(!nodes.length||!nodes.every(lattice))return false;
  if(new Set(nodes.map(n=>key(n.gridX,n.gridY))).size!==nodes.length)return false;
  if(!nodes.every(n=>n.next.every(id=>{const b=m.byId[id];return b&&Math.abs(b.gridX-n.gridX)+Math.abs(b.gridY-n.gridY)===1})))return false;
  if(revision)spatialCache.set(m,revision);return true;
 }
 function adj(map,n){if(!n||!map)return[];return all(map).filter(b=>b.id!==n.id&&
  (n.next.includes(b.id)||b.next.includes(n.id))&&Math.abs(n.gridX-b.gridX)+Math.abs(n.gridY-b.gridY)===1)}
 function dir(a,b){return DIR.find(d=>a.gridX+d.dx===b.gridX&&a.gridY+d.dy===b.gridY)||null}
 function verify(map){if(!spatial(map))return false;const nodes=all(map),seen=new Set([nodes[0].id]),q=[nodes[0]];
  while(q.length){const v=q.shift();for(const n of adj(map,v))if(!seen.has(n.id)){seen.add(n.id);q.push(n)}}
  return seen.size===nodes.length&&nodes[0].layer===0&&nodes.some(n=>n.type==='boss')&&nodes.some(n=>n.type==='midboss')};
 // In each chapter attach the first room to the previous chapter, then fan out
 // within the chapter. Room IDs and all existing combat seeds remain untouched.
 function layout(m,seed){const nodes=all(m),R=rand(((Number(seed)||0)>>>0)^0x3da548bb);
  for(let attempt=0;attempt<128;attempt++){
   const used=new Map(),placed=[];for(const n of nodes){n.next=[];delete n.gridX;delete n.gridY;}
   const root=m.layers[0][0];root.gridX=0;root.gridY=0;used.set('0,0',root);placed.push(root);
   let fail=false;
   for(let layer=1;layer<m.layers.length&&!fail;layer++){
    // Keep the optional treasury in the same chapter, behind its own edge.
    const row=m.layers[layer].filter(n=>!n.secret).concat(m.layers[layer].filter(n=>n.secret));
    for(let j=0;j<row.length;j++){
     const n=row[j],parents=placed.filter(p=>p.layer===layer-1||(j>0&&p.layer===layer))
      .filter(p=>(!n.secret||p.layer>=3)&&p.type!=='boss');
     const options=[];
     for(const p of parents){const deg=adj(m,p).length;
      if(deg>=4)continue;
      for(const d of DIR){const x=p.gridX+d.dx,y=p.gridY+d.dy;
       if(Math.abs(x)>6||Math.abs(y)>6||used.has(key(x,y)))continue;
       // Strong preference for branches with independent passageways.
       const local=DIR.filter(v=>used.has(key(x+v.dx,y+v.dy))).length;
       const score=R()*9+(deg===1?2.5:0)+(p.layer===layer-1?2:0)-local*2.1
        -(Math.abs(x)+Math.abs(y))*.08;
       options.push({p,x,y,score});
      }
     }
     if(!options.length){fail=true;break}
     options.sort((a,b)=>b.score-a.score);const selected=options[0];
     n.gridX=selected.x;n.gridY=selected.y;used.set(key(n.gridX,n.gridY),n);
     selected.p.next.push(n.id);placed.push(n);
    }
   }
   if(fail)continue;
   // Deliberate short loops in adjacent chambers, never skips over the royal gate.
   for(const n of nodes)for(const d of DIR){const b=used.get(key(n.gridX+d.dx,n.gridY+d.dy));
    if(!b||b.id<=n.id||n.secret||b.secret||Math.abs(n.layer-b.layer)>1||R()>.16)continue;
    if(!n.next.includes(b.id)&&!b.next.includes(n.id)){
     const from=n.layer<=b.layer?n:b,to=from===n?b:n;
     if(adj(m,from).length<4&&adj(m,to).length<4)from.next.push(to.id);
    }
   }
   if(verify(m)){stat.generated++;return m}
  }
  throw Error('ANT//ZERO grid generator could not place the chapter rooms');
 }
 // The v30.23 generator preserves chapter-specific content. Only its topology changes.
 const previousGen=genMap;
 genMap=function(hard,seed){return layout(previousGen(hard,seed),seed)};
 function destinations(sc){return spatial(sc.map)?adj(sc.map,sc.node).filter(n=>!n.secret||sc.secretClues>=4):[]}
 // Accessible physical passage centers: reachable, not on hazards, and not
 // stacked on another door. Candidate search is deterministic per world.
 function point(w,d,others=[]){
  const B=w.B,angle=Math.atan2(d.dy,d.dx),offsets=[0,-.13,.13,-.26,.26,-.40,.40,-.58,.58];
  const overlap=(x,y)=>others.some(q=>Math.hypot(q.x-x,q.y-y)<57);
  const passable=(x,y)=>w.inside(x,y,23)&&
   !(w.obstacles||[]).some(o=>Math.hypot(x-o.x,y-o.y)<o.r+27)&&
   !(w.hazards||[]).some(h=>Math.hypot(x-h.x,y-h.y)<h.r+26)&&
   !(w.props||[]).some(q=>!q.dead&&q.r&&Math.hypot(x-q.x,y-q.y)<q.r+16)&&
   !overlap(x,y);
  const startX=B.cx,startY=B.cy;let reachable=null,backup=null;
  for(const r of [.82,.77,.72,.66,.56,.45,.31])for(const a of offsets){
   const ang=angle+a,x=Math.round(B.cx+Math.cos(ang)*B.rx*B.R(ang)*r),
    y=Math.round(B.cy+Math.sin(ang)*B.ry*B.R(ang)*r);
   if(!passable(x,y))continue;
   const q={x,y};if(!backup)backup=q;
   if(typeof w.los!=='function'||w.los(startX,startY,x,y))return q;
   if(!reachable)reachable=q;
  }
  // Interior fallback is guaranteed to stay a valid passage rather than place
  // an entrance directly on a rock, a trap, or an existing mouth.
  if(reachable||backup)return reachable||backup;
  for(let r=.28;r>=.08;r-=.04)for(const a of offsets){
   const ang=angle+a,x=Math.round(B.cx+Math.cos(ang)*B.rx*r),
    y=Math.round(B.cy+Math.sin(ang)*B.ry*r);
   if(passable(x,y))return{x,y};
  }
  const fallback={x:B.cx+d.dx*B.rx*.18,y:B.cy+d.dy*B.ry*.18,r:7};
  w.constrain(fallback,18);return{x:Math.round(fallback.x),y:Math.round(fallback.y)};
 }
 function doors(sc){if(!sc.cleared||!spatial(sc.map))return[];
  if(sc.__azDoorsNode===sc.node.id)return sc.__azDoors||[];
  const ns=destinations(sc),edges=ns.map(n=>({n,d:dir(sc.node,n)}));
  const route=window.__AZ_ROUTE342?.plan(sc,edges);
  const placed=[];sc.__azDoors=edges.map(({n,d},i)=>{const p=route?.[i]||point(sc.world,d,placed);
   placed.push(p);return {...p,id:n.id,word:d.word,dx:d.dx,dy:d.dy,visited:!!n.visited,type:n.type,kind:window.__AZ_CAVE330?.choose(sc,n)}});
  sc.__azDoorsNode=sc.node.id;return sc.__azDoors;
 }
 // One source of truth for the HUD, full map and physical passage prompts.
 // Unrevealed secret rooms stay hidden; a cleared room is not traversable until
 // its native mouths have actually been placed and the clear delay expires.
 function miniModel(sc){if(!spatial(sc?.map)||!sc.node)return[];
  const placed=sc.cleared?doors(sc):[];
  return adj(sc.map,sc.node).filter(n=>!n.secret||sc.secretClues>=4).map(n=>{
   const d=dir(sc.node,n),mouth=placed.find(p=>p.id===n.id);
   return{id:n.id,dx:d.dx,dy:d.dy,word:d.word,visited:!!n.visited,
    marked:sc.__azMarkedRoom===n.id,open:!!mouth&&sc.clearT>=.4,
    mouth:mouth?{x:mouth.x,y:mouth.y}:null};
  });
 }
 function propState(sc){const w=sc.world;if(!w)return null;
  return {props:(w.props||[]).slice(0,72).map(p=>RunState.obj(p.kind,p)),
   pickups:(w.pickups||[]).slice(0,480).map(p=>RunState.obj(p.type,p)),worldT:w.t||0};
 }
 function store(sc){if(!sc.cleared||!sc.node||!spatial(sc.map))return;
  if(!sc.__azRoomCache)sc.__azRoomCache={};sc.__azRoomCache[sc.node.id]=propState(sc);
 }
 function restore(sc,cache){const w=sc.world;if(!cache||!w)return;
  if(Array.isArray(cache.props))w.props=cache.props.filter(o=>BREAKABLE_PROP_DATA[o.type]&&Number.isFinite(o.v?.x)&&Number.isFinite(o.v?.y)).slice(0,72).map(o=>{
   const p=makeBreakableProp(o.type,o.v.x,o.v.y,()=>.5);Object.assign(p,o.v);
   return p;
  });
  if(Array.isArray(cache.pickups))w.pickups=cache.pickups.filter(o=>['resin','xp','dna','heal','shard'].includes(o.type)&&Number.isFinite(o.v?.x)&&Number.isFinite(o.v?.y)).slice(0,480).map(o=>{
   const p=new Pickup(o.type,o.v.x,o.v.y,Math.max(1,Number(o.v.val)||1));Object.assign(p,o.v);return p;
  });
  if(Number.isFinite(cache.worldT))w.t=cache.worldT;
  stat.roomRestores++;
 }
 const snapshot0=RunScene.prototype.snapshot;
 RunScene.prototype.snapshot=function(stage){if(this.__azEnteringRevisit&&['entry','live'].includes(stage))return false;
  return snapshot0.apply(this,arguments)};
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts={}){
  const previous=this.node,returning=!!n.visited&&!opts.resume&&spatial(this.map),oldRooms=this.rooms,
   move=this.__azEntryMove;
  if(previous?.id!==n.id)store(this);
  this.__azEnteringRevisit=returning;
  let out;
  try{out=enter0.apply(this,arguments)}finally{this.__azEnteringRevisit=false}
  this.__azExit231=null;this.__azDoorsNode=null;this.__azDoorsSnapNode=null;this.__azDoors=[];this.__azTransitCd=.9;
  if(returning){
   const w=this.world;for(const k of ['enemies','projs','tele','slashes','rushMarks'])if(Array.isArray(w[k]))w[k].length=0;
   this.rooms=oldRooms;this.cleared=true;this.vacuum=false;this.clearT=5;
   this.spawned=0;this.quota=0;this.cap=0;this.spawnT=1e7;this.reinT=1e7;this.eventT=0;
   this.bossT=0;this.rush=[true,true];this.bossRef=null;
   restore(this,this.__azRoomCache?.[n.id]);
   stat.returned++;HUD.say('방 재방문','#9ee4c5','파괴 상태와 남은 전리품을 복원했습니다');
  }else if(!opts.resume)stat.entered++;
  if(move&&spatial(this.map)){
   const opposite=DIR.find(d=>d.dx===-move.dx&&d.dy===-move.dy);
   if(opposite){const p=point(this.world,opposite);this.player.x=p.x-opposite.dx*17;
    this.player.y=p.y-opposite.dy*17;this.world.constrain(this.player,9);
    this.player.inv=Math.max(1.15,this.player.inv||0);
    this.comps.forEach((c,i)=>{c.x=this.player.x+(i%2?12:-12);c.y=this.player.y+(i%3?8:-8)});
   }
  }
  if(move&&previous?.id!==n.id&&window.__AZ_ROUTE342){
   window.__AZ_ROUTE342.arrive(this,previous.id,move);
  }
  this.__azEntryMove=null;
  if(returning){doors(this);this.__azDoorsSnapNode=this.node.id;this.snapshot('live')}
  return out;
 };
 const resume0=RunScene.prototype.enterResume;
 RunScene.prototype.enterResume=function(r){this.__azRoomCache=r.azRooms&&typeof r.azRooms==='object'&&!Array.isArray(r.azRooms)?r.azRooms:{};
  const v=resume0.apply(this,arguments);
  this.__azPassages342=window.__AZ_ROUTE342?.validateSave(this,r.azPassages342)||Object.create(null);
  if(spatial(this.map)){stat.saveRestores++;
   // The inherited resume may already have opened the cleared-room map;
   // force its doors to come from authenticated persisted passage anchors.
   this.__azDoorsNode=null;
   if(this.cleared){this.__azExit231=null;doors(this)}
  }return v};
 // Legacy flow's single exit becomes the four directional doors in grid-mode runs.
 if(window.__AZ_FLOW231){const reveal0=window.__AZ_FLOW231.reveal;
  window.__AZ_FLOW231.reveal=function(sc){if(!spatial(sc.map))return reveal0(sc);
   if(!sc.cleared||sc.done||sc.won)return false;
   if(sc.__azDoorsSnapNode!==sc.node.id){doors(sc);sc.__azDoorsSnapNode=sc.node.id;FX.ring(sc.player.x,sc.player.y,22,'#d4b27a',.33,1);
    HUD.say('자연 굴목 개방','#e6c389','굴목 가까이 이동한 뒤 E로 진입  ·  M 지도 확인');sc.snapshot('live')}
   return true;
  };
 }
 function pass(sc,d){if(!sc.cleared||sc.__azTransitCd>0||UI.active)return false;
  const n=sc.map.byId[d.id];if(!n||!destinations(sc).includes(n))return false;
  // A door transaction must first commit the departing room including the
  // exact native mouth positions. An unsafe disk write blocks transition.
  store(sc);
  if(sc.snapshot('live')!==true){
   stat.blockedCheckpoints=(stat.blockedCheckpoints||0)+1;
   HUD.say('굴목 이동 보류','#ffb08b',Save.lastError||'저장을 확인한 뒤 다시 E를 누르세요');
   return false;
  }
  sc.__azEntryMove=d;sc.__azExit231=null;stat.doorPassages++;
  UI.close();Sfx.play('door');sc.enterNode(n);return true;
 }
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const out=update0.apply(this,arguments);
  if(!spatial(this.map)||this.training||this.done||this.won)return out;
  this.__azTransitCd=Math.max(0,(this.__azTransitCd||0)-dt);
  if(UI.active)return out;
  if(Input.hit('KeyM')){this.openMap();return out}
  if(!this.cleared||this.clearT<.4)return out;
  if(this.__azDoorsSnapNode!==this.node.id)window.__AZ_FLOW231?.reveal(this);
  const p=this.player,active=doors(this);
  // Never auto-transition on movement; the player must deliberately press E
  // while physically adjacent. This also protects pickups near a tunnel.
  if(Input.hit('KeyE'))for(const d of active){
   if(Math.hypot(p.x-d.x,p.y-d.y)<p.r+25){
    if(pass(this,d)){window.__AZ_CAVE330.stats.interactions++;break}
   }
  }return out;
 };
 function runeCol(type){return ROOMS[type]?.c||({'secret':'#f2ce8d','shop':'#8dd9b9','midboss':'#e5a2ca','boss':'#ef7b94'}[type]||'#b1bec3')}
 // Cave mouths live below actors and combat FX. Labels are added afterward,
 // so entering an opening never draws an opaque sprite over the ant itself.
 const back0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){const out=back0?.apply(this,arguments);
  if(!spatial(this.map)||this.done||this.won||UI.active)return out;
  const p=this.player;
  for(const d of this.cleared?doors(this):[]){const n=this.map.byId[d.id],near=Math.hypot(d.x-p.x,d.y-p.y)<p.r+31;
   window.__AZ_CAVE330?.drawSprite(c,this,d,near,n);
  }return out;
 };
 const front0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(c){const out=front0?.apply(this,arguments);
  if(!spatial(this.map)||this.done||this.won||UI.active)return out;
  const p=this.player;
  for(const d of this.cleared?doors(this):[]){const n=this.map.byId[d.id],near=Math.hypot(d.x-p.x,d.y-p.y)<p.r+31;
   window.__AZ_CAVE330?.drawLabel(c,this,d,near,n);
  }return out;
 };
 // A map whose undiscovered rooms are fogged should zoom to the explored
 // neighborhood, not leave the player squinting at two tiny glyphs in a huge void.
 function mapViewFrame(m,cur){
  const ns=all(m),around=new Set(adj(m,cur).map(n=>n.id));
  const shown=ns.filter(n=>n.visited||n.id===cur.id||around.has(n.id));
  const minX=Math.min(...shown.map(n=>n.gridX)),maxX=Math.max(...shown.map(n=>n.gridX)),
   minY=Math.min(...shown.map(n=>n.gridY)),maxY=Math.max(...shown.map(n=>n.gridY));
  const spanX=Math.max(1,maxX-minX),spanY=Math.max(1,maxY-minY),step=Math.min(140,820/spanX,270/spanY);
  return {step,xy:n=>({x:640+(n.gridX-(minX+maxX)/2)*step,
   y:350+(n.gridY-(minY+maxY)/2)*step})};
 }
 function caveGlyph(g,x,y,s,bd,fill){
  const w=Math.round(s),h=Math.round(s*.72),l=Math.round(x-w/2),t=Math.round(y-h/2),r=l+w,b=t+h;
  const path=(dx,dy)=>{g.beginPath();g.moveTo(l+10+dx,t+dy);g.lineTo(r-10+dx,t+dy);g.lineTo(r-2+dx,t+8+dy);g.lineTo(r-2+dx,b-8+dy);g.lineTo(r-10+dx,b+dy);g.lineTo(l+10+dx,b+dy);g.lineTo(l+2+dx,b-8+dy);g.lineTo(l+2+dx,t+8+dy);g.closePath()};
  g.save();path(3,4);g.fillStyle='#09070b';g.fill();path(0,0);g.fillStyle=fill;g.fill();g.lineWidth=2;g.strokeStyle=bd;g.stroke();
  g.fillStyle='rgba(231,191,131,.16)';g.fillRect(l+12,t+7,w-24,2);g.fillStyle='rgba(9,7,11,.55)';g.fillRect(l+10,b-9,w-20,2);
  g.fillStyle=bd;g.fillRect(l+8,t+2,12,2);g.fillRect(r-20,b-4,12,2);g.restore();
 }
 const map0=UI.draw_map;
 UI.draw_map=function(g,m){if(!spatial(m.map))return map0.call(this,g,m);
  stat.mapViews++;const map=m.map,cur=m.cur,nodes=all(map),possible=m.reach(),f=mapViewFrame(map,cur);
  // The map is a game surface: use the same stepped shell, soil-black fill,
  // five-color accents and nearest-pixel marks as the expedition HUD.
  g.fillStyle='#0f0b11';g.fillRect(0,0,1280,720);
  for(let y=112;y<590;y+=22){g.fillStyle=y%44?'rgba(141,111,76,.07)':'rgba(233,199,134,.09)';g.fillRect(52,y,1176,1)}
  box(g,32,20,1216,675,{bd:'#b08b5e',f1:'#1c171b',f2:'#0d0a10',cut:13});
  T(g,'굴 탐사',65,61,{s:30,c:'#e7bf83'});T(g,'/ 2D 공간 지도',193,61,{s:22,c:'#b6c6b1',b:false});
  T(g,`방 ${nodes.filter(n=>n.visited).length}/${nodes.length} 탐사`,65,91,{s:15,c:'#a8c6aa',b:false});
  T(g,'굴목을 따라 이동  ·  Enter 목적지 표시  ·  Esc 복귀',246,91,{s:14,c:'#9c8d7c',b:false});
  box(g,128,145,1024,410,{bd:'#6e8d7d',f1:'#171318',f2:'#0e0b10',cut:11});
  T(g,'현재 탐사 구역',157,180,{s:13,c:'#b08b5e'});
  const adjacent=new Set(adj(map,cur).map(n=>n.id)),routes=m.routeState?.()||[];
  const visible=n=>n.visited||n.id===cur.id||adjacent.has(n.id);
  for(const n of nodes)for(const dest of adj(map,n))if(n.id<dest.id){if((n.secret||dest.secret)&&!m.secretUnlocked)continue;
   if(!visible(n)||!visible(dest))continue;
   const a=f.xy(n),b=f.xy(dest),route=n.id===cur.id?routes.find(v=>v.id===dest.id):dest.id===cur.id?routes.find(v=>v.id===n.id):null;
   const open=route?.open,glow=n.visited&&dest.visited;
   const col=route?(open?'#9ac9aa':'#756d69'):glow?'#7ea991':'#665b56';
   g.save();g.lineCap='square';g.strokeStyle='#09070b';g.lineWidth=15;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
   g.strokeStyle='#3d2d28';g.lineWidth=9;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
   g.strokeStyle=col;g.lineWidth=route&&!open?3:4;g.setLineDash(route&&!open?[6,7]:glow?[]:[3,7]);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.setLineDash([]);
   g.fillStyle=col;g.fillRect(Math.round(a.x)-3,Math.round(a.y)-3,6,6);g.fillRect(Math.round(b.x)-3,Math.round(b.y)-3,6,6);g.restore();
  }
  this.rects=possible.map(n=>{const a=f.xy(n),sz=Math.min(76,f.step*.56);return{x:a.x-sz/2,y:a.y-sz/2,w:sz,h:sz,node:n}});
  for(const n of nodes){if(n.secret&&!m.secretUnlocked||!visible(n))continue;
   const a=f.xy(n),current=n.id===cur.id,discovered=current||n.visited,
    allowed=adjacent.has(n.id),sel=allowed&&possible[this.sel]?.id===n.id,
    colour=discovered?runeCol(n.type):'#756d69',s=Math.min(76,f.step*.56);
   caveGlyph(g,a.x,a.y,s,sel?'#fff1c6':current?'#e7bf83':colour,current?'#4b3828':n.visited?'#20352f':'#211a1d');
   if(discovered){g.drawImage(rune(n.type,colour),a.x-17,a.y-17,34,34);
    if(n.visited&&!current)T(g,'✓',a.x+s/2-8,a.y-s/2+14,{s:13,a:'right',c:'#a8d7b0'});
   }else {g.fillStyle='#756d69';g.fillRect(a.x-1,a.y-12,2,24);g.fillRect(a.x-12,a.y-1,24,2);T(g,'?',a.x,a.y+7,{s:18,a:'center',c:'#d0b78f'})}
   if(n.id===m.marked?.()){g.fillStyle='#ffe2a4';g.fillRect(a.x+s/2-4,a.y-s/2+4,7,7);T(g,'목적지',a.x,a.y-s/2-10,{s:11,a:'center',c:'#ffe2a4',b:false})}
   if(current)T(g,'현재',a.x,a.y+s/2+20,{s:13,a:'center',c:'#e7bf83'});
   else if(sel)T(g,'선택',a.x,a.y+s/2+20,{s:13,a:'center',c:'#f4deb1'});
  }
  box(g,59,575,1162,101,{bd:'#8b7352',f1:'#211a1b',f2:'#120d12',cut:8});
  const n=possible[this.sel];const labels={combat:'전투',elite:'정예',relic:'유물',rest:'회복',shop:'상점',event:'사건',secret:'비밀',midboss:'수호자',boss:'여왕'};
  if(n){const d=dir(cur,n),route=routes.find(v=>v.id===n.id);T(g,`${d.word}쪽 · ${labels[n.type]||n.type} ${n.visited?'· 재방문':'· 미탐사'}`,82,630,{s:23,c:runeCol(n.type)});
   T(g,route?.open?(n.visited?'굴목 열림 · 기존 상태 복원 · 추가 보상 없음':'굴목 열림 · 직접 이동해 새 방 진입'):'굴목 잠김 · 현재 방 전투를 마치면 개방',83,656,{s:16,c:'#bed1ce',b:false});
  }else T(g,'인접한 방이 없습니다',83,635,{s:20,c:'#bbbec5'});
  T(g,'실선 열린 굴목  ·  점선 잠김  ·  ◆ 현재  ·  ✦ 목적지',83,689,{s:12,c:'#9c8d7c',b:false});
  T(g,'M · 지도  /  E · 굴목 진입',1191,689,{s:14,c:'#d9d1b2',a:'right'});
 };
 const mapOpen0=RunScene.prototype.openMap;
 RunScene.prototype.openMap=function(){if(!spatial(this.map))return mapOpen0.apply(this,arguments);
  const sc=this,reach=()=>destinations(sc);this.snapshot('live');
  UI.open({type:'map',map:this.map,cur:this.node,reach,count:()=>reach().length,routeState:()=>miniModel(sc),
   secretUnlocked:this.secretClues>=4,marked:()=>this.__azMarkedRoom,esc:()=>UI.close(),
   onPick:(i,r)=>{const n=r?.node;if(!n||!reach().some(q=>q.id===n.id))return;
    this.__azMarkedRoom=n.id;UI.close();HUD.say('목적지 표시','#b5e7d7',`${dir(this.node,n).word}쪽 굴목으로 이동하세요`);
   }});
 };
 const hud0=RunScene.prototype.hud;
 RunScene.prototype.hud=function(g){const out=hud0.apply(this,arguments);if(!spatial(this.map)||!this.node)return out;
  const routes=miniModel(this),cx=1165,cy=104;
  box(g,1065,14,199,165,{bd:'#547d81',f1:'#10222c',cut:8});T(g,'굴 미니맵 [M]',1081,39,{s:15,c:'#b5dedd'});
  g.fillStyle='#ffe0a0';g.fillRect(cx-6,cy-6,12,12);
  for(const route of routes){const x=cx+route.dx*35,y=cy+route.dy*35,col=route.open?'#8bd8bd':'#847a72';
   g.strokeStyle=col;g.lineWidth=route.open?3:2;g.setLineDash(route.open?[]:[3,3]);
   g.beginPath();g.moveTo(cx+route.dx*8,cy+route.dy*8);g.lineTo(x-route.dx*6,y-route.dy*6);g.stroke();g.setLineDash([]);
   g.fillStyle=col;g.fillRect(x-5,y-5,10,10);
   if(route.visited){g.fillStyle='#e8e2c8';g.fillRect(x-1,y-1,3,3)}
   if(route.marked){g.strokeStyle='#ffe2a4';g.lineWidth=1;g.strokeRect(x-8,y-8,16,16)}
  }
  T(g,this.cleared&&routes.some(r=>r.open)?'실선: 열린 굴목 · E 진입':'점선: 전투 후 개방',1081,167,{s:12,c:'#b8c8bf',b:false});
  return out;
 };
 window.__AZ_GRID326={version:V,stat,layout,verify,spatial,adj,destinations,dir,doors,miniModel,store,restore};
 if(window.AZ)window.AZ.version=V;
})();
