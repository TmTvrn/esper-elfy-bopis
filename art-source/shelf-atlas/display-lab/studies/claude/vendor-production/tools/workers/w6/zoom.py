import sys
from PIL import Image, ImageDraw
S='/tmp/claude-0/s/188646723268/scratchpad/vpsrc/art-source/shelf-atlas/display-lab/studies/astra/production/series/'
j=sys.argv[1]; pts=[tuple(map(int,p.split(','))) for p in sys.argv[2:]]
im=Image.open(S+j+'.png').convert('RGB')
R=60; tiles=[]
for (x,y) in pts:
    c=im.crop((x-R,y-R,x+R,y+R)).resize((360,360),Image.NEAREST); d=ImageDraw.Draw(c)
    for k in range(-R,R+1,10):
        col=(255,0,0) if k==0 else (0,255,255)
        p=(k+R)*3; d.line([(p,0),(p,360)],fill=col); d.line([(0,p),(360,p)],fill=col)
    d.text((4,4),f'{x},{y} grid10',fill=(255,255,0))
    tiles.append(c)
out=Image.new('RGB',(360*len(tiles),360))
for i,t in enumerate(tiles): out.paste(t,(360*i,0))
out.save('zoom.jpg',quality=90)
