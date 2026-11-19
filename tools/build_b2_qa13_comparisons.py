#!/usr/bin/env python3
"""Build lossless B2 comparison boards from existing runtime captures."""
from pathlib import Path
from PIL import Image, ImageChops, ImageEnhance
import hashlib
import json

ROOT = Path(__file__).resolve().parents[1]
EVIDENCE = ROOT / "docs/studio/evidence/qa13"
QA12 = ROOT / "production/art/b1_qa12_claude_source_fidelity/B1_QA12_SOURCE_FIDELITY_640x360.png"
GOLDEN = ROOT / "docs/hub/H1_expedition.png"
B2_WORLD = EVIDENCE / "B2_RUNTIME_WORLD_640x360.png"
B2_RUNTIME = EVIDENCE / "B2_RUNTIME_QUEEN_640x360.png"
B2_INTERACTION = EVIDENCE / "B2_QUEEN_INTERACTION_640x360.png"


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def board(left: Image.Image, right: Image.Image, output: Path) -> None:
    result = Image.new("RGBA", (1280, 360), (0, 0, 0, 255))
    result.paste(left.convert("RGBA"), (0, 0))
    result.paste(right.convert("RGBA"), (640, 0))
    result.save(output, optimize=True)


def main() -> None:
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    qa12 = Image.open(QA12).convert("RGBA")
    golden = Image.open(GOLDEN).convert("RGBA").resize((640, 360), Image.Resampling.NEAREST)
    world = Image.open(B2_WORLD).convert("RGBA")
    runtime = Image.open(B2_RUNTIME).convert("RGBA")
    interaction = Image.open(B2_INTERACTION).convert("RGBA")

    approved_board = EVIDENCE / "QA12_APPROVED_VS_B2_RUNTIME_WORLD_640x360.png"
    golden_board = EVIDENCE / "CLAUDE_EXPEDITION_VS_B2_RUNTIME_WORLD_640x360.png"
    interaction_board = EVIDENCE / "B2_RUNTIME_VS_QUEEN_INTERACTION_640x360.png"
    diff_path = EVIDENCE / "QA12_TO_B2_LOCALIZED_PIXEL_DIFF_X8.png"
    board(qa12, world, approved_board)
    board(golden, world, golden_board)
    board(runtime, interaction, interaction_board)

    diff = ImageChops.difference(qa12.convert("RGB"), world.convert("RGB"))
    ImageEnhance.Brightness(diff).enhance(8).save(diff_path, optimize=True)
    bbox = diff.getbbox()
    different = sum(1 for pixel in diff.getdata() if pixel != (0, 0, 0))
    report = {
        "schema": "antzero-b2-qa13-comparison-v1",
        "status": "VISUAL_EVIDENCE_BUILT",
        "approved_frame": {"sha256": digest(QA12), "dimensions": [640, 360]},
        "runtime_world": {"sha256": digest(B2_WORLD), "dimensions": [640, 360]},
        "approved_to_runtime": {
            "different_pixels": different,
            "total_pixels": 640 * 360,
            "different_ratio": different / (640 * 360),
            "bbox": list(bbox) if bbox else None,
            "assessment": "PIXEL_IDENTICAL" if bbox is None else "LOCALIZED_TO_QUEEN_ANIMATION_REGION" if bbox[0] >= 250 and bbox[2] <= 380 and bbox[1] >= 170 and bbox[3] <= 270 else "REVIEW_REQUIRED",
        },
        "boards": {
            p.relative_to(ROOT).as_posix(): digest(p)
            for p in (approved_board, golden_board, interaction_board, diff_path)
        },
        "note": "Boards are lossless source/runtime juxtaposition. No retouching or replacement art is applied.",
    }
    output = EVIDENCE / "QA13_VISUAL_COMPARISON.json"
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False))


if __name__ == "__main__":
    main()
