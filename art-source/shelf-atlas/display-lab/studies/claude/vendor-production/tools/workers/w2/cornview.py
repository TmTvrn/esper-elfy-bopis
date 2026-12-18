import sys
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]; pts = [tuple(map(int,p.split(','))) for p in sys.argv[3:]]
im = Image.open(src).convert('RGB'); R=60; Z=3
tiles=[]
for (x,y) in pts:
    t = im.crop((x-R,y-R,x+R,y+R)).resize((2*R*Z,2*R*Z), Image.NEAREST)
    d = ImageDraw.Draw(t)
    for k in range(-R, R+1, 10):
        c = (255,0,0) if k==0 else (0,255,255)
        d.line([( (k+R)*Z,0),((k+R)*Z,2*R*Z)], fill=c if k%20==0 else (90,90,90)); d.line([(0,(k+R)*Z),(2*R*Z,(k+R)*Z)], fill=c if k%20==0 else (90,90,90))
    d.text((4,4), f'{x},{y} grid10', fill=(255,255,0))
    tiles.append(t)
W = Image.new('RGB', (len(tiles)*2*R*Z+10*len(tiles), 2*R*Z))
for i,t in enumerate(tiles): W.paste(t,(i*(2*R*Z+10),0))
W.save(out)
