/* ANT//ZERO v29.2 — C10: native ant-colony facility visual growth.
 * Seven working stations have distinct Lv0/1/2/3 in-world silhouettes.
 * Deliberately retains Claude NEST V272 terrain, 18 signed station artworks,
 * room geometry, physics, NPC interaction points and the v26.3 economy.
 * Drawing is behind actors; no gameplay resources or save data are invented.
 */
(()=>{
 'use strict';
 if(window.__AZ_FACILITY_GROWTH292)return;
 const PROG=window.__AZ_HIVE_PROGRESS263, NEST=window.__AZ_HUB_NEST260;
 if(!PROG||!NEST||typeof HubScene==='undefined')return;
 const IDS=['medic','merchant','nursery','forge','research','training','archive'];
 const ROOMS=NEST.rooms.filter(r=>IDS.includes(r.id));
 const stage=id=>Math.max(0,Math.min(3,PROG.level(id)|0));
 const open=id=>!!window.__AZ_QUEEN_NEST261?.roomOpen?.(id);
 const stages=()=>IDS.map(id=>open(id)?stage(id):0);
 const signature=()=>stages().join('');
 const cache=new Map(),CACHE_LIMIT=24;
 let builds=0,hits=0,paints=0;
 function rect(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
 function dark(g,x,y,w,h,col,shadow='#180f11',hi='#a78964'){
  rect(g,x-1,y-1,w+2,h+2,shadow);rect(g,x,y,w,h,col);
  rect(g,x,y,w,1,hi);rect(g,x,y,1,h,hi);
 }
 function twig(g,x,y,dx,dy,col='#74543b',n=1){
  g.strokeStyle='#180f11';g.lineWidth=n+2;g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.stroke();
  g.strokeStyle=col;g.lineWidth=n;g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);g.stroke();
 }
 function seed(g,x,y,col='#e9bf82'){
  rect(g,x-2,y-2,5,4,'#301d18');rect(g,x-1,y-2,3,3,col);rect(g,x-1,y-2,1,1,'#fff1bb');
 }
 function leaf(g,x,y,c='#65914d',s=1){
  rect(g,x-4*s,y-1*s,8*s,3*s,'#1c3326');rect(g,x-3*s,y-2*s,6*s,3*s,c);
  rect(g,x-1*s,y-3*s,2*s,4*s,'#a5c17a');
 }
 function pod(g,x,y,color='#d2ba81',width=8,height=9){
  rect(g,x-width/2-1,y-height, width+2,height+1,'#21161b');
  rect(g,x-width/2,y-height+1,width,height-1,color);
  rect(g,x-width/2+1,y-height+1,2,2,'#f5e7b4');
  rect(g,x-width/2+width-2,y-height+2,1,Math.max(1,height-3),'#766044');
 }
 function amber(g,x,y,s=6){
  rect(g,x-s/2-1,y-s/2-1,s+2,s+2,'#342015');
  rect(g,x-s/2,y-s/2,s,s,'#bd7133');rect(g,x-s/2+1,y-s/2+1,s-2,s-2,'#ffca69');
  rect(g,x-s/2+1,y-s/2+1,Math.max(1,s/3),Math.max(1,s/3),'#ffefaf');
 }
 function glyph(g,x,y,col){rect(g,x,y,1,7,col);rect(g,x+2,y+1,1,4,col);rect(g,x-2,y+2,1,3,col)}
 function tierMarks(g,t,c){
  // Three miniature resin seals: earned levels glow, unearned levels remain rock.
  for(let k=0;k<3;k++){
   const x=49+k*8,y=-26;
   rect(g,x-1,y-1,7,7,'#21151b');rect(g,x,y,5,5,k<t?c:'#413733');
   if(k<t)rect(g,x+1,y,2,1,'#fff1cd');
  }
 }
 function foundations(g,t,c){
  // Root-grown structure, never a flat UI/placeholder rectangle.
  twig(g,-63,-1,-56,-28,'#66503a',2);twig(g,63,-1,56,-28,'#66503a',2);
  for(const x of [-65,65]){
   dark(g,x-3,-11,7,10,'#51412f','#1e171b','#9a7853');
   rect(g,x-1,-12,2,2,c);twig(g,x,-12,x<0?2:-2,-5,'#a78759',1);
  }
  if(t>1){
   for(const x of [-56,56]){
    twig(g,x,-20,x<0?12:-12,-9,'#694a37',2);
    leaf(g,x<0?x+9:x-9,-28,'#4e865b');
   }
  }
  if(t>2){
   for(let i=-4;i<=4;i++){
    const x=i*10,y=-27+Math.abs(i)*1.5;
    rect(g,x,y,2,1,i%2?'#917052':'#c7a16f');
   }
   amber(g,0,-27,7);
  }
 }
 const ART={
  medic(g,t){
   // Hygienic mushroom incubators -> healing root transept.
   dark(g,-50,-10,20,6,'#395b49','#142922','#78b58b');
   for(let i=0;i<3;i++)pod(g,-46+i*6,-11,['#8ddab5','#f0acd0','#bceac6'][i],4,6);
   if(t>=2){
    dark(g,35,-19,20,3,'#6d5039','#2b211c','#b99d7b');
    for(let i=0;i<3;i++)pod(g,41+i*6,-20,'#7dceb9',5,9);
    twig(g,-15,-4,-16,-21,'#78b57e',2);leaf(g,-18,-23,'#6fb970');
   }
   if(t>=3){
    dark(g,-14,-16,27,5,'#54745c','#213c32','#a4d8b1');
    for(let i=0;i<5;i++)pod(g,-9+i*5,-16,i%2?'#f0a9ba':'#b2edc9',4,7);
    glyph(g,10,-24,'#adf5c7');leaf(g,24,-21,'#59ac7c');
   }
  },
  merchant(g,t){
   // Seed market -> resin commerce store -> regional provisioning ledger.
   dark(g,-53,-9,25,7,'#65462d','#2a1a15','#bd9160');
   for(let i=0;i<4;i++)seed(g,-47+i*6,-11,['#dec077','#c78a4b','#9bc083','#e3a36b'][i]);
   if(t>=2){
    dark(g,28,-15,24,4,'#795238','#2e1d15','#c19b61');
    for(let i=0;i<4;i++)pod(g,31+i*6,-16,i%2?'#d1a063':'#ce8d47',4,9);
    for(const x of [-48,-34])twig(g,x,-18,x+4,-8,'#876840',1);
   }
   if(t>=3){
    twig(g,-25,-26,23,-5,'#846b42',2);twig(g,25,-26,-23,-5,'#846b42',2);
    for(let i=0;i<6;i++)seed(g,-15+i*6,-24,i%2?'#ffe39b':'#c4d08c');
    amber(g,0,-23,8);dark(g,34,-6,22,5,'#a07436','#2e211c','#f4bc73');
   }
  },
  nursery(g,t){
   // Egg cradle -> suspended cocoon nursery -> royal incubation canopy.
   leaf(g,-46,-8,'#77945b',1);for(let i=0;i<4;i++)pod(g,-53+i*5,-8,'#e2d5bc',4,5);
   if(t>=2){
    for(const x of [34,44,54]){
     twig(g,x,-26,0,11,'#887353');pod(g,x,-13,'#eedcc1',6,10);
    }
    leaf(g,-35,-21,'#4a7853',1);
   }
   if(t>=3){
    twig(g,-30,-28,29,0,'#8d7755',2);twig(g,1,-28,29,0,'#8d7755',2);
    for(let i=0;i<6;i++){
     const x=-19+i*8;pod(g,x,-18,i%2?'#e8c9a8':'#efe5d1',6,9);
    }
    amber(g,0,-28,5);leaf(g,23,-26,'#64ad7e');
   }
  },
  forge(g,t){
   // Chitin forge -> multiple bellows -> high-output resin furnace complex.
   dark(g,-54,-14,18,12,'#754933','#2c1715','#d29255');
   rect(g,-49,-9,9,5,'#f08b38');rect(g,-47,-8,5,4,'#ffe19b');
   if(t>=2){
    dark(g,34,-18,17,13,'#614e4d','#1f191e','#b5a49b');
    rect(g,38,-12,9,5,'#db7337');rect(g,40,-11,5,3,'#f7c65d');
    twig(g,18,-5,25,-17,'#ac8c6e',2);
   }
   if(t>=3){
    dark(g,-15,-23,29,6,'#746254','#2a262c','#d2b38c');
    for(let i=0;i<4;i++)rect(g,-8+i*6,-28,2,5,i%2?'#e2a566':'#c0bcc0');
    amber(g,0,-23,6);rect(g,31,-24,16,3,'#b68a5c');
    glyph(g,41,-30,'#ffa861');
   }
  },
  research(g,t){
   // Spore microscope -> genomic slate arrays -> prismatic archive array.
   dark(g,-54,-13,26,4,'#45636c','#192b36','#8ec6ca');
   for(let i=0;i<3;i++)pod(g,-48+i*7,-14,'#78d5db',5,10);
   if(t>=2){
    for(let i=0;i<3;i++){
     dark(g,30+i*8,-25,5,17,'#4c6175','#1c283c','#a4b5ce');
     glyph(g,31+i*8,-22,i%2?'#a8f4cb':'#a3ebef');
    }
   }
   if(t>=3){
    for(let x=-15;x<=15;x+=10){
     dark(g,x-2,-23,7,19,'#466f80','#192b36','#85e8ef');
     amber(g,x,-25,5);
    }
    twig(g,-24,-28,25,-2,'#8cabae',1);twig(g,24,-28,-25,-2,'#8cabae',1);
   }
  },
  training(g,t){
   // Perimeter decoy -> shield range -> veteran guard drill galleries.
   twig(g,-45,-4,-45,-24,'#81664c',2);pod(g,-45,-26,'#7c6542',9,6);
   dark(g,-53,-13,15,2,'#ab8d62','#2d231c','#e0c390');
   if(t>=2){
    for(let i=0;i<3;i++){
     const x=28+i*11;twig(g,x,-5,0,-20,'#9b7952',2);
     dark(g,x-4,-24,9,12,'#7e6350','#231a17','#c9a67c');
     rect(g,x-2,-18,5,1,'#d9c29a');
    }
   }
   if(t>=3){
    for(let i=0;i<5;i++){
     const x=-21+i*9;twig(g,x,-12,0,-16,'#987b60',1);
     dark(g,x-2,-28,5,8,i%2?'#b79668':'#637b63','#2c211c','#dfcba7');
    }
    amber(g,0,-25,5);
   }
  },
  archive(g,t){
   // Fossil library -> sealed relic drawers -> imperial genealogy ring.
   dark(g,-86,-23,30,21,'#60516b','#1e182e','#a799be');
   for(let i=0;i<3;i++)glyph(g,-79+i*9,-17,'#c9b3ee');
   if(t>=2){
    dark(g,58,-23,28,20,'#5e5568','#1d1c2a','#b6a6cb');
    for(let i=0;i<3;i++)glyph(g,64+i*8,-17,'#ddc5ff');
    for(let i=0;i<6;i++)seed(g,-42+i*15,-4,'#d5c2e0');
   }
   if(t>=3){
    dark(g,-30,-29,60,8,'#776380','#2a2034','#c8aedb');
    for(let i=0;i<7;i++)glyph(g,-25+i*8,-26,i%2?'#e4c4f0':'#f0d6a3');
    amber(g,0,-28,7);
   }
  }
 };
 function paintRoom(g,r,t){
  if(!t)return;
  g.save();g.translate(Math.round(r.cx),Math.round(r.floorY));
  g.beginPath();g.ellipse(0,-10,r.id==='archive'?144:76,21,0,0,Math.PI*2);g.clip();
  // Draw ordered hand-authored art stages without altering the legacy room props.
  foundations(g,t,r.col);ART[r.id](g,t);tierMarks(g,t,r.col);
  g.restore();
 }
 function paint(sig){
  const can=document.createElement('canvas');can.width=640;can.height=360;
  const g=can.getContext('2d',{alpha:true});g.imageSmoothingEnabled=false;
  for(const r of ROOMS){const t=Number(sig[IDS.indexOf(r.id)])||0;paintRoom(g,r,t)}
  return can;
 }
 function layer(){const key=signature();let c=cache.get(key);
  if(c){hits++;cache.delete(key);cache.set(key,c);return c}
  c=paint(key);cache.set(key,c);builds++;
  while(cache.size>CACHE_LIMIT)cache.delete(cache.keys().next().value);
  return c;
 }
 const back0=HubScene.prototype.drawBack;
 HubScene.prototype.drawBack=function(c){
  const out=back0.apply(this,arguments);
  if(!this._nest||!Save.data)return out;
  const sig=signature();if(sig==='0000000')return out;
  c.save();c.imageSmoothingEnabled=false;c.drawImage(layer(),0,0);paints++;
  if(!Save.data?.opt?.reducedMotion){
   const t=this._nest.t||0;
   for(const r of ROOMS){const n=stage(r.id);if(n<3||!open(r.id))continue;
    const glow=.22+.10*Math.sin(t*2.2+r.cx*.13);
    c.globalAlpha=glow;c.fillStyle=r.col;
    for(let i=0;i<3;i++){
     const x=Math.round(r.cx-13+i*13),y=Math.round(r.cy-22+Math.sin(t*1.7+i*3+r.t)*2);
     c.fillRect(x,y,1,1);
    }
   }
  }
  c.restore();return out;
 };
 // Small authored level indicators; never change native room NPC interaction bounds.
 const hud0=HubScene.prototype.hud;
 HubScene.prototype.hud=function(g){
  const ret=hud0.apply(this,arguments);
  if(!this._nest||UI.active)return ret;
  g.save();
  for(const r of ROOMS){const v=stage(r.id);if(!open(r.id)||!v)continue;
   const x=Math.round((r.cx+47)*2),y=Math.round((r.cy+7)*2);
   g.fillStyle='rgba(20,16,22,.75)';g.fillRect(x-19,y-10,40,15);
   g.fillStyle=r.col;g.font='10px sans-serif';g.textAlign='center';g.fillText('Lv '+v,x+1,y+1);
  }
  g.restore();return ret;
 };
 const api={version:'29.2',IDS,stage,stages,signature,get cacheSize(){return cache.size},
  get metrics(){return{builds,hits,paints,cacheSize:cache.size}},
  invalidate(){cache.clear()},inspect(){return{version:'29.2',signature:signature(),rooms:IDS.map(id=>({id,level:stage(id),open:open(id)})),metrics:{builds,hits,paints}}}};
 window.__AZ_FACILITY_GROWTH292=api;
})();
