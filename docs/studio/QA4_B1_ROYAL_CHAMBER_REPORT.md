# ANT//ZERO v30.61 / B1 QA4 — Queen vault native static-art revision (UNAPPROVED)

## Gate and scope
- Baseline supplied ZIP sha256: `559987725603a54d38a700df0b2832e295c63191540dde3becdd8dd0bd7560c4`; QA3 copied to independent QA4 directory.
- AGENTS.md, Word/PDF master standards preserved bit-for-bit. B0 approved; ADR-001 spatial **A** retained; **B1 PENDING; prior art rejected; no art approval is inferred**.
- Work axis: **B1 queen vault STATIC CODE-AUTHORED ART** + deterministic art cache, not gameplay, economy, save, art integration or B2 functionality.
- User-requested higher-priority gameplay features explicitly **BLOCKED by B1**. No B2-B8 expansion.

## Applied work
- Hand-authored pixel details on queen's **left abdomen / narrow waist / thorax / right head**. Six hip socket joints, layered chitin and cuticle scars.
- Brood cradle / queen bedding: silk struts, root fasteners, egg hold, supporting ecology; natural strata/stone chips and continuous track below irregular exit hole.
- Gameplay-relevant scale checker: same immutable original player sprite at 640×360; no fake in-game screenshot.
- Offline generator `tools/render_b1_queen_keyart_a.py`: content-addressed cache binds **source, original player sprite, expedition reference and A0 reference-lock JSON**, plus eight output SHA-256 values. Edited/missing output or changed input triggers full rebuild; `AZ_B1_FORCE_REBUILD=1` bypasses cache.
- Repro test: `tools/test_b1_keyart_repro.py` executes **two forced builds** plus one verified cache hit, comparing seven published PNG SHA-256 results.

## Evidence
- `docs/studio/evidence/B1_queen_room_keyart.png`: QA4 **STATIC CONCEPT**, 1280×720 nearest neighbor.
- `production/art/b1_queen_room_a/B1_queen_room_native_640x360.png`: native 640×360.
- `docs/studio/evidence/B1_vs_expedition.png`: Left fixed OLD runtime expedition reference / right QA4 STATIC CONCEPT; not a new game screenshot.
- `docs/studio/evidence/qa4/B1_QA4_BEFORE_AFTER.png`: previous QA3 static vs QA4 static.
- `docs/studio/evidence/qa4/QA4_VISUAL_DELTA.json`: 20,932 changed native pixels (9.09%); this is a pixel delta, **not quality certification**.
- `docs/studio/evidence/qa4/QA4_RUNTIME_PRESERVATION.json`: protected runtime/standards/approval files 8516, modification count 0.
- `docs/studio/evidence/logs/QA1_UNIFIED_VERIFICATION.json`: most recent automated suite; independent ART approval not established.

## Observed test & optimization
- B1 technical preflight: `TECHNICAL_EVIDENCE_PRESENT_ONLY` (human approval missing).
- B1 native-art reproducibility: 7 published outputs, two forced rebuilds, 1 validated cache hit.
- Offline art pipeline measurements (Linux/container, Python/Pillow, same QA4 build): forced 2361.2 ms / 2134.8 ms; cache-hit 824.1 ms. **Not game frame times or Windows performance.**
- Integrated verifier (last run before final report): 18 PASS, 1 EXPECTED_BLOCK, 0 FAIL. B1 is expected blocked.
- No authorized runtime optimization claimed; game/rendering/save code/asset not touched.

## Completion gates / hard limits
- ART: **concept revised; subjective quality and human B1 signoff NOT APPROVED**.
- GAMEPLAY: unchanged v30.61; browser test only. Novel QA4 art not yet integrated.
- SAVE: synthetic v1/v2 checks from QA2 only; three actual old-save generations absent.
- PERFORMANCE: offline art build/cache improvement measured; real Windows 30+ minute play, real GPU and memory not run.
- RELEASE: ZIP is a playable **old runtime preview** plus QA4 artwork source/evidence; not a new runtime art release and not approved for production.
