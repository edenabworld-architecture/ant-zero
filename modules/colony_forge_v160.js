'use strict';
/* ANT//ZERO v16.0 — COLONY FORGE
 * One validated manifest registers art anatomy, three combat castes, drops,
 * AI dispatch, seeded expedition presence, codex visibility and checkpoint
 * compatibility. New colonies no longer require edits across unrelated systems. */
(function(){
 const VERSION='16.0-colony-forge',ROLES=['scout','specialist','champion'];
 const ROLE={
  scout:{name:'척후',base:'worker',hp:.78,dmg:.78,spd:1.16,r:.88,xp:.75,res:[1,3],L:.87,head:.9,abd:.84,mand:.9,features:[]},
  specialist:{name:'전투종',base:'soldier',hp:1.12,dmg:1.04,spd:1,r:1,xp:1.08,res:[2,5],L:1,head:1.05,abd:1.05,mand:1.15,features:['crest']},
  champion:{name:'왕실 선봉',base:'commander',hp:1.72,dmg:1.28,spd:.94,r:1.18,xp:1.65,res:[5,9],L:1.18,head:1.18,abd:1.14,mand:1.35,features:['armor','royal']}
 };
 const PATTERNS=new Set(['trap','venom','blast','shield','blink','thorn','leech','swarm']);
 const catalog=new Map(),types=[],stats={registered:0,spawnedSquads:0,spawnedUnits:0,casts:0,rejected:0,restored:0,draws:0,projectileRefusals:0};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0));
 const safeId=v=>typeof v==='string'&&/^[a-z][a-z0-9_]{2,23}$/.test(v);
 const manifests=[
  {id:'trapjaw',name:'덫턱개미 원정대',genus:'Odontomachus',base:'jaw',pattern:'trap',regions:['origin','war','ancient'],color:'#ffb15c',dark:'#4b251b',pale:'#ffe7b2',shape:{head:1.52,abd:.78,mand:2.15},features:['bigjaw','spikes'],rarity:.34,note:'턱을 지면에 고정해 이동 경로를 봉쇄'},
  {id:'honeypot',name:'꿀단지개미 운반단',genus:'Myrmecocystus',base:'leaf',pattern:'blast',regions:['origin','fungal','ancient'],color:'#f6bb58',dark:'#5b3219',pale:'#fff0a6',shape:{head:.83,abd:1.88,mand:.78},features:['sac','plate'],rarity:.3,note:'팽창한 복부의 저장액을 폭발성 파동으로 방출'},
  {id:'bulldog',name:'불독개미 사냥단',genus:'Myrmecia',base:'fire',pattern:'venom',regions:['war','flood','ancient'],color:'#ef6254',dark:'#461d2c',pale:'#ffd18d',shape:{head:1.28,abd:1.18,mand:1.75},features:['bigjaw','venom','spikes'],rarity:.29,note:'긴 턱과 시야를 이용해 독침을 부채꼴로 사격'},
  {id:'turtlehead',name:'방패머리개미 성문대',genus:'Cephalotes',base:'army',pattern:'shield',regions:['fungal','war','ancient'],color:'#7fc1a0',dark:'#203c35',pale:'#d9ffe2',shape:{head:1.82,abd:1.08,mand:.68},features:['armor','plate','bighead'],rarity:.27,note:'전면 방패로 탄환을 되쏘고 근접 적을 밀어내며 방패진을 전개'},
  {id:'ghost',name:'유령개미 잠행단',genus:'Tapinoma',base:'weave',pattern:'blink',regions:['origin','flood','ancient'],color:'#d9dcff',dark:'#34354f',pale:'#ffffff',shape:{head:.76,abd:.74,mand:.72},features:['silk','wings'],rarity:.24,note:'희미한 체색으로 사라졌다 표식 지점에 재출현'},
  {id:'acacia',name:'아카시아 가시수비대',genus:'Pseudomyrmex',base:'leaf',pattern:'thorn',regions:['fungal','war','flood'],color:'#b7e35e',dark:'#30451d',pale:'#f2ffb5',shape:{head:.88,abd:1.03,mand:1.18},features:['leaf','spikes','long'],rarity:.31,note:'공생 식물의 가시를 모사한 전방위 견제'},
  {id:'dracula',name:'드라큘라개미 흡혈대',genus:'Adetomyrma',base:'fire',pattern:'leech',regions:['origin','flood','ancient'],color:'#c15377',dark:'#351727',pale:'#ffc0cf',shape:{head:1.14,abd:.92,mand:1.55},features:['bigjaw','sac','venom'],rarity:.2,note:'상처를 남기는 돌진 뒤 가한 피해만큼 회복'},
  {id:'bullet',name:'총알개미 철침 사냥단',genus:'Paraponera',base:'jaw',pattern:'venom',regions:['war','ancient'],color:'#e8b86c',dark:'#392b27',pale:'#fff0c9',shape:{head:1.17,abd:1.32,mand:1.25},features:['spikes','armor','crest'],rarity:.16,note:'실제 강력한 독침을 게임적으로 매그넘 단발 충격·지휘 조준 전술로 각색'},
  {id:'pharaoh',name:'파라오개미 향로군',genus:'Monomorium',base:'army',pattern:'swarm',regions:['fungal','war','flood','ancient'],color:'#e8c76b',dark:'#5a4220',pale:'#fff2ac',shape:{head:.82,abd:1.27,mand:.84},features:['crown','crest','royal'],rarity:.25,note:'집단 페로몬탄과 소형 호위대를 동시에 전개'}
 ];
 function validate(d){
  if(!d||!safeId(d.id)||typeof d.name!=='string'||d.name.length<2||!ANT_COLONIES[d.base]||!PATTERNS.has(d.pattern)||!Array.isArray(d.regions)||!d.regions.length||
   !d.regions.every(k=>['origin','fungal','war','flood','ancient'].includes(k))||typeof d.color!=='string'||typeof d.dark!=='string'||typeof d.pale!=='string')return 'invalid manifest';
  if(catalog.has(d.id)||ROLES.some(r=>ENEMY[`forge_${d.id}_${r}`]))return 'duplicate colony';return '';
 }
 function typeId(colony,role){return `forge_${colony}_${role}`}
 function register(input){
  const d={...input,regions:[...(input?.regions||[])],features:[...(input?.features||[])],shape:{...(input?.shape||{})}},error=validate(d);
  if(error){stats.rejected++;return{ok:false,error}}
  const made=[];
  try{
   for(const role of ROLES){const r=ROLE[role],sourceType=`${d.base}_${r.base}`,src=SPEC[sourceType],enemy=ENEMY[sourceType],id=typeId(d.id,role);if(!src||!enemy)throw new Error('missing base '+sourceType);
    SPEC[id]={...src,L:Math.max(18,Math.round(src.L*r.L)),head:(src.head||1)*r.head*(d.shape.head||1),abd:(src.abd||1)*r.abd*(d.shape.abd||1),mand:(src.mand||1)*r.mand*(d.shape.mand||1),
     pal:pal(d.color,d.dark,d.pale,{acc:d.pale,eye:'#160f16',glint:'#fff'}),f:[...new Set([...(src.f||[]),...d.features,...r.features])]};
    ENEMY[id]={...enemy,name:`${d.name.replace(/ 원정대| 운반단| 사냥단| 성문대| 잠행단| 가시수비대| 흡혈대| 향로군/g,'')} ${r.name}`,
     hp:Math.round((enemy.hp||20)*r.hp*(role==='champion'?1.25:1)),dmg:Math.round((enemy.dmg||5)*r.dmg),spd:Math.round((enemy.spd||35)*r.spd),r:Math.max(5,Math.round((enemy.r||8)*r.r)),xp:Math.round((enemy.xp||8)*r.xp),res:[...r.res],spr:id,
     family:d.base,caste:role,forgeColony:d.id,forgeRole:role,forgePattern:d.pattern,ecology:'expedition_forge',rankForge:role==='champion',rar:`희귀 원정군 · ${d.genus} · ${d.note}`};
    Enemy.prototype['ai_'+id]=function(dt,p,w){forgeAI(this,dt,p,w)};types.push(id);made.push(id);
   }
   catalog.set(d.id,Object.freeze({...d,types:Object.freeze([...made])}));stats.registered+=made.length;return{ok:true,id:d.id,types:made};
  }catch(e){for(const id of made){delete SPEC[id];delete ENEMY[id];delete Enemy.prototype['ai_'+id];const at=types.indexOf(id);if(at>=0)types.splice(at,1)}stats.rejected++;return{ok:false,error:String(e.message||e)}}
 }
 function bullet(w,x,y,a,speed,dmg,col,opt={}){if(w.projs.length>=178){stats.projectileRefusals++;return false}w.projs.push(new Projectile(x,y,a,speed,{team:'e',dmg,col,r:opt.r||2.6,life:opt.life||2.7,venom:opt.venom||0,tangle:opt.tangle||0,big:opt.big!==false}));return true}
 function fireFan(e,p,w,n,spread,speed,mul,col,opt={}){const aim=Math.atan2(p.y-e.y,p.x-e.x);for(let i=0;i<n;i++)bullet(w,e.x,e.y,aim+(i/(Math.max(1,n-1))-.5)*spread,speed,e.dmg*mul,col,opt);FX.dir(e.x,e.y,aim,n,[col,'#fff'],70,.3,.2);Sfx.play('spit')}
 function ring(e,w,n,speed,mul,col,opt={}){for(let i=0;i<n;i++)bullet(w,e.x,e.y,i*TAU/n+(e.forgeCycle||0)*.13,speed,e.dmg*mul,col,opt);FX.ring(e.x,e.y,39,col,.34,2);Sfx.play('slam')}
 function warn(e,p,w,kind,props,callback){const d=catalog.get(e.D.forgeColony),col=d.color;e.state='forge_warn';e.st=props.dur||.78;e.forgeLocked={x:p.x,y:p.y};
  w.tele.push({kind,owner:null,x:props.x??e.x,y:props.y??e.y,a:props.a,r:props.r,len:props.len,w:props.w,t:0,dur:e.st,col,forge160:true,fn:()=>{if(!e.dead&&e.spawnT<=0)callback()}});Sfx.play('warn')}
 function forcePattern(e,p,w){
  const d=catalog.get(e.D.forgeColony),role=e.D.forgeRole,col=d.color,elite=role==='champion',aim=Math.atan2(p.y-e.y,p.x-e.x),locked={x:p.x,y:p.y};
  e.forgeCycle=(e.forgeCycle||0)+1;e.forgeCasts=(e.forgeCasts||0)+1;stats.casts++;
  if(d.pattern==='trap')warn(e,p,w,'circle',{x:locked.x,y:locked.y,r:elite?43:34,dur:.9},()=>{if(window.__AZ_TRAP237){window.__AZ_TRAP237.plant(e,w,locked.x,locked.y,elite);return}const sc=G.sc,pp=sc?.player,r=elite?43:34;FX.ring(locked.x,locked.y,r,col,.38,2);if(pp&&dist(pp,locked)<r+pp.r&&pp.dashT<=0){pp.tangleT=Math.max(pp.tangleT||0,1.8);pp.hurt(e.dmg*.7,locked.x,locked.y)}for(let i=0;i<6;i++)bullet(w,locked.x,locked.y,i*TAU/6,88,e.dmg*.24,col,{tangle:.5,big:false})});
  else if(d.pattern==='venom')warn(e,p,w,'line',{a:aim,len:190,w:24,dur:.72},()=>fireFan(e,p,w,elite?11:7,elite?1.45:1.02,152,e.dmg?0.42:.42,col,{venom:elite?1.7:1.15}));
  else if(d.pattern==='blast')warn(e,p,w,'circle',{r:elite?62:49,dur:.88},()=>ring(e,w,elite?18:12,112,.36,col,{venom:.65}));
  else if(d.pattern==='shield')warn(e,p,w,'line',{a:aim,len:170,w:31,dur:.82},()=>{e.forgeGuard=elite?3.2:2.1;fireFan(e,p,w,elite?7:5,.44,174,.43,col,{r:3.1});FX.ring(e.x,e.y,32,col,.42,3)});
  else if(d.pattern==='blink')warn(e,p,w,'circle',{x:locked.x,y:locked.y,r:30,dur:.92},()=>{const a=Math.atan2(e.y-locked.y,e.x-locked.x),sc=G.sc;e.x=cap(locked.x+Math.cos(a)*32,32,W-32);e.y=cap(locked.y+Math.sin(a)*25,42,H-32);sc?.world?.constrain?.(e);FX.burst(e.x,e.y,9,[col,'#fff'],70,.35,2);fireFan(e,p,w,elite?9:5,.92,145,.38,col,{tangle:.65})});
  else if(d.pattern==='thorn')warn(e,p,w,'circle',{r:elite?61:50,dur:.76},()=>ring(e,w,elite?20:14,126,.34,col,{venom:.7}));
  else if(d.pattern==='leech')warn(e,p,w,'line',{a:aim,len:205,w:22,dur:.8},()=>{fireFan(e,p,w,elite?7:5,.28,202,.47,col,{venom:1.15,r:3});e.hp=Math.min(e.maxhp,e.hp+e.maxhp*(elite?.11:.06));FX.ring(e.x,e.y,27,col,.3,2)});
  else warn(e,p,w,'circle',{r:elite?65:52,dur:.9},()=>{ring(e,w,elite?16:10,108,.31,col,{tangle:.4});const sc=G.sc;if(sc?.world===w&&w.enemies.length<(sc.cap||50)-2){for(let i=0;i<(elite?2:1);i++){const a=i*Math.PI+aim+Math.PI,x=e.x+Math.cos(a)*25,y=e.y+Math.sin(a)*18,ally=sc.spawnEnemy(typeId(d.id,'scout'),x,y);if(ally)ally.spawnT=.75}}});
  return true;
 }
 function forgeAI(e,dt,p,w){
  if(e.forgeGuard>0)e.forgeGuard=Math.max(0,e.forgeGuard-dt);
  if(e.state==='forge_warn'){e.st-=dt;e.lunge=.45;if(e.st<=0){e.state='chase';e.st=0;e.forgeCD=e.D.forgeRole==='champion'?3.2:4.8}return}
  const d=dist(e,p),role=e.D.forgeRole;e.forgeCD=(e.forgeCD??(1.8+e.x%2))-dt;
  if(e.forgeCD<=0&&d<235&&w.tele.filter(t=>t.forge160).length<9){forcePattern(e,p,w);return}
  const ideal=e.D.forgePattern==='venom'||e.D.forgePattern==='swarm'?105:e.D.forgePattern==='blast'||e.D.forgePattern==='thorn'?62:38;
  if(d>ideal+18)e.steer(dt,p.x,p.y,e.spd*(role==='scout'?.95:.75));else if(d<ideal-14)e.steer(dt,e.x-(p.x-e.x),e.y-(p.y-e.y),e.spd*.7);else e.face+=angDiff(e.face,Math.atan2(p.y-e.y,p.x-e.x))*Math.min(1,dt*5);
  if(d<e.r+p.r+3)e.melee(dt,p,e.r+p.r+3,e.spd*.8);
 }
 for(const d of manifests){const result=register(d);if(!result.ok)throw new Error(`colony forge registration failed: ${d.id} ${result.error}`)}

 function candidates(campaign,layer){return[...catalog.values()].filter(d=>d.regions.includes(campaignKey(campaign))&&layer>=2)}
 function pickColony(campaign,layer,seed){const list=candidates(campaign,layer);if(!list.length)return null;const rng=mulberry32(((seed|0)^0x16c0109^(layer*7919))|0),total=list.reduce((n,d)=>n+d.rarity,0),roll=rng()*total;let sum=0;for(const d of list){sum+=d.rarity;if(roll<=sum)return d}return list[list.length-1]}
 function spawnSquad(s,node,forced=null){
  const d=forced?(typeof forced==='string'?catalog.get(forced):forced):pickColony(s.campaign,node.layer,node.seed);if(!d||!s.world||s.world.enemies.length>(s.cap||52)-4)return[];
  const rng=mulberry32(((node.seed|0)^0x5a16b0a)|0),roles=node.layer>=5?['scout','specialist','champion']:node.layer>=3?['scout','specialist','specialist']:['scout','specialist'],made=[];
  for(let i=0;i<roles.length;i++){const edge=s.world.randomEdge(.76),x=cap(edge.x+(rng()-.5)*20,24,W-24),y=cap(edge.y+(rng()-.5)*16,34,H-26),e=s.spawnEnemy(typeId(d.id,roles[i]),x,y);if(e){e.spawnT=Math.max(e.spawnT||0,.75+i*.08);made.push(e)}}
  if(made.length){stats.spawnedSquads++;stats.spawnedUnits+=made.length;HUD.say(`희귀 원정군 · ${d.name}`,d.color,`${d.note} · ${d.genus}`)}return made;
 }
 const enterNode0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts={}){const out=enterNode0.apply(this,arguments);if(!opts.resume&&!this.training&&['combat','elite'].includes(n?.type)&&n.layer>=2){const rng=mulberry32(((n.seed|0)^0x716f04)|0),chance=.24+n.layer*.035;if(rng()<chance){spawnSquad(this,n);this.snapshot?.('entry')}}return out};
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d){const a=arguments[1];if(this.D?.forgePattern==='shield'&&this.forgeGuard>0&&Number.isFinite(a)&&Math.abs(angDiff(this.face,a+Math.PI))<.94){d*=.38;FX.ring(this.x,this.y,this.r+7,catalog.get(this.D.forgeColony)?.color||'#bfffd0',.18,1)}return hurt0.call(this,d,...Array.prototype.slice.call(arguments,1))};
 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){draw0.apply(this,arguments);if(!this.D?.forgeColony||this.dead)return;const d=catalog.get(this.D.forgeColony),role=this.D.forgeRole,mark=role==='champion'?3:role==='specialist'?2:1;
  c.save();c.fillStyle=d.pale;c.globalAlpha=.85;for(let i=0;i<mark;i++)c.fillRect(Math.round(this.x-4+i*4),Math.round(this.y-this.r-13),2,2);if(this.forgeGuard>0){c.strokeStyle=d.color;c.globalAlpha=.65;c.beginPath();c.ellipse(this.x,this.y,this.r+7,(this.r+7)*.7,0,0,TAU);c.stroke()}c.restore();stats.draws++};
 const restore0=RunState.restore;
 RunState.restore=function(s,data){const ok=restore0.call(this,s,data);if(ok){for(const e of s.world.enemies)if(e.D?.forgeColony){stats.restored++;if(e.state==='forge_warn'){e.state='chase';e.st=0;e.forgeCD=Math.max(e.forgeCD||0,1.1)}}}return ok};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_COLONY_FORGE160={version:VERSION,ROLES,ROLE,PATTERNS,manifests,catalog,types,stats,validate,register,typeId,candidates,pickColony,spawnSquad,forcePattern};
})();
