# D2.3 — Human acceptance checklist (not signoff)

This checklist is evidence for the user / overall director. It is **not** an approval record. The eight D2 quarantined modules have not been permanently deleted.

- [ ] Review `docs/debt/D2_QUARANTINE_MANIFEST.json` for all eight original names, hash and rollback references.
- [ ] Confirm the current HTML contains exactly 188 external module references, none of the eight old modules.
- [ ] Review D1 behavior lock 58 checks plus 23 stable observed fields and D2.2 parity report.
- [ ] Review D2.3 transport traces: all 188 active modules HTTP 200 and identical to disk in both states; old paths HTTP 404/200 as expected.
- [ ] Check automatic restoration still leaves the eight archived original files and no restored copies.
- [ ] Perform Windows human play / saved-data replay independently (not certified by current automated checks).
- [ ] Explicitly decide whether the archived copies may ever be removed. Without a recorded decision, keep them intact and **do not start D3**.

**Hard gate:** B1 art remains unapproved. B2+ hub gameplay development remains blocked. These engineering tests cannot approve art or release.
