#!/usr/bin/env python3
"""Verify QA13 changed only the authorized B2 runtime-art source modules."""
from pathlib import Path
import hashlib
import json

ROOT = Path(__file__).resolve().parents[1]
WORKSPACE = ROOT.parents[1]
SOURCE = WORKSPACE / "ANT_ZERO_v30_71_B1_QA12_CLAUDE_SOURCE_FIDELITY_WORK/ANT_ZERO_v30_61_B1_QA12_CLAUDE_SOURCE_FIDELITY_PLAYABLE"
REPORT = ROOT / "docs/studio/evidence/qa13/QA13_SOURCE_PRESERVATION.json"
AUTHORIZED = {
    "modules/hive_claude_slice_v359.js",
    "modules/hive_native_parity_v361.js",
}


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def protected_files(base: Path) -> list[Path]:
    paths = [p for folder in ("assets", "modules") for p in (base / folder).rglob("*") if p.is_file()]
    paths.extend(p for p in base.iterdir() if p.is_file() and (p.name == "PLAY_ANT_ZERO_DIRECTIONAL.html" or p.name.startswith("RUN_") or p.name in {"AGENTS.md", "ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.docx", "ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.pdf"}))
    return sorted(paths)


def main() -> None:
    if not SOURCE.is_dir():
        raise SystemExit("QA12 source baseline not found: " + str(SOURCE))
    source = {p.relative_to(SOURCE).as_posix(): sha(p) for p in protected_files(SOURCE)}
    current = {p.relative_to(ROOT).as_posix(): sha(p) for p in protected_files(ROOT)}
    missing = sorted(set(source) - set(current))
    added = sorted(set(current) - set(source))
    changed = sorted(rel for rel in set(source) & set(current) if source[rel] != current[rel])
    unauthorized = sorted(set(changed) - AUTHORIZED)
    authorized_changed = sorted(set(changed) & AUTHORIZED)
    status = "PASS" if not missing and not added and not unauthorized and set(authorized_changed) == AUTHORIZED else "FAIL"
    payload = {
        "schema": "antzero-b2-qa13-source-preservation-v1",
        "status": status,
        "baseline": str(SOURCE),
        "protected_files": len(source),
        "authorized_changes": authorized_changed,
        "unauthorized_changes": unauthorized,
        "missing": missing,
        "added": added,
        "art_asset_files_changed": [p for p in changed if p.startswith("assets/")],
        "standards_changed": [p for p in changed if p in {"AGENTS.md", "ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.docx", "ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.pdf"}],
    }
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(payload, ensure_ascii=False, indent=2))
    if status != "PASS":
        raise SystemExit(1)


if __name__ == "__main__":
    main()
