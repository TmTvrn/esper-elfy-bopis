import sys, math; sys.path.insert(0,'.')
from n7carrier import *
from n7lib import Job
j = Job('retail/solghee-sunspill')
master = {'path': j.j['image'], 'sha256': j.sha}
copy = 'A fine orange sun on ivory paper, set on a golden drop of popcorn drizzle.'
A = Art('retail/solghee-sunspill')
W, Hh = 40.0, 48.0
def egg(cx, cy, rx, ry, n=120):
    return [(cx + rx*math.cos(t)*(1+0.07*math.sin(t)), cy + ry*math.sin(t)) for t in [2*math.pi*i/n for i in range(n)]]
ox, oy = B+4, B+4
cut = egg(ox+W/2, oy+Hh/2, W/2, Hh/2)
bl = egg(ox+W/2, oy+Hh/2, W/2+B, Hh/2+B)
pd = lambda pts: 'M'+' L'.join(f'{f(a)} {f(b)}' for a,b in pts)+' Z'
front_el, ppm = A.img('face.png', (ox-B, oy-B, W+2*B, Hh+2*B), 'slice')
# liner: back of the sticker sheet carries the provisional size and study mark only (the sticker itself is single-sided)
lx = ox + W + 14
liner = (text(['SUNSPILL sticker · backing liner'], lx+30, oy+6, 2.4, '#4a2a1c', 600)
         + text(wrap(copy, 34), lx+30, oy+14, 2.2, '#4a2a1c', 500, True, tid='copy')
         + text(['Provisional size 40 × 48 mm egg sticker'], lx+30, oy+34, 1.9, '#4a2a1c', 600)
         + A.study(lx+30, oy+37, 44))
vbw, vbh = lx + 66, oy + Hh + B + 14
art = (f'<clipPath id="bleed"><path d="{pd(bl)}"/></clipPath><g id="art-front" clip-path="url(#bleed)">'
       f'<path d="{pd(bl)}" fill="#f1ebdd"/>{front_el}</g>'
       f'<rect x="{f(lx)}" y="{f(oy-B)}" width="60" height="{f(Hh+2*B)}" rx="3" fill="#f6efe0" stroke="#d9cdb6" stroke-width="0.3"/>{liner}')
title = 'retail/solghee-sunspill · egg sticker · provisional size 40 × 48 mm on a 118 mm squeeze drop'
info = text([title], 2, vbh-3, 2.2, '#555555', 400, anchor='start')
svg = head(vbw, vbh, title) + layer('art', art) + layer('cut', f'<path d="{pd(cut)}" style="{CUT}"/>') + layer('info', info) + '</svg>\n'
rec = {'job_id': j.id, 'status': 'ready', 'worker': 'N7-B', 'carrier': 'egg sticker (single kiss-cut label)',
  'carrier_reason': 'The squeeze drop carries one matte ivory egg sticker fully surrounded by yellow; the pack body itself is unprinted, so the sticker is the carrier.',
  'sticker_mm': [W, Hh], 'drop_mm_assumed': {'h': 118, 'belly_d': 62}, 'provisional_size': True, 'flood_colour': '#f1ebdd',
  'face_px_per_mm': round(1/ppm if ppm else 0, 2),
  'back_copy': {'text': copy, 'words': len(copy.split()), 'where': 'sheet liner beside the sticker (the sticker is single-sided)',
                'source': 'solghee-sunspill_master.txt (codex/vendor-production@3fc7db0): fine orange sun, ivory egg sticker, golden drop', 'claims': 'none'},
  'master': {'path': master['path'], 'ref': 'codex/vendor-production@3fc7db0:'+master['path'], 'commit': MASTER_COMMIT, 'sha256': master['sha256']},
  'notes': 'Earlier practice preset derivatives/flats/snacks/sunspill-drop-label.svg used the same 40 x 48 egg; this one carries the approved master art.'}
md = ['# retail/solghee-sunspill · egg sticker', '', 'Provisional size, game mm.', '', '| Item | mm |', '|---|---|',
      '| Egg sticker | 40 × 48 (top 7 % narrower) |', '| Squeeze drop (assumed, from the snack preset) | 118 tall, 62 belly |', f'| Bleed | {B:g} |', '',
      f'- Liner copy: “{copy}”', '- Sizes are provisional; Astra owns the final numbers.']
pa = [dict(name='front', w=W, h=Hh, clip=f'<path d="{pd(egg(W/2, Hh/2, W/2, Hh/2))}"/>', content=f'<g transform="translate({-ox} {-oy})">{front_el}</g>')]
save_all(A, svg, vbw, vbh, None, rec, md, '#f1ebdd', pa)
print(A.out)
