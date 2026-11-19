#!/usr/bin/env python3
"""Browser integration of spatial hub routes, real pixel-mask physics and E interactions."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,json,re,sys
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
html=re.sub(r'<script src="(modules/[^\"]+\.js)"></script>',lambda m:'<script>\n'+(ROOT/m.group(1)).read_text('utf8').replace('</script>',r'<\/script>')+'\n</script>',html)
html=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',html)
report={'version':'30.48','passed':False,'checks':{},'failures':[],'pageErrors':[],'metadata':{}}
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 page=browser.new_page(viewport={'width':1280,'height':720},device_scale_factor=1)
 page.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
 page.set_content(html,wait_until='domcontentloaded',timeout=90000)
 page.wait_for_function('window.__AZ_HIVE_SPATIAL348&&window.AZ&&Save.data',timeout=90000)
 result=page.evaluate(r"""()=>{
  const API=window.__AZ_HIVE_SPATIAL348,C=window.__AZ_HIVE_FOUR346,
   checks={},failures=[],ck=(n,ok,data)=>{checks[n]=!!ok;if(!ok)failures.push(n+': '+JSON.stringify(data??null));};
  const h=new HubScene();h.enter();G.sc=h;UI.close();
  ck('boot_v348',AZ.version.includes('30.48'),AZ.version);
  ck('four_unique_facility_anchors',API.FACILITIES.length===4&&new Set(API.FACILITIES.map(f=>f.room)).size===4);
  ck('original_9_rooms',window.__AZ_HUB_NEST260.rooms.length===9);
  ck('original_room_pixel_art',!!h._nest?.bg&&!!h._nest?.walk&&h._nest.bg.width===640);
  ck('untouched_saves',API.stats.saveWrites===0);
  ck('physically_open_expedition',!!API.anchor(h,'expedition'));
  ck('actual_board_npc',h.npcs.some(n=>n.id==='board'&&n.label==='원정 작전실'));
  ck('expedition_path',!!API.findRoute(h,'expedition'));
  ck('start_F_cycle',(()=>{Input.pressed.KeyF=true;h.update(1/60);return API.state.route?.id==='expedition'&&API.stats.keyboardCycles>=1})(),API.state.route?.id);
  ck('expedition_route_pixels',API.state.route?.points.length>=2,API.state.route?.points.length);
  const cw=document.createElement('canvas');cw.width=640;cw.height=360;let ctx=cw.getContext('2d');
  h.drawFront(ctx);ck('route_overlay_painted',API.stats.liveDraws>=1);
  ck('physical_E_exp_menu',(()=>{UI.close();h.interact('board');return UI.modal?.title?.includes('원정 작전실')})(),UI.modal?.title);
  UI.close();
  // Make all rooms open for isolated path audit, with NO mutations to Save data.
  const before=JSON.stringify(Save.data);
  window.__AZ_HUB_NEST260.setShowAll(true);const full=new HubScene();full.enter();G.sc=full;UI.close();
  ck('all_rooms_showcase',API.FACILITIES.every(f=>!!API.anchor(full,f.id)));
  ck('showcase_save_unchanged',before===JSON.stringify(Save.data));
  for(const f of API.FACILITIES){
   const r=API.findRoute(full,f.id),end=API.anchor(full,f.id);
   ck('route_'+f.id,!!r&&r.points.length>1&&r.length>0,{length:r?.length,room:f.room});
   if(r)ck('route_on_real_walkmask_'+f.id,r.points.every(p=>full._nest.walk[p.y*640+p.x]===1));
   if(end){const p=full.player;p.x=end.x;p.y=end.y-1;full.near=end.npc;full.interact(end.npc.id);
    ck('physical_E_'+f.id,UI.modal?.title?.includes(f.name),UI.modal?.title);UI.close();}
  }
  ck('reopen_original_NPC',full.npcs.some(n=>n.id==='medic')&&full.npcs.some(n=>n.id==='merchant'));
  ck('no_teleport',API.audit(full).noTeleport&&API.audit(full).noSaveChanges);
  ck('no_asset_changes',API.stats.originalAssetChanges===0);
  ck('zero_boot_errors',(window.__AZ_BOOT_ERRORS||[]).length===0,window.__AZ_BOOT_ERRORS);
  return {checks,failures,stats:API.stats};
 }""")
 report['checks']=result['checks'];report['failures']=result['failures'];report['metadata']={'stats':result['stats']}
 report['passed']=not report['failures'] and not report['pageErrors']
 try:
  preview=page.evaluate(r"""()=>{
    window.__AZ_HUB_NEST260.setShowAll(true);
    const hub=new HubScene();hub.enter();G.sc=hub;UI.close();
    const API=window.__AZ_HIVE_SPATIAL348;
    API.select(hub,'research');
    const cv=document.createElement('canvas');cv.id='hubV348Preview';cv.width=640;cv.height=360;
    cv.style.cssText='width:1280px;height:720px;image-rendering:pixelated;position:absolute;left:0;top:0;z-index:99999';
    document.body.appendChild(cv);
    const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
    hub.render(c);hub.drawFront(c);
    const pix=c.getImageData(0,0,640,360).data;let visible=0;
    for(let i=3;i<pix.length;i+=4)if(pix[i])visible++;
    return {visible,route:API.state.route?.length};
  }""")
  page.locator('#hubV348Preview').screenshot(path=str(ROOT/'tools/VERIFY_V348_HUB_SOURCE_PIXELS.png'))
  report['metadata']['renderPreview']=preview
  if preview['visible']<100000:report['passed']=False;report['failures'].append('source_pixel_preview_blank')
 except Exception as exc:
  report['metadata']['previewError']=str(exc)
  report['passed']=False
 browser.close()
(ROOT/'tools/VERIFY_V348_BROWSER.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print('v348 browser:',sum(report['checks'].values()),'/',len(report['checks']),'failures:',len(report['failures']),'errors:',len(report['pageErrors']),flush=True)
for e in report['failures']:print('FAIL',e)
for e in report['pageErrors']:print('JS_ERROR',e)
sys.exit(0 if report['passed'] else 1)
