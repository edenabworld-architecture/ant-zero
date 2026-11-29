'use strict';
/* FIX5: Python-authored PNG skin; native terrain, source art, input and data remain authoritative. */
(()=>{
 const stats={loaded:0,failed:[],panels:0,rooms:0,tunnels:0,cards:0,lists:0,results:0,icons:0};
 const terrainKinds=['combat','elite','relic','rest','royal','heart','acid','flood','ancient','boss'];const imgs={},names=['env34_pickups','env34_props',...terrainKinds.flatMap(k=>['env34_'+k+'_objects','env34_'+k+'_wall','env34_'+k+'_ground','env38_'+k+'_rim']),...['acid','flood','rest'].flatMap(k=>[0,1,2].map(i=>'env34_'+k+'_pool_'+i)),...['acid','flood'].flatMap(k=>['env32_'+k+'_ground',...[0,1,2].map(i=>'env32_'+k+'_pool_'+i)]),...['acid','flood','warm'].map(k=>'env32_light_'+k),...terrainKinds.flatMap(k=>['terrain31_'+k,'terrain31_'+k+'_ground']),...['gold','cyan','red','violet','muted'].map(k=>'panel_'+k),...Array.from({length:4},(_,i)=>'floor_'+i),'tunnel_edge',...['heart','resin','jaw','spit','ram','lance','exit','shop','attack','objective'].map(k=>'icon_'+k)];
 function ready(k){const im=imgs[k];return im?.complete&&im.naturalWidth>0?im:null}
 function load(){if(typeof Image!=='function')return Promise.resolve();return Promise.all(names.map(k=>new Promise(resolve=>{const im=imgs[k]=new Image();let done=false;const finish=ok=>{if(done)return;done=true;ok?stats.loaded++:stats.failed.push(k);resolve()};im.onload=()=>finish(true);im.onerror=()=>finish(false);im.src=k.startsWith('env38_')?'assets/art_fix38/terrain/'+k.slice(6)+'.png':/^env34_[a-z]+_ground$/.test(k)?'assets/art_fix38/terrain/'+k.slice(6)+'.png':(k==='env34_props'||k==='env34_pickups'||/^env34_[a-z]+_objects$/.test(k))?'assets/art_fix37/environment/'+k.slice(6)+'.png':k.startsWith('env34_')?'assets/art_fix34/environment/'+k.slice(6)+'.png':k.startsWith('env32_')?'assets/art_fix32/environment/'+k.slice(6)+'.png':k.startsWith('terrain31_')?'assets/art_fix31/terrain/'+k.slice(10)+'.png':'assets/ui_bg_fix5/'+k+'.png';if(im.complete&&im.naturalWidth)finish(true);setTimeout(()=>finish(!!im.naturalWidth),2500)})))}
 function tint(ac){const s=String(ac||'').toLowerCase();if(/^#[0-9a-f]{6}$/.test(s)){const r=parseInt(s.slice(1,3),16),g=parseInt(s.slice(3,5),16),b=parseInt(s.slice(5,7),16);if(Math.max(r,g,b)<100)return'muted';if(r>g*1.3&&r>b*1.13&&g<135)return'red';if(b>r*1.15&&b>g*1.15)return'violet';if(g>r*1.1||b>r*1.12)return'cyan'}return'gold'}
 function frame(g,x,y,w,h,o={}){const im=ready('panel_'+tint(o.bd));if(!im||w<12||h<12)return false;
  x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);const z=Math.min(14,Math.floor(w/2),Math.floor(h/2));const a=[0,8,16,24],X=[x,x+z,x+w-z,x+w],Y=[y,y+z,y+h-z,y+h];
  g.save();g.imageSmoothingEnabled=false;for(let j=0;j<3;j++)for(let i=0;i<3;i++){if(X[i+1]>X[i]&&Y[j+1]>Y[j])g.drawImage(im,a[i],a[j],8,8,X[i],Y[j],X[i+1]-X[i],Y[j+1]-Y[j])}
  if(o.f1){g.fillStyle=o.f1;g.globalAlpha*=.24;g.fillRect(x+z,y+z,w-2*z,h-2*z)}g.restore();stats.panels++;return true;
 }
 const box0=box;box=function(g,x,y,w,h,o={}){if(!frame(g,x,y,w,h,o))return box0.apply(this,arguments)};
 function icon(g,k,x,y,s=24){const im=ready('icon_'+k);if(!im)return false;g.save();g.imageSmoothingEnabled=false;g.drawImage(im,Math.round(x),Math.round(y),s,s);g.restore();stats.icons++;return true}
 const rune0=rune;rune=function(k,c){const im=ready('icon_'+k);return im||rune0.apply(this,arguments)};
 // Retain original room artwork and props. Ground treatment is bounded to native walkable space.
 const room0=genRoom;genRoom=function(kind,seed){const r=room0.apply(this,arguments);if(!r?.bg||typeof r.inside!=='function'||!ready('floor_0')||ready('env34_'+kind+'_ground'))return r;
  const g=r.bg.getContext('2d');g.save();g.imageSmoothingEnabled=false;for(let y=16;y<r.bg.height-32;y+=32)for(let x=16;x<r.bg.width-32;x+=32){if(!r.inside(x+16,y+16,24)||!r.inside(x,y,3)||!r.inside(x+31,y+31,3))continue;const im=ready('floor_'+(((x*31+y*17+(seed|0))>>>5)&3));if(im)g.drawImage(im,x,y)}g.restore();stats.rooms++;return r;
 };
 function ground(g,kind,seed){const im=ready('env34_'+kind+'_ground')||ready('env32_'+kind+'_ground')||ready('terrain31_'+kind+'_ground');if(!im)return false;g.save();g.imageSmoothingEnabled=false;for(let y=0;y<g.canvas.height;y+=128)for(let x=0;x<g.canvas.width;x+=128){const v=((Math.imul(x+1,73)^Math.imul(y+1,131)^(seed|0))>>>7)&3;const w=Math.min(128,g.canvas.width-x),h=Math.min(128,g.canvas.height-y);g.drawImage(im,v*128,0,w,h,x,y,w,h)}g.restore();stats.grounds=(stats.grounds||0)+1;return true;}
 // Native pixel objects share the room seed, never the gameplay RNG.
 function object(g,kind,name,x,y,size){const im=ready('env34_'+kind+'_objects'),row=['rock','decor','resin','husk','egg'].indexOf(name);if(!im||row<0)return false;const v=((Math.round(x)*31+Math.round(y)*17)>>>0)%3;const w=Math.round(size),h=w;g.save();g.imageSmoothingEnabled=false;g.drawImage(im,v*44,row*44,44,44,Math.round(x-w/2),Math.round(y-h/2),w,h);g.restore();stats.objects33=(stats.objects33||0)+1;return true;}
 function rim(g,kind,poly){const detail=ready('env38_'+kind+'_rim'),im=detail||ready('env34_'+kind+'_objects');if(!im)return false;g.save();g.imageSmoothingEnabled=false;g.globalAlpha*=.88;let carry=0,j=0;for(let i=0;i<poly.length;i++){const [x,y]=poly[i],[ex,ey]=poly[(i+1)%poly.length],d=Math.hypot(ex-x,ey-y);if(!d)continue;while(carry<d){const a=carry/d,px=x+(ex-x)*a,py=y+(ey-y)*a,v=detail?((j*5+i*3)&7):j%3,sz=[31,22,38,26,33,20,28,35][j%8];g.drawImage(im,v*44,0,44,44,Math.round(px-sz/2),Math.round(py-sz/2),sz,sz);carry+=Math.round(sz*.53);j++;}carry-=d}g.restore();return true;}
 // Pixel-authored liquid shoreline. Exact native hazard radius is unchanged.
 function pool(g,kind,x,y,r){const v=((Math.round(x)*31+Math.round(y)*17)>>>0)%3,im=ready('env34_'+kind+'_pool_'+v)||ready('env32_'+kind+'_pool_'+v);if(!im)return false;
  const w=Math.round(2*r+14),h=Math.round(1.85*r+8);g.save();g.imageSmoothingEnabled=false;g.drawImage(im,Math.round(x-w/2),Math.round(y-h/2),w,h);g.restore();stats.pools32=(stats.pools32||0)+1;return true;}
 // At most three separated pools of diffuse wall light per room; baked once, not per frame.
 function pickup(g,k,x,y,s,accent){const im=ready('env34_pickups'),i=['resin','xp','dna','shard','brood','heal','exloot'].indexOf(k);if(!im||i<0)return false;g.save();g.imageSmoothingEnabled=false;g.drawImage(im,i*44,0,44,44,Math.round(x-s/2),Math.round(y-s/2),s,s);if(typeof accent==='string'&&/^#[0-9a-f]{6}$/i.test(accent)){g.fillStyle=accent;const px=Math.round(x),py=Math.round(y-s*.32);g.fillRect(px-1,py,3,1);g.fillRect(px,py-1,1,3)}g.restore();return true;}
 function roomLight(g,kind,lights,clip){const im=ready('env32_light_'+(['acid','flood'].includes(kind)?kind:'warm'));if(!im||kind==='hub')return;
  const selected=[];for(const l of lights){if(selected.length===3)break;if(selected.some(p=>Math.hypot(p.x-l.x,p.y-l.y)<165))continue;selected.push(l)}
  g.save();clip();g.clip();g.imageSmoothingEnabled=false;for(const l of selected){g.drawImage(im,Math.round(l.x-64),Math.round(l.y-48));}g.restore();stats.lights32=(stats.lights32||0)+selected.length;}
 function tunnel(g,path,kind){const newWall=ready('env34_'+kind+'_wall'),native=newWall||ready('terrain31_'+kind);
  if(kind==='combat'&&typeof path.visualAt==='function'&&window.__AZ_WALL_R04?.renderCorridor){
   const horizontal=path.orientation==='horizontal',length=horizontal?path.x1-path.x0:path.y1-path.y0,start=horizontal?path.x0:path.y0,poly=[];
   for(let u=0;u<=length;u+=8){const a=Math.min(u,length),v=path.visualAt(a);poly.push(horizontal?[start+a,v.center-v.half]:[v.center-v.half,start+a])}
   for(let u=length;u>=0;u-=8){const v=path.visualAt(u);poly.push(horizontal?[start+u,v.center+v.half]:[v.center+v.half,start+u])}
   const mouth=horizontal?68:76;
   g.save();g.beginPath();if(horizontal)g.rect(path.x0+mouth,path.y0-48,length-mouth*2,192);else g.rect(path.x0-48,path.y0+mouth,206,length-mouth-48);g.clip();
   const started=performance.now(),painted=window.__AZ_WALL_R04.renderCorridor(g,poly);g.restore();
   stats.s3CorridorBuildMs=(stats.s3CorridorBuildMs||0)+(performance.now()-started);
   if(painted){stats.tunnels++;stats.s3CorridorR04=(stats.s3CorridorR04||0)+1;return true}
  }
  if(native){
  const horizontal=path.orientation==='horizontal',length=horizontal?path.x1-path.x0:path.y1-path.y0;
  if(typeof path.visualAt==='function'){
   g.save();g.imageSmoothingEnabled=false;
   for(let u=18;u<length-18;u+=12){
    const v=path.visualAt(u),span=Math.min(12,length-18-u),h=newWall?24:18,row=((Math.abs((path.x0+path.y0+u*3)|0)>>3)%3)*h;
    g.globalAlpha=Math.min(1,(u-18)/14,(length-18-u)/14);
    for(const sign of [-1,1]){
     const edge=v.center+sign*v.half;
     if(horizontal)g.drawImage(native,0,row,span,h,path.x0+u,Math.round(edge-h/2),span,h);
     else{g.save();g.translate(Math.round(edge),path.y0+u);g.rotate(Math.PI/2);g.drawImage(native,0,row,span,h,0,-h/2,span,h);g.restore()}
    }
   }
   g.restore();stats.tunnels++;return true;
  }
  const sides=horizontal?[[path.x0,path.y0,0],[path.x1,path.y1,Math.PI]]:[[path.x0,path.y1,-Math.PI/2],[path.x1,path.y0,Math.PI/2]];
  for(const [x,y,a] of sides){g.save();g.translate(Math.round(x),Math.round(y));g.rotate(a);g.imageSmoothingEnabled=false;for(let u=0;u<length;u+=96){const w=Math.min(96,length-u),h=newWall?24:18,row=((Math.abs((x+y+u*3)|0)>>3)%3)*h;g.drawImage(native,0,row,w,h,u,-h/2,w,h)}g.restore()}stats.tunnels++;return true;
 }const im=ready('tunnel_edge');if(!im)return;const h=path.orientation==='horizontal';g.save();g.imageSmoothingEnabled=false;g.globalAlpha=.62;
  if(h){for(let x=path.x0;x<path.x1;x+=32){const w=Math.min(32,path.x1-x);g.drawImage(im,0,0,w,8,x,path.y0-6,w,8);g.drawImage(im,0,0,w,8,x,path.y1-2,w,8)}}
  else {for(let y=path.y0;y<path.y1;y+=32){const w=Math.min(32,path.y1-y);for(const x of [path.x0+2,path.x1+6]){g.save();g.translate(x,y);g.rotate(Math.PI/2);g.drawImage(im,0,0,w,8,0,0,w,8);g.restore()}}}g.restore();stats.tunnels++;return true;
 }
 // Compact defaults; unabridged source details remain available while Shift is held.
 const detailed=()=>!!(Input.keys.ShiftLeft||Input.keys.ShiftRight);
 function short(s){s=String(s||'').trim();if(!s)return'';if(s.length<=21&&!/[다요][.!]?$/.test(s))return s;
  const bits=s.split(/[·\n;]|[.!?](?=\s|$)/).map(v=>v.trim()).filter(Boolean);
  const numeric=bits.filter(v=>/[+−×%\d]/.test(v)&&v.length<=36).slice(0,3);
  if(numeric.length)return numeric.map(v=>v.replace(/(증가|감소|회복|획득|소모|적용|제공)(?:합니다|한다|됩니다|된다|할 수 있습니다)$/,'$1').replace(/\s*(?:입니다|합니다|됩니다|한다|된다)\.?$/,'')).join(' · ');
  return ''; // do not invent a shorter gameplay claim; complete detail on Shift
 }
 function compactField(m,k,changes){if(typeof m[k]!=='string')return;changes.push([m,k,m[k]]);m[k]=short(m[k])}
 function restore(changes){for(let i=changes.length-1;i>=0;i--){const [obj,k,v]=changes[i];obj[k]=v}}
 function hint(g){T(g,'[Shift] 상세',1250,700,{s:12,a:'right',c:COL.dim,b:false})}
 const cards0=UI.draw_cards;UI.draw_cards=function(g,m){stats.cards++;if(detailed())return cards0.apply(this,arguments);const ch=[];try{compactField(m,'sub',ch);compactField(m,'footer',ch);for(const c of m.cards||[]){const weaponSummary={jaw:'전방 절삭 · 적 탄 제거',spit:'산성 방울 · 복부 손상 시 약화',ram:'돌진 · 탄막 파괴 · 밀치기',lance:'직선 관통 · 좁은 탄막 절단'}[c.key];if(weaponSummary&&c.spr?.startsWith('player')){ch.push([c,'desc',c.desc]);c.desc=weaponSummary}else compactField(c,'desc',ch);compactField(c,'note',ch)}const out=cards0.apply(this,arguments);hint(g);return out}finally{restore(ch)}};
 const list0=UI.draw_list;UI.draw_list=function(g,m){stats.lists++;if(detailed())return list0.apply(this,arguments);const ch=[];try{compactField(m,'line',ch);const old=m.rows;ch.push([m,'rows',old]);m.rows=function(){return old.apply(this,arguments).map(r=>({...r,d:short(r.d)}))};const out=list0.apply(this,arguments);hint(g);return out}finally{restore(ch)}};
 const result0=UI.draw_result;UI.draw_result=function(){stats.results++;return result0.apply(this,arguments)};
 // Flat native-pixel bars; numeric information and fill fraction preserved.
 const bar0=HUD.bar;HUD.bar=function(g,x,y,w,h,k,c1,c2){if(!ready('panel_gold')||w<8||h<3)return bar0.apply(this,arguments);k=clamp(Number(k)||0,0,1);g.save();g.fillStyle='#100c17';g.fillRect(x-2,y-2,w+4,h+4);g.fillStyle='#493b50';g.fillRect(x-1,y-1,w+2,h+2);g.fillStyle='#21182b';g.fillRect(x,y,w,h);const f=Math.round(w*k);if(f>0){g.fillStyle=c2;g.fillRect(x,y,f,h);g.fillStyle=c1;g.fillRect(x,y,f,Math.max(1,Math.round(h*.25)))}g.restore()};
 const boot0=boot;boot=async function(){await load();return boot0.apply(this,arguments)};
 window.__AZ_UI_BG5={stats,frame,icon,tunnel,ground,pool,roomLight,object,rim,pickup,short,ready,detailed};
})();
