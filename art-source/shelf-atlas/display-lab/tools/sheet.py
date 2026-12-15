# Contact sheet of one display's image pool, for looking at the photos before choosing crops.
# python3 -I tools/sheet.py NN OUT.png   -> labelled grid (file name and pixel size under each image)
import sys, os, re, json
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__)); lab = os.path.dirname(here); photos = os.path.join(lab, '..', 'research', 'photos')
src = open(os.path.join(lab, 'lab', 'items.js'), encoding='utf8').read()
pools = json.loads(re.search(r'export const POOLS = (\{.*\})', src).group(1))
nid, out = sys.argv[1], sys.argv[2]
files = pools[nid]; cell = 300; cols = 4; rows = (len(files) + cols - 1) // cols
sheet = Image.new('RGB', (cols * cell, rows * (cell + 28)), (40, 40, 40)); d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(os.path.join(photos, f)).convert('RGB'); W, H = im.size; im.thumbnail((cell - 8, cell - 8))
    x, y = (i % cols) * cell, (i // cols) * (cell + 28)
    sheet.paste(im, (x + 4, y + 4)); d.text((x + 4, y + cell + 2), f'{f} {W}x{H}', fill=(255, 255, 160))
sheet.save(out); print(out, len(files), 'images')
