"""Reconcile proposal sources. No writes outside the revision directory."""
import argparse
import csv
import hashlib
import io
import shelf
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
PARK = HERE.parent
ROOT = HERE.parents[3]
STUDIES = ROOT / 'art-source/studies'
LAB = ROOT / 'art-source/shelf-atlas/display-lab/studies'
ASTRA = LAB / 'astra'
STUDIO = ASTRA / 'studio'
REFS = ASTRA / 'packaging/references'
QUEUE = ROOT / 'coordination/vendor/queue'
CROSSWALK = LAB / 'claude/vendor-production/derivatives/crosswalk/studio-pending-crosswalk.tsv'
EXTENSIONS = {'.jpg', '.jpeg', '.webp', '.png', '.avif', '.gif', '.tif', '.tiff'}
GAME = '05 09 10 11 12 24 33 34 44'.split()
BAYS = {**dict.fromkeys(GAME, 'G1'), '25': 'R2'}
MOVES = {
    'G1': 'crush-protocol-heart-lock ghoul-patrol-searchlight fuzion-core chargepoint-duo taffy-pod',
    'R1': 'loopwood-cycle dirt-angel-14',
    'R2': 'loop-hauler',
    'R3': 'arc-forge gloss-garage zoomkin',
}
SCENES = {
    'G1': 'wall-arcadewall wall-bit island-gamepad visit-pocketduo visit-powerbay set-west set-east set-board',
    'R1': 'visit-traildeck',
    'R2': 'wall-motor island-claw visit-pitlane visit-turboshift',
    'R3': 'wall-sports visit-glidebay visit-zoomkin visit-vitratrack visit-ridecharge',
}
REDESIGN = {'Flarefox', 'Mistowl', 'Waxpool', 'Moonlop', 'Orbit Hare', 'Starlistener',
            'Briarbite', 'Marrowbat', 'Lumenlynx', 'Honeyknuckle', 'Hiveguard', 'Sunbead'}


def read(path):
    with path.open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f, delimiter='\t'))


def photos(directory):
    return sorted(p.relative_to(directory).as_posix() for p in directory.rglob('*')
                  if p.suffix.lower() in EXTENSIONS and p.is_file() and not p.is_symlink())


def zone(groups, key, fallback):
    return next((z for z, ids in groups.items() if key in ids.split()), fallback)


def digest(path):
    with path.open('rb') as f:
        head = f.read(180)
        if head.startswith(b'version https://git-lfs.github.com/spec/v1'):
            return head.split(b'oid sha256:')[1].splitlines()[0].decode()
        f.seek(0)
        return hashlib.file_digest(f, 'sha256').hexdigest()


def compile_plan():
    names = {r['zone']: r['name'] for r in read(PARK / 'zones.tsv')}
    names.update(G1='Relay Works', R1='Cycles', R2='Crawlers', R3='Hovercraft',
                 L2='Listening Room', S2='Print Shop', REF='Reference library',
                 **{'-': 'Unplaced'})
    rows, keys = [], set()
    issues = []

    def add(kind, key, title, z, state, detail, path):
        if (kind, key) in keys or z not in names or not key:
            raise ValueError((kind, key, z))
        keys.add((kind, key))
        if not path.is_file():
            issues.append('Missing ' + str(path.relative_to(ROOT)))
        rows.append([kind, key, title, z, names[z], state, detail, path.relative_to(ROOT).as_posix()])

    horror = {r['id']: r for r in read(HERE / 'horror.tsv')}
    scenes = {r['source']: r for r in horror.values() if r['id'].startswith('critter-')}
    stock = {}
    for r in read(PARK / 'products.tsv'):
        k = r['product_id']
        stock[k] = zone(MOVES, k, r['zone'])
        add('stock', k, r['product'], stock[k], 'stock', r['fixture'], PARK / 'products.tsv')
    for r in read(PARK / 'checkout.tsv'):
        if not r['product_id']:
            add('sample', r['slot'], r['product'], 'S1', 'sample only', r['fixture'], PARK / 'checkout.tsv')
    inventory = read(ROOT / 'coordination/vendor/stock/inventory.tsv')
    for k in set(stock) ^ {r['id'] for r in inventory}:
        issues.append('Check inventory ' + k)
    homes = {}
    for r in read(PARK / 'bays.tsv'):
        k = r['bay_id']
        homes[k] = BAYS.get(k, r['zone'])
        moved = 'north wing' if k in BAYS else 'pad ' + r['address']
        add('bay', k, r['title'], homes[k], 'family', moved, PARK / 'bays.tsv')
    for r in read(PARK / 'cast.tsv'):
        k, bay = r['model'], r['target_bay']
        z = stock.get(r['product_id'], homes.get(bay, r['zone']))
        detail = horror[k]['home'] if k in horror else 'target ' + bay
        add('cast', k, r['name'], z, r['status'] + ' · ' + r['asset'], detail, PARK / 'cast.tsv')
    for r in read(PARK / 'sets.tsv'):
        k = r['set_id']
        z = zone(SCENES, k, r['zone'])
        detail = 'shift 5.8 m south' if k == 'island-drums' else r['kind']
        if k == 'island-claw':
            detail = 'Ladder Track to the crawler test wall'
        state = 'move' if z != r['zone'] or k == 'island-drums' else r['decision']
        add('scene', k, r['title'], z, state, detail, PARK / 'sets.tsv')
    archive = read(PARK / 'research.tsv')
    views = Counter(r['family'] for r in archive)
    for r in archive:
        if r['view'] == 'index':
            k, bay = r['family'], r['target_bay']
            add('research', k, r['subject'], homes.get(bay, r['zone']), 'reference only',
                f"{views.pop(k)} views · target {bay}", ROOT / r['repository_path'])
    if views:
        issues.append('Missing archive index ' + ','.join(views))

    assigned = {}
    for r in read(HERE / 'assign.tsv'):
        pair = r['source'], r['key']
        if pair in assigned:
            raise ValueError(pair)
        assigned[pair] = r
    jobs = {r['job'] for r in read(QUEUE / 'progress.tsv')}
    briefs = {r['brief'].split('studio/')[-1]: r for r in read(CROSSWALK)}
    expected = {
        'master': {r['master'] for r in read(STUDIO / 'inventory.tsv')},
        'brief': {r['brief'] for r in read(STUDIO / 'pending.tsv')},
        'vendor': jobs, 'number': {str(n) for n in range(145, 182)},
        'batch': set(photos(ASTRA / 'intake')),
        'image': set(photos(STUDIES)),
        'sketch': {'weather-bag', 'jelly-bed'},
        'note': {key for kind, key in assigned if kind == 'note'},
    }
    links = defaultdict(list)
    for k in sorted(jobs):
        prompt = ASTRA / 'packaging/prompts' / (k + '.txt')
        for line in prompt.read_text().splitlines():
            if line.strip().startswith('../../references/'):
                links[line.strip()[len('../../references/'):]].append(k)
    jobs_to_zones = {key: r["zone"] for (kind, key), r in assigned.items() if kind == "vendor"}
    for item in inventory:
        job = item['job']
        if job in jobs_to_zones and jobs_to_zones[job] != stock.get(item['id']):
            issues.append('Stock / vendor conflict ' + item['id'])
    seen = {}
    for kind, group in expected.items():
        for key in sorted(group, key=lambda k: ((kind, k) not in assigned, k)):
            r = assigned.pop((kind, key), None)
            title, z, detail = (r['name'], r['zone'], r['detail']) if r else (Path(key).stem, '-', 'needs review')
            state = 'proposal'
            if kind == 'image':
                path = STUDIES / key
                if z == 'REF':
                    state = 'archive only' if key.startswith('esper-elfy/logo/') else 'reference only'
                if key.startswith('esper-elfy/logo/') and z != 'REF':
                    issues.append('Logo must stay in the reference archive ' + key)
                h = scenes.get(str(path.relative_to(ROOT)))
                if h:
                    detail, z = h['home'], h['zone']
                if title in REDESIGN:
                    state = 'redesign hold'
                if key in {'griff.jpg', 'mammoth.jpg'}:
                    state = 'legacy only'
                sha = digest(path)
                if sha in seen:
                    state, detail = 'duplicate review', seen[sha]
                seen.setdefault(sha, key)
            elif kind == 'sketch':
                path = HERE / 'pocket.png'
                state = 'open study'
            elif kind == 'note':
                path = ROOT / 'docs/bopis-idea-checklist.md'
                state = 'text study'
            elif kind == 'number':
                path = ROOT / 'coordination/review15/critters.md'
                h = horror.get('critter-ref-' + key)
                if h:
                    detail = h['home']
                state = 'text hold' if z == '-' else 'text study'
            elif kind == 'vendor':
                path = ASTRA / 'packaging/prompts' / (key + '.txt')
                state = 'vendor brief'
            elif kind == 'batch':
                path = ASTRA / 'intake' / key
                state = 'art study'
            else:
                path = STUDIO / key
                state = 'studio art'
                if kind == 'brief':
                    match = briefs.get(key, {})
                    state = 'brief · ' + match.get('class', 'unreviewed')
                    job = match.get('matched_job')
                    if job:
                        detail += ' · ' + job
                    if match.get('class') == 'exact' and jobs_to_zones.get(job) != z:
                        issues.append('Brief conflict ' + key)
            if not r or (z == '-' and state != 'text hold'):
                issues.append('Review ' + kind + ' ' + key + ' · ' + detail)
                if state != 'duplicate review':
                    state = 'unassigned'
            add(kind, key, title, z, state, detail, path)
    issues.extend('Stale assignment ' + str(key) for key in assigned)
    for k in links.keys() - set(photos(REFS)):
        issues.append('Missing reference ' + k)
    for k in photos(REFS):
        uses = links[k]
        if not uses:
            issues.append('Orphan art ' + k)
        z = jobs_to_zones[uses[0]] if uses else '-'
        add('pack art', k, Path(k).stem, z, 'shared art' if len(uses) > 1 else 'pack art',
            ' · '.join(uses), REFS / k)
    shelf.include(ROOT, add)
    return rows, issues


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='compare with saved catalog')
    args = parser.parse_args()
    rows, issues = compile_plan()
    buf = io.StringIO()
    w = csv.writer(buf, delimiter='\t', lineterminator='\n')
    w.writerow('source key name zone home state detail file'.split())
    w.writerows(rows)
    out = HERE / 'catalog.tsv'
    if args.check:
        if buf.getvalue() != out.read_text():
            issues.append('Regenerate catalog.tsv')
    else:
        out.write_text(buf.getvalue())
    print(len(rows), Counter(r[0] for r in rows))
    print('Unplaced', [(r[0], r[1]) for r in rows if r[3] == '-'][:10])
    if issues:
        raise SystemExit('\n'.join(issues))


if __name__ == '__main__':
    main()
