#!/usr/bin/env python3
"""Verify B1/A0 reference integrity without approving art or an ADR."""
from __future__ import annotations

import argparse
import json
from pathlib import Path

from b1_art_preflight import png_info


ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "production" / "art" / "B1_A0_REFERENCE_LOCK.json"


def verify(root: Path = ROOT) -> dict:
    manifest = json.loads((root / "production/art/B1_A0_REFERENCE_LOCK.json").read_text(encoding="utf-8"))
    approvals = json.loads((root / "production/gates/approvals.json").read_text(encoding="utf-8"))
    adr = json.loads((root / "production/gates/adr_status.json").read_text(encoding="utf-8"))
    failures: list[str] = []
    required_roles = {
        "RUNTIME_STYLE_REFERENCE_ONLY",
        "NEGATIVE_REFERENCE",
        "HISTORICAL_COMPOSITION_STUDY",
        "STRUCTURE_ONLY_NOT_ART",
    }
    roles = {entry.get("role") for entry in manifest.get("references", [])}
    if not required_roles.issubset(roles):
        failures.append("reference roles are incomplete")
    if approvals.get("stages", {}).get("B0", {}).get("status") != "APPROVED":
        failures.append("B0 user approval record absent")
    for entry in manifest.get("references", []):
        if entry.get("approval") == "APPROVED":
            failures.append(f"unauthorized approved reference claim: {entry.get('id')}")
        path = root / str(entry.get("path", ""))
        if not path.is_file():
            failures.append(f"missing reference: {entry.get('path')}")
            continue
        try:
            info = png_info(path)
        except Exception as exc:
            failures.append(f"invalid PNG {entry.get('path')}: {exc}")
            continue
        if path.stat().st_size != entry.get("bytes"):
            failures.append(f"byte size mismatch: {entry.get('path')}")
        if info["sha256"] != entry.get("sha256"):
            failures.append(f"hash mismatch: {entry.get('path')}")
        if [info["width"], info["height"]] != [entry.get("width"), entry.get("height")]:
            failures.append(f"dimension mismatch: {entry.get('path')}")
    approved = manifest.get("approved_hub_direction", {})
    if approved.get("user_approved"):
        evidence = approved.get("approval_evidence")
        if not evidence or not (root / evidence).is_file():
            failures.append("unauthorized A0 approval claim without evidence")
    adr001 = adr.get("ADR-001", {})
    requirements = list(manifest.get("requirements_not_met", []))
    if adr001.get("status") == "APPROVED" and adr001.get("selected_option") in ("A", "B"):
        requirements = [item for item in requirements if not item.startswith("ADR-001")]
    return {
        "technical_status": "FAIL" if failures else "PASS",
        "a0_status": "MANUAL_PENDING",
        "b0": approvals.get("stages", {}).get("B0", {}).get("status", "MISSING"),
        "adr_001": adr001.get("status", "MISSING"),
        "reference_count": len(manifest.get("references", [])),
        "failures": failures,
        "requirements_not_met": requirements,
        "note": "Technical reference integrity is not art, ADR, or human approval."
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=("verify",), default="verify", nargs="?")
    parser.parse_args()
    result = verify()
    print(json.dumps(result, ensure_ascii=False, indent=2))
    raise SystemExit(2 if result["failures"] else 0)


if __name__ == "__main__":
    main()
