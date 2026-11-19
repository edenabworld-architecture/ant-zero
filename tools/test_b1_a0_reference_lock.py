#!/usr/bin/env python3
from __future__ import annotations

import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class TestA0ReferenceLock(unittest.TestCase):
    def setUp(self) -> None:
        self.temp = tempfile.TemporaryDirectory(prefix="az-a0-reference-")
        self.root = Path(self.temp.name)
        manifest = json.loads((ROOT / "production/art/B1_A0_REFERENCE_LOCK.json").read_text(encoding="utf-8"))
        files = [
            "tools/b1_a0_reference_lock.py",
            "tools/b1_art_preflight.py",
            "production/art/B1_A0_REFERENCE_LOCK.json",
            "production/gates/approvals.json",
            "production/gates/adr_status.json",
        ] + [entry["path"] for entry in manifest["references"]]
        for relative in files:
            destination = self.root / relative
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ROOT / relative, destination)

    def tearDown(self) -> None:
        self.temp.cleanup()

    def run_verify(self) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            [sys.executable, "tools/b1_a0_reference_lock.py", "verify"],
            cwd=self.root,
            text=True,
            capture_output=True,
            check=False,
        )

    def test_clean_reference_lock_passes_without_art_approval(self) -> None:
        result = self.run_verify()
        self.assertEqual(result.returncode, 0, result.stderr or result.stdout)
        report = json.loads(result.stdout)
        self.assertEqual(report["technical_status"], "PASS")
        self.assertEqual(report["a0_status"], "MANUAL_PENDING")

    def test_tampered_reference_is_blocked(self) -> None:
        target = self.root / "docs/hub/H1_expedition.png"
        target.write_bytes(target.read_bytes() + b"tamper")
        result = self.run_verify()
        self.assertEqual(result.returncode, 2)
        self.assertIn("H1_expedition.png", result.stdout)

    def test_forged_approval_without_evidence_is_blocked(self) -> None:
        path = self.root / "production/art/B1_A0_REFERENCE_LOCK.json"
        manifest = json.loads(path.read_text(encoding="utf-8"))
        manifest["approved_hub_direction"] = {
            "path": "docs/hub/H0_visual_regression_review.png",
            "user_approved": True,
            "approval_evidence": None,
        }
        path.write_text(json.dumps(manifest, ensure_ascii=False), encoding="utf-8")
        result = self.run_verify()
        self.assertEqual(result.returncode, 2)
        self.assertIn("unauthorized A0 approval", result.stdout)


if __name__ == "__main__":
    unittest.main(verbosity=2)
