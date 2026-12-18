#!/usr/bin/env python3
"""Surface plates, worker C: wave 03-colour-and-motion. Calls tools/surface_plate.py unchanged, then adds what
Astra asked for (issue #1, 23:54-00:00) beyond the tool: the uncut master as a byte-identical master-uncut.jpg, a clear perimeter where the brief reserves it, and the parent's physical size where the parent has a flat in derivatives/flats/jobs/.

Usage (from anywhere):
  NEON=<checkout of neon/vendor-art> python tools/workers/surfaces-c/run_c.py [slug ...]
  NEON may also be a folder laid out as <NEON>/<repo path of the master> plus metadata.json and prompt.txt beside it.
Receipt rows go to derivatives/surfaces/_receipt/03-colour-and-motion.tsv in the RECEIPT.tsv column format.
"""
import csv, hashlib, io, json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
def _root(p):
    while p != os.path.dirname(p) and not os.path.exists(os.path.join(p, '.git')):
        p = os.path.dirname(p)
    return p
REPO = os.environ.get('VP_REPO') or _root(HERE)
VPREL = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
VP = os.path.join(REPO, VPREL)
sys.path.insert(0, os.path.join(VP, 'tools'))
import surface_plate as SP

WAVE = '03-colour-and-motion'
NEON_DIR = 'art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/' + WAVE
NEON = os.environ.get('NEON', REPO)
SCRIPT = f'{VPREL}/tools/workers/surfaces-c/run_c.py'

# plate sizes from the parent's physical flat (Astra: real physical size where one exists, else provisional)
SIZES = {
    'milktooth-shadow': ('658.67x329.33', 'derivatives/flats/split-grins/mab-window-carton.json: carton W 658.67 (Cabinet 13 upper row) at the 2:1 brief aspect; back-wall height provisional'),
    'blueberry-channel': ('468x234', 'derivatives/flats/jobs/gear__blueberry-current-sail-racer/flat.json: carton W 468 at the 2:1 brief aspect (pool floor depth provisional)'),
    'flock-seasons': ('300x150', 'derivatives/flats/jobs/gear__neat-and-green-flock-roller/flat.json: carton W 150 per swatch field, two fields'),
    'rift-echo': ('486x486', 'derivatives/flats/jobs/studies__jireh-rift-echo-drums/flat.json: carton 540 W, drum head 0.9 x carton width (provisional)'),
    'nibbin-burrow': ('417x208.5', 'derivatives/flats/jobs/toys__nibbin-letter-board/flat.json: carton W 417 at the 2:1 brief aspect'),
    'apple-orbit': ('90x90', 'derivatives/flats/jobs/retail__bad-apple-fragrance/flat.json: bottle diameter 90 (label --dia 90)'),
    'fuzion-phase': (None, 'parent blister card 290x280 does not give the dial size: template default 90 mm, provisional'),
    'prismmilk-flight': (None, 'parent retail/prismmilk-nectar has no flat: template default, provisional'),
    'workshop-threshold': (None, 'parent studies/mikes-hidden-workshop is an environment study with no flat: template default, provisional'),
}
# briefs that reserve the perimeter: no pairing lockup on the rim (surface_plate.pairing_asset is bypassed, not edited)
NO_PAIRING = {'fuzion-phase': 'brief keeps the perimeter clear for separate tick marks and the middle quarter for the knob, so no lockup is placed on the rim'}
FLAGS = {'milktooth-shadow': 'Review: the shoe shadow reads close to a small animal silhouette with a tail; Earth-animal check for Astra.'}
# template overrides where the tool's first-match rule misfires ('lid' matches inside "Slider")
TEMPLATE = {'nibbin-burrow': ('panel', 'application "Slider reveal" matched the round rule through "sLIDer"; forced to panel (a 2:1 reveal panel)')}
NOTES = {
    'milktooth-shadow': 'Split Grins family: Mab\'s existing lettering is untouched (no pairing lockup is added); this plate is a new inner back-wall surface only.',
    'blueberry-channel': 'The real boat and carton art already exist; this pool-floor plate is an additional surface and does not replace the carton top or box art.',
}

def sha(p):
    return SP.sha(p)

def git(*a):
    return subprocess.run(['git', '-C', REPO] + list(a), capture_output=True, text=True).stdout.strip()

def master_paths(slug):
    rel = f'{NEON_DIR}/{slug}/{slug}.jpg'
    return rel, os.path.join(NEON, rel)

def receipt_row(slug, rec, mrel, mfile, commit, row):
    md = os.path.join(os.path.dirname(mfile), 'metadata.json'); pt = os.path.join(os.path.dirname(mfile), 'prompt.txt')
    im = Image.open(mfile)
    ptr = subprocess.run(['git', '-C', REPO, 'show', f'{commit}:{mrel}'], capture_output=True).stdout
    return {'slug': slug, 'wave': WAVE, 'path': mrel, 'branch': 'neon/vendor-art', 'commit': commit, 'sha256': sha(mfile),
            'lfs': 'yes' if ptr.startswith(b'version https://git-lfs') else 'no', 'bytes': os.path.getsize(mfile),
            'width': im.size[0], 'height': im.size[1], 'mode': im.mode, 'alpha': 'no' if im.mode in ('RGB', 'L') else 'yes',
            'layers': 1, 'layered_original': 'no', 'prompt': os.path.join(os.path.dirname(mrel), 'prompt.txt'),
            'prompt_sha256': sha(pt) if os.path.exists(pt) else '', 'metadata': os.path.join(os.path.dirname(mrel), 'metadata.json'),
            'brief_parent': row['parent'], 'brief_application': row['application'], 'brief_aspect': row['aspect'],
            'state': 'plated', 'received_utc': rec.get('made', ''), 'plate': f'{VPREL}/derivatives/surfaces/{slug}/plate.json'}

def run(slug):
    B = SP.briefs(); row = B[slug]
    mrel, mfile = master_paths(slug)
    if not os.path.exists(mfile):
        raise SystemExit(f'{slug}: master not readable at {mfile}; set NEON')
    commit = git('log', '-1', '--format=%H', 'origin/neon/vendor-art', '--', mrel)
    size, size_note = SIZES[slug]
    regen = (f'NEON=<checkout of neon/vendor-art> VP_SCRATCH=<scratch> python {SCRIPT} {slug}  '
             f'# calls tools/surface_plate.py {slug} --master {mrel} --branch neon/vendor-art --commit {commit}'
             + (f' --size {size}' if size else ''))
    orig, orig_t = SP.pairing_asset, SP.template_for
    if slug in NO_PAIRING:
        SP.pairing_asset = lambda parent: None
    if slug in TEMPLATE:
        SP.template_for = lambda app, _t=TEMPLATE[slug][0]: _t
    try:
        rec = SP.build(slug, mrel, master_file=mfile, branch='neon/vendor-art', commit=commit, size=size, regen=regen)
    finally:
        SP.pairing_asset, SP.template_for = orig, orig_t
    out = os.path.join(VP, 'derivatives', 'surfaces', slug)
    pj = os.path.join(out, 'plate.json'); rec = json.load(open(pj))
    rec['size_source'] = size_note if size else ((rec.get('size_source') or 'template default') + ' · ' + size_note)
    rec['size_physical'] = bool(size) and 'provisional' not in size_note
    pp = Image.open(os.path.join(out, 'plate.png')).size; tf = Image.open(os.path.join(out, 'plate-textfree.png')).size
    rec['size_check'] = {'plate_png_px': list(pp), 'plate_textfree_px': list(tf), 'note': 'plate.png and plate-textfree.png are the trim crop at native master px (tools/surface_plate.py, no resample)'}
    unc = os.path.join(out, 'master-uncut.jpg'); shutil.copyfile(mfile, unc)
    assert sha(unc) == sha(mfile)
    rec['master_uncut'] = {'path': os.path.relpath(unc, REPO), 'sha256': sha(unc), 'equals_master_sha256': True,
                           'source': {'path': mrel, 'branch': 'neon/vendor-art', 'commit': commit, 'sha256': sha(mfile)},
                           'note': 'byte-identical copy of the uncut Neon master (Astra: save the uncut master and text-free plates for each)'}
    n = [x for x in (NOTES.get(slug), NO_PAIRING.get(slug), FLAGS.get(slug), TEMPLATE.get(slug, (None, None))[1]) if x]
    if n:
        rec['notes'] = ' '.join(n)
    rec['worker'] = 'surfaces-C'; rec['helper'] = SCRIPT
    json.dump(rec, open(pj, 'w'), indent=1, ensure_ascii=False)
    return receipt_row(slug, rec, mrel, mfile, commit, row)

if __name__ == '__main__':
    slugs = sys.argv[1:] or list(SIZES)
    rp = os.path.join(VP, 'derivatives', 'surfaces', '_receipt', f'{WAVE}.tsv'); os.makedirs(os.path.dirname(rp), exist_ok=True)
    cols = open(os.path.join(VP, 'derivatives', 'surfaces', 'RECEIPT.tsv')).readline().rstrip('\n').split('\t')
    rows = {}
    if os.path.exists(rp):
        for r in csv.DictReader(open(rp), delimiter='\t'):
            rows[r['slug']] = r
    for s in slugs:
        rows[s] = run(s)
    with open(rp, 'w', newline='') as f:
        w = csv.DictWriter(f, cols, delimiter='\t', lineterminator='\n', extrasaction='ignore'); w.writeheader()
        for k in sorted(rows):
            w.writerow(rows[k])
