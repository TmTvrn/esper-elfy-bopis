import json,sys
from PIL import Image,ImageDraw
J='/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/flats/jobs/'
res=[r for r in json.load(open('last.json')) if r['status']=='ready']
n=int(sys.argv[1]); k=int(sys.argv[2])
sel=res[n:n+k]; T=600
o=Image.new('RGB',(T*3,T*((len(sel)+2)//3)),'white'); d=ImageDraw.Draw(o)
for i,r in enumerate(sel):
    im=Image.open(J+r['job_id'].replace('/','__')+'/flat.png').convert('RGB'); im.thumbnail((T-10,T-30))
    x,y=(i%3)*T,(i//3)*T; o.paste(im,(x+5,y+25)); d.text((x+5,y+5),r['job_id'],fill='black')
o.save(f'sheet{n}.jpg',quality=85)
