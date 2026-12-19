#!/usr/bin/env python3
"""Check that committed provenance resolves to repository files, not session scratch paths.

Usage (from anywhere; read-only except for --out):
  python tools/check_provenance.py [--out derivatives/PROVENANCE-CHECK.md] [--ref HEAD] [--no-sha]

1. Scratch scan. Every tracked .json, .tsv, .md and .py file under vendor-production is searched
   for /tmp/, scratchpad, vpsrc and neon-wt. The scan reads the working tree, and also counts the
   same files at --ref, so edits that are not yet committed show up as a difference. The
   environment-variable names VP_SCRATCH, VP_MASTERS and VP_QUEUE, and prose about the session
   scratchpad, are not counted.
2. Atlas sources. For every tracked *atlas*.json, the references in it and in its sibling
   flat.json or dressed.json are resolved:
     {path, commit[, sha256]} entries, the master / master_commit / master_sha256 trio, and
     path-like tool.argv entries.
   A reference with a commit is checked with `git cat-file -e <commit>:<path>`. One without a
   commit is checked at --ref, then in the working tree, where it is reported as "uncommitted".
   With a sha256 and without --no-sha, the blob (at a commit or in the working tree) is hashed; for
   unhydrated Git LFS pointers the pointer oid is compared.
   Reported as unresolvable: scratch or absolute paths outside the repo, unknown commits and
   missing paths.
The report is Markdown, with totals first, then every problem and the per-area scratch counts.
"""
import argparse, hashlib, json, os, re, subprocess, sys
from collections import Counter, defaultdict

VP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.abspath(os.path.join(VP, *['..'] * 6))
VPREL = os.path.relpath(VP, REPO) + '/'
SCRATCH = re.compile(r'(?<![\w])/tmp/|scratchpad|vpsrc|neon-wt')
BENIGN = re.compile(r'VP_SCRATCH|VP_MASTERS|VP_QUEUE|session scratchpad|first ran from a session|copied from the session scratchpad|originally run from the session scratchpad|not in json.dumps')
KNOWN_BRANCH = {'3fc7db071575e55bfbefeb4265289b87067fab58': 'codex/vendor-production',
                '82bc214d51dd84eedf54e01e42ae947cbe89b23d': 'neon/vendor-art'}


def git(*a, inp=None, binary=False):
    r = subprocess.run(['git', '-C', REPO] + list(a), capture_output=True, input=inp, text=not binary)
    return r


def area(rel):
    r = rel[len(VPREL):] if rel.startswith(VPREL) else rel
    if '/_neon-crystal-cradle/' in r or r.startswith('derivatives/flats/jobs/_neon-crystal-cradle'):
        return 'derivatives/flats/jobs/_neon-crystal-cradle'
    parts = r.split('/')
    return '/'.join(parts[:3]) if parts[0] == 'derivatives' and len(parts) > 3 else '/'.join(parts[:2]) if len(parts) > 2 else parts[0]


def hits(text):
    return [l for l in text.splitlines() if SCRATCH.search(l) and not BENIGN.search(l)]


_exists = {}
def obj_exists(commit, path):
    k = (commit, path)
    if k not in _exists:
        _exists[k] = git('cat-file', '-e', f'{commit}:{path}').returncode == 0
    return _exists[k]


def content_sha(data):
    """Content identity of a blob or file: a Git LFS pointer stands for its recorded oid; any other bytes,
    including a hydrated download, are hashed, so damaged or truncated bytes still show as a mismatch."""
    if data.startswith(b'version https://git-lfs'):
        m = re.search(rb'oid sha256:([0-9a-f]{64})', data)
        return m.group(1).decode() if m else None
    return hashlib.sha256(data).hexdigest()


def blob_sha(commit, path):
    r = git('cat-file', '-p', f'{commit}:{path}', binary=True)
    if r.returncode:
        return None
    return content_sha(r.stdout)


def collect(d, out, where=''):
    if isinstance(d, dict):
        if isinstance(d.get('path'), str):
            out.append({'path': d['path'], 'commit': d.get('commit'), 'sha256': d.get('sha256'), 'field': where + '.path'})
        if isinstance(d.get('master'), str) and d.get('master'):
            out.append({'path': d['master'], 'commit': d.get('master_commit'), 'sha256': d.get('master_sha256'), 'field': where + '.master'})
        for k, v in d.items():
            if k == 'argv' and isinstance(v, list):
                for x in v:
                    if isinstance(x, str) and ('/' in x) and re.search(r'\.\w{2,5}$', x):
                        out.append({'path': x, 'commit': None, 'sha256': None, 'field': where + '.tool.argv', 'output_ok': True})
            elif isinstance(v, (dict, list)):
                collect(v, out, f'{where}.{k}')
    elif isinstance(d, list):
        for i, v in enumerate(d):
            collect(v, out, f'{where}[{i}]')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=os.path.join(VP, 'derivatives/PROVENANCE-CHECK.md'))
    ap.add_argument('--ref', default='HEAD')
    ap.add_argument('--no-sha', action='store_true')
    a = ap.parse_args()
    head = git('rev-parse', '--short', a.ref).stdout.strip()
    branch = git('rev-parse', '--abbrev-ref', 'HEAD').stdout.strip()
    tracked = git('ls-files', VPREL).stdout.splitlines()

    # 1. scratch scan
    wt, ref = Counter(), Counter()
    wt_lines = defaultdict(list)
    for rel in tracked:
        if not re.search(r'\.(json|tsv|md|py)$', rel) or rel.endswith(('derivatives/PROVENANCE-CHECK.md', 'tools/check_provenance.py')):
            continue
        p = os.path.join(REPO, rel)
        if os.path.exists(p):
            h = hits(open(p, errors='replace').read())
            if h:
                wt[area(rel)] += 1; wt_lines[rel] = h
        r = git('show', f'{a.ref}:{rel}')
        if r.returncode == 0 and hits(r.stdout):
            ref[area(rel)] += 1

    # 2. atlas sources
    atlases = [r for r in tracked if re.search(r'atlas[^/]*\.json$', os.path.basename(r)) and r.startswith(VPREL + 'derivatives/')]
    res = Counter(); problems = []; per_atlas = Counter()
    for rel in atlases:
        refs = []
        try:
            refs_doc = json.load(open(os.path.join(REPO, rel)))
        except Exception as e:
            problems.append((rel, 'atlas', '', f'unreadable JSON: {e}')); continue
        collect(refs_doc, refs, 'atlas')
        for sib in ('flat.json', 'dressed.json'):
            sp = os.path.join(REPO, os.path.dirname(rel), sib)
            if os.path.exists(sp):
                try:
                    collect(json.load(open(sp)), refs, sib[:-5])
                except Exception:
                    pass
        seen = set()
        for r in refs:
            path = r['path'].split('#')[0]; commit = r.get('commit')
            if not (isinstance(commit, str) and re.fullmatch(r'[0-9a-f]{7,40}', commit)):
                commit = None
            key = (path, commit)
            if key in seen:
                continue
            seen.add(key)
            if path.startswith(REPO):
                path = path[len(REPO):]
            if SCRATCH.search(path) or path.startswith('/'):
                status = 'unresolvable: scratch or absolute path outside the repo'
            elif commit:
                if git('cat-file', '-e', commit).returncode:
                    status = f'unresolvable: commit {commit[:10]} not in this repository'
                elif obj_exists(commit, path):
                    status = 'ok'
                    if r.get('sha256') and not a.no_sha:
                        got = blob_sha(commit, path)
                        if got and got != r['sha256']:
                            status = f'sha256 mismatch at {commit[:10]}'
                else:
                    status = f'unresolvable: path not at {commit[:10]}'
            else:
                cands = [path, VPREL + path, os.path.normpath(os.path.join(os.path.dirname(rel), path))]
                full = next((c for c in cands if obj_exists(a.ref, c)), None)
                wt_full = next((c for c in cands if os.path.isfile(os.path.join(REPO, c))), None)
                if full:
                    status = 'ok'; path = full
                elif wt_full:
                    status = 'uncommitted (present in the working tree only)'; path = wt_full
                elif r.get('output_ok') and re.search(r'\.(png|svg|json)$', path) and os.path.isdir(os.path.join(REPO, os.path.dirname(cands[1]))):
                    status = 'ok'  # argv output path written by the run, folder exists
                else:
                    status = 'unresolvable: not at ref or in the working tree'
                if status.startswith(('ok', 'uncommitted')) and r.get('sha256') and not a.no_sha and wt_full:
                    # compare with the working tree, which is what the record describes until it is committed
                    # (an unhydrated LFS pointer is compared by its oid, the same identity the commit branch uses)
                    if content_sha(open(os.path.join(REPO, wt_full), 'rb').read()) != r['sha256']:
                        status = 'sha256 mismatch with the working-tree file (record is stale or the file was re-rendered)'
            res[status.split(':')[0]] += 1
            if status != 'ok':
                per_atlas[rel] += 1
                problems.append((rel, r['field'], path, status))

    # report
    in_scope = {k: v for k, v in wt.items() if not k.startswith('derivatives/flats/jobs')}
    jobs_n = sum(v for k, v in wt.items() if k.startswith('derivatives/flats/jobs'))
    L = ['# Provenance check', '',
         f'Generated by `tools/check_provenance.py` on `{branch}` at `{head}`. It reads only; re-run after edits. '
         'Masters resolve at `codex/vendor-production` `3fc7db0`, Neon files at `neon/vendor-art` `82bc214`, and our derivatives at the commit recorded or at the ref.', '',
         '## Totals', '',
         f'- Tracked files still naming scratch paths (working tree): **{sum(wt.values())}** · at `{head}`: {sum(ref.values())}.',
         f'- Outside `derivatives/flats/jobs/`: **{sum(in_scope.values())}**. In `derivatives/flats/jobs/` (including the cradle, for the copy worker): **{jobs_n}**.',
         f'- Atlas files checked: {len(atlases)}. Source references: ' + ', '.join(f'{k} {v}' for k, v in res.most_common()) + '.',
         f'- Atlases with at least one unresolved or unverified source: {len(per_atlas)}.', '',
         '## Scratch-path files by area', '', '| Area | Working tree | At ref |', '|---|---|---|']
    for k in sorted(set(wt) | set(ref)):
        L.append(f'| `{k}` | {wt.get(k, 0)} | {ref.get(k, 0)} |')
    L += ['', '## Remaining scratch lines (outside flats/jobs)', '']
    rest = [(f, h) for f, h in sorted(wt_lines.items()) if not area(f).startswith('derivatives/flats/jobs')]
    L += [f'- `{f[len(VPREL):]}`: `{h[0].strip()[:160]}`' + (f' (+{len(h) - 1} more)' if len(h) > 1 else '') for f, h in rest] or ['- none']
    L += ['', f'## Atlas source problems ({len(problems)})', '']
    if problems:
        L += ['| Atlas | Field | Path | Status |', '|---|---|---|---|']
        for rel, field, path, st in problems:
            L.append(f'| `{rel[len(VPREL):]}` | `{field}` | `{path[len(VPREL):] if path.startswith(VPREL) else path}` | {st} |')
    else:
        L.append('- none')
    L += ['', '## How to regenerate', '',
          'The vendored worker scripts in `tools/workers/` read three environment variables instead of scratch paths: '
          '`VP_MASTERS` (a checkout of `codex/vendor-production` at `3fc7db0`; defaults to this repo), `VP_QUEUE` '
          '(defaults to `coordination/vendor/queue/queue.json`) and `VP_SCRATCH` (intermediates; defaults to `vendor-production/_scratch`, untracked). '
          '`tools/face_specs.py` reads `VP_QUEUE` or `--queue`.', '']
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    open(a.out, 'w').write('\n'.join(L) + '\n')
    print(f'scratch files: {sum(wt.values())} (outside flats/jobs {sum(in_scope.values())}, flats/jobs {jobs_n}); '
          f'atlases {len(atlases)}; sources ' + ', '.join(f'{k} {v}' for k, v in res.most_common()))


if __name__ == '__main__':
    main()
