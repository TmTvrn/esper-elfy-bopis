import json, sys
from PIL import Image, ImageDraw
D='/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/'
d=json.load(open(D+'worker-jobs.json')); jobs=d['4']+d['5']+d['6']
sel=jobs[int(sys.argv[1]):int(sys.argv[2])]
T=330; cols=4; rows=(len(sel)+cols-1)//cols
out=Image.new('RGB',(cols*T,rows*(T+20)),(120,120,120)); dr=ImageDraw.Draw(out)
for i,j in enumerate(sel):
    im=Image.open(D+j.replace('/','__')+'/face.png').convert('RGBA'); im.thumbnail((T-10,T-10))
    x=(i%cols)*T; y=(i//cols)*(T+20)
    out.paste(im,(x+5,y+5),im)
    # grid 10%
    for k in range(1,10):
        dr.line([(x+5+im.width*k/10,y+5),(x+5+im.width*k/10,y+5+im.height)],fill=(0,255,255) if k!=5 else (255,0,255))
        dr.line([(x+5,y+5+im.height*k/10),(x+5+im.width,y+5+im.height*k/10)],fill=(0,255,255) if k!=5 else (255,0,255))
    dr.text((x+5,y+T),f'{i+int(sys.argv[1])} {j}',fill=(255,255,0))
out.save(f'sheet_{sys.argv[1]}.jpg',quality=85)
