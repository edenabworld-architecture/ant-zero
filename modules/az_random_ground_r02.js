'use strict';
/* R02 ground only. Existing geography, combat, objects, UI and save format remain authoritative. */
(()=>{
 const names=['soil','sand','mud','gravel','rock','mixed'], images={}, stats={loaded:0,failed:[],draws:0,byTheme:{},last:null};
 let context=null;
 const hash=s=>{let h=2166136261;for(const c of String(s)){h=Math.imul(h^c.charCodeAt(0),16777619)}return h>>>0};
 const themeFor=(colony,layer)=>names[(hash(colony)%names.length+Math.max(0,Math.floor(Number(layer)||0)))%names.length];
 // Seeded selection without repeating the immediate north/west tile.
 const layout=(width,height,seed)=>{const rows=[];for(let y=0;y<Math.ceil(height/128);y++){const row=[];for(let x=0;x<Math.ceil(width/128);x++){const options=[0,1,2,3].filter(v=>v!==row[x-1]&&v!==rows[y-1]?.[x]);row.push(options[hash(`${seed}:${x}:${y}`)%options.length])}rows.push(row)}return rows};
 const prevEnter=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n){const old=context;context=n?.type==='combat'&&!this.training?themeFor(this.target||this.o?.target||this.campaign||'origin',n.layer):null;try{return prevEnter.apply(this,arguments)}finally{context=old}};
 const api=window.__AZ_UI_BG5, oldGround=api.ground;
 api.ground=function(g,kind,seed){const t=context,im=images[t];if(kind!=='combat'||!im?.complete||im.naturalWidth!==512||im.naturalHeight!==128)return oldGround.apply(this,arguments);
  g.save();g.imageSmoothingEnabled=false;
  const rows=layout(g.canvas.width,g.canvas.height,seed);
  rows.forEach((row,iy)=>row.forEach((v,ix)=>{const x=ix*128,y=iy*128,w=Math.min(128,g.canvas.width-x),h=Math.min(128,g.canvas.height-y);g.drawImage(im,v*128,0,w,h,x,y,w,h)}));
  g.restore();stats.draws++;stats.byTheme[t]=(stats.byTheme[t]||0)+1;stats.last={theme:t,kind,seed};return true;
 };
 const beforeBoot=boot;boot=async function(){await Promise.all(names.map(t=>new Promise(resolve=>{let im=images[t]=new Image();im.onload=()=>{stats.loaded++;resolve()};im.onerror=()=>{stats.failed.push(t);resolve()};im.src='assets/az_random_ground_r02/'+t+'_ground.png'})));return beforeBoot.apply(this,arguments)};
 window.__AZ_RANDOM_GROUND_R02={stats,themeFor,layout,withTheme(t,fn){const old=context;context=t;try{return fn()}finally{context=old}},drawPreview(g,t,seed){let old=context;context=t;try{return api.ground(g,'combat',seed)}finally{context=old}}};
})();
