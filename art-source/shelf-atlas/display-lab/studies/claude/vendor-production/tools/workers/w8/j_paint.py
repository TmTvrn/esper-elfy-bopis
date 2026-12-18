from w8lib import *
j = Job('toys/paintpuddle-studio-roller-pods')
j.warp('face',[[56,41],[1196,42],[1196,1189],[58,1190]],method_note='flat-lay box lid, straight-on; peach backdrop and box side edge excluded')
x0,y0,x1,y1=195,45,1080,535
reg=j.img[y0:y1,x0:x1].astype(float)
bg=np.median(j.img[560:620,600:700].reshape(-1,3).astype(float),0)
d=np.linalg.norm(reg-bg,axis=2)
fg=(d>60).astype(np.uint8)*255
fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
cs,_=cv2.findContours(fg,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
n,lab,st,cen=cv2.connectedComponentsWithStats(fg)
m=np.zeros_like(fg)
for i in range(1,n):
    if st[i,4]<60: continue
    cx,cy=cen[i]
    if cx>760 and cy<230: continue   # yellow paint swash at the top-right corner
    m[lab==i]=255
full=np.zeros((j.H,j.W),np.uint8); full[y0:y1,x0:x1]=m
j.mark_mask(full,feather=0.8,note='colour distance from the cream lid (>60) with counters kept open, yellow corner swash dropped: Paintpuddle puffy-paint lettering, asterisk and STUDIO')
C=0.727
j.type({"canvas":[1140,1148],"font":"Inter Display","weight":900,"round":12,"lines":[
 {"text":"Paintpuddle","x":575,"y":350,"size":200/C,"fill":"#e8338a","fit":860,"tracking":-0.03,"round":12},
 {"text":"STUDIO","x":570,"y":487,"size":36/C,"fill":"#3b2a8c","weight":700,"tracking":0.45}]})
