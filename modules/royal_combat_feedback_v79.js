'use strict';
/* ANT//ZERO v7.9 — Court combat readability, strictly presentation-only.
 * Locked landing mark, honest projectile fan, compact shield readout and the
 * two-second counterattack window. No collision, AI, save or source PNG edits.
 * Draws are bounded to active late royal court rooms. */
(function(){
 const famColor={leaf:'#b9da78',jaw:'#f3aa7f',weave:'#83e6c4',fire:'#ff9970',army:'#e1c29d'};
 const metrics={fanDraws:0,lockedDraws:0,shieldDraws:0,frames:0};
 const live=e=>!!e&&!e.dead&&e.hp>0&&e.spawnT<=0;
 const isCourt=s=>s instanceof RunScene&&s.node?.type==='elite'&&s.world;
 const qOf=s=>s.world.enemies.find(e=>live(e)&&['queen','leader'].includes(e.__az78Role)&&e.__az78Court);
 const safeAlpha=v=>Math.max(0,Math.min(1,v));
 // Render danger zones below actors, before regular bullets. No new Image(),
 // gradients, shadow blurs, VFX objects or canvas allocation per frame.
 const drawBack0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){
  if(drawBack0)drawBack0.call(this,c);
  if(!isCourt(this))return;
  const ws=this.world.tele||[];
  for(const t of ws){
   if(t.kind!=='royal_fan'&&!(t.royalLocked&&t.kind==='circle'))continue;
   if(t.owner?.dead||t.royalActor?.dead)continue;
   const p=safeAlpha((t.t||0)/Math.max(.15,t.dur||.8));
   if(t.kind==='royal_fan'){
    metrics.fanDraws++;
    const range=Math.max(30,t.r||155),h=Math.max(.05,(t.span||.76)*.5);
    const pulse=.5+.5*Math.sin((t.t||0)*24);
    c.save();c.translate(Math.round(t.x),Math.round(t.y));c.rotate(t.a||0);
    c.fillStyle='rgba(235,166,208,'+(0.075+.16*p).toFixed(3)+')';
    c.beginPath();c.moveTo(0,0);c.arc(0,0,range,-h,h);c.closePath();c.fill();
    c.strokeStyle=t.col||'#ffd0ff';c.globalAlpha=.55+.3*pulse;c.lineWidth=1.3;
    c.beginPath();c.arc(0,0,range*p,-h,h);c.stroke();
    for(const a of [-h,0,h]){
     c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*range,Math.sin(a)*range);c.stroke();
    }
    // An emphasized tip shows the extreme safe/danger boundary at full range.
    c.globalAlpha=.48+.4*p;c.strokeStyle='#fff4dc';c.beginPath();c.arc(0,0,range,-h,h);c.stroke();
    c.restore();
   }else{
    metrics.lockedDraws++;
    // The base renderer already draws the elliptical progress ring; this is
    // a static target symbol exactly at the locked impact position.
    const x=Math.round(t.x),y=Math.round(t.y),r=Math.max(12,(t.r||30)*.4);
    c.save();c.strokeStyle=t.col||'#ffe69a';c.globalAlpha=.4+.5*p;c.lineWidth=1;
    c.beginPath();c.moveTo(x-r,y);c.lineTo(x+r,y);c.moveTo(x,y-r*.72);c.lineTo(x,y+r*.72);c.stroke();
    c.restore();
   }
  }
 };
 const drawFront0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(c){
  if(drawFront0)drawFront0.call(this,c);
  if(!isCourt(this))return;
  const q=qOf(this);if(!q)return;
  metrics.shieldDraws++;metrics.frames++;
  const f=q.D.family,col=famColor[f]||'#ffe29a',w=this.world;
  const actors=w.enemies.filter(e=>live(e)&&e.__az78Court&&e.D?.family===f);
  const mates=actors.filter(e=>e.__az78Role==='consort').length;
  const guards=actors.filter(e=>e.__az78Role==='guard'&&Math.hypot(e.x-q.x,e.y-q.y)<170).length;
  const shield=Math.min(.59,(mates?.35:0)+Math.min(2,guards)*.12);
  const expose=Math.max(0,q.__az79ExposeT||0);
  const x=432,y=10,width=196,height=41;
  c.save();
  c.fillStyle='rgba(8,13,20,.86)';c.fillRect(x,y,width,height);
  c.strokeStyle=col;c.globalAlpha=.65;c.strokeRect(x+.5,y+.5,width-1,height-1);c.globalAlpha=1;
  c.font='bold 9px monospace';c.textBaseline='top';c.textAlign='left';
  c.fillStyle='#f5e8c8';c.fillText('왕실 관문 · '+(q.__az78Phase===2?'비행':'호위'),x+7,y+5);
  c.font='8px monospace';c.fillStyle='#d4d9da';
  c.fillText(`배우자 ${mates}   호위 ${guards}   방어 ${Math.round(shield*100)}%`,x+7,y+19);
  const bx=x+7,by=y+32,bw=width-14;
  c.fillStyle='#192734';c.fillRect(bx,by,bw,4);
  c.fillStyle=expose>0?'#ffe8a1':col;
  c.fillRect(bx,by,Math.round(bw*(expose>0?expose/2.4:shield/.59)),4);
  if(expose>0){c.textAlign='right';c.fillStyle='#fff7c4';c.fillText('반격 '+expose.toFixed(1)+'초',x+width-7,y+5)}
  c.restore();
 };
 window.__AZ_ROYAL79={version:'7.9',metrics};
})();
