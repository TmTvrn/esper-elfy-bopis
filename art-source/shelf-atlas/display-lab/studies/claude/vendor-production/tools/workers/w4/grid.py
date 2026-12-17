import sys; from PIL import Image, ImageDraw
im=Image.open(sys.argv[1]).convert('RGB'); x0,y0,x1,y1=map(int,sys.argv[2].split(',')); s=float(sys.argv[4]) if len(sys.argv)>4 else 1
c=im.crop((x0,y0,x1,y1)); c=c.resize((int(c.width*s),int(c.height*s))); d=ImageDraw.Draw(c)
st=int(sys.argv[5]) if len(sys.argv)>5 else 20
for x in range((x0//st+1)*st,x1,st): d.line([((x-x0)*s,0),((x-x0)*s,c.height)],fill=(255,0,0) if x%100==0 else (255,255,0),width=1); d.text(((x-x0)*s+2,2),str(x),fill=(255,0,0)) if x%100==0 else None
for y in range((y0//st+1)*st,y1,st): d.line([(0,(y-y0)*s),(c.width,(y-y0)*s)],fill=(255,0,0) if y%100==0 else (255,255,0),width=1); d.text((2,(y-y0)*s+2),str(y),fill=(255,0,0)) if y%100==0 else None
c.save(sys.argv[3])
