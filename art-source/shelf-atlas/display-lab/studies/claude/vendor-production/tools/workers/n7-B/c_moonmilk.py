import sys; sys.path.insert(0,'.')
from n7carrier import *
from n7lib import Job
j = Job('retail/moonmilk-night-shakes')
master = {'path': j.j['image'], 'sha256': j.sha}
copy = 'Follow the painted cream line to the crescent; the sleeve opens into a small chart of the night sky.'
def art(A, Wa, S, ov):
    out = []
    use = Wa - ov
    seg = use / 3
    el, _ = A.img('face-2.png', (4, 2, seg - 8, S - 4), 'meet'); out.append(el)
    el, _ = A.img('face-2.png', (2 * seg + 4, 2, seg - 8, S - 4), 'meet'); out.append(el)
    cx = seg * 1.5
    out.append(f'<rect x="{f(seg + 4)}" y="4" width="{f(seg - 8)}" height="{f(S - 8)}" rx="6" fill="#efe4d0"/>')
    el, _ = A.img('mark.png', (seg + 8, 8, 30, 30), 'meet'); out.append(el)
    el, _ = A.type((seg + 40, 8, seg - 52, 30)); out.append(el)
    lines = wrap(copy, 52)
    out.append(text(lines, cx, 48, 3.2, '#1e2a44', 500, True, tid='copy'))
    out.append(text(['Provisional size · cup Ø130 top, Ø110 at sleeve foot, sleeve 80 tall'], cx, S - 10, 2.2, '#1e2a44', 600))
    out.append(A.study(cx, S - 8.5, 46))
    return ''.join(out)
print(cup_sleeve('retail/moonmilk-night-shakes', 130, 110, 80, 12, '#222a44', art, master, copy,
  'moonmilk-night-shakes_master.txt (codex/vendor-production@3fc7db0): cream line ends at a crescent on a cup; a second cup sleeve unfolds flat as a small constellation chart',
  'Shake cup: the master shows the printed cup sleeve unfolded as a constellation chart, so the carrier is that conical sleeve. Pairs with Neon\'s 2:1 Moonmilk foldout sleeve; this face, mark and type are ready to drop onto it.',
  notes='Art is the extracted sleeve chart (face-2.png) twice, with a cream panel carrying the pitcher disc (mark.png), live MOONMILK / Night shakes lettering and the back line.'))
