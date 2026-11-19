'use strict';
/* ANT//ZERO v20.5 — EX1 SQUAD WARFARE
 * Twelve distinct, warned, bounded squad orders for the original Claude EX1
 * colonies. Works on the v19 director's existing leader/squad roles, cooldown,
 * vulnerability and saved enemy primitive fields. No enemy stat mutation,
 * temporary image generation, permanent-save schema change or unbounded summons.
 * Loaded AFTER the v21.0 EX1 adapter and v21.2 diplomacy. Old non-EX1 targets remain untouched.
 */
(function(){
 const director=window.__AZ_DIRECTOR190,bridge=window.__AZ_EX1_210,data=window.AZ_EX_DATA;
 if(!director||!bridge||!data)throw Error('EX1 squad warfare requires v19 director, v21.0 EX1 adapter and expedition data');
 const ids=new Set(data.order),TAU=Math.PI*2;
 const metrics={orders:0,warnings:0,hits:0,byColony:Object.fromEntries(data.order.map(k=>[k,0])),skippedBudget:0};
 const names={gehenna:'사슬 포획진',mycel:'균사 포위망',tide:'조개 방패벽',geode:'교차 수정광',abyss:'유인등 압박',echo:'공명 탐지파',dune:'사막 양익돌격',rune:'봉인의 룬진',raider:'약탈 전투깃발',venom:'개미산 일제사격',blast:'자폭 압박진',rime:'서리 방진',storm:'뇌운 교차 낙뢰',ruin:'회랑 돌갑 진형',bloom:'꽃가루 가두리',tar:'점착 포위진'};
 const safe=sc=>director.eligible(sc)&&ids.has(sc.roomFamily)&&sc.target===sc.roomFamily&&!sc.cleared&&!sc.done&&sc.player?.hp>0;
 const live=(sc,w,e)=>G.sc===sc&&sc.world===w&&!e.dead;
 const hitCircle=(p,x,y,r)=>p.dashT<=0&&Math.hypot(p.x-x,(p.y-y)/.85)<r+(p.r||0)*.6;
 const hitLine=(p,x,y,a,len,width)=>{const dx=p.x-x,dy=p.y-y,t=dx*Math.cos(a)+dy*Math.sin(a),v=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));return p.dashT<=0&&t>0&&t<len&&v<width*.5+(p.r||0)*.6};
 function command(sc,leader,members){
  const id=sc.roomFamily,col=data.colonies[id].color,w=sc.world,p=sc.player,
   k=names[id],x=p.x,y=p.y,ang=Math.atan2(y-leader.y,x-leader.x),ox=leader.x,oy=leader.y;
  const can=()=>live(sc,w,leader),harm=(d,x0,y0,kind)=>{if(!can())return false;
   const hurt=p.hurt(Math.max(1,leader.dmg*d),x0,y0);
   if(hurt!==false){metrics.hits++;if(kind==='slow')p.tangleT=Math.max(p.tangleT||0,.85);
    else if(kind==='venom')p.venomT=Math.max(p.venomT||0,2.0);
    else if(kind==='burn'){p.__burnT=Math.max(p.__burnT||0,1.5);p.__burnD=Math.max(1,leader.dmg*.13)}
   }return hurt!==false};
  let budget=8-w.tele.length,emitted=0;
  const circle=(cx,cy,r,delay,onResolve)=>{if(budget<=0)return false;budget--;emitted++;
   w.tele.push({kind:'circle',x:cx,y:cy,r,t:0,dur:delay,col,owner:null,
    fn:()=>{if(!can())return;FX.ring(cx,cy,r+3,col,.29,1);onResolve?.(cx,cy,r)}});return true};
  const line=(lx,ly,a,len,width,delay,onResolve)=>{if(budget<=0)return false;budget--;emitted++;
   w.tele.push({kind:'line',x:lx,y:ly,a,len,w:width,t:0,dur:delay,col,owner:null,
    fn:()=>{if(!can())return;FX.dir(lx,ly,a,width,[col,'#f7f1dc'],88,.24,.17);onResolve?.(lx,ly,a,len,width)}});return true};
  const circleDamage=(cx,cy,r,d,kind)=>{if(hitCircle(p,cx,cy,r))harm(d,cx,cy,kind)};
  const lineDamage=(lx,ly,a,len,width,d,kind)=>{if(hitLine(p,lx,ly,a,len,width))harm(d,lx,ly,kind)};
  switch(id){
   case 'gehenna': // a single heavy hook rather than spawning more fire hazards
    line(ox,oy,ang,175,16,.92,(a,b,c,d,e)=>lineDamage(a,b,c,d,e,.67,'burn'));
    break;
   case 'mycel': // a fungal pincer aimed on both sides of last-known position
    circle(x-25,y+7,23,1.02,(cx,cy,r)=>circleDamage(cx,cy,r,.31,'venom'));
    circle(x+25,y-7,23,1.15,(cx,cy,r)=>circleDamage(cx,cy,r,.31,'slow'));
    break;
   case 'tide': // allies take the frontline; the incoming wave remains dodgeable
    for(const m of members)m.azDirWardT=Math.max(m.azDirWardT||0,1.5);
    circle(ox,oy,51,.78,(cx,cy,r)=>{if(hitCircle(p,cx,cy,r)){
     harm(.34,cx,cy,'slow');const dx=p.x-cx,dy=p.y-cy,L=Math.max(1,Math.hypot(dx,dy));p.x+=dx/L*14;p.y+=dy/L*10;w.constrain(p)}});
    break;
   case 'geode': // crossing refracted lanes; no instant laser hit
    for(const d of [-.24,0,.24])line(ox,oy,ang+d,210,8,.98,(a,b,c,l,wd)=>lineDamage(a,b,c,l,wd,.28));
    break;
   case 'abyss': // lure followed by one pressure compression
    circle(x,y,39,1.05,(cx,cy,r)=>{if(hitCircle(p,cx,cy,r)){
     harm(.53,cx,cy,'slow');const a=Math.atan2(cy-p.y,cx-p.x);p.x+=Math.cos(a)*13;p.y+=Math.sin(a)*10;w.constrain(p)}});
    break;
   case 'echo': // sonic echoes are deliberately two different radii and delays
    circle(x,y,25,.78,(cx,cy,r)=>circleDamage(cx,cy,r,.25));
    circle(x,y,53,1.21,(cx,cy,r)=>{if(hitCircle(p,cx,cy,r)&&!hitCircle(p,cx,cy,25))harm(.39,cx,cy,'slow')});
    break;
   case 'dune': // coordinated flanks plus a fast warning lane
    for(const m of members)m.azDirSprintT=Math.max(m.azDirSprintT||0,1.7);
    line(ox,oy,ang,185,12,.70,(a,b,c,l,wd)=>lineDamage(a,b,c,l,wd,.45));
    break;
   case 'rune': // two staggered rune locks, never an unannounced root
    circle(x-22,y,25,1.03,(cx,cy,r)=>circleDamage(cx,cy,r,.24,'slow'));
    circle(x+22,y,25,1.29,(cx,cy,r)=>circleDamage(cx,cy,r,.24,'slow'));
    break;
   case 'raider': // looted field banner: morale + single directed strike
    for(const m of members){m.azDirWardT=Math.max(m.azDirWardT||0,1.25);m.azDirSprintT=Math.max(m.azDirSprintT||0,1.2)}
    line(ox,oy,ang,164,14,.94,(a,b,c,l,wd)=>lineDamage(a,b,c,l,wd,.39));
    break;
   case 'venom': // acid is slower and narrower than mass projectile spam
    for(const d of [-.20,0,.20])line(ox,oy,ang+d,180,10,.92,(a,b,c,l,wd)=>lineDamage(a,b,c,l,wd,.22,'venom'));
    break;
   case 'blast': // dedicated delayed fuse geometry; not an unbounded death spawn
    circle(x-24,y,25,1.01,(cx,cy,r)=>circleDamage(cx,cy,r,.42,'burn'));
    circle(x+24,y,25,1.28,(cx,cy,r)=>circleDamage(cx,cy,r,.42,'burn'));
    break;
   case 'storm': // staggered thunder lanes, respecting the shared warning budget
    for(const d of [-.18,.18])line(ox,oy,ang+d,192,9,.80,(a,b,c,l,wd)=>lineDamage(a,b,c,l,wd,.33));
    break;
   case 'ruin': // stone guardians brace, then cut a single lane
    for(const m of members)m.azDirWardT=Math.max(m.azDirWardT||0,1.9);
    line(ox,oy,ang,151,15,1.12,(a,b,c,l,wd)=>lineDamage(a,b,c,l,wd,.44));
    break;
   case 'bloom': // pollen blossom triangles restrict predictable retreat routes
    for(const [dx,dy] of [[-25,12],[24,12],[0,-27]])
     circle(x+dx,y+dy,19,1.08,(cx,cy,r)=>circleDamage(cx,cy,r,.27,'slow'));
    break;
   case 'tar': // adhesive zones make the flank vulnerable without surprise hits
    circle(x-27,y,24,1.04,(cx,cy,r)=>circleDamage(cx,cy,r,.29,'slow'));
    circle(x+27,y,24,1.25,(cx,cy,r)=>circleDamage(cx,cy,r,.29,'slow'));
    break;
   case 'rime': // frozen phalanx wards its front while cutting off escape
    for(const m of members)m.azDirWardT=Math.max(m.azDirWardT||0,1.6);
    circle(x,y,30,.85,(cx,cy,r)=>circleDamage(cx,cy,r,.19,'slow'));
    circle(x,y,57,1.23,(cx,cy,r)=>{if(hitCircle(p,cx,cy,r)&&!hitCircle(p,cx,cy,30))harm(.28,cx,cy,'slow')});
    break;
  }
  if(!emitted)return false;
  Sfx.play('warn');HUD.say(data.colonies[id].short+' · '+k,col,'지휘개체를 쓰러뜨리면 분대 명령이 중단됩니다');
  FX.ring(ox,oy,33,col,.31,1);
  metrics.orders++;metrics.byColony[id]++;metrics.warnings+=emitted;
  const st=director.get(sc);st.orderGlobalT=Math.max(st.orderGlobalT||0,3.1);
  leader.azDirOrderCd=Math.max(leader.azDirOrderCd||0,10.3+(sc.layer||0)*.27);
  if(st.log)st.log.events.push({event:'ex1_squad_order',family:id,name:k,second:Math.round(st.clock||0),warnings:emitted});
  return true;
 }
 function tick(sc){if(!safe(sc)||UI.active||FX.hitstop>0||!G.sc||G.sc!==sc)return false;
  const w=sc.world,st=director.get(sc);
  if(st.orderGlobalT>0||w.tele.length>=7||w.projs.length>=78||w.enemies.length>sc.cap-3){metrics.skippedBudget++;return false}
  const eligibleLeaders=w.enemies.filter(e=>!e.dead&&e.spawnT<=0&&e.azDirRole==='leader'&&e.azDirSquad&&e.D?.family===sc.roomFamily&&(e.azDirOrderCd||0)<=0);
  for(const leader of eligibleLeaders){
   const members=w.enemies.filter(e=>!e.dead&&e.spawnT<=0&&e!==leader&&e.azDirSquad===leader.azDirSquad);
   if(members.length>=1)return command(sc,leader,members);
  }
  return false;
 }
 // The director's legacy orderTick still owns cooldown decrement/leader-loss.
 // Run the EX1 layer after the game's own update; callbacks resolve using the
 // same updateTele as every official boss warning. No duplicate v19 order.
 const orig=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const out=orig.apply(this,arguments);if(Number.isFinite(dt)&&dt>0)tick(this);return out};
 window.__AZ_EX205={version:'20.5',names,ids:data.order.slice(),metrics,eligible:safe,tick,
  // Test-only direct call uses the same budgets/conditions as live game.
  command};
 const originalBoot=boot;
 boot=async function(){const result=await originalBoot.apply(this,arguments);if(window.AZ)window.AZ.version='21.4-expedition-merged';return result};
})();
