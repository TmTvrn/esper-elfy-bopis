from hang import text, wrap, ink_for, f


def face_front(name='face.png', mode='slice'):
    def fn(A, W, H, box, flood, ink):
        el, _ = A.img(name, box, mode)
        return el
    return fn


def base_label(fn_top):
    def fn(A, W, H, _box, flood, ink, copy, prov):
        out = [fn_top(A, W, H)]
        fs = 3.0
        lines = wrap(copy, int((W - 12) / (fs * 0.55)))
        y = H - 7 - fs * 1.32 * (len(lines) - 1) - 8
        out.append(text(lines, W / 2, y, fs, ink, 500, True, tid='copy'))
        out.append(text([prov], W / 2, H - 5, 2.1, ink, 600))
        return ''.join(out)
    return fn


# ---------------- Odd Orchid: crescent mark + vector folded sweaters, textile palette
OO = {'black': '#151017', 'pink': '#f2a9c4', 'cobalt': '#2b4fbf', 'ivory': '#f1e8d6', 'plum': '#6b1f6e', 'rib': '#203e9a'}


def sweater(x, y, w, h, col, rib, heart=None):
    """A folded sweater seen from above: body block, folded-in sleeves, ribbed hem and collar."""
    s = [f'<g>',
         f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{f(h * 0.12)}" fill="{col}"/>',
         f'<rect x="{f(x)}" y="{f(y + h * 0.78)}" width="{f(w)}" height="{f(h * 0.22)}" rx="{f(h * 0.1)}" fill="{rib}"/>']
    for i in range(1, int(w / 2.2)):
        xx = x + i * 2.2
        s.append(f'<line x1="{f(xx)}" y1="{f(y + h * 0.8)}" x2="{f(xx)}" y2="{f(y + h * 0.98)}" stroke="{col}" stroke-width="0.5" opacity="0.6"/>')
    s.append(f'<path d="M{f(x + w * 0.36)} {f(y)} Q{f(x + w / 2)} {f(y + h * 0.28)} {f(x + w * 0.64)} {f(y)}" fill="none" stroke="{rib}" stroke-width="{f(h * 0.08)}"/>')
    s.append(f'<line x1="{f(x + w * 0.18)}" y1="{f(y + h * 0.1)}" x2="{f(x + w * 0.18)}" y2="{f(y + h * 0.74)}" stroke="{rib}" stroke-width="0.4" opacity="0.7"/>')
    s.append(f'<line x1="{f(x + w * 0.82)}" y1="{f(y + h * 0.1)}" x2="{f(x + w * 0.82)}" y2="{f(y + h * 0.74)}" stroke="{rib}" stroke-width="0.4" opacity="0.7"/>')
    if heart:
        cx, cy, r = x + w / 2, y + h * 0.42, h * 0.13
        s.append(f'<path d="M{f(cx)} {f(cy + r * 1.3)} C{f(cx - r * 2.2)} {f(cy - r * 0.2)} {f(cx - r * 0.9)} {f(cy - r * 1.6)} {f(cx)} {f(cy - r * 0.5)} '
                 f'C{f(cx + r * 0.9)} {f(cy - r * 1.6)} {f(cx + r * 2.2)} {f(cy - r * 0.2)} {f(cx)} {f(cy + r * 1.3)} Z" fill="{heart}"/>')
    s.append('</g>')
    return ''.join(s)


def oo_front(A, W, H, box, flood, ink):
    bx, by, bw, bh = box
    out = [f'<rect x="0" y="0" width="{W}" height="{H}" fill="{OO["black"]}"/>']
    el, _ = A.img('mark.png', (bx + 4, by + 1, bw - 8, bh * 0.52), 'meet'); out.append(el)
    py = by + bh * 0.56
    out.append(f'<rect x="3" y="{f(py)}" width="{f(W - 6)}" height="{f(H - py - 3)}" rx="6" fill="{OO["pink"]}"/>')
    sw, sh = W * 0.62, (H - py - 9) / 3.3
    x = (W - sw) / 2
    out.append(sweater(x + 2, py + 3 + 2 * sh * 1.05, sw, sh, OO['ivory'], '#d9cdb4'))
    out.append(sweater(x - 1, py + 3 + sh * 1.05, sw, sh, OO['plum'], '#4e1550'))
    out.append(sweater(x + 1, py + 3, sw, sh, OO['cobalt'], OO['rib'], heart=OO['ivory']))
    return ''.join(out)


# ---------------- Windveil: vortex mark + plaque
def wv_front(A, W, H, box, flood, ink):
    bx, by, bw, bh = box
    out = []
    d = min(bw - 8, bh * 0.68)
    el, _ = A.img('mark.png', (bx + (bw - d) / 2, by + 2, d, d), 'meet'); out.append(el)
    el, _ = A.img('face-2.png', (bx + 6, by + d + 6, bw - 12, bh - d - 10), 'meet'); out.append(el)
    return ''.join(out)


# ---------------- Velvet Zip header card front
def vz_front(A, W, H, box, flood, ink):
    bx, by, bw, bh = box
    out = []
    el, _ = A.img('face-2.png', (bx + 6, by + 1, bw * 0.64, bh - 2), 'meet'); out.append(el)
    el, _ = A.img('mark.png', (bx + bw * 0.70, by + 1, bw * 0.26, bh - 2), 'meet'); out.append(el)
    return ''.join(out)


# ---------------- Ponderosa swing tag (landscape, hole left)
def pd_back(A, W, H, box, flood, ink, copy, prov):
    bx, by, bw, bh = box   # art box is right of the hole zone in front coords; back is mirrored so the hole is on the right
    x0, ww = 4, W - 18 - 6
    out = []
    el, _ = A.img('mark.png', (x0, 4, ww * 0.36, H - 18), 'meet'); out.append(el)
    tx = x0 + ww * 0.4; tw = ww * 0.6
    fs = 3.0
    lines = wrap(copy, int(tw / (fs * 0.55)))
    out.append(text(lines, tx + tw / 2, 14, fs, ink, 500, True, tid='copy'))
    out.append(text([prov], tx + tw / 2, H - 16, 2.1, ink, 600))
    out.append(A.study(tx + tw / 2, H - 14, min(tw - 4, 44)))
    return ''.join(out)


# ---------------- Eclipse Atelier: cloak face plus brand lettering at shelf size
def ec_front(A, W, H, box, flood, ink):
    bx, by, bw, bh = box
    out = []
    el, _ = A.img('face.png', (bx, by, bw, bh - 26), 'meet'); out.append(el)
    el, _ = A.type((bx + 4, by + bh - 25, bw - 8, 23)); out.append(el)
    return ''.join(out)


# ---------------- wrap band (Root & Rising)
def rr_band(A, L, H, Lf, flood, ink, copy, prov):
    out = []
    circ = 503.0
    fx = (circ - Lf) / 2
    out.append(f'<rect x="{f(fx)}" y="0" width="{f(Lf)}" height="{H}" fill="#efe6d2"/>')
    el, _ = A.img('face.png', (fx + 4, 4, Lf - 8, H - 8), 'meet'); out.append(el)
    # left and right of the front: lettering, mark, copy (seam at back, glue overlap at right end)
    el, _ = A.type((fx - 128, 10, 118, 40)); out.append(el)
    el, _ = A.img('mark.png', (fx - 100, 54, 60, 40), 'meet'); out.append(el)
    rx = fx + Lf + 10
    fs = 3.4
    lines = wrap(copy, int(118 / (fs * 0.55)))
    out.append(text(lines, rx + 59, 22, fs, ink, 500, True, tid='copy'))
    out.append(text([prov], rx + 59, H - 18, 2.3, ink, 600))
    out.append(A.study(rx + 59, H - 15, 46))
    out.append(f'<rect x="{f(circ)}" y="0" width="{f(L - circ)}" height="{H}" fill="#ffffff" opacity="0.0"/>')
    return ''.join(out)


CFG = [
 dict(job='gear/pogoform-play-furniture', kind='base label', W=180, H=128, spec='loose 1800x600x900',
      why='Loose soft furniture: a self-adhesive base label under the pouf carries the sign art and the line.',
      front=base_label(lambda A, W, H: A.img('face.png', (0, 0, W, W * 756 / 1344), 'slice')[0]),
      copy='Six soft pieces go from sofa to hideout: the bolsters hold the arch and the wedge ramps inside.',
      copy_src='pogoform-play-furniture_master.txt (Neon, codex/vendor-production@3fc7db0): sofa set rebuilt as a hideout; bolsters support the arch, wedge ramps into the opening'),
 dict(job='gear/basement-ufo-star-jacket', kind='hang tag', W=64, H=100, spec='hang 600x1000x100',
      why='Hanging jacket: die-cut hang tag on the cuff, face poster on the front.',
      front=face_front(), back_mark='face-2.png', back_mark_h=18, back_type_h=10,
      copy='A reversible cropped jacket for nights at the space boutique, one violet star glowing in its saucer.',
      copy_src='astra/production/series/gear/basement-ufo-star-jacket.txt: reversible cropped jacket, space boutique, violet star in the saucer dome'),
 dict(job='gear/cloudberry-rain-loop-cape', kind='hang tag', W=64, H=100, spec='hang 600x1100x100',
      why='Hanging cape: die-cut hang tag, face poster on the front.',
      front=face_front(), back_mark='face-2.png', back_mark_h=18, back_type_h=10,
      copy='A listening loop cape with a big teal hood, made for laughing upward into the first rain.',
      copy_src='astra/production/series/gear/cloudberry-rain-loop-cape.txt: rain cape, large teal hood, laughing upward tilt'),
 dict(job='retail/bohemian-blends-hangtag', kind='hang tag', W=56, H=98, spec='hang 500x900x80',
      why='The face is the brand hang tag itself; re-cut as our die with hole and string slot above the art.',
      front=face_front(), back_type_h=14,
      copy='Two oval listening loops with tangerine edges hide in the slanting folds of a damson wrap.',
      copy_src='astra/production/series/retail/bohemian-blends-hangtag.txt: two oval listening-loop apertures with tangerine overcasting in a damson wrap'),
 dict(job='retail/odd-orchid-apparel', kind='swing tag', W=70, H=112, spec='loose 2400x3000x50',
      why='Loose knitwear: swing tag. The portrait panel is held from runtime, so the front uses the crescent mark and vector folded sweaters only.',
      front=oo_front, flood=OO['pink'], ink='#151017', back_type_h=16, band=OO['black'], held=['face.png', 'face-2.png'],
      copy='Two friends in matching knits; a heart-shaped opening and a split collar fit neatly around a tiny chime.',
      copy_src='odd-orchid-apparel_master.txt (Neon, codex/vendor-production@3fc7db0): cobalt ribbed sweater, heart-shaped opening, split collar around the chime',
      notes='face.png and face-2.png are not used (portrait panel held from runtime); sweaters are vector shapes in cobalt, ivory, plum and pink from the prompt palette'),
 dict(job='retail/velvet-zip-letter-pockets', kind='header card', W=110, H=60, spec='hang 500x900x80',
      why='Small letter pockets sold bagged: folded header card with a euro slot over the bag top.',
      front=vz_front, back_type_h=12,
      copy='Initial pockets for your own letter, lined up beside one oversized magenta zip.',
      copy_src='astra/production/series/retail/velvet-zip-letter-pockets.txt: initial pockets on the mounting board, one oversized magenta zip'),
 dict(job='retail/velvet-comet-orbit-pouch', kind='hang tag', W=64, H=100, spec='hang 200x300x40',
      why='Hanging purse: die-cut hang tag, display-card face on the front.',
      front=face_front(), back_mark='face-2.png', back_mark_h=16, back_type_h=10,
      copy='A little rounded purse with a secret orbit pocket and a star-shaped pull.',
      copy_src='astra/production/series/retail/velvet-comet-orbit-pouch.txt: luxurious little purse with a secret, star-shaped terminal'),
 dict(job='toys/loopie-charm-stand', kind='base label', W=120, H=74, spec='loose 300x400x200',
      why='Loose display stand: base label under the stand with the Loopie script and the line.',
      front=base_label(lambda A, W, H: A.img('mark.png', (8, 6, W - 16, 34), 'meet')[0]),
      copy='Clip a charm to the curling L and let the links swing in honey, lilac and pool blue.',
      copy_src='astra/production/series/toys/loopie-charm-stand.txt: rosy clip curling at the L, honey orange, lilac and pool-blue strokes'),
 dict(job='retail/root-rising-grove', kind='wrap band', W=518, H=100, circ=503, front_w=96, spec='loose 500x500x1400 (rolled rug)',
      prov='518 × 100 mm band on a 160 mm roll', flood='#6f6a3c',
      why='Rolled rug: printed wrap band round the roll, sign panel on the front zone.',
      front=rr_band,
      copy='A reversible rug that doubles as a path game: follow a branching root to its matching leaf.',
      copy_src='root-rising-grove_master.txt (Neon, codex/vendor-production@3fc7db0): reversible rug doubles as a path game; follow a branching root to its matching leaf'),
 dict(job='retail/windveil-makers', kind='hang tag', W=60, H=112, spec='hang 200x480x40', flood='#202429',
      why='Folding fan in a sleeve, hung: hang tag with the vortex mark and plaque; the fan face goes on the back.',
      front=wv_front, back_mark='face.png', back_mark_h=30, back_type_h=10,
      copy='Open the dark pleats all the way and a turquoise vortex appears at full spread.',
      copy_src='windveil-makers_master.txt (Neon, codex/vendor-production@3fc7db0): pleated charcoal fabric, turquoise vortex only at full spread'),
 dict(job='retail/eclipse-atelier-grove', kind='hang tag', W=60, H=130, spec='hang 600x1100x100', flood='#121214',
      why='Hanging cloak: tall hang tag, cloak face on the front with the ECLIPSE ATELIER lettering below it so the brand reads at shelf size.',
      front=ec_front, back_mark='face-2.png', back_mark_h=9, back_type_h=10,
      copy='An ivory hooded cloak with a sweeping bell hem, hung on a slender open crescent.',
      copy_src='astra/production/series/retail/eclipse-atelier-grove.txt: ivory hooded cloak, asymmetric bell hem, open crescent hanger'),
 dict(job='gear/ponderosa-trail-ride', kind='swing tag', W=138, H=80, hole_side='left', hole_zone=18, spec='loose 1500x900x500',
      why='Loose trail cycle: landscape swing tag on the handlebar, hole on the left; the 3:2 sign art fills a 120 x 80 mm field right of an 18 mm hole zone, so the LOOPWOOD crest stays whole and 8.5 mm or more from the hole edge. LOOPWOOD BIKE WORKS is the BOPIS vendor name from this job type.svg (the reference brand is not used).',
      front=face_front(), back=pd_back,
      copy='A child-size trail cycle from Loopwood Bike Works, made to roll beneath a tree with no leaves.',
      copy_src='astra/production/series/gear/ponderosa-trail-ride.txt: child-size alien trail cycle, extraterrestrial tree with no leaves'),
 dict(job='gear/ravine-club-trail-pack', kind='hang tag', W=64, H=100, spec='hang 350x450x150',
      why='Hanging daypack: die-cut hang tag on the top loop, face poster on the front.',
      front=face_front(), back_type_h=14,
      copy='A canyon daypack where one bright blue zipper runs like a river through stepped banks.',
      copy_src='astra/production/series/gear/ravine-club-trail-pack.txt: blue zipper meanders like a river across stepped canyon panels'),
]
