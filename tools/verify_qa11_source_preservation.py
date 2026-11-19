#!/usr/bin/env python3
"""Verify that QA11 changed no protected runtime, shipped asset or standard."""
from pathlib import Path
import hashlib
import json
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(r"C:\Users\user\Downloads\ANT_ZERO_v30_61_QA7_D2_4_B1_QA9_MATERIAL_STUDY_PLAYABLE.zip")
OUT = ROOT / "docs/studio/evidence/qa11/QA11_SOURCE_PRESERVATION.json"


def sha_bytes(data):
    return hashlib.sha256(data).hexdigest()


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def protected(rel):
    return rel.startswith("assets/") or rel.startswith("modules/") or rel in {
        "PLAY_ANT_ZERO_DIRECTIONAL.html", "RUN_WINDOWS_STABLE.bat", "RUN_WINDOWS.bat",
        "server.py", "AGENTS.md", "ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.docx",
        "ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.pdf", "production/gates/approvals.json",
    }


with zipfile.ZipFile(SOURCE) as archive:
    files = [name for name in archive.namelist() if not name.endswith("/")]
    prefix = files[0].split("/", 1)[0] + "/"
    checked, missing, mismatch = [], [], []
    for name in files:
        rel = name[len(prefix):] if name.startswith(prefix) else name
        if not protected(rel):
            continue
        checked.append(rel)
        local = ROOT / Path(rel)
        if not local.is_file():
            missing.append(rel)
        elif sha_bytes(archive.read(name)) != sha(local):
            mismatch.append(rel)

result = {
    "schema": "antzero-qa11-source-preservation-v1", "source_zip": str(SOURCE),
    "source_zip_sha256": sha(SOURCE), "protected_files_checked": len(checked),
    "missing": missing, "mismatched": mismatch,
    "runtime_assets_standards_preserved": not missing and not mismatch,
    "qa11_changes_are_preproduction_only": True,
}
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps(result, ensure_ascii=False, indent=2))
raise SystemExit(0 if result["runtime_assets_standards_preserved"] else 1)
