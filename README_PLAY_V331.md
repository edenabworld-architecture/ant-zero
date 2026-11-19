# ANT//ZERO v30.31 — Isaac-scale cave chambers · Claude-native art guard

Windows: `RUN_WINDOWS_STABLE.bat`. If an older ANT//ZERO server remains open, close its command window first: the launcher deliberately retains `127.0.0.1:8765` for local save continuity. Do not clear browser storage.

## Updated (implementation, automated checks passed)

- Eight real rectangular/beveled cavern playfields replace eight oval variants in expedition `genRoom`. Hub's original art footprint remains untouched. 640×360 authored world/HUD canvas, existing Claude-native ground/wall textures, 164 module runtime, hazards, enemy AI and save schemas are preserved.
- All room collision checks and actual floor polygons are derived from the same rectangular geometry. Cardinal physical cave mouths are preferentially placed near each wall, with obstacle and hazard rejection, E-key travel, revisits and per-room save cache preserved.
- Player art downscaled to approximately 26 pixels of visible alpha extent from its 42-pixel native content, while maintaining native 88×88 RGBA directional frames. Non-royal / elite / royal sprite size tiers are standardized, preserving original pose art.
- The combat integrity guard is run more frequently, detects partial opaque-white matte sprites and quarantines detected white-card instances; native 96×96 Claude-derived ant art is the first fallback. Source PNGs are never overwritten or re-painted. Fallback rendering is tracked separately from successful pristine rendering.

## Verifications

`VERIFY_ALL_V331.bat` (requires Node.js) runs startup / scripts & references, 1000 production map seeds (27,804 rooms), 1000 cave-door/backtrack/save seeds, 2048 rectangular-room seeds including every entrance and boss/player spawn, a simulated two-frame opaque-white combat sprite recovery/quarantine check, and 8,127 actor PNG integrity checks.

**Incomplete:** actual Windows full-expedition playtest, frame-by-frame recording, and manual review of the specific white-background monsters observed on the user's installation. Automated tests do not certify every frame of every enemy renderer. Do not mark final art QA passed yet.
