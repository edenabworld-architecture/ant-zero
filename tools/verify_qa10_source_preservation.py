#!/usr/bin/env python3
"""Compare protected runtime/standard files against the supplied QA9 ZIP."""
from pathlib import Path
import hashlib
import json
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_ZIP = Path(r"C:\Users\user\Downloads\ANT_ZERO_v30_61_QA7_D2_4_B1_QA9_MATERIAL_STUDY_PLAYABLE.zip")
SOURCE_ZIP = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_ZIP
OUT = ROOT / "docs/studio/evidence/qa10/QA10_SOURCE_PRESERVATION.json"


def protected(rel: str) -> bool:
    return (
        rel.startswith("assets/")
        or rel.startswith("modules/")
        or rel in {
            "PLAY_ANT_ZERO_DIRECTIONAL.html",
            "RUN_WINDOWS_STABLE.bat",
            "RUN_WINDOWS.bat",
            "server.py",
            "AGENTS.md",
            "ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.docx",
            "ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.pdf",
            "production/gates/approvals.json",
        }
    )


def file_sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


with zipfile.ZipFile(SOURCE_ZIP) as archive:
    names = [name for name in archive.namelist() if not name.endswith("/")]
    prefix = names[0].split("/", 1)[0] + "/"
    selected = []
    missing = []
    mismatched = []
    for name in names:
        rel = name[len(prefix):] if name.startswith(prefix) else name
        if not protected(rel):
            continue
        selected.append(rel)
        path = ROOT / Path(rel)
        if not path.is_file():
            missing.append(rel)
            continue
        archived = archive.read(name)
        if hashlib.sha256(archived).hexdigest() != file_sha(path):
            mismatched.append(rel)

result = {
    "schema": "antzero-qa10-source-preservation-v1",
    "source_zip": str(SOURCE_ZIP),
    "source_zip_sha256": file_sha(SOURCE_ZIP),
    "protected_files_checked": len(selected),
    "missing": missing,
    "mismatched": mismatched,
    "runtime_and_standards_preserved": not missing and not mismatched,
    "qa10_scope": ["tools", "docs/studio/evidence/qa10", "production/art/b1_qa10_natural_exit"],
}
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps(result, ensure_ascii=False, indent=2))
raise SystemExit(0 if result["runtime_and_standards_preserved"] else 1)
