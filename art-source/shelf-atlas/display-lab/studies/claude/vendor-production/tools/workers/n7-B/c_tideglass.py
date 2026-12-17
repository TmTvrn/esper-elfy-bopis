import sys, math; sys.path.insert(0,'.')
from n7carrier import *
from n7lib import Job
j = Job('retail/flowstate-tideglass')
A = Art('retail/flowstate-tideglass')
dia, ov = 120.0, 8.0
C = math.pi * dia; L = C + ov
fim = Image.open(A.fdir/'face.png'); fw, fh = fim.size
arc = dia / 2 * math.radians(132); k = arc / fw; Hb = fh * k
FROST, TEAL, INK = '#a9b9bc', '#2d838f', '#1b2a3c'
fx = (C - arc) / 2
lt, lb = 52 * k, 103 * k          # band at the face's left edge
rt, rb = 66 * k, 118 * k          # band at the face's right edge
gap = C - arc
def band_path(x0):
    pts_t, pts_b = [], []
    for i in range(61):
        t = i / 60; s = (1 - math.cos(math.pi * t)) / 2
        x = x0 + gap * t
        pts_t.append((x, rt + (lt - rt) * s - 6 * math.sin(math.pi * t)))
        pts_b.append((x, rb + (lb - rb) * s - 6 * math.sin(math.pi * t)))
    return 'M' + ' L'.join(f'{f(a)} {f(b)}' for a, b in pts_t) + ' L' + ' L'.join(f'{f(a)} {f(b)}' for a, b in reversed(pts_b)) + ' Z'
copy = 'Three bottles side by side make one wave: the frosted bands meet at the same height on every label.'
front, _ = A.img('face.png', (fx, 0, arc, Hb), 'meet')
waves = f'<path d="{band_path(fx + arc - 0.6)}" fill="{TEAL}"/><path d="{band_path(fx + arc - C - 0.6)}" fill="{TEAL}"/>'
back = []
bx = fx + arc + gap / 2 - C / 2            # centre of the back half, left of the seam
bxs = [fx + arc + gap * 0.25, fx - gap * 0.25]   # two back zones either side of the seam
el, _ = A.type((bxs[0] - 45, Hb * 0.62, 90, 26)); back.append(el)
back.append(text(wrap(copy, 40), bxs[0], Hb * 0.86, 3.0, INK, 500, True, tid='copy'))
el, _ = A.img('mark.png', (bxs[1] - 14, Hb * 0.60, 28, 28), 'meet'); back.append(el)
back.append(text(['Provisional size · bottle Ø120 × 300, label 119 tall'], bxs[1], Hb * 0.88, 2.2, INK, 600))
back.append(A.study(bxs[1], Hb * 0.90, 40))
ox, oy = B + 4, B + 4
art = (f'<g transform="translate({f(ox)} {f(oy)})"><clipPath id="lab"><rect x="{-B}" y="{-B}" width="{f(L+2*B)}" height="{f(Hb+2*B)}"/></clipPath>'
       f'<g clip-path="url(#lab)"><rect x="{-B}" y="{-B}" width="{f(L+2*B)}" height="{f(Hb+2*B)}" fill="{FROST}"/>{waves}'
       f'<g id="art-front">{front}</g><g id="art-back">{"".join(back)}</g></g></g>')
cut = f'<rect x="{f(ox)}" y="{f(oy)}" width="{f(L)}" height="{f(Hb)}" style="{CUT}"/>'
glue = f'<rect x="{f(ox+C)}" y="{f(oy)}" width="{f(ov)}" height="{f(Hb)}" fill="#bbbbbb" fill-opacity="0.35" stroke="#8c8c8c" stroke-width="0.3"/>'
datum = f'<line x1="{f(ox)}" y1="{f(oy+(lt+lb)/2)}" x2="{f(ox+L)}" y2="{f(oy+(lt+lb)/2)}" style="{GUIDE}"/>'
vbw, vbh = ox + L + B + 6, oy + Hb + B + 14
title = 'retail/flowstate-tideglass · bottle wrap label · provisional size bottle Ø120 × 300, label 119 tall'
info = text([title + f' · label {L:.1f} × {Hb:.1f} mm incl. {ov:g} overlap · wave datum dashed'], 2, vbh-3, 2.6, '#555555', 400, anchor='start')
svg = head(vbw, vbh, title) + layer('art', art) + layer('glue', glue) + layer('guide', datum) + layer('cut', cut) + layer('info', info) + '</svg>\n'
rec = {'job_id': j.id, 'status': 'ready', 'worker': 'N7-B', 'carrier': 'bottle wrap label',
  'carrier_reason': 'A clear bottle with a frosted wrap label; the printed face (132° unwrap) sits on the front, the wave band continues as vector round the back so three bottles in a row form one wave.',
  'bottle_mm': {'dia': dia, 'h': 300}, 'label_mm': {'length': round(L,2), 'circumference': round(C,2), 'height': round(Hb,2), 'overlap': ov},
  'wave_datum_mm_from_top': round((lt+lb)/2, 2), 'provisional_size': True, 'flood_colour': FROST,
  'back_copy': {'text': copy, 'words': len(copy.split()), 'source': 'flowstate-tideglass_master.txt (codex/vendor-production@3fc7db0): frosted bands meet at identical heights to form one continuous wave across all three', 'claims': 'none'},
  'master': {'path': j.j['image'], 'ref': 'codex/vendor-production@3fc7db0:'+j.j['image'], 'commit': MASTER_COMMIT, 'sha256': j.sha}}
md = ['# retail/flowstate-tideglass · bottle wrap label', '', 'Provisional size, game mm (plan: bottle 120 × 300 × 120).', '', '| Item | mm |', '|---|---|',
      f'| Label | {L:.1f} × {Hb:.1f} (circumference {C:.1f} + {ov:g} overlap, seam at the back) |', f'| Front art (unwrapped face) | {arc:.1f} wide, centred |',
      f'| Wave datum | {(lt+lb)/2:.1f} from the label top at the face edge; keep it identical on every bottle |', '',
      f'- Back copy: “{copy}”', '- Sizes are provisional; Astra owns the final numbers.']
pa = [dict(name='front', w=arc, h=Hb, content=f'<g transform="translate({f(-fx)} 0)">{front}</g>'),
      dict(name='back', w=gap, h=Hb, content=f'<g transform="translate({f(-(fx+arc))} 0)"><rect x="0" y="0" width="{f(C+fx)}" height="{f(Hb)}" fill="{FROST}"/>{waves}{"".join(back[:2])}</g>')]
save_all(A, svg, vbw, vbh, None, rec, md, FROST, pa)
print(A.out)
