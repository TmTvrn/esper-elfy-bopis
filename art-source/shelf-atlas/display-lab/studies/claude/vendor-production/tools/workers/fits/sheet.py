import os
VP_SCRATCH = os.environ.get('VP_SCRATCH', '.')   # working folder for configs, temporary rasters and renders
VP_MASTERS = os.environ.get('VP_MASTERS', '')    # read-only checkout of codex/vendor-production @ 3fc7db0 (masters, loop.glb)
import sys
from PIL import Image, ImageOps, ImageDraw
d = sys.argv[1]; title = sys.argv[2] if len(sys.argv) > 2 else d
K = ['front_eye_1620', 'front_cart_950', 'three_quarter', 'top_cutaway']
S = Image.new('RGB', (1400, 1080), 'white'); D = ImageDraw.Draw(S)
for i, k in enumerate(K):
    im = Image.open(f'{d}/{k}.png').convert('RGB'); S.paste(im.resize((700, 525)), ((i % 2) * 700, 30 + (i // 2) * 525)); D.text(((i % 2) * 700 + 8, 34 + (i // 2) * 525), k, fill='white')
D.text((8, 8), title, fill='black'); S.save(f'{d}/_sheet.png')
