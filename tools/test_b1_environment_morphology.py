#!/usr/bin/env python3
from __future__ import annotations

import hashlib
import importlib.util
import json
from pathlib import Path

from PIL import Image, ImageChops


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "tools/render_b1_queen_keyart_a.py"
CONTRACT = ROOT / "docs/studio/evidence/qa7/QA7_ORGANIC_ENVIRONMENT_CONTRACT.json"
BASE = ROOT / "docs/studio/evidence/qa7"
ART = ROOT / "production/art/b1_queen_room_a"

spec = importlib.util.spec_from_file_location("b1_environment_source", SOURCE)
module = importlib.util.module_from_spec(spec)
assert spec and spec.loader
spec.loader.exec_module(module)

payload = json.loads(CONTRACT.read_text(encoding="utf-8"))
counts = payload["environment_counts"]
assert counts == {
    "strata_shelves": 8,
    "wall_buttresses": 6,
    "excavation_scallops": 12,
    "nursery_membranes": 3,
    "nursery_root_anchors": 7,
    "brood_eggs": 13,
}
assert all(counts[name] == len(module.ENVIRONMENT_ANCHORS[name]) for name in (
    "strata_shelves", "wall_buttresses", "excavation_scallops",
    "nursery_membranes", "nursery_root_anchors"))


def changed_pixels(before: Image.Image, after: Image.Image) -> tuple[int, tuple[int, int, int, int] | None]:
    diff = ImageChops.difference(before.convert("RGB"), after.convert("RGB"))
    raw = diff.tobytes()
    count = sum(1 for offset in range(0, len(raw), 3)
                if raw[offset:offset+3] != b"\x00\x00\x00")
    return count, diff.getbbox()


old_background = Image.open(BASE / "QA6_BASELINE_BACKGROUND_640x360.png")
new_background = Image.open(ART / "background_640x360.png")
background_pixels, background_box = changed_pixels(old_background, new_background)
assert background_box is not None and background_pixels >= 1000

old_architecture = Image.open(BASE / "QA6_BASELINE_ARCHITECTURE_640x360.png")
new_architecture = Image.open(ART / "architecture_640x360.png")
architecture_pixels, architecture_box = changed_pixels(old_architecture, new_architecture)
assert architecture_box is not None and architecture_pixels >= 2500
# Architecture changes are nursery-only; queen/offering/cradle art stays fixed.
assert architecture_box[0] >= 40 and architecture_box[1] >= 80
assert architecture_box[2] <= 245 and architecture_box[3] <= 216


def rgba_digest(path: Path) -> str:
    # Verify the PNG is intact and compare the *actual* art pixels, not encoder
    # choices (zlib level, filter strategy, or ancillary PNG metadata).
    # Raw RGBA bytes also catch RGB differences beneath alpha=0; getbbox() on
    # RGBA differences can silently miss those.
    with Image.open(path) as im:
        assert im.size == (640, 360), f"Unexpected art size: {path}"
        rgba = im.convert("RGBA")
        rgba.load()  # force full decode / CRC validation
        return hashlib.sha256(rgba.tobytes()).hexdigest()


foreground_rgba_sha = rgba_digest(BASE / "QA6_BASELINE_FOREGROUND_640x360.png")
lighting_rgba_sha = rgba_digest(BASE / "QA6_BASELINE_LIGHTING_640x360.png")
assert foreground_rgba_sha == rgba_digest(ART / "foreground_640x360.png"), "QA6 foreground pixels changed"
assert lighting_rgba_sha == rgba_digest(ART / "lighting_640x360.png"), "QA6 lighting pixels changed"
assert payload["approval"] == "B1_PENDING"

print(json.dumps({
    "status": "PASS",
    "environment_counts": counts,
    "background_changed_pixels": background_pixels,
    "background_changed_box": list(background_box),
    "nursery_changed_pixels": architecture_pixels,
    "nursery_changed_box": list(architecture_box),
    "foreground_preserved": True,
    "lighting_preserved": True,
    "foreground_rgba_sha256": foreground_rgba_sha,
    "lighting_rgba_sha256": lighting_rgba_sha,
    "comparison": "decoded RGBA pixels; exact equality, not PNG encoder bytes",
    "approval": "B1_PENDING",
}, indent=2))
