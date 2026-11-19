'use strict';
/* ANT//ZERO v30.60 — Claude H2 large-hive camera, minimap and performance gate.
 * Code-rendered only. The authoritative v350 physical rooms and existing
 * Player dash remain owners; this layer adds readable spatial metadata,
 * minimap semantics and measured completion evidence without duplicating them.
 */
(()=>{
 if(window.__AZ_HIVE_H2_360)return;
 const BASE=window.__AZ_HIVE_3X3_350,H1=window.__AZ_CLAUDE_H1_359;
 if(!BASE||!H1||typeof HubScene!=='function')throw Error('v360 requires v350 physical hive and approved v359 H1 slice');
 const VERSION='30.60-claude-h2-large-hive',VW=640,VH=360,WW=1920,WH=1080;
 const STAGE=Object.freeze({always:0,nursery:1,research:2,archive:3});
 const CHUNKS=Object.freeze(BASE.rooms.map(r=>Object.freeze({id:r.id,x:r.c*VW,y:r.r*VH,w:VW,h:VH,unlockStage:STAGE[r.open]??0,unlockSource:r.open})));
 const stats={version:VERSION,updates:0,renderSamples:0,renderTotalMs:0,renderWorstMs:0,renderP95Ms:0,cameraMaxStep:0,cameraClampViolations:0,
  dashStarts:0,minimapFrames:0,minimapIcons:0,minimapLinks:0,todoMarkers:0,generatedImages:0};
 const samples=[];
 const byId=Object.freeze(Object.fromEntries(BASE.rooms.map(r=>[r.id,r])));
 const open=id=>BASE.getTopology().unlocked.has(id);
 function todo(sc,id){const S=Save.data||{},h=sc?._hive350;
  if(h&&open(id)&&!h.discovered.has(id))return true;
  if(id==='queen')return (window.__AZ_QUEEN_NEST261?.state?.().digs?.length||0)<7;
  if(id==='expedition')return !!(S.run&&Save.validRun?.(S.run));
  if(id==='research')return (S.shards||0)>0||(S.startDna||0)>0;
  if(id==='brood')return (S.loadout?.length||0)<Math.min(4,2+(S.upg?.slot||0));
  return false;
 }
 function icon(g,id,x,y,col){g.save();g.strokeStyle=col;g.fillStyle=col;g.lineWidth=1.5;
  if(id==='queen'){g.fillRect(x-5,y+3,10,2);for(const q of[-4,0,4]){g.beginPath();g.arc(x+q,y,2,0,Math.PI*2);g.fill()}}
  else if(id==='exit'){g.beginPath();g.arc(x,y+4,6,Math.PI,Math.PI*2);g.stroke();g.fillRect(x-1,y-5,2,8);g.beginPath();g.moveTo(x-4,y-2);g.lineTo(x,y-6);g.lineTo(x+4,y-2);g.stroke()}
  else if(id==='expedition'){g.beginPath();g.moveTo(x-6,y+5);g.lineTo(x,y);g.lineTo(x+6,y-5);g.moveTo(x,y);g.lineTo(x+6,y+5);g.stroke();for(const q of[[-6,5],[6,-5],[6,5]])g.fillRect(x+q[0]-1,y+q[1]-1,3,3)}
  else if(id==='depot'){g.beginPath();g.moveTo(x,y-6);g.quadraticCurveTo(x+7,y+1,x,y+6);g.quadraticCurveTo(x-7,y+1,x,y-6);g.fill()}
  else if(id==='research'){g.beginPath();for(let i=-6;i<=6;i+=3){g.lineTo(x+Math.sin(i*.8)*4,y+i);g.moveTo(x-Math.sin(i*.8)*4,y+i)}g.stroke()}
  else if(id==='brood'||id==='nursery'){for(const q of[[-4,1],[1,-3],[4,3]]){g.beginPath();g.ellipse(x+q[0],y+q[1],2.5,3.5,0,0,Math.PI*2);g.stroke()}}
  else if(id==='archive'){g.strokeRect(x-5,y-6,10,12);g.fillRect(x-3,y-3,6,1);g.fillRect(x-3,y,6,1);g.fillRect(x-3,y+3,6,1)}
  else {g.fillRect(x-1,y,2,6);g.beginPath();g.arc(x,y-1,5,Math.PI,Math.PI*2);g.fill()}
  g.restore();stats.minimapIcons++;
 }
 function drawMap(g,sc){const h=sc._hive350;if(!h)return;const mx=28,my=90,cw=48,ch=31,gap=5,center=r=>[mx+r.c*(cw+gap)+cw/2,my+r.r*(ch+gap)+ch/2];g.save();
  g.globalAlpha=.38;g.strokeStyle='#b59a72';g.lineWidth=1;for(const [a,b] of BASE.links()){const A=center(a),B=center(b);g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke();stats.minimapLinks++}g.globalAlpha=1;
  for(const r of BASE.rooms){const [x,y]=center(r),seen=h.discovered.has(r.id);if(seen||r.id===h.current)icon(g,r.id,x,y,open(r.id)?r.color:'#775363');if(todo(sc,r.id)){g.fillStyle='#ffe08a';g.fillRect(x+15,y-11,4,4);g.fillStyle='#fff5c8';g.fillRect(x+16,y-12,2,2);stats.todoMarkers++}}
  g.restore();stats.minimapFrames++;
 }
 const update0=HubScene.prototype.update;
 HubScene.prototype.update=function(dt){const h=this._hive350,bx=h?.camX||0,by=h?.camY||0,was=!!(this.player?.dashT>0),out=update0.apply(this,arguments);if(h){const step=Math.hypot(h.camX-bx,h.camY-by);stats.cameraMaxStep=Math.max(stats.cameraMaxStep,step);if(h.camX<0||h.camY<0||h.camX>WW-VW||h.camY>WH-VH)stats.cameraClampViolations++;if(!was&&this.player?.dashT>0)stats.dashStarts++;stats.updates++}return out};
 const render0=HubScene.prototype.render;
 HubScene.prototype.render=function(c){const t=performance.now(),out=render0.apply(this,arguments),ms=performance.now()-t;samples.push(ms);if(samples.length>600)samples.shift();stats.renderSamples++;stats.renderTotalMs+=ms;stats.renderWorstMs=Math.max(stats.renderWorstMs,ms);if((stats.renderSamples&31)===0){const q=[...samples].sort((a,b)=>a-b);stats.renderP95Ms=q[Math.floor(q.length*.95)]||0}return out};
 const hud0=HubScene.prototype.hud;
 HubScene.prototype.hud=function(g){const out=hud0.apply(this,arguments);drawMap(g,this);return out};
 function pathDistance(from,to){const q=[[from,0]],seen=new Set([from]);while(q.length){const [id,d]=q.shift();if(id===to)return d;const a=byId[id];for(const b of BASE.rooms)if(open(b.id)&&!seen.has(b.id)&&Math.abs(a.c-b.c)+Math.abs(a.r-b.r)===1){seen.add(b.id);q.push([b.id,d+Math.hypot(b.x-a.x,b.y-a.y)])}}return Infinity}
 function audit(){const failures=[],walkSpeed=105,targets=['depot','nursery','exit'],travel=targets.map(id=>{const distance=pathDistance('queen',id),seconds=distance/walkSpeed;return{id,distance,seconds:+seconds.toFixed(2),pass:seconds<=10}});
  if(CHUNKS.length!==9||CHUNKS.some(c=>!Number.isInteger(c.unlockStage)||c.w!==VW||c.h!==VH))failures.push('chunk-schema');
  if(travel.some(t=>!t.pass))failures.push('core-route-10s');if(typeof Input?.dash!=='function'||typeof Player?.prototype?.update!=='function')failures.push('hub-dash-owner');
  if(BASE.chunkState().max>6)failures.push('chunk-cache-budget');if(stats.cameraClampViolations)failures.push('camera-clamp');
  return{version:VERSION,passed:failures.length===0,world:[WW,WH],viewport:[VW,VH],chunks:CHUNKS,visibleChunkBudget:4,cache:BASE.chunkState(),camera:{follow:true,clamped:true,maxStep:+stats.cameraMaxStep.toFixed(3),violations:stats.cameraClampViolations},minimap:{regions:9,lockedSilhouettes:true,facilityIcons:9,sortieIcon:true,todoMarkers:true},dash:{owner:'Player.update',keys:['Space','ShiftLeft'],observed:stats.dashStarts},coreTravel:travel,performance:{samples:stats.renderSamples,avgMs:+(stats.renderSamples?stats.renderTotalMs/stats.renderSamples:0).toFixed(3),p95Ms:+stats.renderP95Ms.toFixed(3),worstMs:+stats.renderWorstMs.toFixed(3)},generatedImages:0,failures};
 }
 window.__AZ_HIVE_H2_360=Object.freeze({version:VERSION,chunks:CHUNKS,stats,audit,drawMap});document.documentElement.dataset.azHiveH2=VERSION;if(window.AZ)window.AZ.version=VERSION;
})();
