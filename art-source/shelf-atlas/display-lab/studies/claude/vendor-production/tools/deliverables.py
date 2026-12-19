#!/usr/bin/env python3
"""Hand-off manifest for Astra: one row per queue job, joined across every derivative stage.

Usage (from anywhere; re-runnable, read-only except for the two outputs):
  python tools/deliverables.py [--queue coordination/vendor/queue/queue.json] [--masters-root DIR]
  (or set VP_QUEUE and VP_MASTERS; it also runs tools/check_provenance.py and writes derivatives/SOURCE-MANIFEST.tsv)

Inputs
  --queue          the vendor queue JSON (tasks[] with id, title, board, owner, processor, stage,
                   masters[]). Default: coordination/vendor/queue/queue.json in the repo.
  --masters-root   extra checkout to hash a master the repository does not hold. Default and normal
                   production use: the current checkout, whose JPEGmini bytes are canonical (decision 6).
  derivatives/faces/<job>/          face*.png, mark.png, type.svg, face.json, notes.md
  derivatives/faces/_status/W*.tsv  per-worker status and notes (best status wins: ready > partial > skipped)
  derivatives/faces/face-specs.tsv  package format and mm, px/mm, aspect flags
  derivatives/flats/jobs/<job>/     flat.svg, atlas.png; _status/F*.tsv for template, flags, skips
  derivatives/game/faces/<job>/     face.webp; _sheets/<family>.json for the sheet cell
  derivatives/lettering/<brand>/    brand lettering, matched to a job through its spec's source.prompt
  derivatives/flats/n7/<job>/, flats/hang/<job>/   N7 and hang-carrier flats (flat_kind column)
  derivatives/flats/fits/<product>/[v2/]            product fits, one extra row each (queue_stage fit)
  derivatives/review/*/review.tsv   review grades; mark-small.png in face folders; runtime holds from face JSON
  every texture JSON's tool field    the `regenerate` column (exact repo command, `file: command`, joined by ||)

Outputs (vendor-production root)
  DELIVERABLES.tsv  one row per queue job, including skipped ones
  DELIVERABLES.md   counts per stage and family, ready-to-fit, partial with reasons, decisions for Astra,
                    N7, hang carriers, fits, review grades, runtime holds, source manifest, provenance totals
  derivatives/SOURCE-MANIFEST.tsv  one row per master: path, commit, sha256 (checked), jobs, derivative folders
"""
import argparse, csv, glob, hashlib, json, os, re, subprocess
from collections import Counter, defaultdict

VP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.abspath(os.path.join(VP, *['..'] * 6))
REL = os.path.relpath(VP, REPO) + '/'
DER = os.path.join(VP, 'derivatives')
RANK = {'ready': 3, 'partial': 2, 'skipped': 1}
FITS, HANGST = [], {}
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
    """SHA-256 of the content. An unhydrated Git LFS pointer yields its recorded oid, as in check_provenance.py."""
    with open(p, 'rb') as f:
        head = f.read(200)
        if head.startswith(b'version https://git-lfs'):
            m = re.search(rb'oid sha256:([0-9a-f]{64})', head + f.read(1024))
            if m:
                return m.group(1).decode()
        f.seek(0)
        h = hashlib.sha256()
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


_CANON = None


def canonical(path, oid):
    """Follow art-source/JPEGMINI-MAP.tsv from a recorded oid to the compressed bytes now in the repository.
    The compressed files are canonical (decision 6); oids the map does not convert are returned unchanged."""
    global _CANON
    if _CANON is None:
        _CANON = {}
        mp = os.path.join(REPO, 'art-source/JPEGMINI-MAP.tsv')
        if os.path.exists(mp):
            chains = defaultdict(list)
            for r in csv.DictReader(open(mp, newline=''), delimiter='\t'):
                chains[r['path']].append(r)
            for p, rs in chains.items():
                for i, r in enumerate(rs):
                    _CANON[(p, r['old_oid'])] = rs[-1]['new_oid']
    return _CANON.get((path, oid), oid)


def _git(*a):
    return subprocess.run(['git', '-C', REPO, *a], capture_output=True, text=True)


def rel(p):
    return os.path.relpath(p, REPO) if p else ''


def read_tsv(p):
    with open(p, newline='') as f:
        return list(csv.DictReader(f, delimiter='\t'))


def split_flags(f):
    f = (f or '').strip()
    return [x.strip() for x in (f.split(';') if ';' in f else f.split(',')) if x.strip()]


# ---------------------------------------------------------------- regenerate commands
WORKERS = os.path.join(VP, 'tools/workers')


def jload(p):
    try:
        d = json.load(open(p))
        return d if isinstance(d, dict) else {}
    except Exception:
        return {}


def repo_path(s):
    """Make a path-like string repo-relative: drop the absolute repo prefix, prefix vendor-production
    tool and derivative paths that were written relative to vendor-production."""
    s = str(s).replace(REPO + '/', '')
    s = re.sub(r'^(\.\./)+', '', s)
    if re.match(r'^(tools|derivatives)/', s):
        s = REL + s
    return s


def clean_arg(a):
    a = re.sub(r'\s+\(.*\)\s*$', '', str(a))        # drop "(art layer only, ...)" style notes
    return repo_path(a) if ('/' in a and not a.startswith('-')) else a


def _q(s):
    import shlex
    return shlex.quote(str(s))


def _script_for_job(script, job):
    """Worker builders that take job ids on the command line."""
    s = repo_path(script)
    base = os.path.basename(s)
    d = os.path.dirname(s)
    if '/n7-d/' in s:
        return f'python {d}/jobs.py {job}'
    if '/n7-B/' in s:
        short = job.split('/')[-1]
        for c in sorted(glob.glob(os.path.join(WORKERS, 'n7-B', 'c_*.py'))):
            if short in open(c).read() or job in open(c).read():
                return f'(cd {d} && python {os.path.basename(c)})'
        return f'(cd {d} && python finish.py {job})'
    if base == 'kit.py' and '/n7-c/' in s:                 # kit.py is the N7-C library; jobs_n7c.py is the entry point
        return f'python {d}/jobs_n7c.py {job}'
    if base in ('small.py', 'hang.py', 'fix_marks.py', 'flatbuild.py'):
        return f'python {s} {job}'
    return ''


def regen_game(jp):
    d = jload(jp); t = d.get('tool') or {}
    if not isinstance(t, dict) or 'game_derivative' not in str(t.get('script', '')):
        return ''
    p = t.get('params', {}); src = (d.get('source') or {}).get('path', '')
    cmd = [f'python {REL}tools/game_derivative.py', _q(repo_path(src)), f'--kind {p.get("kind", d.get("kind", "face"))}',
           f'--out {_q(rel(os.path.dirname(jp)))}', f'--name {d.get("name", os.path.splitext(os.path.basename(jp))[0])}']
    if p.get('sizes'): cmd.append('--sizes ' + ','.join(map(str, p['sizes'])))
    if p.get('webp_quality'): cmd.append(f'--quality {p["webp_quality"]}')
    if p.get('key'): cmd.append(f'--key {p["key"]}')
    if 'alpha_floor' in p: cmd.append(f'--alpha-floor {p["alpha_floor"]}')
    if p.get('premultiply') is False: cmd.append('--no-premultiply')
    if d.get('status') in ('practice', 'ready'): cmd.append(f'--status {d["status"]}')
    if d.get('title'): cmd.append(f'--title {_q(d["title"])}')
    return ' '.join(cmd)


def regen(jp, job=''):
    """Exact repo command that rebuilds the texture described by JSON `jp`, from its own tool field."""
    d = jload(jp)
    if not d:
        return ''
    if isinstance(d.get('regenerate'), str) and d['regenerate'].strip():
        return repo_path(d['regenerate'].replace(REPO + '/', ''))
    g = regen_game(jp)
    if g:
        return g
    if isinstance(d.get('script'), str) and job:          # a worker script that records itself (e.g. review-soft/fix_marks.py)
        c = _script_for_job(d['script'], job)
        if c:
            return c
    note = str(d.get('art_note', ''))
    m = re.search(r'Reproducible:\s*(tools/\S+\.py\s+[^"]+?)\s*$', note)
    if m:
        return 'python ' + ' '.join(clean_arg(x) for x in m.group(1).split())
    t = d.get('tool')
    sib = jload(os.path.join(os.path.dirname(jp), 'flat.json')).get('tool') if not isinstance(t, dict) or 'run' not in t else None
    for tool in (t, sib):
        if isinstance(tool, dict) and tool.get('run'):
            run = re.sub(r'\[job[^\]]*\].*$', job, tool['run']).strip()
            return repo_path(run.replace('python ', 'python ', 1))
    if isinstance(t, dict) and t.get('script'):
        sc = t['script']
        if job:
            c = _script_for_job(sc, job)
            if c and 'flat_to_texture' not in sc:
                return c
        if t.get('argv'):
            return f'python {repo_path(sc)} ' + ' '.join(_q(clean_arg(a)) for a in t['argv'])
        c = _script_for_job(sc, job) if job else ''
        return c or f'python {repo_path(sc)}'
    if isinstance(t, str) and t:
        sc = re.split(r'[\s,(]', t.strip())[0]
        if sc.endswith('.py'):
            c = _script_for_job(sc, job) if job else ''
            if c:
                return c
            if 'lettering.py' in sc and d.get('spec'):
                return f'python {REL}tools/lettering.py build {_q(repo_path(d["spec"]))} --out {_q(rel(os.path.dirname(jp)))}'
            return f'python {repo_path(sc)}'
    sc = d.get('script')
    if isinstance(sc, str) and sc.endswith('.py'):
        return _script_for_job(sc, job) or f'python {repo_path(sc)}'
    return ''


def runtime_holds(fd, j):
    """RUNTIME_HOLD plus any `runtime: hold` recorded in a face folder JSON."""
    h = dict(RUNTIME_HOLD.get(j, {}))
    for jp in glob.glob(os.path.join(fd, '*.json')):
        d = jload(jp)
        if str(d.get('runtime', '')).startswith('hold'):
            png = os.path.splitext(os.path.basename(jp))[0] + '.png'
            h.setdefault(png, 'hold (' + str(d.get('runtime_note', '') or 'see json')[:120] + ')')
    return h


def fits_rows():
    """One row per fit product and version under derivatives/flats/fits/<product>/ (v1) and <product>/v2."""
    out = []
    for pd in sorted(glob.glob(os.path.join(DER, 'flats/fits/*/'))):
        prod = os.path.basename(os.path.dirname(pd))
        for ver, vd in (('v1', pd), ('v2', os.path.join(pd, 'v2'))):
            fj = os.path.join(vd, 'fit.json')
            if not os.path.exists(fj):
                continue
            f = jload(fj)
            sub = [p for p in glob.glob(os.path.join(vd, '**/*'), recursive=True) if ver == 'v2' or '/v2/' not in p]
            atl = sorted(p for p in sub if re.search(r'atlas\.png$', p))
            ren = [p for p in sub if '/renders/' in p and p.endswith(('.png', '.jpg'))]
            cmds = [f'{os.path.relpath(p, vd)}: ' + regen(p[:-4] + '.json') for p in atl if regen(p[:-4] + '.json')]
            out.append({'product': prod, 'version': ver, 'fit_json': rel(fj), 'fit_md': rel(os.path.join(vd, 'fit.md')) if os.path.exists(os.path.join(vd, 'fit.md')) else '',
                        'pass': f.get('pass', ''), 'decision': str(f.get('decision', ''))[:160], 'package': str(f.get('package', ''))[:120],
                        'atlases': [rel(p) for p in atl], 'renders': len(ren), 'regenerate': [c for c in cmds if c],
                        'superseded': ver == 'v1' and os.path.exists(os.path.join(pd, 'v2/fit.json'))})
    return out


def source_manifest(rows_q, tasks, masters_root):
    """One row per master: path, commit, sha256, the jobs that use it and every derivative folder built from it."""
    MCOMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
    recorded = defaultdict(set)     # master path -> {(commit, sha)}
    for jp in glob.glob(os.path.join(DER, '**/*.json'), recursive=True):
        d = jload(jp)
        if not d:
            continue
        m = d.get('master')
        if isinstance(m, dict) and m.get('path'):
            recorded[m['path']].add((m.get('commit') or '', m.get('sha256') or ''))
        elif isinstance(m, str) and m.endswith(('.png', '.jpg', '.webp')):
            recorded[m].add((d.get('master_commit') or '', d.get('master_sha256') or ''))
    by = {}
    for t in tasks:
        for m in t.get('masters') or []:
            p = m.get('image')
            if p:
                by.setdefault(p, {'jobs': set()})['jobs'].add(t['id'])
    for p in recorded:
        by.setdefault(p, {'jobs': set()})
    out = []
    for p, v in sorted(by.items()):
        recs = {r for r in recorded.get(p, set()) if r[1]}
        commits = sorted({c for c, _ in recs if c}) or []
        shas = sorted({canonical(p, s) for _, s in recs})
        sha_m, check = '', ''
        for root in (REPO, masters_root):  # the repository copy is canonical (decision 6)
            f = os.path.join(root, p)
            if os.path.exists(f):
                sha_m = sha(f); check = 'hashed'
                break
        if shas and sha_m:
            check = 'matches' if sha_m in shas else 'DIFFERS from recorded'
            if check == 'matches' and any(canonical(p, s) != s for _, s in recs):
                check = 'matches JPEGmini canonical (JPEGMINI-MAP; the recorded commit holds the pre-conversion bytes)'
        elif shas:
            check = 'recorded only'
        jobs = sorted(v['jobs'])
        dirs = []
        for j in jobs:
            jd = j.replace('/', '__')
            for sub in ('faces', 'game/faces', 'flats/jobs', 'flats/n7', 'flats/hang'):
                if os.path.isdir(os.path.join(DER, sub, jd)):
                    dirs.append(rel(os.path.join(DER, sub, jd)))
        for x in FITS:
            if any(x['product'] in j for j in jobs):
                dirs.append(rel(os.path.dirname(os.path.join(REPO, x['fit_json']))))
        branch, commit, csrc = 'codex/vendor-production', ' '.join(commits), 'recorded'
        if not commits:
            if _git('cat-file', '-e', f'{MCOMMIT}:{p}').returncode == 0:
                commit, csrc = MCOMMIT, 'queue (codex/vendor-production @ 3fc7db0)'
            else:
                # a master added after the 3fc7db0 queue snapshot: cite the commit that first added it
                first = _git('log', '--diff-filter=A', '--format=%H', 'HEAD', '--', p).stdout.split()
                branch = 'main'
                commit, csrc = (first[-1], 'first added at ' + first[-1][:8]) if first else ('', 'not in history')
        out.append({'master': p, 'branch': branch, 'commit': commit,
                    'commit_source': csrc,
                    'sha256': ' '.join(shas) or sha_m, 'sha256_check': check or 'not found',
                    'jobs': ' '.join(jobs), 'derivatives': ' '.join(dict.fromkeys(dirs))})
    with open(os.path.join(DER, 'SOURCE-MANIFEST.tsv'), 'w', newline='') as f:
        w = csv.DictWriter(f, list(out[0].keys()), delimiter='\t', lineterminator='\n'); w.writeheader(); w.writerows(out)
    return out


def provenance_totals():
    try:
        r = subprocess.run(['python3', os.path.join(VP, 'tools/check_provenance.py')], capture_output=True, text=True, timeout=900)
        return (r.stdout.strip().splitlines() or [''])[-1], r.returncode
    except Exception as e:
        return f'not run ({e})', 1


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

    review = {}
    for rp in sorted(glob.glob(os.path.join(DER, 'review/*/review.tsv'))):
        for r in read_tsv(rp):
            if r.get('job_id'):
                review[r['job_id']] = (r.get('grade', ''), r.get('fix', ''), rel(rp))
    global FITS, HANGST
    FITS = fits_rows()
    HANGST = {r['job_id']: r for r in read_tsv(os.path.join(DER, 'flats/hang/_status.tsv'))} if os.path.exists(os.path.join(DER, 'flats/hang/_status.tsv')) else {}
    rows, decisions = [], defaultdict(list)
    for t in tasks:
        j = t['id']; jd = j.replace('/', '__')
        fd = os.path.join(DER, 'faces', jd); gd = os.path.join(DER, 'game/faces', jd); ld = os.path.join(DER, 'flats/jobs', jd)
        flat_kind = 'jobs' if os.path.exists(os.path.join(ld, 'flat.svg')) else ''
        for kind in ('n7', 'hang'):
            alt = os.path.join(DER, 'flats', kind, jd)
            if not flat_kind and os.path.exists(os.path.join(alt, 'flat.svg')):
                ld, flat_kind = alt, kind
        m = (t.get('masters') or [{}])[0]; mpath = m.get('image', '')
        msha = ''
        fj = os.path.join(fd, 'face.json')
        if os.path.exists(fj):
            try:
                msha = json.load(open(fj)).get('master_sha256', '') or ''
            except Exception:
                pass
        if msha and mpath:
            msha = canonical(mpath, msha)
        if not msha and mpath:
            for root in (REPO, a.masters_root):  # the repository copy is canonical (decision 6)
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
        if t.get('owner') == 'N7' and not faces:
            skip.append('N7: no face extracted yet')
        text = '\n'.join(fnotes.get(j, [])) + '\n' + notes_md
        if ASTRA_DESIGNS.search(t.get('title', '') + ' ' + j) or re.search(r'Astra-processed', text):
            skip.append('Astra-processed design')
        if status == 'skipped':
            skip.append('face skipped')
        if fl.get('status', '').startswith('skip') and not flat_kind:
            skip.append(fl['status'] + (f' ({s0.get("package_format")})' if s0.get('package_format') else ''))
        elif s0 and not fl and s0.get('package_format') in ('sign', 'poster', 'loose', 'display'):
            skip.append(f'not boxed ({s0["package_format"]})')
        if status == 'none':
            skip.append('no face extracted')
        ptype = os.path.join(fd, 'type.svg') if os.path.exists(os.path.join(fd, 'type.svg')) else letter.get(j, '')
        holds = runtime_holds(fd, j)
        msmall = os.path.join(fd, 'mark-small.png')
        hang_status = HANGST.get(j, {})
        if flat_kind == 'hang' and hang_status:
            flags.append(f'hang:{hang_status.get("carrier", "")} {hang_status.get("carrier_mm", "")}'.strip())
        regen_cmds = []
        for wp in sorted(glob.glob(os.path.join(gd, '*.json'))):
            c = regen(wp, j)
            if c: regen_cmds.append(f'{os.path.basename(wp)[:-5]}.webp: {c}')
        if flat_kind:
            aj = os.path.join(ld, 'atlas.json')
            c = ''
            if flat_kind == 'n7' and not jload(aj).get('regenerate'):   # N7 builders rebuild flat.svg and atlas.png together
                c = regen(os.path.join(ld, 'flat.json'), j)
                c = c if c and 'flat_to_texture' not in c else ''
            c = c or (regen(aj, j) if os.path.exists(aj) else '')
            if c: regen_cmds.append(f'{flat_kind} atlas.png: {c}')
        if os.path.exists(msmall):
            c = regen(msmall[:-4] + '.json', j)
            if c: regen_cmds.append(f'mark-small.png: {c}')
        fits_for = [r['fit_json'] for r in FITS if r['product'] in j or (r['product'] == 'split-grins' and 'split-grins' in j)]
        rv = review.get(j, ('', '', ''))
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
            'runtime': '; '.join(f'{os.path.basename(p)}:{holds.get(os.path.basename(p), "ok")}'
                                 for p in faces + [os.path.join(fd, 'mark.png')] if os.path.exists(p)) or 'n/a',
            'flat_kind': flat_kind,
            'mark_small': rel(msmall) if os.path.exists(msmall) else '',
            'review_grade': (rv[0] + (f' (fix: {rv[1]})' if rv[1] else '')) if rv[0] else '',
            'fits': ' '.join(fits_for),
            'regenerate': ' || '.join(regen_cmds),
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
    for fr in FITS:
        r = {k: '' for k in rows[0]}
        r.update({'job_id': f'fit/{fr["product"]}/{fr["version"]}', 'title': f'{fr["product"]} product fit {fr["version"]}', 'board': 'fit', 'owner': 'F1',
                  'queue_stage': 'fit', 'face_status': 'n/a', 'atlas_png': ' '.join(fr['atlases']), 'flat_kind': 'fits',
                  'proof': fr['fit_md'], 'flags': ('superseded by v2' if fr['superseded'] else '') , 'regenerate': ' || '.join(fr['regenerate']),
                  'notes': f'pass={fr["pass"]}; renders={fr["renders"]}; {fr["decision"]}'.strip('; ')})
        rows.append(r)
    extras = [r for r in rows if r['queue_stage'] == 'extra']
    rows_q = [r for r in rows if r['queue_stage'] not in ('extra', 'fit')]
    manifest = source_manifest(rows_q, tasks, a.masters_root)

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
         f'| Jobs with a file held out of runtime | {held} | ' + '; '.join(f'`{r["job_id"]}` ({", ".join(x.split(":")[0] for x in r["runtime"].split("; ") if ":hold" in x)})' for r in rows if 'hold' in r['runtime']) + ' |',
         f'| mark-small.png files | {sum(1 for r in rows_q if r["mark_small"])} | Simplified high-contrast lockups for marks shown under about 120 px. |',
         f'| Product fits | {len(FITS)} | {", ".join(f"{x['product']} {x['version']}" for x in FITS)} |',
         f'| Masters in the source manifest | {len(manifest)} | One row per master file, in `derivatives/SOURCE-MANIFEST.tsv`. |', '',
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
    # new sections: carriers, fits, reviews, holds, regenerate, source manifest, provenance
    n7 = [r for r in rows_q if r['owner'] == 'N7']
    L += ['## N7 jobs', '', f'{len(n7)} N7 jobs. {sum(1 for r in n7 if r["faces"])} have faces and {sum(1 for r in n7 if r["flat_kind"] == "n7")} have a flat in `derivatives/flats/n7/`.', '',
          '| Job | Face | Flat | Mark-small | Skip |', '|---|---|---|---|---|']
    L += [f'| `{r["job_id"]}` | {r["face_status"]} | {"yes" if r["flat_kind"] else ""} | {"yes" if r["mark_small"] else ""} | {r["skip_reasons"]} |' for r in n7]
    hang = [r for r in rows_q if r['flat_kind'] == 'hang']
    L += ['', f'## Hang carriers ({len(hang)})', '', 'Tags, header cards, swing tags, base labels and wrap bands built in `derivatives/flats/hang/<job>/`. Sizes are provisional.', '']
    L += [f'- `{r["job_id"]}`: ' + next((f for f in r['flags'].split('; ') if f.startswith('hang:')), '').replace('hang:', '') + f', `{r["atlas_png"]}`' for r in hang]
    L += ['', f'## Product fits ({len(FITS)})', '', '| Fit | Pass | Atlases | Renders | Record | Note |', '|---|---|---|---|---|---|']
    L += [f'| {x["product"]} {x["version"]}{" (superseded)" if x["superseded"] else ""} | {x["pass"]} | {len(x["atlases"])} | {x["renders"]} | [{os.path.basename(x["fit_json"])}]({x["fit_json"][len(REL):]}) | {x["decision"][:100]} |' for x in FITS]
    rv = [r for r in rows_q if r['review_grade']]
    L += ['', f'## Review grades ({len(rv)})', '', 'From `derivatives/review/*/review.tsv`.', '',
          '| Job | Grade | mark-small |', '|---|---|---|']
    L += [f'| `{r["job_id"]}` | {r["review_grade"]} | {"yes" if r["mark_small"] else ""} |' for r in rv if not r['review_grade'].startswith('ok')]
    L += [f'', f'{sum(1 for r in rv if r["review_grade"].startswith("ok"))} more are graded ok.', '',
          '## Runtime holds', '']
    L += [f'- `{r["job_id"]}`: ' + '; '.join(x for x in r['runtime'].split('; ') if ':hold' in x) for r in rows if 'hold' in r['runtime']] or ['- none']
    nreg = sum(1 for r in rows if r['regenerate'])
    L += ['', '## Regenerating textures', '',
          f'The `regenerate` column holds {nreg} rows of commands, one per texture (game WebP, flat or hang atlas, fit atlas, mark-small). Each is labelled `file: command`, separated by ` || `, and taken from the JSON `tool` (or `regenerate` / `art_note`) beside the texture. '
          'Run them from the repo root of the current checkout (LFS pulled), with no `VP_MASTERS` or `VP_QUEUE`: the defaults are this checkout and its `coordination/vendor/queue/queue.json`, and its JPEGmini bytes are canonical (decision 6). Builders whose own JSON names only a script are given as `python <script> <job>`, which is how the worker scripts select jobs. Faces themselves are worker extractions; their method is recorded in each face JSON.', '',
          '## Source manifest', '',
          f'`derivatives/SOURCE-MANIFEST.tsv` lists {len(manifest)} masters, one row per master file. Each row gives the path, the commit (recorded by a face, flat or game JSON; else `codex/vendor-production` `3fc7db0` when the master is there, or the commit that first added it), the canonical sha256 (a recorded hash followed through `art-source/JPEGMINI-MAP.tsv`, or hashed from the checkout), whether that hash was checked, and the jobs and derivative folders that use it.', '',
          '| Master | Commit | sha256 | Jobs | Derivative folders |', '|---|---|---|---|---|']
    L += [f'| `{m["master"].split("display-lab/studies/")[-1]}` | `{m["commit"][:7]}` | `{m["sha256"][:12]}` | {len(m["jobs"].split())} | {len(m["derivatives"].split())} |' for m in manifest[:400]]
    pt, rc = provenance_totals()
    L += ['', '## Provenance check', '', f'`tools/check_provenance.py` (full report in [PROVENANCE-CHECK.md](derivatives/PROVENANCE-CHECK.md)): {pt}', '']
    open(os.path.join(VP, 'DELIVERABLES.md'), 'w').write('\n'.join(L) + '\n')
    print(f'{n} jobs · ready to fit {len(ready)} · ' + ' · '.join(f'{k} {stage[k]}' for k in order))


if __name__ == '__main__':
    main()
