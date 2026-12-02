'use strict';
/* ANT//ZERO v15.0 — ROYAL ARSENAL
 * Five fronts now share a readable combat language from gate guardian, through
 * all fifteen midboss combinations, to the final queen. Every family owns
 * three attacks, every royal enemy has a final stage, and warnings remain the
 * authoritative counterplay. The module deliberately reuses native particles,
 * projectiles and ant sprites so the visual grammar stays coherent. */
(function(){
 const VERSION='15.0-royal-arsenal';
 const FAMILIES=['leaf','jaw','weave','fire','army'];
 const CAMPAIGN_FAMILY={origin:'army',fungal:'leaf',war:'jaw',flood:'weave',ancient:'fire'};
 const FAMILY_CAMPAIGN={army:'origin',leaf:'fungal',jaw:'war',weave:'flood',fire:'ancient'};
 const FRONT={
  origin:{name:'제0군체 왕실',color:'#ef91c4',pale:'#ffe0f1',family:'army',guardian:'무명 모후의 사냥개',source:'army_queen',hp:900},
  fungal:{name:'균원 왕실',color:'#b9ea79',pale:'#f3ffd2',family:'leaf',guardian:'균사 여왕의 파수장',source:'leaf_queen',hp:850},
  war:{name:'붉은 왕령',color:'#ff795d',pale:'#ffe4c0',family:'jaw',guardian:'붉은 왕령의 칼날',source:'jaw_queen',hp:885},
  flood:{name:'수맥 왕실',color:'#7be2e8',pale:'#e7ffff',family:'weave',guardian:'침수굴의 비단 파수장',source:'weave_queen',hp:940},
  ancient:{name:'고대 왕실',color:'#f4d48a',pale:'#fff9cf',family:'fire',guardian:'고대 왕실의 독침 수호장',source:'fire_queen',hp:1000}
 };
 const LABELS={
  origin:['포식 갈퀴','산란 봉인','무명 왕관'],
  fungal:['포자 정원','균사 장벽','산성 개화'],
  war:['삼지 독침','왕령 돌파','칼날 친위대'],
  flood:['쌍방 수맥','비단 격자','침수 소용돌이'],
  ancient:['무결 고리','태양 독침','황금 친위령']
 };
 const stats={guardianCasts:0,midbossCasts:0,queenCasts:0,phaseChanges:0,canceledWarnings:0,projectileRefusals:0};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0));
 const liveScene=()=>G.sc instanceof RunScene?G.sc:null;
 const validCombat=(e,w)=>e&&!e.dead&&e.spawnT<=0&&w&&Array.isArray(w.tele);
 function bullet(w,x,y,a,speed,dmg,col,opt={}){
  if(!w||w.projs.length>=190){stats.projectileRefusals++;return false}
  w.projs.push(new Projectile(x,y,a,speed,{team:'e',dmg,col,r:opt.r||2.7,life:opt.life||2.8,big:opt.big!==false,
   venom:opt.venom||0,tangle:opt.tangle||0}));return true;
 }
 function fan(e,p,w,count,spread,speed,mul,col,opt={}){
  const aim=Math.atan2(p.y-e.y,p.x-e.x),n=Math.max(1,count|0);
  for(let i=0;i<n;i++)bullet(w,e.x,e.y,aim+(n===1?0:(i/(n-1)-.5)*spread),speed,e.dmg*mul,col,opt);
  FX.dir(e.x,e.y,aim,Math.min(13,n+3),[col,'#fff'],80,.32,.25);Sfx.play('spit');
 }
 function ring(e,w,count,speed,mul,col,opt={},gapAim=null,gap=.28){
  for(let i=0;i<count;i++){const a=i*TAU/count+(e.royalCycle||0)*.11;if(gapAim!==null&&Math.abs(angDiff(a,gapAim))<gap)continue;
   bullet(w,e.x,e.y,a,speed,e.dmg*mul,col,opt)}
  FX.ring(e.x,e.y,50,col,.38,2);Sfx.play('slam');
 }
 function summon(e,w,type,count){
  const sc=liveScene();if(!sc||sc.world!==w||w.enemies.length>Math.min(34,(sc.cap||52)-count))return 0;
  return colonySpawn(e,w,type,count)||0;
 }
 function warning(w,e,kind,x,y,props,fn,tag){
  const phase=tag==='midboss'?e.mbRoyalPhase:tag==='guardian'?e.royalStage:null;
  const t={kind,owner:e,x,y,t:0,dur:props.dur||.92,col:props.col||'#fff',royal150:tag||true,
   fn:()=>{if(validCombat(e,w)&&liveScene()?.world===w&&liveScene()?.bossRef===e&&
    (phase===null||(tag==='midboss'?e.mbRoyalPhase:e.royalStage)===phase))fn&&fn()}};
  Object.assign(t,props);w.tele.push(t);Sfx.play('warn');return t;
 }
 function stageOf(e){const r=e.hp/Math.max(1,e.maxhp);return r<=.33?3:r<=.66?2:1}
 function announceStage(e,stage,color){
  stats.phaseChanges++;FX.ring(e.x,e.y,42+stage*5,color,.48,2);Sfx.play('roar');
  HUD.say(`${e.D.name} · ${stage}단계`,color,stage===3?'왕실 비장의 패턴이 해방됩니다':'공격 조합이 변화합니다');
 }

 /* ── Five gate guardians: replace the former single secondary attack. ── */
 if(!FRONT_GUARDIANS.origin){
  const d=FRONT.origin,base=SPEC[d.source],old=ENEMY[d.source];
  FRONT_GUARDIANS.origin={id:'guardian_origin',name:d.guardian,family:d.family,color:d.color,hp:d.hp,source:d.source,desc:'산란 봉인·포식 갈퀴·무명 왕관'};
  SPEC.guardian_origin={...base,L:Math.round(base.L*1.1),pal:{...base.pal,acc:d.color,glint:'#fff0f7'},
   f:[...new Set([...(base.f||[]),'armor','crest','crown'])]};
  ENEMY.guardian_origin={...old,name:d.guardian,hp:d.hp,spd:27,r:17,dmg:Math.round(old.dmg*1.18),xp:145,
   spr:'guardian_origin',rankGuardian:true,eliteGate:true,rar:FRONT_GUARDIANS.origin.desc,res:[12,18],family:d.family};
 }
 function guardianAttack(e,p,w,campaign,index){
  const v=FRONT[campaign],col=v.color,stage=e.royalStage||1,aim=Math.atan2(p.y-e.y,p.x-e.x),locked={x:p.x,y:p.y},self={x:e.x,y:e.y};
  e.royalPattern=index;e.royalCasts=(e.royalCasts||0)+1;stats.guardianCasts++;
  HUD.say(`${v.guardian} · ${LABELS[campaign][index]}`,col,'밝은 예고선 밖으로 이동하거나 대시로 회피하세요');
  e.state='royal150_guard_warn';e.st=.94;
  if(index===0){
   const lines=stage===3?3:2;
   for(let j=0;j<lines;j++){const off=(j-(lines-1)/2)*(campaign==='flood'?.28:.38),a=aim+off;
    warning(w,e,'line',self.x,self.y,{a,len:190,w:campaign==='war'?19:16,dur:.92,col},()=>{
     const n=stage===3?7:5;for(let i=0;i<n;i++)bullet(w,self.x,self.y,a+(i-(n-1)/2)*.055,148+stage*9,e.dmg*.38,col,
      {venom:campaign==='war'||campaign==='ancient'?1.1:0,tangle:campaign==='flood'?.8:0});
    },'guardian');}
  }else if(index===1){
   const count=stage===3?3:2;
   for(let j=0;j<count;j++){const a=j*TAU/count+(campaign==='fungal'?.7:0),x=cap(locked.x+Math.cos(a)*34,68,W-68),y=cap(locked.y+Math.sin(a)*23,72,H-45),r=campaign==='ancient'?43:36;
    warning(w,e,'circle',x,y,{r,dur:1.0,col},()=>{
     FX.ring(x,y,r,col,.35,2);const pp=liveScene()?.player;
     if(pp&&Math.hypot(pp.x-x,(pp.y-y)*1.28)<r+pp.r&&pp.dashT<=0){pp.hurt(e.dmg*.65,x,y);if(campaign==='fungal'||campaign==='flood')pp.tangleT=Math.max(pp.tangleT||0,1.25)}
     for(let k=0;k<4;k++)bullet(w,x,y,k*TAU/4+aim,92+stage*6,e.dmg*.22,col,{venom:campaign==='ancient'?.8:0,tangle:campaign==='flood'?.6:0,big:false});
    },'guardian');}
  }else{
   warning(w,e,'circle',self.x,self.y,{r:58,dur:1.06,col},()=>{
    ring(e,w,10+stage*2,105+stage*9,.34,col,{venom:campaign==='fungal'||campaign==='ancient'?1.2:0,tangle:campaign==='flood'?1:0},aim,.25);
    if(campaign==='origin'||campaign==='fungal'||campaign==='war')summon(e,w,`${v.family}_${stage===3?'soldier':'worker'}`,stage===3?2:1);
   },'guardian');
  }
 }
 for(const [campaign,d] of Object.entries(FRONT_GUARDIANS)){
  if(!FRONT[campaign])continue;
  Enemy.prototype[`ai_${d.id}`]=function(dt,p,w){
   if(this.state==='royal150_guard_warn'){
    this.st-=dt;this.lunge=.45;if(this.st<=0){this.state='chase';this.st=0;this.royalCD=this.royalStage===3?3.9:5.4}return;
   }
   const stage=stageOf(this);if(this.royalStage!==stage){this.royalStage=stage;announceStage(this,stage,d.color);this.royalCD=Math.min(this.royalCD??2.2,1.5)}
   // Preserve the biological family AI, but not the superseded one-pattern guardian wrapper.
   const base=this[`ai_${d.source}`];if(typeof base==='function')base.call(this,dt,p,w);
   if(this.dead||this.spawnT>0||this.stun>0)return;
   this.royalCD=(this.royalCD??2.8)-dt;
   if(this.royalCD<=0&&this.state==='chase'&&w.tele.filter(t=>t.royal150==='guardian').length<7){
    this.royalCycle=(this.royalCycle||0)+1;guardianAttack(this,p,w,campaign,(this.royalCycle+stage-2)%3);
   }
  };
 }

 /* ── Fifteen midbosses: archetype kit + three attacks from its family. ── */
 function midbossAttack(e,p,w,index){
  const family=e.D.family,campaign=FAMILY_CAMPAIGN[family],v=FRONT[campaign],col=v.color,final=e.mbRoyalPhase===3,
   aim=Math.atan2(p.y-e.y,p.x-e.x),locked={x:p.x,y:p.y},self={x:e.x,y:e.y};
  e.mbRoyalPattern=index;e.mbRoyalCasts=(e.mbRoyalCasts||0)+1;stats.midbossCasts++;
  HUD.say(`${e.D.name} · ${LABELS[campaign][index]}`,col,final?'최종 왕실 패턴 · 예고를 연속으로 확인하세요':'군체 계통 패턴이 전개됩니다');
  e.state='royal150_mid_warn';e.st=final?.72:.92;
  if(family==='leaf'){
   if(index===0){for(let j=-1;j<=1;j++){const x=cap(locked.x+j*38,65,W-65),y=cap(locked.y+(j%2)*18,70,H-45);
    warning(w,e,'circle',x,y,{r:30,dur:e.st,col},()=>{const pp=liveScene()?.player;FX.ring(x,y,31,col,.35,2);if(pp&&dist(pp,{x,y})<35&&pp.dashT<=0){pp.tangleT=Math.max(pp.tangleT||0,1.5);pp.hurt(e.dmg*.48,x,y)}for(let k=0;k<4;k++)bullet(w,x,y,k*TAU/4,88,e.dmg*.2,col,{tangle:.55,big:false})},'midboss')}}
   else if(index===1)warning(w,e,'line',self.x,self.y,{a:aim,len:185,w:22,dur:e.st,col},()=>fan(e,p,w,final?9:6,1.24,134,.42,col,{venom:1}), 'midboss');
   else warning(w,e,'circle',self.x,self.y,{r:54,dur:e.st,col},()=>{ring(e,w,final?16:12,105,.36,col,{venom:1.2},aim,.3);summon(e,w,'leaf_soldier',final?2:1)},'midboss');
  }else if(family==='jaw'){
   if(index===0){for(const off of [-.27,.27])warning(w,e,'line',self.x,self.y,{a:aim+off,len:205,w:18,dur:e.st,col},()=>fan(e,{x:e.x+Math.cos(aim+off)*100,y:e.y+Math.sin(aim+off)*100},w,final?7:5,.33,170,.43,col,{venom:.8}),'midboss')}
   else if(index===1)warning(w,e,'line',self.x,self.y,{a:aim,len:225,w:31,dur:e.st,col},()=>{fan(e,p,w,final?5:3,.18,205,.58,col,{r:3.2});FX.shake=Math.max(FX.shake,3)},'midboss');
   else warning(w,e,'circle',self.x,self.y,{r:57,dur:e.st,col},()=>{ring(e,w,final?18:14,126,.32,col,{venom:1.1},aim,.24);summon(e,w,'jaw_soldier',final?3:2)},'midboss');
  }else if(family==='weave'){
   if(index===0)warning(w,e,'line',self.x,self.y,{a:aim,len:190,w:28,dur:e.st,col},()=>fan(e,p,w,final?8:5,.92,145,.37,col,{tangle:1.25}),'midboss');
   else if(index===1){for(const a of [0,Math.PI/2])warning(w,e,'line',locked.x,locked.y,{a,len:170,w:20,dur:e.st,col},()=>{for(let j=-3;j<=3;j++)bullet(w,locked.x+Math.cos(a+Math.PI/2)*j*13,locked.y+Math.sin(a+Math.PI/2)*j*13,a,118,e.dmg*.31,col,{tangle:1})},'midboss')}
   else warning(w,e,'circle',locked.x,locked.y,{r:46,dur:e.st,col},()=>{const pp=liveScene()?.player;FX.ring(locked.x,locked.y,47,col,.38,2);if(pp&&dist(pp,locked)<50&&pp.dashT<=0)pp.tangleT=Math.max(pp.tangleT||0,2.4);ring(e,w,final?14:10,96,.3,col,{tangle:.8})},'midboss');
  }else if(family==='fire'){
   if(index===0)warning(w,e,'circle',self.x,self.y,{r:61,dur:e.st,col},()=>ring(e,w,final?20:14,118,.35,col,{venom:1.7},aim,.28),'midboss');
   else if(index===1){for(let j=-1;j<=1;j++){const x=cap(locked.x+j*39,60,W-60),y=cap(locked.y+(j===0?0:16),68,H-42);warning(w,e,'circle',x,y,{r:29,dur:e.st,col},()=>{const pp=liveScene()?.player;FX.ring(x,y,30,col,.34,2);if(pp&&dist(pp,{x,y})<34&&pp.dashT<=0)pp.hurt(e.dmg*.52,x,y);for(let k=0;k<4;k++)bullet(w,x,y,k*TAU/4+.35,98,e.dmg*.23,col,{venom:.9,big:false})},'midboss')}}
   else warning(w,e,'line',self.x,self.y,{a:aim,len:205,w:21,dur:e.st,col},()=>fan(e,p,w,final?11:7,1.45,151,.39,col,{venom:1.4}),'midboss');
  }else{
   if(index===0)warning(w,e,'circle',self.x,self.y,{r:58,dur:e.st,col},()=>{ring(e,w,final?16:12,112,.34,col,{},aim,.3);summon(e,w,'army_soldier',final?3:2)},'midboss');
   else if(index===1){for(const off of [-.34,.34])warning(w,e,'line',self.x,self.y,{a:aim+off,len:190,w:19,dur:e.st,col},()=>fan(e,{x:e.x+Math.cos(aim+off)*90,y:e.y+Math.sin(aim+off)*90},w,final?7:5,.4,160,.42,col,{}),'midboss')}
   else warning(w,e,'line',self.x,self.y,{a:aim,len:220,w:30,dur:e.st,col},()=>{fan(e,p,w,final?7:5,.28,188,.48,col,{});summon(e,w,'army_worker',final?2:1)},'midboss');
  }
 }
 const midIds=window.__AZ_MIDBOSS?.ids||[];
 for(const id of midIds){const base=Enemy.prototype['ai_'+id];if(typeof base!=='function')continue;
  Enemy.prototype['ai_'+id]=function(dt,p,w){
   // Selected royal hunts use the shared F10 pacing director; their native
   // archetype still runs, but this extra legacy pattern cannot double-cast.
   if(window.__AZ_ROYAL_TACTICS302?.activeBoss?.(G.sc,this))return base.call(this,dt,p,w);
   const phaseNow=this.hp<=this.maxhp*.25?3:(this.hp<=this.maxhp*.58?2:1);
   if(this.state==='royal150_mid_warn'&&phaseNow!==(this.mbRoyalPhase||1)){
    w.tele=w.tele.filter(t=>t.owner!==this||t.royal150!=='midboss');this.state='chase';this.st=0;
   }
   if(this.state==='royal150_mid_warn'){
    this.st-=dt;this.lunge=.48;if(this.st<=0){this.state='chase';this.st=0;this.mbRoyalCd=this.mbRoyalPhase===3?3.8:6.2}return;
   }
   if(!this.mbRoyalPhase)this.mbRoyalPhase=1;
   const wanted=this.hp<=this.maxhp*.25?3:(this.hp<=this.maxhp*.58?2:1);
   if(wanted!==this.mbRoyalPhase){w.tele=w.tele.filter(t=>t.owner!==this||t.royal150!=='midboss');this.mbRoyalPhase=wanted;announceStage(this,wanted,ANT_COLONIES[this.D.family].color);this.mbRoyalCd=Math.min(this.mbRoyalCd??2,1.35)}
   base.call(this,dt,p,w);
   if(this.dead||this.spawnT>0||this.stun>0)return;
   this.mbRoyalCd=(this.mbRoyalCd??3.4)-dt;
   if(this.mbRoyalCd<=0&&this.state==='chase'&&w.tele.filter(t=>t.royal150==='midboss').length<8){
    this.mbRoyalCycle=(this.mbRoyalCycle||0)+1;midbossAttack(this,p,w,(this.mbRoyalCycle+this.mbRoyalPhase-2)%3);
   }
  };
 }

 /* ── Final queens: three campaign-specific arena attacks per front. ── */
 function queenState(){return{enabled:true,cd:6.8,cycle:0,casts:0,phase:1,pending:0,lastPattern:-1,label:'왕실 전열 정비',zones:[]}}
 function queenWarn(s,q,kind,x,y,props,fn){
  const z=s.queenRoyal150;z.pending++;
  const t={kind,owner:null,x,y,t:0,dur:props.dur||1.06,col:props.col,royal150:'queen',fn:()=>{
   try{if(G.sc===s&&!s.done&&!s.cleared&&!q.dead&&q.breakT<=0&&q.phase===z.phase)fn&&fn()}finally{z.pending=Math.max(0,z.pending-1)}}};
  Object.assign(t,props);s.world.tele.push(t);Sfx.play('warn');return t;
 }
 function addZone(s,x,y,r,life,col,kind='damage'){
  const z=s.queenRoyal150;if(!z||z.zones.length>=8)return;
  z.zones.push({x:cap(x,45,W-45),y:cap(y,55,H-35),r:cap(r,18,52),life:cap(life,.3,4),cd:0,col,kind});
 }
 function cancelQueen(s){
  if(!s?.world||!s.queenRoyal150)return;const before=s.world.tele.length;
  s.world.tele=s.world.tele.filter(t=>t.royal150!=='queen');stats.canceledWarnings+=before-s.world.tele.length;s.queenRoyal150.pending=0;
 }
 function castQueen(s,index,forced=false){
  const q=s?.bossRef,z=s?.queenRoyal150,campaign=s?.campaign in FRONT?s.campaign:'origin';
  if(!q||!z||q.dead||q.type!=='queen'||(!forced&&(z.pending||q.breakT>0||q.invul>0||q.state==='roar')))return false;
  const v=FRONT[campaign],col=v.color,p=s.player,w=s.world,phase=q.phase||1,aim=Math.atan2(p.y-q.y,p.x-q.x),locked={x:p.x,y:p.y},self={x:q.x,y:q.y};
  index=((index%3)+3)%3;z.lastPattern=index;z.label=LABELS[campaign][index];z.cycle++;z.casts++;z.phase=phase;stats.queenCasts++;
  z.cd=Math.max(7.4,11.3-phase*1.1);if(s.queenArsenal)s.queenArsenal.cd=Math.max(s.queenArsenal.cd||0,4.3);
  HUD.say(`${v.name} · ${z.label}`,col,'왕실 다단 패턴 · 빛나는 예고선의 빈틈을 찾으세요');
  if(campaign==='origin'){
   if(index===0){for(const off of [-.43,0,.43])queenWarn(s,q,'line',self.x,self.y,{a:aim+off,len:285,w:17,dur:1.02,col},()=>{for(let j=-2;j<=2;j++)bullet(w,self.x,self.y,aim+off+j*.055,158+phase*8,q.dmg*.31,col,{venom:.6})})}
   else if(index===1){for(let j=0;j<3;j++){const a=j*TAU/3+.5,x=cap(locked.x+Math.cos(a)*43,62,W-62),y=cap(locked.y+Math.sin(a)*27,68,H-42);queenWarn(s,q,'circle',x,y,{r:34,dur:1.08,col},()=>{addZone(s,x,y,34,1.7,col,'damage');if(j===2)summon(q,w,'army_soldier',phase>=3?3:2)})}}
   else queenWarn(s,q,'circle',self.x,self.y,{r:68,dur:1.12,col},()=>ring(q,w,18+phase*2,114+phase*8,.3,col,{venom:.7},aim,.3));
  }else if(campaign==='fungal'){
   if(index===0){for(let j=0;j<4;j++){const a=j*TAU/4+.45,x=cap(locked.x+Math.cos(a)*46,62,W-62),y=cap(locked.y+Math.sin(a)*29,68,H-42);queenWarn(s,q,'circle',x,y,{r:29,dur:1.08+j*.05,col},()=>addZone(s,x,y,29,2.25+phase*.2,col,'tangle'))}}
   else if(index===1){for(const off of [-.31,.31])queenWarn(s,q,'line',self.x,self.y,{a:aim+off,len:270,w:24,dur:1.04,col},()=>fan(q,{x:q.x+Math.cos(aim+off)*100,y:q.y+Math.sin(aim+off)*100},w,7+phase*2,.42,139+phase*7,.31,col,{tangle:1.05,venom:.7}))}
   else queenWarn(s,q,'circle',self.x,self.y,{r:70,dur:1.12,col},()=>{ring(q,w,20+phase*2,108+phase*7,.29,col,{venom:1.5},aim,.32);summon(q,w,'leaf_soldier',phase>=3?3:2)});
  }else if(campaign==='war'){
   if(index===0){for(const off of [-.5,0,.5])queenWarn(s,q,'line',self.x,self.y,{a:aim+off,len:300,w:16,dur:.96,col},()=>fan(q,{x:q.x+Math.cos(aim+off)*110,y:q.y+Math.sin(aim+off)*110},w,7,.38,178+phase*8,.32,col,{venom:1.2}))}
   else if(index===1)queenWarn(s,q,'line',self.x,self.y,{a:aim,len:320,w:42,dur:1.17,col},()=>{for(let lane=-1;lane<=1;lane++)for(let j=0;j<4+phase;j++)bullet(w,self.x+Math.cos(aim+Math.PI/2)*lane*13,self.y+Math.sin(aim+Math.PI/2)*lane*13,aim+(j-(3+phase)/2)*.035,205,q.dmg*.35,col,{r:3.1,venom:1})});
   else queenWarn(s,q,'circle',self.x,self.y,{r:66,dur:1.06,col},()=>{ring(q,w,16+phase*2,126,.3,col,{venom:1.1},aim,.26);summon(q,w,'jaw_soldier',phase>=3?4:3)});
  }else if(campaign==='flood'){
   if(index===0){const yy=cap(locked.y,88,H-56);queenWarn(s,q,'line',82,yy,{a:0,len:478,w:48,dur:1.12,col},()=>{for(let lane=-3;lane<=3;lane++){if(Math.abs(lane)<=1)continue;bullet(w,77,yy+lane*7,0,154+phase*7,q.dmg*.32,col,{tangle:1});bullet(w,W-77,yy+lane*7,Math.PI,154+phase*7,q.dmg*.32,col,{tangle:1})}})}
   else if(index===1){for(const a of [0,Math.PI/2,Math.PI/4,-Math.PI/4])queenWarn(s,q,'line',locked.x,locked.y,{a,len:220,w:17,dur:1.06,col},()=>{for(let j=-3;j<=3;j++)bullet(w,locked.x+Math.cos(a+Math.PI/2)*j*12,locked.y+Math.sin(a+Math.PI/2)*j*12,a,122+phase*5,q.dmg*.27,col,{tangle:1.25})})}
   else{for(let j=0;j<3;j++){const a=j*TAU/3+.2,x=cap(locked.x+Math.cos(a)*52,60,W-60),y=cap(locked.y+Math.sin(a)*31,66,H-42);queenWarn(s,q,'circle',x,y,{r:37,dur:1.1,col},()=>addZone(s,x,y,37,2.1,col,'tangle'))}}
  }else{
   if(index===0){for(const radius of [52,78])queenWarn(s,q,'circle',self.x,self.y,{r:radius,dur:1.08,col},()=>ring(q,w,radius===52?16:22,116+phase*6,.28,col,{venom:1.4},aim,.32))}
   else if(index===1){for(let j=-2;j<=2;j++){const a=aim+j*.27;queenWarn(s,q,'line',self.x,self.y,{a,len:305,w:18,dur:1.02+j*.03,col},()=>{for(let k=-1;k<=1;k++)bullet(w,self.x,self.y,a+k*.045,181+phase*6,q.dmg*.34,col,{venom:1.5})})}}
   else queenWarn(s,q,'circle',self.x,self.y,{r:72,dur:1.14,col},()=>{ring(q,w,20+phase*2,119,.29,col,{venom:1.6},aim,.28);summon(q,w,'fire_soldier',phase>=3?4:3)});
  }
  return true;
 }
 const enterNode0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const out=enterNode0.apply(this,arguments);this.queenRoyal150=n?.type==='boss'?queenState():null;return out};
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const before=this.clock||0,out=update0.apply(this,arguments),adv=Math.min(.06,Math.max(0,(this.clock||0)-before)),z=this.queenRoyal150;
  if(!z||this.node?.type!=='boss'||this.done||this.cleared||adv<=0||UI.active)return out;
  if(window.__AZ_ROYAL_TACTICS302?.activeBoss?.(this,this.bossRef)){if(z.pending||z.zones.length){cancelQueen(this);z.zones=[];}return out;}
  const q=this.bossRef,p=this.player;if(!q||q.dead||q.type!=='queen')return out;
  if(z.phase!==q.phase){z.phase=q.phase;z.cd=2.6;z.zones=[];cancelQueen(this);stats.phaseChanges++;}
  for(let i=z.zones.length-1;i>=0;i--){const a=z.zones[i];a.life-=adv;a.cd=Math.max(0,a.cd-adv);if(a.life<=0){z.zones.splice(i,1);continue}
   if(a.cd<=0&&Math.hypot(p.x-a.x,(p.y-a.y)*1.32)<a.r+p.r&&p.dashT<=0){p.hurt((4.2+q.phase*1.4)*this.diffMul,a.x,a.y);if(a.kind==='tangle')p.tangleT=Math.max(p.tangleT||0,1.15);a.cd=.88}}
  if(q.breakT>0||q.invul>0||z.pending||this.queenArsenal?.activeWarn)return out;
  z.cd=Math.max(0,z.cd-adv);if(z.cd<=0&&this.world.projs.length<165&&this.world.tele.length<45)castQueen(this,(z.cycle+q.phase-1)%3);
  return out;
 };
 const qhurt0=Queen.prototype.hurt;
 Queen.prototype.hurt=function(){const old=this.breakT||0,out=qhurt0.apply(this,arguments),s=liveScene();if(s?.bossRef===this&&s.queenRoyal150&&(this.breakT||0)>old+.05){cancelQueen(s);s.queenRoyal150.cd=Math.max(2.2,s.queenRoyal150.cd);s.queenRoyal150.zones=[]}return out};
 const back0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){if(back0)back0.apply(this,arguments);const z=this.queenRoyal150;if(!z||this.node?.type!=='boss'||this.cleared)return;
  for(const a of z.zones){const pulse=.65+.25*Math.sin((this.clock||0)*7+a.x);c.save();c.globalAlpha=.11+.12*Math.min(1,a.life);c.fillStyle=a.col;c.beginPath();c.ellipse(a.x,a.y,a.r,a.r*.72,0,0,TAU);c.fill();c.globalAlpha=pulse;c.strokeStyle=a.col;c.setLineDash([3,3]);c.lineWidth=1.5;c.beginPath();c.ellipse(a.x,a.y,a.r,a.r*.72,0,0,TAU);c.stroke();c.restore()}}
 const hud0=RunScene.prototype.hud;
 RunScene.prototype.hud=function(c){const out=hud0.apply(this,arguments),z=this.queenRoyal150;if(!z||this.node?.type!=='boss'||this.cleared||UI.active)return out;const v=FRONT[this.campaign]||FRONT.origin;
  c.save();c.fillStyle='rgba(6,8,17,.78)';c.fillRect(964,208,296,24);c.strokeStyle=v.color;c.strokeRect(964,208,296,24);c.fillStyle=v.pale;c.font='12px '+FONT;c.fillText(`왕실 연계 · ${z.label} · ${z.pending?'예고 중':'다음 '+Math.ceil(z.cd)+'초'}`,974,225);c.restore();return out};

 /* Shared royal stage heraldry and objective text. */
 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){draw0.apply(this,arguments);if(this.dead||(!this.D.rankGuardian&&!this.D.rankMidboss))return;
  const stage=this.D.rankGuardian?(this.royalStage||1):(this.mbRoyalPhase||1),col=ANT_COLONIES[this.D.family]?.color||'#ffd96a';
  c.save();c.fillStyle=col;c.globalAlpha=.9;for(let i=0;i<stage;i++)c.fillRect(Math.round(this.x-5+i*5),Math.round(this.y-this.r-20),3,3);c.restore()};
 const objective0=RunScene.prototype.objective;
 RunScene.prototype.objective=function(){const e=this.bossRef;if(this.node?.type==='midboss'&&e&&!this.cleared&&(e.D.rankGuardian||e.D.rankMidboss)){
   const stage=e.D.rankGuardian?(e.royalStage||1):(e.mbRoyalPhase||1),cycle=e.D.rankGuardian?(e.royalCycle||0):(e.mbRoyalCycle||0);
   return `${e.D.name} · 왕실 ${stage}단계 · 계통 패턴 ${cycle%3+1}/3`;}return objective0.apply(this,arguments)};

 /* Checkpoints retain cadence and persistent hazard zones; callback warnings are canceled. */
 const cap0=RunState.capture,restore0=RunState.restore;
 RunState.capture=function(s){const out=cap0.call(this,s),z=s.queenRoyal150;if(z&&s.node?.type==='boss')out.queenRoyal150={cd:z.cd,cycle:z.cycle,casts:z.casts,phase:z.phase,lastPattern:z.lastPattern,label:z.label,
   zones:z.zones.slice(0,8).map(a=>({x:a.x,y:a.y,r:a.r,life:a.life,cd:a.cd,col:a.col,kind:a.kind}))};return out};
 RunState.restore=function(s,data){const ok=restore0.call(this,s,data);if(!ok)return false;if(s.node?.type!=='boss'){s.queenRoyal150=null;return true}
  const z=s.queenRoyal150=queenState(),v=data?.queenRoyal150;if(v&&typeof v==='object'){z.cd=Math.max(1.8,cap(v.cd,0,20));z.cycle=cap(v.cycle,0,9999)|0;z.casts=cap(v.casts,0,9999)|0;z.phase=s.bossRef?.phase||cap(v.phase,1,3)|0;z.lastPattern=cap(v.lastPattern,-1,2)|0;z.label=typeof v.label==='string'?v.label.slice(0,24):'왕실 전열 정비';
   z.zones=Array.isArray(v.zones)?v.zones.filter(a=>a&&[a.x,a.y,a.r,a.life,a.cd].every(Number.isFinite)&&a.life>0).slice(0,8).map(a=>({x:cap(a.x,45,W-45),y:cap(a.y,55,H-35),r:cap(a.r,18,52),life:cap(a.life,.1,4),cd:Math.max(.55,cap(a.cd,0,2)),col:FRONT[s.campaign]?.color||FRONT.origin.color,kind:a.kind==='tangle'?'tangle':'damage'})):[];
  }else{z.phase=s.bossRef?.phase||1;z.cd=2.8}cancelQueen(s);return true};

 // Update the public build identity only after the original asynchronous boot publishes AZ.
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_ROYAL150={version:VERSION,FRONT,LABELS,stats,guardianAttack,midbossAttack,castQueen,cancelQueen,queenState,
  forceGuardian:(e,p,w,index)=>guardianAttack(e,p,w,FRONT_GUARDIANS[e.type.replace('guardian_','')]?e.type.replace('guardian_',''):'origin',index),
  forceMidboss:(e,p,w,index)=>midbossAttack(e,p,w,index)};
})();
