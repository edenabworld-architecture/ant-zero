/* ANT//ZERO v25.0 — 본진 화면 통합 정리 (Claude)
 * 목적: 15겹으로 쌓여 있던 HubScene.hud 래퍼를 단일 레이아웃으로 대체하고,
 *       월드 위 일개미/동료의 크기·투명도·수를 통일한다.
 * 클릭 영역(H 본부 429..861×13..96, B 입체도, 저장 버튼)과 단축키는 그대로 유지.
 * 이 모듈은 반드시 다른 모든 모듈 뒤에 로드되어야 한다. */
(()=>{
 'use strict';
 if(window.__AZ_HUB_UNIFY250)return;
 const P={bg:'#0e171d',edge:'#46686a',gold:'#e7bf83',cyan:'#8fdcd1',txt:'#f5e9d5',dim:'#aeb8ad'};
 const stats={frames:0,workersShown:0};
 const API=()=>({
  hq:window.__AZ_HIVE_V41,log:window.__AZ_HIVE_LOGISTICS_V42,cmd:window.__AZ_HIVE_COMMAND140,
  cut:window.__AZ_HIVE_CUTAWAY70,orders:window.__AZ_HIVE_ORDERS_V43
 });
 let HUD_A=.88;
 const slim=(c,x,y,w,h,acc)=>{c.save();c.fillStyle=`rgba(10,16,22,${HUD_A})`;c.fillRect(x,y,w,h);c.strokeStyle=acc||P.edge;c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,h-1);c.restore()};
 const bar=(c,x,y,w,h,k,col)=>{k=Math.max(0,Math.min(1,+k||0));c.fillStyle='#1a2328';c.fillRect(x,y,w,h);c.fillStyle=col;c.fillRect(x,y,Math.round(w*k),h)};
 const t=(c,s,x,y,o)=>T(c,String(s),x,y,Object.assign({b:false},o));

 function hubHud(g){
  const S=Save.data,p=this.player,A=API();
  if(!p)return;
  g.save();
  const nest=!!this._nest;HUD_A=nest?.5:.88;
  const low=p.hp/p.maxhp<.3;
  let lv=0,R={value:0,tier:''},crew='',stock={resin:0,fiber:0,food:0};
  try{lv=A.hq.levels();R=A.cmd.readiness();const st=A.log.state();crew=`${A.log.assigned(st)}/${A.log.crewMax()}`;stock=st.stock}catch(e){}
  let camp=null;try{camp=CAMPAIGNS[campaignKey(S.nextCampaign)]}catch(e){}
  if(nest){
   /* 굴 단면 본진: 지표가 보이도록 얇은 한 줄 HUD (높이 38) */
   slim(g,18,8,330,38,low?'#e65b71':P.gold);
   T(g,'생존자',28,24,{s:13,c:P.gold});t(g,`LV ${p.lvl}`,76,24,{s:12,c:P.dim});
   bar(g,28,29,206,10,p.hp/p.maxhp,low?'#e65b71':'#cb7074');
   T(g,`${Math.ceil(p.hp)}/${Math.ceil(p.maxhp)}`,131,38,{s:10,a:'center',c:'#fff2e8'});
   t(g,`수액 ${S.resin||0}`,244,24,{s:12,c:P.txt});t(g,`갑각 ${S.shards||0}`,244,38,{s:12,c:P.txt});
   slim(g,429,8,432,38,P.cyan);
   T(g,'[H] 본진 4시설',441,25,{s:15,c:P.txt});
   t(g,`시설 ${lv}/9 · 준비도 ${R.value}% · ${R.tier}`,849,25,{s:12,a:'right',c:'#ffd96a'});
   t(g,`일개미 ${crew}  수액 ${stock.resin}  섬유 ${stock.fiber}  식량 ${stock.food}`,441,40,{s:12,c:P.cyan});
   slim(g,880,8,382,38,camp?camp.color:P.edge);
   t(g,'다음 작전',892,24,{s:12,c:P.dim});T(g,camp?camp.short:'-',892,40,{s:15,c:camp?camp.color:P.txt});
   t(g,`친위대 ${(S.loadout||[]).length}`,1250,24,{s:12,a:'right',c:P.txt});
  }else{
  /* ── 1. 좌상단: 플레이어 ── */
  slim(g,18,15,320,76,low?'#e65b71':P.gold);
  T(g,'제0군체 · 군체 생존자',30,38,{s:16,c:P.gold});
  t(g,`LV ${p.lvl}`,326,38,{s:14,a:'right',c:P.dim});
  bar(g,30,46,296,14,p.hp/p.maxhp,low?'#e65b71':'#cb7074');
  T(g,`${Math.ceil(p.hp)} / ${Math.ceil(p.maxhp)}`,178,58,{s:11,a:'center',c:'#fff2e8'});
  bar(g,30,64,296,5,p.xp/(p.xpNext||1),'#8ec7a0');
  t(g,`수액 ${S.resin||0}  ·  갑각 ${S.shards||0}`,30,84,{s:13,c:P.txt});
  /* ── 2. 상단 중앙: 본부 (클릭 영역 429..861×13..96 유지) ── */
  slim(g,429,15,432,76,P.cyan);
  T(g,'[H]  본진 4시설',445,42,{s:21,c:P.txt});
  t(g,`준비도 ${R.value}% · ${R.tier}`,845,42,{s:13,a:'right',c:'#ffd96a'});
  t(g,`시설 ${lv}/9  ·  일개미 ${crew}  ·  수액 ${stock.resin}  섬유 ${stock.fiber}  식량 ${stock.food}`,445,66,{s:14,c:P.cyan});
  t(g,'원정 작전실 · 형질 연구실 · 친위 번식실 · 기록 표본실',445,84,{s:12,c:P.dim});
  /* ── 3. 우상단: 다음 작전 ── */
  slim(g,880,15,382,76,camp?camp.color:P.edge);
  t(g,'다음 작전',894,38,{s:13,c:P.dim});
  T(g,camp?camp.short:'-',894,64,{s:20,c:camp?camp.color:P.txt});
  t(g,`친위대 ${(S.loadout||[]).length}`,1248,38,{s:13,a:'right',c:P.txt});
  }

  /* ── 4. 입체도 버튼 (B) ── */
  const cut=A.cut;
  if(!cut||!cut.state.open){
   const by=nest?52:98;
   slim(g,18,by,150,24,'#75617c');T(g,'[B] 군체 입체도',28,by+17,{s:13,c:'#eed7b5'});
  }

  /* ── 5. 하단 독 — 방 아래를 가리지 않는 한 줄 (y 694~716) ── */
  const keys=[['E','상호작용'],['H','본부'],['G','통치'],['V','진화'],['B','입체도'],['K','저장'],['Esc','메뉴']];
  const wTot=keys.reduce((a,k)=>a+22+k[0].length*8+k[1].length*13+22,0);
  let x=640-wTot/2;
  g.fillStyle='rgba(8,12,18,.72)';g.fillRect(x-12,694,wTot+24,22);
  for(const [k,n] of keys){
   T(g,k,x,710,{s:12,c:P.gold});x+=k.length*8+6;
   t(g,n,x,710,{s:12,c:P.dim});x+=n.length*13+22;
  }

  /* ── 6. 근접 상호작용 안내 (독 위, 방 중앙을 덮지 않음) ── */
  if(this.near){
   const nm=this.near.label||'시설';
   slim(g,640-140,650,280,38,P.gold);
   T(g,nm,640,667,{s:14,a:'center',c:P.txt});
   t(g,this.near.id==='entrance'?'[E] 출정 준비':'[E] 이용 / 대화',640,683,{s:12,a:'center',c:P.gold});
  }
  if(HUD.banner&&HUD.banner.t>0&&!UI.active){
   const b=HUD.banner,by=nest?60:128;slim(g,413,by,454,b.sub?58:38,b.col||P.gold);
   T(g,b.txt,640,by+24,{s:18,a:'center',c:b.col||P.gold});
   if(b.sub)t(g,b.sub,640,by+44,{s:12,a:'center',c:P.dim});
  }
  g.restore();
  try{SaveUX.buttonDraw(g)}catch(e){}
  if(cut&&cut.state.open)cut.draw(g);
  stats.frames++;
 }
 HubScene.prototype.hud=hubHud;

 /* ── 월드: 일개미 수/투명도 통일 ── */
 const render0=HubScene.prototype.render;
 const MAX_SHOWN=4,MAX_LIFE=5;
 HubScene.prototype.render=function(c){
  const w=this.hiveWorkers,l=this.__azHiveLife;
  if(Array.isArray(w))this.hiveWorkers=w.slice(0,MAX_SHOWN);
  if(Array.isArray(l))this.__azHiveLife=l.slice(0,MAX_LIFE);
  stats.workersShown=(this.hiveWorkers||[]).length+(this.__azHiveLife||[]).length;
  try{return render0.apply(this,arguments)}finally{if(w)this.hiveWorkers=w;if(l)this.__azHiveLife=l}
 };

 /* ── 본진 시민 개미: 통일 스프라이트 (16방향 × 2프레임, 런타임 생성, 1px 외곽선, 3톤 셰이딩) ──
  * 기존 Spr.ant 본진용 개미는 역할마다 크기 25~46px / 팔레트가 제각각이고 다리가 분리된 점으로 뭉개졌다.
  * 본진 렌더 중에만 Spr.ant를 교체하며(런 장면·플레이어는 그대로) 역할별 색·체형만 다르게 한다. */
 const PAL={
  worker:{c:['#4a2e1c','#8f5e3a','#d09a64'],k:1.3},
  guard:{c:['#262f46','#52688f','#98b0dc'],k:1.45,plate:1},
  ranged:{c:['#254a30','#4f9060','#a6dc94'],k:1.28,slim:1,sac:1},
  nurse:{c:['#7a6a54','#d6c6a4','#fff2d6'],k:1.3,cross:1},
  soldier:{c:['#4a1c12','#a8452a','#f09064'],k:1.6,jaw:1},
  hero:{c:['#5a3a0c','#d89a2a','#ffe27a'],k:1.5,horn:1}
 };
 const ALIAS={hero:'hero',worker:'worker',soldier:'soldier',npc_nurse:'nurse',c_guard:'guard',c_ranged:'ranged'};
 const roleOf=n=>{if(typeof n!=='string')return null;if(ALIAS[n])return ALIAS[n];
  if(/^c_/.test(n)){let h=0;for(const ch of n)h=(h*31+ch.charCodeAt(0))>>>0;return ['guard','ranged','worker','soldier'][h%4]}return null};
 const cache=new Map(),SZ=44,CX=22;
 const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
 function make(role,dir,frame){
  const key=role+'|'+dir+'|'+frame;let o=cache.get(key);if(o)return o;
  const P=PAL[role],k=P.k,a=dir/16*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);
  const cv=document.createElement('canvas');cv.width=cv.height=SZ;const g=cv.getContext('2d');
  const img=g.createImageData(SZ,SZ),D=img.data,mask=new Uint8Array(SZ*SZ);
  const col=P.c.map(rgb),LINE=[22,15,13],LEG1=[col[1][0]*.62|0,col[1][1]*.62|0,col[1][2]*.62|0],LEG2=[col[2][0]*.8|0,col[2][1]*.8|0,col[2][2]*.8|0];
  const put=(x,y,c)=>{if(x<0||y<0||x>=SZ||y>=SZ)return;const i=(y*SZ+x)*4;D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2];D[i+3]=255};
  const toPx=(lx,ly)=>[Math.round(CX+(lx*ca-ly*sa)*k),Math.round(CX+(lx*sa+ly*ca)*k)];
  const line=(x0,y0,x1,y1,c)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1)*2;let lx=null;for(let i=0;i<=n;i++){const t=i/n,p=toPx(x0+(x1-x0)*t,y0+(y1-y0)*t);if(!lx||lx[0]!==p[0]||lx[1]!==p[1])put(p[0],p[1],c);lx=p}};
  // 다리: 삼각 보행
  const ph=frame%2;
  for(const sd of [-1,1])for(let i=0;i<3;i++){
   const lift=((i+(sd>0?0:1)+ph)%2)?1.3:-.3,rx=-1.2+i*1.7,sx=(i-1)*1.9+lift;
   line(rx,sd*1.4,rx+sx*.55,sd*4.7,LEG1);line(rx+sx*.55,sd*4.7,rx+sx,sd*7,LEG2);
  }
  // 몸 부위
  const gR=P.slim?[3.9,2.3]:[4.4,3.0],hR=P.jaw?[3.0,2.6]:[2.6,2.3];
  const parts=[['g',-6.5,0,gR[0],gR[1]],['p',-2.7,0,1.2,1.0],['t',0.2,0,2.5,2.0],['h',4.3,0,hR[0],hR[1]]];
  const L=[-.55,-.8];
  for(let py=0;py<SZ;py++)for(let px=0;px<SZ;px++){
   const dx=(px+.5-CX)/k,dy=(py+.5-CX)/k,lx=dx*ca+dy*sa,ly=-dx*sa+dy*ca;
   for(const [id,cx,cy,rx,ry] of parts){
    const u=(lx-cx)/rx,v=(ly-cy)/ry,d=u*u+v*v;if(d>1)continue;
    const nx=u*ca-v*sa,ny=u*sa+v*ca,sh=nx*L[0]+ny*L[1]-(d>.62?.15:0);
    let c=sh>.38?col[2]:sh<-.18?col[0]:col[1];
    if(P.plate&&id==='t'&&Math.abs(v)<.5)c=sh>0?col[2]:col[1];
    if(P.cross&&id==='g'&&Math.abs(u)<.28&&Math.abs(v)<.7||P.cross&&id==='g'&&Math.abs(v)<.28&&Math.abs(u)<.7)c=[90,200,120];
    if(P.sac&&id==='g'&&u<-.35&&Math.abs(v)<.5)c=[220,255,150];
    put(px,py,c);mask[py*SZ+px]=1;break;
   }
  }
  // 더듬이 + 큰턱
  line(5.6,-.9,8.4,-3.2,[70,48,36]);line(5.6,.9,8.4,3.2,[70,48,36]);
  if(P.jaw){line(6,-1.4,8.6,-.6,[230,210,180]);line(6,1.4,8.6,.6,[230,210,180])}
  if(P.horn){for(const sd of [-1,1]){line(5.4,sd*1.3,7.6,sd*3.6,[255,226,122]);line(7.6,sd*3.6,10.2,sd*3.8,[255,240,180]);line(7.6,sd*3.6,9.4,sd*5.4,[255,226,122])}}
  // 눈
  {const e=toPx(4.6,-1.1),f=toPx(4.6,1.1);put(e[0],e[1],[250,240,220]);put(f[0],f[1],[250,240,220])}
  // 외곽선 (몸통만)
  const edge=[];for(let y=0;y<SZ;y++)for(let x=0;x<SZ;x++){if(!mask[y*SZ+x])continue;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<SZ&&ny<SZ&&!mask[ny*SZ+nx]&&D[(ny*SZ+nx)*4+3]===0)edge.push([nx,ny])}}
  for(const [x,y] of edge)put(x,y,LINE);
  g.putImageData(img,0,0);o={c:cv,ox:CX,oy:CX+1,__hub250:1};cache.set(key,o);return o;
 }
 const NDIR=16;
 function hubAnt(old){return function(name,angle,frame){
  const r=roleOf(name);if(!r)return old.apply(this,arguments);
  const d=((Math.round((angle||0)/(Math.PI*2)*NDIR)%NDIR)+NDIR)%NDIR;
  return make(r,d,Math.floor(frame||0)&1);
 }}
 function withHubAnts(fn,self,args){const old=Spr.ant;Spr.ant=hubAnt(old);try{return fn.apply(self,args)}finally{Spr.ant=old}}
 for(const m of ['render','drawFront','drawBack']){
  const f=HubScene.prototype[m];if(typeof f!=='function')continue;
  HubScene.prototype[m]=function(){return withHubAnts(f,this,arguments)};
 }
 window.__AZ_HUB_UNIFY250={version:'25.0',stats,maxWorkers:4,maxLife:5,ant:(name,angle,frame)=>{const r=roleOf(name);if(!r)return null;const d=((Math.round((angle||0)/(Math.PI*2)*NDIR)%NDIR)+NDIR)%NDIR;return make(r,d,Math.floor(frame||0)&1)}};
})();
