# ANT//ZERO v30.61 — B3.2 Claude-source ecology rooms

Base: `work/b3-1-interior-clarity` at `637c45961e0b83741a893d38c8bb13131a20551f`.

Status: B3 is IMPLEMENTED / AUTOTEST_PASS / USER_APPROVAL_PENDING. B4 is BLOCKED.

Seven rooms are reconstructed directly in the live `modules/hive_native_parity_v361.js` renderer with the original Claude-source ecology sprites/masks/palette and genRoom combat geology. No generated game PNG. The queen room and departure tunnel original code are protected.

The two royal art-contract JSON files had been converted from CRLF to LF on GitHub, causing the 1,551-byte mismatch. Their exact approved QA7 byte content was restored, and `.gitattributes` disables newline normalization for those specific files. Art asset PNG files did not change.

Validation commands:
- `node tools/studio_gate.cjs standards`
- `node tools/studio_gate.cjs source`
- `node tools/verify_b3_2_layout.cjs`
- `node tools/verify_v361_static.cjs`
- `node tools/verify_v361_visual.cjs --b3`
- `node tools/verify_latest.cjs`

Full 33-gate test previously ran in local Linux: 31 PASS, 1 EXPECTED_BLOCK (B3), 1 historical QA13 source-preservation FAIL due unavailable absolute QA12 historical folder. Do not count this as full PASS. Windows long-play and actual old-save three-generation QA remain outstanding.

Windows launcher: unpack repository ZIP and run `RUN_WINDOWS_STABLE.bat`. Repo archive is runnable source, not installer. B3 art requires actual user approval before B4.
