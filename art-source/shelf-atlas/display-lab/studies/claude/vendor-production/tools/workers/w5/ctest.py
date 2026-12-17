import numpy as np, cv2, sys
from PIL import Image
sys.path.insert(0,'.')
import cobalt
S='/tmp/claude-0/s/188646723268/scratchpad/vpsrc/'
from jobs import J
rows=[]
for sat,val,cl,op in [(120,90,15,9),(120,90,15,17),(120,90,15,25)]:
  tiles=[]
  for j in ['toys/c-and-b-bolt-crew-claws','toys/noco-salvage-truck','toys/mobile-mechanic-bench','toys/recycling-ron-scrap-snap','toys/lift-load-stack-shift','toys/romeos-cut-grade']:
    c=J[j]; im=np.array(Image.open(S+c['master']).convert('RGB')); x,y,w,h=c['mark']['box']; m=24
    cr=im[max(0,y-m):y+h+m,max(0,x-m):x+w+m]
    hsv=cv2.cvtColor(cr,cv2.COLOR_RGB2HSV)
    a=cobalt.cobalt_mask(cr,sat=sat,val=val,close=cl,open_=op)
    t=Image.new('RGBA',(cr.shape[1],cr.shape[0]),(255,0,255,255)); t.alpha_composite(Image.fromarray(np.dstack([cr,a])))
    t.thumbnail((300,300)); tiles.append(t)
  row=Image.new('RGB',(1800,300),'white'); 
  for i,t in enumerate(tiles): row.paste(t,(i*300,0))
  rows.append(row)
o=Image.new('RGB',(1800,900)); [o.paste(r,(0,i*300)) for i,r in enumerate(rows)]; o.save('ctest.jpg')
