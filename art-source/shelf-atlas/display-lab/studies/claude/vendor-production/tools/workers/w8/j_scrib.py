from w8lib import *
j = Job('toys/scribblepop-star-stamps')
hsv=cv2.cvtColor(j.img,cv2.COLOR_RGB2HSV); Hh,S,V=[hsv[:,:,i].astype(int) for i in range(3)]
fg=(((Hh>118)&(Hh<165)&(S>70)&(V>45))).astype(np.uint8)*255
fg[:, 1160:]=0; fg[:, :14]=0
fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(71,71)))
cs,_=cv2.findContours(fg,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
m=np.zeros_like(fg); cv2.drawContours(m,[c],-1,255,-1)
np.save(TMP/'scrib_mask.npy',m)
ys,xs=np.where(m>0); print(xs.min(),xs.max(),ys.min(),ys.max())
W,H=j.W,j.H
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); poly=max(cs,key=cv2.contourArea)[:,0,:]
left=np.zeros_like(m); left[:, :578]=m[:, :578]
lc,_=cv2.findContours(left,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); lpoly=max(lc,key=cv2.contourArea)[:,0,:]
x,y,w,h=cv2.boundingRect(lpoly)
j.warp('face',[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],poly=lpoly,method_note='left lid interior of the open star compact (logo side), viewed straight-down; die-cut star outline from an HSV purple key (hue 118-165, S>70, V>45) closed 71 px, split at the hinge x=578')
x,y,w,h=cv2.boundingRect(poly)
j.warp('face-2',[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],poly=poly,method_note='whole open compact (logo lid plus nested wax-star tray) on transparency; same HSV key; the paper stamp sheet and table excluded')
x0,y0,x1,y1=25,330,560,535
reg=hsv[y0:y1,x0:x1].astype(int)
pur=(reg[:,:,0]>118)&(reg[:,:,0]<165)&(reg[:,:,2]<200)
fg=((~pur)&(reg[:,:,2]>60)).astype(np.uint8)*255
fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
n,lab,st,cen=cv2.connectedComponentsWithStats(fg); mk=np.zeros_like(fg)
for i in range(1,n):
    if st[i,4]>=40: mk[lab==i]=255
mk=cv2.morphologyEx(mk,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)))
lc2,_=cv2.findContours(mk,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); mk=np.zeros_like(mk); cv2.drawContours(mk,lc2,-1,255,-1)
mk=cv2.dilate(mk,np.ones((3,3),np.uint8))
full=np.zeros((H,W),np.uint8); full[y0:y1,x0:x1]=mk
j.mark_mask(full,feather=0.8,note='non-purple key on the lid (exclude hue 118-165 unless V>=200), opened 3, closed 9, components >=40 px, closed 17 and outer contours filled (purple letters and small counters kept solid): Scribblepop doodle lettering with stars, crown and hearts')
C=0.727
j.type({"canvas":[565,700],"font":"Inter Display","weight":900,"round":6,"lines":[
 {"text":"Scribblepop","x":265,"y":265,"size":66/C,"fill":"#ffd23a","outline":{"color":"#2a1036","width":5},"fit":490,"tracking":-0.02}]}, proof_bg="#4a2378")
