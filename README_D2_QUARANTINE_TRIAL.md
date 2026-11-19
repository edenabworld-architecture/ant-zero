# ANT//ZERO — D2 Reversible Quarantine Trial

- Current runtime loads 188 modules. D2 moves **eight non-loaded historical .js files** from `modules/` to `legacy/d2_quarantine_modules/`; the original SHA-256 data is preserved in the ZIP and no game logic, image asset, original HTML, Windows runner, locked standards, or approval record is edited.
- `modules/`: 196 → 188 physical JS; current HTML script count **188 → 188**; **no runtime performance gain is asserted** (the eight scripts were never loaded).
- Historical version test scripts that read the former paths will not be operable in this trial unless you run `node tools/debt_d2_restore.cjs`; restore copies files back and leaves SHA-256-backed archive. Current unified v30.61 tests must still run without restore.
- To verify: `node tools/debt_d2_archive_guard.cjs`, `node tools/debt_d1_contract_guard.cjs`, `node tools/verify_latest.cjs` (expected B1 block).
- This is a **reversible D2 candidate**, **not final user approval**, **not a new B1-approved art build**, **not a new gameplay feature**.
- Manual D1 signoff and historical save originals remain pending. Final D2 adoption depends on project director acceptance after diff/QA review.
