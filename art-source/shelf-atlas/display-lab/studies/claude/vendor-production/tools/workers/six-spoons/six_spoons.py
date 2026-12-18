#!/usr/bin/env python3
"""Six Spoons: isolated wordmark from the Sipfruit emblem, plus a 1440 x 460 mm clear sign panel.

Regenerate (from anywhere inside the repository):
  git fetch origin codex/vendor-production
  python art-source/shelf-atlas/display-lab/studies/claude/vendor-production/tools/workers/six-spoons/six_spoons.py

Source: codex/vendor-production@6f983135:art-source/shelf-atlas/display-lab/studies/astra/production/six-spoons/sipfruit.png
(Git LFS; read with git show | git lfs smudge, or from VP_MASTERS when set). Work files go to VP_WORK
(default ./six-spoons-work). Needs Pillow, numpy, OpenCV.
"""
import hashlib, json, os, subprocess, sys
from pathlib import Path
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageOps

HERE = Path(__file__).resolve().parent
REPO = Path(subprocess.run(['git', '-C', str(HERE), 'rev-parse', '--show-toplevel'], capture_output=True, text=True, check=True).stdout.strip())
V = 'art-source/shelf-atlas/display-lab/studies/claude/vendor-production/'
VP = REPO / V
OUT = VP / 'derivatives/signs/six-spoons'
BRANCH, COMMIT = 'codex/vendor-production', '6f983135'
SRC = 'art-source/shelf-atlas/display-lab/studies/astra/production/six-spoons/sipfruit.png'
PROMPT = SRC[:-4] + '.txt'; RECORD = SRC[:-4] + '.json'
SHA = '9279c5f0c5003c99fe7360c61cd01b53de06b15ce6291faa0200cc5dae918961'
TOOL = V + 'tools/workers/six-spoons/six_spoons.py'
REGEN = f'git fetch origin {BRANCH} && python {TOOL}'
WORK = Path(os.environ.get('VP_WORK', 'six-spoons-work')).resolve(); WORK.mkdir(parents=True, exist_ok=True)
PANEL_MM = (1440.0, 460.0)
MARGIN = 0.06                    # clear margin on each side of the panel, fraction of the panel height
TEAL = np.array([7, 61, 68], float)   # #073d44 field from the prompt (measured below)
REGION = (95, 690, 1165, 1075)   # x0, y0, x1, y1: lettering, shadows and underline
FEET = (465, 690, 790, 748)      # creature feet and point above the S-P-O: cleared
RING = {'cx': 623.0, 'cy': 631.0, 'rx': 551.0, 'ry': 551.0, 'half_width': 18.0, 'stub_half_width': 28.0}
UNDERLINE = (270, 925, 1010, 1075)   # gold underline box, protected from the ring-stub pass   # least-squares circle through the gold rule (max residual 13 px)


def blob(path):
    mm = os.environ.get('VP_MASTERS')
    if mm and (Path(mm) / path).exists() and not (Path(mm) / path).read_bytes().startswith(b'version https://git-lfs'):
        return (Path(mm) / path).read_bytes()
    r = subprocess.run(['git', '-C', str(REPO), 'show', f'{COMMIT}:{path}'], capture_output=True)
    if r.returncode:
        raise SystemExit(f'{COMMIT}:{path} not found; git fetch origin {BRANCH}')
    d = r.stdout
    if d.startswith(b'version https://git-lfs'):
        d = subprocess.run(['git', '-C', str(REPO), 'lfs', 'smudge'], input=d, capture_output=True, check=True).stdout
    return d


def write_json(path, rec):
    s = json.dumps(rec, indent=2, ensure_ascii=False)
    assert not any(k in s for k in ('/' + 'tmp/', 'scratch' + 'pad'))
    Path(path).write_text(s + '\n')


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    data = blob(SRC); assert hashlib.sha256(data).hexdigest() == SHA, 'source sha256 mismatch'
    (WORK / 'sipfruit.png').write_bytes(data)
    img = np.array(Image.open(WORK / 'sipfruit.png').convert('RGB'))
    H, W = img.shape[:2]
    bg = np.median(np.concatenate([img[:40].reshape(-1, 3), img[-40:].reshape(-1, 3)]), 0)
    # 1. key the teal field: soft matte from colour distance
    d = np.linalg.norm(img.astype(float) - bg, axis=2)
    t0, t1 = 22.0, 70.0
    a = np.clip((d - t0) / (t1 - t0), 0, 1)
    # 2. region and creature feet
    keep = np.zeros((H, W), np.float32)
    x0, y0, x1, y1 = REGION; keep[y0:y1, x0:x1] = 1
    fx0, fy0, fx1, fy1 = FEET; keep[fy0:fy1, fx0:fx1] = 0
    a *= keep
    # 3. the circular gold rule: drop it inside an annulus wherever the matte is thin (an opening with a
    #    disc wider than the rule removes it but keeps the letters, shadows and underline)
    yy, xx = np.mgrid[0:H, 0:W]
    rn = np.hypot((xx - RING['cx']) / RING['rx'], (yy - RING['cy']) / RING['ry'])
    ann = np.abs(rn - 1) * (RING['rx'] + RING['ry']) / 2 < RING['half_width']
    hard = (a > 0.5).astype(np.uint8) * 255
    thick = cv2.morphologyEx(hard, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (29, 29)))
    thick = cv2.dilate(thick, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    a[ann & (thick == 0)] = 0
    # 4. keep only the large connected parts (lettering, shadow and underline); specks and ring stubs go
    hard = (a > 0.3).astype(np.uint8) * 255
    n, lab, st, _ = cv2.connectedComponentsWithStats(hard)
    big = np.zeros((H, W), bool)
    for i in range(1, n):
        if st[i, 4] > 2500:
            big |= lab == i
    big = cv2.dilate(big.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    a[~big] = 0
    # 4b. ring stubs that survive where the rule meets a letter shadow: inside a wider annulus, drop
    #     ring-orange pixels unless they touch the cream letter faces or lie on the underline
    f = img.astype(int); R, G, Bc = f[..., 0], f[..., 1], f[..., 2]
    ringcol = (R > 165) & (G > 95) & (G < 190) & (Bc < 90)
    cream = ((R > 215) & (G > 195) & (Bc > 110)).astype(np.uint8)
    protect = cv2.dilate(cream, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))) > 0
    ux0, uy0, ux1, uy1 = UNDERLINE; protect[uy0:uy1, ux0:ux1] = True
    band = np.abs(rn - 1) * (RING['rx'] + RING['ry']) / 2 < RING['stub_half_width']
    stub = band & ringcol & ~protect
    stub = cv2.dilate(stub.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    a[stub & ~protect] = 0
    # 4c. haze: low-alpha fringe that is not attached to a letter, shadow or underline body goes to 0
    core = (a > 0.6).astype(np.uint8) * 255
    n, lab, st, _ = cv2.connectedComponentsWithStats(core)
    body = np.zeros_like(core)
    for i in range(1, n):
        if st[i, 4] > 2500:
            body[lab == i] = 255
    near = cv2.dilate(body, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0
    a[(a <= 0.6) & ~near] = 0
    # 4d. counters: enclosed holes stay fully transparent; their anti-aliased rim is snapped (alpha < 0.55 -> 0,
    #     otherwise 1) within 3 px of the hole so no tinted haze shows against a light panel
    holes = (a < 0.5).astype(np.uint8) * 255
    n, lab, st, _ = cv2.connectedComponentsWithStats(holes)
    enc = np.zeros_like(holes)
    for i in range(1, n):
        x, y, w_, h_, ar = st[i]
        if x > 0 and y > 0 and x + w_ < W and y + h_ < H and ar < 60000:
            enc[lab == i] = 255
    rim = (cv2.dilate(enc, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0) & (enc == 0)
    a[enc > 0] = 0
    a[rim] = np.where(a[rim] < 0.55, 0.0, 1.0)
    # counters stay transparent: they are teal field, so the key leaves them at alpha 0 (no hole filling)
    # 5. decontaminate edge colour: F = B + (I - B) / alpha
    al = a[..., None]
    rgb = np.where(al > 0.02, bg + (img.astype(float) - bg) / np.maximum(al, 0.02), img)
    rgb = np.clip(rgb, 0, 255).astype(np.uint8)
    A8 = (a * 255).round().astype(np.uint8)
    ys, xs = np.where(A8 > 4)
    bx0, by0, bx1, by1 = xs.min() - 6, ys.min() - 6, xs.max() + 7, ys.max() + 7
    wm = np.dstack([rgb, A8])[by0:by1, bx0:bx1]
    Image.fromarray(wm, 'RGBA').save(OUT / 'wordmark.png', optimize=True)
    ww, wh = wm.shape[1], wm.shape[0]
    src_rec = {'path': SRC, 'branch': BRANCH, 'commit': COMMIT, 'ref': f'{BRANCH}@{COMMIT}:{SRC}', 'sha256': SHA, 'pixels': [W, H],
               'prompt': f'{BRANCH}@{COMMIT}:{PROMPT}', 'record': f'{BRANCH}@{COMMIT}:{RECORD}', 'parent_job': 'retail/bluebellion-kiosk'}
    method = (f'teal field ({", ".join(str(int(v)) for v in bg)}) keyed by colour distance (soft ramp {t0:g}-{t1:g}); kept only the box {list(REGION)} '
              f'with the creature feet and point {list(FEET)} cleared; the circular gold rule (ellipse centre {RING["cx"]:g},{RING["cy"]:g}, radii {RING["rx"]:g} x {RING["ry"]:g}) '
              f'removed inside a ±{RING["half_width"]:g} px annulus wherever the matte is thinner than a 29 px disc (the rule is about 20 px wide); components under 2500 px dropped; ring-orange stubs inside a ±28 px band removed unless within 6 px of a cream letter face or on the underline; '
              'enclosed counters set to alpha 0 with their 3 px anti-aliased rim snapped to 0 or 1; low-alpha fringe (alpha ≤ 0.6) not within 3 px of a letter, shadow or underline body set to 0; '
              'edge colour unmixed from the teal; letter counters left transparent (no hole fill); straight alpha')
    write_json(OUT / 'wordmark.json', {'job_id': 'signs/six-spoons', 'output': str((OUT / 'wordmark.png').relative_to(REPO)),
               'source': src_rec, 'crop_px': [int(bx0), int(by0), int(ww), int(wh)], 'output_px': [ww, wh], 'alpha': 'straight',
               'keeps': ['lettering', 'plum shadows', 'gold underline', 'transparent counters'], 'removed': ['outer circular rule', 'Sipfruit creature', 'teal field'],
               'method': method, 'status': 'ready', 'tool': TOOL, 'regenerate': REGEN,
               'note': 'Bluebellion job untouched; the full emblem stays intact for the side blades.'})
    # 6. the 1440 x 460 mm clear panel at native px (no upscale)
    pw_mm, ph_mm = PANEL_MM
    m = MARGIN * ph_mm
    s_mm = max(ww / (pw_mm - 2 * m), wh / (ph_mm - 2 * m))   # px per mm so the wordmark fits at native px
    PWpx, PHpx = int(round(pw_mm * s_mm)), int(round(ph_mm * s_mm))
    canvas = Image.new('RGBA', (PWpx, PHpx), (0, 0, 0, 0))
    canvas.alpha_composite(Image.open(OUT / 'wordmark.png'), ((PWpx - ww) // 2, (PHpx - wh) // 2))
    canvas.save(OUT / 'sign-1440x460.png', optimize=True)
    occ_w, occ_h = ww / s_mm, wh / s_mm
    write_json(OUT / 'sign.json', {'job_id': 'signs/six-spoons', 'output': str((OUT / 'sign-1440x460.png').relative_to(REPO)),
               'source': src_rec, 'wordmark': str((OUT / 'wordmark.png').relative_to(REPO)),
               'panel_mm': list(PANEL_MM), 'panel_px': [PWpx, PHpx], 'px_per_mm': round(s_mm, 4), 'mm_per_px': round(1 / s_mm, 4),
               'wordmark_mm': [round(occ_w, 1), round(occ_h, 1)], 'margin_mm_min': round(min((pw_mm - occ_w) / 2, (ph_mm - occ_h) / 2), 1),
               'placement': 'wordmark centred on a clear transparent panel, as large as fits inside a margin of 6 % of the panel height, at the wordmark\'s native px (no upscale)',
               'status': 'ready', 'size_note': 'panel size from Astra (1440 x 460 mm of clear panel); provisional until the counter is built', 'tool': TOOL, 'regenerate': REGEN})
    # 7. game WebPs (512, 1024) of the wordmark
    r = subprocess.run([sys.executable, str(VP / 'tools/game_derivative.py'), str(OUT / 'wordmark.png'), '--kind', 'logo', '--out', str(OUT / 'game'),
                        '--name', 'six-spoons', '--sizes', '512,1024', '--status', 'ready', '--title', 'Six Spoons', '--prompt-file', str(WORK / 'prompt.txt')]
                       if (WORK / 'prompt.txt').write_bytes(blob(PROMPT)) else [], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr[-600:])
    for f in (OUT / 'game').glob('*.json'):
        g = json.load(open(f)); g.update(job_id='signs/six-spoons', source=src_rec, wired=False, tool={'script': TOOL, 'regenerate': REGEN})
        s = json.dumps(g, indent=2, ensure_ascii=False).replace(str(WORK) + '/', '(work)/').replace(str(REPO) + '/', '')
        f.write_text(s + '\n')
    for f in (OUT / 'game').glob('*.txt'):
        f.write_text(f.read_text().replace(str(WORK) + '/', '').replace(str(REPO) + '/', ''))
    # 8. proof: colour and gray, on light and dark, plus a 96 px row
    wmi = Image.open(OUT / 'wordmark.png'); tw = 760
    wsm = wmi.resize((tw, int(wmi.height * tw / wmi.width)), Image.LANCZOS)
    cells = []
    for bgc in ((246, 242, 232), (14, 16, 22), (7, 61, 68)):
        for gray in (False, True):
            c = Image.new('RGBA', (tw + 40, wsm.height + 40), bgc + (255,))
            w2 = wsm
            if gray:
                g = ImageOps.grayscale(wsm.convert('RGB')).convert('RGBA'); g.putalpha(wsm.getchannel('A')); w2 = g
            c.alpha_composite(w2, (20, 20)); cells.append(c)
    small = wmi.resize((int(wmi.width * 96 / wmi.height), 96), Image.LANCZOS)
    rowc = []
    for bgc in ((246, 242, 232), (14, 16, 22)):
        for gray in (False, True):
            c = Image.new('RGBA', (small.width + 20, 116), bgc + (255,))
            w2 = small
            if gray:
                g = ImageOps.grayscale(small.convert('RGB')).convert('RGBA'); g.putalpha(small.getchannel('A')); w2 = g
            c.alpha_composite(w2, (10, 10)); rowc.append(c)
    cw, ch = cells[0].size
    P = Image.new('RGB', (2 * cw + 30, 3 * ch + 4 * 10 + 30 + 2 * 126 + 20), (220, 218, 212))
    dr = ImageDraw.Draw(P); dr.text((10, 8), 'six-spoons wordmark · colour | gray on light, dark and the emblem teal · then 96 px', fill=(20, 20, 20))
    for i, c in enumerate(cells):
        P.paste(c.convert('RGB'), (10 + (i % 2) * (cw + 10), 30 + (i // 2) * (ch + 10)))
    y = 30 + 3 * (ch + 10)
    for i, c in enumerate(rowc):
        P.paste(c.convert('RGB'), (10 + (i % 2) * (c.width + 10), y + (i // 2) * 126))
    P.save(OUT / 'proof.jpg', quality=88)
    write_json(OUT / 'proof.json', {'job_id': 'signs/six-spoons', 'output': str((OUT / 'proof.jpg').relative_to(REPO)), 'source': src_rec,
               'contents': 'wordmark in colour and gray on light, dark and #073d44, then 96 px tall in colour and gray on light and dark', 'tool': TOOL, 'regenerate': REGEN})
    print('wordmark', ww, wh, 'panel px', PWpx, PHpx, 'px/mm', round(s_mm, 4))


if __name__ == '__main__':
    main()
