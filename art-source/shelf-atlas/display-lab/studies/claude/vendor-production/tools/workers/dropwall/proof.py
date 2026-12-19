#!/usr/bin/env python3
"""proof.py wall.png proof.png: the cutout on black, white and mid-gray at full size, then the same at 96 px tall."""
import sys
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA')
BG = [('black', (0, 0, 0)), ('white', (255, 255, 255)), ('mid-gray', (128, 128, 128))]
small = im.resize((max(1, round(im.width * 96 / im.height)), 96), Image.LANCZOS)
g = 16
W = 3 * im.width + 4 * g
H = 40 + im.height + g + 30 + 96 + g + 30
sheet = Image.new('RGB', (W, H), (232, 230, 224))
d = ImageDraw.Draw(sheet)
try:
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 16)
except Exception:
    f = ImageFont.load_default()
d.text((g, 10), f'Drop Wall loose cutout  {im.width}x{im.height}  straight alpha', fill=(20, 20, 20), font=f)
for i, (name, c) in enumerate(BG):
    x = g + i * (im.width + g)
    for y, img in ((40, im), (40 + im.height + g + 30, small)):
        tile = Image.new('RGBA', img.size, c + (255,)); tile.alpha_composite(img)
        sheet.paste(tile.convert('RGB'), (x, y))
    d.text((x, 40 + im.height + 4), f'{name} · full', fill=(40, 40, 40), font=f)
    d.text((x, 40 + im.height + g + 30 + 96 + 4), f'{name} · 96 px', fill=(40, 40, 40), font=f)
sheet.save(out, optimize=True)
print(out, sheet.size)
