# ANT//ZERO v30.61 — B1 QA4 STATIC CONCEPT revision (UNAPPROVED)

Play old unchanged v30.61 with `RUN_WINDOWS_STABLE.bat` (Windows). Browser/game does NOT include QA4 art.

Recreate 640×360 art: `python tools/render_b1_queen_keyart_a.py` (cached if identical); forced: `set AZ_B1_FORCE_REBUILD=1` then Python command (on Unix prefix `AZ_B1_FORCE_REBUILD=1`).

Inspect `docs/studio/evidence/B1_queen_room_keyart.png` for the static concept and `docs/studio/evidence/qa4/B1_QA4_BEFORE_AFTER.png` for QA3 vs QA4.

Technical tests: `python tools/b1_art_preflight.py verify`; `python tools/test_b1_keyart_repro.py`; `node tools/verify_latest.cjs`.

`node tools/studio_gate.cjs gate B1` MUST remain BLOCKED until explicit human approval. Do not call it approved.

Full scope and results: `docs/studio/QA4_B1_ROYAL_CHAMBER_REPORT.md`.
