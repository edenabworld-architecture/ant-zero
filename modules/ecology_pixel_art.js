"use strict";
const AZ_ECO_ART22=(()=>{
 const ids=["abyss", "abyssal_gravecurrent", "ashen_hellforge", "bastion", "blast", "bloom", "dune", "echo", "fungal_ossuary", "gehenna", "geode", "little_fire", "mana_bloom_canopy", "mycel", "raider", "relay", "rime", "royalSeal", "ruin", "rune", "stake", "storm", "tar", "thorn_savanna", "tide", "tideglass_littoral", "venom"],images=new Map(),stats={loaded:0,failed:0,draws:0,misses:0};
 for(const k of ids)for(let f=0;f<2;f++){const im=new Image(),r={im,ready:false};images.set(k+":"+f,r);im.onload=()=>{r.ready=im.naturalWidth===40&&im.naturalHeight===40;stats[r.ready?'loaded':'failed']++};im.onerror=()=>stats.failed++;im.src=`assets/ecology_art22/${k}_${f}.png`;}
 function draw(c,k,x,y,hp=1,size=40){const r=images.get(k+":"+(hp<.55?1:0)),fallback=images.get(k+":0");const a=r?.ready?r:fallback?.ready?fallback:null;if(!a){stats.misses++;return false;}c.save();c.imageSmoothingEnabled=false;c.globalAlpha=1;c.drawImage(a.im,Math.round(x-size/2),Math.round(y-size/2),size,size);c.restore();stats.draws++;return true;}
 function health(c,x,y,hp,w=18){if(hp>=.999)return;const n=Math.max(0,Math.ceil(5*hp));c.save();for(let i=0;i<5;i++){const px=Math.round(x-w/2+i*w/5);c.fillStyle=i<n?(hp<.3?'#d99570':'#b4c99a'):'#42343b';c.fillRect(px,Math.round(y),Math.max(1,Math.floor(w/5)-1),1);}c.restore();}
 return{draw,health,stats,ready:()=>stats.loaded===ids.length*2};
})();
