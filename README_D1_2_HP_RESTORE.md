# ANT//ZERO v30.61 — D1.2 Checkpoint Exact HP Restore

- Run: `RUN_WINDOWS_STABLE.bat`. This ZIP includes the same 188 HTML-loaded JavaScript modules and original game art.
- Functional fix: the existing final `RunScene.enter` owner in `modules/companion_combat_rule_v306.js` now restores HP from validated `live.player.hp` or `p.hp` at the end of the enter/recalculation chain. No new override/module added, no save schema altered, maxHP is still authoritative and clamps impossible HP.
- Before: saved 73, loaded 72.8. Now: saved 73, loaded 73; 1, 17.25, 126 HP boundary cases restore exactly in headless Chromium.
- Test: `node tools/debt_d1_contract_guard.cjs` asserts 58/58 observations, fixed 23 reference fields, and zero checkpoint HP difference.
- Full test: `node tools/verify_latest.cjs`; 22 PASS / 1 B1 EXPECTED_BLOCK / 0 FAIL, 23 total. Actual logs and measurements: `docs/debt/` and `docs/studio/evidence/logs/QA1_UNIFIED_VERIFICATION.json`.
- B1 art remains **NOT APPROVED**; nothing newly adopted. Source pixel-art assets, launchers, master documents, approval registry are unchanged.
- Real historic save files covering 3 generations were NOT PROVIDED or tested. Windows manual gameplay and release approval are NOT PERFORMED. D2 removal still NOT STARTED.
- Performance: accelerated Chromium frame-time paired samples only, stored in `docs/debt/D1_2_performance_comparison.json`. No production FPS speedup claim.
