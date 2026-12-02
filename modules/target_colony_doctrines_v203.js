'use strict';
/* ANT//ZERO v20.3 — distinct colony warfare, no new raster artwork.
 * All damage uses locked, telegraphed geometry. No damage/HP cheating,
 * no off-camera teleportation, and no unbounded reinforcements.
 * Hooks are intentionally separate from the established v20.2 engine.
 */
(function(){
 const api=window.__AZ_TARGET200;
 if(!api)throw new Error('v20.3 requires target roster v20.2');
 const names=new Set(['ashen_hellforge','abyssal_gravecurrent','mana_bloom_canopy']);
 const supported=k=>names.has(k);
 const TAU=Math.PI*2;
 const metrics={signature:{},attack:{},environment:{},squad:{},warnings:0};
 const inc=(field,k)=>{metrics[field][k]=(metrics[field][k]||0)+1};
 const alive=(e,w)=>!e.dead&&e.spawnT<=0&&G.sc?.world===w;
 const within=(p,x,y,r)=>Math.hypot(p.x-x,p.y-y)<r+(p.r||0)&&p.dashT<=0;
 const ring=(w,owner,x,y,r,delay,color,resolve)=>{
  if(w.tele.length>=9)return false;
  w.tele.push({kind:'circle',owner,x,y,r,t:0,dur:delay,col:color,
   fn:()=>{if(owner&&!alive(owner,w))return;if(G.sc?.world!==w)return;
    FX.ring(x,y,r+3,color,.34,1);resolve?.();}});
  metrics.warnings++;return true;
 };
 const lane=(w,owner,x,y,a,len,width,delay,color,resolve)=>{
  if(w.tele.length>=9)return false;
  w.tele.push({kind:'line',owner,x,y,a,len,w:width,t:0,dur:delay,col:color,
   fn:()=>{if(owner&&!alive(owner,w))return;if(G.sc?.world!==w)return;
    FX.dir(x,y,a,width,[color,'#f9f4df'],95,.24,.13);resolve?.();}});
  metrics.warnings++;return true;
 };
 const laneHit=(p,x,y,a,len,halfWidth)=>{
  const dx=p.x-x,dy=p.y-y,ax=dx*Math.cos(a)+dy*Math.sin(a),cross=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));
  return ax>0&&ax<len&&cross<halfWidth+(p.r||0)&&p.dashT<=0;
 };
 const boundedSpawn=(e,w,rank,count)=>{
  const sc=G.sc;if(!sc||sc.world!==w||w.enemies.length>27)return;
  let remaining=Math.min(count,Math.max(0,29-w.enemies.length));
  for(let i=0;i<remaining;i++){
   const a=i*TAU/Math.max(1,remaining),x=e.x+Math.cos(a)*30,y=e.y+Math.sin(a)*25;
   const m=sc.spawnEnemy(api.COLONIES[e.D.targetColony].f+'_'+rank,x,y);
   if(m)m.spawnT=Math.max(.7,m.spawnT||0);
  }
 };
 // Each queen's phase-2 and phase-3 landmark attack: readable, bounded, dodgeable.
 function signature({e,p,w,k,phase,c,arm,dur,blocked,clamp}){
  if(!supported(k)||w.tele.length>6||w.projs.length>75)return false;
  const ox=e.x,oy=e.y,px=p.x,py=p.y,a=Math.atan2(py-oy,px-ox),col=c.color;
  arm();inc('signature',k);
  if(k==='ashen_hellforge'){
   const count=phase===3?3:2;
   for(let i=0;i<count;i++){
    const angle=a+(i-(count-1)/2)*.34;
    lane(w,e,ox,oy,angle,235,13,dur,col,()=>{
     if(blocked())return;
     if(laneHit(p,ox,oy,angle,235,8)&&w.los(ox,oy,p.x,p.y))p.hurt(e.dmg*.65,ox,oy);
    });
   }
  }else if(k==='abyssal_gravecurrent'){
   const r=phase===3?62:49;
   ring(w,e,px,py,r,dur,col,()=>{
    if(blocked())return;
    if(within(p,px,py,r)){
     if(p.hurt(e.dmg*.55,px,py)){
      const a=Math.atan2(p.y-py,p.x-px);p.x+=Math.cos(a)*22;p.y+=Math.sin(a)*18;w.constrain(p);
     }
    }
    if(phase===3&&w.projs.length<86){
     for(let i=0;i<7;i++)w.projs.push(new Projectile(px,py,i*TAU/7,94,
      {team:'e',dmg:e.dmg*.25,col,life:1.7,r:2.5,tangle:.28}));
    }
   });
  }else{
   const n=phase===3?3:2;
   for(let i=0;i<n;i++){
    const x=clamp(px+(i-(n-1)/2)*53,75,565),y=clamp(py+((i&1)?17:-17),74,284);
    ring(w,e,x,y,25,dur,col,()=>{
     if(blocked())return;
     if(within(p,x,y,25)&&p.hurt(e.dmg*.48,x,y))p.tangleT=Math.max(p.tangleT||0,1.25);
    });
   }
  }
  return true;
 }
 function attack({e,p,w,k,rank,phase,c,boss,elite,leader,circle,spear,fire}){
  if(!supported(k))return false;
  let used=false;
  if(k==='ashen_hellforge'){
   if(rank==='soldier'||elite)used=spear(e,p,w,elite?205:160,.8,c.color,elite?1.27:1.03);
   else if(rank==='worker')used=circle(e,p,w,21,.79,c.color,(t,s)=>{t.hurt(e.dmg*.48,s.x,s.y)});
   else used=circle(e,p,w,boss?37:27,.88,c.color,(t,s)=>{t.hurt(e.dmg*.6,s.x,s.y)});
   if(boss&&e.cd2<=0){boundedSpawn(e,w,'soldier',phase===3?2:1);e.cd2=12.5}
  }else if(k==='abyssal_gravecurrent'){
   if(rank==='soldier'||boss)used=circle(e,p,w,boss?42:31,.9,c.color,(t,s)=>{
    if(t.hurt(e.dmg*.58,s.x,s.y)){const a=Math.atan2(t.y-s.y,t.x-s.x);t.x+=Math.cos(a)*20;t.y+=Math.sin(a)*16;w.constrain(t)}
   });
   else if(elite)used=spear(e,p,w,187,.76,c.color,1.24);
   else used=circle(e,p,w,22,.86,c.color,(t,s)=>{if(t.hurt(e.dmg*.42,s.x,s.y))t.tangleT=Math.max(t.tangleT||0,.55)});
   if(boss&&e.cd2<=0){boundedSpawn(e,w,'worker',phase===3?2:1);e.cd2=12.8}
  }else{
   if(rank==='soldier'||elite)used=spear(e,p,w,elite?196:155,.8,c.color,1.12);
   else used=circle(e,p,w,boss?38:26,.84,c.color,(t,s)=>{
    if(t.hurt(e.dmg*.45,s.x,s.y))t.tangleT=Math.max(t.tangleT||0,1.02);
   });
   if(boss&&e.cd2<=0){boundedSpawn(e,w,'worker',phase===3?2:1);e.cd2=12.6}
  }
  if(used)inc('attack',k);
  return used;
 }
 // Room-scale hazards provide recognizable biome rhythm without hiding safe space.
 function roomHazard({sc,p,w,c,x,y,rng,clamp}){
  const k=sc.target;if(!supported(k))return false;
  const mark=()=>{api.stats.hazards++;inc('environment',k)};
  const ready=()=>sc.world===w&&!sc.cleared&&!sc.done;
  if(k==='ashen_hellforge'){
   const sx=clamp(x-88,55,485),a=Math.abs(y-p.y)>38?Math.PI/8:0;
   return lane(w,null,sx,y,a,165,15,1.2,c.color,()=>{
    if(!ready())return;mark();if(laneHit(p,sx,y,a,165,10))p.hurt(5+sc.layer*.6,sx,y);
   });
  }
  if(k==='abyssal_gravecurrent'){
   return ring(w,null,x,y,39,1.25,c.color,()=>{
    if(!ready())return;mark();if(within(p,x,y,39)){
     if(p.hurt(3+sc.layer*.5,x,y)){
      const a=Math.atan2(p.y-y,p.x-x);p.x+=Math.cos(a)*13;p.y+=Math.sin(a)*10;w.constrain(p);
     }
    }
   });
  }
  // Bloom circles are discrete and telegraphed; no full-screen status overlay.
  const one=ring(w,null,x,y,25,1.25,c.color,()=>{
   if(!ready())return;mark();if(within(p,x,y,25))p.tangleT=Math.max(p.tangleT||0,.95);
  });
  if(w.tele.length<8&&rng()>.52){
   ring(w,null,clamp(x+58,75,565),clamp(y-25,74,284),22,1.25,c.color,()=>{
    if(ready()&&within(p,x+58,y-25,22))p.tangleT=Math.max(p.tangleT||0,.65);
   });
  }
  return one;
 }
 // Target-family squad tactics. v20.1 families retain their established v19
 // commander branches; new v20.3 families use this extensible fallback.
 const squadCount={};
 function squadOrder({sc,leader,friends,w,p,f}){
  const k=api.keys.find(key=>api.COLONIES[key].f===f);
  if(!k||w.tele.length>=8)return false;
  const c=api.COLONIES[k],col=c.color,ready=()=>alive(leader,w),px=p.x,py=p.y;
  let issued=false;
  if(k==='thorn_savanna'){
   friends.forEach(e=>e.azDirSprintT=Math.max(e.azDirSprintT||0,1.85));
   FX.ring(leader.x,leader.y,33,col,.3,1);issued=true;
  }else if(k==='tideglass_littoral'){
   const lx=leader.x,ly=leader.y,a=Math.atan2(py-ly,px-lx);
   issued=lane(w,leader,lx,ly,a,170,13,.85,col,()=>{
    if(ready()&&laneHit(p,lx,ly,a,170,10))p.tangleT=Math.max(p.tangleT||0,.85);
   });
  }else if(k==='fungal_ossuary'){
   friends.forEach(e=>e.azDirWardT=Math.max(e.azDirWardT||0,1.55));
   issued=ring(w,leader,px,py,25,.92,col,()=>{
    if(ready()&&within(p,px,py,25))p.venomT=Math.max(p.venomT||0,1.15)
   });
  }else if(k==='ashen_hellforge'){
   const lx=leader.x,ly=leader.y,a=Math.atan2(py-ly,px-lx);
   issued=lane(w,leader,lx,ly,a,190,12,.88,col,()=>{
    if(ready()&&laneHit(p,lx,ly,a,190,7)&&w.los(lx,ly,p.x,p.y))p.hurt(leader.dmg*.53,lx,ly);
   });
  }else if(k==='abyssal_gravecurrent'){
   issued=ring(w,leader,px,py,34,.96,col,()=>{
    if(ready()&&within(p,px,py,34))p.tangleT=Math.max(p.tangleT||0,.72);
   });
  }else if(k==='mana_bloom_canopy'){
   issued=ring(w,leader,px,py,28,1.05,col,()=>{
    if(ready()&&within(p,px,py,28))p.tangleT=Math.max(p.tangleT||0,1.04);
   });
  }
  if(issued){squadCount[k]=(squadCount[k]||0)+1;inc('squad',k)}
  return issued;
 }
 // Precision authored caste morphology in the existing pixel renderer (not new PNGs).
 const morph={
  ashen203:{head:1.13,abd:1.20,mand:1.3,flags:['spikes','firestinger']},
  abyss203:{head:.96,abd:1.32,mand:1.16,flags:['crest']},
  mana203:{head:.89,abd:1.14,mand:1.28,flags:['leaf']}
 };
 for(const k of names){const fam=api.COLONIES[k].f,m=morph[fam];
  for(const rank of api.ranks){const spec=SPEC[fam+'_'+rank];if(!spec)throw new Error('Missing v20.3 SPEC '+fam+'_'+rank);
   spec.head*=m.head;spec.abd*=m.abd;spec.mand*=m.mand;
   spec.f=[...new Set([...(spec.f||[]),...m.flags,...(rank==='queen'?['crown','royal']:[])])];
  }
 }
 api.squadOrder=squadOrder;
 const exposed={version:'20.3',supports:supported,signature,attack,roomHazard,squadOrder,metrics,
  audit:()=>({squads:{...squadCount},signature:{...metrics.signature},hazards:{...metrics.environment},attacks:{...metrics.attack}})};
 window.__AZ_TARGET203=exposed;
})();
