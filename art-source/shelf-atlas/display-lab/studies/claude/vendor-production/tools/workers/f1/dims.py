import json, sys
d = sys.argv[1]; dl = json.load(open(f'{d}/flat-dieline.json')); at = json.load(open(f'{d}/atlas.json')); fl = json.load(open(f'{d}/flat.json'))
L = [f"# {fl['title']}: dimensioned flat", '',
     f"`{fl['job_id']}` · {fl['package_format']} **{fl['package_mm_WxHxD'].replace('x', ' × ')} mm** (W × H × D, game mm) · template `{fl['template']}` · `dieline.py {fl['template']} {' '.join(fl['dieline_args'])}`", '',
     'All coordinates are in the flat\'s SVG space: mm, origin top-left, y down. Bleed '
     f"{dl['bleed']} mm, safe inset {dl['safe']} mm. Cut {dl['cut_length_mm']:.0f} mm, crease {dl['crease_length_mm']:.0f} mm. ViewBox `{' '.join(f'{v:g}' for v in dl['viewBox'])}`.", '',
     '## Panels', '', '| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |', '|---|---|---|---|---|---|']
f = lambda r, n=2: ', '.join(f'{v:g}' for v in (round(x, n) for x in r))
for p in dl['panels']:
    L.append(f"| {p['name']} | {p.get('face') or '-'} | {p['rot']} | {f(p['rect'])} | {f(p['bleed_rect'])} | {f(p['safe_rect'])} |")
L += ['', '`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.', '']
if dl['windows']:
    L += ['## Window', '']
    fr = [p for p in dl['panels'] if p['name'] == 'front'][0]['rect']
    for w in dl['windows']:
        b = w['bbox']
        L.append(f"- {w['kind']} {w['shape']} on FRONT: flat bbox {f(b)}; FRONT-local x {b[0]-fr[0]:.1f}, y {b[1]-fr[1]:.1f}, {b[2]:.1f} × {b[3]:.1f} mm (bottom edge {b[1]-fr[1]+b[3]:.1f} of {fr[3]:g}). Alpha 0 in the atlas.")
    if fl.get('window_note'): L.append(f"- {fl['window_note']}")
    L.append('')
else:
    L += ['## Window', '', 'None.', '']
L += ['## Atlas', '', f"`atlas.png` {at['output']['width']} × {at['output']['height']} RGBA, {at['px_per_mm']:.3f} px/mm on every face, {at['gutter_px']} px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.", '',
      '| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |', '|---|---|---|---|---|---|---|']
for k, v in sorted(at['faces'].items(), key=lambda kv: kv[1]['box_group']):
    L.append(f"| {k} | {v['box_group']} | {f(v['size_mm'])} | {f(v['rect_px'])} | {f(v['uv'], 5)} | {f(v['uv_gl'], 5)} | {'yes' if v['has_alpha_hole'] else 'no'} |")
L += ['', f"Front art: {fl['front_fit']['mode']}, {fl['front_fit']['mm_per_px']:.4f} mm per face px. Sources and sha256 are in `flat.json`."]
open(f'{d}/dimensions.md', 'w').write('\n'.join(L) + '\n')
