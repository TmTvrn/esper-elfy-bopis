# zoom.py master x y w h scale out [poly-json]
import sys, json
from PIL import Image, ImageDraw, ImageFont
m, x, y, w, h, s, out = sys.argv[1], *map(int, sys.argv[2:7]), sys.argv[7]
im = Image.open(m).convert('RGB').crop((x, y, x + w, y + h)).resize((w * s, h * s), Image.LANCZOS)
d = ImageDraw.Draw(im)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
step = 20 if w <= 400 else 50
for gx in range((x // step + 1) * step, x + w, step):
    X = (gx - x) * s; d.line([(X, 0), (X, h * s)], fill=(0, 255, 255) if gx % 100 == 0 else (0, 160, 160), width=1)
    if gx % 100 == 0 or step == 20 and gx % 40 == 0: d.text((X + 2, 2), str(gx), fill=(255, 255, 0), font=f)
for gy in range((y // step + 1) * step, y + h, step):
    Y = (gy - y) * s; d.line([(0, Y), (w * s, Y)], fill=(0, 255, 255) if gy % 100 == 0 else (0, 160, 160), width=1)
    if gy % 100 == 0 or step == 20 and gy % 40 == 0: d.text((2, Y + 2), str(gy), fill=(255, 255, 0), font=f)
if len(sys.argv) > 8:
    P = json.loads(sys.argv[8])
    d.line([((px - x) * s, (py - y) * s) for px, py in P + [P[0]]], fill=(255, 0, 0), width=2)
im.save(out)
