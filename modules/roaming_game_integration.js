'use strict';
/* ANT//ZERO G1.09 — one owner for scale-tiered native combat chambers in the FULL game.
 * Reuses SliceRoamingWorld; no replacement ant art, reward ledger or map schema.
 * Existing 7-floor / 23-colony nodes and the full 2-D cave graph remain the
 * progression authority. Only ordinary combat interiors grow 2x2→3x2→3x3.
 * Older save positions 0..640 remain valid inside the unchanged start chamber.
 */
(()=>{
 if(window.__AZ_MAIN_ROAM108)return;
 if(typeof SliceRoamingWorld!=='object'||typeof World!=='function'||typeof RunScene!=='function')throw Error('G1.08 native roaming prerequisites missing');
 const WIDE=SliceRoamingWorld,BASE=World,SIZE=640,HEIGHT=360;
 // Three deterministic world scales within the existing seven-floor run.
 // Level 0 keeps G1.08 and legacy save coordinates byte-compatible.
 const worldShape=n=>Number(n?.layer||0)>=3?{cols:3,rows:3}:
  Number(n?.layer||0)>=1?{cols:3,rows:2}:{cols:2,rows:2};
 const stats={rooms:0,starts:0,frames:0,restores:0,mouths:0,rendered:0,errors:[],otherScenesPreserved:0};
 const oldSet=RunScene.prototype.enterNode;
 const mainWide=n=>n?.type==='combat';
 // The authoritative World is initialized only once. No additional World,
 // duplicate native-room generation or parallel room reward system.
 World=class NativeRoamingCombatWorld extends BASE{
  constructor(kind,seed){super(kind,seed);
   const context=window.__AZ_WIDE_CONTEXT108;
   if(context){
    WIDE.create(kind,seed,context.player,{baseWorld:this,start:0,shape:context.shape});
    stats.rooms++;
   }
  }
 };
 RunScene.prototype.enterNode=function(n,opts){
  const eligible=mainWide(n)&&!this.training;
  const previous=window.__AZ_WIDE_CONTEXT108;
  window.__AZ_WIDE_CONTEXT108=eligible?{player:this.player,shape:worldShape(n)}:null;
  let result;
  try{result=oldSet.apply(this,arguments)}finally{window.__AZ_WIDE_CONTEXT108=previous}
  const w=this.world;
  if(w?.__roam){
   // The 0th quadrant reuses legacy entry coordinates. All parent hooks,
   // scripted room effects and seed identities have already initialized.
   if(!FX.decal||FX.decal.width!==w.bg.width||FX.decal.height!==w.bg.height){
    FX.decal=mkCanvas(w.bg.width,w.bg.height);FX.dctx=FX.decal.getContext('2d');
   }else FX.dctx.clearRect(0,0,w.bg.width,w.bg.height);
   WIDE.camera(w,this.player,1);stats.starts++;
  }else if(FX.decal&&(FX.decal.width!==SIZE||FX.decal.height!==HEIGHT)){
   FX.decal=mkCanvas(SIZE,HEIGHT);FX.dctx=FX.decal.getContext('2d');stats.otherScenesPreserved++;
  }
  return result;
 };
 // Honor the exact same movement/attack calculations as the original game.
 // A temporary coefficient avoids stacking speed on player recalc, saves or
 // migration. Existing dash and status modifiers remain authoritative.
 const playerUpdate=Player.prototype.update;
 Player.prototype.update=function(dt,world,mode){
  if(!world?.__roam||mode!=='run')return playerUpdate.apply(this,arguments);
  const speed=this.m.spd;this.m.spd=speed*(world.__roam?.count>=9?1.43:1.34);
  try{return playerUpdate.apply(this,arguments)}finally{this.m.spd=speed}
 };
 const spawnOriginal=RunScene.prototype.spawnEnemy;
 RunScene.prototype.spawnEnemy=function(type,x,y){
  const e=spawnOriginal.apply(this,arguments);
  if(e&&this.world?.__roam&&!['queen','guardian','broodmother','elite'].includes(e.type)&&!e.D?.eliteGate&&!(e.D?.rankNoble)){
   e.spd*=e.D?.caste==='soldier'?1.13:1.09;
   // Scale the hit radius together with the sprite: no invisible hitboxes.
   e.r=Math.max(3,e.r*.94);e.sc*=.94;
   e.__azWideScale108=.94;
  }
  return e;
 };
 // The legacy renderer ignores Enemy.sc when it draws source pixels. Match
 // the adjusted collision radius with a real on-canvas scale instead of
 // shrinking invisible physics alone. Boss/elite sprites are not touched.
 const enemyDrawOriginal=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){
  const scale=this.__azWideScale108;
  if(!(scale>0&&scale<1)||!G.sc?.world?.__roam)return enemyDrawOriginal.apply(this,arguments);
  c.save();c.translate(this.x,this.y);c.scale(scale,scale);c.translate(-this.x,-this.y);
  try{return enemyDrawOriginal.apply(this,arguments)}finally{c.restore()}
 };
 const updateOriginal=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){
  const w=this.world,r=w?.__roam;
  if(!r)return updateOriginal.apply(this,arguments);
  const mx=Input.mx,my=Input.my;
  if(Number.isFinite(mx))Input.mx=mx+r.cam.x*SC;
  if(Number.isFinite(my))Input.my=my+r.cam.y*SC;
  let out;
  try{out=updateOriginal.apply(this,arguments)}finally{Input.mx=mx;Input.my=my}
  if(this.world===w&&this.player){WIDE.camera(w,this.player,Math.min(.12,Math.max(0,Number(dt)||0)));stats.frames++}
  return out;
 };
 // Camera transform is applied around the ENTIRE module-decorated scene draw;
 // no old art is replaced and every actor/VFX uses world coordinates.
 const renderOriginal=RunScene.prototype.render;
 RunScene.prototype.render=function(ctx){
  const w=this.world,r=w?.__roam;
  if(!ctx)return renderOriginal.apply(this,arguments);
  const beforeHalo=window.__AZ_COMBAT_NO_HALO,before=window.__AZ_RUN_CAMERA108;
  window.__AZ_COMBAT_NO_HALO=true;
  ctx.save();ctx.imageSmoothingEnabled=false;
  if(r){const cam=r.cam,cx=Math.round(cam.x),cy=Math.round(cam.y);
   ctx.beginPath();ctx.rect(0,0,SIZE,HEIGHT);ctx.clip();ctx.translate(-cx,-cy);
   window.__AZ_RUN_CAMERA108={x:cx,y:cy};}
  try{return renderOriginal.apply(this,arguments)}finally{window.__AZ_RUN_CAMERA108=before;window.__AZ_COMBAT_NO_HALO=beforeHalo;ctx.restore();stats.rendered++}
 };
 // Existing snapshots already store exact player/enemy world positions. The
 // renderer cache is intentionally NOT stored or imported from older saves.
 const restoreOriginal=RunState.restore;
 RunState.restore=function(sc,q){const out=restoreOriginal.apply(this,arguments);
  if(out&&sc?.world?.__roam){WIDE.camera(sc.world,sc.player,1);stats.restores++}
  return out;
 };
 // A minimal native chamber-grid indicator, not a second world-map/menu.
 // The existing M-key 7-floor topological map stays the progression UI.
 RunHud.add(hud0=>function(ctx){const out=hud0.apply(this,arguments),w=this.world,r=w?.__roam;
  if(!r||this.done||UI.active)return out;
  const x=1137,y=282,p=this.player,cols=r.cols,rows=r.rows;
  const dx=cols===3?28:39,dy=rows===3?23:33;
  const bw=cols*dx+10,bh=rows*dy+13;
  ctx.save();ctx.fillStyle='rgba(11,10,23,.82)';ctx.fillRect(x-9,y-17,bw+9,bh+9);
  ctx.strokeStyle='#81745f';ctx.strokeRect(x-9,y-17,bw+9,bh+9);
  for(let id=0;id<r.count;id++){
   const a=x+(id%cols)*dx,b=y+Math.floor(id/cols)*dy;
   ctx.fillStyle=id===r.goal?'#4f6e61':'#35404b';ctx.fillRect(a,b,dx-5,dy-5);
   ctx.strokeStyle='#a98d6b';ctx.strokeRect(a,b,dx-5,dy-5);
  }
  for(const [a,b] of r.links){
   const ax=x+(a%cols)*dx+(dx-5)/2,ay=y+Math.floor(a/cols)*dy+(dy-5)/2;
   const bx=x+(b%cols)*dx+(dx-5)/2,by=y+Math.floor(b/cols)*dy+(dy-5)/2;
   ctx.strokeStyle='#aa9c70';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();
  }
  const pc=Math.min(cols-1,Math.max(0,Math.floor(p.x/640))),pr=Math.min(rows-1,Math.max(0,Math.floor(p.y/360)));
  ctx.fillStyle='#fff0b7';ctx.fillRect(x+pc*dx+(dx-5)/2-2,y+pr*dy+(dy-5)/2-2,5,5);
  ctx.restore();return out;
 });
 // G1.14: conservative visual-only culling of props and missiles outside
 // the 640x360 camera. Game AI, collisions, pickups, damage, rewards and saves
 // are NEVER culled. The 192px margin covers large props/glows.
 const renderStats={propDraws:0,propSkipped:0,projectileDraws:0,projectileSkipped:0};
 const visible=(x,y,margin=192)=>{
  if(window.__AZ_G114_CULL===false)return true;
  const r=G.sc?.world?.__roam;if(!r||!Number.isFinite(x)||!Number.isFinite(y))return true;
  return x>=r.cam.x-margin&&x<=r.cam.x+SIZE+margin&&
   y>=r.cam.y-margin&&y<=r.cam.y+HEIGHT+margin;
 };
 const drawPropOriginal=drawBreakableProp;
 drawBreakableProp=function(c,prop){
  if(prop&&!visible(prop.x,prop.y,192)){renderStats.propSkipped++;return;}
  renderStats.propDraws++;return drawPropOriginal.apply(this,arguments);
 };
 const projectileDrawOriginal=Projectile.prototype.draw;
 Projectile.prototype.draw=function(c){
  if(!visible(this.x,this.y,192)){renderStats.projectileSkipped++;return;}
  renderStats.projectileDraws++;return projectileDrawOriginal.apply(this,arguments);
 };
 window.__AZ_G114_RENDER=Object.freeze({version:'G1.14',stats:renderStats,visible});
 window.__AZ_MAIN_ROAM108=Object.freeze({version:'G1.09',stats,layout:WIDE.layout,
  inspect:()=>({wideRooms:stats.rooms,frames:stats.frames,restores:stats.restores,painted:stats.rendered,lastShape:window.G?.sc?.world?.__roam?{cols:G.sc.world.__roam.cols,rows:G.sc.world.__roam.rows}:null})});
})();
