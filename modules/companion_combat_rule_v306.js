'use strict';
/* ANT//ZERO v30.6 — companion combat contract.
 * The royal escort is a persistent command asset, not an expendable health bar.
 * Existing save fields remain readable, but live combat damage can only stagger
 * the escort visually; it can never reduce HP or enter the legacy down state.
 */
(()=>{
 if(window.__AZ_COMPANION_RULE306)return;
 if(typeof Companion!=='function'||typeof RunScene!=='function')throw Error('v30.6 companion rule requires the live combat classes');
 const VERSION='30.6-companion-invulnerability';
 const stats={blocked:0,legacyRecovered:0,restoreNormalizations:0,saveNormalizations:0,fx:0};
 const inRun=c=>G.sc instanceof RunScene&&Array.isArray(G.sc.comps)&&G.sc.comps.includes(c);
 function normalize(c,restored=false){
  if(!c)return;
  const wasDown=!!c.down||Number(c.hp)<=0;
  c.down=false;c.downT=0;
  const cap=Math.max(1,Number(c.maxHp)||Number(c.hp)||1);
  c.hp=cap;c.inv=Math.max(Number(c.inv)||0,.12);
  if(wasDown)stats.legacyRecovered++;
  if(restored)stats.restoreNormalizations++;
 }
 const restore0=Companion.prototype.restore;
 Companion.prototype.restore=function(s){const out=restore0.apply(this,arguments);normalize(this,true);return out};
 const state0=Companion.prototype.state;
 Companion.prototype.state=function(){normalize(this,false);const out=state0.apply(this,arguments);
  if(out){out.hp=this.maxHp;out.down=false;out.downT=0;stats.saveNormalizations++;}
  return out;
 };
 Companion.prototype.hurt=function(){
  normalize(this,false);stats.blocked++;
  const now=Number(G.time)||0;
  if(inRun(this)&&now>=(this.__az306GuardFxAt||0)){
   this.__az306GuardFxAt=now+.42;this.inv=Math.max(this.inv||0,.18);stats.fx++;
   try{FX.ring(this.x,this.y,13,'#9eead7',.20,1);FX.text(this.x,this.y-16,'친위 보호','#bdf8e8')}catch(_){ }
  }
  return false;
 };
 const enter0=RunScene.prototype.enter;
 RunScene.prototype.enter=function(){const out=enter0.apply(this,arguments);for(const c of this.comps||[])normalize(c,false);
  // D1.2: Restore authoritative checkpoint HP *after* the full enter/recalc chain.
  // Hero scaling can quantize a valid saved value (73 -> 72.8) while restoring;
  // retain exact HP for both entry/live checkpoints without altering maxHP or upgrades.
  const saved=this.o?.resume,p=this.player;
  if(saved&&p&&Number.isFinite(p.maxhp)&&p.maxhp>=1){
   const live=saved.stage==='live'&&saved.live&&saved.live.player;
   const hp=Number.isFinite(live?.hp)?live.hp:saved.p?.hp;
   if(Number.isFinite(hp))p.hp=Math.min(p.maxhp,Math.max(1,hp));
  }
  return out};
 const api={version:VERSION,stats,normalize,audit:()=>({
  invulnerable:Companion.prototype.hurt.length===0,
  active:(G.sc instanceof RunScene?G.sc.comps||[]:[]).map(c=>({role:c.role,hp:c.hp,maxHp:c.maxHp,down:c.down}))
 })};
 window.__AZ_COMPANION_RULE306=Object.freeze(api);
})();
