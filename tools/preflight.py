#!/usr/bin/env python3
"""Basic package integrity check for the Python-only launcher path."""
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
html_file = root / 'PLAY_ANT_ZERO_DIRECTIONAL.html'
missing = []
invalid = []
if not html_file.is_file():
    missing.append(html_file.name)
    html = ''
else:
    html = html_file.read_text(encoding='utf-8')
for src in re.findall(r'<script\b[^>]*\bsrc=["\']([^"\']+)', html, re.I):
    rel = src.split('?', 1)[0]
    file = (root / rel).resolve()
    try:
        file.relative_to(root)
        inside = True
    except ValueError:
        inside = False
    if not inside or not file.is_file():
        missing.append(rel)
png_signature = b'\x89PNG\r\n\x1a\n'
for theme in ('soil', 'sand', 'mud', 'gravel', 'rock', 'mixed'):
    rel = f'assets/az_random_ground_r02/{theme}_ground.png'
    file = root / rel
    if not file.is_file():
        missing.append(rel)
    elif file.open('rb').read(8) != png_signature:
        invalid.append(rel + ': invalid PNG')
for name in ('az_wall_r04_depth', 'az_wall_r04_side_faces', 'az_wall_r04_strata'):
    rel = 'assets/' + name
    if not (root / rel).is_dir():
        missing.append(rel)
if missing or invalid:
    print('ANT//ZERO package failed preflight.', file=sys.stderr)
    for item in missing:
        print('MISSING', item, file=sys.stderr)
    for item in invalid:
        print('INVALID', item, file=sys.stderr)
    sys.exit(1)
print('ANT//ZERO package preflight OK (Python file check; JavaScript syntax check requires Node.js)')
