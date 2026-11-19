'use strict';
/* ANT//ZERO v28.11 — Expedition Direction System
 * Converts the authoritative seven-room graph into readable risk/reward
 * decisions. No map generation, encounter, reward or difficulty mutation.
 */
(()=>{
 const VERSION='28.11';
 const FONT='Pretendard, "Noto Sans KR", system-ui, sans-serif';
 const C={bg:'#07111b',fg:'#f3e6cc',muted:'#9bb1bb',gold:'#f1bd58',cyan:'#70e5e5',green:'#8ce2a8',red:'#ed7890',line:'#517485'};
 const stats={version:VERSION,mapFrames:0,hudFrames:0,recommendations:0,cardHovers:0,cardPicks:0,
  riskReads:0,resumeReads:0,graphMutations:0,rewardMutations:0};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0));
 const compact=s=>{s=String(s||'');return s.length>34?s.slice(0,33)+'…':s};
 const eligible=s=>s instanceof RunScene&&!s.training&&!!s.map&&!!s.node;
 const roomName={combat:'전투 통로',elite:'정예 둥지',relic:'유물 저장고',rest:'회복 둥지',shop:'상점 둥지',event:'군체 사건',secret:'비밀 수액고',midboss:'수호자 관문',boss:'여왕 관문'};
 const reward={combat:'경험치 · 수액 · DNA 표본',elite:'장비 · 갑각 조각 · DNA',relic:'유물 1개 · 빌드 확장',rest:'체력 회복 · 동료 소생',shop:'유물 · 강화 · 완전 회복 구매',event:'선택형 위험 · 특수 보상',secret:'대량 수액 · 희귀 자원',midboss:'장비 · 갑각 조각 · 대량 DNA',boss:'전선 정복 · 수액 · 갑각 조각'};
 const baseRisk={combat:2,elite:4,relic:0,rest:0,shop:1,event:2,secret:1,midboss:4,boss:5};
 const riskName=['안전','낮음','보통','높음','매우 높음','치명'];
 const riskColor=['#86d9ac','#92d7c8','#e0c078','#e9a56f','#ed7e82','#ff5374'];
 function risk(node,sc){
  let r=baseRisk[node?.type]??2;if(r===0)return 0;
  if(sc?.hard)r++;if(sc?.contract&&sc.contract!=='none')r+=sc.contract==='nightmare'?2:1;
  if((node?.layer||0)>=5&&['combat','elite','midboss','boss'].includes(node?.type))r++;
  const band=window.__AZ_PACING228?.state?.(sc)?.band||0;if(band>0&&node?.type==='combat')r++;
  stats.riskReads++;return clamp(Math.round(r),0,5);
 }
 function milestone(layer){layer=clamp(layer|0,0,6);
  if(layer<3)return `수호자 관문까지 ${3-layer}방`;
  if(layer===3)return '수호자 관문 · 원정 중간점';
  if(layer<6)return `여왕 관문까지 ${6-layer}방`;
  return '최종 목표 · 군체 여왕';
 }
 function stage(layer){return['외곽 정찰','군체 진입','수호자 전초','왕실 수호자','심층 돌파','최종 정비','군체 심장부'][clamp(layer|0,0,6)]}
 function title(node,sc){
  if(!node)return '알 수 없는 경로';const clan=window.__AZ_TARGET200?.COLONIES?.[sc?.target];
  if(node.type==='elite'&&clan?.f&&ENEMY[clan.f+'_elite'])return ENEMY[clan.f+'_elite'].name;
  if(node.type==='midboss'&&sc){const prior=frontGuardianForCampaign(sc.campaign,node.seed),id=window.__AZ_MIDBOSS?.choose?.({midbossFeature:sc.midbossFeature,roomFactionCurve:sc.roomFactionCurve,campaign:sc.campaign},node,prior);if(ENEMY[id]?.name)return ENEMY[id].name}
  if(node.type==='boss')return clan?.ranks?.queen||'THE ZERO QUEEN';
  return roomName[node.type]||node.type;
 }
 function approach(node,sc){
  if(!node)return '';
  if(node.type==='combat')return tacticForRoom(sc?.campaign||'origin',node.layer,node.seed)?.desc||'전술 목표를 유지하며 전열을 정리';
  if(node.type==='elite')return '호위 개체를 분리하고 정예의 공격 예고 뒤 반격';
  if(node.type==='midboss')return '2단계 전환을 대비하고 회복 수단을 보존';
  if(node.type==='boss')return window.__AZ_BOSS_PRESENT2810?.counterOf?.(sc)||'3단계 패턴과 최후 저항에 대비';
  if(node.type==='rest')return '소모된 체력과 쓰러진 동료를 복구';
  if(node.type==='shop')return (sc?.resinRun||0)>=40?'보유 수액으로 즉시 전력 보강 가능':'수액이 부족하면 회복만 검토';
  if(node.type==='relic')return '현재 빌드를 보완할 유물 선택';
  if(node.type==='event')return '결과가 변동되는 선택형 방';
  if(node.type==='secret')return '생태 단서로 개방된 보너스 경로';
  return '';
 }
 function needScore(node,sc){
  const p=sc?.player,hp=p?clamp(p.hp/Math.max(1,p.maxhp),0,1):1,down=(sc?.comps||[]).filter(c=>c.down).length;
  const relics=p?.relics?.length||0,resin=sc?.resinRun||0,equip=p?.equip||{};let score=0,reason='현재 전력에 무난한 경로';
  switch(node.type){
   case 'rest':score=18+(1-hp)*115+down*28;reason=down?`전투불능 동료 ${down}기 · 전열 복구`:`체력 ${Math.round(hp*100)}% · 생존 안정화`;break;
   case 'shop':score=10+(resin>=40?42:0)+(hp<.55?18:0);reason=resin>=40?`수액 ${Math.floor(resin)} · 즉시 구매 가능`:'수액 부족 · 구매 효율 낮음';break;
   case 'relic':score=36+Math.max(0,3-relics)*11;reason=`유물 ${relics}개 · 빌드 확장`;break;
   case 'elite':score=hp>.68?47:14;if(!equip.armor||!equip.gland)score+=18;reason=hp>.68?'전력 양호 · 장비와 갑각 확보':'현재 체력으로는 고위험';break;
   case 'combat':score=31+(hp>.5?10:0);reason='안정 성장 · 경험치와 DNA 확보';break;
   case 'event':score=29;reason='변동 위험을 감수한 특수 선택';break;
   case 'secret':score=72;reason='숨겨진 고효율 보너스 경로';break;
   case 'midboss':score=80;reason='필수 관문 · 2단계 전투 준비';break;
   case 'boss':score=100;reason='최종 목표 · 모든 자원 투입';break;
  }
  if(hp<.35&&!['rest','shop'].includes(node.type))score-=30;
  return{score,reason};
 }
 function recommend(nodes,sc){
  if(!nodes?.length)return null;let best=null;
  for(const node of nodes){const n=needScore(node,sc);if(!best||n.score>best.score)best={node,score:n.score,reason:n.reason}}
  stats.recommendations++;return best;
 }
 function inspect(node,sc){const r=risk(node,sc),n=needScore(node,sc);return{node,title:title(node,sc),risk:r,riskName:riskName[r],riskColor:riskColor[r],reward:reward[node.type]||'전리품',approach:approach(node,sc),reason:n.reason,score:n.score}}
 function directive(sc){
  if(sc.cleared)return '이동 통로에서 E · 다음 경로의 위험과 보상을 비교';
  const n=sc.node;if(n.type==='combat')return sc.tactic?.desc||`적 ${Math.min(sc.roomKills||0,sc.quota||0)}/${sc.quota||0} 처치`;
  if(n.type==='elite')return '호위 분리 · 정예 본체 처치';
  if(n.type==='midboss')return window.__AZ_BOSS_PRESENT2810?.counterOf?.(sc)||'수호자 2단계 전환 대비';
  if(n.type==='boss')return window.__AZ_BOSS_PRESENT2810?.counterOf?.(sc)||'여왕의 3단계 패턴 돌파';
  return approach(n,sc)||sc.objective?.()||'현재 방 목표 수행';
 }
 function text(g,s,x,y,size=13,col=C.fg,align='left',bold=false){g.font=`${bold?'700 ':'500 '}${size}px ${FONT}`;g.textAlign=align;g.textBaseline='alphabetic';g.fillStyle='rgba(0,0,0,.82)';g.fillText(String(s),x+1,y+2);g.fillStyle=col;g.fillText(String(s),x,y)}
 function fit(g,s,maxW,size=12){s=String(s||'');g.font=`500 ${size}px ${FONT}`;const measure=t=>{const m=typeof g.measureText==='function'?g.measureText(t):null;return Number.isFinite(m?.width)?m.width:t.length*size*.58};if(measure(s)<=maxW)return s;while(s.length>2&&measure(s+'…')>maxW)s=s.slice(0,-1);return s+'…'}
 function panel(g,x,y,w,h,col=C.line,a=.94){g.fillStyle=`rgba(5,13,22,${a})`;g.fillRect(x,y,w,h);g.strokeStyle=col;g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1);g.fillStyle=col;g.fillRect(x,y,4,h)}
 function pips(g,x,y,n,col){for(let i=0;i<5;i++){g.fillStyle=i<n?col:'rgba(130,155,165,.22)';g.fillRect(x+i*10,y,7,3)}}
 function drawHeader(g,m,sc){
  const next=Math.min(6,(m.cur?.layer||0)+1),col=next>=6?C.red:next>=3?C.gold:C.cyan;
  panel(g,378,103,524,42,col,.96);text(g,`작전 단계 ${next+1}/7 · ${stage(next)}`,394,121,13,col,'left',true);text(g,milestone(next),886,121,13,C.fg,'right',true);
  for(let i=0;i<7;i++){g.fillStyle=i<=next?col:'rgba(120,145,155,.22)';g.fillRect(394+i*70,130,60,4)}
 }
 function drawNodeIntel(g,m,sc,nodes,rec){
  const pos=n=>({x:175+n.layer*(930/6),y:n.y});
  for(const n of nodes){const p=pos(n),q=inspect(n,sc),recommended=rec?.node?.id===n.id;
   pips(g,p.x-23,p.y+34,q.risk,q.riskColor);if(recommended){panel(g,p.x-26,p.y-48,52,18,C.gold,.9);text(g,'추천',p.x,p.y-35,10,C.gold,'center',true)}}
 }
 function drawCards(g,m,sc,nodes,rec,ui){
  const count=Math.min(4,nodes.length),gap=12,w=count===1?360:count===2?310:count===3?248:194,total=w*count+gap*(count-1),x0=(1280-total)/2,y=575,h=119,cards=[];
  g.fillStyle='rgba(3,8,14,.96)';g.fillRect(x0-10,y-7,total+20,h+14);
  for(let i=0;i<count;i++){const n=nodes[i],q=inspect(n,sc),sel=ui.sel===i,recommended=rec?.node?.id===n.id,x=x0+i*(w+gap),col=sel?'#ffffff':recommended?C.gold:q.riskColor;
   panel(g,x,y,w,h,col,sel ? .98 : .92);cards.push({x,y,w,h,node:n,index:i});
   text(g,fit(g,`[${i+1}] ${q.title}`,w-112,15),x+14,y+23,15,recommended?C.gold:C.fg,'left',true);
   text(g,recommended?'추천 경로':`위험 ${q.riskName}`,x+w-12,y+22,11,recommended?C.gold:q.riskColor,'right',true);
   pips(g,x+14,y+33,q.risk,q.riskColor);text(g,fit(g,q.reward,w-28,12),x+14,y+57,12,C.cyan,'left',true);
   text(g,fit(g,sel?q.approach:q.reason,w-28,12),x+14,y+79,12,C.muted,'left');
   if(sel){g.fillStyle=col;g.fillRect(x+14,y+h-21,w-28,2);text(g,'ENTER / E · 이 경로 진입',x+w/2,y+h-7,11,C.fg,'center',true)}
  }
  m.__azDirectionCards2811=cards;
 }
 const mapDraw0=UI.draw_map;
 UI.draw_map=function(g,m){const out=mapDraw0.apply(this,arguments),sc=G.sc;if(!eligible(sc)||!m?.reach)return out;
  const nodes=m.reach().slice(0,4),rec=recommend(nodes,sc);g.save();g.globalCompositeOperation='source-over';drawHeader(g,m,sc);drawNodeIntel(g,m,sc,nodes,rec);drawCards(g,m,sc,nodes,rec,this);g.restore();stats.mapFrames++;return out;
 };
 const uiUpdate0=UI.update;
 UI.update=function(dt){const m=this.modal,cards=m?.type==='map'?m.__azDirectionCards2811:null;
  if(cards?.length){let hit=-1;for(let i=0;i<cards.length;i++){const r=cards[i];if(Input.mx>=r.x&&Input.mx<=r.x+r.w&&Input.my>=r.y&&Input.my<=r.y+r.h){hit=i;break}}
   if(hit>=0&&Input.moved&&this.sel!==hit){this.sel=hit;stats.cardHovers++;Sfx.play('click')}
   if(hit>=0&&Input.mclick){const card=cards[hit];this.sel=hit;stats.cardPicks++;if(m.onPick)m.onPick(hit,{...card,node:card.node});return}
  }
  return uiUpdate0.apply(this,arguments);
 };
 const hud0=RunScene.prototype.hud;
 RunScene.prototype.hud=function(g){const out=hud0.apply(this,arguments);if(!eligible(this)||UI.active||(this.layer||0)<2)return out;
  const bossStage=this.__azBoss2810?.stage;if(bossStage&&bossStage!=='active')return out;
  g.save();g.globalCompositeOperation='source-over';panel(g,16,82,278,45,this.node?.type==='boss'?C.red:C.cyan,.9);
  text(g,fit(g,`작전 · ${directive(this)}`,250,12),29,101,12,C.fg,'left',true);text(g,fit(g,`${stage(this.layer)} · ${milestone(this.layer)}`,250,11),29,120,11,C.muted);g.restore();stats.hudFrames++;return out;
 };
 window.__AZ_DIRECTION2811={version:VERSION,stats,eligible,risk,milestone,stage,title,approach,needScore,recommend,inspect,directive,
  current:()=>{const sc=G.sc;if(!eligible(sc))return null;const nodes=(sc.node.next||[]).map(id=>sc.map.byId[id]).filter(Boolean),rec=recommend(nodes,sc);return{layer:sc.layer,stage:stage(sc.layer),milestone:milestone(sc.layer),directive:directive(sc),choices:nodes.map(n=>inspect(n,sc)),recommended:rec?{id:rec.node.id,reason:rec.reason}:null}}};
})();
