import sys
from PIL import Image
F='/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/'
ims=[Image.open(F+j.replace('/','__')+'/proof.jpg') for j in sys.argv[2:]]
W=1500; ims=[i.resize((W,int(i.height*W/i.width))) for i in ims]
o=Image.new('RGB',(W,sum(i.height for i in ims))); y=0
for i in ims: o.paste(i,(0,y)); y+=i.height
o.save(sys.argv[1],quality=85)
