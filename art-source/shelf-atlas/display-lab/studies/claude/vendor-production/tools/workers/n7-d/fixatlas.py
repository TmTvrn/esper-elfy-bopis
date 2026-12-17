"""Make atlas.json provenance repo-relative: sources point at flat.svg (with its sha256) and argv paths are repo-relative."""
import json, os, sys, hashlib, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fx import REPO, VP
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def fix(d):
    p = os.path.join(d, 'atlas.json'); a = json.load(open(p))
    rel = lambda x: os.path.relpath(x, REPO)
    flat = os.path.join(d, 'flat.svg')
    srcs = []
    for s in a.get('sources', []):
        if 'flat.svg' in s['path'] or 'art.png' in s['path'] or s['path'].startswith('..'):
            srcs.append({'path': rel(flat), 'commit': None, 'sha256': sha(flat), 'note': 'art layer of flat.svg (dieline layers removed), rendered at 6 px/mm with cairosvg'})
        else:
            srcs.append(s)
    a['sources'] = srcs
    argv = []
    for x in a['tool'].get('argv', []):
        if x.startswith(REPO + '/'): x = rel(x)
        elif x.startswith('/') or x.startswith('..'): x = x.lstrip('./')
        if 'flat.svg' in x or x.endswith('-art.png'): x = rel(flat)
        argv.append(x)
    a['tool']['argv'] = argv
    a['tool']['note'] = 'run by tools/workers/n7-d/flatbuild.py; --art was a temporary 6 px/mm render of the flat.svg art layer'
    json.dump(a, open(p, 'w'), indent=2, ensure_ascii=False)
if __name__ == '__main__':
    for d in sys.argv[1:] or sorted(glob.glob(VP + '/derivatives/flats/n7/*')):
        fix(d); print('fixed', os.path.basename(d))
