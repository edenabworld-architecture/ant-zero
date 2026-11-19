#!/usr/bin/env python3
"""Inventory all shipped art and route it through the studio approval gates."""
from pathlib import Path
from collections import Counter
import hashlib
import json

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
OUT = ROOT / "docs/studio/evidence/qa11/QA11_ALL_ART_REBUILD_INVENTORY.json"


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


pngs = sorted(ASSETS.rglob("*.png"))
groups = Counter(path.relative_to(ASSETS).parts[0] for path in pngs)
code_sources = sorted(
    path.relative_to(ROOT).as_posix()
    for path in (ROOT / "modules").glob("*.js")
    if any(token in path.name for token in ("claude", "pixel", "ecology", "hive"))
)
result = {
    "schema": "antzero-qa11-all-art-rebuild-inventory-v1",
    "status": "INVENTORIED_GATE_ORDERED_NOT_ALL_REBUILT",
    "asset_png_count": len(pngs),
    "asset_top_level_groups": dict(sorted(groups.items())),
    "aggregate_sha256": hashlib.sha256("\n".join(f"{p.relative_to(ROOT).as_posix()}\0{sha(p)}" for p in pngs).encode()).hexdigest(),
    "historic_code_native_sources": code_sources,
    "mandatory_method": "EMPTY_CANVAS_OR_AUTHORITATIVE_SOURCE_SPRITE_CODE_NATIVE_PIXEL_PREBAKE",
    "forbidden": ["IMAGE_GENERATION", "PREVIOUS_PNG_PAINT_BASE", "RUNTIME_PLACEHOLDER_PRIMITIVES", "UNMASKED_RANDOM_SCATTER"],
    "gate_order": [
        {"gate": "B1", "scope": "queen chamber static art", "status": "QA11_CANDIDATE_MANUAL_PENDING"},
        {"gate": "B2", "scope": "queen chamber runtime actors animation interaction lighting", "status": "BLOCKED_BY_B1"},
        {"gate": "B3", "scope": "hub topology room tiles roots props navigation art", "status": "BLOCKED_BY_B1_B2"},
        {"gate": "B5", "scope": "three facilities and three visual stages", "status": "BLOCKED_BY_PRIOR_GATES"},
        {"gate": "B6", "scope": "expedition selection colony ecology map presentation", "status": "BLOCKED_BY_PRIOR_GATES"},
        {"gate": "B7", "scope": "NPC prisoners expansion and remaining hub art", "status": "BLOCKED_BY_PRIOR_GATES"},
        {"gate": "POST_B2_ART_TRACK", "scope": "player enemies bosses projectiles items HUD and effects", "status": "INVENTORIED_NOT_STARTED"},
    ],
    "note": "The user authorized a total art rebuild, but AGENTS requires one gate and one large axis at a time. QA11 rebuilds B1 only and inventories the rest without bypassing approval.",
}
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps({"pngs": len(pngs), "groups": len(groups), "code_sources": len(code_sources), "status": result["status"]}, ensure_ascii=False))
