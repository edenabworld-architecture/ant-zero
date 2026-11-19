#!/usr/bin/env python3
"""QA9: authored, reversible rock / shell / silk material study.

The gameplay, production QA7 and QA8 asset layers are immutable inputs. All
painting is masked to real QA7 authored material regions (no stochastic noise).
No environment 'PASS' or user art approval is implied by successful rendering.
"""
from __future__ import annotations
from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np, hashlib, json, time, os
ROOT=Path(__file__).resolve().parents[1]
ART=ROOT/'production/art/b1_queen_room_a'
BASE=ROOT/'production/art/b1_qa8_light_candidate/B1_QA8_LIT_CANDIDATE_640x360.png'
REFERENCE=ROOT/'docs/hub/H1_expedition.png'
APPROVALS=ROOT/'production/gates/approvals.json'
OUT=ROOT/'production/art/b1_qa9_material_candidate'
DOC=ROOT/'docs/studio/evidence/qa9'
W,H=640,360

def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()

def paint_masked(image, mask, strokes):
    """Paint authored material strokes only where underlying semantic mask is valid."""
    overlay=Image.new('RGBA',(W,H))
    d=ImageDraw.Draw(overlay)
    for path,ink,width in strokes:
        if len(path)==1:d.point(path[0],fill=ink)
        else:d.line(path,fill=ink,width=width,joint='curve')
    p=np.array(image, dtype=np.uint8,copy=True)
    s=np.asarray(overlay,dtype=np.uint8)
    applicable=(mask & (s[:,:,3]>0))
    opacity=s[:,:,3:4].astype(np.float32)/255.0
    c=np.clip(np.round(p[:,:,:3]*(1-opacity)+s[:,:,:3]*opacity),0,255).astype(np.uint8)
    p[:,:,:3][applicable]=c[applicable]
    return Image.fromarray(p,'RGBA'),int(np.count_nonzero(applicable))

def bake():
    starts=time.perf_counter()
    approvals=json.loads(APPROVALS.read_text(encoding='utf-8'))
    assert approvals['stages']['B1']['status']=='PENDING'
    assert approvals['stages']['B2']['status']=='PENDING'
    orig=Image.open(BASE).convert('RGBA');assert orig.size==(W,H)
    a=np.asarray(Image.open(ART/'architecture_640x360.png').convert('RGBA'))
    b=np.asarray(Image.open(ART/'background_640x360.png').convert('RGBA'))
    reference=Image.open(REFERENCE).convert('RGBA').resize((W,H),Image.Resampling.NEAREST)
    src=np.asarray(orig)
    y,x=np.indices((H,W))
    # Permanent dark outlines and physical geometry are inherited exactly.
    brown=(a[:,:,0].astype(int)>a[:,:,1].astype(int)*1.15)&(a[:,:,0]>77)&(a[:,:,0]<220)&(a[:,:,3]>0)
    shell=brown&(x>=380)&(x<511)&(y>=173)&(y<266)
    head=brown&(x>=503)&(x<613)&(y>=173)&(y<256)
    egg=(a[:,:,0]>=155)&(a[:,:,1]>=133)&(a[:,:,2]<a[:,:,1])&(a[:,:,3]>0)&(x>74)&(x<211)&(y>111)&(y<184)
    silk=(a[:,:,3]>0)&(x>=60)&(x<234)&(y>=96)&(y<204)&(~egg)&(a[:,:,0]>=49)&(a[:,:,0]<162)
    # All three materials are selected by *source* layer, not overlaid rectangles.
    stone=(b[:,:,3]>0)&(a[:,:,3]==0)&(x>16)&(x<626)&(y>=39)&(y<335)
    # Facet-aware shading of large existing cuticle plates: four-level bands
    # quantized at native pixel resolution, following the curvature of the body.
    pixels=src.copy()
    xf=np.clip((x-385)/128,0,1)
    dome=190+9.5*np.sin(np.clip((x-385)/128,0,1)*np.pi)
    axial=(y-dome)/72
    sheen=np.select([axial<0.08,axial<0.40,axial<0.76],[9,3,-7],default=-12)
    # A slight lower-right occlusion restores depth without independent lines.
    delta=np.stack((sheen*0.90,sheen*0.56,sheen*0.42),axis=2)
    pixels[:,:,:3][shell]=np.clip(src[:,:,:3].astype(np.float32)[shell]+delta[shell],0,255).astype(np.uint8)
    # Shadow the head ventrally, not the antenna or neighbouring mushroom.
    shade=np.where(y>224,-10,np.where(y<200,4,0))
    for k,v in enumerate((1.,.65,.55)):
        component=pixels[:,:,k].astype(np.int16)
        component[head]=np.clip(component[head]+np.rint(shade[head]*v),0,255)
        pixels[:,:,k]=component.astype(np.uint8)
    # Bright silken cocoon caps remain bright; lower halves receive volume.
    egg_shade=np.where(y<142,3,np.where(y>159,-5,0))
    for k,v in enumerate((1.,.90,.72)):
        component=pixels[:,:,k].astype(np.int16)
        component[egg]=np.clip(component[egg]+np.rint(egg_shade[egg]*v),0,255)
        pixels[:,:,k]=component.astype(np.uint8)
    # Carefully shaded mineral ring, using depth-specific bands of the actual
    # old stone layer, not broad fog/dithering on the navigable floor.
    rim=((y<111)&(y>42)) | ((y>286)&(y<335)) | (x<59) | (x>579)
    stone_mask=stone&rim
    rockshade=np.where(y<88,5,np.where(y>298,-8,-2))
    for k,v in enumerate((1.,.84,.70)):
        comp=pixels[:,:,k].astype(np.int16)
        comp[stone_mask]=np.clip(comp[stone_mask]+np.rint(rockshade[stone_mask]*v),0,255)
        pixels[:,:,k]=comp.astype(np.uint8)
    image=Image.fromarray(pixels,'RGBA')
    # The following are small deliberately authored material marks. They follow
    # the existing gaster segment direction, silk curvature and rock strata.
    cuticle_strokes=[
      ([(403,201),(411,196),(418,195)],(240,175,119,145),1),
      ([(419,188),(431,186),(442,187)],(252,188,136,119),1),
      ([(448,185),(460,188),(471,192)],(250,185,132,110),1),
      ([(480,198),(489,206),(494,215)],(231,157,119,112),1),
      ([(395,211),(399,231),(408,239)],(70,37,42,118),1),
      ([(430,220),(434,231),(438,240)],(68,41,43,138),1),
      ([(456,219),(464,233),(474,240)],(82,44,45,151),1),
      ([(485,222),(487,234)],(80,43,45,154),1),
      ([(406,231),(418,235)],(195,130,108,118),1),
      ([(441,243),(452,248)],(186,116,98,110),1),
      ([(474,237),(488,241)],(168,108,93,105),1),
      ([(412,211),(424,210)],(198,125,99,76),1),
      ([(440,203),(452,204)],(244,169,115,77),1),
      ([(459,215),(471,217)],(206,131,108,90),1),
      ([(538,204),(547,200),(554,204)],(222,156,122,122),1),
      ([(561,210),(568,205)],(236,164,124,125),1),
      ([(562,223),(577,220)],(73,37,46,114),1),
      ([(541,231),(547,234)],(80,41,53,155),1),
    ]
    image,n_shell=paint_masked(image,shell|head,cuticle_strokes)
    # Hand-placed reinforcing silk filaments at the brood chamber rim. No
    # disconnected dots or generic procedural noise; preserves all 13 eggs.
    silk_strokes=[
      ([(82,150),(97,145),(109,143)],(215,192,165,87),1),
      ([(101,185),(122,188),(140,188)],(208,187,165,87),1),
      ([(146,183),(161,179),(177,170)],(216,185,158,91),1),
      ([(72,163),(85,176),(99,182)],(193,174,161,87),1),
      ([(188,123),(198,135),(202,147)],(221,195,158,78),1),
      ([(170,114),(179,121)],(204,182,166,81),1),
      ([(105,126),(110,121)],(223,204,183,64),1),
      ([(129,117),(135,116)],(226,199,178,70),1),
      ([(154,121),(161,125)],(219,194,167,68),1),
      ([(70,171),(81,184)],(47,29,47,138),1),
      ([(179,182),(193,175)],(62,43,51,113),1),
      ([(91,105),(104,101)],(215,181,158,76),1),
      ([(195,156),(201,161)],(238,216,185,94),1),
      ([(85,195),(103,197)],(69,47,54,108),1),
    ]
    image,n_silk=paint_masked(image,silk,silk_strokes)
    # Geological bedding joints exactly on the pre-existing perimeter rock;
    # no repeated tiled randomness or extra architectural objects.
    stone_strokes=[
      ([(24,98),(36,81),(48,73)],(184,146,124,78),1),
      ([(49,66),(65,57),(78,54)],(197,153,128,68),1),
      ([(73,51),(87,47),(105,49)],(68,49,55,145),1),
      ([(103,50),(118,57),(134,58)],(178,132,115,72),1),
      ([(154,79),(169,81),(180,76)],(192,147,124,69),1),
      ([(204,84),(222,89),(235,88)],(215,165,136,80),1),
      ([(370,86),(383,83),(403,89)],(196,154,132,81),1),
      ([(420,85),(438,80),(450,82)],(202,158,130,67),1),
      ([(487,75),(507,77),(530,78)],(222,170,141,84),1),
      ([(553,66),(568,73),(580,80)],(202,158,135,72),1),
      ([(598,95),(606,104),(609,120)],(194,149,130,86),1),
      ([(33,135),(31,152),(30,163)],(194,164,159,84),1),
      ([(24,204),(28,217)],(212,166,161,91),1),
      ([(35,278),(43,289),(56,297)],(195,158,142,99),1),
      ([(64,310),(90,317),(112,316)],(208,169,135,70),1),
      ([(139,316),(166,318),(185,317)],(192,149,124,71),1),
      ([(230,318),(253,317),(276,319)],(195,150,132,85),1),
      ([(346,319),(371,315),(389,315)],(201,162,138,81),1),
      ([(433,316),(456,318),(476,315)],(214,165,130,95),1),
      ([(526,313),(545,306),(561,307)],(196,156,136,93),1),
      ([(594,292),(606,277),(612,266)],(192,149,142,104),1),
    ]
    image,n_stone=paint_masked(image,stone_mask,stone_strokes)
    assert np.array_equal(np.asarray(orig)[:,:,3],np.asarray(image)[:,:,3])
    OUT.mkdir(parents=True,exist_ok=True);DOC.mkdir(parents=True,exist_ok=True)
    native=OUT/'B1_QA9_MATERIAL_CANDIDATE_640x360.png'
    large=OUT/'B1_QA9_MATERIAL_CANDIDATE_1280x720.png'
    compare=DOC/'QA8_VS_QA9_640x360.png'
    against=DOC/'QA9_VS_CLAUDE_EXPEDITION_640x360.png'
    image.save(native,optimize=True)
    image.resize((1280,720),Image.Resampling.NEAREST).save(large,optimize=True)
    c=Image.new('RGBA',(2*W,H));c.paste(orig,(0,0));c.paste(image,(W,0));c.save(compare,optimize=True)
    c=Image.new('RGBA',(2*W,H));c.paste(reference,(0,0));c.paste(image,(W,0));c.save(against,optimize=True)
    new=np.asarray(image)
    changed=np.any(src[:,:,:3]!=new[:,:,:3],axis=2)
    data={
      'schema':'antzero-b1-qa9-material-study-v1','status':'ART_CONCEPT_MANUAL_PENDING',
      'game_applied':False,'B1_approved':False,'B2_applied':False,
      'dimensions':[W,H],'qa8_source_sha256':sha(BASE),
      'claude_expedition_reference_sha256':sha(REFERENCE),
      'approvals_sha256':sha(APPROVALS),
      'material_masks':{'cuticle_pixels':int((shell|head).sum()),'silk_pixels':int(silk.sum()),'stone_pixels':int(stone_mask.sum())},
      'authored_strokes':{'cuticle':len(cuticle_strokes),'silk':len(silk_strokes),'stone':len(stone_strokes)},
      'material_stroke_pixels':{'cuticle':n_shell,'silk':n_silk,'stone':n_stone},
      'changed_rgb_pixels':int(changed.sum()),'preserved_alpha_pixels':int(np.sum(src[:,:,3]==new[:,:,3])),
      'native_sha256':sha(native),'golden_compare_sha256':sha(against),
      'new_art_acceptance':'PENDING_HUMAN_REVIEW','game_fps':'NOT_MEASURED_NO_RUNTIME_CHANGE',
      'pipeline':'STATIC_DETERMINISTIC_PREBAKE',
      'limitations':['side-on queen versus topdown character still unresolved','natural exit geometry not part of QA9', 'material and lighting do not constitute user approval']
    }
    report=DOC/'QA9_MATERIAL_CANDIDATE_REPORT.json'
    report.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    return data

def paths():
    return [OUT/'B1_QA9_MATERIAL_CANDIDATE_640x360.png',
            OUT/'B1_QA9_MATERIAL_CANDIDATE_1280x720.png',
            DOC/'QA8_VS_QA9_640x360.png',
            DOC/'QA9_VS_CLAUDE_EXPEDITION_640x360.png',
            DOC/'QA9_MATERIAL_CANDIDATE_REPORT.json']

def input_hashes():
    return {'builder':sha(Path(__file__)),'qa8':sha(BASE),
            'reference':sha(REFERENCE),'architecture':sha(ART/'architecture_640x360.png'),
            'background':sha(ART/'background_640x360.png'),
            'approvals':sha(APPROVALS)}

def cache_valid():
    manifest=DOC/'QA9_BUILD_MANIFEST.json'
    try:
        m=json.loads(manifest.read_text(encoding='utf-8'))
        return (m['inputs']==input_hashes() and
                m['outputs']=={p.relative_to(ROOT).as_posix():sha(p) for p in paths() if p.exists()}
                and len(m['outputs'])==len(paths()))
    except (OSError,KeyError,ValueError,TypeError):return False

def main():
    st=time.perf_counter()
    if os.environ.get('AZ_B1_QA9_FORCE_REBUILD') != '1' and cache_valid():
        print(json.dumps({'build':'CACHE_HIT_VALIDATED',
                          'elapsed_ms':round((time.perf_counter()-st)*1000,3),
                          'game_applied':False,'B1':'PENDING'}))
        return
    result=bake()
    m={'inputs':input_hashes(),
       'outputs':{p.relative_to(ROOT).as_posix():sha(p) for p in paths()}}
    (DOC/'QA9_BUILD_MANIFEST.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({'build':'FULL_REPRODUCIBLE',
                      'elapsed_ms':round((time.perf_counter()-st)*1000,3),
                      'native_sha256':result['native_sha256'],'B1':'PENDING',
                      'game_applied':False}))
if __name__=='__main__':main()
