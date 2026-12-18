import sys
from n7lib import *
jid,x0,y0,x1,y1,step,scale=sys.argv[1],*map(float,sys.argv[2:8])
x0,y0,x1,y1,step=map(int,(x0,y0,x1,y1,step))
im=Image.open(SRC/JOBS[jid]['image']).convert('RGB').crop((x0,y0,x1,y1))
im=im.resize((int(im.width*scale),int(im.height*scale)))
d=ImageDraw.Draw(im)
for x in range((x0//step+1)*step,x1,step):
    X=(x-x0)*scale; d.line([(X,0),(X,im.height)],fill=(255,0,255)); d.text((X+2,2),str(x),fill=(255,0,255))
for y in range((y0//step+1)*step,y1,step):
    Y=(y-y0)*scale; d.line([(0,Y),(im.width,Y)],fill=(0,200,255)); d.text((2,Y+2),str(y),fill=(0,160,255))
im.save(sys.argv[8])
