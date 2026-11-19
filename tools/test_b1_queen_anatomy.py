#!/usr/bin/env python3
from __future__ import annotations

import importlib.util
import json
from pathlib import Path

from PIL import Image, ImageChops


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "tools/render_b1_queen_keyart_a.py"
CONTRACT = ROOT / "docs/studio/evidence/qa6/QA6_QUEEN_ANATOMY_CONTRACT.json"
BASELINE = ROOT / "docs/studio/evidence/qa7/QA6_BASELINE_ARCHITECTURE_640x360.png"
CANDIDATE = ROOT / "production/art/b1_queen_room_a/architecture_640x360.png"

spec = importlib.util.spec_from_file_location("b1_queen_source", SOURCE)
module = importlib.util.module_from_spec(spec)
assert spec and spec.loader
spec.loader.exec_module(module)

assert len(module.QUEEN_LIMBS) == 6
assert all(len(limb) == 5 for limb in module.QUEEN_LIMBS)
assert len(module.QUEEN_ANTENNAE) == 2
assert all(len(antenna) == 4 for antenna in module.QUEEN_ANTENNAE)

payload = json.loads(CONTRACT.read_text(encoding="utf-8"))
counts = payload["anatomy_counts"]
assert counts == {
    "legs": 6,
    "joints_per_leg": 5,
    "hip_sockets": 6,
    "gaster_tergites": 5,
    "petiole_nodes": 2,
    "antennae": 2,
    "mandibles": 2,
    "dealation_scars": 2,
}
assert payload["approval"] == "B1_PENDING"
assert payload["scope"] == "static art concept only; no runtime integration"

baseline = Image.open(BASELINE).convert("RGBA")
candidate = Image.open(CANDIDATE).convert("RGBA")
assert baseline.size == candidate.size == (640, 360)
protected = tuple(payload["queen_bounds"])
baseline_crop = baseline.crop(protected)
crop = candidate.crop(protected)
assert ImageChops.difference(baseline_crop, crop).getbbox() is None
color_counts = crop.convert("RGB").getcolors(maxcolors=crop.width * crop.height)
assert color_counts is not None
unique_colors = len(color_counts)
assert unique_colors >= 35

print(json.dumps({
    "status": "PASS",
    "legs": len(module.QUEEN_LIMBS),
    "joints_per_leg": 5,
    "antennae": len(module.QUEEN_ANTENNAE),
    "gaster_tergites": counts["gaster_tergites"],
    "qa6_queen_architecture_preserved": True,
    "queen_region_unique_colors": unique_colors,
    "approval": "B1_PENDING",
}, indent=2))
