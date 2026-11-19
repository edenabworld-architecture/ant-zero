# ANT//ZERO — Master TODO B3.2 (2026-11-19)

- [APPROVED] B0 A-type 3×3 top-down structure and source-art coding approach.
- [APPROVED] B1 QA12 approved queen key art.
- [APPROVED] B2 QA13 queen room actually integrated into the game.
- [IMPLEMENTED / AUTOTEST_PASS / USER_PENDING] B3 9-room hive, camera/minimap/locks/first-exit + seven distinct source-native chamber focal zones. No claim of final art approval.
- [BLOCKED] B4 queen evolution stages 0–5 and three real generations of saved game migration.
- [BLOCKED / PARTIAL_LEGACY] B5 three core biological facilities, three-stage build, costs, expedition-return construction commit.
- [BLOCKED / PARTIAL_LEGACY] B6 23 colonies in 4–5 biomes; three recommended colonies, remembered expedition and fast launch.
- [BLOCKED] B7 captive rescue, NPC settlement and excavation slots.
- [BLOCKED / PARTIAL_LEGACY] B8 four death-source types, detailed report, external Windows/manual long-play and release gate.

## B3.2 completed in code
- Seven rooms: depot, research, soldier brood, larval nursery, archive, waste digestion, expedition preparations.
- 72 deterministic original source sprite instances, two large per-room visual anchors, central movement space free.
- Gold reference ecology: original `genRoom(combat)`, Claude pixel masks, source palette and existing glow.
- Zero new PNG assets. Queen and exit runtime owner source preserved.
- Full source asset SHA digest restored for 8,291 files by restoring original CRLF of two JSON contracts.
- Local Chromium 12/12 checks; map 1000, route 1000, chamber 2048 seed tests; D1 and D2 tests passed.
- Full overall historical test 31 PASS / 1 B3 expected block / 1 unavailable QA12 baseline FAIL. No fabricated PASS.

## Remaining single-axis priority
1. [MANUAL_PENDING] User B3 visual review; verify 9 rooms, floor clearance, identity, HUD and first departure.
2. [UNVERIFIED] QA13 historical QA12 exact source baseline external folder, actual old saves 3 generations, Windows extended play.
3. [BLOCKED] B4 queen 0–5 growth system (only after B3 approval).
4. [BLOCKED] B5 build system, B6 biome expeditions, B7 NPC/POW, B8 death report.
5. [LATER] three colony vertical slices; six melee jaw weapons; six ranged biology organs; projectile language; gene/R&D item pool; 5 then 10 ecology actives; 24 destructible ecologies across colonies; boss rotation; 7-body-part visual amputations; daily challenge and telemetry; complete all media comparisons using original Claude pixel source.
