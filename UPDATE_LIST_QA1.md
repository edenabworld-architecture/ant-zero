# ANT ZERO v30.61 QA1 Update List

## Single development axis

P0 unified verification entrypoint. No gameplay, save, economy, runtime art, or asset changes are included.

## Implemented

- Added `VERIFY_ALL_LATEST.bat` as the single Windows verification entrypoint.
- Added `tools/verify_latest.cjs` to classify automated passes, expected approval blocks, failures, manual gates, environment, commands, durations, and short headless performance evidence.
- Made the current v30.61 browser verification cross-platform for Windows Chrome, Linux Chromium, and compatible Edge fallback.
- Moved generated runtime screenshots into `docs/studio/evidence/qa1/` so locked A0 references are never overwritten.
- Skipped redundant historical suites and obsolete exact-version tests while retaining their files as archived evidence.
- Preserved B1 as `PENDING`; an unexpected B1 gate pass is treated as a verification failure.

## Full verification result

- Automated suites: 17 PASS, 1 expected B1 block, 0 FAIL.
- Full orchestrator elapsed time: 66,703 ms on Windows 10.0.26200.
- Current browser check: 12 checks passed, zero page errors, zero failures.
- Short headless render sample: 108 frames, average 0.211 ms, p95 1.200 ms, worst 3.100 ms, cache prewarm 4.100 ms.
- The sample is not a manual playthrough, target-device frame guarantee, or long-duration memory test.
- Production map test: 1,000 seeds passed.
- Native cave route test: 1,000 seeds passed.
- Rectangular room test: 2,048 seeds passed.
- Locked standards, source fingerprints, asset fidelity, white-matte runtime, B1 evidence reproducibility, and gate bypass tests passed.

## Changed files

- `VERIFY_ALL_LATEST.bat`
- `tools/verify_latest.cjs`
- `tools/verify_v361_visual.cjs`
- `README_QA1_UNIFIED_VERIFICATION.md`
- `UPDATE_LIST_QA1.md`
- `docs/studio/QA1_VERIFICATION_CONTRACT.md`
- `docs/studio/evidence/logs/QA1_UNIFIED_VERIFICATION.json`
- `docs/studio/evidence/qa1/QA1_NATIVE_*_V361.png`
- Existing generated test reports refreshed by their authoritative suites.

## Still blocked or manual

- B1 art approval remains blocked by the user's non-approval.
- B2 and later hub implementation remains blocked by B1.
- Real Windows long-play, three real historical save generations, long-duration memory trend, and final release approval were not performed.

