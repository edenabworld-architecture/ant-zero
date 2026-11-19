'use strict';
/* ANT//ZERO v21.9 — QUEEN COMBAT READABILITY / HONEST DODGE
 * Focused update: one coherent warning -> impact -> earned counterplay loop.
 * No asset recolors, no changes to damage/AI/projectile velocity/loot/phase gates.
 * Exactly the v21.6/v21.7 authored attacks are marked for semantic feedback.
 * Optional WebAudio does not create a context or play until the player has enabled it.
 */
(function(){
 const theatre=window.__AZ_BOSS216,arena=window.__AZ_ARENA217,counter=window.__AZ_COUNTER218;
 if(!theatre||!arena||!counter)throw Error('v21.9 requires boss theatre, arena and counterplay');
 const STYLES=Object.freeze({
  spear: [390,'sawtooth'], control:[330,'triangle'], attrition:[245,'sawtooth'],
  siege:[185,'square'],ambush:[465,'triangle'],rush:[270,'sawtooth'],
  thorn:[370,'sawtooth'],tide:[315,'sine'],spore:[255,'triangle'],
  fissure:[195,'square'],rune:[445,'sine'],shade:[225,'triangle']
 });
 const stats={rooms:0,bossHits:0,warningBirths:0,warningUrgents:0,cueNotes:0,cueSuppressed:0,
  impacts:0,actualHits:0,avoids:0,counterFx:0,phaseChanged:0,draws:0,overflow:0,restores:0};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
 const active=s=>!!(s&&counter.valid(s)&&s.world?.tele&&s.player);
 const phase=s=>clamp(Math.floor(s.bossRef?.azPhase||s.bossRef?.phase||1),1,3);
 function init(s){return{world:s.world,target:s.target,phase:phase(s),clock:0,lastSound:-99,lastHitSound:-99,
   cues:new WeakMap(),warned:new WeakSet(),births:0};}
 function get(s){if(!s.__azFeedback219||s.__azFeedback219.world!==s.world||s.__azFeedback219.target!==s.target){
   s.__azFeedback219=init(s);s.__azBossHits219=0;stats.rooms++;
 }return s.__azFeedback219;}
 // Boss damage is tracked independently: core roomHits counts only ordinary
 // combat rooms; comparing it inside a queen chamber caused false dodge credit.
 const hurt0=Player.prototype.hurt;
 Player.prototype.hurt=function(){const s=G.sc,track=active(s)&&s.player===this,before=this.hp;
  const result=hurt0.apply(this,arguments);
  if(track&&this.hp<before){get(s);s.__azBossHits219=(s.__azBossHits219||0)+1;stats.bossHits++;}
  return result;
 };
 // No new gameplay buffs. Only accent successful existing v21.8 counter hits.
 const enemyHurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(){const s=G.sc,track=active(s)&&s.bossRef===this,
   count=track?counter.ensure(s).boostHits:0,before=this.hp;
  const result=enemyHurt0.apply(this,arguments);
  if(track&&this.hp<before&&counter.ensure(s).boostHits>count){const z=get(s);
   if(z.clock-z.lastHitSound>=.24){z.lastHitSound=z.clock;
    FX.ring(this.x,this.y,Math.min(47,this.r+14),'#b7f8ff',.22,1);
    if(FX.parts.length<160)FX.burst(this.x,this.y,5,['#d3f8ff','#9fe6eb'],28,.16,1);
    if(Sfx.ctx&&!Sfx.muted)Sfx.play('crit');stats.counterFx++;
   }
  }
  return result;
 };
 const cueTag=t=>t?.azBossCue219&&STYLES[t.azBossCue219.kind]&&t.dur>0;
 function note(s,z,t,urgent){const key=t.azBossCue219.kind,[f,wave]=STYLES[key],now=z.clock;
  // Shared budget across *both* v21.6 and v21.7 systems. Dense warnings
  // never stack several new synthesizer voices in the same instant.
  if(now-z.lastSound<(urgent?.52:.72)){stats.cueSuppressed++;return false;}
  z.lastSound=now;
  if(Sfx.ctx&&!Sfx.muted&&Sfx.sfxGain){const ph=clamp(t.azBossCue219.phase,1,3),vol=urgent?.095:.075;
   Sfx.tone(f*(urgent?1.27:1)*(1+(ph-1)*.06),urgent?.12:.17,wave,vol,urgent?90:-75);
   if(urgent)Sfx.tone(f*.73,.15,'sine',.075,-32,.06);
   stats.cueNotes++;
  }
  return true;
 }
 function attachImpact(s,z,t){if(typeof t.fn!=='function')return;
  const original=t.fn,world=s.world,target=s.target,queen=s.bossRef;
  t.fn=function(){const valid=G.sc===s&&s.world===world&&s.target===target&&!s.done&&!s.cleared&&queen&&!queen.dead;
   const hp=s.player?.hp||0,hits=s.__azBossHits219||0;
   const out=original.apply(this,arguments);
   if(!valid)return out;
   const damaged=(s.player.hp<hp)||(s.__azBossHits219||0)>hits;
   stats.impacts++;
   if(damaged){stats.actualHits++;
    // Player.hurt already owns the red flash and hitstop; don't double it.
   }else{stats.avoids++;
    if(FX.rings.length<110)FX.ring(t.x,t.y,Math.min(45,t.kind==='circle'?t.r:24),'#85c8b7',.18,1);
   }
   return out;
  };
 }
 function register(s,t){
  if(!active(s)||!cueTag(t))return false;
  const z=get(s);if(z.cues.has(t))return false;
  z.cues.set(t,{urgent:false});z.births++;stats.warningBirths++;
  attachImpact(s,z,t);
  if(t.t<.14)note(s,z,t,false);
  return true;
 }
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const out=update0.apply(this,arguments);
  if(!active(this)||!Number.isFinite(dt)||dt<=0||UI.active)return out;
  const z=get(this),step=Math.min(.05,dt*(this.timeScale||1));z.clock+=step;
  const p=phase(this);if(p!==z.phase){z.phase=p;stats.phaseChanged++;z.lastSound=z.clock-1;}
  const tlist=this.world.tele;
  // bounded scan and no unbounded retained references; weak data dies with the warning.
  let scanned=0;
  for(let i=tlist.length-1;i>=0&&scanned<18;i--){const t=tlist[i];if(!cueTag(t)||t.t>=t.dur)continue;
   scanned++;let q=z.cues.get(t);
   if(!q){register(this,t);q=z.cues.get(t);}
   if(!q.urgent&&t.dur-t.t<=.34){q.urgent=true;stats.warningUrgents++;note(this,z,t,true);}
  }
  if(tlist.length>18)stats.overflow++;
  return out;
 };
 // Redundant high-contrast outline on TOP of the native colored telegraph.
 // Important: no opaque fill, full-screen flash, blur or extra canvas.
 const drawTele0=drawTele;
 drawTele=function(c,w){drawTele0(c,w);const s=G.sc;
  if(!active(s)||s.world!==w||UI.active)return;
  let drawn=0;
  for(let i=w.tele.length-1;i>=0&&drawn<7;i--){const t=w.tele[i];if(!cueTag(t)||t.t>=t.dur)continue;
   drawn++;const frac=clamp(t.t/t.dur,0,1),urgent=frac>=.70;
   const tint=urgent?'#ffb7a3':'#fff0bd';
   c.save();c.globalCompositeOperation='source-over';c.globalAlpha=urgent?.91:.68;
   c.strokeStyle='#13202c';c.lineWidth=4;
   if(t.kind==='circle'){c.beginPath();c.ellipse(t.x,t.y,t.r+3,t.r*.72+3,0,0,Math.PI*2);c.stroke();
    c.strokeStyle=tint;c.lineWidth=1.5;c.beginPath();c.ellipse(t.x,t.y,t.r+3,t.r*.72+3,0,-Math.PI/2,-Math.PI/2+Math.PI*2*frac);c.stroke();
   }else if(t.kind==='line'){
    c.translate(t.x,t.y);c.rotate(t.a||0);
    c.strokeRect(-1,-t.w*.5-2,t.len+2,t.w+4);
    c.strokeStyle=tint;c.lineWidth=2;c.beginPath();c.moveTo(0,-t.w*.5-2);c.lineTo(t.len*frac,-t.w*.5-2);c.stroke();
    c.beginPath();c.moveTo(0,t.w*.5+2);c.lineTo(t.len*frac,t.w*.5+2);c.stroke();
   }
   c.restore();stats.draws++;
  }
 };
 // Save/reload: visual/audio hints are deliberately ephemeral. Native boss
 // actions are checkpointed upstream. Never change existing save schema.
 const restore0=RunState.restore;
 RunState.restore=function(s,snap){const out=restore0.apply(this,arguments);
  if(out&&active(s)){s.__azFeedback219=init(s);s.__azBossHits219=0;
   // Match v21.8 hit observation to the fresh boss-only hit counter.
   const k=counter.ensure(s);k.observedHits=0;stats.restores++;
  }
  return out;
 };
 window.__AZ_FEEDBACK219={version:'21.9',stats,STYLES,active,get,register};
})();
