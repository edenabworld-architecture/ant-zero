'use strict';
/* ANT//ZERO 30.10 — one authoritative deterministic combat-chamber blueprint.
 * No global RNG, no changes to physics/save versions or original PNG contracts.
 * Generated geometry is derived from existing node.seed and reconstituted after
 * continue/re-enter; only mutable trigger/spawn state belongs in RunState.
 */
(()=>{
 if(window.__AZ_CHAMBERS310)return;
 if(typeof RunScene!=='function'||typeof RunState!=='object'||typeof makeBreakableProp!=='function'||typeof mulberry32!=='function')throw Error('chamber 310: missing runtime');
 const VERSION='30.10-seeded-rooms', TYPES=['combat','elite','midboss','boss'],
  SHAPES=['fork','buttress','crescent','crossfire','ribcage','flank','citadel','nursery'],
  TRAPS=['root_lane','salt_wave','spore_bloom','pinch','crystal_pulse','ambush_ring'],
  COLORS={thorn_savanna:'#dfb66c',tideglass_littoral:'#80dbed',fungal_ossuary:'#b6db9a'},
  STATS={entries:0,blueprints:0,obstacles:0,traps:0,props:0,triggered:0,hits:0,dodges:0,saved:0,restored:0,avoided:0,paths:0,spawns:0};
 const cv=(v,min,max,def=min)=>Number.isFinite(+v)?Math.max(min,Math.min(max,+v)):def;
 const key=(str)=>{let h=0x811c9dc5;for(const c of String(str||''))h=Math.imul(h^c.charCodeAt(0),0x01000193)|0;return h|0;};
 const fresh=(sc)=>{const w=sc.world,n=sc.node,stage=cv(n?.layer,0,100,0),seed=(Number(n?.seed)||0)|0;
  const salt=Math.imul(key(sc.target||sc.campaign||'origin'),0x45d9f3b)^Math.imul(stage+1,0x119de1f3);
  const h=(seed^salt^Math.imul((n?.idx||0)+1,0x5bd1e995))|0;
  return{version:1,world:w,seed,stage,node:n?.id,shape:SHAPES[((h>>>0)%SHAPES.length)],trap:TRAPS[(((h>>>5)+stage)%TRAPS.length)],serial:0,
   spawnSerial:0,nextAt:cv(sc.elapsed,0,1e8,0)+9+(h>>>16)%6,level:Math.min(5,1+Math.floor(stage/2)),armed:0,obstacles:[],hazards:[],props:[],walkable:true,signature:h>>>0,
   tint:COLORS[sc.target]||(w?.bio?.edge||'#b1a5d4')};};
 const centerReserve=(x,y,r)=>[
  [320,292,68],[320,110,76],[320,204,42],[320,78,35]
 ].some(a=>Math.hypot(x-a[0],y-a[1])<a[2]+r);
 function collides(w,x,y,r,more=[],props=[]){
  if(!w.inside(x,y,r+10)||centerReserve(x,y,r))return true;
  for(const a of [...w.obstacles,...more])if(Math.hypot(x-a.x,y-a.y)<r+a.r+12)return true;
  for(const a of w.hazards||[])if(Math.hypot(x-a.x,y-a.y)<r+a.r+12)return true;
  for(const a of [...(w.props||[]),...props])if(!a.dead&&Math.hypot(x-a.x,y-a.y)<r+a.r+8)return true;
  // Existing opening-wave actors may overlap a newly authored pillar: shift
  // them with world.constrain after placement rather than deleting the layout.
  return false;
 }
 function anchors(z){const s=z.shape;
  const layout={
   fork:[[-153,-54],[-103,42],[139,-44],[178,49],[-201,20],[203,-17]],
   buttress:[[-190,-30],[-140,40],[-152,-79],[155,-49],[199,9],[152,73]],
   crescent:[[-166,-42],[-134,-3],[-149,42],[141,-54],[170,-8],[147,38]],
   crossfire:[[-175,0],[-130,-66],[173,3],[119,65],[-198,75],[199,-69]],
   ribcage:[[-191,-60],[-151,3],[-182,66],[180,-64],[155,4],[184,69]],
   flank:[[-154,-72],[-191,-7],[-148,71],[148,-71],[190,7],[154,73]],
   citadel:[[-190,5],[-160,-61],[-139,57],[195,5],[157,-58],[142,57]],
   nursery:[[-170,-50],[-138,1],[-178,57],[167,-46],[136,5],[171,61]]
  }[s];return layout||layout.fork;
 }
 function connected(w,additional){
  const step=12,wid=54,hei=30,open=Array(wid*hei).fill(false),blocked=[...w.obstacles,...additional];
  const valid=(i,j)=>{const x=i*step+4,y=j*step+4;return w.inside(x,y,8)&&!blocked.some(o=>Math.hypot(x-o.x,y-o.y)<o.r+8)};
  for(let j=0;j<hei;j++)for(let i=0;i<wid;i++)open[j*wid+i]=valid(i,j);
  const nearest=(x,y)=>{let best=-1,d=Infinity;for(let j=0;j<hei;j++)for(let i=0;i<wid;i++){const u=j*wid+i;if(!open[u])continue;const t=(i*step+4-x)**2+(j*step+4-y)**2;if(t<d){d=t;best=u;}}return best};
  const start=nearest(320,292),goal=nearest(320,110),left=nearest(180,204),right=nearest(460,204);if(start<0||goal<0||left<0||right<0)return false;
  const vis=new Uint8Array(wid*hei),queue=new Int32Array(wid*hei);let h=0,t=0;vis[start]=1;queue[t++]=start;
  while(h<t){const v=queue[h++],j=Math.floor(v/wid),i=v%wid;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const ix=i+dx,jy=j+dy;if(ix<0||jy<0||ix>=wid||jy>=hei)continue;const u=jy*wid+ix;if(open[u]&&!vis[u]){vis[u]=1;queue[t++]=u;}}}
  STATS.paths++;return !!(vis[goal]&&vis[left]&&vis[right]);
 }
 function place(z){const w=z.world,R=mulberry32(z.signature^0x6c42f5a1),places=anchors(z);
  for(let k=0;k<places.length;k++){
   const [ox,oy]=places[k],x=Math.round(320+ox+(R()-.5)*15),y=Math.round(204+oy+(R()-.5)*12),r=9+((R()*6)|0);
   if(collides(w,x,y,r,z.obstacles))continue;
   const o={x,y,r,az310:1};z.obstacles.push(o);
   if(!connected(w,z.obstacles)){z.obstacles.pop();STATS.avoided++;}
  }
  // Safe extra search for rooms whose native pillars overlap all authored
  // anchors. Reject candidates whenever they disconnect the guaranteed route.
  for(let tries=0;z.obstacles.length<3&&tries<120;tries++){
   const side=tries%2?-1:1,ring=tries%4,x=Math.round(320+side*(120+(ring%2)*52+(R()-.5)*26)),
    y=Math.round(131+(Math.floor(tries/4)%6)*31+(R()-.5)*12),r=8+(R()*5|0);
   if(collides(w,x,y,r,z.obstacles))continue;
   z.obstacles.push({x,y,r,az310:1});
   if(!connected(w,z.obstacles)){z.obstacles.pop();STATS.avoided++;}
  }
  for(const o of z.obstacles)w.obstacles.push(o);
  z.walkable=connected(w,[]);STATS.obstacles+=z.obstacles.length;
  // Preserve existing ecology props; supplement with 4-6 authored landmark pieces.
  const kinds=z.shape==='nursery'?['egg','cocoon','mushroom','aphid','cocoon','egg']:
   z.shape==='citadel'?['ore','rock','rock','ore','carcass','ore']:
   z.trap==='spore_bloom'?['mushroom','cocoon','aphid','carcass','mushroom','egg']:
   ['ore','egg','rock','mushroom','carcass','cocoon'];
  for(let tries=0;z.props.length<4+Math.min(2,Math.floor(z.stage/2))&&tries<150;tries++){
   const k=kinds[(tries+((z.signature>>>4)%kinds.length))%kinds.length],x=Math.round(112+R()*416),y=Math.round(114+R()*181),r=12;
   if(collides(w,x,y,r,[],z.props))continue;
   const pr=makeBreakableProp(k,x,y,R);pr.az310=true;z.props.push(pr);w.props.push(pr);
  }
  STATS.props+=z.props.length;
  for(let tries=0;z.hazards.length<2+(z.stage>=4?1:0)&&tries<90;tries++){
   const x=Math.round(114+R()*412),y=Math.round(135+R()*123),r=15+(R()*6|0);
   if(!w.inside(x,y,r+5)||Math.hypot(x-320,y-292)<r+32||Math.hypot(x-320,y-110)<r+30||
      [...w.obstacles,...(w.hazards||[]),...z.hazards].some(a=>Math.hypot(x-a.x,y-a.y)<r+a.r+5)||
      (w.props||[]).some(a=>!a.dead&&Math.hypot(x-a.x,y-a.y)<r+a.r+2))continue;
   z.hazards.push({x,y,r,kind:z.trap,id:tries,phase:R()*6.283});
  }
  STATS.traps+=z.hazards.length;
  drawStatic(z);
 }
 function drawStatic(z){const w=z.world,c=w.bg?.getContext?.('2d');if(!c)return;
  c.save();c.imageSmoothingEnabled=false;
  for(const o of z.obstacles){const x=Math.round(o.x),y=Math.round(o.y),r=Math.round(o.r);
   c.fillStyle='rgba(0,0,0,.46)';c.beginPath();c.ellipse(x+2,y+4,r+4,Math.max(3,r*.56),0,0,Math.PI*2);c.fill();
   c.fillStyle='#20191e';c.beginPath();c.ellipse(x,y,r,Math.max(4,r*.7),0,0,Math.PI*2);c.fill();
   c.fillStyle=z.tint;c.globalAlpha=.42;c.fillRect(x-r+3,y-r*.40,Math.max(3,r-2),2);c.fillRect(x-r+4,y-r*.13,3,2);
   c.globalAlpha=1;c.fillStyle='#8b7a78';c.fillRect(x-r*.40|0,y-r*.45|0,Math.max(3,r*.6|0),2);
   c.fillStyle='#382e35';c.fillRect(x-r*.10|0,y+2,Math.max(2,r*.4|0),3);
  }
  for(const h of z.hazards){const x=h.x,y=h.y,r=h.r;c.globalAlpha=.36;c.strokeStyle=z.tint;c.lineWidth=1;
   c.beginPath();c.ellipse(x,y,r,r*.68,0,0,Math.PI*2);c.stroke();c.fillStyle=z.tint;
   for(let i=0;i<4;i++){const a=h.phase+i*Math.PI/2;c.fillRect(Math.round(x+Math.cos(a)*r)-1,Math.round(y+Math.sin(a)*r*.68)-1,2,2);}
  }
  c.restore();
 }
 function spawnPoint(z,inset){const w=z.world,seq=z.spawnSerial++,s=z.shape,seed=(z.signature^Math.imul(seq+1,0x63d83595))|0,R=mulberry32(seed);
  const sectors={fork:[2.4,0.7,3.02,.1,3.8,5.65],buttress:[3.15,.08,2.3,.82,4.0,5.4],crescent:[2.7,.5,3.6,5.9,2.2,.8],crossfire:[3.15,0,2.45,.7,3.6,5.75],ribcage:[2.85,.25,3.7,5.6,2.15,.94],flank:[3.3,6.1,2.7,.4,3.9,5.45],citadel:[2.5,.6,3.1,6.15,3.7,5.65],nursery:[3,0,2.2,.9,3.8,5.5]}[s];
  const a=sectors[seq%sectors.length]+(R()-.5)*.25,factor=cv(inset,.55,.95,.85)*(0.86+R()*.1),rad=w.B.R(a)*factor,
   x=w.B.cx+Math.cos(a)*w.B.rx*rad,y=w.B.cy+Math.sin(a)*w.B.ry*rad;
  if(w.inside(x,y,12)&&!w.obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<o.r+15)&&
   !w.hazards.some(o=>Math.hypot(x-o.x,y-o.y)<o.r+12)&&Math.hypot(x-320,y-292)>62){STATS.spawns++;return{x,y,ang:a};}
  // Deterministic fallback has no global random dependency and does not
  // reduce variety: all six lanes are retried in rotated order.
  for(let i=0;i<8;i++){const b=a+(i+1)*.61,rr=w.B.R(b)*.76,px=w.B.cx+Math.cos(b)*w.B.rx*rr,py=w.B.cy+Math.sin(b)*w.B.ry*rr;
   if(w.inside(px,py,12)&&!w.obstacles.some(o=>Math.hypot(px-o.x,py-o.y)<o.r+14))return{x:px,y:py,ang:b};}
  return{x:320,y:204,ang:a};
 }
 function damage(sc,mark){const p=sc.player;if(!p||p.dashT>0)return false;let hit=false;
  if(mark.kind==='line'){const dx=p.x-mark.x,dy=p.y-mark.y,u=Math.cos(mark.a),v=Math.sin(mark.a),along=dx*u+dy*v,cross=Math.abs(dx*v-dy*u);
   hit=along>=-(p.r||5)&&along<=mark.len+(p.r||5)&&cross<mark.w/2+(p.r||5);
  }else hit=Math.hypot(p.x-mark.x,p.y-mark.y)<mark.r+(p.r||5);
  if(!hit){STATS.dodges++;return false;}
  const kind=mark.hazardType||'root_lane';let dmg=cv(1.4+sc.layer*.25,1,4,2);
  if(kind==='salt_wave')dmg*=.83;
  if(kind==='crystal_pulse')dmg*=1.2;
  p.hurt(dmg,mark.x,mark.y);
  if(kind==='root_lane')p.tangleT=Math.max(p.tangleT||0,.55);
  if(kind==='salt_wave'){
   const kick=20+sc.layer*2;p.x+=Math.cos(mark.a)*kick;p.y+=Math.sin(mark.a)*kick*.55;
   p.tangleT=Math.max(p.tangleT||0,.25);sc.world.constrain(p);
  }
  if(kind==='spore_bloom')p.venomT=Math.max(p.venomT||0,1.2);
  if(kind==='pinch')p.tangleT=Math.max(p.tangleT||0,.32);
  if(kind==='crystal_pulse'){p.ward=Math.max(0,(p.ward||0)-1);p.tangleT=Math.max(p.tangleT||0,.17);}
  if(kind==='ambush_ring'){
   p.x+=(mark.x-p.x)*.15;p.y+=(mark.y-p.y)*.15;sc.world.constrain(p);
  }
  STATS.hits++;return true;
 }
 function cast(sc,z){if(!z.hazards.length||sc.world.tele.length>=6)return false;
  const w=sc.world,p=sc.player,id=z.serial++%z.hazards.length,h=z.hazards[id],odd=z.serial%2,kind=z.trap,
   line=['root_lane','salt_wave','pinch'].includes(kind),
   spec={root_lane:{w:12,len:246,dur:1.05},salt_wave:{w:27,len:300,dur:1.14},
    spore_bloom:{r:31,dur:1.02},pinch:{w:11,len:255,dur:1.18},
    crystal_pulse:{r:38,dur:1.28},ambush_ring:{r:25,dur:1.07}}[kind];
  const angle=Math.atan2(p.y-h.y,p.x-h.x)+(odd?.08:-.08),n=kind==='pinch'?2:1;
  for(let i=0;i<n;i++){
   const mark={kind:line?'line':'circle',x:h.x,y:h.y,a:angle+(i-(n-1)/2)*.29,
    len:line?spec.len+z.level*14:0,w:line?spec.w+(z.level>=3?2:0):0,r:line?0:spec.r+z.level*2,
    col:z.tint,t:0,dur:spec.dur+(z.serial%3)*.07,az310:z.signature,owner:null,hazardType:kind};
   mark.fn=()=>{if(sc.world!==w||sc.cleared||sc.done||w.__az310!==z)return;
    damage(sc,mark);try{if(typeof FX?.ring==='function')FX.ring(h.x,h.y,26,z.tint,.2,2)}catch(_){}};
   w.tele.push(mark);
  }
  STATS.triggered++;return true;
 }
 function eligible(sc){return !!(sc&&sc.world&&sc.node&&!sc.training&&!sc.done&&TYPES.includes(sc.node.type));}
 function apply(sc,n,opts){const w=sc.world,z=fresh(sc);w.__az310=z;sc.__az310=z;place(z);
  w.randomEdge=(inset)=>spawnPoint(z,inset);
  // Existing spawn system has already run. Reposition any actors placed inside
  // newly added pillars, without moving the scripted guardian or the player.
  for(const e of w.enemies){if(z.obstacles.some(o=>Math.hypot(e.x-o.x,e.y-o.y)<o.r+(e.r||5)))w.constrain(e);}
  w.constrain(sc.player);STATS.entries++;STATS.blueprints++;
  return z;
 }
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const out=enter0.apply(this,arguments);if(eligible(this))apply(this,n,opts);else{this.__az310=null;if(this.world)this.world.__az310=null;}return out;};
 const upd0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const out=upd0.apply(this,arguments),z=this.__az310;if(!z||z.world!==this.world||this.cleared||this.done||UI.active||G.sc!==this)return out;
  const t=cv(this.elapsed,0,1e8,0);if(t>=z.nextAt){cast(this,z);z.nextAt=t+cv(8+z.level*.5+z.serial%3,8,15);}
  return out;};
 const draw0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){const out=draw0?.apply(this,arguments),z=this.__az310;if(!z||z.world!==this.world||!c)return out;
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha=.6;c.strokeStyle=z.tint;c.lineWidth=1;
  for(const h of z.hazards){const pulse=.1+.15*(1+Math.sin((this.elapsed||0)*2.7+h.phase));c.globalAlpha=pulse;c.beginPath();c.ellipse(h.x,h.y,h.r+2,h.r*.74,0,0,Math.PI*2);c.stroke();}
  c.restore();return out;};
 const capture0=RunState.capture;
 RunState.capture=function(sc){const q=capture0.apply(this,arguments),z=sc?.__az310;
  if(q&&z&&z.world===sc.world){q.globals=q.globals||{};q.globals.chamber310={version:1,signature:z.signature,spawnSerial:z.spawnSerial,serial:z.serial,
   nextAt:z.nextAt};STATS.saved++;}return q;};
 const restore0=RunState.restore;
 RunState.restore=function(sc,q){const ok=restore0.apply(this,arguments),z=sc?.__az310,v=q?.globals?.chamber310;
  if(ok&&z&&v?.version===1&&v.signature===z.signature){z.props=sc.world.props.filter(p=>p.az310);z.spawnSerial=cv(v.spawnSerial,0,200000,0)|0;z.serial=cv(v.serial,0,100000,0)|0;
   z.nextAt=cv(v.nextAt,0,1e8,0);STATS.restored++;}return ok;};
 const inspect=sc=>{const z=sc?.__az310;return z?{version:VERSION,shape:z.shape,trap:z.trap,seed:z.seed,signature:z.signature,
  stage:z.stage,node:z.node,obstacles:z.obstacles.map(o=>({x:o.x,y:o.y,r:o.r})),traps:z.hazards.map(h=>({x:h.x,y:h.y,r:h.r})),
  props:z.props.map(p=>({x:p.x,y:p.y,kind:p.kind})),spawnSerial:z.spawnSerial,nextAt:z.nextAt,walkable:z.walkable}:null;};
 const api={version:VERSION,layouts:SHAPES.slice(),trapKinds:TRAPS.slice(),stats:STATS,inspect,connected,
  sample:(seed=42,layer=0,target='thorn_savanna')=>{const salt=Math.imul(key(target),0x45d9f3b)^Math.imul(layer+1,0x119de1f3),h=(seed^salt^Math.imul(1,0x5bd1e995))|0;
   return{shape:SHAPES[(h>>>0)%SHAPES.length],trap:TRAPS[((h>>>5)+layer)%TRAPS.length],signature:h>>>0};}};
 window.__AZ_CHAMBERS310=Object.freeze(api);
})();
