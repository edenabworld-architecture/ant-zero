#!/usr/bin/env python3
"""Technical B2 contract for Claude-source runtime art application."""
from pathlib import Path
from PIL import Image
import hashlib
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
EVIDENCE = ROOT / "docs/studio/evidence/qa13"
CAPTURE = EVIDENCE / "QA13_RUNTIME_ART_CAPTURE.json"
COMPARISON = EVIDENCE / "QA13_VISUAL_COMPARISON.json"
APPROVALS = ROOT / "production/gates/approvals.json"
EXPECTED = {
    "world": (EVIDENCE / "B2_RUNTIME_WORLD_640x360.png", (640, 360)),
    "runtime": (EVIDENCE / "B2_RUNTIME_QUEEN_640x360.png", (640, 360)),
    "runtime2x": (EVIDENCE / "B2_RUNTIME_QUEEN_1280x720.png", (1280, 720)),
    "sheet": (EVIDENCE / "B2_QUEEN_ANIMATION_SHEET_12F.png", (1056, 184)),
    "interaction": (EVIDENCE / "B2_QUEEN_INTERACTION_640x360.png", (640, 360)),
    "gate": (ROOT / "docs/studio/evidence/B2_runtime_queen.png", (1280, 720)),
}


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


checks = 0


def check(condition: bool, message: str) -> None:
    global checks
    if not condition:
        raise AssertionError(message)
    checks += 1


def main() -> None:
    ledger = json.loads(APPROVALS.read_text(encoding="utf-8"))
    b1 = ledger["stages"]["B1"]
    check(b1["status"] == "APPROVED", "B1 user approval is not recorded")
    check((ROOT / b1["review_evidence"]).is_file(), "B1 approval evidence is missing")
    b2 = ledger["stages"]["B2"]
    check(b2["status"] == "APPROVED", "B2 user approval is not recorded")
    check("사용자" in b2["reviewer"], "B2 reviewer is not the user")
    check((ROOT / b2["review_evidence"]).is_file(), "B2 approval evidence is missing")

    capture = json.loads(CAPTURE.read_text(encoding="utf-8"))
    check(capture["status"] == "AUTOTEST_PASS_MANUAL_PENDING", "capture status")
    check(capture["method"] == "REAL_CLAUDE_SOURCE_RENDERER_RUNTIME_CAPTURE", "capture method")
    check(capture["gameApplied"] is True and capture["B2Approved"] is False, "B2 state classification")
    check(capture["capture"]["modules"] == 188, "shipping module count")
    check(capture["capture"]["native"]["newPng"] == 0, "new replacement PNG introduced")
    check(capture["capture"]["native"]["queenFrameCount"] == 12, "runtime queen cycle")
    check(capture["capture"]["native"]["queenSourcePoseCount"] == 4, "source-pose disclosure")
    check(capture["capture"]["uniqueFrameHashes"] == 12, "runtime frames not distinct")
    check(capture["capture"]["interaction"]["active"] is True, "queen E interaction inactive")
    check("여왕" in capture["capture"]["interaction"]["title"], "queen interaction title")
    check(not capture["pageErrors"] and not capture["errors"], "runtime capture errors")

    for name, (path, dimensions) in EXPECTED.items():
        check(path.is_file(), f"missing {name} image")
        with Image.open(path) as image:
            check(image.size == dimensions, f"{name} dimensions")
        check(capture["outputs"][name]["sha256"] == sha(path), f"{name} fingerprint")

    build = subprocess.run([sys.executable, "tools/build_b2_qa13_comparisons.py"], cwd=ROOT, capture_output=True, text=True)
    check(build.returncode == 0, "comparison build failed: " + build.stderr)
    comparison = json.loads(COMPARISON.read_text(encoding="utf-8"))
    check(comparison["approved_to_runtime"]["assessment"] in {"PIXEL_IDENTICAL", "LOCALIZED_TO_QUEEN_ANIMATION_REGION"}, "B1 visual drift is not localized")
    check(comparison["approved_to_runtime"]["different_ratio"] < 0.002, "B1 visual drift exceeds 0.2 percent")
    check(len(comparison["boards"]) == 4, "comparison board count")
    for relative, digest in comparison["boards"].items():
        check(sha(ROOT / relative) == digest, "comparison board integrity: " + relative)

    source_text = (ROOT / "modules/hive_native_parity_v361.js").read_text(encoding="utf-8")
    check("Spr.ant('broodmother'" in source_text, "Claude broodmother source is not used")
    check("4-source-poses/12-runtime-steps" in source_text, "animation source disclosure missing")
    check("image_gen" not in source_text and "data:image" not in source_text, "generated-image path in runtime source")

    result = {
        "schema": "antzero-b2-qa13-runtime-art-technical-v1",
        "status": "AUTOTEST_PASS_USER_APPROVED",
        "checks": checks,
        "B1": "APPROVED_RECORDED",
        "B2": "APPROVED_RECORDED",
        "art": "CLAUDE_SOURCE_RUNTIME_ONLY",
        "gameplay": "QUEEN_E_INTERACTION_AUTOMATED_PASS",
        "manual_art_approval": True,
    }
    (EVIDENCE / "QA13_TECHNICAL_QA.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
