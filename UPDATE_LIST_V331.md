# ANT//ZERO v30.31 — development status

## Implemented / automated tests passed

1. Isaac-scale rectangular cave chamber profiles: 8 seeded sizes, coherent wall/floor collision, four physical exits, hero/boss spawn sanity, no hub art changes.
2. Player (~26-pixel silhouette) and enemy species/rank screen-space size standardization. Original PNG RGBA and animation atlases preserved.
3. White-card combat render guard: faster audits, better opaque-white rectangle detection, quarantined frame recovery, native Claude-derived 96×96 art instead of low-quality placeholder when available.
4. Existing native caves, E-only travel, map graph, room revisits, memory-protected PNG corpus and save schema preserved.
5. Automated: 1000 real maps/27,804 rooms, 1000 cave graph tests, 2048 room seeds, white-card combat renderer injection/rollback and recovery check, 8,127 actor PNGs, 164 modules, valid source wiring.

## Partial / manual QA still required

- **01 visual integrity:** actual Windows long-run verification and identify monster IDs where user saw a white card; guard improvement is not an authoritative claim that every case is eliminated.
- **02 cave entrances:** manual full-direction save/backtrack/restart verification across real runs.
- **Isaac room scale:** manual gameplay legibility, collisions and native art coherence at the requested screen size.

## Not yet implemented (next concentrated update)

03. Destructible ecology 24-species conversion; 04. damaged-limb status menu; 05. expedition choice reduction; 06. hive rebuild; 07. 6 jaw classes and bullet defenses; 08. native ranged bullets; 09. DNA research/active unlocking; 10. colony/boss verification and rotation; 11. 1-hour performance, older-save conversion and repeated clears.
