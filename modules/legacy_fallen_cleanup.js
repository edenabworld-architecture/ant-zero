'use strict';
/* Retire the unapproved same-front death echo without invalidating old saves.
 * RunState.restore already skips enemy types absent from ENEMY. This module
 * removes old persistent trigger fields when loading or creating a save. */
(function(){
 const clean=data=>{
  if(!data||typeof data!=='object')return;
  delete data.fallenExpeditioner;
  delete data.echoHistory;
  if(Array.isArray(data.run?.live?.enemies))
   data.run.live.enemies=data.run.live.enemies.filter(e=>e?.type!=='fallen_expeditioner');
 };
 const def=Save.def;
 Save.def=function(){const data=def.apply(this,arguments);clean(data);return data};
 const load=Save.load;
 Save.load=function(){const result=load.apply(this,arguments);clean(this.data);return result};
 clean(Save.data);
 window.__AZ_LEGACY_FALLEN_CLEANUP={version:1,clean};
})();
