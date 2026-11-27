# ANT//ZERO — R03/R04 backup checkpoint (2026-11-28 KST)

Status: **art acceptance FAILED; R03/R04 unfinished; runtime regression unverified.**
This is a documentation checkpoint only, not a release or an approved Golden asset set. No new game binaries, assets, or runtime modules are committed by this checkpoint.

Base: main at `411d4bb684a9a7a4ab05c685c82dd570d70e42b2`.
The main branch and existing work branches must not be overwritten. Do not merge rejected candidate art into the approved game. R05 and later are out of scope.

## Latest local artifacts (NOT uploaded by this checkpoint)

| Filename | Bytes | SHA-256 |
|---|---:|---|
| ANT_ZERO_R34_REBUILD_CANDIDATE_GAME.zip | 127851996 | 4606e9b2020d4b8e1b03c8e05eb287075119220386dd7262e5b479122615ba11 |
| ANT_ZERO_R34_REBUILD_CANDIDATE_ASSETS.zip | 5233121 | 7c9f99d1e8b593561e8320dcc0df43363e1779a5f56d705fc0edd7eb2f7d955f |
| ANT_ZERO_R34_NATIVE_PROTOTYPE_REVIEW.zip | 437674 | 8328957ba316d03020c829c0d76200a1fae2a04004b4b8eb35a06c5010eca616 |
| ANT_ZERO_R03R04_GOLDEN_REBUILD_TODO.md | 8465 | 00f8d19359804eae0ef389b3aa795ad5a7179eb163c5c04f7c26762a3a7c4c15 |

## Latest visual prototype
12 distinct 40x64 transparent rock PNGs, 13-color limit; independent 2D projected pixel shapes, not true 3D mesh production. Not integrated into the game. Static straight, curved, arena and actual-room geometry renderings were reviewed. Actual-room boundary clipping was observed. Art fails Golden quality (silhouette variation, cap detail, strata depth, rock clustering and palette density). No six-material expansion or new game ZIP was produced for this prototype.

## Remaining acceptance gates
T1 reference decomposition; T2 representative rock archetypes; T3 layered cut faces; T4 deliberate pixel clusters; T5 natural wall assembly; T6 six distinct material grammars; T7 three representative layout fixtures; T8 native game-scale visual QA; T9 topology/autotile regression; T10 Golden acceptance and live play QA.
No illustration downsampling, interpolation, or mass replication of rejected prototypes. Preserve approved assets. Keep runtime ZIP and development ZIP separate. Use visual quality, not counts, as the acceptance gate.

## Backup limitations
The current game ZIP exceeds GitHub's 100 MiB individual ordinary Git file limit. Local archive bytes were not transferred by the connector. Preserve these separately in a private backup/release or unpacked source tree using authenticated Git, after reviewing third-party reference licenses. External style reference images excluded. This document is not proof of a full backup.
