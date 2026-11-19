#!/usr/bin/env python3
from __future__ import annotations

import importlib.util
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "tools/render_b1_queen_keyart_a.py"
CONTRACT = ROOT / "docs/studio/evidence/qa5/QA5_ORDERED_LAYOUT_CONTRACT.json"

spec = importlib.util.spec_from_file_location("b1_art_source", SOURCE)
module = importlib.util.module_from_spec(spec)
assert spec and spec.loader
spec.loader.exec_module(module)

layout = module.LAYOUT
assert len(layout["brood_rows"]) == 13
rows = {}
for x, y, size, tilt in layout["brood_rows"]:
    band = "top" if y <= 135 else "middle" if y <= 155 else "bottom"
    rows.setdefault(band, []).append(x)
    assert 90 <= x <= 210 and 120 <= y <= 170 and 5 <= size <= 8 and -2 <= tilt <= 2
assert len(rows) == 3
assert all(xs == sorted(xs) for xs in rows.values())

fungi = layout["fungus_beds"]
assert len(fungi) == 6
assert all(x < 105 or x > 550 for x, *_ in fungi)
assert len(layout["royal_attendants"]) == 3
assert len(layout["offering_seeds"]) == 3
assert len(layout["offering_pellets"]) == 3

payload = json.loads(CONTRACT.read_text(encoding="utf-8"))
assert payload["canvas"] == [640, 360]
assert payload["approval"] == "B1_PENDING"
assert payload["authored_anchors"]["brood_rows"] == [list(row) for row in layout["brood_rows"]]
assert set(payload["functional_clusters"]) == {
    "nursery", "offering", "royal_care", "left_fungus_bed", "right_fungus_bed"
}
print(json.dumps({
    "status": "PASS",
    "functional_clusters": 5,
    "brood_rows": 3,
    "brood_eggs": len(layout["brood_rows"]),
    "bounded_fungi": len(fungi),
    "offering_groups": 3,
    "approval": "B1_PENDING",
}, indent=2))
