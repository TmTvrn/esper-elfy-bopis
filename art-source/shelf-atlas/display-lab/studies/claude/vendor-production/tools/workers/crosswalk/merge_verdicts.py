#!/usr/bin/env python3
"""Merge the by-eye crosswalk verdicts into the table and the report (GitHub issue #18). Re-runnable.

usage: python tools/workers/crosswalk/merge_verdicts.py

Reads   derivatives/crosswalk/studio-pending-crosswalk.tsv (the automatic pass from crosswalk.py)
        tools/workers/crosswalk/verdicts.json (the first five) and verdicts-A.json .. verdicts-E.json (whatever exists),
        each {"Collection|NN": [class, confidence, note]}.
Writes  the same TSV, where a reviewed class, confidence and note override the automatic ones, plus these columns:
          reviewed_by    first-five, A .. E, or empty (automatic)
          sheet          the contact sheet under derivatives/crosswalk/ (first-five/ or sheets/)
          auto_class, auto_confidence, auto_evidence, auto_naming_conflict   the automatic values, kept so reruns
                         start from them and never merge a verdict twice
        and crosswalk.md: counts (reviewed and automatic), the missing and alternate lists, uncertain rows, naming
        conflicts, brand-rule flags on existing masters, verdict conflicts between reviewers, and the method.
Only the crosswalk outputs are written; every source stays read-only.
"""
import csv, json, re, subprocess
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = Path(subprocess.run(['git', '-C', str(HERE), 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip())
VP = HERE.parents[2]
VPR = str(VP.relative_to(REPO))
OUT = VP / 'derivatives/crosswalk'
TSV = OUT / 'studio-pending-crosswalk.tsv'
CLASSES = ('exact', 'alternate', 'missing', 'uncertain')
FLAG_RX = re.compile(r'\bEarth\b|\bhuman(?:oid)?\b|\bdoll faces?\b|\bhouseplants?\b|\bfigurine\b|\bpeople\b', re.I)   # brand rules: no humans, Earth animals or plants


def norm(s):
    return re.sub(r'[^a-z0-9]+', ' ', s.lower()).strip()


def slug(r):
    return f'{norm(r["collection"]).replace(" ", "-")}-{r["number"]}-{norm(r["title"]).replace(" ", "-")}'


def sentences(t):
    return [s.strip() for s in re.split(r'(?<=[.;])\s+(?=[A-Z(])', t) if s.strip()]


def load_verdicts():
    files = [('first-five', HERE / 'verdicts.json')] + [(c, HERE / f'verdicts-{c}.json') for c in 'ABCDE']
    got, seen, conflicts, used = {}, {}, [], []
    for who, f in files:
        if not f.exists():
            continue
        used.append(f.name)
        for k, v in json.load(open(f)).items():
            cls, conf, note = v[0].lower(), float(v[1]), v[2]
            assert cls in CLASSES, (f.name, k, cls)
            if k in got and got[k][0] != cls:
                conflicts.append(f'{k}: {seen[k]} says {got[k][0]}, {who} says {cls} (kept {cls})')
            got[k] = (cls, conf, note); seen[k] = who
    return got, seen, conflicts, used


def main():
    rows = list(csv.DictReader(open(TSV), delimiter='\t'))
    base_cols = [c for c in rows[0] if c not in ('reviewed_by', 'sheet') and not c.startswith('auto_')]
    V, who, conflicts, used = load_verdicts()
    keys = {f'{r["collection"]}|{r["number"]}' for r in rows}
    unknown = sorted(set(V) - keys)
    flags = []
    for r in rows:
        if 'auto_class' not in r or not r.get('auto_class'):   # first run: keep the automatic values
            ev = r['evidence']
            r['auto_evidence'] = ev.split(' | ', 1)[1] if ev.startswith('REVIEWED: ') and ' | ' in ev else ev
            r['auto_class'], r['auto_confidence'], r['auto_naming_conflict'] = r['class'], r['confidence'], r['naming_conflict']
        k = f'{r["collection"]}|{r["number"]}'
        s = slug(r)
        if k in V:
            cls, conf, note = V[k]
            r['class'], r['confidence'], r['reviewed_by'] = cls, f'{conf:g}', who[k]
            r['evidence'] = f'REVIEWED ({who[k]}): {note} | {r["auto_evidence"]}'
            m = re.search(r'Naming(?: conflict)?:\s*(.*?)(?:\.\s+(?=Sheet:)|\.?\s*$)', note)
            nc = m.group(1).strip() if m else ''
            r['naming_conflict'] = '' if re.fullmatch(r'(?i)(none|no conflict|n/a)\.?', nc) else nc
            m = re.search(r'Sheet:\s*(\S+?\.jpg)', note)
            r['sheet'] = m.group(1) if m else ''
            hits = [x for x in sentences(note) if FLAG_RX.search(x) and not x.startswith('Sheet:')]
            if hits:
                flags.append((r, hits))
        else:
            r['class'], r['confidence'], r['evidence'] = r['auto_class'], r['auto_confidence'], r['auto_evidence']
            r['naming_conflict'], r['reviewed_by'], r['sheet'] = r['auto_naming_conflict'], '', ''
        if not r['sheet']:
            for d in ('sheets', 'first-five'):
                if (OUT / d / f'{s}.jpg').exists():
                    r['sheet'] = f'{d}/{s}.jpg'; break
        if r['sheet'] and not (OUT / r['sheet']).exists():
            r['sheet'] += ' (missing file)'
    cols = base_cols + ['reviewed_by', 'sheet', 'auto_class', 'auto_confidence', 'auto_evidence', 'auto_naming_conflict']
    tmp = TSV.with_suffix('.tsv.tmp')
    with open(tmp, 'w', newline='') as f:
        w = csv.DictWriter(f, cols, delimiter='\t', lineterminator='\n', extrasaction='ignore'); w.writeheader(); w.writerows(rows)
    tmp.replace(TSV)

    rev = [r for r in rows if r['reviewed_by']]
    n, nr = Counter(r['class'] for r in rows), Counter(r['class'] for r in rev)
    changed = [r for r in rev if r['class'] != r['auto_class']]
    link = lambda r: f' [sheet]({r["sheet"]})' if r['sheet'] and 'missing file' not in r['sheet'] else ''
    name = lambda r: f'{r["collection"]} {r["number"]} {r["title"]}'
    first = lambda t: sentences(t)[0] if t else ''
    L = ['# Studio pending briefs: crosswalk to existing art', '',
         f'GitHub issue #18. The automatic pass is `{VPR}/tools/workers/crosswalk/crosswalk.py`; reviewed verdicts are merged by '
         f'`merge_verdicts.py` from {", ".join(f"`{u}`" for u in used) or "no verdict files"}. {len(rows)} parked briefs from '
         '`studies/astra/studio/pending.tsv`; every source was only read. Full table: [studio-pending-crosswalk.tsv](studio-pending-crosswalk.tsv).', '',
         f'**{len(rev)} of {len(rows)} reviewed by eye**; {len(changed)} of those changed class from the automatic pass.'
         + (' The other rows still carry the unverified automatic class.' if len(rev) < len(rows) else ''), '',
         '| Class | All briefs | Reviewed | Automatic only |', '|---|---|---|---|']
    L += [f'| {c} | {n.get(c, 0)} | {nr.get(c, 0)} | {n.get(c, 0) - nr.get(c, 0)} |' for c in CLASSES]
    L += ['', '## Missing (no existing art)', '']
    miss = [r for r in rows if r['class'] == 'missing']
    for c in dict.fromkeys(r['collection'] for r in rows):
        m = [r for r in miss if r['collection'] == c]
        if m:
            L.append(f'- **{c}:** ' + '; '.join(f'{r["number"]} {r["title"]}{" (reviewed " + r["reviewed_by"] + ")" if r["reviewed_by"] else " (automatic)"}{link(r)}' for r in m))
    if not miss:
        L.append('- none')
    L += ['', '## Alternate (same product or brand, different deliverable)', '']
    alt = [r for r in rows if r['class'] == 'alternate']
    for r in alt:
        what = first(r['evidence'].split(' | ')[0].split(': ', 1)[-1]) if r['reviewed_by'] else first(r['evidence'])
        L.append(f'- **{name(r)}** → `{r["matched_job"] or "-"}` ({r["confidence"]}, {r["reviewed_by"] or "automatic"}). {what}{link(r)}')
    if not alt:
        L.append('- none')
    L += ['', '## Changed by review', '']
    L += [f'- {name(r)}: {r["auto_class"]} → **{r["class"]}** ({r["reviewed_by"]}){link(r)}' for r in changed] or ['- none']
    L += ['', '## Uncertain', '']
    L += [f'- {name(r)} ({r["reviewed_by"] or "automatic"}): {r["evidence"][:220]}{link(r)}' for r in rows if r['class'] == 'uncertain'] or ['- none']
    L += ['', '## Brand-rule flags on existing masters', '',
          'Reviewers noted these existing masters or faces showing what the brand rules or the brief exclude (humans, Earth animals or plants, other forbidden motifs). They are flags for Astra, not verdicts.', '']
    L += [f'- **{name(r)}** (`{r["matched_job"] or "-"}`, {r["reviewed_by"]}): ' + ' '.join(h) + link(r) for r, h in flags] or ['- none']
    L += ['', '## Naming conflicts', '']
    L += [f'- {name(r)} → `{r["matched_job"]}` ({r["reviewed_by"] or "automatic"}): {r["naming_conflict"]}' for r in rows if r['naming_conflict']] or ['- none']
    if conflicts or unknown:
        L += ['', '## Verdict file problems', '']
        L += [f'- conflicting verdicts: {c}' for c in conflicts] + [f'- key not in the table: {k}' for k in unknown]
    old = (OUT / 'crosswalk.md').read_text() if (OUT / 'crosswalk.md').exists() else ''
    meth = re.search(r'\n## Method\n.*', old, re.S)
    if meth:
        L += [meth.group(0).strip('\n').replace('The priority five were reviewed by eye and their verdicts override the automatic class.',
                                                 'Reviewed verdicts (verdicts*.json) override the automatic class.')]
    (OUT / 'crosswalk.md').write_text('\n'.join(L) + '\n')
    print(f'{len(rev)}/{len(rows)} reviewed from {used}; classes {dict(n)}; changed {len(changed)}; flags {len(flags)}; '
          f'conflicts {len(conflicts)}; unknown keys {unknown}')


if __name__ == '__main__':
    main()
