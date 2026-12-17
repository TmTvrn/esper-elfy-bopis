import sys
from PIL import Image, ImageDraw
S='/tmp/claude-0/s/188646723268/scratchpad/vpsrc/art-source/shelf-atlas/display-lab/studies/astra/production/series/'
for j in sys.argv[1:]:
    im=Image.open(S+j+'.png').convert('RGB'); d=ImageDraw.Draw(im)
    step=100
    for x in range(0,im.width,step):
        d.line([(x,0),(x,im.height)],fill=(255,0,255) if x%500==0 else (0,255,255),width=1); d.text((x+2,2),str(x),fill=(255,255,0))
    for y in range(0,im.height,step):
        d.line([(0,y),(im.width,y)],fill=(255,0,255) if y%500==0 else (0,255,255),width=1); d.text((2,y+2),str(y),fill=(255,255,0))
    im.save(j.replace('/','__')+'_grid.jpg',quality=85)
