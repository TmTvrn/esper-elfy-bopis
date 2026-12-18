#!/usr/bin/env python3
"""Rebuild the ride game sheet (derivatives/game/faces/_sheets/ride.*) after the Voltwink face replaced the
reference-name pack face (job gear/chargepoint-mini-packs). Same inputs, order and crops as the existing ride.json;
tools/game_derivative.py --sheet does the packing; the per-cell job/master fields of the old ride.json are kept.

Regenerate: python tools/workers/voltwink/ride_sheet.py
"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = subprocess.run(['git', '-C', HERE, 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip()
VPR = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
SH = os.path.join(REPO, VPR, 'derivatives/game/faces/_sheets')
old = json.load(open(os.path.join(SH, 'ride.json')))
cells = sorted(old['cells'], key=lambda c: c['index'])
args = [sys.executable, os.path.join(REPO, VPR, 'tools/game_derivative.py'), '--sheet', *[c['source']['path'] for c in cells],
        '--out', os.path.join(SH), '--name', 'ride', '--status', 'ready']
crops = [','.join(map(str, c['source_crop_px'])) if c.get('source_crop_px') else '-' for c in cells]
if any(c != '-' for c in crops):
    args += ['--crop', *crops]
subprocess.run(args, check=True, cwd=REPO, capture_output=True)
new = json.load(open(os.path.join(SH, 'ride.json')))
by = {c['index']: c for c in new['cells']}
for c in cells:
    n = by[c['index']]
    for k, v in c.items():
        if k not in n:
            n[k] = v
    if c['job_id'] == 'gear/chargepoint-mini-packs':
        n['brand'] = 'Voltwink'; n['product'] = 'Power Duo'
        n['rename_note'] = 'Cell now shows the Voltwink face (Astra, issue #1, 00:15); job id unchanged.'
for k, v in old.items():
    if k not in new:
        new[k] = v
new['regenerate'] = f'python {VPR}/tools/workers/voltwink/ride_sheet.py'
json.dump(new, open(os.path.join(SH, 'ride.json'), 'w'), indent=2, ensure_ascii=False)
png = os.path.join(SH, 'ride.png')
if os.path.exists(png) and not subprocess.run(['git', 'ls-files', '--error-unmatch', png], cwd=REPO, capture_output=True).returncode == 0:
    os.remove(png)   # the family sheets ship as WebP + JSON only
new['outputs'] = [o for o in new.get('outputs', []) if not str(o.get('file', '')).endswith('.png')]
json.dump(new, open(os.path.join(SH, 'ride.json'), 'w'), indent=2, ensure_ascii=False)
print('ride', len(new['cells']))
