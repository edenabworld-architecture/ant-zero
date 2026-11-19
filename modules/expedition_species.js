/* ANT//ZERO — EXPEDITION SPECIES ENGINE (EX1.0)
 * Registers 12 expedition colonies x 3 castes (36 enemy types) from AZ_EX_DATA, plus:
 *  - move primitives with telegraphs (ring / lunge / volley / nova / lob / rain / rings / pull / burrow / blink /
 *    beams / brand / guard / summon / horn / mirage / detonate / dark / ping / lobring)
 *  - persistent floor zones (lava, spore, acid, honey, frost, web, water, sand, crystal, void, rune, fire, banner)
 *  - ambient environment hazards per colony, front-block / armor passives, death effects, enrage phase
 *  - atlas sprite binding (16 dirs x 4 poses x 3 frames, 48px cells) with procedural fallback until loaded
 * Load AFTER the main script (needs ENEMY, SPEC, Enemy, Projectile, Spr, FX, Sfx, HUD, G, colonyWarn, drawTele, updateTele).
 * Public API: window.AZExpedition { data, ids, force(id|null), spawnSet(id,layer), board(), debugSpawn(id,caste) }
 */
(function(){
'use strict';
if(window.AZExpedition)return;
const D=window.AZ_EX_DATA;if(!D){console.warn('AZ_EX_DATA missing');return}
const TAU=Math.PI*2;
const R=(a,b)=>a+Math.random()*(b-a);
const SC=()=>(typeof G!=='undefined'&&G.sc)||null;

/* ------------------------------------------------------------------ helpers */
function circHit(p,x,y,r){return p.dashT<=0&&Math.hypot(p.x-x,(p.y-y)/0.72)<r+p.r*.5}
function donutHit(p,x,y,r,wd){const d=Math.hypot(p.x-x,(p.y-y)/0.72);return p.dashT<=0&&d<r+p.r*.4&&d>r-wd-p.r*.4}
function lineHit(p,x,y,a,len,wd){const dx=p.x-x,dy=p.y-y,al=dx*Math.cos(a)+dy*Math.sin(a),ac=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));return p.dashT<=0&&al>-4&&al<len&&ac<wd/2+p.r*.55}
function status(p,s,e,mul){
  if(!s)return;
  if(s==='venom'){p.venomT=Math.max(p.venomT||0,2.6)}
  else if(s==='tangle'||s==='freeze'||s==='web'||s==='honey'){p.tangleT=Math.max(p.tangleT||0,s==='honey'?2.2:1.6)}
  else if(s==='burn'){p.__burnT=Math.max(p.__burnT||0,2.5);p.__burnD=Math.max(1,(e?e.dmg:6)*.22)}
  else if(s==='spore'){p.venomT=Math.max(p.venomT||0,2.2);p.tangleT=Math.max(p.tangleT||0,1.2)}
}
function hurtP(p,e,mult,sx,sy,st){
  const x=sx===undefined?e.x:sx,y=sy===undefined?e.y:sy;
  const ok=p.hurt(Math.max(1,(e?e.dmg:6)*mult),x,y);
  if(ok!==false&&st)status(p,st,e);return ok;
}
function sched(w,delay,fn){(w.__exs||(w.__exs=[])).push({t:delay,fn})}
function validPos(w,x,y,r){return w.inside?w.inside(x,y,r||10):true}
function clampPos(w,x,y,r){
  for(let i=0;i<8;i++){if(validPos(w,x,y,r))return{x,y};x=(x+320)/2;y=(y+190)/2}
  return{x:320,y:190};
}
function teleCircle(w,x,y,r,dur,col,fn,owner){const t={kind:'circle',x,y,r,t:0,dur,col,fn};if(owner)t.owner=owner;w.tele.push(t);return t}
function teleLine(w,x,y,a,len,wd,dur,col,fn){w.tele.push({kind:'line',x,y,a,len,w:wd,t:0,dur,col,fn})}
function teleRing(w,x,y,r,wd,dur,col,fn){w.tele.push({kind:'xring',x,y,r,w:wd,t:0,dur,col,fn})}
function sfx(n){try{Sfx.play(n)}catch(e){}}
function ring(x,y,r,col,t,l){try{FX.ring(x,y,r,col,t||.3,l||2)}catch(e){}}
function burst(x,y,n,cols,sp,t,sz){try{FX.burst(x,y,n,cols,sp||60,t||.4,sz||2)}catch(e){}}
function say(t,col,sub){try{HUD.say(t,col,sub)}catch(e){}}

/* ------------------------------------------------------------------ zones */
const ZT={
 lava:{col:'#ff6a1e',col2:'#ffd070',tick:.5,dmg:.45,st:'burn',mode:'flame'},
 spore:{col:'#f2c46a',col2:'#fff2c8',tick:.8,dmg:.18,st:'spore',mode:'puff'},
 acid:{col:'#b8ff2a',col2:'#f0ffa0',tick:.7,dmg:.3,st:'venom',mode:'bubble'},
 honey:{col:'#f2a83a',col2:'#ffe090',tick:9,dmg:0,st:'honey',mode:'drip'},
 frost:{col:'#9ae8ff',col2:'#ffffff',tick:.9,dmg:.12,st:'freeze',mode:'shard'},
 web:{col:'#e8e2f2',col2:'#ffffff',tick:9,dmg:0,st:'web',mode:'web'},
 water:{col:'#4fd0c8',col2:'#bff8ff',tick:9,dmg:0,st:'tangle',mode:'ripple'},
 sand:{col:'#d8b070',col2:'#fff0c0',tick:.8,dmg:.35,st:null,mode:'puff'},
 crystal:{col:'#7a5ad0',col2:'#58e0f0',tick:.7,dmg:.4,st:null,mode:'shard'},
 void:{col:'#0e3048',col2:'#5af0e0',tick:9,dmg:0,st:null,mode:'pull'},
 rune:{col:'#a07ae8',col2:'#ffe08a',tick:.6,dmg:.35,st:null,mode:'rune'},
 fire:{col:'#ff9a2a',col2:'#ffe08a',tick:.5,dmg:.4,st:'burn',mode:'flame'},
 banner:{col:'#b02a2a',col2:'#ffd070',tick:9,dmg:0,st:null,mode:'banner'},
 shock:{col:'#ffe85a',col2:'#ffffff',tick:.4,dmg:.5,st:null,mode:'rune'},
 tar:{col:'#2a1a22',col2:'#b89a58',tick:9,dmg:0,st:'honey',mode:'drip'}
};
function addZone(w,kind,x,y,r,life,owner){
  const z=(w.__exz||(w.__exz=[]));if(z.length>38)z.shift();
  const q={kind,x,y,r,life,t:0,tk:0,dmg:owner?owner.dmg:6,fam:owner&&owner.D?owner.D.exFamily:null};z.push(q);return q;
}
function updateZones(w,dt,p){
  const z=w.__exz;if(!z)return;
  for(let i=z.length-1;i>=0;i--){
    const q=z[i],T=ZT[q.kind]||ZT.sand;q.t+=dt;if(q.t>=q.life){z.splice(i,1);continue}
    if(q.kind==='banner'){for(const e of w.enemies)if(!e.dead&&e.D.exFamily&&Math.hypot(e.x-q.x,(e.y-q.y)/0.72)<q.r)e.colonyBoostT=Math.max(e.colonyBoostT||0,.4);continue}
    if(circHit(p,q.x,q.y,q.r)){
      if(q.kind==='void'){const a=Math.atan2(q.y-p.y,q.x-p.x);p.x+=Math.cos(a)*22*dt;p.y+=Math.sin(a)*22*dt}
      else if(T.st&&T.tick>=9){status(p,T.st,null)}
      else{q.tk-=dt;if(q.tk<=0){q.tk=T.tick;if(T.dmg>0)p.hurt(Math.max(1,q.dmg*T.dmg),q.x,q.y);if(T.st)status(p,T.st,{dmg:q.dmg})}}
      if(T.st&&T.tick<9&&T.dmg===0)status(p,T.st,null);
    }
  }
}
function drawZones(c,w){
  const z=w.__exz;if(!z||!z.length)return;
  const tm=(typeof G!=='undefined'?G.time:performance.now()/1000);
  for(const q of z){
    const T=ZT[q.kind]||ZT.sand,k=q.t/q.life,a=Math.min(1,(1-k)*3,q.t*6);
    const rx=q.r,ry=q.r*.72,x=Math.round(q.x),y=Math.round(q.y);
    c.save();c.globalAlpha=.55*a;c.fillStyle=T.col;
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();
    c.globalAlpha=.9*a;c.strokeStyle=T.col2;c.lineWidth=1;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.stroke();
    c.globalAlpha=.8*a;c.fillStyle=T.col2;
    const n=Math.max(3,Math.min(10,rx/4|0));
    for(let i=0;i<n;i++){
      const s=i*2.399+q.x*.13,ph=(tm*(T.mode==='flame'?1.6:.7)+s)%1;
      const px=x+Math.cos(s*3.1)*rx*.7*Math.sqrt((i+1)/n),py=y+Math.sin(s*3.1)*ry*.7*Math.sqrt((i+1)/n);
      if(T.mode==='flame'||T.mode==='puff'||T.mode==='bubble'||T.mode==='drip'||T.mode==='ripple')c.fillRect(Math.round(px),Math.round(py-ph*8),T.mode==='flame'?2:1.5,T.mode==='flame'?2+ph*2:1.5);
      else if(T.mode==='shard'){c.fillRect(Math.round(px),Math.round(py-3),1,5)}
      else if(T.mode==='web'){c.fillRect(Math.round(px),Math.round(py),4,1);c.fillRect(Math.round(px),Math.round(py),1,4)}
      else if(T.mode==='rune'){c.fillRect(Math.round(px),Math.round(py),2,2)}
      else if(T.mode==='pull'){const r2=rx*(1-ph)*.9;c.fillRect(Math.round(x+Math.cos(s*7)*r2),Math.round(y+Math.sin(s*7)*r2*.72),1,1)}
      else if(T.mode==='banner'){c.fillRect(Math.round(px),Math.round(py-ph*6),1,3)}
    }
    c.restore();
  }
}

/* ------------------------------------------------------------------ extra tele kinds (drawn by us) */
function drawXTele(c,w){
  for(const t of w.tele){
    if(t.kind!=='xring')continue;
    const k=t.t/t.dur,pulse=.5+.5*Math.sin(t.t*28);
    c.save();c.globalAlpha=.25+.3*k;c.strokeStyle=t.col;c.lineWidth=Math.max(2,t.w*.5);
    c.beginPath();c.ellipse(Math.round(t.x),Math.round(t.y),Math.max(1,t.r-t.w*.5),Math.max(1,(t.r-t.w*.5)*.72),0,0,TAU);c.stroke();
    c.globalAlpha=.5+.4*pulse;c.lineWidth=1;c.strokeStyle='#fff';
    c.beginPath();c.ellipse(Math.round(t.x),Math.round(t.y),t.r,t.r*.72,0,0,TAU);c.stroke();c.restore();
  }
  const dk=w.__exDark;
  if(dk&&dk.t<dk.dur){
    const p=SC()&&SC().player;if(!p)return;
    const a=Math.min(1,dk.t*3,(dk.dur-dk.t)*3)*.86;
    c.save();c.globalAlpha=a;
    const g=c.createRadialGradient(p.x,p.y,34,p.x,p.y,150);g.addColorStop(0,'rgba(2,6,12,0)');g.addColorStop(1,'rgba(2,6,12,1)');
    c.fillStyle=g;c.fillRect(-40,-40,760,440);
    // lures remain visible
    c.globalCompositeOperation='lighter';
    for(const e of w.enemies)if(!e.dead&&e.D.exFamily==='abyss'){c.globalAlpha=.7;c.drawImage(glow(18,'rgba(90,240,224,.55)'),Math.round(e.x-18),Math.round(e.y-18))}
    c.restore();
  }
}

/* ------------------------------------------------------------------ projectile helper */
function shoot(e,w,a,spd,o){
  const q=new Projectile(e.x+Math.cos(a)*8,e.y+Math.sin(a)*8,a,spd,Object.assign({team:'e',life:2.8,r:3},o));
  w.projs.push(q);return q;
}
function projOpts(m,e,mult){
  const o={dmg:e.dmg*(m.dmg||.5)*(mult||1),col:m.col||'#fff',life:m.life||2.8,r:m.r||3};
  if(m.status==='venom')o.venom=2.8;
  else if(m.status==='tangle'||m.status==='freeze')o.tangle=m.tangleT||1.8;
  else if(m.status==='spore'){o.venom=2.2;o.tangle=1.2}
  return o;
}
function aimAng(e,p){return Math.atan2(p.y-e.y,p.x-e.x)}

/* ------------------------------------------------------------------ move primitives */
const MV={};
MV.ring=function(e,p,w,m){
  e.cx=aimAng(e,p);
  colonyWarn(e,w,'circle',m.delay||.5,m.r,m.col||'#ff8a62',()=>{
    ring(e.x,e.y,m.r,m.col,.28,2);sfx('hit');
    if(circHit(p,e.x,e.y,m.r))hurtP(p,e,m.dmg||1,e.x,e.y,m.status);
    if(m.zone)addZone(w,m.zone,e.x,e.y,m.r*.8,m.life||3,e);
  });
};
MV.lunge=function(e,p,w,m){
  e.cx=aimAng(e,p);const a0=e.cx;
  colonyWarn(e,w,'line',m.delay||.5,m.len,m.col||'#ff936e',()=>{
    const X=e.__x;X.mode='dash';X.dash={a:a0,spd:m.speed||260,t:m.dur||.3,m,hit:false,left:(m.chain||1)-1};
    X.lastTrail=0;e.state='ex_dash';
  });
};
MV.volley=function(e,p,w,m){
  e.cx=aimAng(e,p);
  colonyWarn(e,w,'line',m.delay||.5,Math.min(150,(m.spd||100)*(m.life||2.6)),m.col||'#ff936e',()=>{
    const a=e.cx,n=m.n||1;sfx('spit');
    for(let i=0;i<n;i++){const o=n===1?0:(i/(n-1)-.5)*(m.spread||.6);shoot(e,w,a+o,m.spd||100,projOpts(m,e))}
  });
};
MV.nova=function(e,p,w,m){
  e.cx=aimAng(e,p);
  colonyWarn(e,w,'circle',m.delay||.8,m.r||30,m.col||'#ff8a62',()=>{
    sfx('spit');ring(e.x,e.y,(m.r||30)+8,m.col,.3,2);
    const n=m.n||12,rot=(m.rot||0)*Math.floor((G.time||0)*7);
    for(let i=0;i<n;i++)shoot(e,w,rot+i*TAU/n,m.spd||90,projOpts(m,e));
  });
};
MV.lob=function(e,p,w,m){
  e.cx=aimAng(e,p);
  colonyWarn(e,w,'circle',.3,Math.max(10,e.r+4),m.col||'#ff8a62',()=>{
    const cnt=m.count||1;sfx('spit');
    for(let i=0;i<cnt;i++){
      let a=R(0,TAU),d=cnt===1?0:R(.25,1)*(m.spread||40);
      let x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d*.8;const c=clampPos(w,x,y,m.r*.5);x=c.x;y=c.y;
      sched(w,i*.12,()=>{
        teleCircle(w,x,y,m.r,m.delay||.9,m.col||'#ff8a62',()=>{
          ring(x,y,m.r,m.col,.25,2);burst(x,y,8,[m.col,'#fff'],70,.35,2);sfx('hit');
          const q=SC();const pl=q&&q.player;
          if(pl&&circHit(pl,x,y,m.r))hurtP(pl,e,m.dmg||1,x,y,m.status);
          if(m.zone&&m.zone!=='none')addZone(w,m.zone,x,y,m.r*1.05,m.life||3,e);
        });
      });
    }
  });
};
MV.lobring=function(e,p,w,m){
  e.cx=aimAng(e,p);
  colonyWarn(e,w,'circle',.3,Math.max(10,e.r+4),m.col||'#ff8a62',()=>{
    const cx=p.x,cy=p.y,n=m.n||8;sfx('spit');
    const pts=[];for(let i=0;i<n;i++){const a=i*TAU/n;pts.push([cx+Math.cos(a)*m.ringr,cy+Math.sin(a)*m.ringr*.8])}
    if(m.center)pts.push([cx,cy]);
    pts.forEach(([x,y],i)=>{const c=clampPos(w,x,y,m.r*.5);
      teleCircle(w,c.x,c.y,m.r,(m.delay||1.2)+i*.05,m.col,()=>{
        ring(c.x,c.y,m.r,m.col,.25,2);burst(c.x,c.y,6,[m.col,'#fff'],60,.3,2);
        const pl=SC()&&SC().player;if(pl&&circHit(pl,c.x,c.y,m.r))hurtP(pl,e,m.dmg||1,c.x,c.y,m.status)});
    });
  });
};
MV.rain=function(e,p,w,m){
  e.cx=aimAng(e,p);
  colonyWarn(e,w,'circle',.5,Math.max(12,e.r+6),m.col||'#ff8a62',()=>{
    const n=m.count||10,span=m.over||3;sfx('roar');
    for(let i=0;i<n;i++){
      sched(w,span*i/n,()=>{
        if(e.dead)return;const pl=SC()&&SC().player;if(!pl)return;
        let x,y;
        if(m.around==='arena'||Math.random()<.35){x=R(40,600);y=R(50,320)}
        else{const a=R(0,TAU),d=R(0,70);x=pl.x+Math.cos(a)*d;y=pl.y+Math.sin(a)*d*.8}
        const c=clampPos(w,x,y,m.r*.5);
        teleCircle(w,c.x,c.y,m.r,m.delay||.8,m.col||'#ff8a62',()=>{
          ring(c.x,c.y,m.r,m.col,.22,2);burst(c.x,c.y,6,[m.col,'#fff'],60,.3,2);sfx('hit');
          const q=SC()&&SC().player;if(q&&circHit(q,c.x,c.y,m.r))hurtP(q,e,m.dmg||1,c.x,c.y,m.status);
          if(m.zone&&m.zone!=='none')addZone(w,m.zone,c.x,c.y,m.r,m.life||2,e);
        });
      });
    }
  });
};
MV.rings=function(e,p,w,m){
  e.cx=aimAng(e,p);
  colonyWarn(e,w,'circle',.5,Math.max(14,e.r+8),m.col||'#ff8a62',()=>{
    const x=e.x,y=e.y;sfx('roar');
    for(let i=0;i<(m.n||2);i++){
      const r=m.r0+i*m.step;
      sched(w,i*(m.gap||.5),()=>teleRing(w,x,y,r,m.wd||12,.55,m.col||'#ff8a62',()=>{
        ring(x,y,r,m.col,.25,3);sfx('hit');
        const pl=SC()&&SC().player;if(pl&&donutHit(pl,x,y,r,m.wd||12))hurtP(pl,e,m.dmg||1,x,y,m.status);
      }));
    }
  });
};
MV.pull=function(e,p,w,m){
  e.cx=aimAng(e,p);
  e.state='colony_wind';e.st=m.dur+.25;e.lunge=.5;sfx('warn');
  const X=e.__x;X.pullT=m.dur;
  const t={kind:'circle',owner:e,x:e.x,y:e.y,r:m.r,t:0,dur:m.dur,col:m.col||'#ff8a62',fn:()=>{
    const pl=SC()&&SC().player;
    if(pl&&!e.dead){ring(e.x,e.y,m.hitr+6,m.col,.28,2);sfx('hit');if(circHit(pl,e.x,e.y,m.hitr))hurtP(pl,e,m.dmg||1,e.x,e.y)}
    X.pullT=0}};
  w.tele.push(t);
  // continuous pull handled in AI tick via X.pullT
  X.pullM=m;
};
MV.burrow=function(e,p,w,m){
  const X=e.__x;X.mode='burrow';X.bt=m.dur||1.1;X.bm=m;e.state='ex_burrow';
  e.__hide=true;e.invul=Math.max(e.invul||0,(m.dur||1.1)+m.delay+.2);
  burst(e.x,e.y,10,['#7a6a58','#d8b070'],60,.4,2);sfx('egg');
};
MV.blink=function(e,p,w,m){
  const X=e.__x;X.mode='burrow';X.bt=.35;X.bm=Object.assign({blink:true},m);e.state='ex_burrow';e.__hide=true;
  e.invul=Math.max(e.invul||0,1.4);burst(e.x,e.y,10,[m.col,'#fff'],70,.35,2);sfx('warn');
};
MV.beams=function(e,p,w,m){
  e.cx=aimAng(e,p);
  colonyWarn(e,w,'circle',.35,Math.max(12,e.r+6),m.col||'#ff8a62',()=>{
    const full=(m.fan||0)>=6.2;
    const n0=m.n||3,n=(m.at==='player'&&!full&&n0>1&&n0%2===0)?n0+1:n0,base=m.at==='self'?(R(0,TAU)):aimAng(e,p);
    const x=e.x,y=e.y;
    const volley=(rot)=>{
      for(let i=0;i<n;i++){
        const a=base+rot+(full?i*TAU/n:(n===1?0:(i/(n-1)-.5)*(m.fan||.5)));
        teleLine(w,x,y,a,m.len,m.w,m.delay||1,m.col||'#ff8a62',()=>{
          sfx('hit');FX.dir&&FX.dir(x+Math.cos(a)*20,y+Math.sin(a)*20,a,8,['#fff',m.col],120,.3,.2);
          const pl=SC()&&SC().player;if(pl&&lineHit(pl,x,y,a,m.len,m.w))hurtP(pl,e,m.dmg||1,x,y,m.status);
        });
      }
    };
    volley(0);
    if(m.twice)sched(w,(m.delay||1)+.25,()=>{if(!e.dead)volley(m.rot||.3)});
  });
};
MV.brand=function(e,p,w,m){
  e.cx=aimAng(e,p);sfx('warn');
  e.state='colony_wind';e.st=.7;e.lunge=.4;
  const t={kind:'circle',x:p.x,y:p.y,r:m.r,t:0,dur:m.dur,col:m.col||'#ff3a1e',lockT:m.dur-(m.lock||.5),track:true,fn:()=>{
    ring(t.x,t.y,m.r+6,m.col,.3,3);burst(t.x,t.y,16,[m.col,'#ffd070','#fff'],90,.5,2);sfx('die');
    const pl=SC()&&SC().player;if(pl&&circHit(pl,t.x,t.y,m.r))hurtP(pl,e,m.dmg||2,t.x,t.y,'burn');
    addZone(w,'lava',t.x,t.y,m.r*.6,3,e)}};
  w.tele.push(t);(w.__exTrack||(w.__exTrack=[])).push(t);
};
MV.guard=function(e,p,w,m){
  e.__dr=m.dr||.6;e.__drUntil=(G.time||0)+(m.dur||3);e.__drCol=m.col||'#58e0f0';
  e.state='colony_wind';e.st=.5;e.lunge=.5;ring(e.x,e.y,e.r*2.4,m.col,.35,2);sfx('warn');
};
MV.summon=function(e,p,w,m){
  e.cx=aimAng(e,p);
  colonyWarn(e,w,'circle',.7,e.r+16,'#ffe9a0',()=>{
    if(!SC())return;const type=m.type;if(!ENEMY[type])return;
    const cap=Math.min(46,(SC().cap||38)+6),n=m.n||2;
    for(let i=0;i<n&&w.enemies.length<cap;i++){const a=i*TAU/n+R(0,1),px=e.x+Math.cos(a)*26,py=e.y+Math.sin(a)*20;
      const c=clampPos(w,px,py,8);const sc=SC();if(window.__AZ_OPERATIONS215?.summon)window.__AZ_OPERATIONS215.summon(sc,w,type,c.x,c.y);else sc.spawnEnemy(type,c.x,c.y)}
    sfx('egg');ring(e.x,e.y,32,D.colonies[e.D.exFamily].color,.4,2);
  });
};
MV.horn=function(e,p,w,m){
  e.cx=aimAng(e,p);
  colonyWarn(e,w,'circle',.6,70,'#ffd878',()=>{
    sfx('roar');ring(e.x,e.y,90,'#ffd878',.5,3);
    for(const a of w.enemies)if(!a.dead&&a.D.exFamily&&Math.hypot(a.x-e.x,a.y-e.y)<130)a.colonyBoostT=Math.max(a.colonyBoostT||0,m.dur||4);
    if(m.type&&ENEMY[m.type]&&SC()){const cap=Math.min(46,(SC().cap||38)+6);for(let i=0;i<(m.n||1)&&w.enemies.length<cap;i++){const c=clampPos(w,e.x+R(-26,26),e.y+R(-18,18),8);const sc=SC();if(window.__AZ_OPERATIONS215?.summon)window.__AZ_OPERATIONS215.summon(sc,w,m.type,c.x,c.y);else sc.spawnEnemy(m.type,c.x,c.y)}}
  });
};
MV.mirage=function(e,p,w,m){
  e.cx=aimAng(e,p);
  colonyWarn(e,w,'circle',.45,e.r+10,'#ffd890',()=>{
    if(!SC())return;sfx('warn');const cap=Math.min(46,(SC().cap||38)+6);
    for(let i=0;i<(m.n||2);i++){if(w.enemies.length>=cap)break;
      const a=i*TAU/(m.n||2)+R(0,1),c=clampPos(w,e.x+Math.cos(a)*34,e.y+Math.sin(a)*26,8);
      const q=SC().spawnEnemy('dune_grunt',c.x,c.y);
      if(q){q.hp=q.maxhp=1;q.dmg=0;q.__decoy=m.life||5;q.xpOff=true;q.spawnT=.2;burst(c.x,c.y,8,['#ffd890','#fff'],60,.4,2)}}
  });
};
MV.detonate=function(e,p,w,m){
  const X=e.__x;X.mode='fuse';X.fuse=m.delay;X.fm=m;e.state='ex_fuse';e.lunge=.4;sfx('warn');
  w.tele.push({kind:'circle',owner:e,x:e.x,y:e.y,r:m.r,t:0,dur:m.delay,col:m.col||'#ff7a2a',fn:()=>{
    if(e.dead)return;ring(e.x,e.y,m.r,m.col,.3,3);burst(e.x,e.y,22,[m.col,'#ffe08a','#fff'],110,.5,3);sfx('die');
    if(FX)FX.shake=Math.max(FX.shake||0,4);
    const pl=SC()&&SC().player;if(pl&&circHit(pl,e.x,e.y,m.r))hurtP(pl,{dmg:Math.max(e.dmg,7)},m.dmg||2,e.x,e.y,'burn');
    addZone(w,'fire',e.x,e.y,m.r*.5,1.6,e);
    e.__noDeathFx=true;e.hp=0;e.die({})}});
};
MV.dark=function(e,p,w,m){
  e.state='colony_wind';e.st=.6;e.lunge=.4;sfx('roar');
  w.__exDark={t:0,dur:m.dur||5};say('암전','#5af0e0','유인등을 따라 위치를 파악하세요');
};
MV.ping=function(e,p,w,m){
  e.cx=aimAng(e,p);const n=m.n||1;
  e.state='colony_wind';e.st=(m.delay||1)+(n-1)*(m.gap||1)+.1;e.lunge=.3;sfx('warn');
  const x=e.x,y=e.y;
  for(let i=0;i<n;i++){
    sched(w,i*(m.gap||1),()=>{if(e.dead)return;const pl=SC()&&SC().player;if(!pl)return;
      const sx=pl.x,sy=pl.y;
      w.tele.push({kind:'circle',x,y,r:m.r,t:0,dur:m.delay||1,col:m.col||'#cfe6ff',pingMark:true,fn:()=>{
        const q=SC()&&SC().player;if(!q)return;ring(x,y,m.r,m.col,.4,3);sfx('hit');
        const moved=Math.hypot(q.x-sx,q.y-sy);
        if(moved>10&&circHit(q,x,y,m.r))hurtP(q,e,m.dmg||1,x,y);
        else if(circHit(q,x,y,m.r)){FX&&FX.text&&FX.text(q.x,q.y-12,'정적','#cfe6ff',false)}
      }});
    });
  }
  if(!MV._pingTip){MV._pingTip=1;say('음파 탐지','#cfe6ff','원이 닫히는 동안 멈춰 서 있으면 피할 수 있습니다')}
};

/* ------------------------------------------------------------------ AI */
function initX(e){
  const meta=e.D.exMeta,X={cd:{},gcd:R(.6,1.4),mode:null,moves:meta.moves,pass:meta.passives||[],enraged:false,trail:0};
  for(const m of X.moves)X.cd[m.k+m.name]=R(.3,Math.min(1.6,m.cd?m.cd[0]:3));
  e.__x=X;return X;
}
function hpFrac(e){return e.hp/Math.max(1,e.maxhp)}
function moveKey(m){return m.k+m.name}
function exAI(e,dt,p,w){
  const X=e.__x||initX(e);
  // decoy lifetime
  if(e.__decoy!==undefined){e.__decoy-=dt;if(e.__decoy<=0){e.dead=true;burst(e.x,e.y,8,['#ffd890','#fff'],50,.3,2);return}}
  // timers
  for(const k in X.cd)if(X.cd[k]>0)X.cd[k]-=dt;
  if(X.gcd>0)X.gcd-=dt;
  if(e.__drUntil&&G.time>e.__drUntil){e.__dr=0;e.__drUntil=0}
  // enrage at 30% (once)
  if(!X.enraged&&hpFrac(e)<.3&&(e.D.caste==='lord'||e.D.exBoss||e.D.exRare)){X.enraged=true;e.spd*=1.18;X.cdMul=.72;ring(e.x,e.y,50,D.colonies[e.D.exFamily].color,.5,3);sfx('roar');FX&&(FX.shake=Math.max(FX.shake||0,6));say(`${e.D.name} · 격노`,D.colonies[e.D.exFamily].color,'공격 간격이 짧아집니다')}
  // pull continuation
  if(X.pullT>0&&e.state==='colony_wind'){
    X.pullT-=dt;const m=X.pullM;const a=Math.atan2(e.y-p.y,e.x-p.x),d=Math.hypot(e.x-p.x,e.y-p.y);
    if(d<m.r&&p.dashT<=0){const s=m.strength*dt*(1-.5*d/m.r);p.x+=Math.cos(a)*s;p.y+=Math.sin(a)*s}
    e.st=Math.max(e.st,.05);if(Math.random()<.4)FX.p&&FX.p(e.x+R(-m.r,m.r)*.6,e.y+R(-m.r,m.r)*.4,0,0,.3,m.col||'#fff',1);
  }
  if(colonyWindUpdate(e,dt))return;
  // modes
  if(X.mode==='fuse'){X.fuse-=dt;e.lunge=.5;e.walk+=dt*20;e.steer(dt,p.x,p.y,e.spd*1.5);if(X.fuse<=0){X.mode=null;e.state='chase'}return}
  if(X.mode==='dash'){
    const d=X.dash;d.t-=dt;e.face=d.a;e.walk+=dt*30;e.lunge=1;
    e.x+=Math.cos(d.a)*d.spd*dt;e.y+=Math.sin(d.a)*d.spd*dt;
    if(d.m.trail){X.lastTrail-=dt;if(X.lastTrail<=0){X.lastTrail=.12;addZone(w,d.m.trail,e.x,e.y,11,d.m.trailLife||2.2,e)}}
    if(!d.hit&&circHit(p,e.x,e.y,e.r+p.r+4)){d.hit=true;hurtP(p,e,d.m.dmg||1.2,e.x,e.y,d.m.status)}
    if(d.t<=0||e.hitWall){
      if(d.left>0){d.left--;e.cx=aimAng(e,p);d.m=Object.assign({},d.m);X.mode=null;e.state='chase';
        const m2=d.m;const a2=aimAng(e,p);e.cx=a2;
        colonyWarn(e,w,'line',.4,m2.len,m2.col||'#ff936e',()=>{X.mode='dash';X.dash={a:a2,spd:m2.speed,t:m2.dur,m:m2,hit:false,left:d.left-0};e.state='ex_dash'});}
      else{X.mode=null;e.state='chase';X.gcd=.6}
    }
    return;
  }
  if(X.mode==='burrow'){
    const m=X.bm;X.bt-=dt;
    if(X.bt<=0){
      X.mode='popwait';e.__hide=true;
      let tx=p.x,ty=p.y;
      if(m.blink){const a=Math.atan2(p.y-e.y,p.x-e.x)+Math.PI;const back=(p.__lastMoveAng!==undefined?p.__lastMoveAng+Math.PI:a);tx=p.x+Math.cos(back)*24;ty=p.y+Math.sin(back)*18}
      const c=clampPos(w,tx,ty,m.r*.5);
      const tl=teleCircle(w,c.x,c.y,m.r,m.delay||.7,m.col||'#ffd890',()=>{
        e.x=c.x;e.y=c.y;e.__hide=false;e.invul=0;X.mode=null;e.state='chase';X.gcd=.8;e.spawnT=0;
        ring(c.x,c.y,m.r,m.col,.3,3);burst(c.x,c.y,14,[m.col||'#ffd890','#fff','#7a6a58'],90,.45,2);sfx('hit');
        if(circHit(p,c.x,c.y,m.r))hurtP(p,e,m.dmg||1.5,c.x,c.y,m.status);
      });
      X.popTele=tl;
    }
    return;
  }
  if(X.mode==='popwait'){if(e.__hide&&!X.popTele){X.mode=null;e.__hide=false}if(X.popTele&&X.popTele.t>=X.popTele.dur)X.popTele=null;return}
  // passive: trail (none by default)
  // choose a move
  const d=Math.hypot(e.x-p.x,e.y-p.y),style=e.D.exMeta.style||'melee';
  if(X.gcd<=0){
    const hp=hpFrac(e);let pick=null;
    for(const m of X.moves){
      if(m.hp&&hp>m.hp)continue;
      if(X.cd[moveKey(m)]>0)continue;
      if(d<m.min||d>m.max)continue;
      pick=m;if(Math.random()<.6)break;
    }
    if(pick){
      const cm=X.cdMul||1;X.cd[moveKey(pick)]=R(pick.cd[0],pick.cd[1])*cm;X.gcd=R(.9,1.7)*cm;
      const cast=MV[pick.k];if(cast){e.state='chase';cast(e,p,w,pick);return}
    }
  }
  // movement
  const spd=e.spd;
  // range-keeping: stand where the next ready move can actually be used
  let want=null;{const hp2=hpFrac(e);const meleeReady=X.moves.some(m=>m.min<26&&!(m.hp&&hp2>m.hp)&&X.cd[moveKey(m)]<=0);if(!meleeReady)for(const m of X.moves){if(m.hp&&hp2>m.hp)continue;if(m.min<26)continue;if(X.cd[moveKey(m)]<=1.6){want=m;break}}}
  if(want){
    if(d<want.min+6){e.steer(dt,e.x+(e.x-p.x),e.y+(e.y-p.y),spd*.9)}
    else if(d>want.max*.92){e.steer(dt,p.x,p.y,spd)}
    else{const a=Math.atan2(p.y-e.y,p.x-e.x)+Math.PI/2*(X.orb||(X.orb=Math.random()<.5?1:-1));e.steer(dt,e.x+Math.cos(a)*40,e.y+Math.sin(a)*40,spd*.55)}
    return;
  }
  if(style==='kite'){
    if(d<70)e.steer(dt,e.x+(e.x-p.x),e.y+(e.y-p.y),spd);else if(d>130)e.steer(dt,p.x,p.y,spd);
    else{const a=Math.atan2(p.y-e.y,p.x-e.x)+Math.PI/2*(X.orb||(X.orb=Math.random()<.5?1:-1));e.steer(dt,e.x+Math.cos(a)*40,e.y+Math.sin(a)*40,spd*.7)}
  }else if(e.D.caste==='grunt'&&e.D.exMeta.noMelee){e.steer(dt,p.x,p.y,spd)}
  else e.melee(dt,p,e.r+p.r+4,spd);
}

/* ------------------------------------------------------------------ registration */
function registerAll(){
  const ids=[];
  for(const fam of D.order){
    const C=D.colonies[fam];
    for(const caste of ['grunt','warrior','lord','rare']){
      if(!C.castes[caste])continue;
      const c=C.castes[caste],id=c.id;ids.push(id);
      const lord=caste==='lord',rare=!!c.rare;
      const pc=C.color;
      // SPEC fallback so base systems (die FX, tint) work before/without atlas
      const pl=(typeof pal==='function')?pal(shade(pc,.9),shade(pc,.35),shade(pc,1.3),{acc:pc,eye:'#111',glint:'#fff'}):{base:pc,dark:'#222',light:'#fff'};
      /* `draw` is reserved for a custom renderer function by drawAnt().  The
       * old boolean marker made every EX1 procedural fallback crash whenever
       * its optional atlas was not ready or unavailable. */
      SPEC[id]={L:Math.round(c.r*2.6),pal:pl,abd:1.1,head:1.1,mand:1.6,out:'#12080c',f:[],exFamily:fam};
      const meta={moves:c.moves.filter(m=>m.k!=='undefined'),passives:c.passives||[],style:c.style||'melee',noMelee:false};
      ENEMY[id]={hp:c.hp,spd:c.spd,dmg:c.dmg,r:c.r,xp:c.xp,res:c.res,spr:id,name:c.name,
        rar:c.rarity?`${C.short} · ${c.rarity}`:`${C.short} · ${caste==='grunt'?'일꾼':caste==='warrior'?'병정':'군주'}`,exRare:rare,
        family:undefined,caste,exFamily:fam,exMeta:meta,exDeath:c.death||null,exBlock:c.blockAmt||0,exArmor:c.armorAmt||0,
        eliteGate:lord,skill:fam,ecology:undefined};
      Enemy.prototype['ai_'+id]=function(dt,p,w){exAI(this,dt,p,w)};
      if(typeof COLONY_ROSTER==='object')COLONY_ROSTER[id]=ENEMY[id];
    }
  }
  return ids;
}
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;r=Math.max(0,Math.min(255,r*k|0));g=Math.max(0,Math.min(255,g*k|0));b=Math.max(0,Math.min(255,b*k|0));return '#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}

/* ------------------------------------------------------------------ atlas binding */
const ATL={};
function loadAtlases(base){
  for(const fam of D.order)for(const caste of ['grunt','warrior','lord','rare']){
    if(!D.colonies[fam].castes[caste])continue;
    const id=D.colonies[fam].castes[caste].id,key=`${fam}_${caste}`;
    const A=ATL[id]={ok:false,img:null,cells:new Array(16*12)};
    const src=(window.__EX_ATLAS_DATA&&window.__EX_ATLAS_DATA[key])||(base+key+'.png');
    const im=new Image();im.onload=()=>{A.ok=true};im.onerror=()=>{console.warn('expedition atlas missing',key)};im.src=src;A.img=im;
  }
}
function hookSprites(){
  const ant0=Spr.ant;
  Spr.ant=function(name,ang,frame,open,moving){
    const A=ATL[name];
    if(!A||!A.ok)return ant0.apply(this,arguments);
    const dir=((Math.round((Number.isFinite(ang)?ang:0)/TAU*16)%16)+16)%16;
    const fr=moving?((Math.floor(frame)%3)+3)%3:0,pose=open?1:0,idx=dir*12+pose*3+fr;
    let s=A.cells[idx];if(s)return s;
    const cs=Math.round(A.img.width/16);
    const c=document.createElement('canvas');c.width=c.height=cs;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    g.drawImage(A.img,dir*cs,(pose*3+fr)*cs,cs,cs,0,0,cs,cs);
    s={c,ox:cs/2,oy:cs/2};A.cells[idx]=s;return s;
  };
}

/* ------------------------------------------------------------------ hooks */
function hookCombat(){
  const hurt0=Enemy.prototype.hurt;
  Enemy.prototype.hurt=function(d,ang,kb,o){
    const D_=this.D;
    if(D_&&D_.exFamily){
      if(this.__hide)return;
      if(this.__dr&&G.time<this.__drUntil)d*=(1-this.__dr);
      if(D_.exArmor)d*=(1-D_.exArmor);
      if(D_.exBlock&&Number.isFinite(ang)){
        let df=Math.atan2(Math.sin(ang+Math.PI-this.face),Math.cos(ang+Math.PI-this.face));
        if(Math.abs(df)<1.05){d*=(1-D_.exBlock);if(!this.__blockFx||G.time-this.__blockFx>.25){this.__blockFx=G.time;burst(this.x+Math.cos(this.face)*this.r,this.y+Math.sin(this.face)*this.r,4,['#fff',D.colonies[D_.exFamily].color],50,.25,1);sfx('hit')}}
      }
      if(this.__decoy!==undefined){this.hp=0;this.dead=true;burst(this.x,this.y,8,['#ffd890','#fff'],50,.3,2);return}
    }
    return hurt0.call(this,d,ang,kb,o);
  };
  const die0=Enemy.prototype.die;
  Enemy.prototype.die=function(o){
    const was=this.dead;die0.call(this,o);
    if(was||!this.D||!this.D.exFamily||this.__decoy!==undefined)return;
    try{dropLoot(this)}catch(err){console.warn('loot',err)}
    const dd=this.D.exDeath,w=SC()&&SC().world;if(!dd||!w)return;
    const col=dd.col||D.colonies[this.D.exFamily].color,x=this.x,y=this.y,self=this;
    if(dd.k==='zone')addZone(w,dd.zone,x,y,dd.r,dd.life,self);
    else if(dd.k==='nova'){const n=dd.n||6;for(let i=0;i<n;i++)shoot(self,w,i*TAU/n+R(0,1),dd.spd||70,{dmg:self.dmg*(dd.dmg||.4),col,life:1.6,r:2.6})}
    else if(dd.k==='blast'&&!this.__noDeathFx){
      teleCircle(w,x,y,dd.r,dd.delay||.8,col,()=>{
        ring(x,y,dd.r,col,.35,3);burst(x,y,26,[col,'#ffe08a','#fff'],120,.5,3);sfx('die');FX&&(FX.shake=Math.max(FX.shake||0,dd.r>50?8:4));
        const pl=SC()&&SC().player;if(pl&&circHit(pl,x,y,dd.r))hurtP(pl,{dmg:Math.max(8,self.dmg)},dd.dmg||1.5,x,y,'burn');
        for(const e of w.enemies)if(e!==self&&!e.dead&&e.D&&e.D.exFamily&&Math.hypot(e.x-x,e.y-y)<dd.r*.8)e.hurt(e.maxhp*.18,0,0,{src:'blast'});
      });
    }
    else if(dd.k==='blast'&&this.__noDeathFx){/* detonated already */}
    // grunts that self-detonate already exploded
  };
  // never target hidden enemies with player projectiles: projectileCandidates filter via spawnT; emulate via spawnT guard on hide
  const upd0=Enemy.prototype.update;
  Enemy.prototype.update=function(dt,w,p){
    if(this.__hide&&this.D&&this.D.exFamily&&!this.dead){this.spawnT=Math.max(this.spawnT,.0001);exAI(this,dt,p,w);return}
    return upd0.call(this,dt,w,p);
  };
  const draw0=Enemy.prototype.draw;
  Enemy.prototype.draw=function(c){
    if(this.__hide)return;
    if(this.D&&this.D.exFamily){
      const X=this.__x;
      if(this.__dr&&G.time<this.__drUntil){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.35+.2*Math.sin(G.time*10);c.drawImage(glow(Math.round(this.r*2.2),hexA(this.__drCol||'#58e0f0',.6)),Math.round(this.x-this.r*2.2),Math.round(this.y-this.r*2.2));c.restore()}
      if(this.D.caste==='lord'||this.D.exRare||(X&&X.fuse>0)){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.22+.08*Math.sin(G.time*4);const gr=Math.round(this.r*2.6);c.drawImage(glow(gr,hexA(D.colonies[this.D.exFamily].color,.5)),Math.round(this.x-gr),Math.round(this.y-gr));c.restore()}
      if(this.__decoy!==undefined)c.globalAlpha=.55;
    }
    draw0.call(this,c);c.globalAlpha=1;
  };
}
function hookTick(){
  const ut0=updateTele;
  updateTele=function(w,dt){
    ut0(w,dt);
    const sc=SC();if(!sc||!sc.player)return;const p=sc.player;
    // scheduled callbacks
    if(w.__exs){for(let i=w.__exs.length-1;i>=0;i--){const s=w.__exs[i];s.t-=dt;if(s.t<=0){w.__exs.splice(i,1);try{s.fn()}catch(e){console.warn('ex sched',e)}}}}
    // tracking brands
    if(w.__exTrack){for(let i=w.__exTrack.length-1;i>=0;i--){const t=w.__exTrack[i];if(t.t>=t.dur||!w.tele.includes(t)){w.__exTrack.splice(i,1);continue}if(t.t<t.lockT){t.x+=(p.x-t.x)*Math.min(1,dt*5);t.y+=(p.y-t.y)*Math.min(1,dt*5)}}}
    updateZones(w,dt,p);
    // burn dot
    if(p.__burnT>0){p.__burnT-=dt;p.__burnTick=(p.__burnTick||0)-dt;if(p.__burnTick<=0){p.__burnTick=.5;if(p.dashT<=0)p.hurt(p.__burnD||2,p.x+3,p.y+3);burst(p.x,p.y-4,3,['#ff8a3a','#ffd070'],30,.3,1)}}
    if(w.__exDark){w.__exDark.t+=dt;if(w.__exDark.t>=w.__exDark.dur)w.__exDark=null}
    // ambient hazards: per colony present in the room
    let fam=null;for(const e of w.enemies)if(!e.dead&&e.D&&e.D.exFamily&&e.spawnT<=0){fam=e.D.exFamily;break}
    if(fam){
      const A=w.__exAmb||(w.__exAmb={t:R(2,4)});A.t-=dt;
      if(A.t<=0){const env=D.colonies[fam].env;A.t=R(env.every[0],env.every[1]);
        const a=R(0,TAU),d=R(20,100);const c=clampPos(w,p.x+Math.cos(a)*d,p.y+Math.sin(a)*d*.8,env.r*.6);
        const col=(ZT[env.zone]||ZT.sand).col;
        const own={dmg:7,D:{exFamily:fam}};
        teleCircle(w,c.x,c.y,env.r,1.0,col,()=>{
          ring(c.x,c.y,env.r,col,.25,2);burst(c.x,c.y,8,[col,'#fff'],60,.35,2);
          const q=SC()&&SC().player;if(q&&circHit(q,c.x,c.y,env.r))q.hurt(6,c.x,c.y);
          addZone(w,env.zone,c.x,c.y,env.r,env.life,own);
        });
      }
    }
  };
  const dt0=drawTele;
  drawTele=function(c,w){drawZones(c,w);dt0(c,w);drawXTele(c,w)};
}

/* ------------------------------------------------------------------ colony loot (persistent counters, shard bonus) */
const LOOT={gehenna:'용암 핵',mycel:'균사 포자',tide:'진주 조각',geode:'정동 파편',abyss:'심연 진주',echo:'동굴 이끼',dune:'사막 호박',rune:'마나 가루',raider:'전리품',venom:'개미산 주머니',blast:'화약 가루',rime:'서리 결정',storm:'뇌석',ruin:'유적 석판',bloom:'꽃꿀 방울',tar:'타르 덩이'};
function lootStore(){try{const S=Save.data;if(!S)return null;if(!S.exLoot||typeof S.exLoot!=='object')S.exLoot={};return S.exLoot}catch(e){return null}}
function dropLoot(e){
  const w=SC()&&SC().world;if(!w||!e.D||!e.D.exFamily||e.__decoy!==undefined)return;
  const f=e.D.exFamily,c=e.D.caste;let n=0;
  if(c==='grunt')n=Math.random()<.07?1:0;else if(c==='warrior')n=Math.random()<.28?1:0;else if(c==='lord')n=3+(Math.random()<.5?1:0);else if(e.D.exRare)n=5;
  for(let i=0;i<n;i++){const pk=new Pickup('exloot',e.x,e.y,1);pk.fam=f;w.pickups.push(pk)}
  if(e.D.exRare||c==='lord')for(let i=0;i<2;i++)w.pickups.push(new Pickup('shard',e.x,e.y,1));
}
function hookLoot(){
  const draw0=Pickup.prototype.draw;
  Pickup.prototype.draw=function(c){
    if(this.type!=='exloot')return draw0.call(this,c);
    const col=D.colonies[this.fam]?.color||'#e2cd91',bob=Math.sin(this.t*6+this.x)*1.2,x=Math.round(this.x),y=Math.round(this.y+bob);
    Spr.shadow(c,this.x,this.y+5,3,1.5,.35);
    c.save();c.globalCompositeOperation='lighter';c.drawImage(glow(11,hexA(col,.6)),x-11,y-11);c.restore();
    c.fillStyle=col;c.beginPath();c.moveTo(x,y-5);c.lineTo(x+4,y);c.lineTo(x,y+5);c.lineTo(x-4,y);c.closePath();c.fill();
    c.fillStyle='#fff';c.globalAlpha=.8;c.fillRect(x-1,y-3,1,2);c.globalAlpha=1;c.strokeStyle='#120a14';c.lineWidth=1;c.stroke();
  };
  const col0=RunScene.prototype.collect;
  RunScene.prototype.collect=function(pk){
    if(pk&&pk.type==='exloot'){
      const st=lootStore();if(st&&D.colonies[pk.fam]){st[pk.fam]=Math.max(0,Math.floor(Number(st[pk.fam])||0))+1;try{Save.save&&Save.save()}catch(e){}}
      this.shardsRun=(this.shardsRun||0)+1;
      try{FX.text(pk.x,pk.y-8,'+'+LOOT[pk.fam],D.colonies[pk.fam].color,false);Sfx.play('pick')}catch(e){}
      return;
    }
    return col0.apply(this,arguments);
  };
}

/* ------------------------------------------------------------------ loot exchange (hub, key L) */
const XCH={resin:{need:1,gain:30,label:'수지 +30'},shards:{need:5,gain:4,label:'파편 +4'}};
function openExchange(){
  const st=lootStore();if(!st||typeof UI==='undefined')return false;
  const fams=D.order.filter(f=>(st[f]||0)>0);
  if(!fams.length){say('보유한 전리품이 없습니다','#ffd45a','원정에서 군체를 처치하면 얻습니다');return true}
  UI.open({type:'cards',title:'원정 전리품 교환',sub:'군체 전리품을 수지와 파편으로 바꿉니다 · 전리품은 원정에서만 얻습니다',cw:170,
    cards:fams.map(f=>({key:f,title:D.colonies[f].short,tag:LOOT[f],desc:'보유 '+(st[f]||0)+'개',color:D.colonies[f].color})),
    onPick:i=>{const f=fams[i];UI.open({type:'menu',y0:300,count:()=>3,
      rows:()=>[{n:`${LOOT[f]} ${XCH.resin.need}개 → ${XCH.resin.label}  (보유 ${st[f]||0})`},{n:`${LOOT[f]} ${XCH.shards.need}개 → ${XCH.shards.label}`},{n:'돌아가기'}],
      onPick:j=>{
        if(j===2){UI.close();openExchange();return}
        const x=j===0?XCH.resin:XCH.shards;
        if((st[f]||0)<x.need){say('전리품 부족',D.colonies[f].color,`${LOOT[f]} ${x.need}개가 필요합니다`);Sfx.play('warn');return}
        st[f]-=x.need;const S=Save.data;if(j===0)S.resin=(S.resin||0)+x.gain;else S.shards=(S.shards||0)+x.gain;
        try{Save.save()}catch(e){}Sfx.play('buy');say('교환 완료',D.colonies[f].color,`${LOOT[f]} ${x.need}개 → ${x.label}`);UI.close();openExchange();
      },esc:()=>{UI.close();openExchange()}})},esc:()=>UI.close()});
  return true;
}
function hookHubKey(){
  addEventListener('keydown',e=>{if(e.code!=='KeyL'||e.repeat)return;try{if(window.AZ&&AZ.scene instanceof HubScene&&!UI.active)openExchange()}catch(_){}});
  const en0=HubScene.prototype.enter;
  HubScene.prototype.enter=function(){const r=en0.apply(this,arguments);try{const st=lootStore();const n=st?Object.values(st).reduce((a,b)=>a+b,0):0;if(n>0)say('원정 전리품 '+n+'개 보유','#ffd45a','L 키로 교환할 수 있습니다')}catch(_){}return r};
}

/* ------------------------------------------------------------------ forced expedition (testing / board hook) */
let forced=null;
const announced=new Set();
function hookForce(){
  const sp0=RunScene.prototype.spawnEnemy;
  RunScene.prototype.spawnEnemy=function(type,x,y){
    if(forced&&ENEMY[type]&&!ENEMY[type].exFamily){
      const t=ENEMY[type];let caste='grunt';
      const big=t.eliteGate||type==='elite'||type==='guardian'||type==='broodmother'||type==='queen';
      if(big)caste='lord';else if(t.caste==='soldier'||t.caste==='commander'||['soldier','spitter','brooder','beetle','centurion','captain','spider'].includes(type))caste=(t.caste==='commander'||type==='centurion'||type==='captain')?'warrior':(Math.random()<.5?'warrior':'grunt');
      let id=D.colonies[forced].castes[caste].id;
      // ~5% of non-boss spawns become the colony's rare individual (not in training/tutorial floors)
      if(caste!=='lord'&&D.colonies[forced].castes.rare&&Math.random()<.05&&!(this.o&&this.o.training))id=D.colonies[forced].castes.rare.id;
      if(ENEMY[id])type=id;
    }
    const e=sp0.call(this,type,x,y);
    if(e&&e.D&&e.D.exRare){e.dnaCarrier=true;if(!announced.has(type)){announced.add(type);say(e.D.name+' 출현',D.colonies[e.D.exFamily].color,e.D.rar+' · 처치하면 DNA를 얻습니다')}}
    return e;
  };
}

function board(){
  return D.order.map(id=>{const c=D.colonies[id];return{id,name:c.name,sub:c.sub,biome:c.biome,tier:c.tier,rec:c.rec,tag:c.tag,color:c.color,drops:c.drops,env:c.env.name,
    types:Object.values(c.castes).map(k=>k.id),rare:c.castes.rare?c.castes.rare.id:null}});
}
function spawnSet(id,layer){
  const c=D.colonies[id];if(!c)return[];const L=Math.max(1,layer||1);
  const n=Math.min(10,3+L), out=[];
  if(L>=2&&c.castes.rare&&Math.random()<.06+.01*L)out.push(c.castes.rare.id);
  for(let i=0;i<n;i++){const r=Math.random();out.push(r<.55?c.castes.grunt.id:(r<.92||L<3?c.castes.warrior.id:c.castes.lord.id))}
  if(L>=4)out.push(c.castes.lord.id);return out;
}

/* ------------------------------------------------------------------ boot */
const ids=registerAll();
const base=(window.__EX_ATLAS_BASE!==undefined)?window.__EX_ATLAS_BASE:'assets/expedition/';
loadAtlases(base);hookSprites();hookCombat();hookTick();hookForce();hookLoot();hookHubKey();
window.AZExpedition={data:D,ids,atlas:ATL,MV,
  force(id){forced=(id&&D.colonies[id])?id:null;return forced},
  spawnSet,board,LOOT,openExchange,loot(){return Object.assign({},lootStore()||{})},
  grantLoot(f,n){const st=lootStore();if(st&&LOOT[f])st[f]=(st[f]||0)+(n||1);return st&&st[f]},
  spendLoot(f,n){const st=lootStore();if(!st||(st[f]||0)<n)return false;st[f]-=n;try{Save.save&&Save.save()}catch(e){}return true},
  debugSpawn(id,caste){const sc=SC();if(!sc)return null;const t=D.colonies[id].castes[caste||'grunt'].id;const p=sc.player;return sc.spawnEnemy(t,p.x+60,p.y)},
  ready(){return Object.values(ATL).every(a=>a.ok)}};
try{const q=new URLSearchParams(location.search).get('ex');if(q)window.AZExpedition.force(q)}catch(e){}
console.log('[AZExpedition] registered',ids.length,'types');
})();
