'use strict';
/* v22.5: one progression line replaces three overlapping HUD labels. */
(function(){
 const VERSION='22.5-hud-clarity',stats={runDraws:0,hubDraws:0};
 function progression(p){const bits=[`무기 숙련 ${p.weaponMastery||0}/3`];if(p.lineageMutation){const m=window.__AZ_MUTATION120?.M?.[p.lineageMutation];bits.push(`${m?.name||p.lineageMutation} ${p.lineageLevel||1}/3`)}if(p.apexNodes?.length)bits.push(`적응 ${p.apexNodes.length}/${window.__AZ_EVOLUTION222?.maxPicks?.()||2}`);return bits.join('  ·  ')}
 function fit(c,s,width){if(typeof c.measureText!=='function')return s;let text=s;while(text.length>3){const measured=c.measureText(text);if(!measured||!Number.isFinite(measured.width)||measured.width<=width)break;text=text.slice(0,-2)+'…'}return text}
 const run0=RunScene.prototype.hud;RunScene.prototype.hud=function(c){const out=run0.apply(this,arguments);if(!UI.active&&this.player){c.save();c.fillStyle='rgba(8,12,18,.9)';c.fillRect(20,266,390,29);c.strokeStyle='#8a7395';c.strokeRect(20.5,266.5,389,28);c.font=`13px ${FONT}`;T(c,fit(c,progression(this.player),370),30,286,{s:13,c:'#e9d6ec',b:false});c.restore();stats.runDraws++}return out};
 const hub0=HubScene.prototype.hud;HubScene.prototype.hud=function(c){const out=hub0.apply(this,arguments);if(!UI.active)stats.hubDraws++;return out};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_HUD225={version:VERSION,stats,progression,fit};
})();
