'use strict';
/* ANT//ZERO v26.9 — Midboss-to-depth-5 progression continuity.
 * Before this guard a completed chamber unconditionally called openGeneChoice()
 * on EVERY animation frame.  If the player dismissed a DNA / lineage card
 * while samples remained, the same card immediately re-opened. The exit
 * never appeared and the 4th->5th room transition looked like a freeze.
 * Keep the original earned sample, save format and card behavior intact;
 * only gate the one reward opportunity per chamber. Other chambers offer it
 * again, and unused samples remain available until the next opportunity.
 */
(()=>{
 const original=RunScene.prototype.openGeneChoice;
 const stats={version:'26.9',offered:0,suppressed:0,rooms:new Set()};
 RunScene.prototype.openGeneChoice=function(){
  const node=this.node;
  if(!node)return original.apply(this,arguments);
  const key=String(node.id)+':'+String(this.rooms||0);
  if(this.__az269GeneOffered===key){stats.suppressed++;return false}
  const shown=original.apply(this,arguments);
  if(shown){this.__az269GeneOffered=key;stats.offered++;stats.rooms.add(key)}
  return shown;
 };
 // The canonical RunScene.snapshot record carries geneOffer269 in its own
 // single storage transaction; do not issue a second Save.save here.
 const resume0=RunScene.prototype.enterResume;
 RunScene.prototype.enterResume=function(data){
  const out=resume0.apply(this,arguments);
  if(data?.geneOffer269&&typeof data.geneOffer269==='string'){
   this.__az269GeneOffered=data.geneOffer269;
  }
  return out;
 };
 window.__AZ_STAGEFLOW269={stats,get lastOffered(){return G.sc?.__az269GeneOffered||null}};
})();
