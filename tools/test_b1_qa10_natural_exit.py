#!/usr/bin/env python3
"""Technical QA for the QA10 natural exit candidate; never art approval."""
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
BASE = ROOT / "production/art/b1_qa9_material_candidate/B1_QA9_MATERIAL_CANDIDATE_640x360.png"
OUT = ROOT / "production/art/b1_qa10_natural_exit/B1_QA10_NATURAL_EXIT_640x360.png"
LARGE = ROOT / "production/art/b1_qa10_natural_exit/B1_QA10_NATURAL_EXIT_1280x720.png"
DOC = ROOT / "docs/studio/evidence/qa10"
REF = ROOT / "docs/hub/H1_expedition.png"
APPROVALS = ROOT / "production/gates/approvals.json"
CHECKS = 0


def check(condition, label):
    global CHECKS
    assert condition, label
    CHECKS += 1


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def render(force):
    env = dict(os.environ)
    if force:
        env["AZ_B1_QA10_FORCE_REBUILD"] = "1"
    else:
        env.pop("AZ_B1_QA10_FORCE_REBUILD", None)
    started = time.perf_counter()
    run = subprocess.run(
        [sys.executable, "tools/build_b1_qa10_natural_exit.py"],
        cwd=ROOT, env=env, capture_output=True, text=True,
    )
    check(run.returncode == 0, "QA10 build failed: " + run.stderr)
    return json.loads(run.stdout), round((time.perf_counter() - started) * 1000, 3)


immutable_before = {p: sha(p) for p in [BASE, REF, APPROVALS]}
ledger = json.loads(APPROVALS.read_text(encoding="utf-8"))
check(ledger["stages"]["B1"]["status"] in {"PENDING", "APPROVED"}, "invalid B1 gate state")
check(ledger["stages"]["B2"]["status"] == "PENDING", "B2 gate bypass")

r1, t1 = render(True)
hash1 = {p: sha(p) for p in [OUT, LARGE, *sorted(DOC.glob("QA10_*"))]}
r2, t2 = render(True)
hash2 = {p: sha(p) for p in [OUT, LARGE, *sorted(DOC.glob("QA10_*"))]}
r3, t3 = render(False)
hash3 = {p: sha(p) for p in [OUT, LARGE, *sorted(DOC.glob("QA10_*"))]}
check(hash1 == hash2 == hash3, "QA10 outputs are not deterministic")
check(r3["build"] == "CACHE_HIT_VALIDATED", "validated cache not used")
check(all(sha(path) == digest for path, digest in immutable_before.items()), "immutable QA9/reference input changed")

base = np.asarray(Image.open(BASE).convert("RGBA"))
new = np.asarray(Image.open(OUT).convert("RGBA"))
check(base.shape == new.shape == (360, 640, 4), "native dimensions")
check(np.array_equal(base[:, :, 3], new[:, :, 3]), "alpha channel changed")
changed = np.any(base != new, axis=2)
ys, xs = np.where(changed)
bbox = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
allowed = (258, 24, 384, 177)
check(bbox[0] >= allowed[0] and bbox[1] >= allowed[1] and bbox[2] <= allowed[2] and bbox[3] <= allowed[3], "change escaped exit bbox")
check(4500 <= int(changed.sum()) <= 20000, "unexpected changed-pixel scope")
outside = changed.copy()
outside[allowed[1]:allowed[3], allowed[0]:allowed[2]] = False
check(not outside.any(), "non-exit pixels changed")

large = np.asarray(Image.open(LARGE).convert("RGBA"))
check(np.array_equal(large, np.repeat(np.repeat(new, 2, axis=0), 2, axis=1)), "nearest-neighbour scale")

contract = json.loads((DOC / "QA10_EXIT_CONTRACT.json").read_text(encoding="utf-8"))
check(contract["complete_portal_ring"] is False, "portal ring reintroduced")
check(contract["ladder_rungs"] == 0, "ladder rungs reintroduced")
check(contract["passage_open_top"] and contract["passage_open_bottom"], "passage is enclosed")
check(contract["left_strata"] == 6 and contract["right_strata"] == 6, "strata contract")
check(contract["excavation_scallops"] == 6, "scallop contract")
check(contract["structural_roots"] == 4, "root contract")
check(contract["random_calls"] == 0, "random decoration detected")

comparison = np.asarray(Image.open(DOC / "QA10_VS_CLAUDE_EXPEDITION_640x360.png").convert("RGBA"))
reference = np.asarray(Image.open(REF).convert("RGBA").resize((640, 360), Image.Resampling.NEAREST))
check(comparison.shape == (360, 1280, 4), "golden comparison dimensions")
check(np.array_equal(comparison[:, :640], reference), "golden reference altered")
check(np.array_equal(comparison[:, 640:], new), "QA10 comparison altered")

report = json.loads((DOC / "QA10_NATURAL_EXIT_REPORT.json").read_text(encoding="utf-8"))
check(report["status"] == "ART_CONCEPT_MANUAL_PENDING", "art status misrepresented")
check(report["game_applied"] is False and report["B1_approved"] is False, "approval misrepresented")
check(report["runtime_files_modified"] is False, "runtime scope misrepresented")
check(report["long_play"] == "OUT_OF_SCOPE_BY_DIRECTOR", "long-play policy")
manifest = json.loads((DOC / "QA10_BUILD_MANIFEST.json").read_text(encoding="utf-8"))
check(len(manifest["outputs"]) == 6, "manifest incomplete")
check(all(sha(ROOT / path) == digest for path, digest in manifest["outputs"].items()), "manifest output mismatch")

result = {
    "schema": "antzero-b1-qa10-technical-v1",
    "status": "AUTOTEST_PASS_ART_CONCEPT_ONLY",
    "checks": CHECKS,
    "full_build_ms": [t1, t2],
    "cache_build_ms": t3,
    "native_sha256": sha(OUT),
    "qa9_sha256": sha(BASE),
    "reference_sha256": sha(REF),
    "changed_pixels": int(changed.sum()),
    "changed_bbox": list(bbox),
    "B1": "PENDING",
    "game_applied": False,
    "art_quality_approved": False,
    "windows_manual": "NOT_RUN",
    "game_fps": "NOT_MEASURED_NO_RUNTIME_CHANGE",
}
(DOC / "QA10_TECHNICAL_QA.json").write_text(
    json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)
print(json.dumps(result, ensure_ascii=False, indent=2))
