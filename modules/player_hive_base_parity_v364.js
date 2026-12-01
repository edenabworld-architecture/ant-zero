'use strict';
/* Hub player must draw the same authored colony body as the expedition player. */
(()=>{
 const stats={hubDraws:0,missing:0};
 const oldDraw=Player.prototype.draw;
 Player.prototype.draw=function(c){
  if(!(G.sc instanceof HubScene)||G.sc.player!==this)return oldDraw.apply(this,arguments);
  const pose=window.__AZ_DIRECTIONAL?.getPose(this)||{state:'walk',fr:0};
  let s=window.__AZ_DIRECTIONAL?.get('player',this.face,pose.state,pose.fr);
  if(!s){stats.missing++;return oldDraw.apply(this,arguments)}
  if(this.flash>0)s=Spr.flash(s);
  c.save();try{
   c.globalAlpha=1;c.imageSmoothingEnabled=false;
   c.translate(Math.round(this.x),Math.round(this.y));c.scale(1.32,1.32);
   c.translate(-Math.round(this.x),-Math.round(this.y));
   Spr.shadow(c,this.x,this.y+7,8,3.5,.45);
   Spr.draw(c,s,this.x,this.y);
  }finally{c.restore()}
  // Returning individuals retain their expressed organs on the same body.
  window.__AZ_GROWTH_MORPH307?.drawMorph(c,this);
  window.__AZ_BIO_ARSENAL337?.drawOrgan(c,this);
  stats.hubDraws++;
 };
 window.__AZ_PLAYER_BASE364={stats};
})();
