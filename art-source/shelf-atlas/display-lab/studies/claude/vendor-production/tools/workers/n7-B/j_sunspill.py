from n7lib import *
import math
j = Job('retail/solghee-sunspill')
cx,cy,rx,ry=438,739,145,165
egg=[(cx+rx*math.cos(t)*(1+0.07*math.sin(t)), cy+ry*math.sin(t)) for t in np.linspace(0,2*math.pi,180,endpoint=False)]
import math
xs=[p[0] for p in egg]; ys=[p[1] for p in egg]
q=[[min(xs),min(ys)],[max(xs),min(ys)],[max(xs),max(ys)],[min(xs),max(ys)]]
j.warp('face', q, poly=egg, method_note='matte ivory egg sticker on the drop front, straight-on (curvature on the belly is slight at this size); egg die-cut from a parametric egg polygon (centre 438,739, rx 145, ry 165, top 7% narrower)')
crop=TMP/'sp_full.png'; Image.fromarray(j.img).save(crop)
subprocess.run([PY,str(VP/'tools/cutout.py'),str(crop),str(j.dir/'face-2.png'),'--mode','flat','--shadow','drop','--report',str(TMP/'sp_f2.json')],check=True,capture_output=True)
r=json.load(open(TMP/'sp_f2.json'))
j.rec(j.dir/'face-2.png', crop_quad=[[0,0],[j.W,0],[j.W,j.H],[0,j.H]], method='whole squeeze drop on transparency (tools/cutout.py --mode flat --shadow drop): the pack body that carries the sticker, for a cutout facing', cutout_report={k:r.get(k) for k in ('mode','confidence','fringe','halo_ratio','bbox')})
x0,y0,x1,y1=340,595,540,785
reg=j.img[y0:y1,x0:x1]; hsv=cv2.cvtColor(reg,cv2.COLOR_RGB2HSV)
fg=((hsv[:,:,1]>110)&(hsv[:,:,0]<30)).astype(np.uint8)*255
fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(fg); m=np.zeros_like(fg)
for i in range(1,n):
    if st[i,4]>25: m[lab==i]=255
full=np.zeros((j.H,j.W),np.uint8); full[y0:y1,x0:x1]=m
circ=np.zeros_like(full); cv2.circle(circ,(438,668),88,255,-1); full=np.minimum(full,circ)
j.mark_mask(full, feather=0.7, note='orange key (S>110, hue<30) inside the sticker, specks <25 px dropped, limited to a 88 px circle round the sun so the yellow pack body is excluded: the undulating-ray sun mark')
C=0.66
j.type({"canvas":[290,330],"font":"Caladea","weight":700,"lines":[
 {"text":"SUNSPILL","x":145,"y":252,"size":36/C,"fill":"#4a2a1c","tracking":0.01,"fit":210},
 {"text":"Popcorn drizzle","x":145,"y":283,"font":"Inter","weight":400,"size":15/0.727,"fill":"#4a2a1c"}]})
