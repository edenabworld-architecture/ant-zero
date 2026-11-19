#!/usr/bin/env python3
"""Chromium tests: fully inlined production JS, original shipped sprites.
Sandbox browser security blocks localhost navigation, hence full inlining."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, re, base64
BASE=Path(__file__).resolve().parents[1]
REPORT=BASE/'tools/VERIFY_V340_COMPAT_BROWSER_REPORT.json'
html=(BASE/'PLAY_ANT_ZERO_DIRECTIONAL.html').read_text('utf8')
images=list((BASE/'assets/ant_art_v90').glob('*/idle.png'))[:40]
images+=list((BASE/'assets/player').rglob('*.png'))[:50]
images+=list((BASE/'assets/caves').rglob('*.png'))[:40]
paths={str(f.relative_to(BASE)).replace('\\','/'):'data:image/png;base64,'+base64.b64encode(f.read_bytes()).decode() for f in images}
bridge='''<script>window.__AZ_IMG_INLINED=%s;
{const BaseImage=window.Image;const setter=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
window.Image=function(...args){const im=new BaseImage(...args);Object.defineProperty(im,'src',{
 configurable:true,get(){return setter.get.call(im)},set(v){setter.set.call(im,window.__AZ_IMG_INLINED[v]||v)}});return im};
window.Image.prototype=BaseImage.prototype;}
</script>'''%json.dumps(paths)
html=html.replace('<script>window.__AZ_BOOT_ERRORS',bridge+'\n<script>window.__AZ_BOOT_ERRORS',1)
html=re.sub(r'<script src="(modules/[^"]+\.js)"></script>',lambda m:'<script>\n'+(BASE/m.group(1)).read_text('utf8').replace('</script>',r'<\/script>')+'\n</script>',html)
html=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',html)
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1280,'height':720},device_scale_factor=1)
    errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
    page.set_content(html,wait_until='domcontentloaded',timeout=90000)
    page.wait_for_function('window.__AZ_ECO_REACTIONS339 && window.__AZ_COLONY_ECO339 && window.AZ && Save.data',timeout=70000)
    # Isolated synchronous browser tests use real game scene, real sprites, native
    # effects & native save; direct new RunScene prevents background menu input.
    result=page.evaluate('''()=>{
      const test={},data={},fails=[];let st;
      const chk=(n,b,details='')=>{test[n]=!!b;if(!b)fails.push(n+': '+String(details).slice(0,250));};
      const eco=window.__AZ_ECO_REACTIONS339,layout=window.__AZ_COLONY_ECO339;
      chk('loaded',!!eco&&!!layout&&window.AZ?.version==='30.40-shape-locked-hit-native-pixel-ecology');
      const profiles={thorn_savanna:['thorn_root','sap_pillar','barricade','resin_cache','alarm_node'],
       tideglass_littoral:['crystal_vein','silk_web','acid_sac','sap_pillar'],
       fungal_ossuary:['spore_sac','fungal_tower','mushroom','cocoon','bone_pile','carcass']};
      data.factions={};
      for(const [target,types] of Object.entries(profiles)){
        UI.close();const scene=new RunScene({training:false,target,weapon:'jaw',hard:false,contract:'none',seed:339921});scene.enter();UI.close();
        const w=scene.world,q=w.props.filter(p=>p.az339Native),set=new Set(types);
        data.factions[target]={count:w.props.length,native:q.map(p=>p.kind),theme:scene.az339Ecology?.theme||null};
        chk(target+'-real-objects',q.length>=1&&w.props.length<=23,JSON.stringify(data.factions[target]));
        chk(target+'-identity',q.some(p=>set.has(p.kind)),JSON.stringify(data.factions[target]));
        chk(target+'-no-spawn-obstacle',q.every(p=>w.inside(p.x,p.y,p.r)&&Math.hypot(p.x-320,p.y-292)>p.r+38));
        const s2=new RunScene({training:false,target,weapon:'jaw',hard:false,contract:'none',seed:339921});s2.enter();UI.close();
        const signature=a=>a.filter(p=>p.az339Native).map(p=>[p.kind,p.x,p.y,p.lootSeed]);
        chk(target+'-determinism',JSON.stringify(signature(w.props))===JSON.stringify(signature(s2.world.props)));
      }
      UI.close();const s=new RunScene({training:false,target:'thorn_savanna',weapon:'jaw',hard:false,contract:'none',seed:339715});s.enter();UI.close();G.sc=s;
      const w=s.world,p=s.player,kind='thorn_root',fixture=makeBreakableProp(kind,280,224,()=>.5);fixture.hp=25;fixture.maxhp=25;
      w.props.push(fixture);data.pre={props:w.props.length,pickups:w.pickups.length,inspect:eco.inspect(s)};
      const killed=damageBreakableProp(w,fixture,200,0);chk('authoritative-break',killed&&fixture.dead&&fixture.az339Scheduled===1);
      chk('native-pickups',w.pickups.length>data.pre.pickups,`before=${data.pre.pickups} after=${w.pickups.length}`);
      chk('fuse-positive',fixture.az339Time>0);
      const snapshot=RunState.capture(s);chk('save-state-valid',RunState.valid(snapshot));
      const saved=snapshot.props.find(x=>x.type===kind&&Math.abs(x.v.x-280)<1&&Math.abs(x.v.y-224)<1);
      chk('save-pending-fuse',saved?.v?.az339Scheduled===1&&saved?.v?.az339Time>0,JSON.stringify(saved?.v));
      const copy=JSON.parse(JSON.stringify(snapshot));const ok=RunState.restore(s,copy);UI.close();
      chk('actual-restore',ok&&s.world.props.some(x=>x.kind===kind&&x.az339Scheduled===1));
      const restored=s.world.props.find(x=>x.kind===kind&&Math.abs(x.x-280)<1);
      // Trigger with real RunScene.update & the original enemy combat loop.
      s.player.inv=0;s.player.dashT=0;s.player.ward=0;let updateError=null;
      try{for(let i=0;i<21;i++){UI.close();FX.hitstop=0;s.update(.07);}}catch(ex){updateError=String(ex.stack||ex)}
      chk('real-update-loop',!updateError,updateError||'');
      chk('real-fuse-burst',restored?.az339Spent===1&&restored?.az339Scheduled===0,JSON.stringify(restored));
      chk('fuse-not-repeated',eco.stats.bursts>=1,JSON.stringify(eco.stats));
      const burstCount=eco.stats.bursts;
      try{for(let i=0;i<17;i++){UI.close();FX.hitstop=0;s.update(.07);}}catch(ex){chk('aftereffect-update',false,String(ex))}
      chk('no-double-burst',eco.stats.bursts===burstCount);
      chk('saved-burst-state',RunState.capture(s).props.some(x=>x.v.az339Spent===1));
      // Force a paired mineral chain in a live room, no duplicated rewards.
      const crystal=makeBreakableProp('crystal_vein',380,240,()=>.5),ore=makeBreakableProp('ore',398,242,()=>.5);
      crystal.hp=20;ore.hp=5;w.props.push(crystal,ore);
      const l0=eco.stats.chainHits;
      damageBreakableProp(w,crystal,999,0);
      try{for(let i=0;i<20;i++){UI.close();FX.hitstop=0;s.update(.07);}}catch(ex){chk('mineral-update',false,String(ex))}
      chk('mineral-reaction',eco.stats.bursts>=2&&crystal.az339Spent===1);
      chk('bounded-chain',eco.stats.chainHits>l0&&ore.hp<5,JSON.stringify({before:l0,after:eco.stats.chainHits,ore:ore.hp}));
      chk('depth-bounded',w.props.every(q=>!q.az339Depth||q.az339Depth<=2));
      // Must survive actual canvas draw; preserves the v338 visual style.
      const cv=document.createElement('canvas');cv.width=640;cv.height=360;const ctx=cv.getContext('2d');
      try{s.drawBack(ctx);s.drawFront(ctx);chk('canvas-room-render',true);}catch(ex){chk('canvas-room-render',false,String(ex.stack||ex))}
      const audit=window.__AZ_DYNAMIC_ECO338.audit();data.art=audit;
      chk('24-code-art-5-states',audit.cases===120&&audit.failed===0&&audit.unique===120,JSON.stringify(audit));
      // Revisiting is an intentional cleared-room state, not a new farm.
      const node=s.node;UI.close();s.cleared=true;s.enterNode(node);UI.close();
      chk('no-revisit-props',s.cleared&&s.world.props.length===0,'actual '+s.world.props.length);
      chk('revisit-guard-recorded',layout.stats.revisited>0);
      data.stats={...eco.stats,layout:{...layout.stats}};data.inspect=eco.inspect(s);
      return{checks:test,failed:fails,extra:data,bootErrors:window.__AZ_BOOT_ERRORS||[],version:window.AZ?.version};
    }''')
    matrix=page.evaluate("""()=>{
      const rules=window.__AZ_ECO_REACTIONS339.RULES;
      const items=[],fail=[];let tested=0;
      for(const kind of Object.keys(rules)){
        UI.close();const s=new RunScene({training:false,target:'thorn_savanna',weapon:'jaw',hard:false,contract:'none',seed:339100+tested});
        s.enter();UI.close();G.sc=s;const w=s.world;
        // Separate the test object from existing vaults and native props.
        const obj=makeBreakableProp(kind,320,180,()=>.5);obj.hp=9;obj.maxhp=9;
        if(kind==='vault_core')for(const q of w.props)if(q.kind==='seal_amber'||q.kind==='seal_cyan')q.dead=true;
        w.props.push(obj);const before=window.__AZ_ECO_REACTIONS339.stats.bursts;
        let render=false,updateError='',ready=false,spent=false;
        try{damageBreakableProp(w,obj,99,0);ready=obj.dead&&obj.az339Scheduled===1;
          const c=document.createElement('canvas');c.width=640;c.height=360;s.drawBack(c.getContext('2d'));render=true;
          for(let j=0;j<19;j++){UI.close();FX.hitstop=0;s.update(.07);}
          spent=obj.az339Spent===1&&window.__AZ_ECO_REACTIONS339.stats.bursts>before;
        }catch(ex){updateError=String(ex.stack||ex).slice(0,400)}
        const item={kind,ready,spent,render,error:updateError};items.push(item);
        if(!ready||!spent||!render||updateError)fail.push(item);tested++;
      }
      const sample={};let count=0,overflow=[],missing=[],maxProps=0;
      for(const target of ['thorn_savanna','tideglass_littoral','fungal_ossuary']){
       sample[target]={total:0,added:0,max:0};
       for(let i=0;i<24;i++){
        UI.close();const sc=new RunScene({training:false,target,weapon:'jaw',hard:false,contract:'none',seed:450000+i*419});sc.enter();UI.close();
        const n=sc.world.props.length,a=sc.world.props.filter(p=>p.az339Native).length;
        sample[target].total+=n;sample[target].added+=a;sample[target].max=Math.max(sample[target].max,n);maxProps=Math.max(maxProps,n);
        if(n>23)overflow.push({target,seed:i,props:n});if(a===0)missing.push({target,seed:i,props:n});count++;
       }
      }
      return{tested,fail,items,sample,randomSeeds:count,overflow,missing,maxProps,
       telegraphs:window.__AZ_ECO_REACTIONS339.stats.telegraphs,bootErrors:window.__AZ_BOOT_ERRORS||[]};
    }""")
    report={'version':'30.40','mode':'Chromium production-runtime-inline' ,'passed':not errors and not result['failed'] and not result['bootErrors'] and not matrix['fail'] and not matrix['overflow'] and not matrix['missing'],
      'checks':result['checks'],'failed':result['failed'],'runtimePageErrors':errors[:30],'bootErrors':result['bootErrors'],
      'ecologyArt':result['extra']['art'],'factionLayouts':result['extra']['factions'],
      'stats':result['extra']['stats'],'effectMatrix':matrix,'versionLoaded':result['version']}
    REPORT.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
    print(json.dumps({'passed':report['passed'],'checks':sum(report['checks'].values()),'total':len(report['checks']),'failed':report['failed'],
      'pageErrors':report['runtimePageErrors'][:4],'factions':report['factionLayouts'],
      'react':report['stats'],'art':report['ecologyArt'],'matrixFail':matrix['fail'],'seedOverflow':matrix['overflow'][:5],'seedMissing':matrix['missing'][:5],'seeds':matrix['randomSeeds'],'effectKinds':matrix['tested']},ensure_ascii=False,indent=2))
    browser.close()
    if not report['passed']:sys.exit(2)
