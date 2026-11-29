# Hive Base Player Art Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce reviewable unarmed base-player concepts from one colony body grammar.

**Architecture:** Keep the three static concepts outside the runtime asset index. Preserve original transparent sources, convert each with one pinned PixelForge configuration, and collect visual review before direction and animation production.

**Tech Stack:** PNG, PixelForge.exe, ANT//ZERO 640×360 game canvas.

**Spec:** `docs/PLAYER_BASE_BODY_DESIGN.md`

## Global Constraints

- Common head–thorax–abdomen skeleton, six attached legs, two antennae, modest attached jaws.
- Queen-related ivory/mushroom-grey palette; no weapon, armor, face expression or DNA organ in base form.
- Visual differences are small but visible individual variations; preserve future DNA attachment anchors.

## Review Focus

- Are A1 and A2 distinguishable at native game scale?
- Does a pale body remain readable against the hive floor and queen?
- Do all six legs and both antennae remain attached after conversion?
- Does the 64px art fit the eventual 88px runtime pivot without clipping?
- Are marks visible without implying an already expressed DNA trait?

---

### Task 1: Static concept set

**Files:** `art_sources/player/hive_base_v2/*.png`, `assets/player_candidates/hive_base_v2/*.png`

- [x] Create three single-direction unarmed source concepts with one colony grammar.
- [x] Convert each with PixelForge at 64×64, ten colors, cell two.
- [x] Inspect the converted images side by side and record limitations.

### Task 2: Selection and normalization

**Files:** `assets/player_candidates/hive_base_v2/*`, `assets/player/`

- [ ] Obtain visual selection or requested revision from user.
- [ ] Normalize the selected form and individual variations to one 88×88 pivot.
- [ ] Build all required directional idle/walk states from the selected seed.
- [ ] Test player render in hive and expedition at 640×360; eliminate separate weapon overlay in unarmed state.
