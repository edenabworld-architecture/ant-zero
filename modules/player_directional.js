'use strict';
/* ANT//ZERO - shared hive player body with directional evolution support.
   The unarmed player uses one authored hive cutout in every scene; expressed
   organs and evolution remain separate layers. Legacy evolution atlases stay
   on disk for migration; the base skeleton is never exchanged at runtime.
   Bounded decoded resources: <=3 atlas images and <=128 88x88 tile canvases.
   Preserve the original Player.draw animation and FX wrapper chain. */
const PlayerDirectional = (() => {
  const DIRS=16, FRAMES=4, SIZE=88, MAX_ATLASES=3, MAX_TILES=128;
  const FORMS=['player','player_war','player_acid','player_shell','player_neural'];
  const STATES=['walk','attack','hurt'];
  const atlases=new Map(), tiles=new Map();
  // The unarmed hive body is the shared root in both scenes. All states use
  // the same pivot until dedicated A1 gait/hurt frames pass visual review.
  const baseBody=new Image();baseBody.decoding='async';let baseReady=false;
  baseBody.onload=()=>{baseReady=baseBody.naturalWidth===64&&baseBody.naturalHeight===64};
  baseBody.src='assets/player/base/hive_base_a1.png';
  let tick=0, lastPose=null;
  const counters={atlasRequested:0,atlasLoaded:0,atlasFailed:0,atlasEvicted:0,
    tilesCreated:0,tileHits:0,tileEvicted:0,renderNative:0,renderLegacyFallback:0};
  function atlasPath(form){return `assets/player/atlases/${form}.png`}
  function tileKey(form,dir,state,fr){return `${form}|${dir}|${state}|${fr}`}
  function pruneAtlases(protect){
    while(atlases.size>MAX_ATLASES){
      let victim=null;
      for(const [key,rec] of atlases){
        if(key!==protect && rec.ready && (!victim || rec.used<victim[1].used))victim=[key,rec];
      }
      if(!victim)break; // pending images will be considered on load
      atlases.delete(victim[0]);
      // No tile data depends on a resident atlas after extraction.
      victim[1].img.onload=null;victim[1].img.onerror=null;
      counters.atlasEvicted++;
    }
  }
  function ensure(form){
    if(!FORMS.includes(form))return null;
    let rec=atlases.get(form);
    if(rec){rec.used=++tick;return rec}
    const img=new Image();img.decoding='async';
    rec={img,ready:false,failed:false,used:++tick,form};atlases.set(form,rec);
    counters.atlasRequested++;
    img.onload=()=>{
      if(!atlases.has(form) || atlases.get(form)!==rec)return;
      if(img.naturalWidth!==1408||img.naturalHeight!==1056){
        rec.failed=true;counters.atlasFailed++;return;
      }
      rec.ready=true;counters.atlasLoaded++;
      pruneAtlases(form);
    };
    img.onerror=()=>{
      if(atlases.get(form)!==rec)return;
      rec.failed=true;counters.atlasFailed++;
    };
    img.src=atlasPath(form);
    pruneAtlases(form);
    return rec;
  }
  function request(form,dir,state,fr){return ensure(form)}
  function dirOf(angle){return ((Math.round(angle/(Math.PI*2)*DIRS)%DIRS)+DIRS)%DIRS}
  function get(form,angle,state,fr){
    if(!FORMS.includes(form)||!STATES.includes(state))return null;
    const dir=dirOf(angle);fr=((Math.floor(fr)%FRAMES)+FRAMES)%FRAMES;
    const key=tileKey(form,dir,state,fr);
    let sprite=tiles.get(key);
    if(sprite){
      const resident=atlases.get(form);if(resident)resident.used=++tick;
      // Map insertion order is our LRU without a per-frame allocation.
      tiles.delete(key);tiles.set(key,sprite);counters.tileHits++;
      lastPose={form,dir,state,fr,native:true};
      return sprite;
    }
    if(form==='player'){
      lastPose={form,dir,state,fr,native:baseReady};if(!baseReady)return null;
      const canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE;
      const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
      ctx.translate(SIZE/2,SIZE/2);ctx.rotate(dir*Math.PI*2/DIRS);
      ctx.drawImage(baseBody,-40,-40,80,80);
      sprite={c:canvas,ox:SIZE/2,oy:SIZE/2};tiles.set(key,sprite);counters.tilesCreated++;
      if(tiles.size>MAX_TILES){tiles.delete(tiles.keys().next().value);counters.tileEvicted++}
      return sprite;
    }
    const atlas=ensure(form);
    lastPose={form,dir,state,fr,native:!!atlas?.ready};
    if(!atlas?.ready)return null;
    const canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE;
    const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
    const sx=dir*SIZE,sy=(STATES.indexOf(state)*FRAMES+fr)*SIZE;
    ctx.drawImage(atlas.img,sx,sy,SIZE,SIZE,0,0,SIZE,SIZE);
    sprite={c:canvas,ox:SIZE/2,oy:SIZE/2};
    tiles.set(key,sprite);counters.tilesCreated++;
    if(tiles.size>MAX_TILES){tiles.delete(tiles.keys().next().value);counters.tileEvicted++}
    return sprite;
  }
  function prefetch(form){if(form!=='player')ensure(form)}
  function allReady(form){return form==='player'?baseReady:!!atlases.get(form)?.ready}
  function getPose(player){
    if(player.hurtAnimT>0){const age=0.28-player.hurtAnimT;return {state:'hurt',fr:Math.max(0,Math.min(3,Math.floor(age/0.07)))}}
    if(player.openT>0){const age=0.14-player.openT;return {state:'attack',fr:Math.max(0,Math.min(3,Math.floor(age/0.035)))}}
    return {state:'walk',fr:player.moving?Math.floor(player.walk)%4:0};
  }
  function sprite(player,pose){
    const native=get(player.sprite,player.face,pose.state,pose.fr);
    if(native){counters.renderNative++;return native}
    counters.renderLegacyFallback++;
    return Spr.ant(player.sprite,player.face,player.walk,player.openT>0,player.moving);
  }
  function inspect(){
    return {...counters,residentAtlases:atlases.size,readyForms:FORMS.filter(allReady),
      cachedTiles:tiles.size,maximumAtlases:MAX_ATLASES,maximumTiles:MAX_TILES,
      estimatedDecodedAtlasBytes:FORMS.filter(f=>f!=='player'&&allReady(f)).length*1408*1056*4+(baseReady?64*64*4:0),
      estimatedTileBytes:tiles.size*SIZE*SIZE*4,lastPose};
  }
  function baseAudit(){let checked=0,clipped=0;for(let dir=0;dir<DIRS;dir++){
   const s=get('player',dir*Math.PI*2/DIRS,'walk',0);if(!s)continue;checked++;
   const cv=s.c,d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,w=cv.width,h=cv.height;
   for(let x=0;x<w;x++)if(d[x*4+3]||d[((h-1)*w+x)*4+3]){clipped++;break}
   for(let y=0;y<h;y++)if(d[(y*w)*4+3]||d[(y*w+w-1)*4+3]){clipped++;break}
  }return{checked,clipped}}
  return {get,request,prefetch,allReady,getPose,sprite,inspect,baseAudit,forms:FORMS,states:STATES};
})();
{
  const oldHurt=Player.prototype.hurt;
  Player.prototype.hurt=function(...args){
    const oldHp=this.hp;
    const result=oldHurt.apply(this,args);
    if(result && this.hp<oldHp)this.hurtAnimT=0.28;
    return result;
  };
  const oldUpdate=Player.prototype.update;
  Player.prototype.update=function(dt,...args){
    this.hurtAnimT=Math.max(0,(this.hurtAnimT||0)-dt);
    return oldUpdate.call(this,dt,...args);
  };
  const oldRecalc=Player.prototype.recalc;
  Player.prototype.recalc=function(...args){
    const result=oldRecalc.apply(this,args);
    if(this.sprite!==this.__dirPreloaded){this.__dirPreloaded=this.sprite;PlayerDirectional.prefetch(this.sprite)}
    return result;
  };
  // Player.draw is intentionally unchanged. Keep all existing VFX wrappers.
}
PlayerDirectional.prefetch('player');
window.__AZ_DIRECTIONAL=PlayerDirectional;
