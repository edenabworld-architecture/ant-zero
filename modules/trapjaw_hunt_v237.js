'use strict';
/* ANT//ZERO v23.7 — Odontomachus locks a route with readable, breakable snap traps. */
(function(){
 const VERSION='23.7-trapjaw-hunt',COL='#e9a66a',MAX=6;
 const stats={planted:0,snapped:0,dashed:0,disarmed:0,expired:0,restored:0,draws:0,refused:0};
 const valid=(s,w)=>s instanceof RunScene&&s.world===w&&!s.training&&!s.done&&!s.cleared;
 const traps=w=>w.__azJawTraps237||(w.__azJawTraps237=[]);
 const position=(w,x,y,r)=>w.inside(x,y,r)&&!w.obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<o.r+r+3);
 function plant(owner,w,x,y,elite=false){const s=G.sc;if(!valid(s,w)||owner?.dead||owner?.D?.forgeColony!=='trapjaw')return false;
  const list=traps(w);if(list.length>=MAX||list.filter(t=>t.owner===owner).length>=2){stats.refused++;return false}
  let spot={x,y};if(!position(w,x,y,24)){const cx=w.B?.cx||320,cy=w.B?.cy||190;for(const k of [.8,.6,.4]){const nx=cx+(x-cx)*k,ny=cy+(y-cy)*k;if(position(w,nx,ny,24)){spot={x:nx,y:ny};break}}}
  if(!position(w,spot.x,spot.y,24)){stats.refused++;return false}
  list.push({x:spot.x,y:spot.y,r:elite?29:23,arm:.42,life:elite?9:7.5,owner,damage:Math.max(3,owner.dmg*(elite?.76:.62)),elite});
  FX.ring(spot.x,spot.y,elite?29:23,COL,.4,2);stats.planted++;return true;
 }
 function tick(s,dt){const w=s.world,list=traps(w),p=s.player;if(!list.length)return;
  for(let i=list.length-1;i>=0;i--){const t=list[i];if(!t.owner||t.owner.dead||!w.enemies.includes(t.owner)){list.splice(i,1);stats.disarmed++;continue}
   t.arm=Math.max(0,t.arm-dt);t.life-=dt;if(t.life<=0){list.splice(i,1);stats.expired++;continue}
   if(t.arm>0)continue;
   const d=Math.hypot(p.x-t.x,(p.y-t.y)/.76);if(d>t.r+p.r)continue;
   if(p.dashT<=0&&(p.inv>0||s.noHurt))continue;
   list.splice(i,1);if(p.dashT>0){stats.dashed++;FX.ring(t.x,t.y,t.r,'#a9eaf7',.28,2);Sfx.play('dash');continue}
   stats.snapped++;FX.ring(t.x,t.y,t.r+7,COL,.25,3);FX.burst(t.x,t.y,10,[COL,'#ffe3a7','#80533e'],80,.34,2);Sfx.play('slam');
   if(p.hurt(t.damage,t.x,t.y))p.tangleT=Math.max(p.tangleT||0,t.elite?1.55:1.15);
  }
 }
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,o){const out=enter0.apply(this,arguments);if(this.world)this.world.__azJawTraps237=[];return out};
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const out=update0.apply(this,arguments);if(valid(this,this.world)&&!UI.active&&FX.hitstop<=0)tick(this,Math.min(.05,Math.max(0,dt*(this.timeScale||1))));return out};
 const die0=Enemy.prototype.die;
 Enemy.prototype.die=function(o){const was=!this.dead,out=die0.apply(this,arguments),w=G.sc?.world;
  if(was&&this.D?.forgeColony==='trapjaw'&&w?.__azJawTraps237){const list=w.__azJawTraps237,n=list.length;w.__azJawTraps237=list.filter(t=>t.owner!==this);const removed=n-w.__azJawTraps237.length;
   if(removed){stats.disarmed+=removed;FX.ring(this.x,this.y,40,'#b8f0cf',.36,2);HUD.say('덫턱 사냥망 해제','#b8f0cf',`${removed}개의 설치 덫이 사라졌습니다`)}}
  return out};
 const back0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){const out=back0&&back0.apply(this,arguments),w=this.world;if(!w?.__azJawTraps237?.length)return out;
  c.save();for(const t of w.__azJawTraps237){const k=Math.min(1,(t.life||0)/1.2),armed=t.arm<=0;c.globalAlpha=(armed?.72:.36)*k;
   c.strokeStyle=armed?COL:'#c9a07a';c.lineWidth=1.4;c.beginPath();c.ellipse(t.x,t.y,t.r,t.r*.76,0,-2.75,-.36);c.stroke();
   c.beginPath();c.ellipse(t.x,t.y,t.r,t.r*.76,0,.36,2.75);c.stroke();
   c.globalAlpha=(armed?.88:.42)*k;c.fillStyle=armed?'#ffe3af':'#a77d5b';c.fillRect(Math.round(t.x-1),Math.round(t.y-1),3,2);stats.draws++}
  c.restore();return out};
 const capture0=RunState.capture;
 RunState.capture=function(s){const q=capture0.apply(this,arguments);if(s.world?.__azJawTraps237?.length)q.globals.azJaw237=s.world.__azJawTraps237.slice(0,MAX).map(t=>({x:t.x,y:t.y,life:t.life,elite:t.elite,integrity:Math.max(1,Math.min(2,Math.floor(t.integrity|| (t.elite?2:1)))),ownerX:t.owner.x,ownerY:t.owner.y}));return q};
 const restore0=RunState.restore;
 RunState.restore=function(s,q){const ok=restore0.apply(this,arguments);if(!ok)return ok;const w=s.world;w.__azJawTraps237=[];
  for(const row of (Array.isArray(q?.globals?.azJaw237)?q.globals.azJaw237:[]).slice(0,MAX)){
   if(w.tele.length>=8)break;
   if(!Number.isFinite(row.x)||!Number.isFinite(row.y)||!Number.isFinite(row.life)||row.life<=.1||!position(w,row.x,row.y,16))continue;
   const owner=w.enemies.filter(e=>!e.dead&&e.D?.forgeColony==='trapjaw').sort((a,b)=>Math.hypot(a.x-row.ownerX,a.y-row.ownerY)-Math.hypot(b.x-row.ownerX,b.y-row.ownerY))[0];
   if(!owner)continue;const elite=!!row.elite,dur=.65;
   w.tele.push({kind:'circle',owner:null,x:row.x,y:row.y,r:elite?29:23,t:0,dur,col:COL,azJaw237:true,fn:()=>{if(owner.dead||G.sc?.world!==w)return;const planted=plant(owner,w,row.x,row.y,elite);if(planted){const arr=traps(w),last=arr[arr.length-1];if(last?.owner===owner){last.life=Math.max(.15,Math.min(last.life,row.life-.65));last.integrity=Number.isFinite(row.integrity)?Math.max(1,Math.min(2,Math.floor(row.integrity))):(elite?2:1)}}}});stats.restored++;
  }return ok};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_TRAP237={version:VERSION,stats,MAX,plant,tick,traps};
})();
