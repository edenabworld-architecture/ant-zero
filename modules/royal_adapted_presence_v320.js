'use strict';
/* ANT//ZERO v30.20 — combat-scale morphology for the 38 adapted royals.
 * These marks sit on the approved native bodies; they do not claim 38 new
 * hand-drawn zoological base sprites. Together with v30.17 they give all 73
 * live royal profiles a unique readable feature, phase growth and cast pulse.
 * HP, damage, collision, AI, rewards, cooldowns, RNG, saves and source art are
 * never changed.
 */
(()=>{
 if(window.__AZ_ROYAL_ADAPTED320)return;
 const T=window.__AZ_ROYAL_TACTICS302,R=window.__AZ_ROSTER288,P=window.__AZ_ROYAL_PROFILES302;
 if(!T||!R||!P||R.live.length!==38||P.all.length!==73)throw Error('v30.20 adapted presence requires 38 live and 73 royal profiles');
 const rows=[
  ['Q-001','legion_gaster','군단복부','gaster'],['Q-002','shield_head','방패머리','shield'],
  ['Q-003','dracula_fangs','드라큘라','fang'],['Q-004','trapjaw','덫턱','jaw'],
  ['Q-005','polymorph','초다형','mosaic'],['Q-006','fossil_scythe','백악낫턱','scythe'],
  ['Q-007','fungus_garden','균류정원','fungus'],['Q-008','livestock','지하목축','herd'],
  ['Q-009','leaf_weave','잎베짜기','leaf'],['Q-010','pitcher','식충식물','pitcher'],
  ['Q-011','tide','조수','tide'],['Q-012','honey_vault','황금저장','vault'],
  ['Q-013','usurper','왕위탈취','crown'],['Q-014','rebellion','반역신호','signal'],
  ['Q-015','fused_parasite','결합기생','parasite'],['Q-016','workerless','무노동계급','solitary'],
  ['Q-017','hybrid','이종혈통','hybrid'],['Q-018','succession','생식계승','heir'],
  ['Q-019','polyqueen','다여왕','triple'],['Q-020','titan','에오세거신','titan'],
  ['Q-021','centipede','심층지네','segments'],['Q-022','nomad','원시유목','trail'],
  ['Q-023','twin_trapjaw','동형덫턱','twinjaw'],['Q-024','dimorph_wing','날개양형','dimorph'],
  ['Q-025','procession','행렬사냥','procession'],['Q-026','duel','소군체결투','duel'],
  ['Q-027','selected_heir','계승선별','selected'],['Q-028','egg_forge','고산란','eggs'],
  ['Q-029','homolog_poly','동형다여왕','homolog'],['Q-030','raised_gaster','상향복부','raised'],
  ['Q-032','amber_relic','잔존계통','amber'],['Q-033','abdomen_rider','복부탑승','rider'],
  ['Q-035','double_royal','이중왕실','double'],['Q-043','fungal_ambush','균류잠복','ambush'],
  ['Q-048','trophy_jaw','전문덫턱','trophy'],['Q-058','desert_clone','사막계승','desert'],
  ['Q-063','clone_sync','복제동조핵','sync'],['Q-068','trophic_eggs','영양란','trophic']
 ];
 const hosts=new Map(R.live.map(b=>[b.slot,b]));
 const profiles=new Map(rows.map((r,i)=>[r[0],Object.freeze({slot:r[0],feature:r[1],label:r[2],shape:r[3],index:i,hostId:hosts.get(r[0])?.id||''})]));
 if(profiles.size!==38||R.live.some(b=>!profiles.has(b.slot))||rows.some(r=>!hosts.has(r[0])))throw Error('v30.20 adapted royal roster mismatch');
 const stats={profiles:38,updates:0,underlays:0,overlays:0,labels:0,phaseChanges:0,castsSeen:0,hurtReads:0,directionalMarkers:0,reducedDraws:0};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
 const adapted=p=>p&&p.kind!=='independent'&&profiles.get(p.slot)||null;
 const active=(sc,e)=>{const royal=T.activeBoss(sc,e);return royal&&adapted(royal)?royal:null};
 function state(e,royal){
  const phase=T.currentPhase(royal,e),casts=Number(e.__azRoyal302?.casts||0);
  let z=e.__azAdapted320;
  if(!z||z.id!==royal.id)z=e.__azAdapted320={id:royal.id,phase,casts,age:0,phasePulse:0,castPulse:0,hurt:0,hp:e.hp};
  return z;
 }
 function warning(sc,e){return sc.world?.tele?.some(t=>t.owner===e)||false}
 function advance(sc,e,royal,dt){
  const z=state(e,royal),phase=T.currentPhase(royal,e),casts=Number(e.__azRoyal302?.casts||0);
  z.age+=cap(dt,0,.12);z.phasePulse=Math.max(0,z.phasePulse-dt);z.castPulse=Math.max(0,z.castPulse-dt);z.hurt=Math.max(0,z.hurt-dt);
  if(phase!==z.phase){z.phase=phase;z.phasePulse=.78;stats.phaseChanges++;}
  if(casts>z.casts){z.casts=casts;z.castPulse=.54;stats.castsSeen++;}
  if(e.hp<z.hp){z.hurt=.22;stats.hurtReads++;}z.hp=e.hp;stats.updates++;return z;
 }
 function line(g,a,b,c,d){g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}
 function arc(g,x,y,r,a,b){g.beginPath();g.arc(x,y,r,a,b);g.stroke()}
 function dot(g,x,y,r,fill=true){g.beginPath();g.arc(x,y,r,0,Math.PI*2);fill?g.fill():g.stroke()}
 function poly(g,pts,fill=false){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();fill?g.fill():g.stroke()}
 function diamond(g,x,y,r){poly(g,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]])}
 function bodyMark(g,p,n){
  const q=n-1;
  switch(p.shape){
   case'gaster':g.beginPath();g.ellipse(-13,0,17+q*2,12+q,0,0,Math.PI*2);g.stroke();for(let i=-1;i<=1;i++)line(g,-17+i*7,-10,-17+i*7,10);break;
   case'shield':poly(g,[[3,-15-q],[20,-10],[23,0],[20,10],[3,15+q],[-2,0]]);line(g,9,-9,9,9);break;
   case'fang':line(g,11,-9,23,-2);line(g,11,9,23,2);line(g,23,-2,18,0);line(g,23,2,18,0);break;
   case'jaw':arc(g,10,0,16+q,-1.4,1.4);line(g,13,-15,27,-7);line(g,13,15,27,7);break;
   case'mosaic':for(let i=0;i<4+n;i++){const x=-19+(i%3)*10,y=-10+Math.floor(i/3)*10;diamond(g,x,y,4);}break;
   case'scythe':arc(g,7,-1,21+q,-1.75,.2);arc(g,7,1,21+q,-.2,1.75);line(g,14,-19,27,-12);break;
   case'fungus':for(let i=0;i<n+1;i++){const x=-18+i*10;line(g,x,-5,x,-13-i);arc(g,x,-13-i,5,Math.PI,Math.PI*2);}break;
   case'herd':for(let i=0;i<n+2;i++){dot(g,-19+i*7,-8+(i%2)*16,2.3,true);line(g,-17+i*7,-6+(i%2)*12,-8+i*5,0);}break;
   case'leaf':for(let i=0;i<n+1;i++){poly(g,[[-19+i*10,0],[-13+i*10,-9],[-5+i*10,0],[-13+i*10,9]]);line(g,-18+i*10,0,-6+i*10,0);}break;
   case'pitcher':g.beginPath();g.ellipse(-8,1,10+q,15+q,0,0,Math.PI*2);g.stroke();arc(g,-8,-12-q,9,Math.PI,Math.PI*2);line(g,2,-9,10,-15);break;
   case'tide':for(let i=0;i<n+1;i++){g.beginPath();g.moveTo(-23+i*8,4);g.quadraticCurveTo(-19+i*8,-8,-15+i*8,4);g.stroke();}break;
   case'vault':for(let i=0;i<n+2;i++){diamond(g,-19+i*8,(i%2?6:-5),5);dot(g,-19+i*8,(i%2?6:-5),1.4,true);}break;
   case'crown':poly(g,[[-14,-8],[-10,-18-q],[-3,-10],[4,-19-q],[10,-9],[16,-17-q],[18,-4]]);break;
   case'signal':line(g,-20,0,19,0);for(let i=-2;i<=2;i++){line(g,i*7,-5,i*7,-13-q);dot(g,i*7,-15-q,1.8,true);}break;
   case'parasite':arc(g,-8,0,17+q,-1.4,1.4);for(let i=-1;i<=1;i++)line(g,-4,i*7,-21-q*2,i*10);break;
   case'solitary':dot(g,-5,0,13+q,false);line(g,-24,0,-18,0);line(g,8,0,20,0);dot(g,-5,0,2,true);break;
   case'hybrid':poly(g,[[-23,-10],[-4,0],[-23,10]]);arc(g,2,0,16+q,-1.4,1.4);diamond(g,-3,0,4);break;
   case'heir':diamond(g,-7,0,10+q);diamond(g,-7,0,5);line(g,-7,-15-q,-7,-21-q);dot(g,-7,-23-q,2,true);break;
   case'triple':for(let i=-1;i<=1;i++){dot(g,-10,i*9,7+q,false);line(g,-3,i*9,11,0);}break;
   case'titan':g.beginPath();g.ellipse(-5,0,27+q*2,17+q,0,0,Math.PI*2);g.stroke();line(g,-23,-11,-28,-18-q);line(g,-23,11,-28,18+q);break;
   case'segments':for(let i=0;i<5+n;i++)dot(g,-24+i*7,Math.sin(i)*4,5,false);break;
   case'trail':for(let i=0;i<4+n;i++){dot(g,-27+i*8,(i%2?7:-7),1.8,true);if(i)line(g,-27+(i-1)*8,((i-1)%2?7:-7),-27+i*8,(i%2?7:-7));}break;
   case'twinjaw':arc(g,10,-5,13+q,-1.5,1.1);arc(g,10,5,13+q,-1.1,1.5);line(g,15,-15,27,-9);line(g,15,15,27,9);break;
   case'dimorph':arc(g,-4,-2,21+q,3.3,5.8);arc(g,-4,4,14+q,.5,2.9);dot(g,-14,-4,2,true);break;
   case'procession':for(let i=0;i<4+n;i++){dot(g,-25+i*9,(i%2?4:-4),3,false);if(i)line(g,-22+(i-1)*9,((i-1)%2?4:-4),-28+i*9,(i%2?4:-4));}break;
   case'duel':line(g,-1,-14-q,22,10);line(g,-1,14+q,22,-10);dot(g,-1,-14-q,2,true);dot(g,-1,14+q,2,true);break;
   case'selected':for(let i=0;i<3+n;i++)dot(g,-19+i*9,(i%2?7:-7),3,false);diamond(g,8,0,6+q);break;
   case'eggs':for(let i=0;i<4+n;i++){g.beginPath();g.ellipse(-22+(i%4)*8,-6+Math.floor(i/4)*12,3,4+q,0,0,Math.PI*2);g.stroke();}break;
   case'homolog':for(let i=-1;i<=1;i++){g.beginPath();g.ellipse(-10,i*7,12+q,5,0,0,Math.PI*2);g.stroke();}break;
   case'raised':g.beginPath();g.ellipse(-15,-8-q*2,18+q,11+q,0,0,Math.PI*2);g.stroke();line(g,-2,-3,12,7);break;
   case'amber':diamond(g,-7,0,14+q);poly(g,[[-13,-3],[-7,-9],[-1,-3],[-7,7]]);dot(g,-7,-1,2,true);break;
   case'rider':g.beginPath();g.ellipse(-14,4,19+q,11+q,0,0,Math.PI*2);g.stroke();dot(g,-10,-9,6,false);line(g,-10,-3,-10,4);break;
   case'double':dot(g,-11,-7,10+q,false);dot(g,-11,7,10+q,false);line(g,-1,-7,12,0);line(g,-1,7,12,0);break;
   case'ambush':for(let i=0;i<n+2;i++){const x=-20+i*8;line(g,x,4,x,-8-i%2*4);arc(g,x,-8-i%2*4,4,Math.PI,Math.PI*2);}line(g,-25,9,16,9);break;
   case'trophy':arc(g,10,0,17+q,-1.45,1.45);for(let i=-1;i<=1;i++){line(g,12,i*6,26,i*9);dot(g,27,i*9,1.7,true);}break;
   case'desert':for(let i=0;i<3+n;i++){diamond(g,-20+i*9,(i%2?6:-6),4+q*.3);line(g,-18+i*9,(i%2?3:-3),-13+i*8,0);}break;
   case'sync':dot(g,-14,-7,8+q,false);dot(g,-14,7,8+q,false);dot(g,3,0,5+q,false);line(g,-6,-7,-1,-2);line(g,-6,7,-1,2);dot(g,3,0,1.5,true);break;
   case'trophic':for(let i=0;i<3+n;i++){g.beginPath();g.ellipse(-19+i*9,(i%2?6:-6),4+q,3+q*.5,0,0,Math.PI*2);g.stroke();dot(g,-19+i*9,(i%2?6:-6),1.2,true);}break;
  }
 }
 function paintUnder(g,sc,e,royal,p,z){
  const reduced=!!Save.data?.opt?.reducedMotion,warn=warning(sc,e),pulse=reduced?1:1+Math.sin(z.age*(warn?9:3)+p.index)*.055+(z.phasePulse>0?.05:0);
  if(reduced)stats.reducedDraws++;
  g.save();g.translate(Math.round(e.x),Math.round(e.y-4));g.rotate(Number.isFinite(e.face)?e.face:0);g.scale(pulse,pulse);
  g.strokeStyle=royal.color||'#e5c290';g.lineWidth=1;g.globalAlpha=warn?.32:.14;g.setLineDash([2+p.index%4,2]);
  g.beginPath();g.ellipse(0,4,27+z.phase*3,17+z.phase*2,0,0,Math.PI*2);g.stroke();g.setLineDash([]);g.restore();stats.underlays++;stats.directionalMarkers++;
 }
 function paintOver(g,sc,e,royal,p,z){
  const warn=warning(sc,e),reduced=!!Save.data?.opt?.reducedMotion,col=z.hurt>0?'#fff5ee':royal.color||'#e5c290';
  g.save();g.translate(Math.round(e.x),Math.round(e.y-4));g.rotate(Number.isFinite(e.face)?e.face:0);g.strokeStyle=col;g.fillStyle=col;g.lineWidth=1.25;g.lineCap='round';g.lineJoin='round';
  g.globalAlpha=warn?.95:.72+(z.phase-1)*.07+(reduced?0:Math.min(.12,z.castPulse));bodyMark(g,p,z.phase);g.restore();stats.overlays++;
  const x=cap(Math.round(e.x-27),4,570),y=cap(Math.round(e.y-39),16,330),label=`${p.label} · ${z.phase}/3`;
  g.save();g.font='8px sans-serif';g.textAlign='left';const w=Math.ceil(g.measureText(label).width)+8;g.globalAlpha=warn?.95:.8;g.fillStyle='rgba(5,14,19,.8)';g.fillRect(x,y,w,11);g.fillStyle=col;g.fillText(label,x+4,y+8);g.restore();stats.labels++;
 }
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const before=this.clock||0,out=update0.apply(this,arguments),e=this.bossRef,royal=e&&active(this,e);if(royal&&G.sc===this&&!UI.active){const d=cap((this.clock||0)-before,0,.12);if(d)advance(this,e,royal,d);}return out};
 const draw0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(g){const e=this.bossRef,royal=e&&active(this,e),p=adapted(royal),z=p&&state(e,royal),show=!!(g&&p&&G.sc===this&&!UI.active&&e.hp>0&&!e.dead);
  if(show)try{paintUnder(g,this,e,royal,p,z)}catch(_){try{g.restore()}catch(__){}}
  const out=draw0.apply(this,arguments);
  if(show)try{paintOver(g,this,e,royal,p,z)}catch(_){try{g.restore()}catch(__){}}
  return out};
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(){const out=enter0.apply(this,arguments);if(this.bossRef)delete this.bossRef.__azAdapted320;return out};
 const restore0=RunState.restore;
 RunState.restore=function(sc,snap){const out=restore0.apply(this,arguments);if(out&&sc.bossRef)delete sc.bossRef.__azAdapted320;return out};
 window.__AZ_ROYAL_ADAPTED320=Object.freeze({version:'30.20',rows:Object.freeze(rows.map(r=>Object.freeze([...r]))),profiles,stats,adapted,active,state,advance,paintUnder,paintOver,
  inspect:()=>({...stats,uniqueFeatures:new Set(rows.map(r=>r[1])).size,uniqueLabels:new Set(rows.map(r=>r[2])).size,adapted:profiles.size,independent:window.__AZ_ROYAL_PRESENCE317?.profiles?.size||0,total:(window.__AZ_ROYAL_PRESENCE317?.profiles?.size||0)+profiles.size})});
})();
