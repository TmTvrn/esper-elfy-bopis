#!/usr/bin/env python3
"""Reproduce a fits atlas from its tracked dressed SVG.

usage: render_art.py DRESSED.svg DIELINE.json --px-per-mm S -o ATLAS.png [--status ready]

The dressed SVG links its art by repo-relative paths. A linked file that is not in this checkout
(the Split Grins mark lives only at 3fc7db0) is read with `git show <commit>:<path>`, or from a
checkout of that commit named by the VP_MASTERS environment variable. The art layer alone is
rasterised with cairosvg at S px/mm, handed to tools/flat_to_texture.py, and the temporary raster is
deleted. The atlas JSON records only repo-relative paths, commits and sha256 values.
"""
import argparse, hashlib, io, json, os, re, subprocess, sys, tempfile
import cairosvg
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
VP = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
REPO = subprocess.check_output(['git', '-C', VP, 'rev-parse', '--show-toplevel'], text=True).strip()
PINNED = {'art-source/shelf-atlas/display-lab/studies/astra/finishing/grins/split-grins.svg': '3fc7db071575e55bfbefeb4265289b87067fab58'}


def sha(b): return hashlib.sha256(b).hexdigest()
def rel(p): return os.path.relpath(os.path.abspath(p), REPO)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('dressed'); ap.add_argument('dieline'); ap.add_argument('--px-per-mm', type=float, required=True)
    ap.add_argument('-o', '--output', required=True); ap.add_argument('--status', default='ready')
    a = ap.parse_args()
    svg = open(a.dressed).read(); base = os.path.dirname(os.path.abspath(a.dressed))
    tmp = tempfile.mkdtemp(prefix='fits-art-'); sources = []
    def resolve(m):
        href = m.group(1); path = os.path.normpath(os.path.join(base, href)); r = rel(path)
        if os.path.exists(path):
            data = open(path, 'rb').read(); sources.append({'path': r, 'sha256': sha(data)}); return f'href="{path}"'
        commit = PINNED.get(r)
        if not commit: sys.exit(f'missing linked art {r}')
        local = os.path.join(os.environ.get('VP_MASTERS', ''), r)
        data = open(local, 'rb').read() if os.environ.get('VP_MASTERS') and os.path.exists(local) else subprocess.check_output(['git', '-C', REPO, 'show', f'{commit}:{r}'])
        out = os.path.join(tmp, os.path.basename(r)); open(out, 'wb').write(data)
        sources.append({'path': r, 'commit': commit, 'sha256': sha(data)}); return f'href="{out}"'
    svg = re.sub(r'href="([^"#][^"]*)"', resolve, svg)
    art = re.sub(r'(<g inkscape:groupmode="layer" inkscape:label="(?!art")[a-z_]+")', r'\1 style="display:none"', svg)
    art = re.sub(r'<rect x="[^"]+" y="[^"]+" width="[^"]+" height="[^"]+" fill="#ffffff"/>', '', art, count=1)
    dl = json.load(open(a.dieline)); vb = dl['viewBox']; s = a.px_per_mm
    raster = os.path.join(tmp, 'art.png'); svgp = os.path.join(tmp, 'art.svg'); open(svgp, 'w').write(art)
    Image.open(io.BytesIO(cairosvg.svg2png(url=svgp, output_width=round(vb[2] * s), output_height=round(vb[3] * s), unsafe=True))).save(raster)
    subprocess.run([sys.executable, os.path.join(VP, 'tools', 'flat_to_texture.py'), a.dieline, '--art', raster, '-o', a.output, '--status', a.status], check=True, capture_output=True)
    aj = json.load(open(os.path.splitext(a.output)[0] + '.json'))
    seen = set(); srcs = []
    for x in [{'path': rel(a.dieline), 'sha256': sha(open(a.dieline, 'rb').read())}, {'path': rel(a.dressed), 'sha256': sha(open(a.dressed, 'rb').read())}] + sources:
        if x['path'] not in seen: seen.add(x['path']); srcs.append(x)
    aj['sources'] = srcs
    aj['tool'] = {'script': 'tools/flat_to_texture.py', 'argv': [rel(a.dieline), '--art', rel(a.dressed) + f' (art layer only, rasterised at {s:g} px/mm by tools/workers/fits/render_art.py; the raster is not kept)', '-o', rel(a.output), '--status', a.status],
                  'wrapper': 'tools/workers/fits/render_art.py ' + ' '.join([rel(a.dressed), rel(a.dieline), '--px-per-mm', f'{s:g}', '-o', rel(a.output)])}
    aj['art_note'] = f'Reproducible: tools/workers/fits/render_art.py {rel(a.dressed)} {rel(a.dieline)} --px-per-mm {s:g} -o {rel(a.output)}'
    json.dump(aj, open(os.path.splitext(a.output)[0] + '.json', 'w'), indent=1)
    for f in os.listdir(tmp): os.remove(os.path.join(tmp, f))
    os.rmdir(tmp)
    print(rel(a.output), aj['output']['width'], aj['output']['height'], round(aj['px_per_mm'], 4))


if __name__ == '__main__':
    main()
