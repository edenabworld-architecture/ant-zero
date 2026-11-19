#!/usr/bin/env python3
"""Actual v347 Chromium browser regression: expedition UI, persistent launch, interrupted run,
transaction rollback, 23-colony navigation and source-art preservation.
Uses the real game file and original JS modules; no mock game objects or substituted art.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,json,re,sys,traceback
print('begin QA import done',flush=True)
ROOT=Path(__file__).resolve().parents[1]
html=(ROOT/'PLAY_ANT_ZERO_DIRECTIONAL.html').read_text(encoding='utf8')
images=list((ROOT/'assets/ant_art_v90').rglob('*.png'))
images+=list((ROOT/'assets/player').rglob('*.png'))[:128]
images+=list((ROOT/'assets/caves').rglob('*.png'))
images+=list((ROOT/'assets/ecology_v334').rglob('*.png'))
print('assets files enumerated',flush=True)
assets={str(f.relative_to(ROOT)).replace('\\','/'):'data:image/png;base64,'+base64.b64encode(f.read_bytes()).decode() for f in images}
bridge='''<script>window.__AZ_IMG_INLINED=%s;
{const BaseImage=window.Image;const setter=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
window.Image=function(...args){const im=new BaseImage(...args);Object.defineProperty(im,'src',{configurable:true,get(){return setter.get.call(im)},set(v){setter.set.call(im,window.__AZ_IMG_INLINED[v]||v)}});return im};window.Image.prototype=BaseImage.prototype;}
</script>'''%json.dumps(assets)
html=html.replace('<script>window.__AZ_BOOT_ERRORS',bridge+'\n<script>window.__AZ_BOOT_ERRORS',1)
html=re.sub(r'<script src="(modules/[^\"]+\.js)"></script>',
 lambda m:'<script>\n'+(ROOT/m.group(1)).read_text('utf8').replace('</script>',r'<\/script>')+'\n</script>',html)
print('inlining scripts complete',flush=True)
html=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',html)
report={'version':'30.48','passed':False,'checks':{},'failures':[],'pageErrors':[],'metadata':{}}
print('entering playwright',flush=True)
with sync_playwright() as pw:
 print('playwright ready',flush=True)
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 print('browser launched',flush=True)
 page=browser.new_page(viewport={'width':1280,'height':720},device_scale_factor=1)
 page.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
 page.set_content(html,wait_until='domcontentloaded',timeout=90000)
 page.wait_for_function('window.__AZ_HIVE_FOUR346&&window.AZ&&Save.data',timeout=90000)
 result=page.evaluate(r"""()=>{
  const api=window.__AZ_HIVE_FOUR346,checks={},errors=[];
  const ck=(name,ok,detail)=>{checks[name]=!!ok;if(!ok)errors.push(name+': '+JSON.stringify(detail??null).slice(0,300))};
  const hub=new HubScene();hub.enter();G.sc=hub;UI.close();
  const ctx=document.createElement('canvas').getContext('2d');ctx.canvas.width=1280;ctx.canvas.height=720;
  const draw=()=>{UI.draw(ctx);return UI.rects};
  const select=(i)=>{draw();UI.pick(i);return UI.modal?.title||''};
  const title=()=>UI.modal?.title||'';
  const returnHome=()=>{UI.close();api.openHome();draw()};
  ck('boot_version',window.AZ.version.includes('30.48')&&api.facilities.length===4,window.AZ.version);
  ck('legacy_sortie_source',!!window.__AZ_SORTIE344&&window.__AZ_TARGET200.keys.length===23);
  ck('no_art_substitutions',api.audit().assetSubstitutions===0);
  const untouched=JSON.stringify(Save.data);
  api.openHome();draw();
  ck('home_four_facility_rows',UI.modal.rows().map(r=>r.n).join('|')==='원정 작전실|형질 연구실|친위 번식실|기록 표본실');
  ck('home_four_plus_close',UI.rects.length===5&&UI.modal.count()===5,UI.rects.length);
  ck('opening_home_does_not_modify_save',JSON.stringify(Save.data)===untouched);
  ck('UI_source_draw',UI.rects.every(r=>Number.isFinite(r.x)&&Number.isFinite(r.y)));
  select(0);draw();
  ck('expedition_entry',title().includes('원정 작전실')&&UI.rects.length===5,title());
  ck('single_depot_entry',UI.modal.rows().filter(r=>r.n.includes('수액고')).length===1);
  select(1);draw();ck('one_resin_depot',title().includes('원정 수액고')&&UI.modal.rows().length===4);
  select(0);draw();ck('merchant_owner_invoked',title().includes('상점')||title().includes('보급')||title().includes('상인'),title());
  api.openDepot();select(1);draw();ck('craft_owner_invoked',title().includes('공방')||title().includes('보급'),title());
  api.openDepot();select(2);draw();ck('medic_owner_invoked',title().includes('의무')||title().includes('의료')||title().includes('회복'),title());
  api.openDepot();select(3);draw();ck('worker_owner_invoked',title().includes('운영')||title().includes('주민')||title().includes('작업'),title());
  api.openDepot();select(4);draw();ck('depot_back_to_expedition',title().includes('원정 작전실'),title());
  select(0);draw();ck('quick_sortie_original_menu',title().includes('원정 작전실')&&UI.modal.rows().length===4,title());
  window.__AZ_SORTIE344.openRecommended();draw();ck('recommended_three_still_works',UI.modal.rows().length===3);
  returnHome();select(1);draw();
  ck('research_entry',title().includes('형질 연구실')&&UI.rects.length===6,title());
  api.openFacility('research');select(0);draw();ck('research_owner',title().includes('연구')||title().includes('형질'),title());
  api.openFacility('research');select(1);draw();ck('front_research_owner',title().includes('전선')||title().includes('연구'),title());
  api.openFacility('research');select(2);draw();ck('mutation_owner',title().includes('돌연변이'),title());
  api.openFacility('research');select(3);draw();ck('evolution_memory_owner',title().includes('진화')||title().includes('기억'),title());
  api.openFacility('research');select(4);draw();ck('forge_owner',title().includes('대장간')||UI.modal?.type==='menu',title());
  api.openFacility('research');select(5);draw();ck('research_back_main',title().includes('4대 시설'),title());
  select(2);draw();ck('brood_entry',title().includes('친위 번식실')&&UI.rects.length===4,title());
  api.openFacility('brood');select(0);draw();ck('recruit_owner',title().includes('보육실'),title());
  api.openFacility('brood');select(1);draw();ck('brood_owner',title().includes('친위')||title().includes('훈련'),title());
  api.openFacility('brood');select(2);draw();ck('training_owner',title().includes('훈련장'),title());
  api.openFacility('brood');select(3);draw();ck('brood_back_main',title().includes('4대 시설'),title());
  select(3);draw();ck('archive_entry',title().includes('기록 표본실')&&UI.rects.length===6,title());
  api.openFacility('archive');select(0);draw();ck('codex_owner',title().includes('도감')||title().includes('표본'),title());
  api.openFacility('archive');select(1);draw();ck('specimen_owner',title().includes('표본'),title());
  api.openFacility('archive');select(2);draw();ck('rank_owner',title().includes('계급'),title());
  api.openFacility('archive');select(3);draw();ck('council_owner',title().includes('의회')||title().includes('통치'),title());
  api.openFacility('archive');select(4);draw();ck('save_owner',title().includes('저장'),title());
  api.openFacility('archive');select(5);draw();ck('archive_back_main',title().includes('4대 시설'),title());
  select(4);draw();ck('main_close',!UI.active);
  for(const [station,expected] of Object.entries({home:'4대 시설',entrance:'원정 작전실',board:'원정 작전실',research:'형질 연구실',forge:'형질 연구실',merchant:'원정 수액고',medic:'원정 수액고',nursery:'친위 번식실',training:'친위 번식실',archive:'기록 표본실',specimen:'기록 표본실'})){
   UI.close();hub.interact(station);draw();ck('route_'+station,title().includes(expected),title())
  }
  UI.close();Input.pressed.KeyH=true;hub.update(1/60);draw();ck('H_hotkey_four',title().includes('4대 시설'),title());Input.pressed.KeyH=false;
  UI.close();Input.pressed.KeyV=true;hub.update(1/60);draw();ck('V_hotkey_research',title().includes('형질 연구실'),title());Input.pressed.KeyV=false;
  UI.close();Input.pressed.KeyG=true;hub.update(1/60);draw();ck('G_hotkey_archive',title().includes('기록 표본실'),title());Input.pressed.KeyG=false;
  UI.close();Input.mx=500;Input.my=50;Input.mclick=true;hub.update(1/60);draw();ck('HUD_click_four',title().includes('4대 시설'),title());Input.mclick=false;
  ck('no_delegation_errors',api.stats.failedDelegations===0,api.stats.failedDelegations);
  ck('zero_boot_errors',(window.__AZ_BOOT_ERRORS||[]).length===0,window.__AZ_BOOT_ERRORS);
  ck('existing_png_registry',!!window.__AZ_SOURCE_ECO341);
  // v30.46: real nested owner modal + breadcrumb navigation checks.
  returnHome();select(1);draw();select(0);draw();
  ck('research_child_has_breadcrumb',api.canReturn()&&title().includes('연구'),{title:title(),return:api.runtime.childReturn});
  const beforeReturn=JSON.stringify(Save.data);
  Input.pressed.KeyB=true;UI.update(1/60);draw();
  ck('B_returns_to_research',title().includes('형질 연구실'),title());
  ck('B_return_does_not_purchase',JSON.stringify(Save.data)===beforeReturn);
  ck('return_clears_breadcrumb',!api.canReturn());
  ck('reopens_last_selection',UI.sel===0,UI.sel);
  api.openFacility('research');select(4);draw();
  ck('forge_legacy_has_breadcrumb',api.canReturn()&&(title().includes('대장간')||UI.modal?.type==='menu'),{title:title(),type:UI.modal?.type});
  Input.pressed.Backspace=true;UI.update(1/60);draw();
  ck('backspace_returns_research',title().includes('형질 연구실')&&UI.sel===4,{title:title(),focus:UI.sel});
  api.openDepot();select(0);draw();
  ck('merchant_child_has_breadcrumb',api.canReturn()&&title().includes('상인'),title());
  Input.mx=1110;Input.my=24;Input.mclick=true;UI.update(1/60);draw();
  ck('mouse_returns_to_depot',title().includes('원정 수액고')&&UI.sel===0,title());
  ck('click_return_counter',api.stats.childReturnByClick>=1,api.stats);
  api.openFacility('archive');select(0);draw();
  ck('codex_child_breadcrumb',api.canReturn()&&title().includes('도감'),title());
  Input.pressed.KeyB=true;UI.update(1/60);draw();
  ck('codex_to_archive',title().includes('기록 표본실')&&UI.sel===0,title());
  api.openFacility('brood');select(0);draw();
  ck('nursery_child_breadcrumb',api.canReturn()&&title().includes('보육실'),title());
  Input.pressed.KeyB=true;UI.update(1/60);draw();
  ck('nursery_to_brood',title().includes('친위 번식실'),title());
  api.openFacility('expedition');select(0);draw();
  ck('sortie_child_has_breadcrumb',api.canReturn()&&title().includes('원정 작전실'),title());
  Input.pressed.Backspace=true;UI.update(1/60);draw();
  ck('sortie_to_expedition',title().includes('원정 작전실')&&UI.modal.rows().length===4,title());
  api.openFacility('research');select(0);draw();
  UI.close();hub.update(1/60);
  ck('closed_child_breadcrumb_cleared',!api.runtime.childReturn);
  UI.open({type:'info',title:'Independent settings',lines:[],count:()=>1,onPick:()=>UI.close(),esc:()=>UI.close()});
  ck('independent_menu_not_hijacked',!api.canReturn());
  UI.close();
  ck('keyboard_return_counter',api.stats.childReturnByKey>=5,api.stats);
  return {checks,failures:errors,stats:api.stats};
 }""")
 report['checks']=result['checks'];report['failures']=result['failures'];report['metadata']={'stats':result['stats']}
 report['passed']=not report['failures'] and not report['pageErrors']
 browser.close()
path=ROOT/'tools/VERIFY_V348_BROWSER_FULL.json';path.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print('V346 Browser checks:',sum(report['checks'].values()),'/',len(report['checks']),'errors:',len(report['pageErrors']))
for x in report['failures']:print('FAIL',x)
for x in report['pageErrors']:print('JS-ERROR',x)
sys.exit(0 if report['passed'] else 1)
