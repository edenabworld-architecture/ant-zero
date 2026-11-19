#!/usr/bin/env python3
"""ANT//ZERO B1 QA8 — non-adopted, deterministic, native pixel lighting study.

Independent, reversible B1 concept. Reads QA7 *baked* native pixels and a
real shipped expedition screenshot. Never edits the approved A layout, current
QA7 production layers, game runtime, approval ledger or save files.
"""
from __future__ import annotations
import hashlib
import json
import os
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'production/art/b1_qa8_light_candidate'
EVIDENCE = ROOT / 'docs/studio/evidence/qa8'
SOURCE = ROOT / 'production/art/b1_queen_room_a/B1_queen_room_native_640x360.png'
REFERENCE = ROOT / 'docs/hub/H1_expedition.png'
W, H = 640, 360


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def bake() -> dict:
    original = Image.open(SOURCE).convert('RGBA')
    expedition_original = Image.open(REFERENCE).convert('RGBA')
    assert original.size == (W,H), 'QA7 native source geometry changed'
    assert expedition_original.size == (1280,720), 'Expedition reference changed'
    assert json.loads((ROOT/'production/gates/approvals.json').read_text())['stages']['B1']['status'] == 'PENDING'
    reference = expedition_original.resize((W,H), Image.Resampling.NEAREST)
    arr = np.asarray(original).astype(np.float32)
    rgb = arr[:,:,:3]
    yy, xx = np.mgrid[0:H,0:W]
    # All light shapes are sampled on native 2x2 pixel cells and quantized to
    # discrete steps. No runtime shapes, random noise, fake high-res blur or UI.
    sx = (xx // 2) * 2 + 0.5
    sy = (yy // 2) * 2 + 0.5
    def light(cx,cy,rx,ry, exponent):
        distance = np.sqrt(((sx-cx)/rx)**2 + ((sy-cy)/ry)**2)
        attenuation = np.clip(1.0 - distance, 0, 1)**exponent
        return np.floor(attenuation*15 + 0.5) / 15.0

    # Exactly ONE amber queen source, not separate disconnected spots;
    # two smaller violet-blue fungal beds are a separate *secondary* family.
    warm = light(463,184,201,160,1.38)
    cool_left = light(67,218,100,111,1.34)
    cool_right = light(576,166,102,115,1.34)
    cool = np.maximum(cool_left*0.90, cool_right*0.76)

    # Preserve cuticle/nursery outlines and low-light environmental occlusion:
    # almost-black pixels reflect little light; authored objects reflect more.
    luma = rgb @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    surface = np.clip((luma-9.0)/56.0,0.02,1.0)
    reflectance = np.minimum(0.92, 0.15 + 0.85*surface)
    # Geometric floor/wall ambient relief, darker on upper strata; no
    # independent visible rings or polygon panels for the lights.
    ambient = 0.78 + 0.090*np.clip(yy / 340.0,0,1)
    # True per-surface modulation: illumination changes the underlying native
    # material pixel itself, without replacing anatomy or plastering a halo.
    warm_energy = warm * reflectance
    cool_energy = cool * reflectance
    lit = rgb*ambient[:,:,None]
    lit += warm_energy[:,:,None] * np.array([92,57,22],np.float32)
    lit += cool_energy[:,:,None] * np.array([54,35,111],np.float32)
    # Facet-aware shell sheen: stronger amber reflection on existing naturally
    # colored shell, but never modify the queen silhouette or geometry.
    queen_mask = (xx>=373)&(xx<=595)&(yy>=165)&(yy<=251)&(rgb[:,:,0] > rgb[:,:,2]*1.23)&(luma>54)
    lit[queen_mask,0] += (warm*queen_mask)[queen_mask]*14
    lit[queen_mask,1] += (warm*queen_mask)[queen_mask]*5
    lit = np.clip(lit,0,255)
    final = np.concatenate((lit, arr[:,:,3:4]),axis=2).astype(np.uint8)
    final_img = Image.fromarray(final,'RGBA')

    # Deliberate single-pixel fungal edge catches; authored to actual bed
    # positions, not random glow scatter. The QA7 beds' shapes remain intact.
    dd = ImageDraw.Draw(final_img)
    for x,y in ((54,211),(68,223),(83,211),(575,148),(591,159),(566,173)):
        dd.point((x,y-1),fill=(211,185,254,255))
        dd.point((x+1,y),fill=(142,125,222,255))

    OUT.mkdir(parents=True,exist_ok=True)
    EVIDENCE.mkdir(parents=True,exist_ok=True)
    native = OUT/'B1_QA8_LIT_CANDIDATE_640x360.png'
    enlarged = OUT/'B1_QA8_LIT_CANDIDATE_1280x720.png'
    comparison = EVIDENCE/'QA7_VS_QA8_LIGHT_640x360.png'
    golden_comparison = EVIDENCE/'QA8_VS_CLAUDE_EXPEDITION_640x360.png'
    lightmap = EVIDENCE/'QA8_LIGHT_FIELD_640x360.png'
    final_img.save(native,optimize=True)
    final_img.resize((1280,720),Image.Resampling.NEAREST).save(enlarged,optimize=True)
    before_after = Image.new('RGBA',(W*2,H))
    before_after.paste(original,(0,0))
    before_after.paste(final_img,(W,0))
    before_after.save(comparison,optimize=True)
    compare = Image.new('RGBA',(W*2,H))
    compare.paste(reference,(0,0))
    compare.paste(final_img,(W,0))
    compare.save(golden_comparison,optimize=True)
    mask = np.zeros((H,W,4),dtype=np.uint8)
    mask[:,:,0] = np.round(warm*255).astype(np.uint8)
    mask[:,:,1] = np.round((warm*0.51+cool*0.34)*255).astype(np.uint8)
    mask[:,:,2] = np.round(cool*255).astype(np.uint8)
    mask[:,:,3] = 255
    Image.fromarray(mask,'RGBA').save(lightmap,optimize=True)
    original_pixels = np.asarray(original)
    candidate_pixels = np.asarray(final_img)
    changed = np.any(original_pixels[:,:,:3]!=candidate_pixels[:,:,:3],axis=2)
    # Provenance & audit data are not approvals. Pixel count is descriptive.
    report = {
      'schema':'antzero-b1-qa8-light-concept-v1',
      'status':'ART_CONCEPT_MANUAL_PENDING',
      'game_applied':False,'B1_approved':False,
      'dimensions':[W,H],
      'official_qa7_source':'production/art/b1_queen_room_a/B1_queen_room_native_640x360.png',
      'official_qa7_source_sha256':digest(SOURCE),
      'reference':'docs/hub/H1_expedition.png',
      'reference_sha256':digest(REFERENCE),
      'warm_source':{'kind':'amber queen key light','xy':[463,184],'radii':[201,160]},
      'cool_sources':{'kind':'fungus secondary lights','xy':[[67,218],[576,166]]},
      'changed_rgb_pixels':int(changed.sum()),
      'unchanged_alpha_pixels':int(np.sum(original_pixels[:,:,3]==candidate_pixels[:,:,3])),
      'native_sha256':digest(native),
      'golden_side_by_side_sha256':digest(golden_comparison),
      'candidate_brightness_median':float(np.median(np.asarray(final_img.convert('L')))),
      'baseline_brightness_median':float(np.median(np.asarray(original.convert('L')))),
      'quality_ruling':'not approved; requires actual user assessment at 640x360 versus expedition reference',
      'runtime_performance':'not measured; candidate not integrated into runtime',
    }
    (EVIDENCE/'QA8_LIGHT_CANDIDATE_REPORT.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    return report

def artifact_paths() -> tuple[Path, ...]:
    return (OUT/'B1_QA8_LIT_CANDIDATE_640x360.png',
            OUT/'B1_QA8_LIT_CANDIDATE_1280x720.png',
            EVIDENCE/'QA7_VS_QA8_LIGHT_640x360.png',
            EVIDENCE/'QA8_VS_CLAUDE_EXPEDITION_640x360.png',
            EVIDENCE/'QA8_LIGHT_FIELD_640x360.png',
            EVIDENCE/'QA8_LIGHT_CANDIDATE_REPORT.json')


def fingerprints() -> dict[str,str]:
    return {'builder_sha256':digest(Path(__file__)),
            'qa7_native_sha256':digest(SOURCE),
            'claude_expedition_sha256':digest(REFERENCE),
            'approvals_sha256':digest(ROOT/'production/gates/approvals.json')}


def cached() -> bool:
    manifest=EVIDENCE/'QA8_BUILD_MANIFEST.json'
    if not manifest.exists(): return False
    try:
        record=json.loads(manifest.read_text(encoding='utf-8'))
        outputs=artifact_paths()
        return (record['inputs']==fingerprints() and
                record['outputs']=={p.relative_to(ROOT).as_posix(): digest(p)
                                    for p in outputs if p.exists()} and
                len(record['outputs']) == len(outputs))
    except (OSError,KeyError,TypeError,ValueError): return False


def main():
    if os.environ.get('AZ_B1_QA8_FORCE_REBUILD')!='1' and cached():
        print(json.dumps({'status':'ART_CONCEPT_MANUAL_PENDING',
                          'build':'CACHE_HIT_VALIDATED','game_applied':False,
                          'approval':'B1_PENDING'},ensure_ascii=False))
        return
    report=bake()
    record={'inputs':fingerprints(),
            'outputs':{p.relative_to(ROOT).as_posix():digest(p) for p in artifact_paths()}}
    (EVIDENCE/'QA8_BUILD_MANIFEST.json').write_text(
        json.dumps(record,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(report,ensure_ascii=False,indent=2))

if __name__=='__main__':
    main()
