import sys; sys.path.insert(0,'.')
from n7carrier import *
from n7lib import Job
j = Job('retail/lumnal-prismelt')
master = {'path': j.j['image'], 'sha256': j.sha}
copy = 'A printed bite shows both colours on a broad stick: blush at the top, blue at the base.'
def front(A, W, L):
    out = [f'<rect x="3" y="3" width="{W-6}" height="{L-6}" fill="none" stroke="#b49a6a" stroke-width="0.35"/>']
    el, _ = A.img('mark.png', (W*0.2, 16, W*0.6, 110), 'meet'); out.append(el)
    el, _ = A.type((6, 140, W-12, 46)); out.append(el)
    out.append(f'<line x1="{W*0.3}" y1="200" x2="{W*0.7}" y2="200" stroke="#b49a6a" stroke-width="0.35"/>')
    return ''.join(out)
def back(A, W, L):
    out = []
    el, _ = A.type((10, 18, W-20, 26)); out.append(el)
    lines = wrap(copy, 26)
    out.append(text(lines, W/2, 70, 4.0, '#d9dadd', 500, True, tid='copy'))
    out.append(text(['Provisional size 90 × 30 × 260 mm'], W/2, L-34, 2.6, '#c9cacd', 600))
    out.append(A.study(W/2, L-30, 60))
    return ''.join(out)
print(flow_wrap('retail/lumnal-prismelt', 90, 30, 260, 25, 10, '#121214', front, back, master, copy,
   'lumnal-prismelt_master.txt (codex/vendor-production@3fc7db0): "A printed bite reveals both colors on a broad wooden stick", blush at top, blue at the base',
   'Freezer item: the master shows the pops in satin black wrappers in the cart, so the carrier is a flow-wrap film for one twin-ice pop.',
   notes='Satin black film with a thin gold rule, the prism emblem (mark.png) and live PRISMELT / Twin ice lettering (type.svg).'))
