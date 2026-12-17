import sys
from PIL import Image
F='/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/'
ims=[Image.open(F+j.replace('/','__')+'/proof.jpg') for j in sys.argv[2].split(',')]
W=1800; ims=[i.resize((W,int(i.height*W/i.width))) for i in ims]
out=Image.new('RGB',(W,sum(i.height for i in ims)),'white'); y=0
for i in ims: out.paste(i,(0,y)); y+=i.height
out.save(sys.argv[1],quality=85)
