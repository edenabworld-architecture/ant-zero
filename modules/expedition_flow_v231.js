'use strict';
/* ANT//ZERO v23.1 — one physical exit per cleared chamber and readable counterplay. */
(function(){
 const VERSION='23.1-expedition-flow',stats={reveals:0,uses:0,grappleWarnings:0,grappleHits:0,dashEscapes:0};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function breakDuration(q){return q.phase>=3?1.55:q.phase===2?1.2:.85}
 function position(sc){const w=sc.world,B=w.B,anchor={x:B.cx,y:B.cy+B.ry*.52},choices=[];
  for(const [dx,dy] of [[0,-.55],[-.46,-.18],[.46,-.18],[0,.42],[-.5,.22],[.5,.22],[0,0]]){
   const x=Math.round(B.cx+B.rx*dx),y=Math.round(B.cy+B.ry*dy);if(!w.inside(x,y,24))continue;
   if(w.obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<o.r+26))continue;
   if((w.hazards||[]).some(h=>Math.hypot(x-h.x,y-h.y)<h.r+23))continue;
   const d=Math.hypot(x-anchor.x,y-anchor.y),visible=w.los(anchor.x,anchor.y,x,y),score=(visible?100:0)+Math.min(d,180)*.2-dy*20;choices.push({x,y,score});
  }
  choices.sort((a,b)=>b.score-a.score);if(choices.length)return{x:choices[0].x,y:choices[0].y};
  const q={x:B.cx,y:B.cy,r:10};w.constrain(q,20);return{x:Math.round(q.x),y:Math.round(q.y)};
 }
 function reveal(sc){if(sc.training||sc.done||sc.won||!sc.cleared||!sc.world||!sc.player)return false;
  if(sc.__azExit231?.node===sc.node.id)return true;
  const {x,y}=position(sc);sc.__azExit231={node:sc.node.id,x,y};stats.reveals++;
  FX.ring(x,y,30,'#d4b27a',.6,2);HUD.say('이동 통로 개방','#e6c389','전리품을 회수한 뒤 통로에서 E · 클릭으로 경로를 선택');Sfx.play('door');
  if(Save.data.run)sc.snapshot('live');return true;
 }
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const out=update0.apply(this,arguments),gate=this.__azExit231;
  if(!this.done&&!this.won&&this.cleared&&!UI.active&&gate?.node===this.node?.id){
   const p=this.player,near=Math.hypot(p.x-gate.x,p.y-gate.y)<p.r+28,click=Input.mclick&&Math.hypot(Input.mx/SC-gate.x,Input.my/SC-gate.y)<28;
   if(near&&(Input.hit('KeyE')||click)){stats.uses++;this.openMap()}
  }return out};
 const front0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(c){const out=front0&&front0.apply(this,arguments),g=this.__azExit231;if(!this.done&&!this.won&&this.cleared&&g?.node===this.node?.id&&!UI.active){
   const near=Math.hypot(this.player.x-g.x,this.player.y-g.y)<this.player.r+28,t=this.clock||0;c.save();
   c.fillStyle='rgba(8,4,12,.8)';c.beginPath();c.ellipse(g.x,g.y+3,23,12,0,0,TAU);c.fill();
   for(let i=0;i<3;i++){c.globalAlpha=.48+i*.15;c.strokeStyle=i===2?'#f5d8a0':'#80634e';c.lineWidth=i===2?2:3;c.beginPath();c.ellipse(g.x,g.y+2,24-i*6,13-i*3,0,0,TAU);c.stroke()}
   c.globalAlpha=.75+.2*Math.sin(t*3);c.strokeStyle='#e6c389';c.lineWidth=1;c.beginPath();c.ellipse(g.x,g.y+2,29,17,0,0,TAU);c.stroke();c.globalAlpha=1;
   for(let i=0;i<8;i++){const a=i*TAU/8+t*.15,r=26+(i%2)*3;c.fillStyle=i%2?'#ad8764':'#5f493d';c.fillRect(Math.round(g.x+Math.cos(a)*r),Math.round(g.y+2+Math.sin(a)*r*.54),3,2)}
   T(c,near?'E · 경로 선택':'이동 통로',g.x,g.y-23,{s:11,a:'center',c:'#f8dfb3'});c.restore();
  }
  const p=this.player;if(p&&!this.done&&!UI.active&&(p.tangleT>0||p.__azLatchT>0)){const latch=p.__azLatchT>0,col=latch?'#ffaf83':'#91d7e2';c.save();c.globalAlpha=.5+.2*Math.sin((this.clock||0)*13);c.strokeStyle=col;c.lineWidth=latch?2:1;c.beginPath();c.ellipse(p.x,p.y,p.r+11,p.r+7,0,0,TAU);c.stroke();c.restore();T(c,latch?'물림 · 대시로 탈출':'감속',p.x,p.y-20,{s:10,a:'center',c:col})}return out};
 const pUpdate0=Player.prototype.update;
 Player.prototype.update=function(dt,w,mode){if(mode==='run'&&this.__azLatchT>0){if(Input.dash()&&this.dashCD<=0){this.__azLatchT=0;stats.dashEscapes++;FX.ring(this.x,this.y,22,'#a8f5ff',.34,1)}else{this.tangleT=Math.max(this.tangleT||0,.24);this.__azLatchT=Math.max(0,this.__azLatchT-dt)}}return pUpdate0.apply(this,arguments)};
 const eUpdate0=Enemy.prototype.update;
 Enemy.prototype.update=function(dt,w,p){const eligible=this.type!=='queen'&&!this.dead&&this.spawnT<=0&&(this.D?.rankMidboss||this.D?.eliteGate||this.type==='guardian'||this.type==='broodmother');
  if(eligible&&this.__azGrappleWind>0)this.stun=Math.max(this.stun||0,dt+.012);
  const out=eUpdate0.apply(this,arguments);if(!eligible||this.dead||G.sc?.cleared||UI.active)return out;
  this.__azGrappleCd=Math.max(0,(this.__azGrappleCd??(5.5+(this.x%4)*.7))-dt);
  if(this.__azGrappleWind>0){this.__azGrappleWind=Math.max(0,this.__azGrappleWind-dt);if(this.__azGrappleWind===0){const aim=this.__azGrappleAim||0,d=Math.hypot(p.x-this.x,p.y-this.y),step=Math.min(57,Math.max(0,d-this.r-p.r-5)),nx=this.x+Math.cos(aim)*step,ny=this.y+Math.sin(aim)*step;
    if(w.inside(nx,ny,this.r+2)&&w.los(this.x,this.y,nx,ny)){this.x=nx;this.y=ny;w.constrain(this)}
    if(Math.hypot(p.x-this.x,p.y-this.y)<this.r+p.r+17&&p.dashT<=0&&p.hurt(this.dmg*.65,this.x,this.y)){p.__azLatchT=.8;p.tangleT=Math.max(p.tangleT||0,.8);stats.grappleHits++;FX.ring(p.x,p.y,24,'#ffaf83',.38,2)}
    this.__azGrappleCd=8.5;this.stun=0;Sfx.play('bite')}
   return out}
  const d=Math.hypot(p.x-this.x,p.y-this.y);if(this.__azGrappleCd<=0&&d>33&&d<95&&w.tele.length<8&&p.hp>0){this.__azGrappleWind=.75;this.__azGrappleAim=Math.atan2(p.y-this.y,p.x-this.x);this.__azGrappleCd=9;
   w.tele.push({kind:'line',owner:this,x:this.x,y:this.y,a:this.__azGrappleAim,len:95,w:12,t:0,dur:.75,col:'#ffaf83'});stats.grappleWarnings++;Sfx.play('warn')}
  return out};
 const restore0=RunState.restore;RunState.restore=function(sc,q){const ok=restore0.apply(this,arguments);if(ok)for(const e of sc.world?.enemies||[])if(e.__azGrappleWind>0){e.__azGrappleWind=0;e.__azGrappleCd=Math.max(e.__azGrappleCd||0,2)}return ok};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_FLOW231={version:VERSION,stats,breakDuration,position,reveal};
})();
