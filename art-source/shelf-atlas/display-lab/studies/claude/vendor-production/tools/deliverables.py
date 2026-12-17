#!/usr/bin/env python3
"""Hand-off manifest for Astra: one row per queue job, joined across every derivative stage.

Usage (from anywhere; re-runnable, read-only except for the two outputs):
  python tools/deliverables.py [--queue coordination/vendor/queue/queue.json] [--masters-root DIR]

Inputs
  --queue          the vendor queue JSON (tasks[] with id, title, board, owner, processor, stage,
                   masters[]). Default: coordination/vendor/queue/queue.json in the repo.
  --masters-root   checkout holding the masters (codex/vendor-production @ 3fc7db0), used only
                   to hash a master when no face.json already records its sha256. Default: repo root.
  derivatives/faces/<job>/          face*.png, mark.png, type.svg, face.json, notes.md
  derivatives/faces/_status/W*.tsv  per-worker status and notes (best status wins: ready > partial > skipped)
  derivatives/faces/face-specs.tsv  package format and mm, px/mm, aspect flags
  derivatives/flats/jobs/<job>/     flat.svg, atlas.png; _status/F*.tsv for template, flags, skips
  derivatives/game/faces/<job>/     face.webp; _sheets/<family>.json for the sheet cell
  derivatives/lettering/<brand>/    brand lettering, matched to a job through its spec's source.prompt

Outputs (vendor-production root)
  DELIVERABLES.tsv  one row per queue job, including skipped ones
  DELIVERABLES.md   counts per stage and family, ready-to-fit, partial with reasons, decisions for Astra
"""
import argparse, csv, glob, hashlib, json, os, re, subprocess
from collections import Counter, defaultdict

VP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.abspath(os.path.join(VP, *['..'] * 6))
REL = os.path.relpath(VP, REPO) + '/'
DER = os.path.join(VP, 'derivatives')
RANK = {'ready': 3, 'partial': 2, 'skipped': 1}
# designs Astra processes itself (derivatives/faces/README.md skip list)
ASTRA_DESIGNS = re.compile(r'sipzip|packier|\baster\b|calyx|daily.?pour|sludge.?wink|split.?grins|print.?set', re.I)

# Astra's answers on issue #1 (2026-12-17 20:14 UTC). Jobs or categories listed here leave "Decisions".
ASTRA_TS = '20:14'
TUBS = {'toys/hazard-berry-charm-set', 'toys/mondomold-spiral-mold'}
RESOLVED = [
    ('Odd Orchid', 'Keep the crescent, textiles and logo. Hold the portrait panel out of runtime, because the faces read too close to people in costumes. Use folded sweaters and the mark until characters with original anatomy exist, and keep the master intact. Here `face-2.png` (the photo panel) is `runtime: hold`. `face.png` also contains that panel, so it is held as well until it is recropped to the crescent and logo; `mark.png` (crescent and logo) is `ok`. No separate textile face was extracted.'),
    ('Back-of-card copy', 'Back copy may share a silhouette with a front blister on opposite surfaces. Keep text off seams, punched holes and clear plastic. Move carton side text onto an uninterrupted opaque spine, and keep the provisional sizes with explicit labels. Replace the `{{BLURB}}` filler with short in-world text drawn from the character records, with no invented safety or material claims.'),
    ('Tubs', 'Correct Hazard Berry and Mondomold to tubs. `toys/hazard-berry-charm-set` and `toys/mondomold-spiral-mold` are being re-flatted as tubs, so their carton and blister spec mismatches are dropped from Decisions.'),
    ('Priorities', 'Split Grins first, then the 420 × 320 Gunkworks box and Blueberry Current. Include high-quality product fits before expanding. Keep the full pollinator art: on Thrum, `pollinator.png` is the full-art deliverable and `pollinator.svg` is a flattened preview only.'),
    ('Counting', 'Count unique product IDs separately from WebP exports and mixed shelf rows. See the headline counts above. W13–16 overlap W1–12. Each job keeps its own folder and proof.jpg, and the TSV links every proof.'),
]
RUNTIME_HOLD = {'retail/odd-orchid-apparel': {'face.png': 'hold (contains the portrait panel; recrop to crescent and logo)', 'face-2.png': 'hold (portrait photo panel)'}}
EXTRA_NOTES = {'retail/thrum-nectar': 'pollinator.png is the full-art deliverable (keep the full pollinator art); pollinator.svg is a flattened preview only.'}

CATS = {
    'Earth-plant log': re.compile(r'houseplant|leaf-shaped|Earth[- ](like|looking|type|plant|leaf|sprig|foliage|lawn|seedling|ivy|houseplant|poppy|succulent|toy|shopper)|real-world leaves', re.I),
    'Misspelled master': re.compile(r'misspell|garbl|typo|mis-?lettered|reads? "[^"]+" instead|keep master.s', re.I),
    'Near-human or figure check': re.compile(r'\bhuman|humanoid|shopper|people|person|rider\b|figurine', re.I),
    'Prompt conflict': re.compile(r'prompt (asked|asks|said|says|forbids|excluded|wanted)|brief (asked|said)|DELIVERY\.md|instead of|not requested', re.I),
}


def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def rel(p):
    return os.path.relpath(p, REPO) if p else ''


def read_tsv(p):
    with open(p, newline='') as f:
        return list(csv.DictReader(f, delimiter='\t'))


def split_flags(f):
    f = (f or '').strip()
    return [x.strip() for x in (f.split(';') if ';' in f else f.split(',')) if x.strip()]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--queue', default=os.environ.get('VP_QUEUE', os.path.join(REPO, 'coordination/vendor/queue/queue.json')))
    ap.add_argument('--masters-root', default=os.environ.get('VP_MASTERS', REPO))
    a = ap.parse_args()
    tasks = json.load(open(a.queue))['tasks']

    # face status: best row per job across workers, keeping every note
    fstat, fnotes = {}, defaultdict(list)
    for p in sorted(glob.glob(os.path.join(DER, 'faces/_status/*.tsv'))):
        w = os.path.splitext(os.path.basename(p))[0]
        for r in read_tsv(p):
            j, s = r.get('job_id', ''), (r.get('status') or '').strip()
            if r.get('note'):
                fnotes[j].append(f'{w}: {r["note"].strip()}')
            if s in RANK and RANK[s] > RANK.get(fstat.get(j, ('', ''))[0], 0):
                fstat[j] = (s, w, r.get('face_px', ''))
    specs = defaultdict(list)
    sp = os.path.join(DER, 'faces/face-specs.tsv')
    if os.path.exists(sp):
        for r in read_tsv(sp):
            specs[r['job_id']].append(r)
    flats = {}
    for p in sorted(glob.glob(os.path.join(DER, 'flats/jobs/_status/*.tsv'))):
        w = os.path.splitext(os.path.basename(p))[0]
        for r in read_tsv(p):
            if r.get('job_id') and r['job_id'] != 'job_id':
                flats[r['job_id']] = dict(r, worker=w)
    cells = {}
    for p in sorted(glob.glob(os.path.join(DER, 'game/faces/_sheets/*.json'))):
        s = json.load(open(p))
        for c in s.get('cells', []):
            if c.get('job_id') and c['job_id'] not in cells:
                cells[c['job_id']] = f'{rel(p[:-5] + ".webp")}#{c["index"]}'
    letter = {}
    for p in glob.glob(os.path.join(DER, 'lettering/specs/*.json')):
        s = json.load(open(p))
        pr = (s.get('source') or {}).get('prompt') or ''
        live = os.path.join(DER, 'lettering', s.get('name', ''), f'{s.get("name", "")}-live.svg')
        if pr and os.path.exists(live):
            letter[pr[:-4] if pr.endswith('.txt') else pr] = live

    rows, decisions = [], defaultdict(list)
    for t in tasks:
        j = t['id']; jd = j.replace('/', '__')
        fd = os.path.join(DER, 'faces', jd); gd = os.path.join(DER, 'game/faces', jd); ld = os.path.join(DER, 'flats/jobs', jd)
        m = (t.get('masters') or [{}])[0]; mpath = m.get('image', '')
        msha = ''
        fj = os.path.join(fd, 'face.json')
        if os.path.exists(fj):
            try:
                msha = json.load(open(fj)).get('master_sha256', '') or ''
            except Exception:
                pass
        if not msha and mpath:
            for root in (a.masters_root, REPO):
                if os.path.exists(os.path.join(root, mpath)):
                    msha = sha(os.path.join(root, mpath)); break
        faces = sorted(glob.glob(os.path.join(fd, 'face*.png')), key=lambda p: (len(p), p))
        st = fstat.get(j, ('none' if not faces else 'ready', '', ''))
        status = st[0] if (faces or st[0] == 'skipped') else 'none'
        if faces and os.path.exists(fj):
            try:
                fs = json.load(open(fj)).get('status')
                if fs in RANK and RANK[fs] < RANK.get(status, 0):
                    status = fs
            except Exception:
                pass
        notes_md = open(os.path.join(fd, 'notes.md')).read() if os.path.exists(os.path.join(fd, 'notes.md')) else ''
        sr = specs.get(j, [])
        s0 = sr[0] if sr else {}
        fl = flats.get(j, {})
        flags = []
        for r in sr:
            if r.get('aspect_flag', '').startswith('MISMATCH'):
                flags.append(f'aspect {r["face_file"]} {r["aspect_flag"].replace("MISMATCH ", "")}')
            if r.get('texel_ok') == 'no':
                flags.append(f'texel {r["face_file"]} {r.get("px_per_mm")}px/mm')
        if fl.get('flags'):
            flags += [f'flat:{x}' for x in split_flags(fl['flags'])]
        if notes_md:
            flags.append('notes.md')
        skip = []
        if t.get('owner') == 'Astra':
            skip.append('Astra-owned')
        if t.get('owner') == 'N7':
            skip.append('N7 checkout snacks: Astra-processed (faces README skip list)')
        text = '\n'.join(fnotes.get(j, [])) + '\n' + notes_md
        if ASTRA_DESIGNS.search(t.get('title', '') + ' ' + j) or re.search(r'Astra-processed', text):
            skip.append('Astra-processed design')
        if status == 'skipped':
            skip.append('face skipped')
        if fl.get('status', '').startswith('skip'):
            skip.append(fl['status'] + (f' ({s0.get("package_format")})' if s0.get('package_format') else ''))
        elif s0 and not fl and s0.get('package_format') in ('sign', 'poster', 'loose', 'display'):
            skip.append(f'not boxed ({s0["package_format"]})')
        if status == 'none':
            skip.append('no face extracted')
        ptype = os.path.join(fd, 'type.svg') if os.path.exists(os.path.join(fd, 'type.svg')) else letter.get(j, '')
        row = {
            'job_id': j, 'title': t.get('title', ''), 'board': t.get('board', ''), 'owner': t.get('owner', ''),
            'queue_stage': t.get('stage', ''), 'master': mpath, 'master_sha256': msha,
            'face_status': status, 'face_worker': st[1],
            'faces': ' '.join(rel(p) for p in faces),
            'mark': rel(os.path.join(fd, 'mark.png')) if os.path.exists(os.path.join(fd, 'mark.png')) else '',
            'type_svg': rel(ptype) if ptype else '',
            'flat_svg': rel(os.path.join(ld, 'flat.svg')) if os.path.exists(os.path.join(ld, 'flat.svg')) else '',
            'atlas_png': rel(os.path.join(ld, 'atlas.png')) if os.path.exists(os.path.join(ld, 'atlas.png')) else '',
            'game_webp': ' '.join(rel(p) for p in sorted(glob.glob(os.path.join(gd, 'face*.webp'))) if not p.endswith('-512.webp')),
            'sheet_cell': cells.get(j, ''),
            'face_px': st[2] or (s0.get('px_WxH', '')),
            'package_format': s0.get('package_format', ''), 'package_mm': s0.get('package_mm_WxHxD', ''),
            'px_per_mm': s0.get('px_per_mm', ''), 'flat_template': fl.get('template', ''),
            'flags': '; '.join(flags), 'skip_reasons': '; '.join(dict.fromkeys(skip)),
            'proof': rel(os.path.join(fd, 'proof.jpg')) if os.path.exists(os.path.join(fd, 'proof.jpg')) else '',
            'runtime': '; '.join(f'{os.path.basename(p)}:{RUNTIME_HOLD.get(j, {}).get(os.path.basename(p), "ok")}'
                                 for p in faces + [os.path.join(fd, 'mark.png')] if os.path.exists(p)) or 'n/a',
            'notes': ((EXTRA_NOTES[j] + ' | ') if j in EXTRA_NOTES else '') + ' | '.join(fnotes.get(j, []))[:600],
        }
        rows.append(row)
        # decisions
        for x in split_flags(fl.get('flags')):
            if re.search(r'^format-|face-is-|face-role|wrap-on|spec-|in spec', x):
                decisions['Spec-format mismatch'].append((j, x))
            if 'window' in x:
                decisions['Window holes'].append((j, x))
            if x.startswith('earth-motif'):
                decisions['Earth-plant log'].append((j, 'flat: ' + x.split(':', 1)[-1].strip()))
            if x == 'front-lettering-band':
                decisions['Front lettering band on flat'].append((j, x))
            if x.startswith('label:') or x.startswith('no type.svg'):
                decisions['Bottle labels'].append((j, x))
        big = [r for r in sr if re.search(r'MISMATCH [+-](\d+)', r.get('aspect_flag', '')) and
               int(re.search(r'(\d+)', r['aspect_flag']).group(1)) >= 30]
        for r in big:
            decisions['Spec-format mismatch'].append((j, f'{r["face_file"]} aspect {r["aspect_flag"].split()[-1]} vs {r["package_format"]} {r["package_mm_WxHxD"]}'))
        for cat, rx in CATS.items():
            for sent in re.split(r'(?<=[.;])\s+|\n+', text):
                sent = re.sub(r'\s+#+\s.*$', '', sent)
                sent = re.sub(r'^[-*#\s]+|\*\*', '', sent).strip()
                if rx.search(sent) and len(sent) > 12 and not sent.endswith(':'):
                    decisions[cat].append((j, sent[:220])); break

    qids = {t['id'] for t in tasks}
    for j, fl in sorted(flats.items()):
        if j in qids:
            continue
        ld = os.path.join(DER, 'flats/jobs', j)
        dj = os.path.join(ld, 'dressed.json')
        info = json.load(open(dj)) if os.path.exists(dj) else {}
        ns = info.get('neon_source', {})
        svg = next((p for p in (os.path.join(ld, 'flat.svg'), os.path.join(ld, 'dressed.svg')) if os.path.exists(p)), '')
        r = {k: '' for k in rows[0]}
        r.update({'job_id': j, 'title': info.get('kind', 'extra flat (not a queue job)'), 'board': 'extra', 'owner': fl.get('worker', ''),
                  'queue_stage': 'extra', 'master': ns.get('path', ''), 'master_sha256': ns.get('sha256', ''),
                  'face_status': 'n/a', 'faces': rel(os.path.join(DER, 'faces', info['face_job'].replace('/', '__'), 'face.png')) if info.get('face_job') else '',
                  'flat_svg': rel(svg), 'atlas_png': rel(os.path.join(ld, 'atlas.png')) if os.path.exists(os.path.join(ld, 'atlas.png')) else '',
                  'package_mm': 'x'.join(f'{v:g}' for v in ns.get('finished_mm', [])), 'flat_template': fl.get('template', '') or 'Neon structural dieline',
                  'flags': '; '.join(f'flat:{x}' for x in split_flags(fl.get('flags'))), 'notes': ns.get('note', '')})
        rows.append(r)
    extras = [r for r in rows if r['queue_stage'] == 'extra']
    rows_q = [r for r in rows if r['queue_stage'] != 'extra']

    cols = list(rows[0].keys())
    with open(os.path.join(VP, 'DELIVERABLES.tsv'), 'w', newline='') as f:
        w = csv.DictWriter(f, cols, delimiter='\t', lineterminator='\n'); w.writeheader(); w.writerows(rows)

    # summary
    n = len(rows_q)
    stage = Counter()
    for r in rows_q:
        stage['face ' + r['face_status']] += 1
        stage['mark'] += bool(r['mark']); stage['type.svg'] += bool(r['type_svg'])
        stage['flat.svg + atlas'] += bool(r['flat_svg'] and r['atlas_png'])
        stage['game webp'] += bool(r['game_webp']); stage['sheet cell'] += bool(r['sheet_cell'])
    ready = [r for r in rows_q if r['face_status'] == 'ready' and r['atlas_png'] and r['game_webp'] and not r['skip_reasons']]
    fam = defaultdict(Counter)
    for r in rows_q:
        fam[r['board']]['jobs'] += 1; fam[r['board']]['faces'] += r['face_status'] in ('ready', 'partial')
        fam[r['board']]['flats'] += bool(r['atlas_png']); fam[r['board']]['game'] += bool(r['game_webp'])
        fam[r['board']]['fit'] += r in ready
    try:
        head = subprocess.run(['git', '-C', REPO, 'rev-parse', '--short', 'HEAD'], capture_output=True, text=True).stdout.strip()
    except Exception:
        head = ''
    face_png = sorted(glob.glob(os.path.join(DER, 'faces/*/face.png')))
    face_all = sorted(glob.glob(os.path.join(DER, 'faces/*/face*.png')))
    marks = glob.glob(os.path.join(DER, 'faces/*/mark.png'))
    proofs = glob.glob(os.path.join(DER, 'faces/*/proof.jpg'))
    webp_all = [p for p in glob.glob(os.path.join(DER, 'game/faces/*/*.webp'))]
    webp_drop = [p for p in webp_all if not p.endswith('-512.webp')]
    sheets = glob.glob(os.path.join(DER, 'game/faces/_sheets/*.webp'))
    flats_built = [r for r in rows if r['flat_svg']]
    shelf = Counter()
    for pj in glob.glob(os.path.join(DER, 'faces/*/proof.json')):
        try:
            pr = json.load(open(pj))
        except Exception:
            continue
        shelf[os.path.basename(os.path.dirname(pj))] += 1
        for nb in pr.get('neighbors', []):
            shelf[os.path.basename(os.path.dirname(nb))] += 1
    w_lo, w_hi = set(), set()
    for p in glob.glob(os.path.join(DER, 'faces/_status/W*.tsv')):
        k = int(re.search(r'W(\d+)', p).group(1))
        ids = {r.get('job_id') for r in read_tsv(p) if r.get('job_id')}
        (w_lo if k <= 12 else w_hi).update(ids)
    uniq_face_ids = sum(1 for r in rows_q if r['faces'])
    held = sum(1 for r in rows if 'hold' in r['runtime'])
    L = ['# Deliverables for Astra', '',
         f'Generated by `tools/deliverables.py` at repo HEAD `{head}` from {n} queue jobs. Re-run it after new faces, flats or game derivatives land; do not edit by hand. Every row and path is in [DELIVERABLES.tsv](DELIVERABLES.tsv). Nothing here is wired into the game.', '',
         '## Headline counts (each counted separately)', '', '| What | Count | How it is counted |', '|---|---|---|',
         f'| Unique product ids with a face | {uniq_face_ids} | Queue job ids whose `derivatives/faces/<job>/` holds at least one face png. Each id counts once, whichever workers touched it. |',
         f'| face.png files | {len(face_png)} | One per job folder. Astra counted 163. |',
         f'| All face pngs (face, face-2 and so on) | {len(face_all)} | Extra sides, lids, cards and labels. |',
         f'| mark.png files | {len(marks)} | |',
         f'| proof.jpg files | {len(proofs)} | One per job folder; a few folders hold a proof but no face.png, such as swatch or skip notes. Each is linked in the TSV `proof` column. |',
         f'| Flats built (flat.svg or dressed.svg) | {len(flats_built)} | Includes {len(extras)} extra flat that is not a queue job. |',
         f'| WebP exports | {len(webp_all)} | {len(webp_drop)} drop-ins at 1024 px plus {len(webp_all) - len(webp_drop)} at -512, across faces and marks, plus {len(sheets)} family sheets. These are files, not products. |',
         f'| Mixed shelf-row appearances | {sum(shelf.values())} | Each proof.jpg shelf row shows its own face plus 2–4 neighbours from other jobs, so a face can appear in several rows. {len(shelf)} distinct faces appear. These are appearances, not products. |',
         f'| Faces held out of runtime | {held} job | Odd Orchid portrait (see Resolved). |', '',
         f'**Overlap.** The second pass, W13–16, revisited {len(w_hi & w_lo)} of the {len(w_lo)} job ids that W1–12 had extracted (game WebP exports, mark fixes and rechecks), and added {len(w_hi - w_lo)} new ids. Status rows therefore outnumber products. The manifest keeps one row per job id and the best status (ready > partial > skipped), and every job keeps its own folder and proof.', '',
         '## Counts per stage', '', '| Stage | Jobs |', '|---|---|']
    order = ['face ready', 'face partial', 'face skipped', 'face none', 'mark', 'type.svg', 'flat.svg + atlas', 'game webp', 'sheet cell']
    L += [f'| {k} | {stage[k]} |' for k in order]
    L += [f'| **ready to fit** (face ready, atlas, game webp, no skip reason) | **{len(ready)}** |', '',
          '## Counts per family (queue board)', '', '| Board | Jobs | Faces | Flats | Game | Ready to fit |', '|---|---|---|---|---|---|']
    L += [f'| {b} | {c["jobs"]} | {c["faces"]} | {c["flats"]} | {c["game"]} | {c["fit"]} |' for b, c in sorted(fam.items())]
    L += ['', f'## Ready to fit ({len(ready)})', '',
          'The face, atlas and game WebP all exist. Paths are in the TSV. Any open flags are listed after the title.', '']
    for b in sorted({r['board'] for r in ready}):
        L.append(f'- **{b}:** ' + ', '.join(f'`{r["job_id"]}`' + (' (flags)' if r['flags'] else '') for r in ready if r['board'] == b))
    part = [r for r in rows_q if r not in ready]
    L += ['', f'## Partial or skipped ({len(part)})', '', '| Job | Face | Missing | Reason |', '|---|---|---|---|']
    for r in part:
        miss = [k for k, v in (('face', r['faces']), ('atlas', r['atlas_png']), ('game', r['game_webp'])) if not v]
        why = r['skip_reasons'] or (r['notes'][:140].replace('|', '/') if r['face_status'] == 'partial' else '')
        if not why and 'atlas' in miss and r['package_format']:
            why = f'flat not built yet ({r["package_format"]})'
        L.append(f'| `{r["job_id"]}` | {r["face_status"]} | {", ".join(miss) or "none"} | {why} |')
    if extras:
        L += ['', f'## Extra flats, not queue jobs ({len(extras)})', '']
        L += [f'- `{r["job_id"]}`: {r["title"]}, {r["flat_template"]}, finished {r["package_mm"]} mm, `{r["flat_svg"]}`. Face from `{r["faces"]}`. {r["notes"]}' for r in extras]
    L += ['', f'## Resolved by Astra ({ASTRA_TS})', '', 'These come from issue #1, 2026-12-17 20:14 UTC. These items no longer appear under Decisions.', '']
    L += [f'- **{k}:** {v}' for k, v in RESOLVED]
    L += ['', '## Decisions for Astra', '']
    for cat in ['Spec-format mismatch', 'Window holes', 'Earth-plant log', 'Misspelled master', 'Near-human or figure check', 'Prompt conflict',
                'Front lettering band on flat', 'Bottle labels']:
        items = [(j, x) for j, x in dict.fromkeys(decisions.get(cat, []))
                 if not (j in TUBS and cat == 'Spec-format mismatch') and not (j in RUNTIME_HOLD and cat == 'Near-human or figure check')]
        L += [f'### {cat} ({len(items)})', '']
        if cat == 'Window holes' and items:
            L.append('The flat dieline cuts the window, but the atlas keeps the photographed contents instead of an alpha hole, because no product model exists. Choose a hole with an insert model, or keep the printed fill.')
            L.append('')
        if cat == 'Spec-format mismatch' and items:
            L.append('These are flat flags plus face-specs aspect errors of 30 % or more. Astra owns the final package sizes.')
            L.append('')
        if cat == 'Front lettering band on flat' and items:
            L.append('F3 added a lettering band to these fronts because the face had no legible name above the lower third. Keep the band, or ask Neon for a front with the name placed higher.')
            L.append('')
            L.append(', '.join(f'`{j}`' for j, _ in items))
            L.append('')
            continue
        if cat == 'Bottle labels' and items:
            L.append('These are wrap labels on bottles. Copy sits on the RIGHT quadrant and the label height is 0.5 × the pack height. Confirm the label height against the bottle models.')
            L.append('')
        L += [f'- `{j}`: {x}' for j, x in items] or ['- none found']
        L.append('')
    open(os.path.join(VP, 'DELIVERABLES.md'), 'w').write('\n'.join(L) + '\n')
    print(f'{n} jobs · ready to fit {len(ready)} · ' + ' · '.join(f'{k} {stage[k]}' for k in order))


if __name__ == '__main__':
    main()
