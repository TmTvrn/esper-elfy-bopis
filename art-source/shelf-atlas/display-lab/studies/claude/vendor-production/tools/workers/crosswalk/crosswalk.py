#!/usr/bin/env python3
"""Crosswalk Astra's parked studio briefs (studio/pending.tsv) to existing art (GitHub issue #18). Read-only on all sources.

usage: python tools/workers/crosswalk/crosswalk.py [--first-five] [--all]      (default: both)
       env VP_MASTERS=<checkout holding LFS masters>  optional; Git LFS pointers are otherwise smudged on the fly

Inputs (never written): studies/astra/studio/{pending.tsv, pending/**.txt, inventory.tsv},
coordination/vendor/queue/{progress.tsv, queue.json}, vendor-production catalog/{catalog,brands}.tsv,
DELIVERABLES.tsv, derivatives/faces/<job>/, the masters under studies/astra/production/series/ and studies/neon/vendor-art/.

Outputs: derivatives/crosswalk/first-five/<slug>.jpg (brief | existing master | our face),
         derivatives/crosswalk/studio-pending-crosswalk.tsv and crosswalk.md.

Matching, strongest first:
  1. the brief's own design source: "packaging/prompts/<job>.txt" names a queue job id directly;
  2. its reference folders "packaging/references/<brand>/" against each job's queue inputs;
  3. brand and title words (brief title, quoted product names) against queue titles and ids, brands.tsv proposed brands
     and source labels, and the studio inventory titles.
Class, per matched job and studio master:
  exact      the job (or a studio master) has art of the same product: brief and master prompt share the product
             (content-word overlap >= EXACT and the brief's quoted name appears in the master prompt or job title)
  alternate  same brand or product, different treatment (a matched job with art, but a different format or
             composition: lower overlap, or the brief asks for a different deliverable such as print vs package)
  missing    no queue job, studio master or face for the product or its brand
  uncertain  several candidates, or a match with no art yet
"""
import argparse, csv, io, json, os, re, subprocess, sys, textwrap
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = Path(subprocess.run(['git', '-C', str(HERE), 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip())
VP = HERE.parents[2]
VPR = str(VP.relative_to(REPO))
STUDIES = REPO / 'art-source/shelf-atlas/display-lab/studies'
STUDIO = STUDIES / 'astra/studio'
QUEUE = REPO / 'coordination/vendor/queue'
OUT = VP / 'derivatives/crosswalk'
MASTERS = os.environ.get('VP_MASTERS')
EXACT = 0.22

STOP = set('''a an the and or of to in on at by for with from into onto over under as is are be it its this that these those one two three
four five six seven eight nine ten no not only each every all any very just like than then more most other same single small large big
little tiny huge broad thin thick long short left right top bottom front back side upper lower middle center centre full whole real clear
make show keep give place set use let put photograph product toy toys image art artwork print photo studio packaging package carton box
front-facing straight seen view shot edge edges background white black colour color colors colours light dark deep warm cool soft bright
pale rich vivid crisp sharp genuine plausible precise highlights material materials changes everything supporting surface cast shadow
outside silhouette printed checker pattern additional copy graphic overlays text lettering letters word words type one-line line lines
frame margin margins catalog transparent opaque alpha legible readable visible exactly about around behind below above beside between
through across along within inside without people person human humans animal animals earth hands hand figure figures logo logos mockup
mock-up barcode captions caption gutter page bopis pending nano banana google ai gemini-nano-banana-3 images search off references
reference local design consulted text-only input prompt study source note retail toy-store store shelf aisle department'''.split())


def read(p):
    try:
        return Path(p).read_text(errors='replace')
    except Exception:
        return ''


def tsv(p):
    return list(csv.DictReader(open(p, newline=''), delimiter='\t'))


def words(s):
    return [w for w in re.findall(r"[a-z][a-z0-9'-]+", s.lower()) if w not in STOP and len(w) > 2]


def norm(s):
    return re.sub(r'[^a-z0-9]+', ' ', s.lower()).strip()


def body(text):
    """The brief or master prompt itself, without headers and reference lists."""
    m = re.search(r'Verbatim Prompt:\s*(.*)', text, re.S)
    t = m.group(1) if m else text
    t = re.split(r'\n(?:Text-only input|Local design|Intended settings|Design source|Resolved Reference|Source note)', t)[0]
    t = re.sub(r'^(BOPIS .*|Pending image.*|Google AI Studio.*|\d+K .*|Prompt|––––)$', '', t, flags=re.M)
    return t


def brief_path(b):
    """A brief path as written in pending.tsv (relative to studio/) or in the crosswalk TSV (repo path)."""
    p = Path(b)
    if p.is_absolute():
        return p
    if (REPO / p).exists() or str(p).startswith(str(STUDIO.relative_to(REPO)) + '/'):
        return REPO / p
    return STUDIO / p


def quoted(text):
    return [q.strip() for q in re.findall(r'[“"]([^”"]{2,40})[”"]', text)]


def blob(path):
    """Image bytes for a repo path: the working tree, $VP_MASTERS, or a smudged Git LFS pointer."""
    p = REPO / path
    raw = p.read_bytes() if p.exists() else b''
    if raw.startswith(b'version https://git-lfs') or not raw:
        if MASTERS and (Path(MASTERS) / path).exists():
            alt = (Path(MASTERS) / path).read_bytes()
            if not alt.startswith(b'version https://git-lfs'):
                return alt
        if raw:
            r = subprocess.run(['git', '-C', str(REPO), 'lfs', 'smudge', path], input=raw, capture_output=True)
            if r.returncode == 0 and r.stdout and not r.stdout.startswith(b'version https://git-lfs'):
                return r.stdout
        return b''
    return raw


def load_sources():
    Q = {t['id']: t for t in json.load(open(QUEUE / 'queue.json'))['tasks']}
    prog = {r['job']: r for r in tsv(QUEUE / 'progress.tsv')}
    inv = tsv(STUDIO / 'inventory.tsv')
    brands = tsv(VP / 'catalog/brands.tsv') if (VP / 'catalog/brands.tsv').exists() else []
    deliv = {r['job_id']: r for r in tsv(VP / 'DELIVERABLES.tsv')} if (VP / 'DELIVERABLES.tsv').exists() else {}
    by_prompt = {}
    for j, t in Q.items():
        if t.get('prompt'):
            by_prompt[t['prompt'].split('packaging/prompts/')[-1][:-4]] = j
    ref_jobs = defaultdict(set)
    for j, t in Q.items():
        for i in t.get('inputs', []) or []:
            m = re.search(r'packaging/references/([^/]+)/', i)
            if m:
                ref_jobs[m.group(1)].add(j)
    labels = defaultdict(set)    # job -> brand names (proposed brand and source label)
    for b in brands:
        pp = (b.get('prompt_path') or '').split('packaging/prompts/')[-1][:-4]
        j = by_prompt.get(pp)
        if j:
            for k in ('proposed_brand', 'source_labels'):
                if b.get(k):
                    labels[j].add(b[k])
                    KIND[(j, b[k])] = 'reference brand' if k == 'source_labels' else 'catalog name'
    # every other prompt or record that names a product: neon studies (all rounds, surfaces) and astra production
    extra = []
    for root in (STUDIES / 'neon', STUDIES / 'astra/production'):
        for f in root.rglob('*'):
            if f.suffix in ('.txt', '.md') and f.is_file() and f.stat().st_size < 200000:
                extra.append((str(f.relative_to(REPO)), norm(str(f.relative_to(root)))))
    return Q, prog, inv, labels, deliv, by_prompt, ref_jobs, extra


def master_info(j, Q):
    t = Q.get(j, {})
    ms = t.get('masters') or []
    if not ms:
        return '', ''
    m = ms[0]
    txt = m.get('prompt') or ''
    return m.get('image', ''), read(REPO / txt) or (read(Path(MASTERS) / txt) if MASTERS and txt else '')


def our_face(j):
    d = VP / 'derivatives/faces' / j.replace('/', '__')
    for n in ('face.png', 'mark.png'):
        if (d / n).exists():
            return str((d / n).relative_to(REPO))
    return ''


def overlap(a, b):
    A, B = set(words(a)), set(words(b))
    return len(A & B) / max(1, min(len(A), len(B))) if A and B else 0.0


def classify(row, S):
    Q, prog, inv, labels, deliv, by_prompt, ref_jobs, extra = S
    text = read(brief_path(row['brief']))
    b = body(text)
    title = row['title']
    names = quoted(b)
    ev, cands = [], Counter()
    for m in re.findall(r'packaging/prompts/(\S+?)\.txt', text):
        if m in by_prompt:
            cands[by_prompt[m]] += 3; ev.append(f'design source prompts/{m}.txt -> job {by_prompt[m]}')
    for m in set(re.findall(r'packaging/references/([^/\s]+)/', text)):
        for j in ref_jobs.get(m, ()):
            cands[j] += 1
        if ref_jobs.get(m):
            ev.append(f'reference {m}/ used by ' + ', '.join(sorted(ref_jobs[m])[:4]))
    tw = set(norm(title).split()) - STOP
    for j, t in Q.items():
        hay = norm(j + ' ' + t.get('title', '') + ' ' + ' '.join(labels.get(j, ())))
        hit = [w for w in tw if len(w) > 3 and re.search(rf'\b{re.escape(w)}\b', hay)]
        if hit and len(hit) >= max(1, len(tw) // 2):
            cands[j] += 1 + len(hit) / max(1, len(tw)); ev.append(f'title words {hit} in {j}')
    invhits = []
    for r in inv:
        it = set(norm(r['title']).split()) - STOP
        if tw and (it & tw) and len(it & tw) >= max(1, min(len(tw), len(it)) // 2 + (0 if min(len(tw), len(it)) == 1 else 0)):
            invhits.append(r)
    best = cands.most_common(3)
    job = best[0][0] if best else ''
    master, mtext = master_info(job, Q) if job else ('', '')
    face = our_face(job) if job else ''
    inv_best = None; inv_ov = 0.0
    for r in invhits:
        o = overlap(b, body(read(STUDIO / r['prompt'])))
        if o > inv_ov:
            inv_best, inv_ov = r, o
    ov = overlap(b, body(mtext)) if mtext else 0.0
    named = [n for n in names if n and norm(n) and (norm(n) in norm(mtext) or norm(n) in norm(Q.get(job, {}).get('title', '')))]
    has_art = bool(master or face)
    if inv_best and inv_ov >= max(ov, EXACT):
        cls = 'exact' if inv_ov >= 0.30 else 'alternate'
        conf = min(0.95, 0.5 + inv_ov)
        ev.append(f'studio master "{inv_best["title"]}" overlap {inv_ov:.2f}')
    elif job and has_art:
        if ov >= EXACT and (named or ov >= 0.32):
            cls, conf = 'exact', min(0.95, 0.55 + ov)
        else:
            cls, conf = 'alternate', min(0.9, 0.45 + ov + (0.1 if best[0][1] >= 3 else 0))
        ev.append(f'brief/master prompt overlap {ov:.2f}' + (f'; shared names {named}' if named else ''))
        if len(best) > 1 and best[1][1] >= best[0][1] and best[1][0] != job:
            cls, conf = 'uncertain', 0.4
            ev.append(f'tie with {best[1][0]}')
    elif job:
        cls, conf = 'uncertain', 0.35
        ev.append(f'matched job {job} has no master or face yet (stage {Q[job].get("stage")})')
    else:
        cls, conf = 'missing', 0.8 if not invhits else 0.5
        ev.append('no queue job, studio master or face for the product or brand')
        rel = sorted({p for p, n in extra if tw and all(re.search(rf'\b{re.escape(w)}\b', n) for w in tw if len(w) > 3)})
        if rel:
            conf = 0.7
            ev.append('name also appears in ' + ', '.join(rel[:4]))
    # naming conflicts: brief title vs queue title / job id / reference brand
    conflict = []
    if job:
        jt = Q[job].get('title', '')
        ids = set(norm(job.split('/')[-1]).split())
        if not (tw & (set(norm(jt).split()) | ids | set(' '.join(norm(x) for x in labels.get(job, ())).split()))):
            conflict.append(f'brief "{title}" vs queue "{jt}" ({job})')
        first = norm(job.split('/')[-1]).split()[0]
        if first not in STOP and len(first) > 3 and first not in tw and not re.search(rf'\b{first}\b', norm(b)):
            refname = next((r for r in re.findall(r'packaging/references/([^/\s]+)/', text) if r.startswith(first)), '')
            conflict.append(f'job id "{job}"' + (f' and reference "{refname}"' if refname else '') + f' vs brief "{title}"')
        for lab in labels.get(job, ()):
            ln = set(norm(lab).split()) - STOP
            if ln and not (ln & tw) and not (ln & set(norm(b).split())):
                conflict.append(f'{KIND.get((job, lab), "reference brand")} "{lab}" vs brief "{title}"')
        for n in names:
            if norm(n) and len(norm(n)) > 2 and norm(n) not in norm(mtext + ' ' + jt) and norm(n) not in norm(title):
                conflict.append(f'brief name "{n}" not in the existing master')
    if cls == 'missing' and 'name also appears in' in ' '.join(ev):
        conflict.append(f'"{title}" is already used by other art (see evidence); check the product is distinct')
    return {'collection': row['collection'], 'number': row['number'], 'title': title, 'brief': f'{STUDIO.relative_to(REPO)}/{row["brief"]}',
            'class': cls, 'matched_job': job, 'matched_master': (f'{STUDIO.relative_to(REPO)}/{inv_best["master"]}' if inv_best and cls != 'missing' and inv_ov >= max(ov, EXACT) else master),
            'our_face': face, 'confidence': round(conf, 2), 'evidence': '; '.join(dict.fromkeys(ev))[:900],
            'naming_conflict': '; '.join(dict.fromkeys(conflict))[:400], 'stage': prog.get(job, {}).get('stage', Q.get(job, {}).get('stage', '')) if job else ''}


# ------------------------------------------------------------------ first five
FIRST = [('Moon Garden', '23', None), ('After Dark', '14', 'split-grins/03-mab-lumina-orbit'),
         ('Action Lab', '02', 'gear/break-form-block-wall'), ('Expedition', '11', 'toys/kiln-and-line-light-tiles'),
         ('Action Lab', '07', 'gear/ponderosa-trail-ride')]


def sheet(row, job, extra_imgs, out):
    from PIL import Image, ImageDraw, ImageFont
    F = '/usr/share/fonts/opentype/inter/Inter-Medium.otf'
    font = lambda s: ImageFont.truetype(F, s) if os.path.exists(F) else ImageFont.load_default()
    H, PW = 620, 560
    text = body(read(brief_path(row['brief']))).strip()
    panels = []
    tp = Image.new('RGB', (PW, H), (250, 248, 242)); d = ImageDraw.Draw(tp)
    d.text((14, 12), f'{row["collection"]} {row["number"]} · {row["title"]}', fill=(20, 20, 20), font=font(20))
    d.text((14, 40), str(brief_path(row['brief']).relative_to(STUDIO)), fill=(110, 110, 110), font=font(11))
    y = 62
    for line in textwrap.wrap(text, 78)[:34]:
        d.text((14, y), line, fill=(40, 40, 40), font=font(13)); y += 16
    panels.append(tp)
    for label, path in extra_imgs:
        cell = Image.new('RGB', (PW, H), (128, 128, 128)); dd = ImageDraw.Draw(cell)
        data = blob(path) if path else b''
        if data:
            im = Image.open(io.BytesIO(data)).convert('RGBA'); w0, h0 = im.size; im.thumbnail((PW - 20, H - 70))
            bg = Image.new('RGBA', im.size, (200, 200, 200, 255)); bg.alpha_composite(im); cell.paste(bg.convert('RGB'), ((PW - im.width) // 2, 48))
            dd.text((10, H - 18), f'{path.split("/")[-1]}  {w0}x{h0}', fill=(255, 255, 255), font=font(11))
        else:
            dd.text((20, H // 2), 'none: no existing art' if not path else 'not available locally', fill=(255, 255, 255), font=font(22))
        dd.text((10, 10), label, fill=(255, 255, 0), font=font(18))
        panels.append(cell)
    W = sum(p.width for p in panels) + 10 * (len(panels) + 1)
    S = Image.new('RGB', (W, H + 20), (230, 228, 222)); x = 10
    for p in panels:
        S.paste(p, (x, 10)); x += p.width + 10
    out.parent.mkdir(parents=True, exist_ok=True); S.save(out, quality=88)
    return out


def first_five(S, pend):
    Q = S[0]
    res = []
    for col, num, job in FIRST:
        row = next(r for r in pend if r['collection'] == col and r['number'] == num)
        slug = f'{norm(col).replace(" ", "-")}-{num}-{norm(row["title"]).replace(" ", "-")}'
        imgs = []
        if job:
            m, _ = master_info(job, Q)
            imgs.append((f'existing master · {job}', m))
            imgs.append((f'our face · {job}', our_face(job)))
            if job.startswith('split-grins'):
                imgs.append(('Split Grins Theatre (studio toy print)', f'{STUDIO.relative_to(REPO)}/nb3/toy-print/24-split-grins-theatre.jpg'))
        else:
            imgs.append(('existing master', ''))
            imgs.append(('casting ref (not a product): prism_heddle', 'art-source/shelf-atlas/display-lab/casting/refs/prism_heddle.jpg'))
        out = sheet(row, job, imgs, OUT / 'first-five' / f'{slug}.jpg')
        res.append((row, job, out))
        print(out.relative_to(REPO))
    return res


def full(S, pend):
    rows = [classify(r, S) for r in pend]
    for r in rows:   # verdicts reviewed by eye for the first five (contact sheets in first-five/)
        k = (r['collection'], r['number'])
        if k in VERDICTS:
            r['class'], r['confidence'], note = VERDICTS[k]
            r['evidence'] = f'REVIEWED: {note} | ' + r['evidence']
    OUT.mkdir(parents=True, exist_ok=True)
    cols = ['collection', 'number', 'title', 'brief', 'class', 'matched_job', 'matched_master', 'our_face', 'confidence', 'stage', 'evidence', 'naming_conflict']
    with open(OUT / 'studio-pending-crosswalk.tsv', 'w', newline='') as f:
        w = csv.DictWriter(f, cols, delimiter='\t', lineterminator='\n'); w.writeheader(); w.writerows(rows)
    n = Counter(r['class'] for r in rows)
    L = ['# Studio pending briefs: crosswalk to existing art', '',
         f'GitHub issue #18. Generated by `{VPR}/tools/workers/crosswalk/crosswalk.py` from {len(rows)} parked briefs in `studies/astra/studio/pending.tsv`. Every source was only read. Full table: [studio-pending-crosswalk.tsv](studio-pending-crosswalk.tsv).', '',
         '| Class | Briefs |', '|---|---|'] + [f'| {k} | {n.get(k, 0)} |' for k in ('exact', 'alternate', 'missing', 'uncertain')]
    L += ['', '## Priority five (reviewed by eye)', '', 'Contact sheets in `first-five/` show the brief excerpt, the existing master and our face.', '']
    for (c, num), (cls, conf, note) in VERDICTS.items():
        r = next(x for x in rows if x['collection'] == c and x['number'] == num)
        L.append(f'- **{c} {num} {r["title"]}: {cls}** ({conf}). {note}')
    L += ['', '## Missing (no existing art), by collection', '']
    miss = [r for r in rows if r['class'] == 'missing']
    for c in dict.fromkeys(r['collection'] for r in rows):
        m = [r for r in miss if r['collection'] == c]
        if m:
            L.append(f'- **{c}:** ' + ', '.join(f'{r["number"]} {r["title"]}' for r in m))
    if not miss:
        L.append('- none')
    L += ['', '## Uncertain', '']
    L += [f'- {r["collection"]} {r["number"]} {r["title"]}: {r["evidence"][:200]}' for r in rows if r['class'] == 'uncertain'] or ['- none']
    L += ['', '## Naming conflicts', '']
    L += [f'- {r["collection"]} {r["number"]} {r["title"]} → `{r["matched_job"]}`: {r["naming_conflict"]}' for r in rows if r['naming_conflict']] or ['- none']
    L += ['', '## Method', '',
          '1. **Design source.** Almost every brief names its design source (`packaging/prompts/<job>.txt`), which gives the queue job id directly. Reference folders (`packaging/references/<brand>/`) are matched against each job\'s queue inputs.',
          '2. **Words.** Brief-title words are matched against queue ids and titles, and against the proposed brands and source labels in `catalog/brands.tsv`. Studio inventory titles are checked the same way.',
          f'3. **Class.** The brief body is compared with the existing master prompt by content-word overlap (stop words removed; overlap = shared ÷ smaller set). **exact** means overlap ≥ {EXACT} and the brief\'s quoted product name is in the master prompt or queue title, or overlap ≥ 0.32. **alternate** means a matched job with art but a lower overlap: same brand or product, different treatment. **uncertain** means a tie between jobs, or a matched job with no master or face yet. **missing** means nothing matched.',
          '4. **Naming conflicts.** The brief title or quoted names are not found in the queue title, job id or master prompt, or a reference brand label (`brands.tsv` source_labels) differs from the brief name.',
          '5. **Confidence** comes from the match strength and the overlap. The priority five were reviewed by eye and their verdicts override the automatic class.', '']
    (OUT / 'crosswalk.md').write_text('\n'.join(L))
    print(dict(n))
    return rows


KIND = {}
VERDICTS = {}   # filled in after the contact-sheet review: (collection, number) -> (class, confidence, note)
_vf = HERE / 'verdicts.json'
if _vf.exists():
    VERDICTS = {tuple(k.split('|')): tuple(v) for k, v in json.load(open(_vf)).items()}


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--first-five', action='store_true'); ap.add_argument('--all', action='store_true')
    a = ap.parse_args()
    S = load_sources(); pend = tsv(STUDIO / 'pending.tsv')
    if a.first_five or not a.all:
        first_five(S, pend)
    if a.all or not a.first_five:
        full(S, pend)


if __name__ == '__main__':
    main()
