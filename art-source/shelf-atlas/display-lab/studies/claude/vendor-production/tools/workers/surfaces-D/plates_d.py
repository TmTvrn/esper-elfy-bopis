#!/usr/bin/env python3
"""Worker D surface plates: wave 04-last-light, on top of tools/surface_plate.py (imported, not edited).

usage: VP_MASTERS=<checkout> python tools/workers/surfaces-D/plates_d.py [slug ...]   (default: every 04-last-light slug D owns)

For each slug:
 1. Reads the master, prompt.txt and metadata.json from origin/neon/vendor-art (fetched into the main repo). If
    $VP_MASTERS/<path> is missing or differs, writes a byte-identical, LFS-smudged copy there (the master is never edited).
 2. Calls surface_plate.build() with a parent-based size (Astra: the parent's physical size where one exists;
    surface_plate.py only reads derivatives/flats/n7/, so sizes from derivatives/flats/jobs/ are passed as --size here).
 3. Adds to surface_plate.py's outputs (plate.png and plate-textfree.png at source px, plate-preview.png, plate-game.*,
    atlas, proof): master-uncut.jpg (byte-identical copy of the uncut master, sha-checked) and master-uncut.json.
    plate.json gets this script's exact command.
 4. Writes derivatives/surfaces/_receipt/04-last-light.tsv in the RECEIPT.tsv columns (worker A merges it).
"""
import csv, hashlib, io, json, math, os, re, shutil, subprocess, sys
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
VP = HERE.parents[2]
REPO = Path(subprocess.run(['git', '-C', str(HERE), 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip())
VPR = str(VP.relative_to(REPO))
sys.path.insert(0, str(VP / 'tools'))
import surface_plate as SP            # noqa: E402  (imported, never edited)
import receive_surfaces as RS         # noqa: E402
from PIL import Image                 # noqa: E402

WAVE = '04-last-light'
BRANCH = 'neon/vendor-art'
SURF = 'art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/'
MASTERS = Path(os.environ.get('VP_MASTERS') or REPO)
JOBS = VP / 'derivatives/flats/jobs'
# Provisional sizes from the parent's package (derivatives/flats/jobs/<parent>/flat.json package size), game mm.
SIZE_RULES = {
    'heart-circuit': ('120x120', 'lock backplate behind the heart device: 0.6 x the parent card width (200 mm), provisional'),
    'wavecourse': ('798x399', 'water playmat: height = parent carton width (399 mm), 2:1 per the brief, provisional'),
    'pocket-volts': ('180x90', 'paired cell wraps: total width = parent blister width (180 mm), 2:1, provisional'),
    'bloom-finish': ('300x150', 'finish rail: length = parent carton width (300 mm), one 2:1 master tile high, provisional'),
    'nesting-sky': ('282.74x141.37', 'flask wrap: circumference = pi x parent depth (90 mm), one 2:1 master tile high, provisional'),
    'listening-loop': (None, 'cape patch: no boxed parent flat (hang tag only); surface_plate.py round default, provisional'),
    'sapstone-rings': (None, 'mug coaster: parent N7 flat read by surface_plate.py, provisional'),
    'halo-stack': ('240x120', 'mobile shadow panel: height = parent carton height (120 mm), 2:1, provisional'),
    'dock-run': (None, 'charging bay rail: no parent flat; surface_plate.py band default, provisional'),
    'blue-coffee': ('90x90', 'size as first set for this plate (--size 90x90, worker B), provisional'),
}
# Astra 00:15: "Prefer text-free insets for the three small hero images too" (+ Daily Pour blue-coffee):
# plate.png is the text-free plate; the lettered version is kept as plate-lockup.png for reference.
PRIMARY_TEXTFREE = {'listening-loop', 'sapstone-rings', 'halo-stack', 'blue-coffee'}
sha = lambda b: hashlib.sha256(b).hexdigest()


def git(*a, binary=False):
    return subprocess.run(['git', '-C', str(REPO)] + list(a), capture_output=True, text=not binary)


def wave_of(slug):
    ref = f'origin/{BRANCH}'
    for d in git('ls-tree', '-d', '--name-only', ref, SURF).stdout.split():
        if git('ls-tree', '-d', '--name-only', ref, f'{d}/{slug}').stdout.strip():
            return d[len(SURF):]
    return WAVE


def neon_files(slug):
    ref = f'origin/{BRANCH}'
    folder = f'{SURF}{wave_of(slug)}/{slug}/'
    files = git('ls-tree', '-r', '--name-only', ref, '--', folder).stdout.split()
    return ref, folder, files


def ensure_master(slug):
    ref, folder, files = neon_files(slug)
    if not files:
        raise SystemExit(f'{slug}: nothing at {ref}:{folder}')
    commit = git('log', '-1', '--format=%H', ref, '--', folder).stdout.strip()
    for p in files:
        data, oid = RS.blob(ref, p)
        dst = MASTERS / p
        if not dst.exists() or sha(dst.read_bytes()) != sha(data):
            dst.parent.mkdir(parents=True, exist_ok=True)
            dst.write_bytes(data)
    master = next(p for p in files if re.search(r'\.(jpe?g|png|webp|tiff?|psd)$', p, re.I))
    return master, commit, files


def art_mm_per_px(svg, iw, ih):
    """mm per source pixel of the master as placed in the plate's art layer."""
    m = re.search(r'id="layer-art"[^>]*>(.*?)</g>\n', svg, re.S).group(1)
    sv = re.search(r'<svg x="[^"]+" y="[^"]+" width="([\d.]+)" height="([\d.]+)" viewBox="([^"]+)"', m)
    if sv:   # band tiles: the 2:1 band of the master fills the tile height
        vb = [float(v) for v in sv.group(3).split()]
        return float(sv.group(2)) / vb[3]
    im = re.search(r'<image [^>]*width="([\d.]+)" height="([\d.]+)" preserveAspectRatio="([^"]+)"', m)
    w, h, par = float(im.group(1)), float(im.group(2)), im.group(3)
    if par == 'none':
        return w / iw
    return max(w / iw, h / ih) if 'slice' in par else min(w / iw, h / ih)


def extras(slug, out, mfile, master, commit, rec):
    """The uncut master reference (byte-identical copy plus JSON). surface_plate.py itself writes plate.png and
    plate-textfree.png at source resolution and tags the square game atlas."""
    raw = Path(mfile).read_bytes(); iw, ih = Image.open(mfile).size
    ext = Path(master).suffix.lower()
    (out / f'master-uncut{ext}').write_bytes(raw)
    assert sha((out / f'master-uncut{ext}').read_bytes()) == sha(raw)
    mu = {'slug': slug, 'file': f'master-uncut{ext}', 'note': 'byte-identical copy of the uncut Neon master (Astra 23:54-00:00: save the uncut master reference); never edited',
          'master': {'path': master, 'branch': BRANCH, 'commit': commit, 'sha256': sha(raw), 'pixels': [iw, ih]}}
    (out / 'master-uncut.json').write_text(json.dumps(mu, indent=1) + '\n')
    return {'master-uncut': f'master-uncut{ext}'}


def receipt_row(slug, master, commit, files, plate_rel):
    ref = f'origin/{BRANCH}'
    data, oid = RS.blob(ref, master)
    info = RS.image_info(data, master)
    prompt = next((f for f in files if f.endswith('prompt.txt')), '')
    meta = next((f for f in files if f.endswith('.json')), '')
    b = SP.briefs().get(slug, {})
    return dict(slug=slug, wave=master[len(SURF):].split('/')[0], path=master, branch=BRANCH, commit=commit, sha256=sha(data), lfs='yes' if oid else 'no',
                bytes=len(data), prompt=prompt, prompt_sha256=sha(RS.blob(ref, prompt)[0]) if prompt else '', metadata=meta,
                brief_parent=b.get('parent', ''), brief_application=b.get('application', ''), brief_aspect=b.get('aspect', ''),
                state='new', received_utc=datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), plate=plate_rel,
                **{k: info.get(k, '') for k in ('width', 'height', 'mode', 'alpha', 'layers', 'layered_original')})


def run(slug):
    master, commit, files = ensure_master(slug)
    out = VP / 'derivatives/surfaces' / slug
    if out.exists():                      # D's own slug folder: clear stale outputs from older tool versions
        shutil.rmtree(out)
    mfile = MASTERS / master
    size, why = SIZE_RULES.get(slug, (None, 'surface_plate.py default, provisional'))
    cmd = f'VP_MASTERS=<checkout of neon/vendor-art or any dir> python {VPR}/tools/workers/surfaces-D/plates_d.py {slug}'
    lockup = None
    if slug in PRIMARY_TEXTFREE:
        # lettered reference first, into scratch, then the primary build with no pairing layer
        scratch = Path(os.environ.get('VP_SCRATCH') or VP / '_scratch') / f'surface-{slug}-lockup'
        if scratch.exists():
            shutil.rmtree(scratch)
        lrec = SP.build(slug, master, str(mfile), BRANCH, commit, None, str(scratch), False, size, cmd)
        lockup = (scratch / 'plate.png', lrec.get('pairing'))
        orig = SP.pairing_asset
        SP.pairing_asset = lambda parent: None          # monkeypatch in this process only; surface_plate.py is not edited
        try:
            rec = SP.build(slug, master, str(mfile), BRANCH, commit, None, None, False, size, cmd)
        finally:
            SP.pairing_asset = orig
        shutil.copy(lockup[0], out / 'plate-lockup.png')
        a, b = Image.open(out / 'plate.png'), Image.open(out / 'plate-textfree.png')
        assert a.size == b.size and a.tobytes() == b.tobytes(), 'plate.png must equal plate-textfree.png'
    else:
        rec = SP.build(slug, master, str(mfile), BRANCH, commit, None, None, False, size, cmd)
    ex = extras(slug, out, mfile, master, commit, rec)
    pj = json.load(open(out / 'plate.json'))
    pj['regenerate'] = cmd
    pj['size_rule'] = why
    pj['size_provisional'] = True
    pj['outputs'].update({'master-uncut': ex['master-uncut'] + ' (+ master-uncut.json)'})
    pj['worker'] = 'D'
    if lockup:
        pj['primary'] = 'textfree'
        pj['primary_note'] = ('Astra, issue #1 00:15: prefer text-free insets for the small hero images. plate.png has the same pixels as '
                              'plate-textfree.png; atlas, game WebPs and proof are built without the lockup. plate-lockup.png is the lettered reference.')
        pj['lockup_reference'] = {'file': 'plate-lockup.png', 'size_px': list(Image.open(out / 'plate-lockup.png').size), 'pairing': lockup[1]}
        pj['outputs']['plate-lockup.png'] = 'lettered reference (pairing lockup), not the primary plate'
    json.dump(pj, open(out / 'plate.json', 'w'), indent=1, ensure_ascii=False)
    return receipt_row(slug, master, commit, files, f'{VPR}/derivatives/surfaces/{slug}/')


def main():
    owned = ['heart-circuit', 'wavecourse', 'pocket-volts', 'bloom-finish', 'nesting-sky', 'listening-loop']
    slugs = sys.argv[1:] or owned
    rt = VP / 'derivatives/surfaces/_receipt' / f'{WAVE}.tsv'
    rt.parent.mkdir(parents=True, exist_ok=True)
    rows = {r['slug']: r for r in csv.DictReader(open(rt), delimiter='\t')} if rt.exists() else {}
    for s in slugs:
        row = run(s)
        if row['wave'] == WAVE:                     # other waves' receipt rows belong to their own worker files
            rows[s] = row
        print('receipt row', s)
    with open(rt, 'w', newline='') as f:
        w = csv.DictWriter(f, RS.COLS, delimiter='\t', lineterminator='\n'); w.writeheader()
        w.writerows(rows[k] for k in sorted(rows))


if __name__ == '__main__':
    main()
