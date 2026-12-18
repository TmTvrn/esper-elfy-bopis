import sys
from PIL import Image, ImageDraw
src, out, x0,y0,x1,y1 = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7])
step = int(sys.argv[7]) if len(sys.argv)>7 else 20
im = Image.open(src).convert('RGB').crop((x0,y0,x1,y1))
s = 4 if (x1-x0)<250 else 2
im = im.resize((im.width*s, im.height*s), Image.NEAREST)
d = ImageDraw.Draw(im)
for x in range((x0//step+1)*step, x1, step):
    d.line([((x-x0)*s,0),((x-x0)*s,im.height)], fill=(255,0,0) if x%100==0 else (255,200,0), width=1)
    d.text(((x-x0)*s+2,2), str(x), fill=(255,255,0))
for y in range((y0//step+1)*step, y1, step):
    d.line([(0,(y-y0)*s),(im.width,(y-y0)*s)], fill=(255,0,0) if y%100==0 else (255,200,0), width=1)
    d.text((2,(y-y0)*s+2), str(y), fill=(255,255,0))
im.save(out)
