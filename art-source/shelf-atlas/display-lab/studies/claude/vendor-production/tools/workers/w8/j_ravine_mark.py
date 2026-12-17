from w8lib import *
j = Job('gear/ravine-club-trail-pack')
x0,y0,x1,y1=250,22,850,312
reg=j.img[y0:y1,x0:x1].astype(float)
bg=np.median(np.concatenate([reg[:6].reshape(-1,3),reg[-6:].reshape(-1,3)]),0)
d=np.linalg.norm(reg-bg,axis=2)
fg=(d>60).astype(np.uint8)*255
fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
cs,_=cv2.findContours(fg,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cs=[c for c in cs if cv2.contourArea(c)>3000]
m=np.zeros_like(fg); cv2.drawContours(m,cs,-1,255,-1); m=cv2.dilate(m,np.ones((5,5),np.uint8))
full=np.zeros((j.H,j.W),np.uint8); full[y0:y1,x0:x1]=m
j.mark_mask(full,feather=1.2,note='colour distance from the navy quilt (>60), opened 5 px, closed 25 px, outer contours filled and grown 2 px: whole Ravine Club patch including its navy merrow border')
