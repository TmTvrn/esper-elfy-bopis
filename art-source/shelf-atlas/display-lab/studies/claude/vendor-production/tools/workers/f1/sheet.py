import sys, glob, os
from PIL import Image, ImageDraw
F = '/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces'
jobs = sys.argv[2:]
tiles = []
for j in jobs:
    for p in sorted(glob.glob(f'{F}/{j.replace("/", "__")}/face*.png')):
        im = Image.open(p).convert('RGBA'); im.thumbnail((300, 300))
        t = Image.new('RGB', (310, 330), (120, 120, 120)); t.paste(im, ((310 - im.width) // 2, 5), im)
        ImageDraw.Draw(t).text((4, 312), j.split('/')[-1][:30] + ' ' + os.path.basename(p), fill=(255, 255, 0))
        tiles.append(t)
cols = 5; rows = (len(tiles) + cols - 1) // cols
S = Image.new('RGB', (cols * 310, rows * 330), (60, 60, 60))
for i, t in enumerate(tiles): S.paste(t, ((i % cols) * 310, (i // cols) * 330))
S.save(sys.argv[1])
