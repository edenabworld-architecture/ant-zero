#!/usr/bin/env python3
"""v30.43 actual shipping scripts/assets, Chromium integration + no surrogate art.
No claim of Windows long-run manual completion is made.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, re, base64
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'PLAY_ANT_ZERO_DIRECTIONAL.html').read_text(encoding='utf8')
images=list((ROOT/'assets/ant_art_v90').rglob('*.png'))
images+=list((ROOT/'assets/player').rglob('*.png'))[:128]
images+=list((ROOT/'assets/caves').rglob('*.png'))
images+=list((ROOT/'assets/ecology_v334').rglob('*.png'))
paths={str(f.relative_to(ROOT)).replace('\\','/'):'data:image/png;base64,'+base64.b64encode(f.read_bytes()).decode() for f in images}
bridge='''<script>window.__AZ_IMG_INLINED=%s;
{const BaseImage=window.Image;const setter=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
window.Image=function(...args){const im=new BaseImage(...args);Object.defineProperty(im,'src',{configurable:true,get(){return setter.get.call(im)},set(v){setter.set.call(im,window.__AZ_IMG_INLINED[v]||v)}});return im};window.Image.prototype=BaseImage.prototype;}
</script>'''%json.dumps(paths)
html=html.replace('<script>window.__AZ_BOOT_ERRORS',bridge+'\n<script>window.__AZ_BOOT_ERRORS',1)
html=re.sub(r'<script src="(modules/[^"]+\.js)"></script>',lambda m:'<script>\n'+(ROOT/m.group(1)).read_text('utf8').replace('</script>',r'<\/script>')+'\n</script>',html)
html=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',html)
result={'version':'30.43','passed':False,'checks':{},'failures':[],'pageErrors':[]}
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
  page=browser.new_page(viewport={'width':1280,'height':720},device_scale_factor=1)
  page.on('pageerror',lambda e:result['pageErrors'].append(str(e)))
  page.evaluate('''()=>{const db=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>db.has(String(k))?db.get(String(k)):null,setItem:(k,v)=>db.set(String(k),String(v)),removeItem:k=>db.delete(String(k)),clear:()=>db.clear(),key:i=>[...db.keys()][i]||null,get length(){return db.size}}})}''')
  page.set_content(html,wait_until='domcontentloaded',timeout=90000)
  page.wait_for_function('window.__AZ_ANATOMY_REHAB343&&window.AZ&&typeof Save!=="undefined"&&Save.data',timeout=90000)
  run=page.evaluate('''()=>{
   const A=window.__AZ_ANATOMY335,R=window.__AZ_ANATOMY_REHAB343;
   const results={checks:{},failures:[],details:{}},ck=(k,ok,extra='')=>{results.checks[k]=!!ok;if(!ok)results.failures.push(k+': '+JSON.stringify(extra).slice(0,450))};
   const fresh=()=>{const sc=new RunScene({training:false,weapon:'jaw',hard:false,contract:'none',seed:343001});sc.enter();UI.close();sc.world.enemies=[];sc.spawnT=1e9;sc.reinT=1e9;return sc};
   const s=fresh(),p=s.player,z=A.ensure(p);
   ck('boot_version',window.AZ.version.includes('30.43'),window.AZ.version);
   ck('parts_7',A.keys.length===7&&R.keys.length===7&&R.keys.every(k=>A.state(p,k).hp===100));
   ck('healthy_profile',R.profile(p).operational&&R.profile(p).motion===1);
   ck('art_unchanged',!!window.__AZ_SOURCE_ECO341&&!!window.__AZ_DIRECTIONAL&&!!window.__AZ_CAVE330);
   // Real combat damage, preserving the original target/hit pipeline.
   p.ward=0;p.inv=0;p.dashT=0;p.hp=p.maxhp;p.face=0;s.noHurt=false;
   const firstHp=p.hp,firstHit=z.hits;
   const hit=p.hurt(18,p.x+23,p.y);
   ck('real_hurt',hit===true&&p.hp<firstHp&&z.hits===firstHit+1);
   ck('directional_injury',A.keys.some(k=>z.parts[k].hp<100));
   ck('trauma_registered',R.stats.registeredHits>0&&R.profile(p).shock>0,R.audit(p));
   ck('front_orientation',A.choose(p,p.x+20,p.y,z)===['jaw','head','antenna','thorax','jaw'][z.hits%5]);
   ck('rear_orientation',['abdomen','thorax','legL','legR'].includes(A.choose(p,p.x-20,p.y,z)));
   const hitCount=z.hits,pHp=p.hp;p.inv=1;
   ck('invulnerability_integrity',p.hurt(20,p.x,p.y)===false&&z.hits===hitCount&&p.hp===pHp);
   p.inv=0;p.ward=1;ck('ward_integrity',p.hurt(20,p.x,p.y)===false&&z.hits===hitCount);
   // Exercise every one of seven damaged parts and multiple severity bands.
   for(const k of A.keys){
    z.parts[k].hp=100;z.parts[k].fracture=false;
    for(const hp of [74,47,19,0]){
     z.parts[k].hp=hp;
     const q=A.state(p,k);ck('severity_'+k+'_'+hp,q.hp===hp&&q.t===(hp>=75?0:hp>=48?1:hp>=20?2:3));
    }
    z.parts[k].hp=100;
   }
   z.parts.legL.hp=12;z.parts.legL.fracture=true;
   z.parts.legR.hp=18;z.parts.legR.fracture=true;
   z.parts.jaw.hp=19;z.parts.antenna.hp=22;z.parts.head.hp=31;
   z.parts.thorax.hp=40;z.parts.abdomen.hp=27;z.bleed=8;
   let pr=R.profile(p);ck('fractures_counted',pr.legFractures===2&&pr.severe.length===7,pr);
   ck('movement_debuff',pr.motion<.8&&pr.perks.move<1&&pr.perks.dash>1,pr);
   ck('combat_debuff',pr.perks.atk<1&&pr.perks.damage<1&&pr.perks.defense>1&&pr.perks.healing<1&&pr.perks.range<0);
   const oldStats={spd:p.m.spd,atk:p.m.atk,dashCd:p.m.dashCd,dmg:p.m.dmg,range:p.m.range,crit:p.m.crit};
   const shockBefore=pr.shock;UI.close();p.update(.06,s.world,'run');
   ck('update_stats_restored',Object.entries(oldStats).every(([k,v])=>p.m[k]===v),{before:oldStats,after:p.m});
   ck('trauma_decay',R.profile(p).shock<shockBefore);
   p.attack(s.world);ck('attack_stats_restored',['dmg','range','crit'].every(k=>p.m[k]===oldStats[k]));
   // Medical item restorative healing + quiet room regen produce different effects.
   p.hp=Math.max(1,p.maxhp-70);const beforeJaw=z.parts.jaw.hp,oldTotal=A.keys.reduce((n,k)=>n+z.parts[k].hp,0);
   p.heal(60,false);
   ck('item_heal_integrates',p.hp>p.maxhp-70&&A.keys.reduce((n,k)=>n+z.parts[k].hp,0)>oldTotal&&R.stats.fieldCures>=1,{stats:R.stats});
   const beforeQuiet=A.keys.reduce((n,k)=>n+z.parts[k].hp,0);
   p.hp=Math.max(1,p.maxhp-30);p.heal(20,true);
   ck('quiet_regen_no_free_limb_repair',A.keys.reduce((n,k)=>n+z.parts[k].hp,0)===beforeQuiet);
   // Rest treatment is one ordinary card pick, with fracture reversal.
   const repairedBefore=A.keys.reduce((n,k)=>n+z.parts[k].hp,0);
   s.openRest(()=>{});ck('rest_integrated',UI.modal?.title==='회복 둥지'&&UI.modal.cards[0].desc.includes('골절'));
   UI.modal.onPick(0);
   const repairedAfter=A.keys.reduce((n,k)=>n+z.parts[k].hp,0);
   ck('rest_repairs_anatomy',repairedAfter>repairedBefore&&R.stats.restCures>0,{repairedBefore,repairedAfter});
   ck('rest_stabilizes_shock',R.profile(p).shock===0);
   ck('rest_fracture_physiotherapy',R.stats.fracturePhysio>0&&R.profile(p).legFractures===0);
   // Royal jelly is a paid tissue treatment even if ordinary HP is already full.
   s.resinRun=500;p.hp=p.maxhp;z.parts.head.hp=22;z.bleed=8;
   const jellyBefore=A.keys.reduce((n,k)=>n+z.parts[k].hp,0),oldBalance=s.resinRun,jellyCount=R.stats.jellyCures;
   s.openShopRoom(()=>{});
   const jellyIdx=UI.modal?.cards?.findIndex(x=>x.key==='jelly')??-1;
   ck('shop_jelly_card',jellyIdx>=0&&UI.modal.cards[jellyIdx].desc.includes('신체'));
   if(jellyIdx>=0)UI.modal.onPick(jellyIdx);
   ck('jelly_paid_healing',s.resinRun<oldBalance&&A.keys.reduce((n,k)=>n+z.parts[k].hp,0)>jellyBefore&&R.stats.jellyCures===jellyCount+1,{balance:s.resinRun,head:z.parts.head.hp});
   ck('jelly_bleed_stabilized',z.bleed<8);
   UI.close();
   // Evolution recovery should trigger once and not be repeated on recalc.
   const e=fresh(),ep=e.player,ez=A.ensure(ep);ez.parts.head.hp=10;ez.parts.jaw.hp=28;
   ep.evo=Object.keys(EVO)[0];ep.evoStage=1;const ecBefore=A.stats.evolutionRepairs;
   ep.recalc();ck('first_evolution_cure',A.stats.evolutionRepairs>ecBefore&&ez.parts.head.hp>10,{head:ez.parts.head.hp,stats:A.stats.evolutionRepairs});
   const cured=ez.parts.head.hp,eCount=A.stats.evolutionRepairs;ep.recalc();
   ck('no_evolution_repeat',A.stats.evolutionRepairs===eCount&&ez.parts.head.hp===cured);
   ez.parts.jaw.hp=10;
   const s2=EVO[ep.evo].s2[0];ep.evo2=s2.id;ep.evoStage=2;
   const evo2Before=A.stats.evolutionRepairs;ep.recalc();
   ck('second_evolution_cure',A.stats.evolutionRepairs===evo2Before+1&&ez.parts.jaw.hp>10);
   const evo2Hold=A.stats.evolutionRepairs;ep.recalc();
   ck('second_evolution_once',A.stats.evolutionRepairs===evo2Hold);
   ez.parts.legL.hp=10;
   const s3=EVO[ep.evo].s3[0];ep.evo3=s3.id;ep.evoStage=3;
   const evo3Before=A.stats.evolutionRepairs;ep.recalc();
   ck('third_evolution_cure',A.stats.evolutionRepairs===evo3Before+1&&ez.parts.legL.hp>10);
   const evo3Hold=A.stats.evolutionRepairs;ep.recalc();
   ck('third_evolution_once',A.stats.evolutionRepairs===evo3Hold);
   // Real snapshot and full save data, both room live and parent checkpoint.
   const src=fresh(),sp=src.player,sz=A.ensure(sp);sp.hp=87;
   sz.parts.abdomen.hp=18;sz.parts.legL.hp=10;sz.parts.legL.fracture=true;sz.parts.jaw.hp=41;sz.bleed=7;
   ck('saves_checkpoint',src.snapshot('live')===true);
   const saved=structuredClone(Save.data.run);
   ck('anatomy_checkpoint',saved.p.anatomy335.parts.abdomen.hp===18&&saved.p.anatomy335.parts.legL.fracture);
   ck('anatomy_live',saved.live.anatomy335.parts.jaw.hp===41&&saved.live.anatomy335.bleed===7);
   ck('valid_checkpoint',Save.validRun(saved)===true);
   const re=new RunScene({resume:saved});re.enter();UI.close();
   ck('resumed_checkpoints',A.ensure(re.player).parts.abdomen.hp===18&&A.ensure(re.player).parts.legL.fracture&&A.ensure(re.player).parts.jaw.hp===41);
   ck('resumed_status_ui',R.profile(re.player).legFractures===1&&R.profile(re.player).bleed===7);
   ck('resumed_temporary_shock_not_persistent',R.profile(re.player).shock===0);
   // Revisit and re-capture do not erase injury/regen stats.
   ck('resnapshot',re.snapshot('live')===true&&Save.data.run.p.anatomy335.parts.legL.hp===10);
   const legacy=structuredClone(saved);delete legacy.p.anatomy335;delete legacy.live.anatomy335;
   ck('legacy_save_accepted',Save.validRun(legacy)===true);
   const older=new RunScene({resume:legacy});older.enter();UI.close();
   ck('legacy_fresh_body',A.keys.every(k=>A.state(older.player,k).hp===100));
   const broken=new Player();
   ck('corrupt_safe_rejected',!A.deserialize(broken,{version:1,parts:{}})&&A.keys.every(k=>A.state(broken,k).hp===100));
   // Source-art-backed menu and HUD at actual viewport size, not a mock UI.
   A.show(re);const cv=document.createElement('canvas');cv.width=1280;cv.height=720;const ctx=cv.getContext('2d');
   try{UI.draw(ctx);ck('body_menu_draw',UI.rects.length===1&&R.stats.uiLabels>0)}catch(error){ck('body_menu_draw',false,String(error))}
   UI.close();try{HUD.draw(ctx,re);ck('hud_draw',true)}catch(error){ck('hud_draw',false,String(error))}
   // Revival path: a dead runner is revived exactly once; previous injury persists but is repaired.
   const v=fresh(),vp=v.player,vz=A.ensure(vp);vp.revive=1;v.revived=false;vz.parts.thorax.hp=12;vp.hp=0;v.world.enemies=[];UI.close();
   const revBefore=A.stats.revivalRepairs;
   try{v.update(.018)}catch(err){results.details.revivalError=String(err)}
   ck('revival_survival',v.revived&&vp.hp>0,{revived:v.revived,hp:vp.hp});
   ck('revival_repairs_once',A.stats.revivalRepairs===revBefore+1&&vz.parts.thorax.hp>12,{before:revBefore,after:A.stats.revivalRepairs,hp:vz.parts.thorax.hp});
   // Three real campaigns (distinct colony ecology) share the same anatomy semantics.
   for(const [i,target] of ['thorn_savanna','fungal_ossuary','tideglass_littoral'].entries()){
    UI.close();const t=new RunScene({training:false,target,weapon:'jaw',hard:false,contract:'none',seed:343010+i});t.enter();UI.close();
    ck('colony_'+i+'_body',R.profile(t.player).operational&&t.player.m.spd>0,{target});
    const a=A.ensure(t.player);a.parts.legR.hp=15;a.parts.legR.fracture=true;
    ck('colony_'+i+'_fracture',R.profile(t.player).legFractures===1);
   }
   UI.close();G.sc=s;
   results.details={allChecks:Object.keys(results.checks).length,pass:Object.values(results.checks).filter(Boolean).length,
    v343Stats:{...R.stats},anatomyStats:{...A.stats},bootErrors:(window.__AZ_BOOT_ERRORS||[]).slice(0,7),game:window.AZ.version};
   ck('no_boot_errors',(window.__AZ_BOOT_ERRORS||[]).length===0,results.details.bootErrors);
   return results;
  }''')
  result['checks']=run['checks'];result['failures']=run['failures'];result['details']=run['details'];result['passed']=len(result['failures'])==0 and len(result['pageErrors'])==0
  # Render the original UI at game size with the shipping art intact.
  try: page.screenshot(path=str(ROOT/'tools/VERIFY_V343_ANATOMY_CHROMIUM.png'),full_page=False,timeout=10000)
  except Exception: pass
  browser.close()
finally:
 pass
(ROOT/'tools/VERIFY_V343_LIVE_BROWSER_REPORT.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps({'passed':result['passed'],'passedChecks':sum(result['checks'].values()),'totalChecks':len(result['checks']),
 'failures':result['failures'][:20], 'pageErrors':result['pageErrors'][:10], 'stats':result.get('details',{}).get('v343Stats')},ensure_ascii=False,indent=2))
sys.exit(0 if result['passed'] else 2)
