def L(text, x, y, size, fill, font='Inter Display', weight=800, italic=False, anchor='start', **kw):
    d = dict(text=text, x=x, y=y, size=size, fill=fill, font=font, weight=weight, italic=italic, anchor=anchor, case='as-is')
    d.update(kw); return d

def spec(canvas, lines, notes, bg=None, **kw):
    s = {'canvas': canvas, 'lines': lines, 'tracking': 0.0, 'source': {'notes': notes}}
    if bg: s['background'] = bg
    s.update(kw); return s

import sys as _s
_s.path.insert(0, '/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/tools')
from lettering import resolve as _resolve
from PIL import ImageFont as _IF

def RUN(parts, x, y, size, font='Inter Display', weight=900, italic=False, gap=0.0, center=None, **kw):
    """parts: [(text, fill)]; place side by side using measured advances. center: x to centre the run on."""
    f = _IF.truetype(_resolve(font, weight, italic), size)
    widths = [f.getlength(t) for t, _ in parts]; total = sum(widths) + gap * size * (len(parts) - 1)
    if center is not None: x = center - total / 2
    out = []
    for (t, col), w in zip(parts, widths):
        out.append(L(t, round(x, 1), y, size, col, font=font, weight=weight, italic=italic, **kw)); x += w + gap * size
    return out

SHIELD = [[237, 104], [383, 101], [338, 264], [250, 311], [189, 264]]
FULL = 'full-bleed flat artwork (whole master is the printed face)'

JOBS = {
'gear/arc-forge-hoverboard': dict(
    faces=[dict(what='ARC FORGE ride-on department banner, ' + FULL)],
    mark=dict(what='ARC FORGE split wordmark with lime glint', rect=[55, 15, 755, 235], method='cutout', args=['--mode', 'grabcut']),
    type=spec([900, 250], [
        *RUN([('ARC', '#c4f01c'), ('FORGE', '#ece5d6')], 40, 140, 136, weight=900, italic=True, gap=0.18),
        L('CARVING HOVERBOARD', 44, 215, 34, '#9aa3ab', weight=600, tracking=0.32)],
        'Split wordmark: italic lime ARC, ivory FORGE. Product line from the queue title (master has none). Slash and glint left to mark.png.', bg='#15181c')),
# Historical labels: renamed Voltwink / Power Duo (Astra, issue #1, 00:15); current art from tools/workers/voltwink/voltwink.py.
'gear/chargepoint-mini-packs': dict(
    faces=[dict(what='ChargePoint POWER DUO die-cut peg card with blister', cutout=['--mode', 'flat', '--holes', 'punch'], trim=True)],
    mark=dict(what='ChargePoint ring-and-channel icon with wordmark', rect=[222, 175, 702, 143], method='cutout', args=['--mode', 'chroma', '--holes', 'punch']),
    type=spec([760, 300], [
        *RUN([('Charge', '#c9ced2'), ('Point', '#3df01a')], 0, 120, 120, weight=800, italic=True, center=380),
        L('POWER DUO', 380, 255, 92, '#ffffff', weight=800, anchor='middle', tracking=0.06)],
        'Satin silver Charge, green Point, white condensed POWER DUO as printed. Inter Display stands in for the extended custom lettering.', bg='#0b3a37')),
'gear/gloss-garage-shell-kit': dict(
    faces=[dict(what='GLOSS GARAGE GLIDE SHELLS carton front with G window', quad=[[45, 139], [1412, 142], [1410, 897], [47, 897]])],
    mark=dict(what='GLOSS GARAGE chrome-edged badge', rect=[74, 164, 370, 134], method='roundrect', r=16),
    type=spec([820, 330], [
        L('GLOSS', 30, 120, 140, '#e3e7ec', weight=900, italic=True, outline={'color': '#1a2a6c', 'width': 6}),
        L('GARAGE', 120, 190, 64, '#ff7a1a', weight=800, italic=True, tracking=0.14),
        L('GLIDE SHELLS', 30, 300, 86, '#ffffff', weight=800, italic=True, tracking=0.02)],
        'Inclined silver GLOSS over orange GARAGE as on the badge; white GLIDE SHELLS from the bottom sill.', bg='#07090d')),
'gear/ponderosa-trail-ride': dict(
    faces=[dict(what='LOOPWOOD BIKE WORKS trail cycle sign, ' + FULL)],
    mark=dict(what='LOOPWOOD loop-tree cog crest with wordmark', rect=[33, 120, 492, 610], method='cutout', args=['--mode', 'chroma', '--holes', 'punch']),
    type=spec([620, 230], [
        L('LOOPWOOD', 310, 125, 104, '#efe4c8', font='Inter Display', weight=900, anchor='middle', tracking=-0.01),
        L('BIKE WORKS', 310, 200, 44, '#b5531f', weight=700, anchor='middle', tracking=0.42)],
        'Ivory slab LOOPWOOD and tracked burnt-orange BIKE WORKS; Inter Display Black stands in for the arched wood type.', bg='#17291c')),
'gear/zoomkin-hover-scooter': dict(
    faces=[dict(what='Zoomkin hover scooter banner, ' + FULL)],
    mark=dict(what='Zoomkin metallic blue and orange script wordmark', rect=[28, 18, 605, 145], method='cutout', args=['--mode', 'grabcut']),
    type=spec([760, 230], [
        *RUN([('Zoom', '#2f86ff'), ('kin', '#ff6a12')], 30, 130, 150, weight=900, italic=True, outline={'color': '#06142e', 'width': 5}),
        L('HOVER SCOOTER', 34, 200, 36, '#b9c8e8', weight=600, tracking=0.32)],
        'Blue Zoom, orange kin as one forward-slanted word. Product line from queue title (master has none).', bg='#03060f')),
'studies/reset-game-counter': dict(
    faces=[dict(what='RESET return dock panel with slot and partly returned demo pack', quad=[[85, 95], [1036, 95], [1040, 945], [85, 945]], round=12)],
    mark=dict(what='RESET sage geometric wordmark', rect=[238, 118, 700, 135], method='cutout', args=['--mode', 'chroma', '--holes', 'punch']),
    type=spec([900, 270], [
        L('RESET', 450, 145, 170, '#a7b994', weight=800, anchor='middle', tracking=0.04),
        L('RETURN DEMO PACKS', 450, 235, 52, '#dcd8cc', weight=500, anchor='middle', tracking=0.18)],
        'Sage RESET and pale RETURN DEMO PACKS as printed on the dock.', bg='#14171a')),
'gear/asphalt-jelly-splat-course': dict(
    faces=[dict(what='ASPHALT JELLY peel-up course box front, ' + FULL)],
    mark=dict(what='ASPHALT JELLY sculpted asphalt-and-gel logo', rect=[28, 10, 562, 298], method='gc', inset=3),
    type=spec([700, 330], [
        L('ASPHALT', 350, 125, 128, '#3a3a3a', weight=900, anchor='middle', outline={'color': '#f2c21a', 'width': 5}),
        *RUN([('J', '#ff2fa0'), ('E', '#ff9a12'), ('L', '#86e01e'), ('L', '#22c2f0'), ('Y', '#9a3cf0')], 0, 270, 140, weight=900, gap=0.03, center=350, outline={'color': '#2a0d28', 'width': 5})],
        'Two rows as on the logo: asphalt ASPHALT with traffic-yellow edge, multicolour gel JELLY (pink, amber, lime, cyan, violet).', bg='#1e1d1c')),
'gear/bramblepop-step-trail': dict(
    faces=[dict(what='Bramblepop stepping stone trail box front, ' + FULL)],
    mark=dict(what='Bramblepop foam-letter wordmark', rect=[325, 0, 880, 198], method='gc', inset=1, darkcut=[120, 75]),
    type=spec([960, 200], RUN(list(zip('Bramblepop', ['#5f8a2a', '#ef5a2c', '#2f5fd0', '#f2b61c', '#2bb0b0', '#8a4fd0', '#f2b61c', '#ef5a2c', '#2f5fd0', '#8a4fd0'])), 0, 150, 124, weight=900, center=480, gap=0.01, outline={'color': '#173a12', 'width': 4}),
        'One word Bramblepop in alternating foam colours with a moss-green B. Letter-by-letter so each can be recoloured.', bg='#1d3a14')),
'gear/foamline-foam-track': dict(
    faces=[dict(what='FOAMLINE ROLL TRACK carton front with window', quad=[[112, 90], [1077, 68], [1060, 1297], [113, 1347]])],
    mark=dict(what='FOAMLINE foam F shield', rect=[185, 98, 200, 216], method='plain', poly=SHIELD),
    type=spec([820, 330], [
        *RUN([('FOAM', '#efe6d0'), ('LINE', '#f26a12')], 0, 130, 150, weight=900, italic=True, center=410),
        L('ROLL TRACK', 410, 290, 110, '#f3eadb', weight=900, italic=True, anchor='middle')],
        'Ivory FOAM and orange LINE as one word; warm-white ROLL TRACK under the window.', bg='#14223a')),
'gear/radbug-remote-runner': dict(
    faces=[dict(what='RADBUG carton front with die-cut badge header', quad=[[28, 369], [1408, 374], [1410, 990], [32, 981]], extend_top=360,
                cutout=['--mode', 'flat'], trim=True)],
    mark=dict(what='RADBUG inflated multicolour badge header', rect=[208, 10, 1170, 346], method='from_face'),
    type=spec([900, 280], RUN(list(zip('RADBUG', ['#e8231e', '#f7d21a', '#1f5fe0', '#f2f2f2', '#3cc21e', '#ff6f12'])), 0, 170, 170, weight=900, italic=True, gap=0.02, center=450, outline={'color': '#101010', 'width': 8}) +
        [L('REMOTE STUNT BUGGY', 450, 250, 40, '#d8dde2', weight=700, anchor='middle', tracking=0.24)],
        'Per-letter colours from the badge (red R, yellow A, blue D, white B, green U, orange G). Product line from queue title; master carries only RADBUG.', bg='#2a2c30')),
'retail/turbo-slug-pocket-racer': dict(
    faces=[dict(what='TURBO PUFF cloud die-cut peg card with racer blister', cutout=['--mode', 'flat'], trim=True)],
    mark=dict(what='TURBO PUFF puffed two-tier logo', rect=[215, 222, 800, 492], method='gc', inset=3),
    type=spec([760, 380], [
        L('TURBO', 380, 160, 170, '#ff8a14', weight=900, italic=True, anchor='middle', outline={'color': '#120c0c', 'width': 14}),
        L('PUFF', 380, 340, 170, '#fbe9c6', weight=900, italic=True, anchor='middle', outline={'color': '#120c0c', 'width': 14})],
        'Tangerine TURBO over buttery-cream PUFF, one fat black outline, right-leaning. The master carries only these two words.', bg='#c8231a')),
'toys/dirt-angel-trail-racer': dict(
    faces=[dict(what='Dirt Angel open-front carton front with top flap logo', quad=[[62, 26], [1430, 28], [1393, 995], [38, 963]],
                poly=[[65, 76], [100, 26], [1430, 28], [1393, 995], [38, 963]])],
    mark=dict(what='Dirt Angel candy-pink and silver script logo with fins', rect=[215, 14, 1125, 222], method='gc', inset=3),
    type=spec([880, 300], [
        *RUN([('Dirt', '#ff3a9a'), ('Angel', '#dfe1e4')], 0, 170, 170, font='Caladea', weight=700, italic=True, gap=0.12, center=440, outline={'color': '#14090e', 'width': 8}),
        L('14', 440, 280, 90, '#111111', weight=900, anchor='middle')],
        'Pink Dirt and silver Angel script, Caladea Bold Italic standing in for the custom script (master spells "dirt" lowercase; set as "Dirt" per the prompt). "14" is the bike number plate, the only other permitted text.', bg='#f2d6dc')),
}
