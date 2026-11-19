# QA3 B1 — Single-axis native pixel art revision (UNAPPROVED)

- **Baseline:** User-supplied ANT_ZERO_v30_61_QA2_STABILITY_PLAYABLE.zip (SHA-256: 4e2d9b5a20cd0ec0a4019dc858240270a03d7869d953a9594d9428d0d2a763da)
- **Fixed rules:** AGENTS.md, ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.docx, ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.pdf
- **Approved spatial arrangement:** ADR-001 option A; B0 recorded APPROVED.
- **User art decision:** Existing hub REJECTED; this revision is a **new static candidate, not approved**. B1 PENDING remains unchanged.
- **Scope:** Single B1 queen-floor art candidate. No game module, economy, save, entrypoint, gameplay, or runtime renderer modifications.
- **Changed authoring file:** `tools/render_b1_queen_keyart_a.py` (replace B1 candidate in place, do not add a version overlay module)
- **Output:** 4 compositable native RGBA scene layers; native 640x360; 2x nearest enlarged; side-by-side expedition vs concept comparison; monochrome composition mass study.
- **Art reference:** expedition runtime screenshot is *REFERENCE_ONLY*; previous rejected hub screenshot remains *REJECTED*. Neither has been altered.

## Evidence

- `docs/studio/evidence/B1_queen_room_keyart.png`: **CODE-GENERATED STATIC KEYART**, not a game screenshot.
- `production/art/b1_queen_room_a/B1_queen_room_native_640x360.png`: native static keyart.
- `docs/studio/evidence/B1_vs_expedition.png`: LEFT **REAL EXPEDITION SCREENSHOT (old build)** / RIGHT **STATIC ART CANDIDATE (not in game)**.
- `docs/studio/evidence/B1_A1_mass_640x360.png`: authored composition map.
- `docs/studio/evidence/logs/QA3_B1_ART_PREFLIGHT.json`: preflight full technical gate.
- `docs/studio/evidence/logs/QA3_B1_ART_REVISON_AUDIT.json`: previous ZIP comparison / runtime immutable file audit / test environment.
- `docs/studio/evidence/logs/QA1_UNIFIED_VERIFICATION.json`: full suite results, not art approval.

## Complete / incomplete

| Axis | Independent judgment | Evidence |
|---|---|---|
| Design | ADR-001 A retained | JSON gate / existing ADR approval |
| ART | STATIC REVISION, **NOT APPROVED** | 640 native + comparison; human approval absent |
| GAMEPLAY | Old game unchanged | runtime-file hashes / original game checks |
| SAVE | Synthetic QA2 passes; real 3 historical generations not run | QA2 report |
| PERFORMANCE | Offline deterministic bake and short headless sample only; Windows long session not run | B1 repro + QA2 |
| RELEASE | BLOCKED B1 | `node tools/studio_gate.cjs gate B1` correctly nonzero |

**Performance contract:** No runtime fps or memory improvement claimed; replacing a baked 640x360 visual deliverable is not proof of runtime optimization. The game still runs the old art. The source generator is deterministic and exported PNGs are pre-rasterized (`optimize=True`), removing any need to procedurally draw this new composition during gameplay if it is later integrated.

**Manual review needed:** At 640x360, inspect queen anatomy as an ant, readability of brood and exit, color parity with expedition, physical floor navigation/occlusion, and whether the artwork is sufficiently mature. Then only after specific user approval, B2 can integrate and benchmark the visual in the actual game.
