import os
VP_SCRATCH = os.environ.get('VP_SCRATCH', '.')   # working folder for configs, temporary rasters and renders
VP_MASTERS = os.environ.get('VP_MASTERS', '')    # read-only checkout of codex/vendor-production @ 3fc7db0 (masters, loop.glb)
"""Dress the Split Grins window cartons and blister cards with the six-figure lettering placement, then atlas them."""
import json, re, io, os, subprocess, hashlib
import cairosvg
from PIL import Image
VP = '/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
SRC = VP_MASTERS + ''
PY = VP_SCRATCH + '/vp/bin/python'
OUT = f'{VP}/derivatives/flats/fits/split-grins'
MARK = f'{SRC}/art-source/shelf-atlas/display-lab/studies/astra/finishing/grins/split-grins.svg'
BOARD, TRIM = '#65195f', '#efb555'   # cabinet-wall.js plum + gold
FIG = {'mab': 'mab_milktooth', 'hushlurk': 'seam_stalker', 'tallowgob': 'apron_ghoul'}
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
res = {}
for fig in FIG:
    pl = json.load(open(f'{VP}/derivatives/lettering/split-grins/{fig}/{fig}-placement.json'))
    for kind, dlname in (('window-carton', f'{fig}-window-carton'), ('blister-card', f'{fig}-blister-card')):
        dsvg = f'{VP}/derivatives/flats/split-grins/{dlname}.svg'; djson = dsvg[:-4] + '.json'
        svg = open(dsvg).read(); dl = json.load(open(djson))
        layer = re.search(r'id="layer-bleed"[^>]*>(.*?)</g>', svg, re.S).group(1)
        art = [f'<polygon points="{p}" fill="{BOARD}"/>' for p in re.findall(r'<polygon points="([^"]+)"', layer)]
        items = pl['packaging'][kind]['items']
        if kind == 'blister-card':
            items = json.load(open(f'{VP}/derivatives/flats/split-grins/{fig}-blister-placement-v2.json'))['items']
        for it in items:
            x, y, w, h = it['sheet_box']
            f = MARK if 'split-grins mark' in it['element'] else None
            if not f:
                base = {'front name plate': 'name', 'side line': 'side', 'back panel': 'back'}
                key = next(v for k, v in base.items() if it['element'].startswith(k))
                f = f'{VP}/derivatives/lettering/split-grins/{fig}/{fig}-{key}-outlined.svg'
            if it.get('rot') in (-90, 90):
                cx, cy = x + w / 2, y + h / 2
                art.append(f'<image href="{f}" x="{cx - h / 2:.2f}" y="{cy - w / 2:.2f}" width="{h:.2f}" height="{w:.2f}" preserveAspectRatio="xMidYMid meet" transform="rotate({it["rot"]} {cx:.2f} {cy:.2f})"/>')
            else:
                art.append(f'<image href="{f}" x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" preserveAspectRatio="xMidYMid meet"/>')
        svg2 = re.sub(r'(<g inkscape:groupmode="layer" inkscape:label="art" id="layer-art"[^>]*>).*?(</g>\s*<g inkscape:groupmode="layer" inkscape:label="safe")',
                      lambda m: m.group(1) + ''.join(art) + m.group(2), svg, count=1, flags=re.S)
        if 'xmlns:xlink' not in svg2[:600]:
            svg2 = svg2.replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"', 1)
        od = f'{OUT}/{fig}/{kind}'; os.makedirs(od, exist_ok=True)
        open(f'{od}/dressed.svg', 'w').write(svg2)
        art_only = re.sub(r'(<g inkscape:groupmode="layer" inkscape:label="(?!art")[a-z_]+")', r'\1 style="display:none"', svg2)
        art_only = re.sub(r'<rect x="[^"]+" y="[^"]+" width="[^"]+" height="[^"]+" fill="#ffffff"/>', '', art_only, count=1)
        vb = dl['viewBox']; s = min(3.0, 6000 / max(vb[2], vb[3]))
        tmp = f'{VP_SCRATCH}/fits/tmp-{fig}-{kind}'
        open(tmp + '.svg', 'w').write(art_only)
        Image.open(io.BytesIO(cairosvg.svg2png(url=tmp + '.svg', output_width=round(vb[2] * s), output_height=round(vb[3] * s), unsafe=True))).save(tmp + '.png')
        Image.open(io.BytesIO(cairosvg.svg2png(url=f'{od}/dressed.svg', output_width=round(vb[2] * 0.5), output_height=round(vb[3] * 0.5), unsafe=True))).convert('RGBA').save(f'{od}/dressed-preview.png')
        r = subprocess.run([PY, f'{VP}/tools/flat_to_texture.py', djson, '--art', tmp + '.png', '-o', f'{od}/atlas.png', '--status', 'ready'], capture_output=True, text=True)
        assert r.returncode == 0, r.stderr
        aj = json.load(open(f'{od}/atlas.json')); aj['sources'] = [x for x in aj['sources'] if 'scratchpad' not in json.dumps(x)]
        aj['art_note'] = f'Art = {BOARD} board + six-figure lettering placement ({fig}-placement.json; blister front from {fig}-blister-placement-v2.json) + Astra split-grins.svg mark (read from 3fc7db0), rendered at {s:.2f} px/mm.'
        json.dump(aj, open(f'{od}/atlas.json', 'w'), indent=1)
        res[f'{fig}/{kind}'] = {'atlas': f'{od}/atlas.png', 'faces': list(aj['faces']), 'px_per_mm': aj['px_per_mm']}
        print(fig, kind, aj['output']['width'], aj['output']['height'], round(aj['px_per_mm'], 3))
json.dump(res, open(VP_SCRATCH + '/fits/sg_atlas.json', 'w'), indent=1)
