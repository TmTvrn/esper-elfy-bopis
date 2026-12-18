import sys; sys.path.insert(0,'.')
from fx import *
ids=sys.argv[1:]
for j in ids:
    t,m,p,im=load(j); im=im.convert('RGB'); d=ImageDraw.Draw(im)
    for x in range(0,im.width,100):
        d.line([(x,0),(x,im.height)],fill=(0,255,255),width=1); d.text((x+2,2),str(x),fill=(255,255,0))
    for y in range(0,im.height,100):
        d.line([(0,y),(im.width,y)],fill=(0,255,255),width=1); d.text((2,y+2),str(y),fill=(255,255,0))
    im.save('g_'+j.replace('/','__')+'.jpg',quality=85)
    pr=os.path.join(SRC,t['masters'][0]['prompt']); txt=open(pr).read()
    import re
    print('==',j,im.size, re.findall(r'[“"]([^”"]{2,60})[”"]',txt)[:12])
