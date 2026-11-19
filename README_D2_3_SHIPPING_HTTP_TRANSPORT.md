# ANT//ZERO v30.61 QA7 — D2.3 shipping HTTP transport parity

**Status:** `AUTOTEST_PASS` (HTTP transport only) / `MANUAL_PENDING` (D2 acceptance). The D2 quarantine is reversible. Neither permanent deletion nor B1 art approval is implied.

## Delivered axis

- Added `tools/debt_d2_http_probe.cjs`: starts unmodified `tools/run_local.cjs --no-open` on the fixed shipping `127.0.0.1:8765` origin and requests all **188 external script URLs** using an isolated Node HTTP client. Each HTTP 200 response body is SHA-256 compared with its on-disk module. The 8 quarantined routes must give HTTP 404; when temporarily restored they must give HTTP 200 and exact original hashes.
- Added `tools/debt_d2_http_parity.cjs`: runs both states via the existing verified `tools/debt_d2_with_legacy.cjs` short-lived restore wrapper. Confirms 188 active modules serve identical bytes in both states, old files are removed after testing, archive hashes unchanged and B1 stays `PENDING`.
- Added one gate to `tools/verify_latest.cjs` and `VERIFY_DEBT_D2.bat`. No new runtime module or version overlay. All 188 game modules, HTML, saved-data logic, images and user approvals are unchanged.

## Reproduction / measurable evidence

```
node tools/debt_d2_http_parity.cjs
node tools/debt_d2_archive_guard.cjs
node tools/debt_d1_contract_guard.cjs
node tools/verify_latest.cjs
```

- Expected audit: `docs/debt/D2_3_HTTP_PARITY_SUMMARY.json` with 17/17 PASS; two raw transport reports with 17/17 checks each, 188 active responses 200 per mode. A 404 response for an absent archived module is **expected**, not an application failure.
- D2.3 uses **actual localhost HTTP responses from the shipping game server**, not the page's Chromium network event stream.
- Chromium `Page.navigate` to localhost returned `net::ERR_BLOCKED_BY_ADMINISTRATOR` within this execution environment, so **real-browser HTTP request tracing is not claimed as passed**. Existing isolated Chrome D1 behavior checks still apply, but they inline the current game source for test isolation.
- Transport timings are client-side measured in this environment; do not interpret as the game's FPS or an optimized page load.

## Remaining / explicit gates

- D2 permanent deletion: `MANUAL_PENDING`. D3/D4 cannot start until human signoff under `AGENTS.md` article 11.
- D1 actual three-generation legacy save fixture set: missing; synthetic tests do not replace it.
- Windows manual long-play: outside this automated execution; final external QA.
- B1 queen-room art: `PENDING`, **not approved**; B2+ implementation remains `BLOCKED`.
