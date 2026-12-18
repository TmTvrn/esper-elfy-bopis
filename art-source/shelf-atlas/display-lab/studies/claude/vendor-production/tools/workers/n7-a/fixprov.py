import json, glob, os, hashlib, re, sys
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), *['..'] * 9)); VP = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def fixm(o):
    if isinstance(o, dict):
        o = {k: fixm(v) for k, v in o.items()}
        m = o.get('master')
        if isinstance(m, str) and m.startswith('codex/vendor-production@'):
            o['master'] = m.split(':', 1)[1]
            o.setdefault('master_branch', 'codex/vendor-production')
        return o
    if isinstance(o, list):
        return [fixm(v) for v in o]
    return o
for job in sys.argv[1:]:
    jd = job.replace('/', '__')
    files = glob.glob(f'{REPO}/{VP}/derivatives/faces/{jd}/*.json') + glob.glob(f'{REPO}/{VP}/derivatives/game/faces/{jd}/*.json') + glob.glob(f'{REPO}/{VP}/derivatives/flats/n7/{jd}/*.json')
    # non-atlas first, atlas last so its sha256 values are final
    for f in sorted(files, key=lambda f: 'atlas' in os.path.basename(f)):
        j = fixm(json.load(open(f)))
        if 'atlas' in os.path.basename(f):
            for s in j.get('sources', []):
                p = s.get('path', '').split(' ')[0].split('#')[0]
                if 'commit' not in s and os.path.exists(f'{REPO}/{p}'):
                    s['sha256'] = sha(f'{REPO}/{p}')
            out = j.get('output', {}).get('path')
            if out and os.path.exists(f'{REPO}/{out}'):
                j['output']['sha256'] = sha(f'{REPO}/{out}')
        json.dump(j, open(f, 'w'), indent=1, ensure_ascii=False)
    print(job, len(files))
