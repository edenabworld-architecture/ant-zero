#!/usr/bin/env python3
"""QA10: replace the artificial portal with an authored ant-burrow throat.

The QA9 material candidate is an immutable input.  This static B1 candidate
does not touch gameplay or imply user art approval.  Every coordinate is
authored and deterministic; there is no random decoration pass.
"""
from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw
import hashlib
import json
import os
import time
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "production/art/b1_qa9_material_candidate/B1_QA9_MATERIAL_CANDIDATE_640x360.png"
REFERENCE = ROOT / "docs/hub/H1_expedition.png"
APPROVALS = ROOT / "production/gates/approvals.json"
OUT = ROOT / "production/art/b1_qa10_natural_exit"
DOC = ROOT / "docs/studio/evidence/qa10"
W, H = 640, 360
ALLOWED_BBOX = (258, 24, 384, 177)


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def line(draw: ImageDraw.ImageDraw, points, fill, width=1):
    draw.line(points, fill=fill, width=width, joint="curve")


def build_image(base: Image.Image) -> tuple[Image.Image, dict]:
    image = base.copy()
    draw = ImageDraw.Draw(image)

    # Remove the circular portal, concentric rim and ladder-like rungs using an
    # irregular chamber recess.  The patch boundary follows geological seams
    # rather than a rectangular repaint.
    draw.polygon([
        (270, 48), (282, 34), (299, 29), (319, 27), (344, 30),
        (360, 40), (370, 58), (371, 84), (363, 106), (365, 132),
        (376, 155), (373, 176), (266, 176), (263, 157), (275, 137),
        (277, 113), (268, 91), (268, 66),
    ], fill=(28, 21, 34, 255))

    # Continuous open passage: it enters from beyond the upper frame and
    # flares into the queen chamber.  Crucially, no enclosing ring is drawn.
    draw.polygon([
        (310, 24), (340, 24), (345, 39), (341, 56), (347, 72),
        (342, 88), (348, 105), (342, 122), (350, 137), (345, 149),
        (336, 157), (305, 157), (296, 149), (291, 139), (299, 123),
        (294, 107), (301, 91), (296, 75), (304, 58), (302, 41),
    ], fill=(17, 14, 23, 255))
    draw.polygon([
        (317, 24), (335, 24), (339, 42), (335, 59), (341, 75),
        (336, 91), (342, 108), (336, 125), (343, 140), (337, 149),
        (329, 153), (312, 153), (304, 147), (300, 139), (306, 124),
        (301, 108), (308, 92), (303, 76), (311, 59), (308, 42),
    ], fill=(11, 10, 18, 255))

    # Left and right compacted-soil banks.  Their silhouettes are deliberately
    # unequal, like excavated ant tunnels under load.
    left_bank = [
        (264, 34), (281, 29), (302, 31), (308, 44), (305, 59),
        (297, 75), (303, 91), (296, 107), (302, 124), (295, 139),
        (302, 153), (288, 160), (271, 153), (276, 134), (274, 112),
        (270, 90), (272, 67),
    ]
    right_bank = [
        (341, 30), (360, 29), (378, 36), (374, 61), (377, 84),
        (373, 108), (370, 132), (374, 153), (356, 160), (341, 151),
        (347, 137), (340, 122), (346, 105), (340, 89), (346, 72),
        (339, 57), (345, 43),
    ]
    draw.polygon(left_bank, fill=(45, 33, 45, 255))
    draw.polygon(right_bank, fill=(48, 34, 46, 255))

    # Embedded strata provide depth without a portal bezel.  Strokes stop at
    # the passage edge and never form horizontal ladder rungs.
    left_strata = [
        ([(268, 46), (283, 39), (302, 42)], (94, 65, 66, 255), 2),
        ([(273, 65), (287, 59), (299, 62)], (62, 44, 56, 255), 2),
        ([(273, 88), (286, 83), (296, 87)], (85, 57, 64, 255), 2),
        ([(278, 111), (289, 106), (296, 110)], (61, 43, 55, 255), 2),
        ([(280, 135), (290, 130), (296, 136)], (88, 59, 65, 255), 2),
        ([(286, 153), (294, 148), (299, 151)], (65, 44, 55, 255), 1),
    ]
    right_strata = [
        ([(343, 42), (359, 39), (375, 45)], (98, 66, 69, 255), 2),
        ([(344, 62), (360, 59), (374, 65)], (66, 45, 58, 255), 2),
        ([(346, 85), (361, 82), (374, 89)], (91, 59, 68, 255), 2),
        ([(346, 109), (361, 106), (372, 112)], (64, 44, 57, 255), 2),
        ([(345, 133), (359, 129), (371, 136)], (91, 61, 67, 255), 2),
        ([(345, 151), (356, 147), (367, 153)], (68, 46, 57, 255), 1),
    ]
    for points, color, width in left_strata + right_strata:
        line(draw, points, color, width)

    # Excavation scallops and compressed clay facets read as biological digging
    # rather than manufactured masonry.
    scallops = [
        [(302, 48), (294, 52), (296, 59), (304, 61)],
        [(298, 74), (290, 80), (293, 88), (301, 90)],
        [(297, 101), (289, 107), (291, 115), (299, 117)],
        [(342, 50), (350, 55), (348, 63), (340, 65)],
        [(345, 79), (353, 84), (350, 92), (341, 94)],
        [(346, 108), (354, 113), (351, 121), (342, 123)],
    ]
    for index, points in enumerate(scallops):
        line(draw, points, (115, 74, 75, 255) if index % 2 == 0 else (79, 53, 64, 255), 2)

    # Structural root fibres curve into the soil banks.  They stay asymmetrical
    # and sparse, preventing the noisy random-decoration look rejected earlier.
    roots = [
        ([(272, 31), (281, 45), (284, 63), (294, 77)], (147, 96, 75, 255), 2),
        ([(283, 29), (290, 42), (290, 57)], (105, 70, 66, 255), 1),
        ([(371, 33), (363, 48), (361, 67), (351, 79)], (149, 94, 76, 255), 2),
        ([(377, 56), (368, 72), (366, 90), (356, 103)], (102, 67, 66, 255), 1),
    ]
    for points, color, width in roots:
        line(draw, points, color, width)

    # Small floor-facing shadow and eroded lip connect the corridor to the open
    # chamber.  It is intentionally broken, never a complete arch or threshold.
    draw.polygon([(293, 151), (305, 146), (320, 150), (335, 146), (350, 152), (357, 162), (287, 162)],
                 fill=(18, 14, 24, 255))
    line(draw, [(291, 157), (304, 151), (316, 154)], (67, 44, 57, 255), 2)
    line(draw, [(337, 151), (348, 154), (355, 161)], (74, 48, 59, 255), 2)

    contract = {
        "allowed_bbox": list(ALLOWED_BBOX),
        "passage_open_top": True,
        "passage_open_bottom": True,
        "complete_portal_ring": False,
        "ladder_rungs": 0,
        "left_strata": len(left_strata),
        "right_strata": len(right_strata),
        "excavation_scallops": len(scallops),
        "structural_roots": len(roots),
        "random_calls": 0,
    }
    return image, contract


def paths():
    return [
        OUT / "B1_QA10_NATURAL_EXIT_640x360.png",
        OUT / "B1_QA10_NATURAL_EXIT_1280x720.png",
        DOC / "QA9_VS_QA10_640x360.png",
        DOC / "QA10_VS_CLAUDE_EXPEDITION_640x360.png",
        DOC / "QA10_EXIT_CONTRACT.json",
        DOC / "QA10_NATURAL_EXIT_REPORT.json",
    ]


def input_hashes():
    return {
        "builder": sha(Path(__file__)),
        "qa9": sha(BASE),
        "claude_expedition_reference": sha(REFERENCE),
        "approvals": sha(APPROVALS),
    }


def cache_valid():
    manifest = DOC / "QA10_BUILD_MANIFEST.json"
    try:
        data = json.loads(manifest.read_text(encoding="utf-8"))
        outputs = {p.relative_to(ROOT).as_posix(): sha(p) for p in paths() if p.exists()}
        return data["inputs"] == input_hashes() and data["outputs"] == outputs and len(outputs) == len(paths())
    except (OSError, KeyError, ValueError, TypeError):
        return False


def bake():
    approvals = json.loads(APPROVALS.read_text(encoding="utf-8"))
    assert approvals["stages"]["B1"]["status"] == "PENDING"
    assert approvals["stages"]["B2"]["status"] == "PENDING"
    base = Image.open(BASE).convert("RGBA")
    assert base.size == (W, H)
    image, contract = build_image(base)
    base_pixels = np.asarray(base)
    new_pixels = np.asarray(image)
    changed = np.any(base_pixels != new_pixels, axis=2)
    ys, xs = np.where(changed)
    changed_bbox = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]

    OUT.mkdir(parents=True, exist_ok=True)
    DOC.mkdir(parents=True, exist_ok=True)
    native = OUT / "B1_QA10_NATURAL_EXIT_640x360.png"
    large = OUT / "B1_QA10_NATURAL_EXIT_1280x720.png"
    compare = DOC / "QA9_VS_QA10_640x360.png"
    against = DOC / "QA10_VS_CLAUDE_EXPEDITION_640x360.png"
    image.save(native, optimize=True)
    image.resize((1280, 720), Image.Resampling.NEAREST).save(large, optimize=True)

    board = Image.new("RGBA", (W * 2, H))
    board.paste(base, (0, 0))
    board.paste(image, (W, 0))
    board.save(compare, optimize=True)
    reference = Image.open(REFERENCE).convert("RGBA").resize((W, H), Image.Resampling.NEAREST)
    board = Image.new("RGBA", (W * 2, H))
    board.paste(reference, (0, 0))
    board.paste(image, (W, 0))
    board.save(against, optimize=True)

    (DOC / "QA10_EXIT_CONTRACT.json").write_text(
        json.dumps(contract, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    report = {
        "schema": "antzero-b1-qa10-natural-exit-v1",
        "status": "ART_CONCEPT_MANUAL_PENDING",
        "game_applied": False,
        "B1_approved": False,
        "B2_applied": False,
        "dimensions": [W, H],
        "qa9_source_sha256": sha(BASE),
        "claude_expedition_reference_sha256": sha(REFERENCE),
        "approvals_sha256": sha(APPROVALS),
        "changed_pixels": int(changed.sum()),
        "changed_bbox": changed_bbox,
        "exit_contract": contract,
        "native_sha256": sha(native),
        "golden_compare_sha256": sha(against),
        "new_art_acceptance": "PENDING_HUMAN_REVIEW",
        "pipeline": "STATIC_DETERMINISTIC_PREBAKE",
        "runtime_files_modified": False,
        "game_fps": "NOT_MEASURED_NO_RUNTIME_CHANGE",
        "long_play": "OUT_OF_SCOPE_BY_DIRECTOR",
        "limitations": [
            "B1 art remains unapproved",
            "candidate is not integrated into runtime",
            "queen silhouette and remaining room materials are inherited from QA9",
        ],
    }
    (DOC / "QA10_NATURAL_EXIT_REPORT.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    return report


def main():
    started = time.perf_counter()
    if os.environ.get("AZ_B1_QA10_FORCE_REBUILD") != "1" and cache_valid():
        print(json.dumps({
            "build": "CACHE_HIT_VALIDATED",
            "elapsed_ms": round((time.perf_counter() - started) * 1000, 3),
            "game_applied": False,
            "B1": "PENDING",
        }))
        return
    result = bake()
    manifest = {
        "inputs": input_hashes(),
        "outputs": {p.relative_to(ROOT).as_posix(): sha(p) for p in paths()},
    }
    (DOC / "QA10_BUILD_MANIFEST.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps({
        "build": "FULL_REPRODUCIBLE",
        "elapsed_ms": round((time.perf_counter() - started) * 1000, 3),
        "native_sha256": result["native_sha256"],
        "changed_pixels": result["changed_pixels"],
        "B1": "PENDING",
        "game_applied": False,
    }))


if __name__ == "__main__":
    main()
