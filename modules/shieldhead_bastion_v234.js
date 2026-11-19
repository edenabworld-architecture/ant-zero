'use strict';
/* ANT//ZERO v23.4 — Cephalotes form a directional, breakable bastion. */
(function(){
 const VERSION='23.4-shieldhead-bastion',COLOR='#a8f1d2';
 const stats={reflections:0,shoves:0,shared:0,blocked:0};
 const shield=e=>e?.D?.forgeColony==='turtlehead'&&!e.dead&&e.spawnT<=0&&e.forgeGuard>0;
 const front=(e,ang)=>Number.isFinite(ang)&&Math.abs(angDiff(e.face,ang+Math.PI))<.94;
 function shareGuard(e,w){
  if(!w?.enemies)return 0;
  let n=0;
  for(const ally of w.enemies){
   if(ally===e||ally.dead||ally.spawnT>0||ally.D?.forgeColony!=='turtlehead'||Math.hypot(ally.x-e.x,ally.y-e.y)>92)continue;
   ally.forgeGuard=Math.max(ally.forgeGuard||0,1.35);
   ally.__azReflectCd=Math.max(ally.__azReflectCd||0,.35);
   n++;
  }
  if(n){stats.shared+=n;FX.ring(e.x,e.y,92,COLOR,.4,2);HUD.say('성문 방패진',COLOR,`${n}개체가 방패 자세를 공유합니다`)}
  return n;
 }
 for(const role of ['scout','specialist','champion']){
  const name='ai_forge_turtlehead_'+role,old=Enemy.prototype[name];
  Enemy.prototype[name]=function(dt,p,w){
   const before=this.forgeGuard||0;
   this.__azReflectCd=Math.max(0,(this.__azReflectCd||0)-dt);
   this.__azShoveCd=Math.max(0,(this.__azShoveCd||0)-dt);
   const out=old.apply(this,arguments);
   if(role==='champion'&&before<=0&&this.forgeGuard>0)shareGuard(this,w);
   return out;
  };
 }
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,ang,kb,o={}){
  const guarded=shield(this)&&front(this,ang),sc=G.sc,w=sc?.world,p=sc?.player;
  const out=hurt0.apply(this,arguments);
  if(!guarded||this.dead||w?.enemies?.includes(this)!==true||!p)return out;
  if(o.src==='proj'){
   if((this.__azReflectCd||0)>0||w.projs.length>=150){stats.blocked++;return out}
   const aim=Math.atan2(p.y-this.y,p.x-this.x),x=this.x+Math.cos(this.face)*(this.r+5),y=this.y+Math.sin(this.face)*(this.r+5);
   w.projs.push(new Projectile(x,y,aim,156,{team:'e',dmg:Math.min(11,Math.max(3,this.dmg*.48)),col:COLOR,r:3,life:1.5,big:false}));
   this.__azReflectCd=.58;stats.reflections++;FX.dir(this.x,this.y,aim,4,[COLOR,'#ffffff'],55,.25,.2);Sfx.play('spit');
  }else if(o.src==='bite'&&(this.__azShoveCd||0)<=0){
   const a=Math.atan2(p.y-this.y,p.x-this.x);
   p.x+=Math.cos(a)*11;p.y+=Math.sin(a)*11;
   p.vx+=Math.cos(a)*115;p.vy+=Math.sin(a)*115;
   w.constrain(p);this.__azShoveCd=1.1;stats.shoves++;
   FX.ring(this.x,this.y,this.r+13,COLOR,.28,2);Sfx.play('slam');
  }
  return out;
 };
 const restore0=RunState.restore;
 RunState.restore=function(s,data){const ok=restore0.apply(this,arguments);if(ok)for(const e of s.world.enemies)if(e.D?.forgeColony==='turtlehead'){
  e.forgeGuard=0;e.__azReflectCd=.5;e.__azShoveCd=.5;
 }return ok};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_SHIELD234={version:VERSION,stats,shield,front,shareGuard};
})();
