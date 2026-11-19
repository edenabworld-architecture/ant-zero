#!/usr/bin/env python3
from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
import time
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
TARGETS = [
    "production/art/b1_queen_room_a/background_640x360.png",
    "production/art/b1_queen_room_a/architecture_640x360.png",
    "production/art/b1_queen_room_a/foreground_640x360.png",
    "production/art/b1_queen_room_a/lighting_640x360.png",
    "production/art/b1_queen_room_a/B1_queen_room_native_640x360.png",
    "docs/studio/evidence/B1_queen_room_keyart.png",
    "docs/studio/evidence/B1_vs_expedition.png",
    "docs/studio/evidence/B1_A1_mass_640x360.png",
    "docs/studio/evidence/qa5/B1_QA5_ORDERED_BEFORE_AFTER.png",
    "docs/studio/evidence/qa5/QA5_ORDERED_LAYOUT_CONTRACT.json",
    "docs/studio/evidence/qa6/B1_QA6_QUEEN_ANATOMY_BEFORE_AFTER.png",
    "docs/studio/evidence/qa6/QA6_QUEEN_ANATOMY_CONTRACT.json",
    "docs/studio/evidence/qa7/B1_QA7_ORGANIC_ENVIRONMENT_BEFORE_AFTER.png",
    "docs/studio/evidence/qa7/QA7_ORGANIC_ENVIRONMENT_CONTRACT.json",
]


def hashes() -> dict[str, str]:
    return {relative: hashlib.sha256((ROOT / relative).read_bytes()).hexdigest() for relative in TARGETS}


def render(force_rebuild: bool = True) -> float:
    started = time.perf_counter()
    result = subprocess.run(
        [sys.executable, "tools/render_b1_queen_keyart_a.py"],
        cwd=ROOT,
        text=True,
        capture_output=True,
        check=False,
        env={**os.environ, 'AZ_B1_FORCE_REBUILD': '1'} if force_rebuild else os.environ.copy(),
    )
    elapsed = (time.perf_counter() - started) * 1000
    if result.returncode:
        raise SystemExit(result.stderr or result.stdout)
    return elapsed


first_ms = render()
first = hashes()
second_ms = render()
second = hashes()
cache_ms = render(force_rebuild=False)
third = hashes()
if first != second or second != third:
    raise SystemExit("B1 keyart build is not deterministic")
print(json.dumps({
    "status": "PASS",
    "deterministic_outputs": len(TARGETS),
    "first_build_ms": round(first_ms, 3),
    "second_build_ms": round(second_ms, 3),
    "verified_cache_hit_ms": round(cache_ms, 3),
    "note": "Offline art-build time only; not game runtime performance."
}, indent=2))
