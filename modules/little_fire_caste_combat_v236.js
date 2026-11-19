'use strict';
/* ANT//ZERO v23.6 — readable, budgeted caste tactics for the little-fire colony. */
(function(){
 const VERSION='23.6-little-fire-castes',F='littlefire',COL='#f6a263';
 const stats={mortar:0,flank:0,crossfire:0,ring:0,deferred:0,draws:0};
 const roles={soldier:{delay:.76,cd:7.1},centurion:{delay:.72,cd:6.4},commander:{delay:.9,cd:9.2},captain:{delay:.82,cd:7.8},elite:{delay:.9,cd:8.2},midboss:{delay:1.06,cd:9.1}};
 const live=(e,w)=>!e.dead&&e.spawnT<=0&&G.sc?.world===w&&!G.sc.cleared;
 const affordable=w=>w.tele.length<7&&w.projs.length<90&&w.enemies.length<(G.sc?.cap||50)-2;
 const near=(p,x,y,r)=>p.dashT<=0&&Math.hypot(p.x-x,(p.y-y)/.76)<r+p.r;
 function damage(e,w,x,y,r,mul){const p=G.sc?.player;if(!live(e,w)||!p)return;
  FX.ring(x,y,r,COL,.35,2);FX.burst(x,y,9,[COL,'#ffd194','#fff0ca'],66,.32,2);Sfx.play('slam');
  if(near(p,x,y,r)){p.hurt(e.dmg*mul,x,y);p.__burnT=Math.max(p.__burnT||0,1.5);p.__burnD=Math.max(p.__burnD||0,e.dmg*.16)}
 }
 function warn(w,e,kind,props,fn){w.tele.push({kind,owner:e,t:0,col:COL,azCaste236:true,...props,fn});Sfx.play('warn')}
 function cast(e,p,w,rank){if(!live(e,w)||!affordable(w)){stats.deferred++;return false}
  const v=roles[rank],a=Math.atan2(p.y-e.y,p.x-e.x),lock={x:p.x,y:p.y},origin={x:e.x,y:e.y};
  if(rank==='soldier'||rank==='centurion'){
   const x=lock.x+Math.cos(a+Math.PI/2)*(rank==='centurion'?16:0),y=lock.y+Math.sin(a+Math.PI/2)*(rank==='centurion'?12:0);
   warn(w,e,'circle',{x,y,r:rank==='centurion'?30:24,dur:v.delay},()=>damage(e,w,x,y,rank==='centurion'?30:24,.66));stats.mortar++;
  }else if(rank==='commander'||rank==='captain'){
   if(w.enemies.length>(G.sc?.cap||50)-5){stats.deferred++;return false}
   warn(w,e,'line',{x:origin.x,y:origin.y,a,len:Math.min(190,Math.hypot(lock.x-origin.x,lock.y-origin.y)),w:20,dur:v.delay},()=>{
    if(!live(e,w))return;let made=0;for(const side of [-1,1]){const x=lock.x+Math.cos(a+side*1.25)*32,y=lock.y+Math.sin(a+side*1.25)*25;
     if(w.enemies.length>=(G.sc.cap||50)-2||!w.inside(x,y,10)||w.obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<o.r+10))continue;
     const ally=G.sc.spawnEnemy(F+'_worker',x,y);if(ally){ally.spawnT=.72;made++;if(w.tele.length<8)w.tele.push({kind:'circle',owner:null,x,y,r:10,t:0,dur:.72,col:COL,azCaste236:true})}
    }if(made){FX.ring(e.x,e.y,26,COL,.3,2);stats.flank+=made}
   });
  }else if(rank==='elite'){
   const length=165,width=18;
   for(const side of [-1,1])warn(w,e,'line',{x:origin.x,y:origin.y,a:a+side*.29,len:length,w:width,dur:v.delay},()=>{
    if(!live(e,w))return;const target=G.sc.player,aa=a+side*.29,dx=target.x-origin.x,dy=target.y-origin.y,along=dx*Math.cos(aa)+dy*Math.sin(aa),across=Math.abs(-dx*Math.sin(aa)+dy*Math.cos(aa));
    FX.dir(origin.x,origin.y,aa,5,[COL,'#fff3ca'],80,.27,.2);
    if(target.dashT<=0&&along>0&&along<length&&across<width/2+target.r)target.hurt(e.dmg*.78,origin.x,origin.y);
   });stats.crossfire++;
  }else{
   warn(w,e,'xring',{x:origin.x,y:origin.y,r:61,w:19,dur:v.delay},()=>{
    if(!live(e,w))return;const target=G.sc.player,d=Math.hypot(target.x-origin.x,(target.y-origin.y)/.76);
    FX.ring(origin.x,origin.y,61,COL,.4,3);Sfx.play('slam');if(target.dashT<=0&&d>42-target.r&&d<70+target.r)target.hurt(e.dmg*.7,origin.x,origin.y);
   });stats.ring++;
  }
  e.__azCasteCd=v.cd;return true;
 }
 for(const [rank,v] of Object.entries(roles)){
  const name='ai_'+F+'_'+rank,old=Enemy.prototype[name];if(typeof old!=='function')throw Error('missing little-fire AI '+name);
  Enemy.prototype[name]=function(dt,p,w){const out=old.apply(this,arguments);if(this.dead||this.spawnT>0)return out;
   this.__azCasteCd=(this.__azCasteCd??(2.2+(this.x%3)))-dt;
   if(this.__azCasteCd<=0){if(!cast(this,p,w,rank))this.__azCasteCd=.7}
   return out};
 }
 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){if(this.D?.targetColony!=='little_fire'||this.dead)return draw0.apply(this,arguments);
  const role=this.D.caste,scale=role==='worker'?.67:role==='soldier'?.86:role==='centurion'?.94:role==='commander'?1.03:role==='captain'?1.1:role==='elite'?.9:role==='midboss'?1.04:1.17;
  c.save();c.translate(this.x,this.y);c.scale(scale,scale);c.translate(-this.x,-this.y);const out=draw0.apply(this,arguments);c.restore();
  if(role!=='worker'){const marks=role==='soldier'?1:role==='centurion'||role==='commander'?2:role==='captain'||role==='elite'?3:role==='midboss'?4:5;
   c.save();c.globalAlpha=.78;c.fillStyle=role==='queen'?'#fff3d5':COL;for(let i=0;i<marks;i++)c.fillRect(Math.round(this.x-(marks-1)*2+i*4),Math.round(this.y-this.r-12),2,2);c.restore()}
  stats.draws++;return out};
 const restore0=RunState.restore;
 RunState.restore=function(s,q){const ok=restore0.apply(this,arguments);if(ok&&s.target==='little_fire')for(const e of s.world.enemies)if(e.D?.targetColony==='little_fire')e.__azCasteCd=Math.max(1.3,e.__azCasteCd||0);return ok};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_CASTE236={version:VERSION,roles,stats,cast};
})();
