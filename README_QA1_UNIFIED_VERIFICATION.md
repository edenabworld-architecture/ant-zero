# ANT ZERO v30.61 QA1 Unified Verification

## Scope

This build adds one authoritative automated verification entrypoint. It does not change game runtime modules, shipping assets, save data, economy, or the unapproved hub art.

## Run

Run `VERIFY_ALL_LATEST.bat` for the full suite. Run `VERIFY_ALL_LATEST.bat --quick` for governance and current-build smoke checks only.

The machine-readable result is written to `docs/studio/evidence/logs/QA1_UNIFIED_VERIFICATION.json`.

## Decision boundary

- Automated PASS does not approve art or release.
- B1 must remain an expected block while `production/gates/approvals.json` is PENDING.
- Actual Windows long-play, save migration across real historical saves, memory growth, and user visual approval remain manual gates.
- Historical duplicate version suites are not all rerun. The orchestrator selects one current owner for each responsibility and keeps older scripts as preserved evidence.

