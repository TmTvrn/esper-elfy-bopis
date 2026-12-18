import sys, io, cairosvg
from PIL import Image
ims=[]
for p in sys.argv[2:]:
    ims.append(Image.open(io.BytesIO(cairosvg.svg2png(url=p, output_height=260))).convert('RGBA'))
W=sum(i.width for i in ims)+20*len(ims); H=280
s=Image.new('RGBA',(W,H),'#ddd'); x=10
for i in ims: s.alpha_composite(i,(x,10)); x+=i.width+20
s.save(sys.argv[1])
