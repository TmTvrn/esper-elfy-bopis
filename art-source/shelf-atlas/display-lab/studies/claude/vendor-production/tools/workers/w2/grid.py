import sys
from PIL import Image, ImageDraw
im = Image.open(sys.argv[1]).convert('RGB'); x0,y0,x1,y1 = map(int, sys.argv[3].split(',')); step=int(sys.argv[4]); z=float(sys.argv[5])
im = im.crop((x0,y0,x1,y1)); im = im.resize((int(im.width*z), int(im.height*z)))
d = ImageDraw.Draw(im)
for x in range((x0//step+1)*step, x1, step):
    X=(x-x0)*z; d.line([(X,0),(X,im.height)], fill=(0,255,255) if x%(step*5) else (255,0,0)); d.text((X+2,2), str(x), fill=(255,255,0))
for y in range((y0//step+1)*step, y1, step):
    Y=(y-y0)*z; d.line([(0,Y),(im.width,Y)], fill=(0,255,255) if y%(step*5) else (255,0,0)); d.text((2,Y+2), str(y), fill=(255,255,0))
im.save(sys.argv[2])
