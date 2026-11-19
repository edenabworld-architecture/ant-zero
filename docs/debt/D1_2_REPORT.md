# ANT//ZERO D1.2 — checkpoint-state correction

## Scope
- Source: `ANT_ZERO_v30_61_QA7_D1_1_FULL_VERIFICATION_PLAYABLE.zip` / SHA-256 `5c8033289c86ba953524d047117be30e3ad74cd7d8bdf47223e181dd8e4c334a`.
- Single active method owner modified, `modules/companion_combat_rule_v306.js` (existing method, not another overlay).
- Existing test plus baseline threshold tightened in `tools/debt_d1_behavior_lock.cjs` and `docs/debt/D1_expected_behavior.json`.
- Zero new game assets, no art adoption, no save schema change, no approved stage advance.

## Root cause
- `RunState.capture` stored 73 HP correctly and base `enterResume` and `RunState.restore` applied 73. A following `Player.recalc` call in the hero growth calculation scaled this to 72.8 (126 / 135 × 78) after the checkpoint state had been applied. The final owner `RunScene.enter` now reasserts the authoritative saved HP once all the existing recalc and companion-normalization work has completed.
- Live checkpoint HP: `saved.live.player.hp` when finite; fallback to `saved.p.hp`; entry checkpoint uses `saved.p.hp`; clamp [1, final player.maxhp]. Nonfinite saved HP is not applied.

## Test evidence
- `node tools/debt_d1_contract_guard.cjs` : 58/58 PASS, 23 golden observations, exact delta = 0.
- `node tools/verify_latest.cjs` : 22 PASS, 1 EXPECTED_BLOCK, 0 FAIL.
- 1 / 17.25 / 126 HP synthetic live checkpoint cases all exact; v1 synthetic legacy restore and backup recovery pass.
- `docs/debt/D1_2_FULL_VERIFICATION.log`, `docs/debt/D1_2_performance_comparison.json`, `docs/debt/D1_2_visual_preservation.json`.

## Limitations
- Three original historical user saves NOT AVAILABLE; the fixture checks are not a substitute.
- No Windows 30-minute human play, no human art approval. B1 remains PENDING and B2+ BLOCKED.
- No FPS speedup or long-run memory improvement claimed. Accelerated render timings vary by host load and do not establish optimization gains.
- D2 dead-module removal postponed pending D1 human review; source count remains 196 with 188 HTML-loaded scripts.
