import json, sys, os
from PIL import Image, ImageDraw
O='/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/flats/jobs/'
d=json.load(open('/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/worker-jobs.json')); jobs=[j for j in d['4']+d['5']+d['6'] if os.path.exists(O+j.replace('/','__')+'/flat.png')]
a,b=int(sys.argv[1]),int(sys.argv[2]); sel=jobs[a:b]
TW,TH=640,470; cols=3; rows=(len(sel)+2)//3
out=Image.new('RGB',(cols*TW,rows*TH),'white'); dr=ImageDraw.Draw(out)
for i,j in enumerate(sel):
    im=Image.open(O+j.replace('/','__')+'/flat.png').convert('RGB'); im.thumbnail((TW-10,TH-25))
    x=(i%3)*TW; y=(i//3)*TH; out.paste(im,(x+5,y+20)); dr.text((x+5,y+4),f'{a+i} {j}',fill=(200,0,0))
out.save(f'fs_{a}.jpg',quality=85); print(len(jobs))
