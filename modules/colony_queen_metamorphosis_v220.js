'use strict';
/* ANT//ZERO v22.0 — 22-COLONY QUEEN METAMORPHOSIS
 *
 * A presentation-only third layer for the established v21.6–v21.9 boss loop.
 * Every selectable target queen receives a persistent three-stage silhouette,
 * a colony-specific floor seal and a real phase-transition shell break. The
 * approved target sprite remains the body: this module draws restrained native
 * pixel lines around it and never recolors, replaces or rescales source art.
 *
 * No HP, damage, hitbox, AI, reward, diplomacy, warning, invulnerability or
 * phase threshold is changed. Animation state is bounded and checkpoint-safe.
 */
(function(){
 const theatre=window.__AZ_BOSS216,arena=window.__AZ_ARENA217,ops=window.__AZ_OPERATIONS215,T=window.__AZ_TARGET200;
 if(!theatre||!arena||!ops||!T)throw Error('v22.0 queen metamorphosis requires v21.5-v21.7 boss systems');

 const LOOKS={
  thorn_savanna:{mark:'thorn',form:'spear',title:'가시왕관'},
  tideglass_littoral:{mark:'glasswave',form:'control',title:'유리만조'},
  fungal_ossuary:{mark:'ossuary',form:'attrition',title:'백골균사'},
  ashen_hellforge:{mark:'hellforge',form:'siege',title:'용광심장'},
  abyssal_gravecurrent:{mark:'gravecurrent',form:'ambush',title:'심연유인'},
  mana_bloom_canopy:{mark:'manaflower',form:'control',title:'비전만개'},
  gehenna:{mark:'chain',form:'siege',title:'연옥사슬'},
  mycel:{mark:'hypha',form:'attrition',title:'균핵모체'},
  tide:{mark:'shell',form:'control',title:'심조갑각'},
  geode:{mark:'geode',form:'siege',title:'정동공명'},
  abyss:{mark:'lure',form:'ambush',title:'무광심연'},
  echo:{mark:'echo',form:'control',title:'쌍환공명'},
  dune:{mark:'dune',form:'rush',title:'사구질주'},
  rune:{mark:'rune',form:'siege',title:'왕실봉인'},
  raider:{mark:'blade',form:'rush',title:'노획왕관'},
  venom:{mark:'venom',form:'attrition',title:'산액선'},
  blast:{mark:'blast',form:'rush',title:'폭렬도화'},
  rime:{mark:'rime',form:'control',title:'빙정왕관'},
  storm:{mark:'storm',form:'rush',title:'뇌운갈퀴'},
  ruin:{mark:'ruin',form:'siege',title:'석갑성채'},
  bloom:{mark:'bloom',form:'control',title:'화관모체'},
  tar:{mark:'tar',form:'attrition',title:'점착왕관'}
 };
 const ids=Object.keys(LOOKS),expected=Object.keys(ops.profiles);
 if(ids.length!==22||expected.length!==22||expected.some(id=>!LOOKS[id]))throw Error('v22.0 look coverage must match all 22 queens');

 const stats={rooms:0,intros:0,transitions:0,phase2:0,phase3:0,defeats:0,rearDraws:0,frontDraws:0,floorDraws:0,hudDraws:0,
  fragments:0,defeatDraws:0,assetRearSkips:0,reducedDraws:0,restores:0,captures:0,legacy:0,byTarget:Object.create(null)};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
 const phase=s=>clamp(Math.floor(s?.bossRef?.azPhase||s?.bossRef?.phase||1),1,3)|0;
 const queen=s=>{const q=s?.bossRef;return q&&!q.dead&&q.D?.caste==='queen'&&LOOKS[s.target]?q:null};
 const active=s=>!!(s&&theatre.active(s)&&queen(s)&&s.world&&s.player);
 const eligible=s=>!!(s&&s.world&&s.player&&!s.training&&!s.done&&s.node?.type==='boss'&&LOOKS[s.target]);
 const reduced=()=>!!Save.data?.opt?.reducedMotion;
 const quality=()=>clamp(window.__AZ_JUICE_PERF?.quality??2,0,2)|0;
 const color=s=>ops.profiles[s.target]?.color||'#e8b7ce';
 const light=s=>T.COLONIES[s.target]?.light||'#fff1d0';
 const dark=s=>T.COLONIES[s.target]?.dark||'#28192c';
 const state=s=>({version:1,world:s.world,target:s.target,phase:phase(s),clock:0,
  intro:{age:0,duration:reduced()?.58:1.18},transition:null,defeat:null,resumeGrace:0,lastX:s.bossRef?.x||320,lastY:s.bossRef?.y||110});
 function ensure(s){
  if(!s.__azMeta220||s.__azMeta220.world!==s.world||s.__azMeta220.target!==s.target){s.__azMeta220=state(s);stats.rooms++;stats.intros++;}
  return s.__azMeta220;
 }
 const roman=n=>n===3?'III':n===2?'II':'I';
 const stageName=(s,p)=>theatre.scripts[s.target]?.[p-1]||`${LOOKS[s.target].title} ${roman(p)}`;

 function line(c,x1,y1,x2,y2){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
 function ellipse(c,x,y,rx,ry,a=0){c.beginPath();c.ellipse(x,y,rx,ry,a,0,Math.PI*2);c.stroke();}
 function diamond(c,x,y,r){c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath();c.stroke();}
 function glyph(c,kind,x,y,r,rot=0){
  c.save();c.translate(x,y);c.rotate(rot);c.beginPath();
  switch(kind){
   case 'thorn':
    line(c,-r,0,r,0);for(let i=-2;i<=2;i++){const xx=i*r*.32;line(c,xx,0,xx+(i&1?-.18:.18)*r,-r*.48);line(c,xx,0,xx-(i&1?-.14:.14)*r,r*.38);}break;
   case 'glasswave':
    c.moveTo(-r,r*.18);c.quadraticCurveTo(-r*.52,-r*.48,0,r*.05);c.quadraticCurveTo(r*.48,r*.55,r,-r*.12);c.stroke();diamond(c,0,-r*.42,r*.25);break;
   case 'ossuary':
    ellipse(c,-r*.34,0,r*.34,r*.25);ellipse(c,r*.34,0,r*.34,r*.25);line(c,-r*.62,r*.36,r*.62,-r*.36);line(c,-r*.62,-r*.36,r*.62,r*.36);break;
   case 'hellforge':
    c.moveTo(-r*.66,r*.54);c.lineTo(-r*.42,-r*.15);c.lineTo(-r*.05,-r*.68);c.lineTo(r*.18,-r*.12);c.lineTo(r*.62,-r*.58);c.lineTo(r*.45,r*.54);c.closePath();c.stroke();break;
   case 'gravecurrent':
    ellipse(c,0,0,r*.28,r*.42);line(c,0,-r*.42,0,-r);c.beginPath();c.arc(0,0,r*.72,-.32,Math.PI+.32);c.stroke();break;
   case 'manaflower':case 'bloom':
    for(let i=0;i<6;i++){const a=i*Math.PI/3,px=Math.cos(a)*r*.43,py=Math.sin(a)*r*.43;ellipse(c,px,py,r*.34,r*.17,a);}diamond(c,0,0,r*.2);break;
   case 'chain':
    ellipse(c,-r*.34,0,r*.48,r*.26,-.5);ellipse(c,r*.34,0,r*.48,r*.26,-.5);break;
   case 'hypha':
    line(c,0,r*.8,0,-r*.72);for(const sy of[-.52,-.18,.16]){line(c,0,sy*r,-r*.62,(sy-.28)*r);line(c,0,(sy+.1)*r,r*.58,(sy-.12)*r);}break;
   case 'shell':
    c.beginPath();c.arc(0,r*.15,r*.72,Math.PI,Math.PI*2);c.stroke();for(let i=-2;i<=2;i++)line(c,0,r*.14,i*r*.27,-r*.48);break;
   case 'geode':
    c.beginPath();for(let i=0;i<7;i++){const a=-Math.PI/2+i*Math.PI*2/7,rr=i%2?r*.62:r;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.closePath();c.stroke();diamond(c,0,0,r*.28);break;
   case 'lure':
    ellipse(c,0,0,r*.68,r*.42);ellipse(c,0,0,r*.18,r*.18);line(c,0,-r*.42,r*.48,-r*.92);ellipse(c,r*.55,-r*.94,r*.12,r*.12);break;
   case 'echo':
    for(let i=1;i<=3;i++){c.beginPath();c.arc(-r*.75,0,r*i*.29,-.72,.72);c.stroke();c.beginPath();c.arc(r*.75,0,r*i*.29,Math.PI-.72,Math.PI+.72);c.stroke();}break;
   case 'dune':
    c.moveTo(-r,r*.38);c.quadraticCurveTo(-r*.48,-r*.5,0,r*.2);c.quadraticCurveTo(r*.48,-r*.5,r,r*.38);c.stroke();line(c,-r*.45,r*.48,r*.45,r*.48);break;
   case 'rune':
    diamond(c,0,0,r);diamond(c,0,0,r*.5);line(c,0,-r,0,r);line(c,-r,0,r,0);break;
   case 'blade':
    line(c,-r*.8,r*.72,r*.65,-r*.7);line(c,-r*.65,-r*.7,r*.8,r*.72);diamond(c,0,0,r*.2);break;
   case 'venom':
    c.moveTo(0,-r);c.bezierCurveTo(r*.68,-r*.24,r*.64,r*.55,0,r*.85);c.bezierCurveTo(-r*.64,r*.55,-r*.68,-r*.24,0,-r);c.stroke();line(c,-r*.58,-r*.48,r*.58,-r*.48);break;
   case 'blast':
    for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?r:r*.58;line(c,Math.cos(a)*r*.22,Math.sin(a)*r*.22,Math.cos(a)*rr,Math.sin(a)*rr);}ellipse(c,0,0,r*.2,r*.2);break;
   case 'rime':
    for(let i=0;i<3;i++){const a=i*Math.PI/3;line(c,-Math.cos(a)*r,-Math.sin(a)*r,Math.cos(a)*r,Math.sin(a)*r);for(const s of[-1,1]){const px=Math.cos(a)*r*.62*s,py=Math.sin(a)*r*.62*s;line(c,px,py,px+Math.cos(a+.55*s)*r*.28*s,py+Math.sin(a+.55*s)*r*.28*s);}}break;
   case 'storm':
    c.moveTo(r*.15,-r);c.lineTo(-r*.48,r*.05);c.lineTo(-r*.05,r*.05);c.lineTo(-r*.3,r);c.lineTo(r*.62,-r*.18);c.lineTo(r*.14,-r*.18);c.closePath();c.stroke();break;
   case 'ruin':
    c.moveTo(-r,r*.72);c.lineTo(-r,-r*.52);c.lineTo(-r*.55,-r*.52);c.lineTo(-r*.55,-r*.18);c.lineTo(-r*.15,-r*.18);c.lineTo(-r*.15,-r*.62);c.lineTo(r*.28,-r*.62);c.lineTo(r*.28,-r*.25);c.lineTo(r*.72,-r*.25);c.lineTo(r*.72,r*.72);c.closePath();c.stroke();break;
   case 'tar':
    c.moveTo(-r,-r*.45);c.quadraticCurveTo(-r*.5,-r*.75,0,-r*.42);c.quadraticCurveTo(r*.6,-r*.78,r,-r*.35);c.lineTo(r*.62,r*.1);c.quadraticCurveTo(r*.42,r*.78,0,r*.42);c.quadraticCurveTo(-r*.52,r,-r*.48,r*.15);c.closePath();c.stroke();break;
  }
  c.restore();
 }

 function floorSeal(c,s,q,z){
  const p=z.phase,cfg=LOOKS[s.target],rm=reduced(),ql=quality(),t=rm?0:z.clock*(p===3?.36:.22);
  c.save();c.globalCompositeOperation='source-over';c.translate(Math.round(q.x),Math.round(q.y+8));c.scale(1,.64);
  c.strokeStyle=dark(s);c.lineWidth=3;c.globalAlpha=.26;ellipse(c,0,0,45+p*7,45+p*7);
  c.strokeStyle=color(s);c.lineWidth=1;c.globalAlpha=p===1?.17:p===2?.25:.34;
  const rings=ql===0?1:p===3?3:2;for(let i=0;i<rings;i++){const r=35+p*7+i*8; c.beginPath();c.arc(0,0,r,t+i*.7,t+Math.PI*(.72+i*.12));c.stroke();c.beginPath();c.arc(0,0,r,t+Math.PI+i*.7,t+Math.PI*(1.72+i*.12));c.stroke();}
  c.globalAlpha=p===3?.28:.18;c.strokeStyle=light(s);glyph(c,cfg.mark,0,0,19+p*3,-t*.5);
  if(z.transition){const k=clamp(z.transition.age/z.transition.duration,0,1),a=Math.sin(k*Math.PI);c.globalAlpha=.62*a;c.lineWidth=2;ellipse(c,0,0,40+k*68,40+k*68);}
  if(z.intro){const k=clamp(z.intro.age/z.intro.duration,0,1);c.globalAlpha=(1-k)*.55;c.lineWidth=2;ellipse(c,0,0,88-k*43,88-k*43);}
  if(z.defeat){const k=clamp(z.defeat.age/z.defeat.duration,0,1);c.globalAlpha=(1-k)*.48;c.lineWidth=2;glyph(c,cfg.mark,0,0,27+k*14,k*.25);}
  c.restore();stats.floorDraws++;if(rm)stats.reducedDraws++;
 }

 function appendages(c,s,q,z,rear){
  const cfg=LOOKS[s.target],p=z.phase,rm=reduced(),ql=quality(),t=rm?0:z.clock,base=Math.max(15,q.r||18),col=color(s),hi=light(s);
  // v22.1 authored transparent PNGs replace only the rear procedural layer.
  // Front seams, phase glyphs and all gameplay fallbacks stay in this module.
  if(rear&&window.__AZ_QUEEN_ART221?.readyForQueen(q,s.target)){stats.assetRearSkips++;return;}
  c.save();c.translate(Math.round(q.x),Math.round(q.y));c.rotate(q.face||0);c.lineWidth=1;c.strokeStyle=rear?col:hi;
  c.globalAlpha=rear?(p===1?.25:p===2?.42:.56):(p===1?.52:p===2?.66:.78);
  if(rear){
   if(cfg.form==='spear'||cfg.form==='rush'){
    const n=ql===0?2:p+2;for(let i=0;i<n;i++){const side=i%2?1:-1,off=(i>>1)*4;line(c,-base*.15,-side*(5+off),-base*(1.2+.22*p),-side*(10+off*1.5));}
   }else if(cfg.form==='control'){
    const spread=base*(p===1?.75:p===2?1.08:1.28);for(const side of[-1,1]){c.beginPath();c.moveTo(-4,side*4);c.quadraticCurveTo(-base*.55,side*spread,-base*1.18,side*(spread*.45));c.quadraticCurveTo(-base*.58,side*5,-4,side*4);c.stroke();}
   }else if(cfg.form==='attrition'){
    const n=ql===0?2:p+2;for(let i=0;i<n;i++){const a=Math.PI+(i-(n-1)/2)*.42;ellipse(c,Math.cos(a)*base*.9,Math.sin(a)*base*.72,4+p,3+p*.6,a);}
   }else if(cfg.form==='siege'){
    for(const side of[-1,1]){c.beginPath();c.moveTo(-base*.25,side*5);c.lineTo(-base*(.72+.12*p),side*base*(.55+.08*p));c.lineTo(-base*(1.16+.1*p),side*base*.3);c.lineTo(-base*.65,side*2);c.closePath();c.stroke();}
   }else{
    for(const side of[-1,1]){c.beginPath();c.moveTo(-base*.25,side*4);c.quadraticCurveTo(-base*.8,side*base,-base*1.3,side*base*.6);c.quadraticCurveTo(-base*1.05,side*base*.2,-base*.65,0);c.stroke();}
   }
  }else{
   // A forward crown and a body seam make the current phase visible even when
   // the arena aura is hidden by projectiles. They are deliberately unfilled.
   const crown=base*(.66+.1*p);for(let i=-p;i<=p;i++){const yy=i*3.4;line(c,base*.42,yy,base*.42+crown*(i===0?1:.68),yy+(i===0?0:i>0?2:-2));}
   c.strokeStyle=col;c.globalAlpha*=.82;
   line(c,-base*.5,-4,base*.2,-2);line(c,-base*.5,4,base*.2,2);
   if(p>=2){line(c,-base*.1,-7,base*.22,0);line(c,-base*.1,7,base*.22,0);}
   if(p===3&&ql>0){const orbit=rm?0:t*.8;c.strokeStyle=hi;c.globalAlpha=.72;for(let i=0;i<4;i++){const a=orbit+i*Math.PI/2;const x=Math.cos(a)*(base+10),y=Math.sin(a)*(base*.62+6);c.fillStyle=hi;c.fillRect(Math.round(x)-1,Math.round(y)-1,2,2);}}
   c.rotate(-(q.face||0));c.strokeStyle=hi;c.globalAlpha=p===3?.8:.62;glyph(c,cfg.mark,0,-base-10-p*2,5+p,rm?0:t*.18);
  }
  c.restore();if(rear)stats.rearDraws++;else stats.frontDraws++;
 }

 function fracture(c,s,q,z){
  if(!z.transition)return;const tr=z.transition,k=clamp(tr.age/tr.duration,0,1),rm=reduced(),ql=quality();
  const env=Math.sin(k*Math.PI),travel=rm?8:10+k*22,n=ql===0?4:ql===1?6:8;
  c.save();c.translate(Math.round(q.x),Math.round(q.y));c.strokeStyle=light(s);c.fillStyle=color(s);c.lineWidth=1;c.globalAlpha=.78*env;
  for(let i=0;i<n;i++){const a=i*Math.PI*2/n+(rm?0:k*.55),rr=travel+(i%2)*4,x=Math.cos(a)*rr,y=Math.sin(a)*rr*.72;
   c.save();c.translate(x,y);c.rotate(a+k);c.beginPath();c.moveTo(-3,-2);c.lineTo(4,0);c.lineTo(-2,3);c.closePath();c.stroke();if(ql>0){c.globalAlpha=.16*env;c.fill();}c.restore();stats.fragments++;
  }
  c.globalAlpha=.58*env;c.lineWidth=2;ellipse(c,0,0,24+k*45,(24+k*45)*.72);
  c.restore();
 }

 function emergence(c,s,q,z){
  if(!z.intro)return;const k=clamp(z.intro.age/z.intro.duration,0,1),rm=reduced(),env=1-k,base=28-k*9;
  c.save();c.translate(Math.round(q.x),Math.round(q.y));c.strokeStyle=light(s);c.fillStyle=color(s);c.lineWidth=1;c.globalAlpha=.65*env;
  const n=quality()===0?4:6;for(let i=0;i<n;i++){const a=i*Math.PI*2/n+(rm?0:k*.35),r=base+(i%2)*5;
   diamond(c,Math.cos(a)*r,Math.sin(a)*r*.72,3+(i%2));}
  c.globalAlpha=.38*env;c.lineWidth=2;ellipse(c,0,0,20+k*24,(20+k*24)*.72);c.restore();
 }
 function drawDefeat(c,s,z){
  const d=z.defeat;if(!d)return;const k=clamp(d.age/d.duration,0,1),fade=1-k,rm=reduced(),n=quality()===0?5:quality()===1?7:9;
  c.save();c.translate(Math.round(d.x),Math.round(d.y));c.strokeStyle=light(s);c.fillStyle=color(s);c.lineWidth=1;c.globalAlpha=.72*fade;
  glyph(c,LOOKS[s.target].mark,0,5,13+k*10,rm?0:k*.4);
  for(let i=0;i<n;i++){const a=i*Math.PI*2/n,travel=18+(rm?5:k*42),x=Math.cos(a)*travel,y=Math.sin(a)*travel*.72;
   line(c,x,y,x+Math.cos(a)*7,y+Math.sin(a)*5);}
  c.globalAlpha=.34*fade;c.lineWidth=2;ellipse(c,0,5,25+k*62,(25+k*62)*.72);c.restore();stats.defeatDraws++;
 }

 const back0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){const out=back0&&back0.apply(this,arguments);if(active(this))floorSeal(c,this,queen(this),ensure(this));
  else if(eligible(this)&&this.__azMeta220?.defeat)floorSeal(c,this,{x:this.__azMeta220.lastX,y:this.__azMeta220.lastY,r:18},this.__azMeta220);return out;};
 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){const s=G.sc,yes=active(s)&&s.bossRef===this;
  if(yes)appendages(c,s,this,ensure(s),true);const out=draw0.apply(this,arguments);
  if(yes){const z=ensure(s);appendages(c,s,this,z,false);fracture(c,s,this,z);emergence(c,s,this,z);}return out;
 };
 const front0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(c){const out=front0&&front0.apply(this,arguments);if(eligible(this)&&this.__azMeta220?.defeat)drawDefeat(c,this,this.__azMeta220);return out;};
 const die0=Enemy.prototype.die;
 Enemy.prototype.die=function(){const s=G.sc,tracked=active(s)&&s.bossRef===this,z=tracked?ensure(s):null,out=die0.apply(this,arguments);
  if(tracked&&this.dead&&!z.defeat){z.lastX=this.x;z.lastY=this.y;z.intro=null;z.transition=null;z.defeat={age:0,duration:reduced()?.72:1.75,x:this.x,y:this.y};stats.defeats++;}
  return out;
 };

 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const before=this.clock||0,out=update0.apply(this,arguments);
  if(!eligible(this)||UI.active)return out;let z=this.__azMeta220;if(active(this))z=ensure(this);if(!z)return out;
  const advance=clamp((this.clock||0)-before,0,.06),step=advance||clamp(dt*(this.timeScale||1),0,.05);z.clock+=step;z.resumeGrace=Math.max(0,z.resumeGrace-step);
  const q=queen(this);if(q){z.lastX=q.x;z.lastY=q.y;if(z.intro){z.intro.age+=step;if(z.intro.age>=z.intro.duration)z.intro=null;}const p=phase(this);
  if(p>z.phase){z.phase=p;z.transition={phase:p,age:0,duration:reduced()?.68:1.28};stats.transitions++;stats[p===2?'phase2':'phase3']++;
   stats.byTarget[this.target]=(stats.byTarget[this.target]||0)+1;
   const q=queen(this),cap=quality()===0?5:12;if(FX.parts.length<150)FX.burst(q.x,q.y,cap,[color(this),light(this),'#fff7dd'],55,.42,1);
  }else if(p<z.phase)z.phase=p;}
  if(z.transition){z.transition.age+=step;if(z.transition.age>=z.transition.duration)z.transition=null;}
  if(z.defeat){z.defeat.age+=step;if(z.defeat.age>=z.defeat.duration)z.defeat=null;}
  return out;
 };

 const hud0=RunScene.prototype.hud;
 RunScene.prototype.hud=function(c){const out=hud0.apply(this,arguments);if(!active(this)||UI.active)return out;
  const z=ensure(this),p=z.phase,name=stageName(this,p),x=866,y=626,w=250,h=20;
  c.save();c.globalCompositeOperation='source-over';c.fillStyle='rgba(7,13,22,.86)';c.fillRect(x,y,w,h);
  c.strokeStyle=color(this);c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,h-1);c.fillStyle=color(this);c.fillRect(x+1,y+1,31,h-2);
  c.fillStyle='#101823';c.font=`bold 13px ${FONT}`;c.textAlign='center';c.fillText(roman(p),x+16,y+15);
  c.fillStyle=light(this);c.font=`12px ${FONT}`;c.textAlign='left';c.fillText(`${LOOKS[this.target].title} · ${name}`,x+39,y+14,w-44);
  c.restore();stats.hudDraws++;return out;
 };

 // Persist only authoritative identity/phase. Animation age, fragments and
 // flashes are intentionally discarded so loading cannot replay or conceal an
 // attack warning. Existing upstream systems restore their own mechanics.
 const capture0=RunState.capture;
 RunState.capture=function(s){const snap=capture0.apply(this,arguments);if(active(s)&&snap?.globals){const z=ensure(s);snap.globals.azMeta220={version:1,target:s.target,phase:z.phase};stats.captures++;}return snap;};
 const restore0=RunState.restore;
 RunState.restore=function(s,snap){const out=restore0.apply(this,arguments);if(!out||!active(s))return out;
  const saved=snap?.globals?.azMeta220,p=phase(s);s.__azMeta220=state(s);s.__azMeta220.phase=p;s.__azMeta220.resumeGrace=.65;s.__azMeta220.intro=null;s.__azMeta220.transition=null;s.__azMeta220.defeat=null;
  if(!saved||saved.version!==1||saved.target!==s.target)stats.legacy++;stats.restores++;return out;
 };

 window.__AZ_QUEEN220={version:'22.0',looks:LOOKS,stats,active,ensure,phase,stageName,glyph,
  current:()=>{const s=G.sc;if(!active(s))return null;const z=ensure(s);return{target:s.target,phase:z.phase,title:LOOKS[s.target].title,stage:stageName(s,z.phase),transition:!!z.transition};}};
})();
