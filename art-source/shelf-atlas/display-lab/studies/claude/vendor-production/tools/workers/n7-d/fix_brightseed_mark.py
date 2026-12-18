#!/usr/bin/env python3
"""Re-extract only a job's mark with its own wider unwrap (Brightseed: the 58 deg face unwrap clipped the final D;
Rootkind: the R swash; Embercup: the final a of cocoa); face and flats stay as they are.

Run: VP_MASTERS=<checkout of codex/vendor-production> VP_QUEUE=<queue.json> python tools/workers/n7-d/fix_brightseed_mark.py [job-id]
"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engine import *
import flatbuild as FB
from jobs import J
job = sys.argv[1] if len(sys.argv) > 1 else 'retail/wildcell-brightseed'
c = J[job]
ops = [o for o in c['ops'] if o['out'] in ('face', 'mark')]
# rebuild only the mark: run do_job on the mark op alone, but proof needs face, so pass the face op as a no-op read
d = outdir(job)
t, m, p, im = load(job)
mark_op = [o for o in ops if o['out'] == 'mark'][0]
face_png = os.path.join(d, 'face.png')
keep = {n: open(os.path.join(d, n), 'rb').read() for n in ('face.png', 'face.json')}
do_job(job, [dict(out='face', kind='from', src='face', label='(unchanged face, read back for the proof)'), mark_op], None)
# do_job re-saved face.png/face.json while reading the face back; restore both byte for byte
for n, b in keep.items():
    open(os.path.join(d, n), 'wb').write(b)
typepng = os.path.join(SCR, job.replace('/', '__') + '-type.png')
import cairosvg
cairosvg.svg2png(url=os.path.join(d, 'type-outlined.svg'), write_to=typepng, output_height=400)
proof(job, p, face_png, os.path.join(d, 'mark.png'), typepng)
FB.game(job, ['mark'])
print('mark', Image.open(os.path.join(d, 'mark.png')).size)
