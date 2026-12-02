'use strict';
/* ANT//ZERO F10 recovery: 35 distinct royal hunt slots, real three-phase
   Queen fights, telegraphed specialist attacks, DNA, idempotent first bounty.
   v30.15: 35 source-programmed pixel species assets with original anatomy.
   The 35 native silhouettes are newly authored and not marketed as hand paintings. */
(()=>{
 if(window.__AZ_F10_300)return;
 const F=window.__AZ_ROSTER288, R=window.__AZ_RARE_DNA283, T=window.__AZ_TARGET200;
 if(!F||!R||!T)throw Error('F10 dependencies F09/D08/target registry missing');
 const pending=F.reference.filter(x=>x.status==='planned');
 if(pending.length!==35)throw Error('F10 planned set changed: '+pending.length);
 const roles=['assault','bulwark','toxin','dash','scout','sustain','spiral','tide','burrow','mirror','frenzy','brood'];
 const targets=T.keys;
 const bosses=pending.map((x,i)=>Object.freeze({id:x.id,name:x.name,source:x.source,role:roles[i%12],target:targets[i%targets.length],family:x.family||'army',color:['#e9ac79','#a4d8f6','#ca9ef7','#f2d382','#a8e2ba','#e18a9f'][i%6],index:i}));
 const byId=new Map(bosses.map(b=>[b.id,b]));
 const fresh=()=>({version:1,track:'none',records:{},receipts:[]});
 const bounded=(x,max)=>Number.isFinite(Number(x))?Math.max(0,Math.min(max,Math.floor(Number(x)))):0;
 function norm(v){const out=fresh();if(!v||typeof v!=='object')return out;out.track=byId.has(v.track)?v.track:'none';
  for(const b of bosses){const r=v.records?.[b.id];if(r&&typeof r==='object'){const kills=bounded(r.kills,99999);if(kills)out.records[b.id]={kills,first:!!r.first};}}
  out.receipts=Array.isArray(v.receipts)?[...new Set(v.receipts.filter(id=>byId.has(id)))].slice(0,35):[];return out;}
 const def0=Save.def;Save.def=function(){const d=def0.apply(this,arguments);d.royalF10=fresh();return d;};
 const load0=Save.load;Save.load=function(){const out=load0.apply(this,arguments);if(this.data)this.data.royalF10=norm(this.data.royalF10);return out;};
 const state=()=>{if(!Save.data)return fresh();if(!Save.data.royalF10)Save.data.royalF10=fresh();return Save.data.royalF10;};
 const stats={spawned:0,casts:0,hits:0,kills:0,first:0,restores:0,menus:0,artLoads:0};
 function setTrack(id){if(id!=='none'&&!byId.has(id))return false;const S=Save.data,prev={f10:JSON.stringify(state()),campaign:S.nextCampaign,target:S.nextTarget,f09:F.state().track};
  state().track=id;F.state().track='none';if(id!=='none'){S.nextCampaign='origin';S.nextTarget=byId.get(id).target;}
  if(Save.save())return true;S.royalF10=JSON.parse(prev.f10);S.nextCampaign=prev.campaign;S.nextTarget=prev.target;F.state().track=prev.f09;return false;}
 const selected=sc=>sc&&byId.get(sc.azRoyalF10||'')||null;
 function eligible(sc,b){return !!(b&&sc&&!sc.training&&!sc.done&&sc.campaign==='origin'&&sc.target===b.target&&sc.node?.type==='boss');}
 const enter0=RunScene.prototype.enter;RunScene.prototype.enter=function(){const o=this.o||{},res=o.resume;
  this.azRoyalF10=byId.has(res?.royalF10)?res.royalF10:!res&&byId.has(state().track)?state().track:null;
  const out=enter0.apply(this,arguments);if(this.azRoyalF10&&!eligible({...this,node:{type:'boss'}},byId.get(this.azRoyalF10)))this.azRoyalF10=null;return out;};
 const spawn0=RunScene.prototype.spawnEnemy;RunScene.prototype.spawnEnemy=function(type,x,y){const e=spawn0.apply(this,arguments),b=selected(this);
  if(e&&b&&eligible(this,b)&&(e.type==='queen'||e.D?.caste==='queen'||e.type.endsWith('_queen'))&&!e.azRoyalSlotId){e.azRoyalSlotId=b.id;e.azF10Name=b.name;e.azF10Role=b.role;
   e.maxhp=Math.round(e.maxhp*(1.20+(b.index%5)*.06));e.hp=e.maxhp;e.dmg*=1.08+(b.index%4)*.025;
   e.D={...e.D,name:b.name};e.__f10={cd:4.1,casts:0,phase:1};stats.spawned++;
   try{HUD.say('독립 왕실 · '+b.name,b.color,b.source+' · 3단계 왕실 전투')}catch(_){ }
  }return e;};
 const isLive=(sc,b,e)=>!!(G.sc===sc&&eligible(sc,b)&&e&&!e.dead&&e.hp>0&&sc.bossRef===e&&e.azRoyalSlotId===b.id&&sc.world&&sc.player?.hp>0&&!sc.cleared);
 const toRad=(a)=>a*Math.PI/180;
 function attack(sc,b,e){const w=sc.world,p=sc.player,z=e.__f10;if(!z||!isLive(sc,b,e)||e.invul>0||e.spawnT>0)return;
  if(w.tele.length>12||w.projs.length>100||w.enemies.length>35){z.cd=.8;return;}
  if(window.__AZ_ROYAL_FLOW316&&!window.__AZ_ROYAL_FLOW316.reserve(sc,e,'native',1.14)){z.cd=.48;return;}
  const phase=e.phase||1,serial=++z.casts,w0=w,node=sc.node,px=p.x,py=p.y,a=Math.atan2(py-e.y,px-e.x),sx=e.x,sy=e.y;
  const valid=()=>isLive(sc,b,e)&&sc.world===w0&&sc.node===node&&e.__f10?.casts===serial&&e.phase===phase&&e.breakT<=0;
  const hit=(x,y,rad)=>{if(!valid()||p.dashT>0)return;const dx=(p.x-x),dy=(p.y-y)*1.39;if(Math.hypot(dx,dy)>rad+(p.r||0))return;
   if(p.hurt(Math.max(2,Math.round(e.dmg*(.38+.07*phase))),x,y)){stats.hits++;if(['toxin','tide'].includes(b.role))p.venomT=Math.max(p.venomT||0,1.4);}};
  const circle=(x,y,r,delay,fn)=>w.tele.push({kind:'circle',owner:e,x,y,r,t:0,dur:delay,col:b.color,fn:()=>{if(!valid())return;hit(x,y,r);fn?.();FX.ring(x,y,r+3,b.color,.28,2);}});
  const beam=(x,y,angle,length,width,delay,fn)=>w.tele.push({kind:'line',owner:e,x,y,a:angle,len:length,w:width,t:0,dur:delay,col:b.color,fn:()=>{if(!valid())return;const dx=p.x-x,dy=p.y-y,along=dx*Math.cos(angle)+dy*Math.sin(angle),perp=-dx*Math.sin(angle)+dy*Math.cos(angle);if(along>=-(p.r||0)&&along<=length+(p.r||0)&&Math.abs(perp)<=width/2+(p.r||0))p.hurt(Math.round(e.dmg*(.48+.07*phase)),x,y);fn?.();}});
  const delay=Math.max(.65,1.12-.09*(phase-1)),r=22+phase*7+(b.index%4)*4;
  switch(b.role){
   case 'assault':beam(sx,sy,a,220+phase*25,16+phase*5,delay);break;
   case 'bulwark':circle(sx,sy,35+phase*16,delay,()=>{e.hp=Math.min(e.maxhp,e.hp+Math.round(e.maxhp*.006));});break;
   case 'toxin':circle(px,py,r,delay);if(phase>=2)circle(Math.max(35,Math.min(600,px+34)),py,r*.7,delay+.22);break;
   case 'dash':beam(sx,sy,a,230,12+phase*3,delay,()=>{const x=sx+Math.cos(a)*38,y=sy+Math.sin(a)*38;if(w.inside(x,y,e.r+4)&&w.los(sx,sy,x,y)){e.x=x;e.y=y;}});break;
   case 'scout':circle(Math.min(595,Math.max(45,px+(p.vx||0)*.09)),Math.min(310,Math.max(45,py+(p.vy||0)*.09)),r,delay);break;
   case 'sustain':circle(sx,sy,35,delay,()=>{e.hp=Math.min(e.maxhp,e.hp+Math.round(e.maxhp*.012));});break;
   case 'spiral':for(let i=0;i<Math.min(4,phase+1);i++)beam(sx,sy,a+toRad(i*38-35),165,13,delay+i*.14);break;
   case 'tide':for(let i=0;i<phase+1;i++)circle(Math.min(592,Math.max(48,px+i*25-25)),py,22+i*3,delay+i*.2);break;
   case 'burrow':circle(sx,sy,r*1.4,delay,()=>{e.stun=Math.min(e.stun||0,.1)});break;
   case 'mirror':beam(sx,sy,a,215,18,delay);if(phase>=2)beam(sx,sy,a+.35,210,14,delay+.2);break;
   case 'frenzy':for(let i=0;i<phase+1;i++)circle(px+(i%2?26:-26),py+(i%3-1)*18,23,delay+i*.13);break;
   case 'brood':circle(sx,sy,r,delay,()=>{if(w.enemies.length<22){const fam=ENEMY[b.family+'_soldier']?b.family+'_soldier':'soldier';sc.spawnEnemy(fam,sx+25,sy+12);}});break;
  }
  z.phase=phase;z.cd=Math.max(3.7,7.6-phase*.8+(b.index%4)*.33);stats.casts++;
  try{Sfx.play('warn')}catch(_){ }
 }
 const up0=RunScene.prototype.update;RunScene.prototype.update=function(dt){const before=this.clock||0,out=up0.apply(this,arguments),b=selected(this),e=this.bossRef;
  if(b&&isLive(this,b,e)&&!UI.active){const delta=Math.max(0,Math.min(.1,(this.clock||0)-before));if(delta){e.__f10.cd-=delta;if(e.__f10.cd<=0)attack(this,b,e);}}
  return out;};
 const kill0=RunScene.prototype.onKill;RunScene.prototype.onKill=function(e){const b=selected(this),valid=!!(b&&eligible(this,b)&&e===this.bossRef&&e.dead&&e.azRoyalSlotId===b.id);
  const out=kill0.apply(this,arguments);if(!valid)return out;
  const S=Save.data,old=JSON.stringify(state()),oldD08=JSON.stringify(R.state()),resin=S.resin,shards=S.shards,r=state().records[b.id]||(state().records[b.id]={kills:0,first:false});
  R.awardSlot(this,{...e,type:'queen'});
  r.kills=Math.min(99999,r.kills+1);const first=!state().receipts.includes(b.id);if(first){state().receipts.push(b.id);r.first=true;S.resin=Math.max(0,(S.resin||0)+135);S.shards=Math.max(0,(S.shards||0)+5);}
  if(!Save.save()){S.royalF10=JSON.parse(old);S.queenRare283=JSON.parse(oldD08);S.resin=resin;S.shards=shards;}else{stats.kills++;if(first){stats.first++;try{HUD.say('왕실 최초 격파 · '+b.name,b.color,'수액 +135 · 갑각 +5 · 고유 DNA 표본')}catch(_){ }}}
  return out;};
 const snap0=RunScene.prototype.snapshot;RunScene.prototype.snapshot=function(stage){const out=snap0.apply(this,arguments);if(out&&this.azRoyalF10&&Save.data?.run){Save.data.run.royalF10=this.azRoyalF10;Save.save();}return out;};
 const cap0=RunState.capture;RunState.capture=function(sc){const out=cap0.apply(this,arguments);if(out&&sc.azRoyalF10){out.globals=out.globals||{};out.globals.f10={id:sc.azRoyalF10,cd:sc.bossRef?.__f10?.cd||4.1,casts:sc.bossRef?.__f10?.casts||0};}return out;};
 const restore0=RunState.restore;RunState.restore=function(sc,snap){const out=restore0.apply(this,arguments),s=snap?.globals?.f10;
  if(out&&s&&byId.has(s.id)){sc.azRoyalF10=s.id;const e=sc.bossRef;if(e&&(e.azRoyalSlotId===s.id||e.D?.caste==='queen')){e.azRoyalSlotId=s.id;e.azF10Name=byId.get(s.id)?.name;e.azF10Role=byId.get(s.id)?.role;e.__f10={cd:Math.max(1.4,Number(s.cd)||4.1),casts:bounded(s.casts,999999),phase:e.phase||1};stats.restores++;}}
  return out;};
 const images=new Map();function imgFor(b,phase){const key=b.id+'-'+phase;if(images.has(key))return images.get(key);const img=new Image();img.src=`assets/royal_f10_species_v315/${b.id}/phase${phase}.png`;images.set(key,img);stats.artLoads++;return img;}
 const front0=RunScene.prototype.drawFront;RunScene.prototype.drawFront=function(g){const out=front0?.apply(this,arguments),b=selected(this),e=this.bossRef;if(!g||!b||!isLive(this,b,e))return out;
  const im=imgFor(b,e.phase||1);if(!(window.__AZ_F10_ANIM303?.readyFor(this,e))&&im.complete&&im.naturalWidth){g.save();g.globalAlpha=.87;g.imageSmoothingEnabled=false;g.drawImage(im,Math.round(e.x-24),Math.round(e.y-29),48,48);g.restore();}
  g.save();g.globalAlpha=.95;g.fillStyle='#09131c';g.fillRect(310,68,317,29);g.strokeStyle=b.color;g.strokeRect(310.5,68.5,316,28);
  g.textAlign='left';g.font='12px sans-serif';g.fillStyle=b.color;g.fillText(`${b.id} · ${b.name.slice(0,16)} · ${e.phase||1}/3단계`,319,86);g.restore();return out;};
 function openBoard(){stats.menus++;const S=state();UI.open({type:'list',title:'왕실 대원정 · F10',line:`신규 보스 ${S.receipts.length}/35 최초 격파 · 전투 총람 73종`,npc:'npc_merchant',rows:()=>[
  {n:'독립 왕실 보스 35종',d:'미실장 35종의 실제 3페이즈 보스 원정',right:'추적',rc:'#efc890'},
  {n:'기존 왕실·군체 게시판',d:'기존 38종 왕실·44군체 작전 유지',right:'기존',rc:'#b4dfd1'},
  {n:'기존 73종 왕실 총람',d:'기존 왕실 38·미실장 후보 35 설명',right:'도감',rc:'#d9c5eb'},
  {n:'왕실 추적 해제',d:byId.get(S.track)?.name||'추적 없음',right:'해제',rc:'#d8a4a4'}],count:()=>4,
  onPick:i=>i===0?openHunts():i===1?F.openBoard():i===2?F.openCatalog():(setTrack('none')?openBoard():Sfx.play('deny')),esc:()=>UI.close()});}
 function openHunts(){const items=bosses;UI.open({type:'list',title:'독립 왕실 35 · 원정 표적',line:'선택한 여왕이 지정된 군체 7층에서 등장',npc:'npc_archive',rows:()=>[...items.map(b=>{const r=state().records[b.id],track=state().track===b.id;return{n:(track?'◆ ':'')+b.id+' · '+b.name,d:`${b.source} · ${b.role} · 격파 ${r?.kills||0}회`,right:track?'추적 중':r?.first?'격파':'도전',rc:track?'#f4d7a5':b.color};}),{n:'왕실 게시판으로',d:'기존 왕실 38종과 저장 유지',right:'돌아가기'}],count:()=>36,onPick:i=>{if(i>=35)return openBoard();if(setTrack(items[i].id))openHunts();else Sfx.play('deny');},esc:openBoard});}
 const hub0=HubScene.prototype.interact;HubScene.prototype.interact=function(id){
  const out=hub0.apply(this,arguments);
  // Keep all six original F09 board indices, including E05 in slot 5.
  // Slot 3 opens a two-way 73-design/35-boss royal registry.
  if(id==='board'&&UI.modal?.type==='list'){
   const m=UI.modal,pick=m.onPick,rows=m.rows;
   if(!m.__azF10Added){m.__azF10Added=true;
    m.rows=()=>rows().map((r,i)=>i===3?{...r,n:'왕실 총람 73 · 독립 왕실 35',d:'기존 도감 + 신규 왕실 실전 임무',right:'열기'}:r);
    m.onPick=i=>i===3?openBoard():pick(i);
   }
  }
  return out;
 };
 window.__AZ_F10_300={version:'30.1-royal-recovery',bosses,byId,stats,state,norm,setTrack,selected,eligible,attack,openBoard,openHunts,inspect:()=>({actual:bosses.length,old:F.live.length,designs:F.reference.length,first:state().receipts.length})};
})();
