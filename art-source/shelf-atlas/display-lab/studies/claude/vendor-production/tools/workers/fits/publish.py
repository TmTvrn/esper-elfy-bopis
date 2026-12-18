import os
VP_SCRATCH = os.environ.get('VP_SCRATCH', '.')   # working folder for configs, temporary rasters and renders
VP_MASTERS = os.environ.get('VP_MASTERS', '')    # read-only checkout of codex/vendor-production @ 3fc7db0 (masters, loop.glb)
"""Copy renders (colour + gray) into derivatives/flats/fits/<product>/<variant>/renders and return measurements."""
import json, os, shutil, sys, hashlib
from PIL import Image, ImageOps
FITS = '/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/flats/fits'
K = ['front_eye_1620', 'front_cart_950', 'three_quarter', 'top_cutaway']
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def publish(src, dst):
    os.makedirs(f'{FITS}/{dst}/renders', exist_ok=True); files = []
    for k in K:
        im = Image.open(f'{src}/{k}.png').convert('RGB')
        im.save(f'{FITS}/{dst}/renders/{k}.png', optimize=True)
        ImageOps.grayscale(im).save(f'{FITS}/{dst}/renders/{k}-gray.png', optimize=True)
        files += [f'renders/{k}.png', f'renders/{k}-gray.png']
    sheet = Image.new('RGB', (1400, 1050))
    for i, k in enumerate(K): sheet.paste(Image.open(f'{src}/{k}.png').convert('RGB').resize((700, 525)), ((i % 2) * 700, (i // 2) * 525))
    sheet.save(f'{FITS}/{dst}/renders/sheet.jpg', quality=88)
    ImageOps.grayscale(sheet).save(f'{FITS}/{dst}/renders/sheet-gray.jpg', quality=88)
    return files + ['renders/sheet.jpg', 'renders/sheet-gray.jpg'], json.load(open(f'{src}/_meas.json'))
