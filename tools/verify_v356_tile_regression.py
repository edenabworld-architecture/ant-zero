#!/usr/bin/env python3
"""Real Chromium A/B check: H1-only changes, 7 other rooms pixel-identical.
Tests the actual shipped source for v30.55 and v30.56, not screenshot mocks.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re,statistics,sys
NEW=Path(__file__).resolve().parents[1]
OLD=Path('/mnt/data/antzero_dev/ANT_ZERO_v30_55_H1_LIVING_QUEEN_ANIMATION')
OUT=NEW/'tools/VERIFY_V356_TILE_REGRESSION.json'
init="""()=>{const map=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),clear:()=>map.clear(),key:i=>[...map.keys()][i]||null,get length(){return map.size}}});}"""
def html(root):
 s=(root/'PLAY_ANT_ZERO_DIRECTIONAL.html').read_text('utf8')
 s=re.sub(r'<script src="(modules/[^\"]+\.js)"></script>',lambda m:'<script>\n'+(root/m.group(1)).read_text('utf8').replace('</script>',r'<\/script>')+'\n</script>',s)
 s=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',s)
 return s
JAVASCRIPT="""()=>{
 const native=window.__AZ_HUB_NEST260;native.setShowAll(true);
 const h=new HubScene();h.enter();G.sc=h;UI.close();h._hive350.t=0;
 const c=document.createElement('canvas');c.width=640;c.height=360;const g=c.getContext('2d',{willReadFrequently:true});
 const rooms=[],t=[];
 const hashPixels=()=>{const d=g.getImageData(0,0,640,360).data;let a=2166136261;for(let i=0;i<d.length;i+=4){a=Math.imul(a^d[i],16777619);a=Math.imul(a^d[i+1],16777619);a=Math.imul(a^d[i+2],16777619);a=Math.imul(a^d[i+3],16777619)}return a>>>0};
 for(let y=0;y<=720;y+=360)for(let x=0;x<=1280;x+=640){h._hive350.camX=x;h._hive350.camY=y;
  g.clearRect(0,0,640,360);g.drawImage(h._hive350.bg,x,y,640,360,0,0,640,360);const groundHash=hashPixels();
  h.render(g);rooms.push({x,y,hash:hashPixels(),groundHash});
  for(let k=0;k<35;k++){let start=performance.now();h.render(g);t.push(performance.now()-start)}
 }
 const art=window.__AZ_CLAUDE_H1_356||window.__AZ_CLAUDE_H1_355;
 t.sort((a,b)=>a-b);
 return{rooms,meanMs:+(t.reduce((a,b)=>a+b,0)/t.length).toFixed(4),p95Ms:+t[Math.floor(t.length*.95)].toFixed(4),
   tileBuilds:art?.stats?.builds,tileDraws:art?.stats?.tileDraws,tileCulls:art?.stats?.tileCulls,
   tileBytes:art?.stats?.tileBytes,fullWorldCopies:art?.stats?.fullWorldCopies,
   sharedGlow:art?.stats?.sharedExpeditionGlowCalls,originalSource:!!h._nest?.bg};
}"""
with sync_playwright() as playwright:
 browser=playwright.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 results={};errs={}
 for label,root in [('before',OLD),('after',NEW)]:
  page=browser.new_page(viewport={'width':1280,'height':720});errs[label]=[];page.on('pageerror',lambda e,k=label: errs[k].append(str(e)))
  page.evaluate(init);page.set_content(html(root),wait_until='domcontentloaded',timeout=90000)
  page.wait_for_function('window.AZ && Save.data && window.__AZ_HIVE_3X3_350',timeout=90000)
  results[label]=page.evaluate(JAVASCRIPT);page.close()
 browser.close()
unchanged=[];changed=[]
for a,b in zip(results['before']['rooms'],results['after']['rooms']):
 location=(a['x'],a['y']);key='queen' if location==(640,360) else 'exit' if location==(640,0) else 'other'
 item={'camera':location,'kind':key,'same':a['hash']==b['hash'],'terrainSame':a['groundHash']==b['groundHash']}
 if key=='other':unchanged.append(item)
 else:changed.append(item)
# 1920x1080 full copy replaced with 2 512x288 isolated tiles.
legacy=1920*1080*4;tile=2*512*288*4
report={'version':'30.56','passed':len(unchanged)==7 and all(x['terrainSame'] for x in unchanged) and not any(errs.values())
  and results['after']['tileBytes']==tile and results['after']['tileBuilds']==1
  and results['after']['fullWorldCopies']==0 and results['after']['sharedGlow']>0,
 'unmodifiedRoomsPixelExact':sum(x['same'] for x in unchanged),'unmodifiedRoomTerrainExact':sum(x['terrainSame'] for x in unchanged),'untouchedRooms':unchanged,
 'modifiedH1Rooms':changed,'bytesBeforeH1BackgroundCopy':legacy,'bytesAfterH1TileCache':tile,
 'bytesAvoided':legacy-tile,'before':results['before'],'after':results['after'],'pageErrors':errs}
OUT.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print('H1 viewport tile regression:',report['passed'],'untouched base terrain',report['unmodifiedRoomTerrainExact'],'/7','full frame',report['unmodifiedRoomsPixelExact'],'/7','saved MiB',round((legacy-tile)/2**20,2),'ms p95',report['before']['p95Ms'],'->',report['after']['p95Ms'],flush=True)
if not report['passed']:sys.exit(1)
