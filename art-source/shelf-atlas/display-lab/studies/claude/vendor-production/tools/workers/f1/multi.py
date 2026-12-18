import sys
from PIL import Image, ImageDraw
J = '/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/flats/jobs'
ims = []
for j in sys.argv[2:]:
    im = Image.open(f'{J}/{j}').convert('RGB'); im.thumbnail((760, 560)); t = Image.new('RGB', (770, 590), 'white'); t.paste(im, (5, 25))
    ImageDraw.Draw(t).text((5, 5), j, fill='black'); ims.append(t)
c = 2; r = (len(ims) + 1) // 2; S = Image.new('RGB', (c * 770, r * 590), 'gray')
for i, t in enumerate(ims): S.paste(t, ((i % c) * 770, (i // c) * 590))
S.save(sys.argv[1])
