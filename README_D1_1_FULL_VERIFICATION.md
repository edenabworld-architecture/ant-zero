# ANT//ZERO v30.61 QA7 / D1.1 Full Integration Recheck

- **Runtime/gameplay update:** NONE. Play with `RUN_WINDOWS_STABLE.bat` as before.
- **Focused fix:** QA7 B1 environment test was comparing PNG file bytes; images encoded differently even though their 640x360 decoded RGBA pixels were identical. The test now checks strict pixel identity. No pixel art is changed or approved.
- **Full 23-stage automation:** 22 PASS + 1 EXPECTED_BLOCK (B1) + 0 FAIL. The last QA7 environment checker now passes; prior false failure is documented.
- **D1 behavior lock:** 55/55 invariants and 23/23 baseline observations pass. The prior 0.2 HP resume quantization discrepancy remains recorded, not fixed.
- **Packaging:** All 9,073 existing files from the previous D1 distribution were checked; only the art test source and five verification-result files differ. Original 17 regenerated visual files were reset byte-for-byte. The main HTML/modules/game assets/launcher/standards/approvals are unchanged.
- **Pending:** D1 historical 3 real user-save generations and human review; D2 removal/hook rewrite not performed. B1 art approval REJECTED/PENDING; B2+ BLOCKED. Windows manual gameplay not performed.
- **Performance:** Measured headless Chromium regression sample and verifier durations in `docs/debt/D1_1_FULL_VERIFICATION_REPORT.json`. These are not claims of improved game FPS.
- **Reproduction:** `VERIFY_ALL_LATEST.bat` full, `VERIFY_DEBT_D1.bat` D1 lock, `python tools/test_b1_environment_morphology.py` pixel test. B1 gate must remain blocked.
- **Evidence:** `docs/debt/D1_1_FULL_VERIFICATION_REPORT.json`, `docs/debt/D1_1_FULL_VERIFICATION.log`, `docs/studio/evidence/logs/QA1_UNIFIED_VERIFICATION.json`.
- **Important:** Separate `ANT_ZERO_DEBT_CODEX_BRIEF.md` was not available in the source; the user-supplied D0-D8 summary and locked three standards were used. No completion is claimed under unseen instructions.
