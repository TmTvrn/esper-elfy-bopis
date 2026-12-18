#!/usr/bin/env python3
"""Receive Neon's surface masters (second print run) and record them before anything is derived.

Usage (from anywhere in the repo):
  python tools/receive_surfaces.py [--dry-run] [--no-fetch] [--no-plates] [--branch neon/vendor-art]
                                   [--briefs-ref origin/codex/vendor-production] [--slug SLUG ...]

1. `git fetch origin <branch>`. Then list every file under
   art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/** at origin/<branch>.
2. For each master (png, jpg, webp, tif/tiff, psd, psb, exr), record:
   path, the last commit on origin/<branch> that touched it, sha256 of the file bytes (for a Git LFS pointer,
   the LFS oid, which is the sha256 of the real file), byte size, pixel dimensions, mode, alpha, and layers.
   PSD/PSB layer count comes from the file; for a multi-page TIFF the page count. A layered original is
   only read, never re-encoded, flattened or moved: plates link it by its repo path.
   Also recorded: the prompt file beside it (<stem>.txt, *prompt*.txt or *.md in the same folder), Neon's metadata.json, and the
   brief row for its slug from coordination/vendor/nano/surfaces/briefs.tsv at --briefs-ref.
   The slug is the master's folder name (surfaces/<wave>/<slug>/<file>).
3. Writes derivatives/surfaces/RECEIPT.tsv and RECEIPT.md. Rows already in RECEIPT.tsv with the same sha256
   are kept and marked `received`; changed or new files are `new`.
4. Unless --no-plates, calls tools/surface_plate.py SLUG --master PATH --master-file LOCAL --commit SHA for
   each new master. LOCAL is a read-only copy of the bytes under $VP_SCRATCH/surfaces-receipt/ (the plate
   links PATH, never LOCAL).

--dry-run lists and checks everything but writes nothing and makes no plates.
Python 3 with Pillow (psd-tools is used for PSD layers when installed).
"""
import argparse, csv, hashlib, io, json, os, re, subprocess, sys
from datetime import datetime, timezone

VP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = subprocess.run(['git', '-C', VP, 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip()
VPREL = os.path.relpath(VP, REPO) + '/'
SURF = 'art-source/shelf-atlas/display-lab/studies/neon/vendor-art/surfaces/'
BRIEFS = 'coordination/vendor/nano/surfaces/briefs.tsv'
OUT = os.path.join(VP, 'derivatives/surfaces')
IMG = re.compile(r'\.(png|jpe?g|webp|tiff?|psd|psb|exr)$', re.I)
COLS = ['slug', 'wave', 'path', 'branch', 'commit', 'sha256', 'lfs', 'bytes', 'width', 'height', 'mode', 'alpha', 'layers',
        'layered_original', 'prompt', 'prompt_sha256', 'metadata', 'brief_parent', 'brief_application', 'brief_aspect', 'state', 'received_utc', 'plate']


def git(*a, binary=False, inp=None):
    r = subprocess.run(['git', '-C', REPO] + list(a), capture_output=True, input=inp, text=not binary)
    return r


def blob(ref, path):
    """File bytes at ref:path, with LFS pointers smudged. Returns (bytes, lfs_oid or '')."""
    raw = git('cat-file', 'blob', f'{ref}:{path}', binary=True).stdout
    m = re.match(rb'version https://git-lfs\S*\noid sha256:([0-9a-f]{64})\nsize (\d+)', raw)
    if not m:
        return raw, ''
    data = subprocess.run(['git', '-C', REPO, 'lfs', 'smudge', path], input=raw, capture_output=True).stdout
    return data, m.group(1).decode()


def image_info(data, path):
    info = dict(width='', height='', mode='', alpha='', layers='', layered_original='no')
    try:
        from PIL import Image
        im = Image.open(io.BytesIO(data))
        info.update(width=im.size[0], height=im.size[1], mode=im.mode,
                    alpha='yes' if ('A' in im.getbands() or 'transparency' in im.info) else 'no')
        n = getattr(im, 'n_frames', 1)
        layers = n
        if path.lower().endswith(('.psd', '.psb')):
            try:
                from psd_tools import PSDImage
                layers = len(list(PSDImage.open(io.BytesIO(data)).descendants()))
            except Exception:
                layers = len(getattr(im, 'layers', []) or []) or n
        info['layers'] = layers
        if layers and int(layers) > 1:
            info['layered_original'] = 'yes (kept untouched; plates link it by path)'
    except Exception as e:
        info['mode'] = f'unreadable: {type(e).__name__}'
    return info


def briefs(ref):
    r = git('show', f'{ref}:{BRIEFS}')
    if r.returncode:
        return {}, f'briefs.tsv not found at {ref}'
    return {row['slug']: row for row in csv.DictReader(io.StringIO(r.stdout), delimiter='\t')}, ''


def write_receipt(rt, rows, prev_rows, prev_fields):
    """Upsert: rows replace existing rows with the same master path; every other existing row is kept.
    Columns: COLS first, then any extra columns already in the file. Written to a temp file, then os.replace."""
    merged = {r['path']: r for r in prev_rows}
    for r in rows:
        merged[r['path']] = {**merged.get(r['path'], {}), **r}
    fields = COLS + [c for c in prev_fields if c not in COLS]
    out = sorted(merged.values(), key=lambda r: (r.get('wave', ''), r.get('slug', ''), r.get('path', '')))
    tmp = rt + '.tmp'
    with open(tmp, 'w', newline='') as f:
        w = csv.DictWriter(f, fields, delimiter='\t', lineterminator='\n', extrasaction='ignore', restval='')
        w.writeheader(); w.writerows(out)
    os.replace(tmp, rt)
    return out


def self_test():
    """Single-slug run against a copy of the committed RECEIPT.tsv: the row count must not change."""
    import shutil, tempfile
    src = os.path.join(OUT, 'RECEIPT.tsv')
    if not os.path.exists(src):
        sys.exit('self-test: no RECEIPT.tsv to test against')
    before = list(csv.DictReader(open(src), delimiter='\t'))
    src_sha = hashlib.sha256(open(src, 'rb').read()).hexdigest()
    slug = before[0]['slug']
    with tempfile.TemporaryDirectory() as d:
        rt = os.path.join(d, 'RECEIPT.tsv'); shutil.copy(src, rt)
        r = subprocess.run([sys.executable, os.path.abspath(__file__), '--no-fetch', '--no-plates', '--slug', slug, '--receipt', rt],
                           capture_output=True, text=True)
        after = list(csv.DictReader(open(rt), delimiter='\t'))
        ok = r.returncode == 0 and len(after) == len(before) and {x['path'] for x in after} == {x['path'] for x in before}
        print(f'self-test: single-slug run ({slug}) on a {len(before)}-row copy -> {len(after)} rows, '
              f'paths {"identical" if ok else "DIFFER"}; committed RECEIPT.tsv untouched: {hashlib.sha256(open(src, "rb").read()).hexdigest() == src_sha}')
        ok = ok and hashlib.sha256(open(src, 'rb').read()).hexdigest() == src_sha
        if not ok:
            print(r.stdout[-400:], r.stderr[-400:]); sys.exit(1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dry-run', action='store_true'); ap.add_argument('--no-fetch', action='store_true')
    ap.add_argument('--no-plates', action='store_true'); ap.add_argument('--branch', default='neon/vendor-art')
    ap.add_argument('--briefs-ref', default='origin/codex/vendor-production'); ap.add_argument('--slug', nargs='*')
    ap.add_argument('--receipt', help='receipt TSV to upsert (default derivatives/surfaces/RECEIPT.tsv; RECEIPT.md is written beside it)')
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    ref = f'origin/{a.branch}'
    if not a.no_fetch:
        f = subprocess.run(['git', '-C', REPO, 'fetch', 'origin', a.branch, a.briefs_ref.split('/', 1)[-1]], capture_output=True, text=True)
        print(f'fetch origin {a.branch}: ' + ('ok' if f.returncode == 0 else 'FAILED ' + f.stderr.strip()[-200:]))
    head = git('rev-parse', ref).stdout.strip()
    if not head:
        sys.exit(f'{ref} not found')
    files = [p for p in git('ls-tree', '-r', '--name-only', ref, '--', SURF).stdout.splitlines() if p]
    masters = [p for p in files if IMG.search(p)]
    if a.slug:
        masters = [p for p in masters if p[len(SURF):].split('/')[1:2] and p[len(SURF):].split('/')[1] in a.slug]
    br, br_err = briefs(a.briefs_ref)
    prev, prev_rows, prev_fields = {}, [], []
    rt = os.path.abspath(a.receipt) if a.receipt else os.path.join(OUT, 'RECEIPT.tsv')
    if os.path.exists(rt):
        rd = csv.DictReader(open(rt), delimiter='\t')
        prev_rows = list(rd); prev_fields = rd.fieldnames or []
        prev = {r['path']: r for r in prev_rows}
    rows, now = [], datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    scratch = os.path.join(os.environ.get('VP_SCRATCH') or os.path.join(VP, '_scratch'), 'surfaces-receipt')
    for p in masters:
        parts = p[len(SURF):].split('/')
        wave, slug = (parts[0], parts[1]) if len(parts) >= 3 else ('', parts[0].rsplit('.', 1)[0])
        commit = git('log', '-1', '--format=%H', ref, '--', p).stdout.strip()
        data, oid = blob(ref, p)
        digest = hashlib.sha256(data).hexdigest() if data else oid
        info = image_info(data, p) if data else {}
        folder = os.path.dirname(p) + '/'
        stem = os.path.splitext(os.path.basename(p))[0]
        cands = [f for f in files if f.startswith(folder) and '/' not in f[len(folder):] and f.lower().endswith(('.txt', '.md'))]
        prompt = next((f for f in cands if os.path.splitext(os.path.basename(f))[0] == stem), '') or \
                 next((f for f in cands if 'prompt' in f.lower()), '') or (cands[0] if cands else '')
        psha = hashlib.sha256(blob(ref, prompt)[0]).hexdigest() if prompt else ''
        meta = next((f for f in files if f.startswith(folder) and '/' not in f[len(folder):] and f.lower().endswith('.json')), '')
        b = br.get(slug, {})
        old = prev.get(p)
        state = 'received' if old and old.get('sha256') == digest else ('changed' if old else 'new')
        row = dict(slug=slug, wave=wave, path=p, branch=a.branch, commit=commit, sha256=digest, lfs='yes' if oid else 'no',
                   bytes=len(data), prompt=prompt, prompt_sha256=psha, metadata=meta, brief_parent=b.get('parent', ''),
                   brief_application=b.get('application', ''), brief_aspect=b.get('aspect', ''), state=state,
                   received_utc=old.get('received_utc', now) if state == 'received' else now, plate=old.get('plate', '') if old else '',
                   **{k: info.get(k, '') for k in ('width', 'height', 'mode', 'alpha', 'layers', 'layered_original')})
        if not b:
            row['brief_application'] = '(no brief row for this slug)'
        rows.append(row)
        if state != 'received' and not a.dry_run and not a.no_plates and data:
            local = os.path.join(scratch, p)
            os.makedirs(os.path.dirname(local), exist_ok=True)
            open(local, 'wb').write(data); os.chmod(local, 0o444)
            r = subprocess.run([sys.executable, os.path.join(VP, 'tools/surface_plate.py'), slug, '--master', p, '--master-file', local,
                                '--branch', a.branch, '--commit', commit], capture_output=True, text=True)
            row['plate'] = (VPREL + f'derivatives/surfaces/{slug}/') if r.returncode == 0 else 'FAILED: ' + (r.stderr or r.stdout).strip()[-160:]
    n_new = sum(r['state'] != 'received' for r in rows)
    layered = sum(r['layered_original'].startswith('yes') for r in rows)
    summary = (f'{ref} @ {head[:7]}: {len(files)} files under surfaces/, {len(rows)} masters '
               f'({n_new} new or changed, {len(rows) - n_new} already received, {layered} layered originals); '
               f'briefs: {len(br)} rows' + (f' ({br_err})' if br_err else ''))
    print(summary)
    for r in rows:
        print(f"  {r['state']:8} {r['slug']:24} {r['width']}x{r['height']} {r['mode']} alpha={r['alpha']} layers={r['layers']} {r['path']}")
    if a.dry_run:
        print('dry run: nothing written, no plates made')
        return
    os.makedirs(os.path.dirname(rt), exist_ok=True)
    allrows = write_receipt(rt, rows, prev_rows, prev_fields)
    L = ['# Receipt: Neon surface masters', '',
         f'Generated by `tools/receive_surfaces.py` at {now} from `{ref}` `{head[:7]}`. Briefs are from `{a.briefs_ref}:{BRIEFS}`. Re-run on every delivery; rows already received keep their date.', '',
         f'**{summary}**', '',
         'The masters stay where Neon committed them, and layered originals (PSD, PSB, multi-page TIFF) are read but never flattened, re-encoded or moved. Plates in `derivatives/surfaces/<slug>/` link each master by its repo path.', '',
    ]
    L.append(f'This run processed {len(rows)} masters; the receipt holds {len(allrows)} rows (rows for other slugs are kept).')
    L.append('')
    L += ['| State | Slug | Master | Commit | sha256 | Size | Alpha | Layers | Prompt | Brief | Plate |', '|---|---|---|---|---|---|---|---|---|---|---|']
    for r in allrows:
        r = {k: (r.get(k) or '') for k in set(COLS) | set(r)}
        L.append(f"| {r['state']} | {r['slug']} | `{r['path'][len(SURF):]}` | `{r['commit'][:7]}` | `{r['sha256'][:12]}` | {r['width']}×{r['height']} {r['mode']} | {r['alpha']} | "
                 f"{r['layers']}{' (layered original)' if r['layered_original'].startswith('yes') else ''} | {('`' + os.path.basename(r['prompt']) + '`') if r['prompt'] else 'none'} | "
                 f"{r['brief_application']} | {r['plate'] or '-'} |")
    if not allrows:
        L.append('| - | - | no masters under surfaces/ yet | | | | | | | | |')
    md = os.path.join(os.path.dirname(rt), 'RECEIPT.md')
    open(md + '.tmp', 'w').write('\n'.join(L) + '\n'); os.replace(md + '.tmp', md)
    print('wrote', os.path.relpath(rt, REPO), 'and RECEIPT.md')


if __name__ == '__main__':
    main()
