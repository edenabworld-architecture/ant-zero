#!/usr/bin/env python3
"""Technical QA for QA11 code-native B1 candidate; never an art approval."""
from pathlib import Path
from PIL import Image
import hashlib
import json
import os
import subprocess
import sys
import time
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
BUILDER = ROOT / "tools/build_b1_qa11_claude_code_native.py"
OUT = ROOT / "production/art/b1_qa11_claude_code_native"
DOC = ROOT / "docs/studio/evidence/qa11"
QA10 = ROOT / "production/art/b1_qa10_natural_exit/B1_QA10_NATURAL_EXIT_640x360.png"
GOLDEN = ROOT / "docs/hub/H1_expedition.png"
REJECTED = ROOT / "docs/hub/H1_NATIVE_QUEEN_V361.png"
APPROVALS = ROOT / "production/gates/approvals.json"
N = 0


def check(condition, label):
    global N
    assert condition, label
    N += 1


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def render(force):
    env = dict(os.environ)
    if force:
        env["AZ_B1_QA11_FORCE_REBUILD"] = "1"
    else:
        env.pop("AZ_B1_QA11_FORCE_REBUILD", None)
    started = time.perf_counter()
    run = subprocess.run([sys.executable, str(BUILDER)], cwd=ROOT, env=env, capture_output=True, text=True)
    check(run.returncode == 0, "QA11 builder failed: " + run.stderr)
    return json.loads(run.stdout), round((time.perf_counter() - started) * 1000, 3)


source = BUILDER.read_text(encoding="utf-8")
check("from PIL import ImageDraw" not in source and "import ImageDraw" not in source, "ImageDraw primitive pipeline used")
check("import random" not in source and "np.random" not in source, "unseeded random generator used")
check("class PixelCanvas" in source and "def pixel_ellipse" in source, "code-native pixel rasterizer absent")
check("def mask_for_polygon" in source and "def lcg" in source, "semantic mask or deterministic cluster source absent")
check(source.index("def build_all") < source.index("Image.open(QA10)"), "QA10 could be used as paint base")

immutable = {p: sha(p) for p in [QA10, GOLDEN, REJECTED, APPROVALS]}
ledger = json.loads(APPROVALS.read_text(encoding="utf-8"))
check(ledger["stages"]["B0"]["status"] == "APPROVED", "B0 approval missing")
check(ledger["stages"]["B1"]["status"] in {"PENDING", "APPROVED"}, "invalid B1 gate state")
check(ledger["stages"]["B2"]["status"] == "PENDING", "B2 gate bypass")

r1, t1 = render(True)
files = [
    OUT / "background_640x360.png", OUT / "architecture_640x360.png",
    OUT / "actors_640x360.png", OUT / "lighting_640x360.png",
    OUT / "foreground_640x360.png", OUT / "B1_QA11_CODE_NATIVE_640x360.png",
    OUT / "B1_QA11_CODE_NATIVE_1280x720.png",
    DOC / "QA10_VS_QA11_640x360.png", DOC / "CLAUDE_GOLDEN_VS_QA11_640x360.png",
    DOC / "REJECTED_QA10_QA11_TRIPTYCH_640x360.png", DOC / "QA11_ART_CONTRACT.json",
    DOC / "QA11_BUILD_REPORT.json",
]
hash1 = {p: sha(p) for p in files}
r2, t2 = render(True)
hash2 = {p: sha(p) for p in files}
r3, t3 = render(False)
hash3 = {p: sha(p) for p in files}
check(hash1 == hash2 == hash3, "QA11 outputs are not deterministic")
check(r3["build"] == "CACHE_HIT_VALIDATED", "validated cache not used")
check(all(sha(path) == digest for path, digest in immutable.items()), "reference or approval input changed")

layers = {name: np.asarray(Image.open(OUT / f"{name}_640x360.png").convert("RGBA")) for name in
          ["background", "architecture", "actors", "lighting", "foreground"]}
native = np.asarray(Image.open(OUT / "B1_QA11_CODE_NATIVE_640x360.png").convert("RGBA"))
large = np.asarray(Image.open(OUT / "B1_QA11_CODE_NATIVE_1280x720.png").convert("RGBA"))
check(all(layer.shape == (360, 640, 4) for layer in layers.values()), "layer dimensions")
check(native.shape == (360, 640, 4), "native dimensions")
check(np.all(layers["background"][:, :, 3] == 255), "background is not opaque")
check(all(np.count_nonzero(layers[name][:, :, 3]) > 200 for name in ["architecture", "actors", "lighting", "foreground"]), "empty semantic layer")
check(np.array_equal(large, np.repeat(np.repeat(native, 2, 0), 2, 1)), "nearest-neighbour enlargement")
check(len(np.unique(native[:, :, :3].reshape(-1, 3), axis=0)) >= 120, "insufficient baked material/lighting color depth")
check(np.count_nonzero(np.any(native[:, :, :3] != np.array([8, 7, 14]), axis=2)) > 120000, "scene mass is too sparse")

contract = json.loads((DOC / "QA11_ART_CONTRACT.json").read_text(encoding="utf-8"))
author = contract["authoring"]
check(author["empty_canvas_rebuild"] and not author["ImageDraw_used"] and not author["image_generation_used"], "authoring contract")
check(not author["previous_candidate_used_as_paint_base"] and not author["runtime_primitive_overlay"], "overlay pipeline misrepresented")
check(author["scanline_silhouettes"] and author["authored_landmarks"] and author["unseeded_random_calls"] == 0, "Claude-style source contract")
check(contract["composition"]["view"] == "TOP_DOWN_ADR001_A", "ADR-001 A violated")
check(contract["composition"]["labels_required"] is False, "room depends on labels")
check(contract["queen_anatomy"] == {"abdomen_tergites": 5, "waist_nodes": 2, "thorax": 1, "head": 1, "articulated_legs": 6, "antennae": 2, "opposed_mandibles": 2, "wing_scars": 2}, "queen anatomy contract")
check(contract["lighting"] == {"warm_queen_sources": 1, "cool_fungal_sources": 3, "quantized_bands": 4, "blurred_glows": 0}, "lighting contract")

qa10 = np.asarray(Image.open(QA10).convert("RGBA"))
golden = np.asarray(Image.open(GOLDEN).convert("RGBA").resize((640, 360), Image.Resampling.NEAREST))
rejected = np.asarray(Image.open(REJECTED).convert("RGBA").resize((640, 360), Image.Resampling.NEAREST))
qa10_board = np.asarray(Image.open(DOC / "QA10_VS_QA11_640x360.png").convert("RGBA"))
golden_board = np.asarray(Image.open(DOC / "CLAUDE_GOLDEN_VS_QA11_640x360.png").convert("RGBA"))
triptych = np.asarray(Image.open(DOC / "REJECTED_QA10_QA11_TRIPTYCH_640x360.png").convert("RGBA"))
check(qa10_board.shape == (360, 1280, 4) and np.array_equal(qa10_board[:, :640], qa10) and np.array_equal(qa10_board[:, 640:], native), "QA10 comparison integrity")
check(golden_board.shape == (360, 1280, 4) and np.array_equal(golden_board[:, :640], golden) and np.array_equal(golden_board[:, 640:], native), "golden comparison integrity")
check(triptych.shape == (360, 1920, 4) and np.array_equal(triptych[:, :640], rejected) and np.array_equal(triptych[:, 640:1280], qa10) and np.array_equal(triptych[:, 1280:], native), "triptych integrity")

report = json.loads((DOC / "QA11_BUILD_REPORT.json").read_text(encoding="utf-8"))
check(report["status"] == "ART_CONCEPT_MANUAL_PENDING", "art status misrepresented")
check(not report["game_applied"] and not report["B1_approved"] and not report["B2_applied"], "gate status misrepresented")
check(report["pipeline"] == "EMPTY_CANVAS_DETERMINISTIC_CODE_NATIVE_PREBAKE", "pipeline status")
check(report["runtime_files_modified"] is False, "runtime scope misrepresented")
check(report["self_review"] == "ITERATION_2_VISUALLY_INSPECTED_CANDIDATE", "visual review state")
manifest = json.loads((DOC / "QA11_BUILD_MANIFEST.json").read_text(encoding="utf-8"))
check(len(manifest["outputs"]) == 12, "manifest output count")
check(all(sha(ROOT / path) == digest for path, digest in manifest["outputs"].items()), "manifest hash mismatch")

result = {
    "schema": "antzero-b1-qa11-code-native-technical-v1",
    "status": "AUTOTEST_PASS_ART_CONCEPT_ONLY", "checks": N,
    "full_build_ms": [t1, t2], "cache_build_ms": t3,
    "native_sha256": sha(OUT / "B1_QA11_CODE_NATIVE_640x360.png"),
    "unique_rgb_colors": int(len(np.unique(native[:, :, :3].reshape(-1, 3), axis=0))),
    "B1": "PENDING", "game_applied": False, "art_quality_approved": False,
    "windows_manual": "NOT_RUN", "game_fps": "NOT_MEASURED_NO_RUNTIME_CHANGE",
}
(DOC / "QA11_TECHNICAL_QA.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps(result, ensure_ascii=False, indent=2))
