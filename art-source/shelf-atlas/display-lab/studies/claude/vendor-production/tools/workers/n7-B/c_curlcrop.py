import sys, math; sys.path.insert(0,'.')
from n7carrier import *
from n7lib import Job
j = Job('retail/forest-curlcrop')
A = Art('retail/forest-curlcrop')
dia, Hb, ov = 150.0, 90.0, 10.0
C = math.pi * dia; L = C + ov
fim = Image.open(A.fdir/'face.png'); fw, fh = fim.size
arc_mm = dia / 2 * math.radians(144)      # the face covers 144° of the band
fx = (C - arc_mm) / 2                     # face centred on the band, seam at the back (band ends)
GREEN = '#35432a'
ox, oy = B + 4, B + 4
win_x0 = fx + arc_mm * 0.360; win_x1 = fx + arc_mm * 0.637; win_y1 = Hb * (205 / fh) * (fh / 326)
copy = 'A narrow strip crosses the cap seam; its gold spiral matches the curl in every crisp.'
win_y1 = Hb * 0.60
_t, _ = A.type((C/2 - 60, win_y1 + 4, 120, Hb - win_y1 - 9))
front = _t
A.used['face.png'] = A.fdir / 'face.png'   # reference for colour and layout; the band print itself is re-set as vector
backpanel = []
el, _ = A.type((C*0.06, 8, C*0.22, 38)); backpanel.append(el)
el, _ = A.img('mark.png', (C*0.80, 14, 28, 28), 'meet'); backpanel.append(el)
el, _ = A.type((C*0.72, 46, C*0.22, 30)); backpanel.append(el)
backpanel.append(text(wrap(copy, 44), C*0.17, 56, 3.4, '#e8dcb8', 500, True, tid='copy'))
backpanel.append(text(['Provisional size · jar Ø150 × 200, band 90 tall'], C*0.17, Hb - 14, 2.2, '#e8dcb8', 600))
backpanel.append(A.study(C*0.17, Hb - 12, 46))
art = (f'<g transform="translate({f(ox)} {f(oy)})"><rect x="{-B}" y="{-B}" width="{f(L + 2*B)}" height="{f(Hb + 2*B)}" fill="{GREEN}"/>'
       f'<g id="art-front">{front}</g><g id="art-back">{"".join(backpanel)}</g></g>')
r = 4
win_d = (f'M{f(ox+win_x0)} {f(oy-B)} V{f(oy+win_y1-r)} Q{f(ox+win_x0)} {f(oy+win_y1)} {f(ox+win_x0+r)} {f(oy+win_y1)} '
         f'H{f(ox+win_x1-r)} Q{f(ox+win_x1)} {f(oy+win_y1)} {f(ox+win_x1)} {f(oy+win_y1-r)} V{f(oy-B)}')
cut = (f'<path d="M{f(ox)} {f(oy)} H{f(ox+win_x0)} V{f(oy+win_y1-r)} Q{f(ox+win_x0)} {f(oy+win_y1)} {f(ox+win_x0+r)} {f(oy+win_y1)} '
       f'H{f(ox+win_x1-r)} Q{f(ox+win_x1)} {f(oy+win_y1)} {f(ox+win_x1)} {f(oy+win_y1-r)} V{f(oy)} H{f(ox+L)} V{f(oy+Hb)} H{f(ox)} Z" style="{CUT}"/>')
glue = f'<rect x="{f(ox+C)}" y="{f(oy)}" width="{f(ov)}" height="{f(Hb)}" fill="#bbbbbb" fill-opacity="0.35" stroke="#8c8c8c" stroke-width="0.3"/>'
guides = f'<path d="{win_d} Z" fill="#ffffff"/>' + ''.join(f'<line x1="{f(ox+C*k/4)}" y1="{f(oy)}" x2="{f(ox+C*k/4)}" y2="{f(oy+Hb)}" style="{GUIDE}"/>' for k in (1,2,3))
# seal strip, second piece below the band
sw, sl = 22.0, 120.0
sx, sy = ox, oy + Hb + 14
strip_art, _ = A.img('face-2.png', (sx, sy, sw * 2.2, sl), 'meet')
strip = (f'<g id="art-strip"><rect x="{f(sx-B)}" y="{f(sy-B)}" width="{f(sw*2.2+2*B)}" height="{f(sl+2*B)}" fill="{GREEN}"/>{strip_art}</g>')
crease = f'<line x1="{f(sx)}" y1="{f(sy+48)}" x2="{f(sx+sw*2.2)}" y2="{f(sy+48)}" style="{CREASE}"/>'
cut += f'<rect x="{f(sx)}" y="{f(sy)}" width="{f(sw*2.2)}" height="{f(sl)}" rx="3" style="{CUT}"/>'
vbw, vbh = ox + L + B + 6, sy + sl + B + 14
title = 'retail/forest-curlcrop · jar band + seal strip · provisional size jar Ø150 × 200, band 90 tall'
info = text([title + f' · band {L:.1f} × {Hb:g} mm incl. {ov:g} mm overlap · quadrant guides dashed'], 2, vbh-3, 2.6, '#555555', 400, anchor='start')
svg = head(vbw, vbh, title) + layer('art', art + strip) + layer('glue', glue) + layer('guide', guides) + layer('crease', crease) + layer('cut', cut) + layer('info', info) + '</svg>\n'
rec = {'job_id': j.id, 'status': 'ready', 'worker': 'N7-B', 'carrier': 'jar wrap band with die-cut window, plus a seal strip',
  'carrier_reason': 'A clear low jar: the print is the moss-green paper band with a hand-width window, and a narrow strip across the cap seam.',
  'jar_mm': {'dia': dia, 'h': 200}, 'band_mm': {'length': round(L,2), 'circumference': round(C,2), 'height': Hb, 'overlap': ov},
  'window_mm': {'x0': round(win_x0,2), 'x1': round(win_x1,2), 'depth_from_top': round(win_y1,2), 'note': 'open at the band top, as on the master'},
  'seal_strip_mm': {'w': round(sw*2.2,1), 'l': sl, 'crease_at': 48, 'note': 'crease where it turns from the lid top down the lid side'},
  'provisional_size': True, 'flood_colour': GREEN,
  'back_copy': {'text': copy, 'words': len(copy.split()), 'source': 'forest-curlcrop_master.txt (codex/vendor-production@3fc7db0): narrow strip crosses the cap seam, gold spiral; same curl in the food itself', 'claims': 'none'},
  'master': {'path': j.j['image'], 'ref': 'codex/vendor-production@3fc7db0:'+j.j['image'], 'commit': MASTER_COMMIT, 'sha256': j.sha},
  'notes': 'The band print is re-set as vector: flat moss green, live CURLCROP / Spiral crisps centred under the window as on the master (face.png, the 144° unwrap, is the colour and layout reference and the runtime face), brand lettering and the gold spiral on the back, seam at the back.'}
md = ['# retail/forest-curlcrop · jar band', '', 'Provisional size, game mm (plan: jar 150 × 200 × 150).', '', '| Item | mm |', '|---|---|',
      f'| Band | {L:.1f} × {Hb:g} (circumference {C:.1f} + {ov:g} overlap) |', f'| Front art (unwrapped face) | {arc_mm:.1f} wide, centred at {C/2:.1f} |',
      f'| Window | {win_x1-win_x0:.1f} wide, {win_y1:.1f} deep from the band top, open at the top |', f'| Seal strip | {sw*2.2:.1f} × {sl:g}, crease at 48 |', '',
      f'- Back copy: “{copy}”', '- Sizes are provisional; Astra owns the final numbers.']
fr = f'<g transform="translate({-fx} 0)">{front}</g><path d="M{f(win_x0-fx)} 0 V{f(win_y1)} H{f(win_x1-fx)} V0 Z" fill="#000"/>'
pa = [dict(name='front', w=arc_mm, h=Hb, content=f'<g transform="translate({f(-fx)} 0)">{front}<rect x="{f(win_x0)}" y="0" width="{f(win_x1-win_x0)}" height="{f(win_y1)}" fill="#ffffff" fill-opacity="0"/></g>'),
      dict(name='back', w=C - arc_mm, h=Hb, content=f'<g transform="translate({f(-(fx+arc_mm))} 0)"><rect x="0" y="0" width="{f(C)}" height="{f(Hb)}" fill="{GREEN}"/>{"".join(backpanel)}</g>')]
save_all(A, svg, vbw, vbh, None, rec, md, GREEN, pa)
print(A.out)
