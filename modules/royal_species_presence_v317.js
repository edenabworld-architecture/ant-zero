'use strict';
/* ANT//ZERO v30.17 — F10 species-presence pass for the 35 independent royals.
 * Presentation only: reinforces each dossier's anatomy at the actual 48 px
 * combat scale with a unique silhouette accent, phase growth and cast pulse.
 * HP, collision, AI, rewards, cooldowns, saves and source PNGs are untouched.
 */
(()=>{
 if(window.__AZ_ROYAL_PRESENCE317)return;
 const F=window.__AZ_F10_300,T=window.__AZ_ROYAL_TACTICS302;
 if(!F||!T||F.bosses.length!==35)throw Error('v30.17 species presence requires 35 live F10 royals');
 const rows=[
  ['Q-031','orb','eggs','거미알'],['Q-034','hook','collar','목잠금'],
  ['Q-036','thorn','coat','체취외피'],['Q-037','lobed','fungus','균류관'],
  ['Q-038','branch','root','기생뿌리'],['Q-039','shield','guard','병정방패'],
  ['Q-040','oval','gloss','유광갑'],['Q-041','wing','season','계절날개'],
  ['Q-042','plate','host','숙주표식'],['Q-044','husk','carcass','사체위장'],
  ['Q-045','plate','bamboo','대나무판'],['Q-046','oval','rescuer','회수표식'],
  ['Q-047','slat','wood','목재회랑'],['Q-049','lobed','mushroom','버섯관'],
  ['Q-050','forked','twinned','양형태'],['Q-051','giant','satellite','위성개체'],
  ['Q-052','needle','slim','침입침'],['Q-053','hive','hive','생체둥지'],
  ['Q-054','needle','parasitic','기생갈고리'],['Q-055','oval','chimera','키메라'],
  ['Q-056','twin','mirror','이중복제'],['Q-057','oval','longleg','광분산'],
  ['Q-059','plate','mosaic','교차혈통'],['Q-060','oval','duel','수컷결투'],
  ['Q-061','giant','hunter','지배사냥'],['Q-062','shield','gemma','게마절제'],
  ['Q-064','twin','duality','사회양형'],['Q-065','needle','relic','원시계승'],
  ['Q-066','lobed','mycelium','균사기생'],['Q-067','wing','cofound','공동창설'],
  ['Q-069','hive','brood','양육복귀'],['Q-070','oval','eggmark','알표식'],
  ['Q-071','plate','forage','직접채집'],['Q-072','twin','clone','복제궁'],
  ['Q-073','hook','lock','허리잠금']
 ];
 const profiles=new Map(rows.map((r,i)=>[r[0],Object.freeze({id:r[0],shape:r[1],feature:r[2],label:r[3],index:i})]));
 if(profiles.size!==35||F.bosses.some(b=>!profiles.has(b.id)))throw Error('v30.17 F10 presence roster mismatch');
 const stats={profiles:35,updates:0,underlays:0,overlays:0,labels:0,castsSeen:0,phaseChanges:0,hurtReads:0,directionalMarkers:0};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
 const live=(sc,e)=>!!(sc&&e&&G.sc===sc&&!sc.training&&!sc.done&&!sc.cleared&&sc.world&&sc.bossRef===e&&
  e.hp>0&&!e.dead&&e.azRoyalSlotId&&profiles.has(e.azRoyalSlotId)&&F.eligible(sc,F.byId.get(e.azRoyalSlotId)));
 function state(e){
  const phase=cap(e.phase|0||1,1,3),casts=Number(e.__azRoyal302?.casts||e.__f10?.casts||0);
  return e.__azPresence317||(e.__azPresence317={phase,casts,age:0,phasePulse:0,castPulse:0,hurt:0,hp:e.hp});
 }
 function warning(sc,e){return sc.world?.tele?.find(t=>t.owner===e)||null;}
 function advance(sc,e,dt){
  const z=state(e),phase=cap(e.phase|0||1,1,3),casts=Number(e.__azRoyal302?.casts||e.__f10?.casts||0);
  z.age+=dt;z.phasePulse=Math.max(0,z.phasePulse-dt);z.castPulse=Math.max(0,z.castPulse-dt);z.hurt=Math.max(0,z.hurt-dt);
  if(phase!==z.phase){z.phase=phase;z.phasePulse=.82;stats.phaseChanges++;try{FX.ring(e.x,e.y,34+phase*5,F.byId.get(e.azRoyalSlotId)?.color||'#efd19b',.42,2)}catch(_){}}
  if(casts>z.casts){z.casts=casts;z.castPulse=.58;stats.castsSeen++;}
  if(e.hp<z.hp){z.hurt=.25;stats.hurtReads++;}z.hp=e.hp;stats.updates++;
 }
 function poly(g,pts,close=true){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);if(close)g.closePath();g.stroke();}
 function dot(g,x,y,r,fill=true){g.beginPath();g.arc(x,y,r,0,Math.PI*2);fill?g.fill():g.stroke();}
 function line(g,x1,y1,x2,y2){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();}
 function arc(g,x,y,r,a,b){g.beginPath();g.arc(x,y,r,a,b);g.stroke();}
 function diamond(g,x,y,r){poly(g,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]]);}
 function shape(g,p,phase){
  const q=phase-1;
  switch(p.shape){
   case'orb':g.beginPath();g.ellipse(-13,1,15+q,12+q,0,0,Math.PI*2);g.stroke();break;
   case'hook':arc(g,9,0,15+q,-1.35,1.35);line(g,11,-14-q,18,-9);line(g,11,14+q,18,9);break;
   case'thorn':for(let i=-2;i<=2;i++)line(g,-11+i*7,-11-Math.abs(i),-7+i*7,-16-q);break;
   case'lobed':for(let i=0;i<3;i++){g.beginPath();g.ellipse(-15+i*9,0,8+q,11-i,0,0,Math.PI*2);g.stroke();}break;
   case'branch':line(g,-23,0,20,0);for(let i=-2;i<=2;i++){line(g,-11+i*8,0,-15+i*8,(i%2?1:-1)*(12+q));}break;
   case'shield':poly(g,[[-18,-10],[4,-14-q],[18,-7],[18,7],[4,14+q],[-18,10]]);break;
   case'wing':arc(g,-1,-3,18+q,3.25,5.85);arc(g,-1,3,18+q,.43,3.03);break;
   case'plate':poly(g,[[-21,-10],[14,-12-q],[21,0],[14,12+q],[-21,10]]);break;
   case'husk':poly(g,[[-22,-6],[-13,-14-q],[1,-10],[13,-14],[21,-4],[15,10],[-5,13],[-18,8]],false);break;
   case'slat':for(let i=-2;i<=2;i++)line(g,-19+i*9,-11-q,-16+i*9,11+q);break;
   case'forked':line(g,-23,0,17,0);line(g,-13,0,-23,-12-q);line(g,-13,0,-23,12+q);break;
   case'giant':g.beginPath();g.ellipse(-5,0,25+q*2,15+q,0,0,Math.PI*2);g.stroke();break;
   case'needle':poly(g,[[-24,0],[-10,-7-q],[22,0],[-10,7+q]]);break;
   case'hive':for(let i=-1;i<=1;i++){diamond(g,-12+i*11,-5,6+q);diamond(g,-6+i*11,6,6+q);}break;
   case'twin':g.beginPath();g.ellipse(-12,-6,14+q,7,0,0,Math.PI*2);g.stroke();g.beginPath();g.ellipse(-12,6,14+q,7,0,0,Math.PI*2);g.stroke();break;
   default:g.beginPath();g.ellipse(-3,0,22,13,0,0,Math.PI*2);g.stroke();
  }
 }
 function feature(g,p,phase,t){
  const n=phase,flash=.65+.35*Math.sin(t*5+p.index);
  switch(p.feature){
   case'eggs':for(let i=0;i<3+n;i++)dot(g,-18+(i%3)*6,-6+Math.floor(i/3)*7,2,true);break;
   case'collar':arc(g,8,0,9+n,-1.35,1.35);arc(g,5,0,6+n,-1.2,1.2);break;
   case'coat':for(let i=0;i<4+n;i++)line(g,-18+i*7,-8-(i%2)*2,-16+i*7,-13-n);break;
   case'fungus':for(let i=0;i<n+1;i++){line(g,-15+i*10,-7,-15+i*10,-13-i);arc(g,-15+i*10,-13-i,4,Math.PI,Math.PI*2);}break;
   case'root':for(let i=0;i<n+2;i++){line(g,-19,-5+i*5,-28-i*2,-11+i*8);dot(g,-28-i*2,-11+i*8,1.2,true);}break;
   case'guard':poly(g,[[5,-11-n],[17,-7],[19,0],[17,7],[5,11+n]]);break;
   case'gloss':g.globalAlpha*=flash;arc(g,-8,-4,13,-2.7,-.55);line(g,8,-8,15,-5);break;
   case'season':arc(g,-3,-2,20+n,3.35,5.8);arc(g,-3,2,20+n,.48,2.93);dot(g,-17,0,2,true);break;
   case'host':for(let i=0;i<3+n;i++){const a=i/(3+n)*Math.PI*2;dot(g,-7+Math.cos(a)*13,Math.sin(a)*10,1.6,true);}break;
   case'carcass':line(g,-19,-8,13,8);line(g,-19,8,13,-8);dot(g,-3,0,3,false);break;
   case'bamboo':for(let i=0;i<3+n;i++){line(g,-20+i*9,-9,-20+i*9,9);line(g,-24+i*9,-4,-16+i*9,-4);}break;
   case'rescuer':line(g,-4,-8,-4,8);line(g,-12,0,4,0);arc(g,12,0,7,-1.2,1.2);break;
   case'wood':for(let i=0;i<2+n;i++){line(g,-19+i*10,-10,-12+i*10,10);line(g,-17+i*10,-3,-10+i*10,-3);}break;
   case'mushroom':for(let i=0;i<n+1;i++){line(g,-16+i*10,-5,-16+i*10,-13);arc(g,-16+i*10,-13,5,Math.PI,Math.PI*2);}break;
   case'twinned':dot(g,-15,-6,7,false);dot(g,-15,6,7,false);line(g,-8,-6,4,0);line(g,-8,6,4,0);break;
   case'satellite':dot(g,-12,0,11+n,false);dot(g,4+Math.cos(t*2)*9,Math.sin(t*2)*9,2.3,true);break;
   case'slim':line(g,-24,0,22,0);line(g,13,-4-n,22,0);line(g,13,4+n,22,0);break;
   case'hive':for(let i=0;i<2+n;i++)diamond(g,-16+i*9,(i%2?5:-4),5);break;
   case'parasitic':arc(g,9,0,13+n,-1.45,1.45);line(g,16,-10,23,-14);line(g,16,10,23,14);break;
   case'chimera':poly(g,[[-20,-9],[-2,0],[-20,9]],false);poly(g,[[19,-9],[1,0],[19,9]],false);diamond(g,0,0,3+n);break;
   case'mirror':arc(g,-7,-5,12+n,3.45,5.85);arc(g,-7,5,12+n,.43,2.83);line(g,3,-11,3,11);break;
   case'longleg':for(let i=-2;i<=2;i++){line(g,-8+i*6,-5,-14+i*9,-17-n);line(g,-8+i*6,5,-14+i*9,17+n);}break;
   case'mosaic':for(let i=0;i<3+n;i++){const x=-18+(i%3)*10,y=-6+Math.floor(i/3)*10;g.strokeRect(x,y,7,7);}break;
   case'duel':line(g,8,-11,21,8);line(g,8,11,21,-8);dot(g,8,-11,1.5,true);dot(g,8,11,1.5,true);break;
   case'hunter':dot(g,-5,0,11+n,false);line(g,-20,0,10,0);line(g,-5,-15,-5,15);break;
   case'gemma':diamond(g,-7,0,7+n);dot(g,-7,0,2,true);break;
   case'duality':dot(g,-11,-6,8,false);dot(g,-11,6,8,false);dot(g,-11,-6,2,true);dot(g,-11,6,2,true);break;
   case'relic':poly(g,[[-22,0],[-14,-12-n],[8,-10],[20,0],[8,10],[-14,12+n]]);line(g,-13,-6,8,6);break;
   case'mycelium':for(let i=0;i<3+n;i++){const a=i*.9-1.2;line(g,-10,0,-10+Math.cos(a)*(12+n*2),Math.sin(a)*(12+n*2));dot(g,-10+Math.cos(a)*(12+n*2),Math.sin(a)*(12+n*2),1.5,true);}break;
   case'cofound':arc(g,-5,-2,18+n,3.4,5.75);arc(g,-5,2,18+n,.53,2.88);dot(g,-12,-3,2,true);dot(g,-12,3,2,true);break;
   case'brood':for(let i=0;i<3+n;i++)dot(g,-22-i*3,-7+(i%2)*14,2.2,true);break;
   case'eggmark':g.beginPath();g.ellipse(-10,0,8+n*2,5+n,0,0,Math.PI*2);g.stroke();dot(g,-10,0,2,true);break;
   case'forage':for(let i=0;i<2+n;i++){dot(g,-17+i*9,-9+(i%2)*18,2.5,true);line(g,-15+i*9,-7+(i%2)*14,-8+i*7,0);}break;
   case'clone':g.globalAlpha*=.82;g.beginPath();g.ellipse(-15,-7,12+n,6,0,0,Math.PI*2);g.stroke();g.beginPath();g.ellipse(-15,7,12+n,6,0,0,Math.PI*2);g.stroke();line(g,0,-7,8,0);line(g,0,7,8,0);break;
   case'lock':arc(g,5,0,8+n,-1.5,1.5);g.strokeRect(8,-5,8,10);dot(g,12,0,1.5,true);break;
  }
 }
 function paintUnder(g,sc,e,p,z){
  const b=F.byId.get(e.azRoyalSlotId),warn=!!warning(sc,e),pulse=1+Math.sin(z.age*(warn?10:3)+p.index)*.08;
  const facing=window.__AZ_F10_ANIM303?.state?.(e)?.facing||0;
  g.save();g.translate(Math.round(e.x),Math.round(e.y-4));g.rotate(facing);g.scale(pulse,pulse);g.strokeStyle=b?.color||'#eed09c';g.lineWidth=1;
  g.globalAlpha=warn?.34:.16;g.setLineDash([(p.index%3)+2,2+(p.index%2)]);g.beginPath();g.ellipse(0,3,27+z.phase*3,18+z.phase*2,0,0,Math.PI*2);g.stroke();g.setLineDash([]);
  g.globalAlpha=.12+(z.phasePulse>0?.26:0);shape(g,p,z.phase);g.restore();stats.underlays++;stats.directionalMarkers++;
 }
 function paintOver(g,sc,e,p,z){
  const b=F.byId.get(e.azRoyalSlotId),warn=!!warning(sc,e),col=z.hurt>0?'#fff3ed':b?.color||'#eed09c';
  const facing=window.__AZ_F10_ANIM303?.state?.(e)?.facing||0;
  g.save();g.translate(Math.round(e.x),Math.round(e.y-4));g.rotate(facing);g.lineWidth=1.25;g.lineCap='round';g.lineJoin='round';g.strokeStyle=col;g.fillStyle=col;
  g.globalAlpha=warn?.92:.72+(z.phase-1)*.07;feature(g,p,z.phase,z.age);g.restore();stats.overlays++;
  const x=cap(Math.round(e.x-25),4,574),y=cap(Math.round(e.y-38),17,330);
  g.save();g.globalAlpha=warn?.94:.78;g.font='8px sans-serif';g.textAlign='left';const label=`${p.label} · ${z.phase}/3`;
  const w=Math.ceil(g.measureText(label).width)+8;g.fillStyle='rgba(5,14,19,.78)';g.fillRect(x,y,w,11);g.fillStyle=col;g.fillText(label,x+4,y+8);g.restore();stats.labels++;
 }
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const before=this.clock||0,out=update0.apply(this,arguments),e=this.bossRef;
  if(live(this,e)&&!UI.active){const delta=cap((this.clock||0)-before,0,.12);if(delta)advance(this,e,delta);}return out;};
 const draw0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(g){const e=this.bossRef,p=e&&profiles.get(e.azRoyalSlotId),z=e&&p&&state(e),active=!!(g&&p&&live(this,e)&&!UI.active);
  if(active)try{paintUnder(g,this,e,p,z)}catch(_){try{g.restore()}catch(__){}}
  const out=draw0.apply(this,arguments);
  if(active)try{paintOver(g,this,e,p,z)}catch(_){try{g.restore()}catch(__){}}
  return out;};
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(){const out=enter0.apply(this,arguments);if(this.bossRef?.azRoyalSlotId)delete this.bossRef.__azPresence317;return out;};
 const restore0=RunState.restore;
 RunState.restore=function(sc,snap){const out=restore0.apply(this,arguments);if(out&&sc.bossRef?.azRoyalSlotId)delete sc.bossRef.__azPresence317;return out;};
 window.__AZ_ROYAL_PRESENCE317=Object.freeze({version:'30.17',profiles,rows:Object.freeze(rows.map(x=>Object.freeze([...x]))),stats,live,state,advance,paintUnder,paintOver,
  inspect:()=>({...stats,uniqueFeatures:new Set(rows.map(x=>x[2])).size,uniqueLabels:new Set(rows.map(x=>x[3])).size})});
})();
