import sys
from PIL import Image, ImageDraw
F='/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/'
ims=[]
for a in sys.argv[2:]:
    im=Image.open(F+a).convert('RGBA'); im.thumbnail((420,420))
    bg=Image.new('RGBA',(430,430),(255,0,255,255)); bg.paste(im,((430-im.width)//2,(430-im.height)//2),im); ims.append(bg)
out=Image.new('RGB',(440*len(ims),440),(40,40,40))
for i,im in enumerate(ims): out.paste(im,(i*440+5,5))
out.save(sys.argv[1])
