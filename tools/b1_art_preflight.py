#!/usr/bin/env python3
"""ANT//ZERO B1 art-delivery validator; never an aesthetic or human-approval decision.

Python standard library only. No changes to the runtime or artwork. Exit code 0 =
technical contract fulfilled; 2 = blocked; 3 = malformed input/verification error.
"""
from __future__ import annotations
import argparse
import hashlib
import json
import os
from pathlib import Path
import struct
import sys
import zlib
from collections import Counter

ROOT = Path(__file__).resolve().parents[1]
CONTRACT = ROOT / 'production/art/B1_ART_MANIFEST.json'
PNG_SIG = b'\x89PNG\r\n\x1a\n'


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def png_info(path: Path, *, pixels: bool = False) -> dict:
    """PNG dimensions+decoded RGBA; supports noninterlaced 8-bit RGB/RGBA/grayscale."""
    data = path.read_bytes()
    if data[:8] != PNG_SIG:
        raise ValueError(f'PNG signature invalid: {path}')
    off, ihdr, chunks = 8, None, []
    while off + 12 <= len(data):
        n = struct.unpack_from('>I', data, off)[0]
        kind = data[off + 4:off + 8]
        if off + n + 12 > len(data):
            raise ValueError(f'truncated chunk: {kind!r}')
        chunk = data[off + 8:off + 8 + n]
        stored = struct.unpack_from('>I', data, off + 8 + n)[0]
        if zlib.crc32(kind + chunk) & 0xffffffff != stored:
            raise ValueError(f'PNG CRC failed: {kind!r}')
        off += n + 12
        if kind == b'IHDR':
            if n != 13 or ihdr is not None:
                raise ValueError('invalid/repeated IHDR')
            w, h, depth, ctype, comp, filt, inter = struct.unpack('>IIBBBBB', chunk)
            if not (0 < w <= 8192 and 0 < h <= 8192 and depth == 8 and ctype in (0, 2, 6) and comp == filt == inter == 0):
                raise ValueError(f'unsupported PNG encoding: {w}x{h} depth={depth} color={ctype} inter={inter}')
            ihdr = (w, h, ctype)
        elif kind == b'IDAT':
            chunks.append(chunk)
        elif kind == b'IEND':
            break
    if ihdr is None:
        raise ValueError('missing IHDR')
    w, h, ctype = ihdr
    result = {'width': w, 'height': h, 'sha256': hashlib.sha256(data).hexdigest(), 'color_type': ctype}
    if not pixels:
        return result
    bpp = {0: 1, 2: 3, 6: 4}[ctype]
    stride = w * bpp
    raw = zlib.decompress(b''.join(chunks))
    if len(raw) != (stride + 1) * h:
        raise ValueError('PNG decompressed pixel count mismatch')
    rgba, prior, k = bytearray(4 * w * h), bytearray(stride), 0
    for y in range(h):
        filt = raw[k]
        curr = bytearray(raw[k + 1:k + 1 + stride])
        k += stride + 1
        if filt not in range(5):
            raise ValueError(f'PNG unsupported filter={filt}')
        if filt:
            for x in range(stride):
                a = curr[x - bpp] if x >= bpp else 0
                b = prior[x]
                c = prior[x - bpp] if x >= bpp else 0
                if filt == 1:
                    curr[x] = (curr[x] + a) & 255
                elif filt == 2:
                    curr[x] = (curr[x] + b) & 255
                elif filt == 3:
                    curr[x] = (curr[x] + ((a + b) // 2)) & 255
                else:
                    p = a + b - c
                    da, db, dc = abs(p-a), abs(p-b), abs(p-c)
                    predictor = a if da <= db and da <= dc else b if db <= dc else c
                    curr[x] = (curr[x] + predictor) & 255
        for x in range(w):
            a = x * bpp
            dst = 4 * (y * w + x)
            if ctype == 6:
                rgba[dst:dst+4] = curr[a:a+4]
            elif ctype == 2:
                rgba[dst:dst+4] = curr[a:a+3] + b'\xff'
            else:
                grey = curr[a]
                rgba[dst:dst+4] = bytes((grey, grey, grey, 255))
        prior = curr
    result['rgba'] = bytes(rgba)
    return result


def failures_or_record(errors: list, label: str, condition: bool, detail: str = '') -> None:
    if not condition:
        errors.append(f'{label}: {detail}')


def check_contract(root: Path, manifest: dict, *, full: bool = False) -> dict:
    errors, warnings, details = [], [], {}
    approvals = json.loads((root / 'production/gates/approvals.json').read_text(encoding='utf-8'))
    adr = json.loads((root / 'production/gates/adr_status.json').read_text(encoding='utf-8'))
    failures_or_record(errors, 'B0', approvals['stages']['B0']['status'] == 'APPROVED', 'B0 user acceptance absent')
    b1 = approvals['stages']['B1']['status']
    failures_or_record(errors, 'B1', b1 in ('PENDING', 'APPROVED'), f'unexpected gate status {b1}; validator cannot authorize art')
    selected = adr.get('ADR-001', {})
    decision_valid = selected.get('status') == 'APPROVED' and selected.get('selected_option') in ('A', 'B')
    decision_path = selected.get('decision_evidence', '')
    if decision_valid:
        decision_valid = bool(decision_path) and (root / decision_path).is_file()
    failures_or_record(errors, 'ADR-001', decision_valid, 'explicit user viewpoint approval has not been recorded')

    refs = manifest.get('reference_lock', {})
    for name, row in refs.items():
        f = root / str(row['path'])
        if not f.is_file():
            errors.append(f'REF {name}: missing file {row["path"]}')
            continue
        h = sha256(f)
        if h != row['sha256']:
            errors.append(f'REF {name}: SHA-256 changed')
        dims = png_info(f)
        if (dims['width'], dims['height']) != (1280, 720):
            errors.append(f'REF {name}: invalid size {dims["width"]}x{dims["height"]}')
        details[f'ref_{name}'] = {'hash_match': h == row['sha256'], 'size': f'{dims["width"]}x{dims["height"]}'}

    if not full:
        return {'status': 'REFERENCE_LOCK_VALID' if not any('REF' in e for e in errors) else 'REFERENCE_LOCK_FAILED',
                'b0': approvals['stages']['B0']['status'], 'b1': b1,
                'adr001': selected.get('status'), 'release_blocked': True,
                'details': details, 'requirements_not_met': errors, 'warnings': warnings}

    art = manifest.get('artwork', {})
    failures_or_record(errors, 'ART SOURCE', art.get('authoring_method') == 'claude-code-locked-pixel', 'wrong/missing code-based art authoring contract')
    src = root / (art.get('source') or '__missing__')
    if not src.is_file():
        errors.append('ART SOURCE: missing reproducible pixel authoring script')
    elif sha256(src) != art.get('source_sha256'):
        errors.append('ART SOURCE: reproducible code hash mismatch')

    # Four distinct scene-layer images; content/artistic quality remains human-reviewed.
    for name in ('background', 'architecture', 'foreground', 'lighting'):
        layer = art.get('layers', {}).get(name)
        if not layer:
            errors.append(f'ART LAYER {name}: missing manifest')
            continue
        path = root / (layer.get('path') or '__missing__')
        if not path.is_file():
            errors.append(f'ART LAYER {name}: file missing')
            continue
        try:
            p = png_info(path, pixels=True)
            if (p['width'], p['height']) != (640, 360):
                errors.append(f'ART LAYER {name}: must be 640x360')
            if p['sha256'] != layer.get('sha256'):
                errors.append(f'ART LAYER {name}: hash mismatch')
            if name != 'background' and all(p['rgba'][i] == 255 for i in range(3, len(p['rgba']), 4)):
                errors.append(f'ART LAYER {name}: no transparency; occlusion layering not demonstrated')
        except ValueError as ex:
            errors.append(f'ART LAYER {name}: {ex}')

    native_path = root / (art.get('native_preview') or '__missing__')
    enlarged_path = root / (art.get('enlarged_preview') or '__missing__')
    compare_path = root / (art.get('comparison') or '__missing__')
    try:
        if not (native_path.is_file() and enlarged_path.is_file() and compare_path.is_file()):
            raise ValueError('native 640x360, nearest-2x 1280x720, side-by-side 2560x720 PNG files required')
        native = png_info(native_path, pixels=True)
        enlarged = png_info(enlarged_path, pixels=True)
        comparison = png_info(compare_path, pixels=True)
        if (native['width'], native['height']) != (640, 360):
            errors.append('ART PREVIEW: native image must be 640x360')
        if (enlarged['width'], enlarged['height']) != (1280, 720):
            errors.append('ART PREVIEW: nearest enlarged image must be 1280x720')
        if (comparison['width'], comparison['height']) != (2560, 720):
            errors.append('ART COMPARE: side-by-side must be 2560x720')
        if native['width'] == 640 and enlarged['width'] == 1280 and enlarged['height'] == 720:
            for y in range(360):
                for x in range(640):
                    a = native['rgba'][4*(y*640+x):4*(y*640+x+1)]
                    for d in (4*((2*y)*1280+2*x),4*((2*y+1)*1280+2*x)):
                        if enlarged['rgba'][d:d+4] != a or enlarged['rgba'][d+4:d+8] != a:
                            raise ValueError(f'not nearest-neighbor scaling at ({x},{y})')
        if enlarged['sha256'] in [v['sha256'] for v in refs.values()]:
            errors.append('ART PREVIEW: unmodified legacy or expedition screenshot reused as new keyart')
        if comparison['width'] == 2560 and comparison['height'] == 720:
            expedition = png_info(root / refs['expedition']['path'], pixels=True)
            for y in range(720):
                s = 4*y*2560
                e = 4*y*1280
                if comparison['rgba'][s:s+5120] != expedition['rgba'][e:e+5120]:
                    errors.append('ART COMPARE: source expedition screenshot altered or replaced')
                    break
                if comparison['rgba'][s+5120:s+10240] != enlarged['rgba'][e:e+5120]:
                    errors.append('ART COMPARE: new-art region altered or replaced')
                    break
    except (ValueError, OSError) as ex:
        errors.append(f'ART PREVIEW: {ex}')

    # Art candidate verification must not be conflated with user approval.
    # Only the independent studio gate can inspect the B1 approval record.
    warnings.append(f'ART APPROVAL: separate human review; B1 registry = {b1}')
    # This is a technical only gate. Even a perfect PASS does not prove it was
    # authored by Claude or subjectively meets the intended visual standard.
    return {'status': 'BLOCKED' if errors else 'TECHNICAL_EVIDENCE_PRESENT_ONLY',
            'b0': approvals['stages']['B0']['status'], 'b1': b1,
            'adr001': selected.get('status'), 'release_blocked': True,
            'details': details, 'requirements_not_met': errors, 'warnings': warnings + ['No automatic aesthetic approval or real-user identity verification']}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', choices=('baseline', 'verify'), help='baseline checks locked references; verify checks full art contract')
    parser.add_argument('--json-out', help='optional path to store audit record')
    args = parser.parse_args()
    try:
        manifest = json.loads(CONTRACT.read_text(encoding='utf-8'))
        out = check_contract(ROOT, manifest, full=args.mode == 'verify')
        print(json.dumps(out, indent=2, ensure_ascii=False))
        if args.json_out:
            path = Path(args.json_out)
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(json.dumps(out, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
        # Baseline is allowed with ADR pending if reference files intact.
        if args.mode == 'baseline':
            return 0 if out['status'] == 'REFERENCE_LOCK_VALID' else 2
        return 2 if out['status'] == 'BLOCKED' else 0
    except (OSError, ValueError, KeyError, TypeError) as ex:
        print(json.dumps({'status': 'INVALID_CONTRACT', 'error': str(ex)}, ensure_ascii=False))
        return 3


if __name__ == '__main__':
    sys.exit(main())
