#!/usr/bin/env python3
"""N7-C jobs (treats and sweets). Run: python jobs_n7c.py <job> [...]. See kit.py for path settings."""
import sys, os, json, math
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit as K

STATUS = []

def finish(job, form, notes, extra_faces=()):
    files = [('face.png', 'face')] + [(f, 'face') for f in extra_faces] + [('mark.png', 'logo')]
    if os.path.exists(job.out + 'mark-small.png'): files.append(('mark-small.png', 'logo'))
    K.game(job, files)
    bad = K.check_no_scratch(job)
    STATUS.append((job.id, 'ready' if not bad else 'partial', ','.join(sorted(set(job.outputs))), form, notes + (f' SCRATCH: {bad}' if bad else '')))

# ------------------------------------------------------------------ Ghost Cream (cup)
def ghost_cream(job):
    top = (558, 636, 237, 7); bot = (556, 1132, 180, 32)
    face, geo = K.frustum_unwrap(job.src, top, bot, theta=70)
    job.save('face.png', face, {'kind': 'face', 'face': 'printed cup wall, front 140 degrees unwrapped from rim to base',
                               'method': 'frustum unwrap (per-row arcsine sampling between rim and base ellipses)', 'geometry': geo,
                               'alpha': {'present': False}})
    m = K.ink(face[..., :3], 'darklocal', 40, 120, colour=(26, 24, 30)); m = K.trim(K.specks(m, 0.0004))
    job.save('mark.png', m, {'kind': 'mark', 'face': 'printed ghost outline, face dots and stacked Ghost Cream wordmark (ink only)',
                             'method': 'ink alpha from the unwrapped face relative to a 41 px dilated background (removes cup shading), ramp 40..120 of 255, ink recoloured #1a181e'})
    # small label: the ghost alone reads better than the full lockup at one facing
    h = m.shape[0]
    tp = K.lettering(job, {'font': 'Inter Display', 'weight': 800, 'case': 'as-is', 'fill': '#1a181e', 'tracking': -0.01,
                           'lines': [{'text': 'Ghost', 'size': 120}, {'text': 'Cream', 'size': 120, 'gap': 6}],
                           'notes': 'Heavy friendly grotesk, two stacked lines, black on the white cup, as printed.'})
    K.proof(job, tp)
    K.flat(job, dict(template='label', form='cup wrap (paper sleeve printed on a tapered cup)',
        dims={'circ': 620, 'h': 250}, real={'rim diameter': 90, 'base diameter': 68, 'printed wall height': 100, 'mean circumference': 248},
        front='face.png', front_mm=241, flood='#f5f2f4', ink='#1a181e',
        usage='game art only (rectangular wrap on tapered mesh); a physical sheet needs an arc sector',
        copy='Swirled fresh at the Melt House counter. The cup prints the ghost; the soft serve finishes its head.',
        panels={'left': [('mark', lambda uw, uh, s: (s, uh * 0.25, uw * 0.55, uh * 0.5))],
                'right': [('copy', lambda uw, uh, s: uh * 0.32, 9.5, (0.36, 0.96)), ('study', (0.36, 0.96))]},
        note='The cup tapers (rim 90, base 68 real), so the true print flat is an arc sector. Astra (issue #1, 23:21): use this rectangle on the '
             'live tapered mesh, mapping the same angle around each radius, so u is angle (0..360 degrees, seam at the back between BACK halves) '
             'and v runs rim to base. The ghost arc spans 140 degrees centred on FRONT at its measured aspect, so the face stays round near the '
             'centre. Game art only; a physical sheet would need the sector.'))
    finish(job, 'cup wrap', 'Cup wall unwrapped (140°). Mark = ghost + wordmark ink. Embossed napkin ghost not extracted (blind emboss, no ink). Flat = label wrap at mean circumference.')

# ------------------------------------------------------------------ Petalwhip (jar + lid)
def petalwhip(job):
    jar = [(470, 352), (560, 346), (735, 344), (910, 346), (1000, 352), (1008, 470), (1100, 580), (1145, 790), (1110, 975), (990, 1032), (770, 1012), (560, 1032),
           (425, 1020), (398, 950), (418, 800), (428, 600), (440, 495), (465, 465)]
    pm = np.zeros(job.src.shape[:2], np.uint8); cv2.fillPoly(pm, [np.int32(jar)], 255, cv2.LINE_AA)
    A = cv2.GaussianBlur(pm.astype(np.float32) / 255, (0, 0), 1.0)
    face = K.trim(np.dstack([job.src, (A * 255).astype(np.uint8)]), 2)
    job.save('face.png', face, {'kind': 'face', 'face': 'three-lobed glass jar front with the white screen print, die-cut silhouette',
                               'method': 'hand-traced silhouette polygon (glass edges defeat colour keying), 1 px feather; frontal view kept (the lobed body is not a cylinder)',
                               'seed_polygon': jar, 'alpha': {'present': True}})
    lid = [(62, 860), (66, 690), (110, 590), (180, 500), (265, 458), (345, 462), (420, 530), (432, 620), (418, 760), (380, 880),
           (300, 975), (210, 1002), (120, 990)]
    LA = K.grabcut_poly(job.src, lid, band=8)
    cs, _ = cv2.findContours((LA > 0.5).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    el = cv2.fitEllipse(max(cs, key=cv2.contourArea))
    lidf = K.ellipse_rectify(job.src, LA, el[0], el[1], el[2], out=512)
    job.save('face-2.png', lidf, {'kind': 'face', 'face': 'milk-white cap, underside with the folded scoop and magenta hinge, ellipse rectified to a circle',
                                 'method': 'grabCut lid mask, cv2.fitEllipse, affine ellipse-to-circle', 'ellipse': [list(el[0]), list(el[1]), el[2]]})
    x0, y0, x1, y1 = 420, 528, 1078, 938
    crop = job.src[y0:y1, x0:x1]
    m = K.ink(crop, 'chan:g', 130, 205, colour=(255, 255, 255))
    keep = np.zeros(m.shape[:2], np.uint8)
    cv2.fillPoly(keep, [np.int32([(430, 655), (560, 598), (680, 530), (775, 530), (880, 598), (1075, 660), (1075, 935), (425, 935)]) - [x0, y0]], 255)
    m[..., 3] = (m[..., 3].astype(np.float32) * keep / 255).astype(np.uint8); m = K.trim(K.specks(m, 0.0006))
    job.save('mark.png', m, {'kind': 'mark', 'face': 'white screen print: three branching petals and the Petalwhip wordmark',
                             'crop_rect_xyxy': [x0, y0, x1, y1], 'method': 'ink alpha from the green channel (white print high, pink mousse low), ramp 130..205, recoloured white'})
    w0, wy0, w1, wy1 = 425, 775, 1040, 935
    wm = K.ink(job.src[wy0:wy1, w0:w1], 'chan:g', 130, 205, colour=(255, 255, 255)); wm = K.trim(K.specks(wm, 0.002))
    job.save('mark-small.png', wm, {'kind': 'mark-small', 'face': 'Petalwhip wordmark alone, for one-facing shelf labels (the petals thin out below 96 px)',
                                    'crop_rect_xyxy': [w0, wy0, w1, wy1], 'method': 'ink alpha from the green channel, ramp 130..205'})
    tp = K.lettering(job, {'font': 'Caladea', 'weight': 700, 'italic': True, 'case': 'as-is', 'fill': '#ffffff', 'tracking': 0.0,
                           'background': '#ef6b95',
                           'lines': [{'text': 'Petalwhip', 'size': 130}],
                           'notes': 'Bold retro curvilinear white on pink; Caladea Bold Italic stands in for the custom script.'})
    K.proof(job, tp)
    K.flat(job, dict(template='label', form='screen-print wrap on a three-lobed glass jar',
        dims={'circ': 760, 'h': 150}, real={'jar width': 110, 'jar height': 85, 'print band height': 60, 'body girth': 304},
        front='mark.png', front_mm=210, flood='#ef6b95', ink='#ffffff', mark='mark-small.png',
        copy='Whipped blossom mousse. Lift the cap: a folded scoop clips inside, ready at the stall.',
        panels={'left': [('image', 'face-2.png', 'contain', lambda uw, uh, s: (uw * 0.2, s, uw * 0.6, uh - 2 * s))],
                'right': [('copy', lambda uw, uh, s: uh * 0.3, 9.5), ('study',)],
                'back_a': [('mark', lambda uw, uh, s: (s, uh * 0.3, uw - 2 * s, uh * 0.4))]},
        note='The print is white ink on clear glass; the flood stands in for the pink mousse seen through it. The jar is three-lobed, '
             'so the wrap girth is an estimate. The cap underside (face-2) is shown on LEFT as a reference only; it is a separate moulded part.'))
    finish(job, 'jar print wrap + cap disc', 'Jar die-cut front, cap underside rectified (face-2). Print mark is fine at 96 px; '
           'mark-small = wordmark only. Earth note: the petal print is branching leaf-like; master as delivered.', extra_faces=('face-2.png',))

# ------------------------------------------------------------------ Solarchew (pouch pair)
def solarchew(job):
    left = [(60, 252), (594, 252), (601, 285), (598, 330), (586, 372), (576, 700), (566, 1000), (556, 1046), (300, 1052), (46, 1046), (52, 1000), (56, 700), (55, 372), (52, 330), (52, 285)]
    A = K.grabcut_poly(job.src, left, band=5)
    face = K.trim(np.dstack([job.src, (A * 255).astype(np.uint8)]), 2)
    job.save('face.png', face, {'kind': 'face', 'face': 'sealed pouch front: sleepy tear strip, split sun and Solarchew band, die-cut silhouette',
                               'method': 'polygon-seeded grabCut', 'seed_polygon': left, 'alpha': {'present': True}})
    right = [(645, 122), (1150, 120), (1152, 330), (1168, 360), (1166, 700), (1168, 960), (1090, 965), (1000, 1010), (900, 1030),
             (800, 1045), (625, 1045), (628, 700), (632, 360), (650, 330)]
    A2 = K.grabcut_poly(job.src, right, band=8)
    f2 = K.trim(np.dstack([job.src, (A2 * 255).astype(np.uint8)]), 2)
    job.save('face-2.png', f2, {'kind': 'face', 'face': 'opened pouch: gold interior fold with three wide-awake eyes, awake sun',
                               'method': 'polygon-seeded grabCut; the bottom-right corner is cut where the sugar cubes sit in front',
                               'seed_polygon': right, 'alpha': {'present': True}})
    x0, y0, x1, y1 = 98, 802, 548, 992
    m = K.ink(job.src[y0:y1, x0:x1], 'chan:g', 80, 170, colour=(251, 241, 223)); m = K.trim(K.specks(m, 0.002))
    job.save('mark.png', m, {'kind': 'mark', 'face': 'ivory Solarchew brush wordmark with swoosh', 'crop_rect_xyxy': [x0, y0, x1, y1],
                             'method': 'ink alpha from the green channel (ivory high, hot pink low), ramp 80..170, recoloured ivory #fbf1df'})
    sx0, sy0, sx1, sy1 = 95, 378, 548, 726
    sun = K.ink(job.src[sy0:sy1, sx0:sx1], 'sat', 70, 150); sun = K.trim(K.specks(sun, 0.0008))
    job.save('mark-2.png', sun, {'kind': 'mark', 'face': 'sleepy split sun with wiggly rays', 'crop_rect_xyxy': [sx0, sy0, sx1, sy1],
                                 'method': 'ink alpha from HSV saturation (inks saturated, paper near grey), ramp 70..150'})
    tp = K.lettering(job, {'font': 'Inter Display', 'weight': 900, 'italic': True, 'case': 'as-is', 'fill': '#fbf1df', 'tracking': -0.01,
                           'background': '#e0196e', 'lines': [{'text': 'Solarchew', 'size': 140}],
                           'notes': 'Chunky ivory brush letters on hot pink; Inter Display Black Italic stands in for the brush face.'})
    K.proof(job, tp)
    K.flat(job, dict(template='pouch', form='stand-up zip pouch with tear strip',
        dims={'w': 270, 'h': 360, 'd': 90}, real={'pouch width': 108, 'pouch height': 144, 'gusset (open)': 36},
        flood='#e0196e', ink='#fbf1df',
        copy='Tear the strip to wake the sun. Sugar-dusted jewel cubes inside.',
        panels={'front': [('image', 'face.png', 'contain')],
                'back': [('mark', lambda uw, uh, s: (s, s + uh * 0.05, uw - 2 * s, uh * 0.3)),
                         ('copy', lambda uw, uh, s: uh * 0.5, 13), ('study',)],
                'bottom': [('image', 'mark-2.png', 'contain', lambda uw, uh, s: (uw * 0.3, s, uw * 0.4, uh - 2 * s))]},
        note='The opened state (face-2, gold interior fold) is a second texture for the open pack, not part of this flat.'))
    finish(job, 'stand-up pouch (sealed + opened faces)', 'Two pouch faces (sealed, opened). Marks: wordmark (mark) and sleepy sun (mark-2). '
           'Background shelf holds small alien toys, outside both crops.', extra_faces=('face-2.png',))

# ------------------------------------------------------------------ Cap Fizz (bottle label)
def cap_fizz(job):
    top = (562, 628, 163, -14); bot = (562, 1090, 166, 10)
    face, geo = K.frustum_unwrap(job.src, top, bot, theta=72)
    rgb = face[..., :3]
    sm = cv2.GaussianBlur(rgb, (0, 0), 2.5).astype(int)
    cream = (sm[..., 1] > 135) & (sm[..., 2] > 70)
    cream = cv2.morphologyEx(cream.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(cream)
    lbl = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    inv = (1 - lbl).astype(np.uint8); n2, lab2 = cv2.connectedComponents(inv)
    border = set(np.unique(np.concatenate([lab2[0], lab2[-1], lab2[:, 0], lab2[:, -1]]))) - {0}
    holes = (inv > 0) & ~np.isin(lab2, list(border))
    A = ((lbl > 0) | holes).astype(np.float32); A = cv2.GaussianBlur(A, (0, 0), 0.8)
    face[..., 3] = (A * 255).astype(np.uint8); face = K.trim(face, 2)
    job.save('face.png', face, {'kind': 'face', 'face': 'scalloped cotton label, 144 degrees of the bottle unwrapped, die-cut',
                               'method': 'cylinder unwrap between the label top and bottom ellipses, alpha = largest cream component with enclosed print filled',
                               'geometry': geo, 'alpha': {'present': True}})
    m = K.ink(face[..., :3], 'darklocal', 70, 170, colour=(62, 36, 22)); m[..., 3] = (m[..., 3] * (face[..., 3] > 200)).astype(np.uint8)
    m = K.trim(K.specks(m, 0.0004))
    job.save('mark.png', m, {'kind': 'mark', 'face': 'stippled woodcut floating cap, bubbles and the stacked Cap Fizz wordmark (umber ink only)',
                             'method': 'ink alpha relative to a 41 px dilated background on the unwrapped label, ramp 70..170, recoloured umber #3e2416'})
    tp = K.lettering(job, {'font': 'Caladea', 'weight': 700, 'case': 'as-is', 'fill': '#3e2416', 'background': '#efe3c8', 'tracking': -0.01,
                           'lines': [{'text': 'Cap', 'size': 130}, {'text': 'Fizz', 'size': 130, 'gap': 4}],
                           'notes': 'Chunky hand-inked 1970s storybook letters in dark umber; Caladea Bold stands in for the custom face.'})
    K.proof(job, tp)
    K.flat(job, dict(template='label', form='scalloped bottle label wrap',
        dims={'circ': 510, 'h': 190}, real={'bottle diameter': 65, 'label height': 76, 'circumference': 204},
        front='face.png', front_mm=204, flood='#efe3c8', ink='#3e2416',
        copy='Bottled at the underground soda garden, where the cap floats free. Serve chilled.',
        panels={'right': [('copy', lambda uw, uh, s: uh * 0.3, 9.5, (0.38, 0.96)), ('study', (0.38, 0.96))],
                'left': [('mark', lambda uw, uh, s: (s, uh * 0.15, uw * 0.6, uh * 0.7))]},
        note='The label face is die-cut with scalloped top and bottom edges; the rectangular wrap is the print area. The face spans 144 degrees, '
             'centred on FRONT. Background organisms in the master look like Earth toadstools (the prompt excluded them); none are in this crop.'))
    finish(job, 'bottle label wrap', 'Scalloped label unwrapped with die-cut alpha; condensation drops are baked into the print. '
           'Earth note: the floating tea organisms read as toadstools, outside the crop.')

# ------------------------------------------------------------------ Veinlight (book box)
def veinlight(job):
    q1 = [(38, 209), (703, 147), (775, 848), (112, 937)]
    f1 = K.quad_warp(job.src, np.ones(job.src.shape[:2], np.float32), q1)
    job.save('face.png', f1, {'kind': 'face', 'face': 'inside left cover: aubergine board, blind-pressed contours, gold Veinlight with four raised veins',
                             'method': 'perspective warp of the four cover corners', 'crop_quad_tl_tr_br_bl': q1, 'alpha': {'present': False}})
    q2 = [(722, 150), (1395, 58), (1500, 762), (800, 850)]
    f2 = K.quad_warp(job.src, np.ones(job.src.shape[:2], np.float32), q2)
    job.save('face-2.png', f2, {'kind': 'face', 'face': 'right-hand velvet insert with four veined chocolate shells, 2 by 2',
                               'method': 'perspective warp of the insert corners', 'crop_quad_tl_tr_br_bl': q2})
    h, w = f1.shape[:2]
    x0, y0, x1, y1 = int(w * 0.22), int(h * 0.30), int(w * 0.78), int(h * 0.60)
    crop = f1[y0:y1, x0:x1, :3]
    m = K.ink(crop, 'chan:g', 70, 112); m = K.trim(K.specks(m, 0.0005))
    job.save('mark.png', m, {'kind': 'mark', 'face': 'gold branching-serif Veinlight wordmark with the start of the veins',
                             'crop_rect_xyxy_on_face': [x0, y0, x1, y1], 'method': 'ink alpha from the green channel (gold high, aubergine low), ramp 70..112'})
    tp = K.lettering(job, {'font': 'Caladea', 'weight': 400, 'case': 'as-is', 'fill': '#d9a650', 'background': '#3d1d26', 'tracking': 0.04,
                           'lines': [{'text': 'Veinlight', 'size': 130}],
                           'notes': 'Tall delicate gold serif on aubergine; Caladea Regular stands in for the branching serif.'})
    import io, cairosvg
    ms = np.array(Image.open(io.BytesIO(cairosvg.svg2png(url=job.out + 'type-outlined.svg', output_height=200))).convert('RGBA'))
    job.save('mark-small.png', ms, {'kind': 'mark-small', 'face': 'small-label lockup: gold Veinlight on an aubergine plate, from type-outlined.svg',
                                    'method': 'cairosvg render of type-outlined.svg at 200 px high; the printed gold wordmark is too low-contrast at one facing (96 px)'})
    K.proof(job, tp)
    K.flat(job, dict(template='carton', form='hinged book box (carton stand-in)',
        dims={'w': 400, 'h': 440, 'd': 100}, real={'box width': 160, 'box height': 176, 'box depth (closed)': 40},
        flood='#3d1d26', ink='#e6c48a',
        copy='Four shells, four gold veins. Open the book and follow the light.',
        panels={'front': [('image', 'face.png', 'cover')],
                'back': [('image', 'face-2.png', 'contain', lambda uw, uh, s: (s, s, uw - 2 * s, uh * 0.55)),
                         ('copy', lambda uw, uh, s: uh * 0.68, 16), ('study',)],
                'left': [('type', lambda uw, uh, s: (s, uh * 0.3, uw - 2 * s, uh * 0.4))],
                'right': [('type', lambda uw, uh, s: (s, uh * 0.3, uw - 2 * s, uh * 0.4))],
                'top': [('image', 'mark-small.png', 'contain', lambda uw, uh, s: (s, s, uw - 2 * s, uh - 2 * s))]},
        note='The master shows the box open, so the outer cover is unknown. FRONT carries the inside-cover art as the provisional shelf face, and '
             'BACK shows the insert. A hinged book box is not a tuck carton; the carton dieline stands in for the runtime box until Astra picks the structure.',
        flags=['structure-stand-in: hinged book box shown as a tuck carton']))
    finish(job, 'book box (carton stand-in)', 'Inside cover (face) and insert (face-2) warped flat. '
           'Printed gold wordmark is weak at 96 px, so mark-small.png is a lockup plate from type.svg. Earth note: the V carries a small twig-like branch above it.', extra_faces=('face-2.png',))

JOBS = {'retail/ghost-cream-kiosk': (ghost_cream, 'Ghost Cream'), 'retail/petalfast-kiosk': (petalwhip, 'Petalwhip'),
        'retail/solarchew-kiosk': (solarchew, 'Solarchew'),
        'retail/mycobucha-kiosk': (cap_fizz, 'Cap Fizz'), 'retail/sweet-mycelia-kiosk': (veinlight, 'Veinlight')}

if __name__ == '__main__':
    for j in sys.argv[1:]:
        fn, brand = JOBS[j]
        job = K.Job(j, {'brand': brand}); fn(job)
        print('\t'.join(STATUS[-1]))
    st = os.path.join(K.VP, 'derivatives/faces/_status/N7-C.tsv')
    old = {}
    if os.path.exists(st):
        for l in open(st).read().splitlines()[1:]:
            old[l.split('\t')[0]] = l
    for s in STATUS: old[s[0]] = '\t'.join(s)
    open(st, 'w').write('job\tstatus\toutputs\tform\tnotes\n' + '\n'.join(old[k] for k in sorted(old)) + '\n')
