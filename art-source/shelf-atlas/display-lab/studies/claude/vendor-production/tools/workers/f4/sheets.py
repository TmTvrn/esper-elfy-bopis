import json
from PIL import Image, ImageDraw
J='/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/flats/jobs/'
C=json.load(open('cfg.json'))
import sys
sel=sys.argv[1:] or [c['job'] for c in C]
for k in range(0,len(sel),4):
    S=Image.new('RGB',(1600,1200),(200,200,200)); d=ImageDraw.Draw(S)
    for i,j in enumerate(sel[k:k+4]):
        im=Image.open(J+j.replace('/','__')+'/flat.png').convert('RGB'); im.thumbnail((790,580))
        x,y=(i%2)*800,(i//2)*600; S.paste(im,(x+5,y+15)); d.text((x+5,y+2),j,fill=(0,0,0))
    S.save(f'tmp/sheet{k//4:02d}.png')
print((len(sel)+3)//4)
