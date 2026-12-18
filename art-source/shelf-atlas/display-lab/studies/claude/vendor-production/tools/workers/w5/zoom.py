import sys
from PIL import Image, ImageDraw
im=Image.open(sys.argv[1]).convert('RGB'); out=sys.argv[2]
pts=[tuple(map(int,s.split(','))) for s in sys.argv[3:]]
R=60;S=3;tiles=[]
for (x,y) in pts:
    c=im.crop((x-R,y-R,x+R,y+R)).resize((2*R*S,2*R*S),Image.NEAREST)
    d=ImageDraw.Draw(c)
    for k in range(-R,R+1,20):
        d.line([( (R+k)*S,0),((R+k)*S,2*R*S)],fill=(0,255,255) if k==0 else (90,90,90))
        d.line([(0,(R+k)*S),(2*R*S,(R+k)*S)],fill=(0,255,255) if k==0 else (90,90,90))
    d.text((4,4),f'{x},{y} grid20',fill=(255,0,0))
    tiles.append(c)
W=sum(t.width for t in tiles); sh=Image.new('RGB',(W,tiles[0].height))
x=0
for t in tiles: sh.paste(t,(x,0)); x+=t.width
sh.save(out)
