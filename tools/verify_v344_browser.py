#!/usr/bin/env python3
"""Actual v344 Chromium browser QA: expedition UI, persistent launch, interrupted run,
transaction rollback, 23-colony navigation and source-art preservation.
Uses the real game file and original JS modules; no mock game objects or substituted art.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,json,re,sys,traceback
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'PLAY_ANT_ZERO_DIRECTIONAL.html').read_text(encoding='utf8')
images=list((ROOT/'assets/ant_art_v90').rglob('*.png'))
images+=list((ROOT/'assets/player').rglob('*.png'))[:128]
images+=list((ROOT/'assets/caves').rglob('*.png'))
images+=list((ROOT/'assets/ecology_v334').rglob('*.png'))
assets={str(f.relative_to(ROOT)).replace('\\','/'):'data:image/png;base64,'+base64.b64encode(f.read_bytes()).decode() for f in images}
bridge='''<script>window.__AZ_IMG_INLINED=%s;
{const BaseImage=window.Image;const setter=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
window.Image=function(...args){const im=new BaseImage(...args);Object.defineProperty(im,'src',{configurable:true,get(){return setter.get.call(im)},set(v){setter.set.call(im,window.__AZ_IMG_INLINED[v]||v)}});return im};window.Image.prototype=BaseImage.prototype;}
</script>'''%json.dumps(assets)
html=html.replace('<script>window.__AZ_BOOT_ERRORS',bridge+'\n<script>window.__AZ_BOOT_ERRORS',1)
html=re.sub(r'<script src="(modules/[^\"]+\.js)"></script>',
 lambda m:'<script>\n'+(ROOT/m.group(1)).read_text('utf8').replace('</script>',r'<\/script>')+'\n</script>',html)
html=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',html)
report={'version':'30.44','passed':False,'checks':{},'failures':[],'pageErrors':[],'metadata':{}}
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 page=browser.new_page(viewport={'width':1280,'height':720},device_scale_factor=1)
 page.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
 page.evaluate('''()=>{const db=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>db.has(String(k))?db.get(String(k)):null,setItem:(k,v)=>db.set(String(k),String(v)),removeItem:k=>db.delete(String(k)),clear:()=>db.clear(),key:i=>[...db.keys()][i]||null,get length(){return db.size}}})}''')
 page.set_content(html,wait_until='domcontentloaded',timeout=90000)
 page.wait_for_function('window.__AZ_SORTIE344&&window.AZ&&typeof Save!=="undefined"&&Save.data',timeout=90000)
 result=page.evaluate('''()=>{
  const A=window.__AZ_SORTIE344,checks={},failed=[],meta={},ck=(name,good,detail)=>{checks[name]=!!good;if(!good)failed.push(`${name}: ${JSON.stringify(detail??null).slice(0,400)}`)};
  const original=Save.data;
  const profile=()=>Save.data;
  const reset=()=>{UI.close();Save.data=Save.def();Save.data.hardUnlocked=false;Save.data.run=null;Save.corruptRun=false;};
  const draw=()=>{const c=document.createElement('canvas');c.width=1280;c.height=720;UI.draw(c.getContext('2d'));return UI.rects.map(r=>({off:!!r.off,rect:r}));};
  const click=i=>{draw();UI.pick(i)};
  reset();const hub=new HubScene();hub.enter();UI.close();
  ck('boot',window.AZ.version.includes('30.44')&&A.version.includes('30.44'),window.AZ.version);
  ck('23_colony_source',window.__AZ_TARGET200.keys.length===23);
  ck('no_substituted_pixel_art',A.audit().assetReplacementCount===0&&!!window.__AZ_SOURCE_ECO341);
  hub.interact('entrance');const a=draw();
  ck('entrance_shortcut',UI.modal?.title?.includes('원정 작전실')&&UI.rects.length===5,UI.modal?.title);
  ck('home_4_rows',UI.modal.rows().length===4&&UI.modal.rows().map(r=>r.n).join('|')==='원정 계속|추천 침공|다른 군체|원정 준비');
  ck('resume_disabled_without_checkpoint',!!UI.rects[0].off);
  click(1);draw();const options=A.recommend(),names=UI.modal.rows().slice(0,3);
  ck('three_recommendations',options.length===3&&new Set(options.map(x=>x.id)).size===3&&names.every(x=>x.right==='즉시 출정'));
  ck('recommendation_legal',options.every(x=>window.__AZ_TARGET200.keys.includes(x.id)&&campaignUnlocked(profile(),x.front)),options);
  ck('recommendation_spread',new Set(options.map(x=>x.style)).size===3,options.map(x=>x.style));
  ck('recommendations_max_4_rows',UI.modal.rows().length===3&&UI.rects.length===4);
  // Two menu picks (recommend → one candidate) initiate RunScene with existing source art.
  const picked=options[0];click(0);
  ck('quick_launch_pending',pending instanceof RunScene&&pending.o.target===picked.id&&pending.o.weapon==='jaw'&&pending.o.hard===false,pending?.o);
  ck('quick_launch_atomic_save',profile().nextTarget===picked.id&&profile().nextCampaign===picked.front&&!!localStorage.getItem(Save.primary));
  ck('quick_launch_seed',pending.o.seed===boardSeed(profile()));
  ck('quick_launch_settings_preserved',profile().sortie344.weapon==='jaw'&&profile().sortie344.hard===false);
  const q=pending;pending=null;q.enter();UI.close();
  ck('run_can_enter',q.player&&q.world&&q.target===picked.id&&q.campaign===picked.front,{target:q.target,campaign:q.campaign});
  ck('run_can_checkpoint',q.snapshot('live')===true&&Save.validRun(profile().run));
  const snapshot=structuredClone(profile().run),snapRaw=Save.pack(profile());
  G.sc=hub;UI.close();
  hub.interact('board');draw();ck('board_shortcut',UI.modal?.title?.includes('원정 작전실'));
  click(1);draw();
  ck('checkpoint_recommendation_visible',UI.modal.rows().length===3&&A.qualifiedRun());
  const targetBefore=profile().nextTarget,frontBefore=profile().nextCampaign;
  click(1);draw();
  ck('checkpoint_requires_confirmation',UI.modal?.title?.includes('보존 확인')&&profile().nextTarget===targetBefore&&profile().run===profile().run);
  click(2);draw();
  ck('checkpoint_cancel_preserves_bytes',JSON.stringify(profile().run)===JSON.stringify(snapshot)&&profile().nextTarget===targetBefore);
  ck('checkpoint_cancel_returns_to_home',UI.modal?.title?.includes('원정 작전실'));
  click(0);ck('continue_retains_checkpoint',pending instanceof RunScene&&pending.o.resume===profile().run&&JSON.stringify(profile().run)===JSON.stringify(snapshot));
  pending=null;UI.close();
  // Confirm destructive choice once and never lose permanent currencies.
  profile().resin=1000;profile().shards=13;Save.save();
  A.openRecommended();const rec=A.recommend();click(0);draw();
  ck('explicit_discard_confirm',UI.modal.title.includes('보존 확인'));
  click(1);ck('discard_one_checkpoint',profile().run===null&&profile().resin===1000&&profile().shards===13&&pending instanceof RunScene);
  pending=null;
  // Failing Save.save must roll back every mutated field and not begin gameplay.
  reset();profile().nextTarget='none';profile().nextCampaign='origin';const keep=JSON.stringify(profile());
  const save0=Save.save;Save.save=function(){this.lastError='TEST: quota exceeded';return false};
  A.openRecommended();click(0);
  ck('save_failure_prevents_launch',!(pending instanceof RunScene));
  ck('save_failure_complete_rollback',JSON.stringify(profile())===keep,{expected:keep,actual:profile()});
  ck('save_failure_audited',A.stats.saveFailures>0&&A.stats.rollbacks>0,A.stats);
  Save.save=save0;pending=null;
  // Disabled locked fronts are never used for launch, difficulty remains easy.
  profile().nextCampaign='ancient';A.openRecommended();const f=A.recommend();
  ck('locked_front_fallback',f.every(x=>x.front==='origin'),f);
  A.openPreparation();draw();
  ck('preparation_6_rows',UI.modal.rows().length===5&&UI.rects.length===6);
  ck('hard_disabled',!!UI.rects[1].off);
  // Weapon cycles with verified persistence, hard switch requires earned unlock.
  const beforeWeapon=A.config().weapon;click(0);
  ck('weapon_persist',A.config().weapon==='spit'&&profile().sortie344.weapon==='spit');
  profile().hardUnlocked=true;A.openPreparation();draw();click(1);
  ck('difficulty_persist',A.config().hard&&profile().sortie344.hard===true);
  // Old saves remain compatible with new fields absent.
  delete profile().sortie344;
  ck('old_save_default_settings',A.config().weapon==='jaw'&&A.config().hard===false);
  A.openHome();draw();click(2);draw();
  ck('legacy_picker_23',UI.modal?.type==='az_colony326'&&window.__AZ_PICKER326.vis().length===24,UI.modal?.type);
  const pickerIds=window.__AZ_PICKER326.pageItems();const pickChoice=pickerIds[1];
  click(1);draw();click(pickerIds.length);draw();
  ck('picker_confirm_saves_selection',profile().nextTarget===pickChoice,{selected:profile().nextTarget,expected:pickChoice});
  ck('picker_confirm_returns_home',UI.modal?.title?.includes('원정 작전실'));
  A.openHome();draw();click(2);draw();

  window.__AZ_EXPEDITION_BOARD306.openBoard();draw();
  ck('picker_returns_to_quick_home',UI.modal?.title?.includes('원정 작전실'));
  A.openPreparation();draw();click(2);draw();
  ck('advanced_board_still_available',UI.modal?.type==='expboard'&&UI.rects.length===8,UI.modal?.type);
  click(7);draw();
  ck('advanced_board_back_to_preparation',UI.modal?.title?.includes('원정 준비'));
  // Selected preferences propagate to real RunScene without reselecting a weapon.
  ck('prepared_setting_saved',A.savePrefs({weapon:'ram',hard:true})&&A.config().weapon==='ram'&&A.config().hard===true);
  A.openPreparation();draw();click(4);
  ck('prepared_launch_parameters',pending instanceof RunScene&&pending.o.weapon==='ram'&&pending.o.hard===true&&pending.o.target===profile().nextTarget,
    pending?.o);
  pending=null;
  A.openHome();draw();click(4);
  ck('home_close_does_not_enter_preparation',!UI.active);
  A.openHome();
  // Save a genuine older profile and reload via original Save.load pipeline.
  Save.save();const preserve=Save.pack(profile());Save.load();
  ck('existing_profile_load',!!profile()&&profile().upg&&profile().stats&&window.__AZ_SORTIE344.config().weapon==='ram');
  // Draw actual shipping source UI; do not use a mock renderer.
  const renderCtx=document.createElement('canvas');renderCtx.width=1280;renderCtx.height=720;
  try{A.openRecommended();UI.draw(renderCtx.getContext('2d'));ck('ui_shipping_render',UI.rects.length===4)}
  catch(e){ck('ui_shipping_render',false,String(e))}
  meta.operations={...A.stats};meta.lastLaunch=A.audit().lastLaunch;meta.origBootErrors=(window.__AZ_BOOT_ERRORS||[]).slice(0,10);
  ck('zero_boot_errors',(window.__AZ_BOOT_ERRORS||[]).length===0,meta.origBootErrors);
  UI.close();G.sc=hub;Save.data=original;
  return{checks,failures:failed,metadata:meta};
 }''')
 report['checks']=result['checks'];report['failures']=result['failures'];report['metadata']=result['metadata'];
 report['passed']=not(report['failures'] or report['pageErrors'])
 browser.close()
path=ROOT/'tools/VERIFY_V344_BROWSER.json';path.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print('V344 Browser tests:',len(report['checks']), 'pass:',sum(report['checks'].values()),'failed:',len(report['failures']),'pageErrors:',len(report['pageErrors']))
for x in report['failures'][:40]:print('FAIL',x)
for x in report['pageErrors'][:10]:print('JS ERROR',x)
sys.exit(0 if report['passed'] else 1)
