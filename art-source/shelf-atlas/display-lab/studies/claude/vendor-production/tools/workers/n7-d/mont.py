import sys
from PIL import Image
F='/home/user/esper-elfy-bopis/art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/faces/'
out=sys.argv[1]; jobs=sys.argv[2:]
ims=[Image.open(F+j.replace('/','__')+'/proof.jpg') for j in jobs]
ims=[i.crop((0,0,1730,i.height)).resize((1300,int(i.height*1300/1730))) for i in ims]
s=Image.new('RGB',(1300,sum(i.height for i in ims)),(255,255,255)); y=0
for i in ims: s.paste(i,(0,y)); y+=i.height
s.save(out,quality=85)
