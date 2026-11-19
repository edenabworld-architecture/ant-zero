# ANT//ZERO v30.61 / D1 Behavior-Lock Report

## Scope and verdict

- **Status:** `AUTOTEST_PASS` for D1 narrow existing-game characterization; `MANUAL_PENDING` for human review and historical save verification. **D2 NOT STARTED**.
- Base: user QA7 v30.61, with D0 debt survey attached. No gameplay or image code changed.
- B0 recorded approval as supplied, **B1 PENDING / BLOCKED**. No new art was adopted.
- Explicit note: `ANT_ZERO_DEBT_CODEX_BRIEF.md` text was not present in the source zip or verified as an attached standalone document; D1 conforms to D0→D1→D2 sequence explained in conversation and three locked standards, not to unverifiable clauses of missing file.

## Implemented D1 tools

1. `tools/debt_d1_behavior_lock.cjs`: Chromium isolated profile + in-memory localStorage. Tests fresh hub, new seeded expedition, 8 update frames, player/enemy hit, live save, resume, leave and rewards, training non-earning, enemy kill drops, seeded map reproducibility, synthetic legacy v1 read/backup/corruption recovery.
2. `docs/debt/D1_expected_behavior.json`: 23 locked stable observations from QA7. This is deliberately *not* regenerated on test runs; future cleanup that alters behavior will fail and require explicit review.
3. `tools/debt_d1_contract_guard.cjs`: 55 behavioral assertions and 23 golden observation comparisons; fails fast on regression or test failure. Source SHA recorded as provenance, not equality-gated to permit planned refactoring.
4. `tools/debt_d1_targeted_verify.cjs`: standards, protected source, static current build, isolated save, Chrome hub, D1 contract and expected B1 blocking.
5. `VERIFY_DEBT_D1.bat`: Windows entrypoint. Also registered D1 suite in `tools/verify_latest.cjs` for full verification once longer checks are available.

## Executed evidence

- D1 browser invariants: 55/55 PASS. Golden fields: 23/23 PASS. Repeated twice with same result after baseline capture.
- Mutation check: when test-only golden roomCount was intentionally set to 999, guard correctly returned a nonzero exit. Golden restored and tests returned PASS.
- Targeted suite: 6 PASS + 1 EXPECTED_BLOCK for B1.
- Game HTML/modules/assets/approvals/standards/launcher identical to input D0 ZIP; exact file count and SHA checks in `D1_protection_audit.json`.
- **Full suite: INCOMPLETE**, previous `node tools/verify_latest.cjs` run completed first 10 checks, then hit external command time limit during native route 1,000-seed test. Cannot claim a full-suite PASS. Full launcher still includes this slow test.

## Known observations / not accepted as proof of overall correctness

- Live checkpoint HP in synthetic test: initial 73, restored 72.8 (difference -0.2). Test guards a maximum 0.5 discrepancy, documents the mismatch, and must be tightened after an approved fix.
- Individual simulation frame timing in `D1_behavior_lock_results.json` is a local browser sample, *not a comparable FPS benchmark*. Since game runtime is unchanged, **no game FPS/memory improvement is claimed**. The optimized contribution here is repeatable non-destructive regression detection with a fixed golden file.
- Browser synthetic save tests are **not** tests of three real historical user saves. Windows manual play not executed.
- No D2 dead-module removal and no D3/D4 override reduction in this update. 196 modules / 830 statically counted prototype assignments remain unchanged.
- B1 art remains rejected and not applied to the playable scene; B2+ stay blocked.

## Replication

On Windows, run `VERIFY_DEBT_D1.bat` (Node.js 18+, Chrome or Edge installed). Full older verification remains `VERIFY_ALL_LATEST.bat`. Browser evidence in `docs/debt/D1_behavior_lock_results.json`, report in `D1_guard_results.json`, targeted result in `D1_targeted_results.json`. D0 survey remains under `docs/debt/D0_*`.

## Next: D1 manual review, then D2

- Review this baseline and historical save sample inputs. Do not delete any of the eight possible unreferenced modules until their alternate entrypoints and documentation dependencies are verified.
- Do not rewrite owner chains while D1 fixes are unapproved; use explicit changesets and old/new behavioral guard comparisons.
- Resolve full integration suite timeout before treating a future release as `AUTOTEST_PASS` end-to-end.
