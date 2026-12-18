#!/usr/bin/env python3
"""Re-render only the mixed-row sheets that hold the Voltwink job (gear/chargepoint-mini-packs), with a brand-display
override, and merge the result into derivatives/shelf/mixed-rows/mixed-rows.json.

tools/workers/w16/mixed.py takes captions from catalog/brands.tsv source_labels, which keeps the reference name.
catalog/brands.tsv is not edited: this wrapper loads mixed.py, overrides caption() for the renamed vendor only
(DISPLAY below), limits SHELVES to the shelves that contain the job, runs its main(), then restores every other
shelf's record from the previous mixed-rows.json.

Regenerate: VP_QUEUE=<vendor queue JSON> python tools/workers/voltwink/mixed_voltwink.py
"""
import json, os, shutil, subprocess, sys, types
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = subprocess.run(['git', '-C', HERE, 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip()
VP = os.path.join(REPO, 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production')
W16 = os.path.join(VP, 'tools/workers/w16')
DISPLAY = {'gear/chargepoint-mini-packs': 'Voltwink · Power Duo'}     # job id -> shelf caption (Astra, issue #1, 00:15)

# mixed.py execs <VP_SCRATCH>/w16/load.py and reads <VP_SCRATCH>/queue.json: stage them in the untracked scratch
scr = os.environ.get('VP_SCRATCH') or os.path.join(VP, '_scratch')
os.makedirs(os.path.join(scr, 'w16'), exist_ok=True)
shutil.copy(os.path.join(W16, 'load.py'), os.path.join(scr, 'w16', 'load.py'))
q = os.environ.get('VP_QUEUE') or os.path.join(REPO, 'coordination/vendor/queue/queue.json')
if os.path.abspath(q) != os.path.abspath(os.path.join(scr, 'queue.json')):
    shutil.copy(q, os.path.join(scr, 'queue.json'))
os.environ['VP_SCRATCH'] = scr

OUTJ = os.path.join(VP, 'derivatives/shelf/mixed-rows/mixed-rows.json')
before = json.load(open(OUTJ))

src = open(os.path.join(W16, 'mixed.py')).read().replace("if __name__ == '__main__':\n    main()", '')
mod = types.ModuleType('mixed'); mod.__file__ = os.path.join(W16, 'mixed.py')
exec(compile(src, mod.__file__, 'exec'), mod.__dict__)
orig_caption = mod.caption
mod.caption = lambda job: DISPLAY.get(job, orig_caption(job))
mod.SHELVES = {k: v for k, v in mod.SHELVES.items() if any(j in DISPLAY for j in v[2])}
mod.main()

after = json.load(open(OUTJ))
merged = dict(before)
merged['shelves'] = dict(before['shelves']); merged['shelves'].update(after['shelves'])
merged['face_sha256'] = dict(before.get('face_sha256', {})); merged['face_sha256'].update(after.get('face_sha256', {}))
merged['display_overrides'] = {'captions': DISPLAY, 'note': 'catalog/brands.tsv keeps the reference record; captions for renamed vendors come from this override',
                               'tool': 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/tools/workers/voltwink/mixed_voltwink.py',
                               'rerendered': sorted(after['shelves'])}
open(OUTJ, 'w').write(json.dumps(merged, indent=1, ensure_ascii=False) + '\n')
print('re-rendered', sorted(after['shelves']))
