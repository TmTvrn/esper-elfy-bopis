# --- provenance paths (added by the provenance audit) -------------------------------------------
# This script first ran from a session scratchpad. Paths now resolve from the environment:
#   VP_MASTERS  checkout holding the masters (codex/vendor-production @ 3fc7db0; default: this repo)
#   VP_QUEUE    vendor queue JSON (default: <repo>/coordination/vendor/queue/queue.json)
#   VP_SCRATCH  working folder for intermediates (default: <vendor-production>/_scratch, untracked)
import os as _os, sys as _sys
from pathlib import Path as _Path
def _repo_root():
    p = _os.path.dirname(_os.path.abspath(__file__))
    while p != _os.path.dirname(p) and not _os.path.exists(_os.path.join(p, '.git')):
        p = _os.path.dirname(p)
    return p
_VP = _os.path.join(_repo_root(), 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production')
_MASTERS = _os.environ.get('VP_MASTERS', _repo_root())
_QUEUE = _os.environ.get('VP_QUEUE', _os.path.join(_repo_root(), 'coordination/vendor/queue/queue.json'))
_SCR = _os.environ.get('VP_SCRATCH', _os.path.join(_VP, '_scratch'))
# -------------------------------------------------------------------------------------------------
import sys
sys.path.insert(0, (_SCR + '/w11'))
from w11 import *

IDS = ['studies/mikes-hidden-workshop', 'gear/turbo-fern-identity', 'retail/jelly-milk-queue-board', 'retail/jelly-milk-side-menu',
       'retail/melt-house-counter', 'retail/sprout-riot-menu', 'retail/rh-hvac-access-panel', 'retail/power-pros-dock',
       'retail/vitra-floor-track-tiles', 'studies/gritvow-plate', 'studies/gritvow-sweepvolt', 'studies/finish-bloblight',
       'studies/finish-bubble-gel', 'studies/finish-cobalt-glaze', 'studies/finish-double-slime', 'studies/finish-glow-fangs',
       'studies/finish-iridescent-serif', 'studies/finish-liquid-chrome', 'studies/finish-orange-blue-flock', 'studies/finish-packed-beads',
       'studies/finish-rainbow-panels', 'studies/finish-red-lacquer', 'studies/finish-ruby-gummy']
MINE.extend(i.replace('/', '__') for i in IDS)
STATUS = {}

def run(jobid, fn):
    master, mim = load_master(jobid)
    face, mark, typ, status, outs, note = fn(jobid, master, mim)
    proof(jobid, master, face, mark, typ)
    fp = Image.open(face)
    STATUS[jobid] = (status, ' '.join(outs + ['proof.jpg']), f'{fp.width}x{fp.height}', note)
    print(jobid, status, note)

JELLY = '#f5e9d8'
def j_mikes(j, m, im):
    f = swatch(j, im, (962, 330, 1122, 590), 'face.png', m, 'charcoal leaning-slab faux rock of the arch (right jamb, below the lamp)')
    tile_preview(f)
    d = jd(j); (d / 'notes.md').write_text('# studies/mikes-hidden-workshop\n\nEnvironment study with no lettering or emblem by design (the prompt forbids lettering on the entrance), so there is no mark.png or type.svg. face.png is a 128x256 seamless swatch of the charcoal rock cladding, cropped from the right jamb below the lamp. The glass display case was not extracted: it is oblique and holds tiny figures. The background aisle shows store shelves and a collectible, so do not reuse the master crop beyond the rock.\n')
    return f, None, None, 'partial', ['face.png', 'notes.md'], 'Rock cladding swatch 128x256 (tileable); no lettering or emblem on this entrance by design'

def j_turbo(j, m, im):
    ys, xs = np.nonzero(im.max(2) > 40)
    r = tuple(int(v) for v in (max(xs.min() - 24, 0), max(ys.min() - 24, 0), min(xs.max() + 24, im.shape[1]), min(ys.max() + 24, im.shape[0])))
    f = whole(j, im, m, r, 'flat logo artwork on uniform black, cropped to the logo plus 24 px; identity warp')
    mk = chromamark(j, im, m, 'Die-cut badge silhouette.')
    t = lettering(j, spec(j, 'turbo-shift', 'Leaning chartreuse Turbo over connected turquoise Shift, black outline, as the master. Queue title Speed badge trial is the study name.',
        [L('Turbo', 140, '#d7f01c', weight=900, italic=True, outline={'color': '#0b0b0b', 'width': 10}),
         L('Shift', 120, '#2fd3e6', weight=900, italic=True, outline={'color': '#0b0b0b', 'width': 10})],
        badge={'shape': 'pill', 'fill': '#101012', 'stroke': '#ff2e9a', 'stroke_width': 5}), m, im)
    return f, mk, t, 'ready', ['face.png', 'mark.png', 'type.svg', 'type-outlined.svg'], 'Logo panel on black; mark chroma-keyed die-cut badge; type Turbo / Shift'

def j_jqueue(j, m, im):
    f = whole(j, im, m, note='full-bleed 2:3 sandwich-board print face, square to camera; identity warp')
    mk = grabmark(j, im, m, (36, 56, 830, 446), 'Jellymilk logo with splash, coil and pod.')
    t = lettering(j, jelly_spec(j), m, im)
    return f, mk, t, 'ready', ['face.png', 'mark.png', 'type.svg', 'type-outlined.svg'], 'Full-bleed board face; mark Jellymilk splash logo; type Jellymilk'

def jelly_spec(j, extra_lines=()):
    lines = [{'text': 'Jelly', 'font': 'Inter Display', 'weight': 900, 'size': 130, 'case': 'as-is', 'fill': '#ff3f8e', 'outline': {'color': '#ffffff', 'width': 8}, 'round': 6},
             {'text': 'milk', 'font': 'Inter Display', 'weight': 900, 'size': 110, 'case': 'lower', 'fill': JELLY, 'outline': {'color': '#5a2440', 'width': 6}, 'round': 6}]
    lines += list(extra_lines)
    return spec(j, 'jellymilk', 'Jewel-pink Jelly over opaque cream milk on plum. The master logo is one word, Jellymilk; it is set here on two lines for an editable lockup.', lines,
                badge={'shape': 'rect', 'fill': '#3d1530', 'rx': 22})

def j_jside(j, m, im):
    f = whole(j, im, m, note='flat 3:2 side-menu print, square to camera; identity warp')
    mk = grabmark(j, im, m, (386, 22, 950, 296), 'Jellymilk logo in the plum header.')
    t = lettering(j, jelly_spec(j, [L('Jelly Drink', 46, '#f2e6ec', weight=800), L('Pudding Cup', 46, '#f2e6ec', weight=800)]), m, im)
    return f, mk, t, 'ready', ['face.png', 'mark.png', 'type.svg', 'type-outlined.svg'], 'Side-menu panel; mark Jellymilk; type adds Jelly Drink / Pudding Cup'

def j_melt(j, m, im):
    f = whole(j, im, m, (24, 26, 1318, 731), 'flat 2:1 counter-sign print, cropped inside the cream mat; identity warp')
    mk = grabmark(j, im, m, (334, 92, 1002, 650), 'Scalloped Melt House emblem.', fill=True)
    t = lettering(j, melt_spec(j), m, im)
    return f, mk, t, 'ready', ['face.png', 'mark.png', 'type.svg', 'type-outlined.svg'], 'Counter sign inside mat; mark scalloped emblem; type Melt House / ICE CREAM'

def melt_spec(j):
    return spec(j, 'melt-house', 'Chocolate script Melt House on ivory with the red ICE CREAM plaque line. Script approximated with Caladea bold italic.',
        [L('Melt', 120, '#4a2414', font='Caladea', weight=700, italic=True), L('House', 120, '#4a2414', font='Caladea', weight=700, italic=True),
         L('ICE CREAM', 40, '#c8202a', font='Caladea', weight=700, tracking=0.18, case='upper')],
        badge={'shape': 'roundel', 'fill': '#fbf1dc', 'stroke': '#8fc6d6', 'stroke_width': 6})

def j_sprout(j, m, im):
    f = whole(j, im, m, note='flat 2:1 menu print, edge to edge, square to camera; identity warp')
    mk = grabmark(j, im, m, (58, 32, 666, 384), 'Sprout Riot sticker-collage title.')
    lines = [L('Sprout', 110, '#151515', weight=900, italic=True, outline={'color': '#ff4fa8', 'width': 6}),
             L('RIOT', 90, '#151515', weight=900, tracking=0.2, case='upper', outline={'color': '#f6efe0', 'width': 6}),
             L('PLANT BURGERS', 52, '#f3ead6', weight=800, case='upper', gap=46), L('House Stack   Crunch Double', 38, '#f3ead6', weight=600),
             L('SIDES', 52, '#f3ead6', weight=800, case='upper'), L('Twist Fries   Loaded Twists', 38, '#f3ead6', weight=600),
             L('DRINKS', 52, '#f3ead6', weight=800, case='upper'), L('Cloud Fizz   Blue Pop', 38, '#f3ead6', weight=600)]
    t = lettering(j, spec(j, 'sprout-riot', 'Marker-script Sprout, one-letter-per-scrap RIOT, then the menu rows exactly as the master prints them.', lines,
                         badge={'shape': 'rect', 'fill': '#2a1233', 'rx': 18}, extra={'mark_lines': 2}), m, im)
    return f, mk, t, 'ready', ['face.png', 'mark.png', 'type.svg', 'type-outlined.svg'], 'Full menu face; mark Sprout Riot collage; type title plus all three menu rows'

def j_rh(j, m, im):
    f = quadface(j, im, m, [[648, 267], [872, 287], [875, 615], [650, 597]], note='Filter access door of the air handler, seen from slightly below.')
    rgb, _ = warp(im, [[420, 258], [880, 282], [888, 636], [420, 640]])
    save(np.dstack([rgb, np.full(rgb.shape[:2], 255, np.uint8)]), jd(j) / 'face-2.png')
    prov(j, jd(j) / 'face-2.png', m, im, crop_quad=[[420, 258], [880, 282], [888, 636], [420, 640]], method='front of the air handler (grille plus door) rectified')
    mk = grabmark(j, im, m, (662, 492, 738, 590), 'Small enamel maker plate on the door, about 70 px native.')
    t = lettering(j, spec(j, 'rh-hvac', 'Orange R, blue H over a dark HVAC bar, as the plate. Plate is tiny in the master, so the vector lockup is the usable version.',
        [L('RH', 120, '#f08a1c', weight=900, outline={'color': '#1f4fa0', 'width': 0}), L('HVAC', 40, '#ffffff', weight=800, tracking=0.25, case='upper')],
        badge={'shape': 'shield', 'fill': '#16243f', 'stroke': '#c9ced6', 'stroke_width': 5}), m, im)
    return f, mk, t, 'ready', ['face.png', 'face-2.png', 'mark.png', 'type.svg', 'type-outlined.svg'], 'Access door rectified; face-2 whole unit front; mark plate (small, ~75 px); type RH / HVAC'

def j_pp(j, m, im):
    f = quadface(j, im, m, [[420, 0], [952, 0], [952, 508], [420, 474]], note='Charcoal back panel; the parked scooter and cradle forks occlude its lower left.')
    mk = grabmark(j, im, m, (566, 38, 780, 276), 'Round Power Pro’s medallion with the plug at twelve.')
    t = lettering(j, spec(j, 'power-pros', 'The medallion carries only the PP monogram; this sets the name from the prompt with the queue title as the line below.',
        [L('Power Pro’s', 100, '#f6c400', weight=900, italic=True, outline={'color': '#0d2a6b', 'width': 8}), L('CHARGING CRADLE', 36, '#e9eef7', weight=700, tracking=0.2, case='upper')],
        badge={'shape': 'pill', 'fill': '#1c1e22', 'stroke': '#1f6fe0', 'stroke_width': 5}), m, im)
    return f, mk, t, 'ready', ['face.png', 'mark.png', 'type.svg', 'type-outlined.svg'], 'Back panel rectified (scooter occludes lower left); mark PP medallion; type Power Pro’s'

def j_vf(j, m, im):
    f = swatch(j, im, (455, 555, 585, 685), 'face.png', m, 'dark navy marbled tile with warm veins')
    tile_preview(f)
    mk = grabmark(j, im, m, (272, 428, 478, 564), 'Brushed silver and blue VF inlay, seen obliquely (not rectified).')
    t = lettering(j, spec(j, 'vitra-vf', 'VF monogram only on the floor; the line is the queue title.',
        [L('VF', 120, '#2f7bff', weight=900, italic=True, outline={'color': '#c9ced6', 'width': 8}), L('COPPER TURN TILE', 34, '#d8915c', weight=700, tracking=0.2, case='upper')],
        badge={'shape': 'rect', 'fill': '#0f1c33', 'rx': 10}), m, im)
    d = jd(j); (d / 'notes.md').write_text('# retail/vitra-floor-track-tiles\n\nThe turning tile is seen steeply on the diagonal and its seams blur into the marbling, so the four tile corners could not be placed reliably for a square rectification. Delivered instead: face.png, a 128x128 seamless navy-marble swatch for the tile surface (copper strips belong in the dieline as separate geometry), and mark.png, the VF inlay as photographed (oblique).\n')
    return f, mk, t, 'partial', ['face.png', 'mark.png', 'type.svg', 'type-outlined.svg', 'notes.md'], 'Turn tile too oblique to rectify; marble swatch 128x128 tileable plus VF inlay mark'

def sv_spec(j):
    return spec(j, 'sweepvolt', 'Miniature SV then SweepVolt in one heavy italic line (Sweep silver, Volt yellow); model SV-42 in black on a yellow inlay.',
        [{'text': 'SV SweepVolt', 'font': 'Inter Display', 'weight': 900, 'italic': True, 'size': 100, 'case': 'as-is', 'fill': '#cfd3d8'},
         {'text': 'SV-42', 'font': 'Inter Display', 'weight': 900, 'italic': True, 'size': 56, 'case': 'upper', 'fill': '#f3c11b'}],
        badge={'shape': 'rect', 'fill': '#141414', 'stroke': '#f3c11b', 'stroke_width': 6, 'rx': 10})

def j_gplate(j, m, im):
    f = quadface(j, im, m, [[230, 228], [703, 237], [693, 373], [213, 359]], note='Riveted black maker plate on the scrubber side panel.')
    mk = keymark(j, im, m, (268, 500, 800, 742), ['(S < 70) & (V > 105)', '(H >= 18) & (H <= 34) & (S > 120) & (V > 120)'], 'Brushed silver S nested in the signal-yellow V on the tank (stripe trimmed at the rect).', minarea=4000, openk=11)
    t = lettering(j, sv_spec(j), m, im)
    return f, mk, t, 'ready', ['face.png', 'mark.png', 'type.svg', 'type-outlined.svg'], 'Maker plate rectified (~480x140); mark tank SV monogram; type SweepVolt / SV-42. Teddy bear at top right kept out of all crops'

def j_gsweep(j, m, im):
    f = quadface(j, im, m, [[483, 297], [657, 303], [645, 347], [475, 342]], note='Same maker plate at room scale, about 175 px wide.')
    mk = grabmark(j, im, m, (480, 370, 712, 505), 'Tank SV monogram at room scale.')
    t = lettering(j, sv_spec(j), m, im)
    return f, mk, t, 'partial', ['face.png', 'mark.png', 'type.svg', 'type-outlined.svg'], 'Room-scale plate only ~175x45 px; prefer studies/gritvow-plate for the hi-res plate; mark tank SV'

def finish(j, m, im, rect, mat, outs_extra=(), mark=None, typ=None, status='ready', note=''):
    f = swatch(j, im, rect, 'face.png', m, mat); tile_preview(f)
    return f, mark, typ, status, ['face.png'] + list(outs_extra), note

def j_bloblight(j, m, im):
    mk = grabmark(j, im, m, (515, 975, 750, 1060), 'Multicolour BlobLight wordmark on the bronze base; small (about 200 px) and partly lit from below.', fill=True)
    t = lettering(j, spec(j, 'bloblight', 'Rounded multicolour BlobLight on the lamp base.', [L('BlobLight', 110, '#ff8a2a', weight=900, outline={'color': '#2a3cff', 'width': 6}, round=6)]), m, im)
    return finish(j, m, im, (300, 632, 536, 782), 'glossy amber gel inside clear resin', ['mark.png', 'type.svg', 'type-outlined.svg'], mk, t, note='Amber gel swatch 128x128 tileable; mark BlobLight base wordmark; type BlobLight')

def j_bubble(j, m, im):
    d = jd(j); (d / 'notes.md').write_text('# studies/finish-bubble-gel\n\nSipZip is an Astra-processed design (faces README skip list), so no mark or lettering was made. face.png is only a material swatch of the translucent magenta bottle wall.\n')
    return finish(j, m, im, (182, 1094, 395, 1337), 'translucent magenta bottle wall', ['notes.md'], status='partial', note='SipZip is on the skip list: material swatch only (128x128), no mark or type')

def j_cobalt(j, m, im):
    f2 = swatch(j, im, (758, 820, 882, 984), 'face-2.png', m, 'speckled powder-blue stoneware')
    d = jd(j); (d / 'notes.md').write_text('# studies/finish-cobalt-glaze\n\nThe Daily Pour carton is an Astra-processed design (skip list), so no mark or lettering was made. face.png is a cobalt reactive glaze swatch from the cup band; face-2.png is the speckled pale-blue stoneware of the stem.\n')
    return finish(j, m, im, (266, 328, 543, 543), 'cobalt reactive glaze band', ['face-2.png', 'notes.md'], status='partial', note='Daily Pour on skip list: glaze swatch 256x128 plus speckled stoneware face-2, no mark or type')

def j_slime(j, m, im):
    jd(j)
    t = lettering(j, spec(j, 'slime-division', 'Drippy lime SLIME over gray DIVISION; jar label holds a figure, so no mark was cut here (toys/slime-division-tubs covers the label).',
        [L('SLIME', 120, '#a6e81e', weight=900, outline={'color': '#1a1a1a', 'width': 8}, round=4), L('DIVISION', 70, '#c9ccd1', weight=900, tracking=0.04, outline={'color': '#1a1a1a', 'width': 6})]), m, im)
    return finish(j, m, im, (380, 640, 892, 708), 'violet gel with suspended bubbles seen through the jar wall', ['type.svg', 'type-outlined.svg'], None, t, note='Violet bubble gel swatch 512x64; no mark (label figure); type Slime / Division')

def j_fangs(j, m, im):
    d = jd(j); (d / 'notes.md').write_text('# studies/finish-glow-fangs\n\nThe Split Grins mark is an Astra-processed design (skip list), so no mark or lettering was made. The glossy red is only found on the rounded letter strokes, so the swatch is small (64x128) and has a strong highlight gradient. Use it as a colour and gloss reference rather than a repeating texture.\n')
    return finish(j, m, im, (340, 330, 450, 460), 'glossy red inflated letter vinyl', ['notes.md'], status='partial', note='Split Grins on skip list; red gloss swatch only 64x128 from a letter stroke')

def j_irid(j, m, im):
    f2 = quadface(j, im, m, [[67, 235], [695, 235], [695, 1151], [67, 1151]], 'face-2.png', 'Bohemian Blends hang tag, frontal (axis-aligned crop).')
    mk = grabmark(j, im, m, (96, 520, 650, 1010), 'Iridescent spiral and serif Bohemian Blends lettering on the tag.')
    t = lettering(j, spec(j, 'bohemian-blends', 'Soft iridescent serif lettering approximated with Caladea bold; gold-to-violet in the master.',
        [L('BOHEMIAN', 96, '#e6b34a', font='Caladea', weight=700, case='upper'), L('BLENDS', 96, '#e6b34a', font='Caladea', weight=700, case='upper')],
        badge={'shape': 'tag', 'fill': '#f2602a'}), m, im)
    return finish(j, m, im, (791, 1031, 1102, 1366), 'plum moss-stitch knit behind the tag', ['face-2.png', 'mark.png', 'type.svg', 'type-outlined.svg'], mk, t, note='Knit swatch 256x256 tileable; face-2 hang tag; mark spiral+serif; type Bohemian Blends')

def j_chrome(j, m, im):
    mk = grabmark(j, im, m, (257, 107, 954, 665), 'Drippy BLACK LAGOON lettering and sun on the lid.')
    t = lettering(j, spec(j, 'black-lagoon', 'Pale mint drippy BLACK LAGOON on black.',
        [L('BLACK', 110, '#cfeede', weight=900, outline={'color': '#1aa38c', 'width': 6}, round=4), L('LAGOON', 110, '#cfeede', weight=900, outline={'color': '#1aa38c', 'width': 6}, round=4)],
        badge={'shape': 'roundel', 'fill': '#0c0c0e', 'stroke': '#b8bcc4', 'stroke_width': 6}), m, im)
    return finish(j, m, im, (257, 815, 686, 965), 'glossy black liquid-chrome putty with teal sheen', ['mark.png', 'type.svg', 'type-outlined.svg'], mk, t, note='Black chrome putty swatch 256x128; mark lid lettering; type Black Lagoon')

def j_flock(j, m, im):
    f2 = swatch(j, im, (677, 687, 882, 851), 'face-2.png', m, 'cobalt blue flock')
    mk = keymark(j, im, m, (418, 110, 904, 340), ['(S > 90) & (V > 80)', '(S < 60) & (V > 170)'], 'Fuzzy multicolour FUZZY THEORY lettering against the dark card.', fill=False)
    t = lettering(j, spec(j, 'fuzzy-theory', 'Fuzzy rainbow capitals.', [L('FUZZY', 100, '#2b6cf0', weight=900, round=6), L('THEORY', 100, '#ff7a1a', weight=900, round=6)],
                         badge={'shape': 'rect', 'fill': '#232026', 'rx': 20}), m, im)
    return finish(j, m, im, (185, 687, 390, 830), 'orange flock', ['face-2.png', 'mark.png', 'type.svg', 'type-outlined.svg'], mk, t, note='Orange flock swatch 128x128 + blue flock face-2; mark FUZZY THEORY; type')

def j_beads(j, m, im):
    mk = keymark(j, im, m, (105, 522, 602, 745), ['V < 85', '(H >= 4) & (H <= 20) & (S > 150) & (V > 100)'], 'FOAMLINE badge: dark plate plus orange LINE; cream letters and F emblem recovered by hole filling.', minarea=6000)
    t = lettering(j, spec(j, 'foamline', 'Dark badge with F emblem, white FOAM and orange LINE.',
        [L('FOAMLINE', 100, '#ff6a1a', weight=900, italic=True, case='upper')], badge={'shape': 'rect', 'fill': '#1b2230', 'rx': 16}), m, im)
    return finish(j, m, im, (900, 600, 1372, 868), 'packed cream and orange foam beads under clear coat', ['mark.png', 'type.svg', 'type-outlined.svg'], mk, t, note='Packed bead swatch 256x256 (cream over orange band); mark FOAMLINE badge; type FOAMLINE')

def j_rainbow(j, m, im):
    mk = grabmark(j, im, m, (58, 94, 1058, 566), 'Creature-part MUTATION STATION lettering.')
    t = lettering(j, spec(j, 'mutation-station', 'Each letter built from a different creature part; set here in heavy rounded capitals.',
        [L('MUTATION', 100, '#f08a2a', weight=900, case='upper', outline={'color': '#2b1b55', 'width': 6}), L('STATION', 100, '#2f6fe0', weight=900, case='upper', outline={'color': '#2b1b55', 'width': 6})],
        badge={'shape': 'rect', 'fill': '#111216', 'rx': 14}), m, im)
    return finish(j, m, im, (719, 360, 887, 551), 'cobalt beaded panel (O of STATION)', ['mark.png', 'type.svg', 'type-outlined.svg'], mk, t, note='Blue bead panel swatch 128x128; mark MUTATION STATION; type')

def j_lacquer(j, m, im):
    f2 = whole(j, im, m, None, 'placeholder')  # replaced below
    rgb, _ = warp(im, [[21, 11], [1211, 11], [1211, 1093], [21, 1093]])
    save(np.dstack([rgb, np.full(rgb.shape[:2], 255, np.uint8)]), jd(j) / 'face-2.png'); (jd(j) / 'face.png').unlink()
    (jd(j) / 'face.json').unlink()
    prov(j, jd(j) / 'face-2.png', m, im, crop_quad=[[21, 11], [1211, 11], [1211, 1093], [21, 1093]], method='crest sign, frontal; axis-aligned crop incl. cup backdrop at corners (use mark.png for the die-cut)')
    mk = grabmark(j, im, m, (24, 14, 1208, 1090), 'Scalloped lacquered crest silhouette.', fill=True)
    t = lettering(j, melt_spec(j), m, im)
    return finish(j, m, im, (165, 630, 229, 758), 'red lacquer letter stroke', ['face-2.png', 'mark.png', 'type.svg', 'type-outlined.svg'], mk, t, status='partial',
                  note='Red lacquer swatch only 64x128 (narrow strokes); face-2 crest sign; mark crest die-cut; type Melt House')

def j_ruby(j, m, im):
    mk = grabmark(j, im, m, (405, 748, 828, 902), 'Jellymilk oval sticker on the pudding cup (curved).')
    t = lettering(j, jelly_spec(j), m, im)
    return finish(j, m, im, (386, 247, 557, 397), 'ruby gummy with tiny bubbles', ['mark.png', 'type.svg', 'type-outlined.svg'], mk, t, note='Ruby gummy swatch 128x128; mark Jellymilk sticker; type Jellymilk')

FN = dict(zip(IDS, [j_mikes, j_turbo, j_jqueue, j_jside, j_melt, j_sprout, j_rh, j_pp, j_vf, j_gplate, j_gsweep, j_bloblight, j_bubble, j_cobalt,
                    j_slime, j_fangs, j_irid, j_chrome, j_flock, j_beads, j_rainbow, j_lacquer, j_ruby]))
if __name__ == '__main__':
    sel = sys.argv[1:] or IDS
    for i in sel:
        try:
            run(i, FN[i])
        except Exception as e:
            import traceback; traceback.print_exc(); print('FAIL', i, e)
    json.dump(STATUS, open(W11 / f'status_{len(sel)}.json', 'w'), indent=1)
