import sys,glob
from PIL import Image,ImageDraw
F='/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/'
ps=[F+j.replace('/','__')+'/'+(sys.argv[2] if len(sys.argv)>2 else 'mark.png') for j in sys.argv[1].split(',')]
T=360; W=Image.new('RGB',(T*len(ps),T),(255,0,255))
for i,p in enumerate(ps):
    im=Image.open(p).convert('RGBA'); im.thumbnail((T-10,T-10))
    bg=Image.new('RGBA',(T,T),(255,0,255,255) if i%2 else (0,200,255,255)); bg.alpha_composite(im,((T-im.width)//2,(T-im.height)//2)); W.paste(bg.convert('RGB'),(i*T,0))
W.save('w7/marks.jpg')
