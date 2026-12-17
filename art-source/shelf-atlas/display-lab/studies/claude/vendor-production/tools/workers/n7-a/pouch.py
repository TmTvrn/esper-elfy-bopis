"""N7-A pouch flat (from the wrap builder): pouch dieline + fitted face + back copy -> derivatives/flats/n7/<job>/.
usage: [N7_D=30] [N7_FLOOD=#rrggbb] pouch.py JOB STEM FACE W H FMT "BLURB"   (atlas.json records the exact command)"""
import csv, io, json, os, re, subprocess, sys, hashlib
import numpy as np
from PIL import Image
import cairosvg

SCR = os.environ.get('VP_SCRATCH') or os.path.join(os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')), '_scratch')   # temp files (untracked)
PY = sys.executable
os.makedirs(os.path.join(SCR, 'n7a-tmp'), exist_ok=True)
REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), *['..'] * 9))
VPR = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production'
VP = f'{REPO}/{VPR}'
FACES = f'{VP}/derivatives/faces'
OUT = f'{VP}/derivatives/flats/n7'
COMMIT = '3fc7db071575e55bfbefeb4265289b87067fab58'
Q = {t['id']: t for t in json.load(open(os.environ.get('VP_QUEUE', REPO + '/coordination/vendor/queue/queue.json')))['tasks']}
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()


def edge_colour(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    e = np.concatenate([a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    return '#%02x%02x%02x' % tuple(int(v) for v in np.median(e, 0))


def build(job, stem, face, dia, hpack, fmt, blurb, theta=None, label_h=None):
    jd = job.replace('/', '__'); out = f'{OUT}/{jd}'; os.makedirs(out, exist_ok=True)
    fp = f'{FACES}/{jd}/{face}.png'; fj = json.load(open(f'{FACES}/{jd}/{face}.json'))
    iw, ih = Image.open(fp).size
    W, Hh, D = dia, hpack, float(os.environ.get('N7_D', '30'))
    dl = f'{out}/{stem}-dieline.svg'
    subprocess.run([PY, f'{VP}/tools/dieline.py', 'pouch', '--w', f'{W:g}', '--h', f'{Hh:g}', '--d', f'{D:g}', '--title',
                    f'{job} · {Q[job]["title"]}', '-o', dl], check=True, capture_output=True)
    svg = open(dl).read(); d = json.load(open(dl[:-4] + '.json'))
    fl = os.environ.get('N7_FLOOD') or edge_colour(fp)
    polys = re.findall(r'<polygon points="([^"]+)"', re.search(r'id="layer-bleed"[^>]*>(.*?)</g>', svg, re.S).group(1))
    front = [p for p in d['panels'] if p['name'] == 'front'][0]
    x, y, w, h = front['rect']
    m_ = 2.0; kfit = min((w - 2 * m_) / iw, (h - 2 * m_) / ih); ww, hh = iw * kfit, ih * kfit
    k = kfit; arc = ww; th = 0; hl = Hh
    art = ('<g id="flood">' + ''.join(f'<polygon points="{p}" fill="{fl}"/>' for p in polys) + '</g>\n'
           f'<g id="art-front"><image href="../../../faces/{jd}/{face}.png" xlink:href="../../../faces/{jd}/{face}.png" '
           f'x="{x + (w - ww) / 2:.3f}" y="{y + (h - hh) / 2:.3f}" width="{ww:.3f}" height="{hh:.3f}" preserveAspectRatio="xMidYMid meet"/></g>')
    svg, n = re.subn(r'(<g inkscape:groupmode="layer" inkscape:label="art" id="layer-art"[^>]*>).*?(</g>\s*<g inkscape:groupmode="layer" inkscape:label="safe")',
                     lambda m: m.group(1) + '\n' + art + '\n' + m.group(2), svg, count=1, flags=re.S)
    assert n == 1
    if 'xmlns:xlink' not in svg[:800]:
        svg = svg.replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"', 1)
    open(f'{out}/{stem}.svg', 'w').write(svg); os.remove(dl)
    t = Q[job]; m = t['masters'][0]['image']
    prov = {'job_id': job, 'title': t['title'], 'status': 'ready', 'worker': 'N7-A', 'output': f'{VPR}/derivatives/flats/n7/{jd}/{stem}.svg',
            'preview': f'{stem}.png', 'preview_px_per_mm': 3.0, 'package_format': fmt,
            'package_mm_WxHxD': f'{W:g}x{Hh:g}x{D:g}', 'package_mm_provisional': True, 'template': 'pouch',
            'dieline_args': ['--w', f'{W:g}', '--h', f'{Hh:g}', '--d', f'{D:g}'], 'dieline': f'{stem}-dieline.json',
            'master': m, 'master_path': m, 'master_commit': COMMIT,
            'master_branch': 'codex/vendor-production', 'master_sha256': fj['master_sha256'],
            'sources': {f'{VPR}/derivatives/faces/{jd}/{face}.png': {'sha256': sha(fp), 'size': [iw, ih]}},
            'dominant_colour': fl, 'front_fit': {'mode': f'pouch front cut-out fitted (meet) on FRONT over a {fl} flood', 'mm_per_px': k},
            'flags': [], 'tool': f'{VPR}/tools/workers/n7-a/pouch.py, tools/dieline.py, tools/back_copy.py, tools/flat_to_texture.py'}
    json.dump(prov, open(f'{out}/{stem}.json', 'w'), indent=1, ensure_ascii=False)
    # back copy (type on one side, copy + study mark + provisional size on the clear quadrant)
    deck = f'{out}/copy.tsv'
    rows = {}
    if os.path.exists(deck):
        rows = {r['job_id']: r for r in csv.DictReader(open(deck), delimiter='\t')}
    rows[job] = {'job_id': job, 'blurb': blurb, 'source': 'master prompt + queue title'}
    with open(deck, 'w', newline='') as f:
        wr = csv.writer(f, delimiter='\t', lineterminator='\n'); wr.writerow(['job_id', 'blurb', 'source'])
        for r in rows.values(): wr.writerow([r['job_id'], r['blurb'], r['source']])
    sys.path.insert(0, f'{VP}/tools'); import back_copy
    back_copy.process(out, blurb, False, stem)
    # renders: flat.png at 3 px/mm, atlas from the art layer
    svg = open(f'{out}/{stem}.svg').read()
    absd = os.path.abspath(out)
    sabs = re.sub(r'((?:xlink:)?href)="(?!#|data:|/|https?:)([^"]+)"', lambda mm: f'{mm.group(1)}="{os.path.normpath(os.path.join(absd, mm.group(2)))}"', svg)
    vb = d['viewBox']; tmp = f'{SCR}/n7a-tmp/{jd}-{stem}'
    open(tmp + '-view.svg', 'w').write(sabs)
    png = cairosvg.svg2png(url=tmp + '-view.svg', output_width=round(vb[2] * 3), output_height=round(vb[3] * 3), unsafe=True)
    Image.open(io.BytesIO(png)).convert('RGB').save(f'{out}/{stem}.png', optimize=True)
    art_only = re.sub(r'(<g\b[^>]*id="layer-(?!art")[a-z_]+")', r'\1 style="display:none"', sabs)
    open(tmp + '-art.svg', 'w').write(art_only)
    png = cairosvg.svg2png(url=tmp + '-art.svg', output_width=round(vb[2] * 6), output_height=round(vb[3] * 6), unsafe=True)
    Image.open(io.BytesIO(png)).save(tmp + '-art.png')
    aname = 'atlas' if stem == 'flat' else 'atlas-' + stem[5:]
    subprocess.run([PY, f'{VP}/tools/flat_to_texture.py', f'{out}/{stem}-dieline.json', '--art', tmp + '-art.png', '-o', f'{out}/{aname}.png',
                    '--max', '1024', '--status', 'ready'], check=True, capture_output=True)
    aj = json.load(open(f'{out}/{aname}.json'))
    jrel = f'{VPR}/derivatives/flats/n7/{jd}'
    aj['sources'] = [{'path': f'{jrel}/{stem}-dieline.json', 'sha256': sha(f'{out}/{stem}-dieline.json')},
                     {'path': f'{jrel}/{stem}.svg', 'sha256': sha(f'{out}/{stem}.svg'), 'note': 'art layer rendered at 6 px/mm; raster not kept'},
                     {'path': f'{VPR}/derivatives/faces/{jd}/{face}.png', 'sha256': sha(fp)},
                     {'path': m, 'branch': 'codex/vendor-production', 'commit': COMMIT, 'sha256': fj['master_sha256']}]
    aj['tool']['argv'] = [f'{jrel}/{stem}-dieline.json', '--art', f'{jrel}/{stem}.svg (art layer, 6 px/mm)', '-o', f'{jrel}/{aname}.png', '--max', '1024', '--status', 'ready']
    aj['output']['path'] = f'{jrel}/{aname}.png'
    import shlex
    env = (f"N7_FLOOD='{os.environ['N7_FLOOD']}' " if os.environ.get('N7_FLOOD') else '') + f'N7_D={D:g} '
    aj['regenerate'] = env + f'python {VPR}/tools/workers/n7-a/pouch.py {job} {stem} {face} {W:g} {Hh:g} {fmt} ' + shlex.quote(blurb)
    json.dump(aj, open(f'{out}/{aname}.json', 'w'), indent=1)
    for jf in (f'{out}/{stem}-dieline.json', f'{out}/{stem}.json'):
        s = open(jf).read()
        s = s.replace(REPO + '/', '')
        s = re.sub(r'"' + re.escape(SCR) + r'[^"]*"', f'"{jrel}/{stem}-dieline.svg (merged into {stem}.svg)"', s)
        open(jf, 'w').write(s)
    pj = json.load(open(f'{out}/{stem}.json')); pj.update(atlas=f'{aname}.png', atlas_size=[aj['output']['width'], aj['output']['height']], atlas_px_per_mm=aj['px_per_mm'])
    json.dump(pj, open(f'{out}/{stem}.json', 'w'), indent=1, ensure_ascii=False)
    dims(out, stem, aname)
    print(job, stem, 'arc', round(arc, 1), 'label h', hl, 'atlas', aj['output']['width'], aj['output']['height'])


def dims(out, stem, aname):
    dl = json.load(open(f'{out}/{stem}-dieline.json')); at = json.load(open(f'{out}/{aname}.json')); fl = json.load(open(f'{out}/{stem}.json'))
    f = lambda r, n=2: ', '.join(f'{v:g}' for v in (round(x, n) for x in r))
    L = [f"# {fl['title']}: dimensioned wrap ({stem})", '',
         f"`{fl['job_id']}` · {fl['package_format']} **provisional size {fl['package_mm_WxHxD'].replace('x', ' × ')} game mm** (W × H × D) · "
         f"`dieline.py pouch {' '.join(fl['dieline_args'])}`", '',
         f"Bleed {dl['bleed']} mm, safe {dl['safe']} mm, viewBox `{' '.join(f'{v:g}' for v in dl['viewBox'])}`. Front art: {fl['front_fit']['mode']}.", '',
         '| panel | face | rect x, y, w, h |', '|---|---|---|']
    for p in dl['panels']:
        L.append(f"| {p['name']} | {p.get('face') or '-'} | {f(p['rect'])} |")
    L += ['', f"`{aname}.png` {at['output']['width']} × {at['output']['height']}, {at['px_per_mm']:.3f} px/mm.", '',
          '| face | group | size mm | uv (v down) |', '|---|---|---|---|']
    for kk, v in sorted(at['faces'].items(), key=lambda kv: kv[1]['box_group']):
        L.append(f"| {kk} | {v['box_group']} | {f(v['size_mm'])} | {f(v['uv'], 5)} |")
    L += ['', 'Regenerate: `tools/workers/n7-a/flat.py` builds the dieline and art, then `tools/back_copy.py` adds the side lettering, back copy, study mark and provisional-size line.']
    mode = 'a' if stem != 'flat' and os.path.exists(f'{out}/dimensions.md') else 'w'
    open(f'{out}/dimensions.md', mode).write(('\n' if mode == 'a' else '') + '\n'.join(L) + '\n')


if __name__ == '__main__':
    a = sys.argv[1:]
    build(a[0], a[1], a[2], float(a[3]), float(a[4]), a[5], a[6], label_h=float(a[7]) if len(a) > 7 else None)
