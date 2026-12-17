import json,sys
from PIL import Image,ImageDraw,ImageFont
J=json.load(open('w7/jobs.json'))
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
for i,x in J.items():
    im=Image.open('vpsrc/'+x['master']).convert('RGB'); d=ImageDraw.Draw(im)
    for X in range(0,im.width,100):
        d.line([(X,0),(X,im.height)],fill=(255,0,255),width=1); d.text((X+2,2),str(X),fill=(255,255,0),font=f)
    for Y in range(0,im.height,100):
        d.line([(0,Y),(im.width,Y)],fill=(255,0,255),width=1); d.text((2,Y+2),str(Y),fill=(255,255,0),font=f)
    im.save('w7/g_'+i.replace('/','__')+'.jpg',quality=80)
