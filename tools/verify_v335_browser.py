#!/usr/bin/env python3
"""Real Chromium/Canvas v30.35: anatomy, combat, save, restore, therapy, HUD and menu.
The browser loads every production script; game dependencies are not stubbed.
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json, re, base64, sys
BASE=Path(__file__).resolve().parents[1]
html=(BASE/'PLAY_ANT_ZERO_DIRECTIONAL.html').read_text('utf8')
images=list((BASE/'assets/ecology_v334').glob('*.png'))+list((BASE/'assets/ant_art_v90').glob('*/idle.png'))[:30]
paths={str(f.relative_to(BASE)).replace('\\','/'):'data:image/png;base64,'+base64.b64encode(f.read_bytes()).decode() for f in images}
bridge='''<script>window.__AZ_IMG_INLINED=%s;{const BaseImage=window.Image;const setter=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');window.Image=function(...args){const im=new BaseImage(...args);Object.defineProperty(im,'src',{configurable:true,get(){return setter.get.call(im)},set(v){setter.set.call(im,window.__AZ_IMG_INLINED[v]||v)}});return im};window.Image.prototype=BaseImage.prototype;}</script>'''%json.dumps(paths)
html=html.replace('<script>window.__AZ_BOOT_ERRORS',bridge+'\n<script>window.__AZ_BOOT_ERRORS',1)
html=re.sub(r'<script src="(modules/[^\"]+\.js)"></script>',lambda m:'<script>\n'+(BASE/m.group(1)).read_text('utf8').replace('</script>','<\\/script>')+'\n</script>',html)
html=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',html)
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1280,'height':720},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(html,wait_until='domcontentloaded',timeout=120000)
 page.wait_for_function('window.__AZ_ANATOMY335 && window.__AZ_HIT_RENDER334 && window.__AZ_ECOLOGY_ART334',timeout=50000)
 result=page.evaluate('''()=>{
 const A=window.__AZ_ANATOMY335, tests={},fail=[];
 const check=(n,q,msg='')=>{tests[n]=!!q;if(!q)fail.push(n+(msg?': '+msg:''))};
 const s=new RunScene({training:true,weapon:'jaw',hard:false,contract:'none',seed:335711});s.enter();UI.close();
 const p=s.player;check('scene',G.sc===s);check('all_parts',A.keys.length===7&&A.keys.every(k=>A.state(p,k).hp===100));
 const stats0={...A.stats};
 p.ward=0;p.inv=0;p.dashT=0;s.noHurt=false;
 const before=p.hp;const hit=p.hurt(18,p.x+21,p.y);
 check('damage_connected',hit===true&&p.hp<before&&A.ensure(p).hits===1,'hp '+p.hp);
 check('injury_connected',A.keys.some(k=>A.state(p,k).hp<100));
 const wounds=A.ensure(p);wounds.parts.legL.hp=12;wounds.parts.legL.fracture=true;wounds.parts.legR.hp=24;wounds.parts.jaw.hp=19;wounds.parts.antenna.hp=21;wounds.parts.thorax.hp=30;wounds.parts.abdomen.hp=35;wounds.parts.head.hp=28;
 wounds.bleed=8;
 const e=A.effects(p);
 check('combat_debuffs',e.move<1&&e.atk<1&&e.damage<1&&e.range<0&&e.defense>1&&e.healing<1&&e.dash>1,JSON.stringify(e));
 const m={spd:p.m.spd,atk:p.m.atk,dashCd:p.m.dashCd,dmg:p.m.dmg,range:p.m.range,crit:p.m.crit};
 p.update(.03,s.world,'run');
 check('stats_restore_after_update',p.m.spd===m.spd&&p.m.atk===m.atk&&p.m.dashCd===m.dashCd);
 p.attack(s.world);check('stats_restore_after_attack',p.m.dmg===m.dmg&&p.m.range===m.range&&p.m.crit===m.crit);
 const save=A.serialize(p);const v=JSON.stringify(save);const restored=new Player();
 check('save_restore',A.deserialize(restored,JSON.parse(v))&&JSON.stringify(A.serialize(restored))===v);
 check('corrupt_save_safe',!A.deserialize(restored,{version:1,parts:{}})&&A.keys.every(k=>A.state(restored,k).hp===100));
 const state=RunState.capture(s);check('live_capture',state.anatomy335&&state.anatomy335.parts.legL.hp===12);
 A.repair(p,32,'rest');check('wound_treatment',A.ensure(p).parts.legL.hp>12);
 A.deserialize(p,save);const validRest=RunState.restore(s,state);
 check('live_restore',validRest&&A.ensure(p).parts.legL.hp===12,JSON.stringify(A.serialize(p)));
 p.inv=0;p.dashT=0;
 const z=A.ensure(p);z.bleed=5;z.bleedClock=2.47;p.hp=80;p.update(.08,s.world,'run');
 check('bleed_tick',p.hp<=79&&z.bleed<5,'hp '+p.hp+' remaining '+z.bleed);
 s.openRest(()=>{});check('rest_screen',UI.modal?.title==='회복 둥지'&&UI.modal.cards[0].desc.includes('부위'));
 const hp0=A.ensure(p).parts.legL.hp;if(UI.modal?.onPick)UI.modal.onPick(0);
 check('rest_treatment',A.ensure(p).parts.legL.hp>hp0);
 A.show(s);check('anatomy_modal',UI.modal?.type==='anatomy335');
 const screen=document.createElement('canvas');screen.width=1280;screen.height=720;
 const x=screen.getContext('2d');try{UI.draw(x);check('panel_draw',UI.rects?.length===1)}catch(ex){check('panel_draw',false,String(ex))}
 UI.close();try{HUD.draw(x,s);check('hud_draw',true)}catch(ex){check('hud_draw',false,String(ex))}
 UI.open({type:'menu',y0:215,count:()=>6,rows:()=>[{n:'계속 플레이'},{n:'저장'},{n:'관리'},{n:'환경'},{n:'타이틀'},{n:'종료'}],onPick:i=>{}});
 check('menu_item',UI.modal.rows()[4].n.includes('신체 부위')&&UI.modal.count()===7);
 UI.modal.onPick(4);check('menu_opens_panel',UI.modal?.type==='anatomy335');UI.close();
 const audit={game:window.AZ?.version,parts:A.keys,attributes:e,checks:tests,failed:fail,stats:A.stats,errors:window.__AZ_BOOT_ERRORS||[]};
 return audit;
 }''')
 integration=page.evaluate('''()=>{
  const cases={},fail=[];const check=(k,ok)=>{cases[k]=!!ok;if(!ok)fail.push(k)};
  const mem={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=String(v)},removeItem:k=>{delete mem[k]}}});
  UI.close();
  const s=new RunScene({training:false,weapon:'jaw',hard:false,contract:'none',seed:335900});s.enter();UI.close();
  const p=s.player,A=window.__AZ_ANATOMY335;p.hp=84;p.inv=0;p.ward=0;p.dashT=0;
  A.ensure(p).parts.abdomen.hp=17;A.ensure(p).parts.legR.hp=13;A.ensure(p).parts.legR.fracture=true;
  const saved=s.snapshot('live');const record=Save.data.run;
  check('real_snapshot_succeeds',saved===true);
  check('save_contains_parts',record?.p?.anatomy335?.parts?.abdomen?.hp===17);
  check('save_contains_live',record?.live?.anatomy335?.parts?.legR?.hp===13);
  check('save_validRun',Save.validRun(record)===true);
  const raw=Object.values(mem).find(v=>typeof v==='string'&&v.includes('anatomy335'));
  check('persisted_storage',!!raw);
  const old=JSON.parse(JSON.stringify(record));
  const resume=new RunScene({resume:old});resume.enter();UI.close();
  check('resume_player_created',!!resume.player);
  check('restores_body_from_live',A.ensure(resume.player).parts.abdomen.hp===17&&A.ensure(resume.player).parts.legR.fracture===true);
  check('restores_existing_hp',resume.player.hp<=84&&resume.player.hp>0);
  const legacy=JSON.parse(JSON.stringify(record));delete legacy.p.anatomy335;delete legacy.live.anatomy335;
  check('legacy_checkpoint_still_valid',Save.validRun(legacy)===true);
  const oldsc=new RunScene({resume:legacy});oldsc.enter();UI.close();
  check('legacy_fresh_parts',A.keys.every(k=>A.ensure(oldsc.player).parts[k].hp===100));
  return {checks:cases,failed:fail,recordVersion:old.stage,storageKeys:Object.keys(mem),error:window.__AZ_BOOT_ERRORS||[]};
 }''')
 try:
  page.screenshot(path=str(BASE/'tools/VERIFY_V335_ANATOMY_CHROMIUM.png'))
 except Exception:pass
 report={'version':'30.35','pass':not errors and not result['failed'] and not result['errors'] and not integration['failed'] and not integration['error'],'tests':result,'saveIntegration':integration,'pageErrors':errors[:20]}
 (BASE/'tools/VERIFY_V335_CHROMIUM_REPORT.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 print(json.dumps({'pass':report['pass'],'failed':result['failed'],'checks':result['checks'],'pageErrors':errors[:5],'stats':result['stats'],'saveIntegration':integration},ensure_ascii=False,indent=2))
 browser.close()
 if not report['pass']:sys.exit(1)
