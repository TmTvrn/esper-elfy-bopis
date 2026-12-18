from n7lib import *
j = Job('retail/solthread-sunbraid')
j.warp('face', [[212,318],[640,316],[683,1002],[249,1048]], size=(480,660), method_note='kraft bag front (stitched half sun, braided horizon, SUNBRAID / Toasted twists, crescent window), perspective-corrected to the plan proportion 240 x 330; handles and eyelet tops above the bag edge excluded; the crescent window shows the twists through the film as photographed')
x0,y0,x1,y1=230,395,690,668
reg=j.img[y0:y1,x0:x1].astype(float)
bg=np.median(j.img[690:705,280:320].reshape(-1,3).astype(float),0)
d=np.linalg.norm(reg-bg,axis=2)
fg=((d>55)&(reg.sum(2)<bg.sum()-60)).astype(np.uint8)*255
fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(fg); m=np.zeros_like(fg)
for i in range(1,n):
    if st[i,4]>30: m[lab==i]=255
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))
full=np.zeros((j.H,j.W),np.uint8); full[y0:y1,x0:x1]=m
keep=np.zeros_like(full); cv2.fillPoly(keep,[np.int32([[226,330],[628,330],[650,600],[238,600]])],255)
cv2.rectangle(keep,(236,598),(684,668),255,-1)
full=np.minimum(full,keep)
j.mark_mask(full, feather=0.8, note='colour distance from the kraft (>55) and darker than it (rust thread only), components >30 px, limited to the bag front inset 12 px plus the cord band: the stitched rust half sun with radiating threads and the braided horizon cord')
C=0.66
j.type({"canvas":[480,660],"font":"Caladea","weight":400,"lines":[
 {"text":"SUNBRAID","x":240,"y":420,"size":60/C,"fill":"#9a4a2c","tracking":0.03,"fit":360},
 {"text":"Toasted twists","x":240,"y":468,"size":30/C,"fill":"#7d3d24","fit":220}]})
