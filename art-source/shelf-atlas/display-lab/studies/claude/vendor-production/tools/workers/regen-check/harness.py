#!/usr/bin/env python3
"""Run sampled DELIVERABLES regenerate commands in a scratch worktree and pixel-diff outputs against HEAD."""
import csv, json, os, subprocess, sys, shutil, time
import numpy as np
from PIL import Image
S = os.environ.get('VP_SCRATCH', os.path.join(os.path.dirname(os.path.abspath(__file__)), '_scratch'))
WT = os.environ.get('REGEN_WT', f'{S}/regen-wt')
VPR = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
ENV = dict(os.environ, VP_SCRATCH=f'{S}/regen/scratch',
           )
os.makedirs(ENV['VP_SCRATCH'], exist_ok=True)
D = f'{VPR}/derivatives'
SAMPLE = [  # label, job, deliverable label in regenerate, outputs to compare
 ('faces W* (W1) game face.webp', 'gear/abes-habitat-tiles', 'face.webp', [f'{D}/game/faces/gear__abes-habitat-tiles/face.webp', f'{D}/game/faces/gear__abes-habitat-tiles/face-512.webp']),
 ('faces review-soft mark-small', 'toys/loopie-charm-stand', 'mark-small.png', [f'{D}/faces/toys__loopie-charm-stand/mark-small.png']),
 ('F1 flat', 'studies/matts-latch-hideout', 'jobs atlas.png', [f'{D}/flats/jobs/studies__matts-latch-hideout/atlas.png']),
 ('F2 flat', 'gear/blue-basin-tide-puzzle', 'jobs atlas.png', [f'{D}/flats/jobs/gear__blue-basin-tide-puzzle/atlas.png']),
 ('F3 flat', 'retail/stem-soil-canopy', 'jobs atlas.png', [f'{D}/flats/jobs/retail__stem-soil-canopy/atlas.png']),
 ('F4 flat', 'gear/patchbay-mini-synth', 'jobs atlas.png', [f'{D}/flats/jobs/gear__patchbay-mini-synth/atlas.png']),
 ('F5 flat', 'gear/abes-habitat-tiles', 'jobs atlas.png', [f'{D}/flats/jobs/gear__abes-habitat-tiles/atlas.png']),
 ('hang carrier', 'gear/basement-ufo-star-jacket', 'hang atlas.png', [f'{D}/flats/hang/gear__basement-ufo-star-jacket/atlas.png']),
 ('fits split-grins v2', 'fit/split-grins/v2', 'mab/carton-atlas.png', [f'{D}/flats/fits/split-grins/v2/mab/carton-atlas.png']),
 ('N7-C flat', 'retail/petalfast-kiosk', 'n7 atlas.png', [f'{D}/flats/n7/retail__petalfast-kiosk/atlas.png']),
 ('N7-D flat', 'retail/bloom-tonic-kiosk', 'n7 atlas.png', [f'{D}/flats/n7/retail__bloom-tonic-kiosk/atlas.png']),
 ('n7-B mark-small (finish.py)', 'retail/solthread-sunbraid', 'mark-small.png', [f'{D}/faces/retail__solthread-sunbraid/mark-small.png']),
 ('n7-B mark-small (c_curlcrop.py)', 'retail/forest-curlcrop', 'mark-small.png', [f'{D}/faces/retail__forest-curlcrop/mark-small.png']),
 ('n7-a flat (pouch)', 'retail/licoria-kiosk', 'n7 atlas.png', [f'{D}/flats/n7/retail__licoria-kiosk/atlas.png']),
 ('n7-a flat (jar)', 'retail/rare-candy-nectar', 'n7 atlas.png', [f'{D}/flats/n7/retail__rare-candy-nectar/atlas.png']),
 ('n7-a flat (can)', 'retail/sporesip-nectar', 'n7 atlas.png', [f'{D}/flats/n7/retail__sporesip-nectar/atlas.png']),
 ('n7-a flat (3 cans)', 'retail/sunpogo-cooler-cans', 'n7 atlas.png', [f'{D}/flats/n7/retail__sunpogo-cooler-cans/atlas.png']),
]

def head_bytes(path):
    return subprocess.run(['git', '-C', WT, 'show', f'HEAD:{path}'], capture_output=True).stdout

def lfs_smudge(b):
    if b.startswith(b'version https://git-lfs'):
        return subprocess.run(['git', '-C', WT, 'lfs', 'smudge'], input=b, capture_output=True).stdout
    return b

def diff(path):
    import io
    ref = lfs_smudge(head_bytes(path))
    if not ref: return 'no committed file', None
    cur = os.path.join(WT, path)
    if not os.path.exists(cur): return 'output missing', None
    a = Image.open(io.BytesIO(ref)); b = Image.open(cur)
    if a.size != b.size: return f'size {a.size} vs {b.size}', None
    mode = 'RGBA'
    x = np.asarray(a.convert(mode)).astype(int); y = np.asarray(b.convert(mode)).astype(int)
    d = np.abs(x - y)
    return 'ok' if d.max() <= 2 else 'DIFF', dict(max=int(d.max()), mean=round(float(d.mean()), 4), px_over2=int((d.max(-1) > 2).sum()), size=list(a.size))

def command(job, label, override=None):
    if override: return override
    R = {r['job_id']: r for r in csv.DictReader(open(os.environ.get('REGEN_TSV', f'{WT}/{VPR}/DELIVERABLES.tsv')), delimiter='\t')}
    for part in R[job]['regenerate'].split(' || '):
        lab, cmd = part.split(': ', 1)
        if lab == label: return cmd
    return ''

if __name__ == '__main__':
    overrides = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else {}
    only = sys.argv[1].split(',') if len(sys.argv) > 1 and sys.argv[1] != 'all' else None
    res = json.load(open(f'{S}/regen/results.json')) if os.path.exists(f'{S}/regen/results.json') else {}
    for lab, job, dl, outs in SAMPLE:
        if only and lab not in only: continue
        cmd = command(job, dl, overrides.get(lab))
        for o in outs:   # make sure we are not comparing a stale file: remove the worktree copy first
            p = os.path.join(WT, o)
            if os.path.exists(p): os.remove(p)
        t = time.time()
        r = subprocess.run(cmd, shell=True, cwd=WT, env=ENV, capture_output=True, text=True, timeout=1800)
        diffs = {os.path.basename(o): diff(o) for o in outs}
        ok = r.returncode == 0 and all(v[0] == 'ok' for v in diffs.values())
        res[lab] = dict(job=job, deliverable=dl, command=cmd, rc=r.returncode, secs=round(time.time() - t, 1), diffs=diffs,
                        outcome='pass' if ok else ('error' if r.returncode else 'mismatch'), stderr=(r.stderr or r.stdout)[-600:])
        print(lab, '|', res[lab]['outcome'], '|', diffs, '|', (r.stderr or '')[-300:].replace('\n', ' '))
        json.dump(res, open(f'{S}/regen/results.json', 'w'), indent=1)
