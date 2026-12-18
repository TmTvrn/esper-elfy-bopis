#!/usr/bin/env python3
"""Worker B surface plates for wave 02-first-play, built with tools/surface_plate.py (imported, not edited).

Regenerate (from anywhere inside the repository):
  python art-source/shelf-atlas/display-lab/studies/claude/vendor-production/tools/workers/surfaces-B/plate_b.py [slug ...]

Masters are read from neon/vendor-art at NEON_COMMIT with `git show <commit>:<path> | git lfs smudge`
(fetch first: git fetch origin neon/vendor-art), or from VP_MASTERS when that checkout holds the file.
Render scratch: VP_SCRATCH (default ./surfaces-B-work). Adds, per slug, beside surface_plate.py's outputs:
  plate.json          size_source from the parent's derivatives/flats/jobs/ flat when used, worker, regenerate command,
                      and check_source_px (plate.png and plate-textfree.png sizes against the master).
  (plate.png at source px, plate-textfree.png, plate-preview.png, plate-game.* and the tagged game atlas come from surface_plate.py.)
"""
import hashlib, io, json, os, re, shutil, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
REPO = Path(subprocess.run(['git', '-C', str(HERE), 'rev-parse', '--show-toplevel'], capture_output=True, text=True, check=True).stdout.strip())
V = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/'
VP = REPO / V
sys.path.insert(0, str(VP / 'tools'))
WORK = Path(os.environ.get('VP_SCRATCH', 'surfaces-B-work')).resolve(); WORK.mkdir(parents=True, exist_ok=True)
os.environ['VP_SCRATCH'] = str(WORK)
import surface_plate as SP  # noqa: E402

NEON_BRANCH = 'neon/vendor-art'
NEON_COMMIT = 'ff94f299425e665b714055dc2023288085eeb17a'
WAVE = '02-first-play'
NROOT = 'art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/' + WAVE + '/'
TOOL = V + 'tools/workers/surfaces-B/plate_b.py'
J = V + 'derivatives/flats/jobs/'

# size (mm) and where it came from; "provisional" always, sources named when a parent flat exists
SIZES = {
    'vault-iris': (300, 300, J + 'retail__sector-13-puzzle-vault/flat.json (carton 300x300x120: door disc = carton front width)'),
    'lagoon-depths': (200, 200, J + 'toys__black-lagoon-ooze-tin/flat.json (can 200x120x200: lid diameter 200)'),
    'dirt-angel-track': (260, 130, J + 'toys__dirt-angel-trail-racer/flat.json (blister 300x280, bubble window 261 wide: insert 260 x 130 at 2:1)'),
    'rootlight-underground': (300, 150, J + 'toys__earth-love-rootlight/flat.json (carton 300x360x160: back wall of the window box 300 wide, 2:1)'),
    'vitreel-trail': (300, 150, J + 'studies__field-office-press-pocket-guide/flat.json (card 150x220: map opens to 2 x 150, folds to 150 x 150)'),
    'pocket-twins': (160, 80, None),
    'blue-coffee': (90, 90, None),
    'daytide-horizon': (200, 100, J + 'retail__daytide-scent-pair/flat.json (carton 200x120x90: inside of the travel set 200 wide, 2:1)'),
    'riot-liner': (360, 180, None),
}
SLUGS = list(SIZES)


def sha(b):
    return hashlib.sha256(b).hexdigest()


def master_file(slug):
    path = f'{NROOT}{slug}/{slug}.jpg'
    mm = os.environ.get('VP_MASTERS')
    d = WORK / 'neon' / slug; d.mkdir(parents=True, exist_ok=True)
    for name in (f'{slug}.jpg', 'metadata.json', 'prompt.txt'):
        rp = f'{NROOT}{slug}/{name}'
        if mm and (Path(mm) / rp).exists() and not (Path(mm) / rp).read_bytes().startswith(b'version https://git-lfs'):
            data = (Path(mm) / rp).read_bytes()
        else:
            r = subprocess.run(['git', '-C', str(REPO), 'show', f'{NEON_COMMIT}:{rp}'], capture_output=True)
            if r.returncode:
                raise SystemExit(f'{NEON_COMMIT}:{rp} missing; git fetch origin {NEON_BRANCH}')
            data = r.stdout
            if data.startswith(b'version https://git-lfs'):
                data = subprocess.run(['git', '-C', str(REPO), 'lfs', 'smudge'], input=data, capture_output=True, check=True).stdout
        (d / name).write_bytes(data)
    return path, d / f'{slug}.jpg'


def textfree(slug, rec, mfile, out):
    """Art-only plate at source pixels: the crop the plate uses, cut from the master with no resampling."""
    im = Image.open(mfile).convert('RGB'); iw, ih = im.size
    tpl = rec['template']; W, H = rec['size_mm']
    cr = rec.get('crop_rect') or {}
    box = None
    for k, v in cr.items():
        if isinstance(v, list) and len(v) == 4 and k.endswith('_px') and 'visible' not in k:
            box = v; break
    if box is None:
        if tpl == 'round':
            s = min(iw, ih); box = [(iw - s) / 2, (ih - s) / 2, s, s]
        else:   # W:H window centred, full width or full height kept
            if iw / ih > W / H:
                w = ih * W / H; box = [(iw - w) / 2, 0, w, ih]
            else:
                h = iw * H / W; box = [0, (ih - h) / 2, iw, h]
    x, y, w, h = [int(round(v)) for v in box]
    crop = im.crop((x, y, x + w, y + h)).convert('RGBA')
    note = f'master crop [{x}, {y}, {w}, {h}] at source pixels, no resample'
    if tpl == 'round':
        m = Image.new('L', (w * 4, h * 4), 0); ImageDraw.Draw(m).ellipse([0, 0, w * 4 - 1, h * 4 - 1], fill=255)
        crop.putalpha(m.resize((w, h), Image.LANCZOS)); note += '; circular alpha (round template)'
    elif tpl == 'drop':
        note += '; rectangular (the teardrop die is a cut line on plate.svg)'
    crop.save(out / 'plate-textfree.png', optimize=True)
    return {'file': 'plate-textfree.png', 'px': [w, h], 'crop_px': [x, y, w, h], 'note': note,
            'contents': 'Neon art only: no pairing lockup, no lettering, no guides or cut lines'}


BANDED = {'daytide-horizon': ('#f4ead8', '#2f2a4a')}   # slug: (band fill, band rim) for a lockup that sits on busy art


def banded_lockup(slug, parent):
    """Parent mark on a small solid rounded band, written into the plate folder and linked from plate.svg."""
    src = SP.pairing_asset(parent)
    fill, rim = BANDED[slug]
    im = Image.open(src).convert('RGBA'); bb = im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox(); im = im.crop(bb)
    pad = int(im.height * 0.28)
    W, H = im.width + 2 * pad, im.height + 2 * pad
    band = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    c = tuple(int(fill[i:i + 2], 16) for i in (1, 3, 5)); r = tuple(int(rim[i:i + 2], 16) for i in (1, 3, 5))
    ImageDraw.Draw(band).rounded_rectangle([1, 1, W - 2, H - 2], radius=int(H * 0.22), fill=c + (240,), outline=r + (255,), width=max(2, H // 40))
    band.alpha_composite(im, (pad, pad))
    out = VP / 'derivatives/surfaces' / slug / 'pairing-band.png'
    band.save(out, optimize=True)
    return str(out), src


def build(slug):
    out = VP / 'derivatives/surfaces' / slug
    master, mfile = master_file(slug)
    W, H, src = SIZES[slug]
    regen = f'python {TOOL} {slug}'
    band_src = None
    if slug in BANDED:
        (VP / 'derivatives/surfaces' / slug).mkdir(parents=True, exist_ok=True)
        banded, band_src = banded_lockup(slug, SP.briefs()[slug]['parent'])
        orig = SP.pairing_asset
        SP.pairing_asset = lambda parent, _b=banded: _b
    try:
        rec = SP.build(slug, master, master_file=str(mfile), branch=NEON_BRANCH, commit=NEON_COMMIT, size=f'{W}x{H}', regen=regen)
    finally:
        if band_src:
            SP.pairing_asset = orig
    rec = json.load(open(out / 'plate.json'))
    rec['size_source'] = src or 'provisional: no parent flat with a usable size (worker B estimate)'
    rec['size_provisional'] = True
    for old in ('plate-1024.webp',):
        if (out / old).exists():
            (out / old).unlink()
    rec['regenerate'] = regen + '   # fetch origin neon/vendor-art first; set VP_MASTERS to read a neon checkout instead of git lfs smudge'
    rec['tool'] = {'plate': V + 'tools/surface_plate.py', 'worker_helper': TOOL}
    rec['worker'] = 'surfaces-B'
    if band_src:
        rec['pairing_band'] = {'file': 'pairing-band.png', 'from': str(Path(band_src).relative_to(REPO)), 'fill': BANDED[slug][0], 'rim': BANDED[slug][1],
                               'why': 'the lockup sat on busy foliage at the lower right and did not read at 96 px; set on a small solid band (surface_plate.py places the pairing at the lower right for panels)'}
    tf = Image.open(out / 'plate-textfree.png').size; pl = Image.open(out / 'plate.png').size
    rec['check_source_px'] = {'plate.png': list(pl), 'plate-textfree.png': list(tf), 'master': rec['master']['pixels']}
    big = None
    s = json.dumps(rec, indent=1, ensure_ascii=False)
    s = s.replace(str(WORK) + '/', '(render scratch)/')
    assert not any(k in s for k in ('/' + 'tmp/', 'scratch' + 'pad')), slug
    (out / 'plate.json').write_text(s + '\n')
    for f in out.glob('*.json'):
        t = f.read_text()
        if str(WORK) in t or ('/' + 'tmp/') in t:
            f.write_text(t.replace(str(WORK) + '/', '(render scratch)/').replace(str(WORK), '(render scratch)'))
    print(slug, rec['template'], rec['size_mm'], rec['check_source_px'])
    return rec




def receipt(slugs=None):
    """Rows in RECEIPT.tsv column format for derivatives/surfaces/_receipt/02-first-play.tsv (worker A merges)."""
    import csv
    from datetime import datetime, timezone
    cols = open(VP / 'derivatives/surfaces/RECEIPT.tsv').readline().rstrip('\n').split('\t')
    B = SP.briefs()
    rows = []
    for slug in (slugs or SLUGS):
        out = VP / 'derivatives/surfaces' / slug
        if not (out / 'plate.json').exists():
            continue
        p = json.load(open(out / 'plate.json'))
        mf = WORK / 'neon' / slug / f'{slug}.jpg'
        if not mf.exists():
            master_file(slug)
        im = Image.open(mf)
        rp = f'{NROOT}{slug}/'
        pr = (WORK / 'neon' / slug / 'prompt.txt').read_bytes()
        r = {'slug': slug, 'wave': WAVE, 'path': rp + f'{slug}.jpg', 'branch': NEON_BRANCH, 'commit': NEON_COMMIT,
             'sha256': p['master']['sha256'], 'lfs': 'yes', 'bytes': str(mf.stat().st_size), 'width': str(im.size[0]), 'height': str(im.size[1]),
             'mode': im.mode, 'alpha': 'yes' if 'A' in im.mode else 'no', 'layers': '1', 'layered_original': 'no',
             'prompt': rp + 'prompt.txt', 'prompt_sha256': sha(pr), 'metadata': rp + 'metadata.json',
             'brief_parent': B[slug]['parent'], 'brief_application': B[slug]['application'], 'brief_aspect': B[slug]['aspect'],
             'state': 'plated', 'received_utc': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
             'plate': V + f'derivatives/surfaces/{slug}/plate.json'}
        rows.append([r.get(c, '') for c in cols])
    d = VP / 'derivatives/surfaces/_receipt'; d.mkdir(exist_ok=True)
    with open(d / f'{WAVE}.tsv', 'w', newline='') as f:
        w = csv.writer(f, delimiter='\t', lineterminator='\n'); w.writerow(cols); w.writerows(rows)
    print('receipt rows', len(rows))


if __name__ == '__main__':
    args = sys.argv[1:]
    if args == ['--receipt']:
        receipt()
    else:
        for s in (args or SLUGS):
            build(s)
        receipt()
