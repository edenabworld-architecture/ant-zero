'use strict';
/* ANT//ZERO v10.0 — Fallen Expeditioner / death-echo nemesis.
 * A defeated player leaves one save-safe combat imprint. On the next expedition
 * into the same front it returns at the midboss gate as a weakened guardian.
 * Its weapon, evolution, gene trait and level change both silhouette and attacks.
 */
(function(){
 const WEAPONS={
  jaw:{name:'강철 턱',title:'파쇄 돌진',color:'#ff8b5f',tip:'좁은 돌진선을 측면으로 피하세요'},
  spit:{name:'산성 분사',title:'부식 탄막',color:'#b9ff72',tip:'부채꼴 독탄 사이의 틈을 찾으세요'},
  ram:{name:'가시 곤봉',title:'갑각 진동',color:'#9ab4e8',tip:'넓은 원형 충격 전에 범위를 벗어나세요'},
  lance:{name:'신경 충격창',title:'신경 관통',color:'#6ff2ff',tip:'긴 관통선을 대시로 가로지르세요'}
 };
 const EVO_NAME={war:'전투형',acid:'산성형',shell:'갑각형',neural:'초신경형',pheromone:'페로몬 지배형'};
 const stats={created:0,spawned:0,defeated:0,attacks:0,mutationAttacks:0,restores:0,cancelled:0};
 const clampN=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
 const safe=fn=>{try{return fn()}catch(_){} };
 const validWeapon=k=>Object.hasOwn(WEAPONS,k)?k:'jaw';
 const validEvo=k=>Object.hasOwn(EVO_NAME,k)?k:null;
 const validMutation=k=>['trap','bombard','needle','glide','shield'].includes(k)?k:null;
 const validItem=(v,slot)=>v&&typeof v==='object'&&v.slot===slot&&Object.hasOwn(EQ.pre,v.pre)&&Number.isInteger(v.rar)&&v.rar>=0&&v.rar<EQ.rar.length?
  {slot,pre:v.pre,rar:v.rar,lv:clampN(Math.floor(Number(v.lv)||0),0,9),refine:clampN(Math.floor(Number(v.refine)||0),0,5)}:null;
 const copyEquip=v=>{const out={},src=v&&typeof v==='object'?v:{};for(const slot of ['armor','gland']){const it=validItem(src[slot],slot);if(it)out[slot]=it}return out};
 const copyRelics=v=>Array.isArray(v)?[...new Set(v.filter(k=>typeof k==='string'&&Object.hasOwn(RELICS,k)))].slice(0,8):[];
 const normalize=v=>{
  if(!v||typeof v!=='object'||Array.isArray(v))return null;
  const campaign=typeof campaignKey==='function'?campaignKey(v.campaign):'origin';
  return {version:1,campaign,layer:clampN(Math.floor(Number(v.layer)||0),0,6),
   weapon:validWeapon(v.weapon),evo:validEvo(v.evo),evoStage:clampN(Math.floor(Number(v.evoStage)||0),0,3),
   geneTrait:Object.hasOwn(ANT_COLONIES,v.geneTrait)?v.geneTrait:null,
   geneLevel:clampN(Math.floor(Number(v.geneLevel)||0),0,2),level:clampN(Math.floor(Number(v.level)||1),1,80),
   equip:copyEquip(v.equip),relics:copyRelics(v.relics),lineageMutation:validMutation(v.lineageMutation),
   lineageLevel:validMutation(v.lineageMutation)?clampN(Math.floor(Number(v.lineageLevel)||1),1,3):0,
   maxhp:clampN(Number(v.maxhp)||100,40,2000),name:typeof v.name==='string'?v.name.slice(0,48):'몰락한 원정대장',
   createdAt:clampN(Number(v.createdAt)||Date.now(),0,Number.MAX_SAFE_INTEGER)};
 };
 // Register a stable save type. Per-run visual and combat identity remains on
 // primitive instance fields so one player's imprint never mutates global data.
 const body=SPEC.player_war||SPEC.player;
 SPEC.fallen_expeditioner={...body,L:Math.round((body.L||34)*1.12),head:(body.head||1)*1.08,
  abd:(body.abd||1)*1.06,mand:(body.mand||1)*1.18,f:[...new Set([...(body.f||[]),'armor','crest'])]};
 ENEMY.fallen_expeditioner={hp:780,spd:39,r:13,dmg:19,xp:128,res:[10,15],spr:'fallen_expeditioner',
  name:'몰락한 원정대장',rar:'사망한 플레이어의 전투 잔향',family:null,caste:'echo',eliteGate:true,
  rankNoble:false,rankGeneral:false,rankGuardian:false,rankEcho:true};

 const oldDef=Save.def;
 Save.def=function(){const d=oldDef.apply(this,arguments);d.fallenExpeditioner=null;d.echoHistory={created:0,defeated:0};return d};
 const oldLoad=Save.load;
 Save.load=function(){const r=oldLoad.apply(this,arguments);if(this.data){
  this.data.fallenExpeditioner=normalize(this.data.fallenExpeditioner);
  const h=this.data.echoHistory&&typeof this.data.echoHistory==='object'?this.data.echoHistory:{};
  this.data.echoHistory={created:clampN(Math.floor(Number(h.created)||0),0,99999),defeated:clampN(Math.floor(Number(h.defeated)||0),0,99999)};
 }return r};
 function spriteOf(data){return data?.evo&&EVO[data.evo]?.spr?EVO[data.evo].spr:'player_war'}
 function nameOf(p){const w=WEAPONS[validWeapon(p?.weapon)],e=validEvo(p?.evo);return `몰락한 ${e?EVO_NAME[e]+' ':''}${w.name} 원정대장`}
 function captureDeath(s){
  if(!s||s.training||s.done||!s.player||s.player.hp>0)return null;
  const p=s.player,data=normalize({campaign:s.campaign,layer:s.layer,weapon:p.weapon,evo:p.evo,evoStage:p.evoStage,
   geneTrait:p.geneTrait,geneLevel:p.geneLevel,level:p.lvl,maxhp:p.maxhp,equip:p.equip,relics:p.relics,lineageMutation:p.lineageMutation,lineageLevel:p.lineageLevel,name:nameOf(p),createdAt:Date.now()});
  Save.data.fallenExpeditioner=data;Save.data.echoHistory=Save.data.echoHistory||{created:0,defeated:0};
  Save.data.echoHistory.created=(Save.data.echoHistory.created||0)+1;stats.created++;
  return data;
 }
 function configure(e,data,s){
  data=normalize(data);if(!e||!data)return null;
  e.__azEcho=true;e.__azEchoData=data;e.__azEchoWeapon=data.weapon;e.__azEchoSprite=spriteOf(data);
  e.__azEchoColor=WEAPONS[data.weapon].color;e.__azEchoPhase=1;e.__azEchoAwake=false;
  e.__azEchoRelics=data.relics;e.__azEchoEquip=data.equip;e.__azEchoWard=data.relics.includes('web')?1:0;
  e.__azEchoAttack='';e.__azEchoMarkX=0;e.__azEchoMarkY=0;
  const levelScale=clampN(.82+data.level*.018,.84,1.45),depth=1+(data.layer||0)*.055;
  e.maxhp=Math.max(180,Math.round(e.maxhp*levelScale*depth));e.hp=e.maxhp;
  e.dmg*=clampN(.76+data.level*.012,.78,1.34);e.spd*=data.evo==='neural'?1.14:data.evo==='shell'?.9:1;
  e.r+=data.evo==='shell'?2:data.evo==='war'?1:0;e.spawnT=Math.max(e.spawnT||0,.72);
  if(data.evo==='shell')e.__azEchoArmor=.24;
  if(data.evo==='acid')e.__azEchoPoison=true;
  const armor=data.equip.armor,gland=data.equip.gland;
  if(armor){const k=EQ.K(armor);e.maxhp=Math.round(e.maxhp*(1+.035*k));e.hp=e.maxhp;e.__azEchoArmor=Math.min(.42,(e.__azEchoArmor||0)+.025*k);if(armor.pre==='fort')e.__azEchoArmor=Math.min(.48,e.__azEchoArmor+.035*k);}
  if(gland){const k=EQ.K(gland);e.dmg*=1+.045*k;if(gland.pre==='swift')e.spd*=1+.035*k;if(gland.pre==='venom')e.__azEchoPoison=true;}
  if(data.relics.includes('jelly')){e.maxhp=Math.round(e.maxhp*1.15);e.hp=e.maxhp}if(data.relics.includes('cuticle'))e.dmg*=1.14;
  if(data.relics.includes('lightleg'))e.spd*=1.11;if(data.relics.includes('shellplate'))e.__azEchoArmor=Math.min(.52,(e.__azEchoArmor||0)+.12);
  if(data.relics.includes('venom'))e.__azEchoPoison=true;
  e.__azEchoMutation=data.lineageMutation;e.__azEchoMutationLevel=data.lineageLevel;
  if(data.lineageMutation==='trap')e.dmg*=1+.08*data.lineageLevel;
  if(data.lineageMutation==='bombard')e.__azEchoPoison=true;
  if(data.lineageMutation==='needle')e.dmg*=1+.05*data.lineageLevel;
  if(data.lineageMutation==='glide')e.spd*=1+.06*data.lineageLevel;
  if(data.lineageMutation==='shield'){e.__azEchoArmor=Math.min(.58,(e.__azEchoArmor||0)+.05*data.lineageLevel);e.__azEchoWard=Math.max(e.__azEchoWard,1)}
  const mutationName=window.__AZ_MUTATION120?.M?.[data.lineageMutation]?.name;
  e.D={...e.D,name:data.name,rar:`몰락한 원정대장 · ${WEAPONS[data.weapon].name} · ${data.evo?EVO_NAME[data.evo]:'기본형'}${mutationName?' · '+mutationName+' '+data.lineageLevel+'단계':''} · 장비 ${Object.keys(data.equip).length}/2 · 유물 ${data.relics.length}`};
  if(s)s.__azEchoActive=true;
  return e;
 }
 function freePoint(s,angle,range){
  const w=s.world,b=s.bossRef||{x:320,y:120};
  for(const d of [0,.45,-.45,.9,-.9]){const a=angle+d,x=b.x+Math.cos(a)*range,y=b.y+Math.sin(a)*range*.78;
   if(w.inside(x,y,15)&&!w.obstacles.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+18))return{x,y};}
  return{x:235,y:145};
 }
 function spawn(s,data=Save.data?.fallenExpeditioner){
  data=normalize(data);if(!data||!s?.world||s.world.enemies.some(e=>e.__azEcho&&!e.dead))return null;
  const pos=freePoint(s,2.45,72),e=s.spawnEnemy('fallen_expeditioner',pos.x,pos.y);
  if(!e)return null;configure(e,data,s);stats.spawned++;
  safe(()=>{HUD.say(data.name,'#c69cff',`${WEAPONS[data.weapon].title} · 이전 원정의 전투 형질을 약화된 형태로 복제합니다`);Sfx.play('roar');FX.ring(e.x,e.y,58,'#c69cff',.6,3)});
  return e;
 }
 function warn(e,p,w){
  const k=e.__azEchoWeapon,a=Math.atan2(p.y-e.y,p.x-e.x),d=k==='ram'?.88:k==='spit'?.72:.68;
  e.state='echo_wind';e.st=d;e.cx=a;e.__azEchoAttack=k;e.__azEchoMarkX=p.x;e.__azEchoMarkY=p.y;e.lunge=.45;
  const col=e.__azEchoColor;
  if(k==='ram')w.tele.push({kind:'circle',owner:e,x:e.x,y:e.y,r:66,t:0,dur:d,col});
  else if(k==='spit')w.tele.push({kind:'line',owner:e,x:e.x,y:e.y,a,len:190,w:48,t:0,dur:d,col});
  else w.tele.push({kind:'line',owner:e,x:e.x,y:e.y,a,len:k==='lance'?235:145,w:k==='lance'?18:27,t:0,dur:d,col});
  safe(()=>Sfx.play('warn'));
 }
 function lineHit(e,p,a,len,width){
  const dx=p.x-e.x,dy=p.y-e.y,along=dx*Math.cos(a)+dy*Math.sin(a),cross=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));
  return along>0&&along<len&&cross<width+p.r&&G.sc?.world?.los(e.x,e.y,p.x,p.y);
 }
 function mutationAttack(e,p,w,a){const k=e.__azEchoMutation,l=e.__azEchoMutationLevel||0;if(!k||!l)return;stats.mutationAttacks++;
  const d=window.__AZ_MUTATION120?.M?.[k],col=d?.color||'#d7b8ff';
  if(k==='trap'){if(Math.hypot(p.x-e.x,p.y-e.y)<62+p.r&&p.dashT<=0){p.hurt(e.dmg*(.18+.05*l),e.x,e.y);p.tangleT=Math.max(p.tangleT||0,.18+.08*l)}safe(()=>FX.ring(e.x,e.y,58,col,.28,2))}
  else if(k==='bombard'&&w.projs.length<165){const n=4+l;for(let i=0;i<n;i++)w.projs.push(new Projectile(e.x,e.y,i*TAU/n,105+6*l,{team:'e',dmg:e.dmg*(.18+.035*l),col,life:1.85,r:2.6,poison:true}));safe(()=>FX.ring(e.x,e.y,49,col,.3,2))}
  else if(k==='needle'&&w.projs.length<168){for(const off of [-.1,.1])w.projs.push(new Projectile(e.x,e.y,a+off,270,{team:'e',dmg:e.dmg*(.25+.05*l),col,life:1.12,r:2.1,poison:true,pierce:l>=3?1:0}));safe(()=>FX.dir(e.x,e.y,a,7,['#fff',col],180,.32,.15))}
  else if(k==='glide'){const nx=e.x+Math.cos(a+Math.PI/2)*12*l,ny=e.y+Math.sin(a+Math.PI/2)*9*l;if(w.inside(nx,ny,e.r)&&w.los(e.x,e.y,nx,ny)){e.x=nx;e.y=ny}safe(()=>FX.dir(e.x,e.y,a+Math.PI,8,['#eaffff',col],75,.28,.16))}
  else if(k==='shield'){if(Math.hypot(p.x-e.x,p.y-e.y)<45+p.r&&p.dashT<=0)p.hurt(e.dmg*(.22+.06*l),e.x,e.y);safe(()=>FX.ring(e.x,e.y,46,col,.34,3))}
 }
 function fire(e,p,w){
  const k=e.__azEchoAttack,a=e.cx||0,col=e.__azEchoColor,phase=e.__azEchoPhase||1;
  stats.attacks++;
  if(k==='jaw'){
   e.state='echo_dash';e.st=.38;e.__azEchoHit=false;
   mutationAttack(e,p,w,a);
   safe(()=>{FX.dir(e.x,e.y,a,13,['#fff2c8',col],145,.42,.26);Sfx.play('dash')});return;
  }
  if(k==='spit'){
   const n=phase===2?7:5;
   if(w.projs.length<165)for(let i=0;i<n;i++)w.projs.push(new Projectile(e.x,e.y,a+(i-(n-1)/2)*.16,155,
    {team:'e',dmg:e.dmg*.58,col,life:2.5,r:3,poison:true,pierce:0}));
   if(e.__azEchoData?.evo==='acid'&&w.projs.length<170)for(const off of [-.52,.52])w.projs.push(new Projectile(e.x,e.y,a+off,125,{team:'e',dmg:e.dmg*.4,col:'#d8ff84',life:2.8,r:2.7,poison:true}));
   safe(()=>{FX.ring(e.x,e.y,34,col,.32,2);Sfx.play('spit')});
  }else if(k==='ram'){
   const range=66;
   if(Math.hypot(p.x-e.x,(p.y-e.y)/.78)<range+p.r&&p.dashT<=0){p.hurt(e.dmg*1.42,e.x,e.y);p.tangleT=Math.max(p.tangleT||0,.42)}
   for(const other of w.enemies)if(other!==e&&!other.dead&&Math.hypot(other.x-e.x,other.y-e.y)<range+other.r){other.kx+=Math.cos(Math.atan2(other.y-e.y,other.x-e.x))*95;other.ky+=Math.sin(Math.atan2(other.y-e.y,other.x-e.x))*95;}
   safe(()=>{FX.ring(e.x,e.y,range+9,col,.48,3);FX.shake=Math.max(FX.shake,5);Sfx.play('slam')});
  }else{
   if(lineHit(e,p,a,238,10)&&p.dashT<=0){p.hurt(e.dmg*1.5,e.x,e.y);p.tangleT=Math.max(p.tangleT||0,.35)}
   if(w.projs.length<170)for(const off of [-.08,0,.08])w.projs.push(new Projectile(e.x,e.y,a+off,245,{team:'e',dmg:e.dmg*.35,col,life:1.05,r:2.4,tangle:.3}));
   safe(()=>{FX.dir(e.x,e.y,a,11,['#ffffff',col],210,.38,.2);Sfx.play('spit')});
  }
  mutationAttack(e,p,w,a);e.state='chase';e.st=0;e.cd=phase===2?2.3:3.15;e.__azEchoAttack='';
 }
 function ai(e,dt,p,w){
  if(e.state==='echo_wind'){
   e.st-=dt;e.face+=angDiff(e.face,e.cx)*Math.min(1,dt*12);e.lunge=.45+.12*Math.sin(e.st*28);
   if(e.st<=0)fire(e,p,w);return;
  }
  if(e.state==='echo_dash'){
   e.st-=dt;e.x+=Math.cos(e.cx)*245*dt;e.y+=Math.sin(e.cx)*245*dt;e.walk+=dt*28;e.face=e.cx;
   if(!e.__azEchoHit&&Math.hypot(p.x-e.x,p.y-e.y)<e.r+p.r+5){e.__azEchoHit=true;if(p.dashT<=0)p.hurt(e.dmg*1.62,e.x,e.y)}
   if(e.st<=0||e.hitWall){e.state='echo_recover';e.st=.52;e.cd=2.8;safe(()=>FX.shake=Math.max(FX.shake,2.5))}return;
  }
  if(e.state==='echo_recover'){e.st-=dt;if(e.st<=0)e.state='chase';return;}
  if(!e.__azEchoAwake&&e.hp<=e.maxhp*.5){e.__azEchoAwake=true;e.__azEchoPhase=2;e.cd=Math.min(e.cd||1,.65);e.spd*=1.12;
   safe(()=>{FX.ring(e.x,e.y,64,'#ff67b5',.52,3);HUD.say('몰락한 진화체 각성','#ff83c8','사망 당시의 진화 형질이 폭주합니다');Sfx.play('roar')});}
  e.cd=(e.cd??1.8)-dt;const d=Math.hypot(p.x-e.x,p.y-e.y),k=e.__azEchoWeapon;
  if(e.cd<=0&&d<(k==='ram'?115:k==='jaw'?165:230)&&w.tele.length<55){warn(e,p,w);return;}
  if(k==='spit'||k==='lance'){
   if(d>145)e.steer(dt,p.x,p.y,e.spd);else if(d<82)e.steer(dt,e.x-(p.x-e.x),e.y-(p.y-e.y),e.spd*.85);
   else e.face+=angDiff(e.face,Math.atan2(p.y-e.y,p.x-e.x))*Math.min(1,dt*7);
  }else if(d>58)e.steer(dt,p.x,p.y,e.spd);else e.melee(dt,p,e.r+p.r+3,e.spd*.82);
 }
 Enemy.prototype.ai_fallen_expeditioner=function(dt,p,w){ai(this,dt,p,w)};

 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,k,o){
  if(this.__azEcho&&this.__azEchoWard>0&&d>0){this.__azEchoWard--;safe(()=>{FX.ring(this.x,this.y,this.r+18,'#e8f6ff',.35,2);Sfx.play('break')});return;}
  if(this.__azEcho&&this.__azEchoArmor&&!['poison','corrode'].includes(o?.src))d*=1-this.__azEchoArmor;
  return hurt0.call(this,d,a,k,o||{});
 };
 const die0=Enemy.prototype.die;
 Enemy.prototype.die=function(o){const echo=this.__azEcho&&!this.dead,s=G.sc,out=die0.call(this,o);
  if(echo&&this.dead){
   if(s instanceof RunScene){s.shardsRun=(s.shardsRun||0)+3;s.__azEchoActive=false;}
   Save.data.fallenExpeditioner=null;Save.data.echoHistory=Save.data.echoHistory||{created:0,defeated:0};
   Save.data.echoHistory.defeated=(Save.data.echoHistory.defeated||0)+1;Save.save();stats.defeated++;
   safe(()=>{HUD.say('몰락한 원정대장 해방','#d7b8ff','갑각 조각 +3 · 복제 장비와 유물의 잔향이 소멸했습니다');FX.ring(this.x,this.y,76,'#d7b8ff',.65,4);
    const n=Math.max(4,Math.min(12,4+(this.__azEchoRelics?.length||0)));for(let i=0;i<n;i++){const a=i*TAU/n;FX.dir(this.x,this.y,a,3,['#ffffff',i%2?this.__azEchoColor:'#d7b8ff'],75,.48,.22)}FX.flash=Math.max(FX.flash||0,.18);});
  }
  return out;
 };
 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){
  if(!this.__azEcho)return draw0.call(this,c);
  const k=this.spawnT>0?clampN(1-this.spawnT/.72,0,1):1,col=this.__azEchoColor||'#c69cff',mut=window.__AZ_MUTATION120?.M?.[this.__azEchoMutation];
  c.save();c.globalAlpha=.72*k;Spr.shadow(c,this.x,this.y+8,this.r*1.35,this.r*.52,.5);
  c.globalCompositeOperation='lighter';c.drawImage(glow(42,'rgba(185,110,255,.28)'),Math.round(this.x-42),Math.round(this.y-42));c.globalCompositeOperation='source-over';
  const winding=this.state==='echo_wind',moving=!winding&&this.state!=='echo_recover';
  let spr=(window.__AZ_DIRECTIONAL?.get(this.__azEchoSprite,this.face,winding?'attack':moving?'walk':'idle',Math.floor(this.walk)%2))||Spr.ant(this.__azEchoSprite,this.face,this.walk,winding,moving);
  if(this.flash>0)spr=Spr.flash(spr);else spr=Spr.tint(spr,this.__azEchoAwake?'#ff8dca':'#c7a2e8');
  const ghostX=Math.cos(this.face)*-5,ghostY=Math.sin(this.face)*-5;c.globalAlpha=.18*k;Spr.draw(c,spr,this.x+ghostX,this.y+ghostY);c.globalAlpha=.88*k;Spr.draw(c,spr,this.x,this.y);
  c.globalAlpha=.62*k;c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.arc(this.x,this.y,this.r+9,.25,2.15);c.stroke();c.beginPath();c.arc(this.x,this.y,this.r+9,3.4,5.3);c.stroke();
  const y=Math.round(this.y-this.r-17),x=Math.round(this.x);c.globalAlpha=.92;P(c,x-27,y-1,'#100915',54,6);P(c,x-26,y,col,Math.max(1,Math.round(52*this.hp/this.maxhp)),4);
  P(c,x-8,y-7,'#1a0e20',16,3);P(c,x-6,y-6,this.__azEchoAwake?'#ff83c8':'#d7b8ff',12,1);
  if(mut){c.strokeStyle=mut.color;c.globalAlpha=.82;c.lineWidth=1.5;c.beginPath();c.arc(this.x,this.y,this.r+13,-2.7,-.45);c.stroke();for(let i=0;i<(this.__azEchoMutationLevel||0);i++){c.fillStyle=mut.color;c.fillRect(x-5+i*5,y-11,3,2)}}
  for(let i=0;i<Math.min(5,this.__azEchoRelics?.length||0);i++){const a=-Math.PI*.82+i*.41;c.fillStyle=RELICS[this.__azEchoRelics[i]]?.c||col;c.fillRect(Math.round(this.x+Math.cos(a)*(this.r+13))-1,Math.round(this.y+Math.sin(a)*(this.r+10))-1,3,3)}
  if(winding){c.strokeStyle='#fff1bd';c.globalAlpha=.85;c.beginPath();c.arc(this.x,this.y,this.r+13,-Math.PI/2,-Math.PI/2+TAU*(1-clampN(this.st/.9,0,1)));c.stroke()}
  c.restore();
 };
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const r=enter0.apply(this,arguments),data=normalize(Save.data?.fallenExpeditioner);
  if(!this.training&&n?.type==='midboss'&&data&&data.campaign===this.campaign){spawn(this,data);}
  return r;
 };
 const finish0=RunScene.prototype.finish;
 RunScene.prototype.finish=function(win,quit){
  if(!win&&!quit&&!this.training&&this.player?.hp<=0)captureDeath(this);
  return finish0.apply(this,arguments);
 };
 const restore0=RunState.restore;
 RunState.restore=function(s,q){const ok=restore0.apply(this,arguments);if(!ok)return false;
  const pending=normalize(Save.data?.fallenExpeditioner),echoes=s.world.enemies.filter(e=>e.type==='fallen_expeditioner');
  if(!pending){s.world.enemies=s.world.enemies.filter(e=>e.type!=='fallen_expeditioner');s.__azEchoActive=false;return true;}
  for(const e of echoes){configure(e,pending,s);if(['echo_wind','echo_dash'].includes(e.state)){e.state='chase';e.st=0;e.cd=Math.max(1.05,e.cd||0);stats.cancelled++;}}
  if(echoes.length){s.__azEchoActive=true;stats.restores++;}
  return true;
 };
 const objective0=RunScene.prototype.objective;
 RunScene.prototype.objective=function(){const base=objective0.apply(this,arguments),e=this.world?.enemies?.find(x=>x.__azEcho&&!x.dead);
  return e?`${base} · 몰락한 원정대장 ${Math.ceil(e.hp/e.maxhp*100)}%`:base;
 };
 window.__AZ_FALLEN100={version:'10.0',WEAPONS,stats,normalize,captureDeath,configure,spawn,ai,mutationAttack};
})();
