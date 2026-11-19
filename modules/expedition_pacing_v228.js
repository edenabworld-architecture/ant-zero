'use strict';
/* ANT//ZERO v22.8 — bounded multi-room pacing, visible to the player. */
(function(){
 const VERSION='22.8-expedition-pacing',LIMITS={minimum:.88,maximum:1.08},stats={graded:0,adjusted:0,restored:0};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function norm(v){const q=v&&typeof v==='object'?v:{},recent=Array.isArray(q.recent)?q.recent.slice(-3).map(x=>clamp(Number(x)||0,0,1)):[];return{version:1,recent,band:clamp(Math.round(Number(q.band)||0),-2,2),quota:clamp(Math.round(Number(q.quota)||0),0,500)}}
 function state(sc){if(!sc.__azPacing228)sc.__azPacing228=norm(null);return sc.__azPacing228}
 function evaluate(sc){const s=state(sc),avg=s.recent.reduce((a,b)=>a+b,0)/Math.max(1,s.recent.length);s.band=s.recent.length<2?0:avg<.43?-2:avg<.57?-1:avg>.82?2:avg>.69?1:0;return s.band}
 function record(sc){if(sc.training||sc.node?.type!=='combat'||sc.__azPacingRecorded228===sc.node.id)return false;const s=state(sc),p=sc.player,hp=clamp(p.hp/Math.max(1,p.maxhp),0,1),hits=clamp(sc.roomHits||0,0,50),score=clamp(hp*.45+Math.max(0,1-hits/8)*.55,0,1);s.recent.push(score);s.recent=s.recent.slice(-3);sc.__azPacingRecorded228=sc.node.id;evaluate(sc);stats.graded++;return true}
 const enterNode0=RunScene.prototype.enterNode;RunScene.prototype.enterNode=function(n,o){const out=enterNode0.apply(this,arguments);if(o?.resume||this.training||n?.type!=='combat')return out;const s=state(this),base=this.quota,scale=clamp(1+s.band*.04,LIMITS.minimum,LIMITS.maximum);this.quota=Math.max(1,Math.round(base*scale));s.quota=this.quota;if(s.band){stats.adjusted++;HUD.say(s.band<0?'원정 전열 재정비':'원정 전열 강화',s.band<0?'#90d8c7':'#f2ca83',`다음 전투 목표 ${this.quota}개체 · 최근 전투 성과 반영`)}if(!this.done)this.snapshot('entry');return out};
 const clear0=RunScene.prototype.clearRoom;RunScene.prototype.clearRoom=function(){const was=this.cleared,out=clear0.apply(this,arguments);if(!was&&this.cleared&&record(this)&&!this.won)this.snapshot('live');return out};
 const snapshot0=RunScene.prototype.snapshot;RunScene.prototype.snapshot=function(stage){const ok=snapshot0.apply(this,arguments);if(ok&&Save.data.run){Save.data.run.pacing228=norm(state(this));Save.save()}return ok};
 const capture0=RunState.capture;RunState.capture=function(sc){const q=capture0.apply(this,arguments);q.globals.pacing228=norm(state(sc));return q};
 const restore0=RunState.restore;RunState.restore=function(sc,q){const ok=restore0.apply(this,arguments);if(ok&&q?.globals?.pacing228){sc.__azPacing228=norm(q.globals.pacing228);stats.restored++}return ok};
 const resume0=RunScene.prototype.enterResume;RunScene.prototype.enterResume=function(r){const out=resume0.apply(this,arguments);this.__azPacing228=norm(r?.pacing228||this.__azPacing228);if(r?.stage==='entry'&&this.node?.type==='combat'&&this.__azPacing228.quota)this.quota=this.__azPacing228.quota;return out};
 const hud0=RunScene.prototype.hud;RunScene.prototype.hud=function(c){const out=hud0.apply(this,arguments),s=state(this);if(!UI.active&&this.node?.type==='combat'&&s.recent.length>=2){const name=s.band<0?'재정비':s.band>0?'강화':'균형';T(c,`전열 ${name} · 최근 ${s.recent.length}전`,786,180,{s:12,c:s.band<0?'#90d8c7':s.band>0?'#f2ca83':'#c8d4d3',b:false})}return out};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_PACING228={version:VERSION,stats,limits:LIMITS,norm,state,evaluate,record};
})();
