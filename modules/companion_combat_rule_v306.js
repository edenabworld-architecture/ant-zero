'use strict';
/* Companion attrition owns the hub-to-expedition injury ledger. The base Companion
 * methods remain authoritative for hit damage, checkpoint HP, down and rescue. */
(()=>{
 if(window.__AZ_COMPANION_RULE306)return;
 if(typeof Companion!=='function'||typeof RunScene!=='function')throw Error('companion attrition requires live combat classes');
 const VERSION='30.6-finite-companion-attrition';
 const stats={fieldHits:0,restored:0,returns:0,replenishments:0};
 const key=c=>Number.isInteger(c?.broodId)?`brood:${c.broodId}`:`role:${c?.role}:${c?.slot}`;
 function clean(raw){const out={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
  for(const [k,v] of Object.entries(raw).slice(0,8))if(/^(brood:\d{1,9}|role:[a-z_]{1,32}:[0-3])$/.test(k)&&v&&Number.isFinite(v.hp)&&Number.isFinite(v.maxHp)&&v.maxHp>0){
   const hp=Math.min(v.maxHp,Math.max(0,v.hp));if(hp<v.maxHp)out[k]={hp,maxHp:v.maxHp,down:v.down===true||hp===0};
  }return out}
 function roster(){if(!Save.data)return{};Save.data.companionInjuries=clean(Save.data.companionInjuries);return Save.data.companionInjuries}
 const def0=Save.def;Save.def=function(){const d=def0.apply(this,arguments);d.companionInjuries={};return d};
 const load0=Save.load;Save.load=function(){const out=load0.apply(this,arguments);if(this.data)this.data.companionInjuries=clean(this.data.companionInjuries);return out};
 function restoreField(sc){const injury=roster();let changed=false;for(const c of sc.comps||[]){const v=injury[key(c)];if(!v)continue;
   c.hp=Math.min(c.maxHp,Math.max(0,Math.round(c.maxHp*v.hp/v.maxHp)));c.down=v.down||c.hp===0;c.downT=c.down?16:0;changed=true;stats.restored++;
  }return changed}
 const enter0=RunScene.prototype.enter;RunScene.prototype.enter=function(){const out=enter0.apply(this,arguments);
  if(!this.training&&!this.o?.resume&&restoreField(this)&&this.snapshot?.('entry')===false)HUD.say('친위 부상 저장 실패','#ff9898',Save.lastError||'출정 체크포인트를 확인하세요');
  // D1.2: the full enter/recalc chain can round valid saved player HP.
  const saved=this.o?.resume,p=this.player;if(saved&&p&&Number.isFinite(p.maxhp)&&p.maxhp>=1){const live=saved.stage==='live'&&saved.live&&saved.live.player;
   const hp=Number.isFinite(live?.hp)?live.hp:saved.p?.hp;if(Number.isFinite(hp))p.hp=Math.min(p.maxhp,Math.max(1,hp));}
  return out};
 const hurt0=Companion.prototype.hurt;Companion.prototype.hurt=function(){const out=hurt0.apply(this,arguments);if(out)stats.fieldHits++;return out};
 const finish0=RunScene.prototype.finish;RunScene.prototype.finish=function(){if(this.training||this.done)return finish0.apply(this,arguments);
  const sc=this,save0=Save.save,before=JSON.stringify(roster());let recorded=false;
  Save.save=function(){if(!recorded){recorded=true;const next={...roster()};for(const c of sc.comps||[]){const k=key(c);if(c.down||c.hp<c.maxHp)next[k]={hp:Math.max(0,c.hp),maxHp:Math.max(1,c.maxHp),down:!!c.down};else delete next[k]}
    Save.data.companionInjuries=clean(next)}const ok=save0.apply(this,arguments);if(!ok)Save.data.companionInjuries=JSON.parse(before);else stats.returns++;return ok};
  try{return finish0.apply(this,arguments)}finally{Save.save=save0}};
 function quote(){const injury=roster(),rows=Object.values(injury);return {count:rows.length,food:rows.reduce((n,v)=>n+(v.down?8:Math.max(1,Math.ceil((1-v.hp/v.maxHp)*4))),0),resin:rows.reduce((n,v)=>n+(v.down?12:0),0)}}
 function replenish(){const q=quote();if(!q.count)return{ok:false,why:'치료할 친위대가 없습니다'};const S=Save.data,stock=S?.hiveOps?.stock;
  if(!stock||Number(stock.food)<q.food||Number(S.resin)<q.resin)return{ok:false,why:`식량 ${q.food} · 수액 ${q.resin} 필요`};
  const before={food:stock.food,resin:S.resin,injuries:JSON.stringify(roster())};stock.food-=q.food;S.resin-=q.resin;S.companionInjuries={};
  if(Save.save()!==true){stock.food=before.food;S.resin=before.resin;S.companionInjuries=JSON.parse(before.injuries);return{ok:false,why:Save.lastError||'저장 실패 · 치료 원복'}}
  stats.replenishments++;return{ok:true,...q}}
 window.__AZ_COMPANION_RULE306=Object.freeze({version:VERSION,stats,roster,quote,replenish,audit:()=>({injuries:roster(),quote:quote()})});
})();
