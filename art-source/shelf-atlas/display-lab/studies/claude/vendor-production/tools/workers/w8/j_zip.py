from w8lib import *
j = Job('retail/zipzap-camp-goods-foldout')
W,H=j.W,j.H
j.warp('face',[[0,0],[W,0],[W,H],[0,H]],method_note='full-bleed landscape print of the open foldout campsite, already straight-on; identity warp')
x0,y0,x1,y1=470,10,1080,212
reg=j.img[y0:y1,x0:x1].astype(float)
bg=np.median(np.concatenate([reg[:5].reshape(-1,3),reg[:, :5].reshape(-1,3),reg[:, -5:].reshape(-1,3)]),0)
d=np.linalg.norm(reg-bg,axis=2)
fg=(d>55).astype(np.uint8)*255
fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
cs,_=cv2.findContours(fg,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cs=[c for c in cs if cv2.contourArea(c)>600 and not (c[:,0,0].mean()<110 and c[:,0,1].mean()>165)]
m=np.zeros_like(fg); cv2.drawContours(m,cs,-1,255,-1)
hole=((reg.max(2)<80).astype(np.uint8)*255); hole[140:]=0
hole=cv2.morphologyEx(hole,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(hole)
for i in range(1,n):
    if st[i,4]>120: m[lab==i]=0
full=np.zeros((H,W),np.uint8); full[y0:y1,x0:x1]=m
j.mark_mask(full,feather=1.0,note='colour distance from the green canvas (>55), opened 5, closed 11, outer contours filled, dark counters above the patch (max RGB<80, >120 px) punched, tent-roof fragment dropped: ZipZap felt letters and CAMP GOODS patch')
C=0.727
j.type({"canvas":[1536,1024],"font":"Inter Display","weight":900,"round":8,"lines":[
 {"text":"ZipZap","x":768,"y":128,"size":105/C,"fill":"#e8641c","outline":{"color":"#f3ead6","width":4},"fit":560,"tracking":0.0},
 {"text":"CAMP GOODS","x":768,"y":189,"size":30/C,"fill":"#2c3a1c","weight":800,"tracking":0.06}]}, proof_bg="#2d3f1f")
