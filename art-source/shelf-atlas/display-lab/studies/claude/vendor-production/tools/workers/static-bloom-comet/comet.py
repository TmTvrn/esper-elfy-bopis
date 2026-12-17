#!/usr/bin/env python3
"""Static Bloom · Comet edition: badge face, cuff-pair face-2, mark, type, proof and game WebPs.

Regenerate (from anywhere inside the repository):
  python art-source/shelf-atlas/display-lab/studies/claude/vendor-production/tools/workers/static-bloom-comet/comet.py

The master is codex/vendor-production@de2c979f:art-source/shelf-atlas/display-lab/studies/astra/production/static-bloom/comet.png
(Git LFS). The script reads it with `git show de2c979f:<path> | git lfs smudge` in the repository, or from VP_MASTERS
(a checkout of codex/vendor-production at de2c979f or later) when that is set. Fetch first if the commit is missing:
  git fetch origin codex/vendor-production
Needs Pillow, numpy, OpenCV, cairosvg, fontTools and uharfbuzz (the vendor-production tools).
Working files go to VP_WORK (default: a folder named static-bloom-comet-work in the current directory).
"""
import hashlib, io, json, os, shutil, subprocess, sys
from pathlib import Path
import numpy as np
import cv2
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
REPO = Path(subprocess.run(['git', '-C', str(HERE), 'rev-parse', '--show-toplevel'], capture_output=True, text=True, check=True).stdout.strip())
V = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/'
VP = REPO / V
JOB = 'studies/static-bloom-ear-cuffs'
JD = JOB.replace('/', '__')
OUT = VP / 'derivatives/faces' / JD
GAME = VP / 'derivatives/game/faces' / JD
ARCHIVE = V + 'derivatives/faces/_archive/studies__static-bloom-ear-cuffs__four-petal/'
BRANCH, COMMIT = 'codex/vendor-production', 'de2c979f'
MPATH = 'art-source/shelf-atlas/display-lab/studies/astra/production/static-bloom/comet.png'
PPATH = 'art-source/shelf-atlas/display-lab/studies/astra/production/static-bloom/comet.txt'
JPATH = 'art-source/shelf-atlas/display-lab/studies/astra/production/static-bloom/comet.json'
MSHA = 'dacc55e9b8e7e21b4c774a385a5f3252f8c9c942558baedc0f459b587c432cd9'
GAP_Y = 630           # the clear dark gap between the badge and the cuffs
PY = sys.executable
WORK = Path(os.environ.get('VP_WORK', 'static-bloom-comet-work')).resolve(); WORK.mkdir(parents=True, exist_ok=True)
TOOL = V + 'tools/workers/static-bloom-comet/comet.py'
REGEN = 'python ' + TOOL


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def git_blob(path):
    r = subprocess.run(['git', '-C', str(REPO), 'show', f'{COMMIT}:{path}'], capture_output=True)
    if r.returncode:
        raise SystemExit(f'{COMMIT}:{path} not found; run git fetch origin {BRANCH} or set VP_MASTERS')
    data = r.stdout
    if data.startswith(b'version https://git-lfs'):
        data = subprocess.run(['git', '-C', str(REPO), 'lfs', 'smudge'], input=data, capture_output=True, check=True).stdout
    return data


def master_bytes(path):
    mm = os.environ.get('VP_MASTERS')
    if mm and (Path(mm) / path).exists():
        return (Path(mm) / path).read_bytes()
    return git_blob(path)


def rec(out, **kw):
    out = Path(out)
    r = {'job_id': JOB, 'output': str(out.relative_to(REPO)),
         'master': {'path': MPATH, 'branch': BRANCH, 'commit': COMMIT, 'ref': f'{BRANCH}@{COMMIT}:{MPATH}', 'sha256': MSHA,
                    'size': [1122, 1402], 'prompt': f'{BRANCH}@{COMMIT}:{PPATH}', 'record': f'{BRANCH}@{COMMIT}:{JPATH}'},
         'edition': 'Comet (approved; replaces the four-petal edition, archived at ' + ARCHIVE + ')',
         'status': 'ready', 'worker': 'static-bloom-comet',
         'tool': {'script': TOOL, 'regenerate': REGEN}}
    if out.suffix == '.png':
        im = Image.open(out); r['output_size'] = list(im.size); r['alpha'] = im.mode == 'RGBA'
    r.update(kw)
    s = json.dumps(r, indent=2, ensure_ascii=False)
    assert not any(k in s for k in ('/' + 'tmp/', 'scratch' + 'pad'))
    out.with_suffix('.json').write_text(s + '\n')


def cutout(src, dst, args):
    rep = WORK / (Path(dst).stem + '.rep.json')
    subprocess.run([PY, str(VP / 'tools/cutout.py'), str(src), str(dst), '--report', str(rep)] + args, check=True, capture_output=True)
    r = json.load(open(rep))
    return {k: r.get(k) for k in ('mode', 'confidence', 'fringe', 'halo_ratio', 'alpha_coverage', 'bbox')}


def make_mark(face_png, dst, erode=40):
    face = np.array(Image.open(face_png).convert('RGBA'))
    rgb, a = face[:, :, :3], face[:, :, 3]
    ins = cv2.erode((a > 128).astype(np.uint8) * 255, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (erode, erode)))
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV); H, S, Vv = [hsv[:, :, i].astype(int) for i in range(3)]
    blue = (H > 88) & (H < 140) & (S > 55)
    con = (((Vv > 105) | ((S > 110) & (Vv > 75))) & (ins > 0) & ~blue).astype(np.uint8) * 255
    con = cv2.morphologyEx(con, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (4, 4)))
    con = cv2.morphologyEx(con, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(con)
    keep = np.zeros_like(con)
    for i in range(1, n):
        if st[i, 4] > 600:
            keep[lab == i] = 255
    n, lab, st, _ = cv2.connectedComponentsWithStats(255 - keep)
    for i in range(1, n):
        if st[i, 4] < 350:          # fill specks only; the round O counters stay open
            keep[lab == i] = 255
    keep = cv2.GaussianBlur(keep, (3, 3), 0)
    ys, xs = np.where(keep > 8)
    x0, x1, y0, y1 = xs.min() - 4, xs.max() + 5, ys.min() - 4, ys.max() + 5
    Image.fromarray(np.dstack([rgb, keep])[y0:y1, x0:x1], 'RGBA').save(dst, optimize=True)
    return [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]


def main():
    OUT.mkdir(parents=True, exist_ok=True); GAME.mkdir(parents=True, exist_ok=True)
    data = master_bytes(MPATH)
    assert hashlib.sha256(data).hexdigest() == MSHA, 'master sha256 mismatch'
    m = WORK / 'comet.png'; m.write_bytes(data)
    (WORK / 'comet.txt').write_bytes(master_bytes(PPATH))
    im = Image.open(m).convert('RGB')
    top, bot = WORK / 'top.png', WORK / 'bottom.png'
    im.crop((0, 0, im.width, GAP_Y + 10)).save(top); im.crop((0, GAP_Y, im.width, im.height)).save(bot)
    # face: the badge
    r = cutout(top, OUT / 'face.png', ['--mode', 'flat', '--pad', '8'])
    rec(OUT / 'face.png', face='Comet badge (title patch, top of the master)', crop_rect=[0, 0, im.width, GAP_Y + 10],
        method='crop above the clear gap at y≈630, then tools/cutout.py --mode flat --pad 8 (navy cyclorama keyed out; the badge is enclosed by its neon rim so the dark plate stays); straight alpha',
        cutout_report=r, placement={'board': 'charms', 'fixture': 'Charmbar shared charm rail', 'title': 'Light-up ear cuffs'})
    # face-2: the cuff pair on its display
    r = cutout(bot, OUT / 'face-2.png', ['--mode', 'grabcut', '--rect', '10,15,1100,740', '--pad', '8'])
    rec(OUT / 'face-2.png', face='Comet cuff pair (one shut, one open) on the flocked fin display and plinth, below the gap',
        crop_rect=[0, GAP_Y, im.width, im.height - GAP_Y],
        method='crop below the clear gap at y≈630, then tools/cutout.py --mode grabcut --rect 10,15,1100,740 --pad 8; straight alpha',
        cutout_report=r)
    # mark
    box = make_mark(OUT / 'face.png', OUT / 'mark.png')
    rec(OUT / 'mark.png', mark='Comet symbol (coral bead with three lime trails) plus the STATIC / Bloom wordmark',
        crop_in_face=box, checks={'hollow_Os': 'counters left transparent (holes over 350 px are never filled)', 'lime_traces': 3},
        method='from face.png: inset 40 px from the neon rim, keep bright or saturated pixels (V>105, or S>110 and V>75), drop the blue plate glow (hue 88-140, S>55), open 4, close 5, keep components over 600 px, fill holes under 350 px; trimmed')
    # type
    spec = {'job_id': JOB, 'name': 'type', 'font': 'Inter Display', 'weight': 900, 'italic': True, 'lines': [
        {'text': 'STATIC', 'size': 140, 'fill': '#d7dbe1', 'outline': {'color': '#ff3b5c', 'width': 5}, 'tracking': 0.02},
        {'text': 'Bloom', 'size': 150, 'fill': '#d6f52a', 'outline': {'color': '#1c1840', 'width': 7}}],
        'corrections': 'Comet edition: silver STATIC with a red edge and chartreuse Bloom with round open Os; no flower glyphs.',
        'source': {'proposed_use': 'Pack lettering for Light-up ear cuffs (studies/static-bloom-ear-cuffs), Comet edition',
                   'board': 'charms', 'files': [MPATH, PPATH]}}
    sp = OUT / 'type.spec.json'; sp.write_text(json.dumps(spec, indent=1) + '\n')
    subprocess.run([PY, str(VP / 'tools/lettering.py'), 'build', str(sp), '--out', str(OUT)], check=True, capture_output=True)
    shutil.move(OUT / 'type-live.svg', OUT / 'type.svg')
    for svg, js in ((OUT / 'type.svg', OUT / 'type-live.json'), (OUT / 'type-outlined.svg', OUT / 'type-outlined.json')):
        d = json.load(open(js)); js.unlink()
        rec(svg, method='tools/lettering.py build type.spec.json', spec=str(sp.relative_to(REPO)), fonts=d.get('fonts'), text=d.get('text'),
            output_size=d.get('output_size'), output_units='SVG px')
    import cairosvg
    tpng = WORK / 'type.png'
    cairosvg.svg2png(url=str(OUT / 'type-outlined.svg'), write_to=str(tpng), output_height=400)
    t = Image.open(tpng).convert('RGBA'); b = Image.new('RGBA', t.size, (20, 18, 42, 255)); b.alpha_composite(t); b.convert('RGB').save(tpng)
    # proof, neighbours: other charm-rail faces that exist
    neigh = [VP / 'derivatives/faces' / n / 'face.png' for n in ('gear__blinkcase-orbit-charm', 'gear__clink-club-chime-bracelet', 'gear__charmstorm-letter-studio', 'toys__loopie-charm-stand')]
    neigh = [n for n in neigh if n.exists()]
    subprocess.run([PY, str(VP / 'tools/face_proof.py'), '--job', JOB, '--master', str(m), '--face', str(OUT / 'face.png'),
                    '--mark', str(OUT / 'mark.png'), '--type', str(tpng), '--neighbors'] + [str(n) for n in neigh] + ['--out', str(OUT / 'proof.jpg')],
                   check=True, capture_output=True)
    rec(OUT / 'proof.jpg', method='tools/face_proof.py (master | face | mark | type, then a mixed charm-rail row at 96 px in colour and gray)',
        neighbors=[str(n.relative_to(REPO)) for n in neigh])
    # game WebPs (512 and 1024), not wired
    for name, kind in (('face', 'face'), ('mark', 'logo'), ('face-2', 'sign')):
        subprocess.run([PY, str(VP / 'tools/game_derivative.py'), str(OUT / f'{name}.png'), '--kind', kind, '--out', str(GAME), '--name', name,
                        '--sizes', '512,1024', '--status', 'ready', '--title', 'Static Bloom · Comet', '--prompt-file', str(WORK / 'comet.txt')],
                       check=True, capture_output=True)
    for f in GAME.glob('*.json'):
        d = json.load(open(f))
        d.update({'job_id': JOB, 'wired': False, 'edition': 'Comet',
                  'master': {'path': MPATH, 'branch': BRANCH, 'commit': COMMIT, 'sha256': MSHA, 'prompt': f'{BRANCH}@{COMMIT}:{PPATH}'},
                  'tool': {'script': TOOL, 'regenerate': REGEN}})
        s = json.dumps(d, indent=2, ensure_ascii=False)
        s = s.replace(str(WORK) + '/', '(work)/').replace(str(REPO) + '/', '')
        assert not any(k in s for k in ('/' + 'tmp/', 'scratch' + 'pad')), f
        f.write_text(s + '\n')
    for f in GAME.glob('*.txt'):
        f.write_text(f.read_text().replace(str(WORK) + '/', '').replace(str(REPO) + '/', ''))
    print('ok', OUT)


if __name__ == '__main__':
    main()
