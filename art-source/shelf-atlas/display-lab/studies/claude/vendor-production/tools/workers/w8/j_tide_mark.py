from w8lib import *
j = Job('retail/tideform-makers')
x0,y0,x1,y1=515,115,650,295
reg=j.img[y0:y1,x0:x1].astype(int)
g=(reg[:,:,1]+reg[:,:,2])/2 - reg[:,:,0]
fg=((g>25)&(reg.max(2)>70)).astype(np.uint8)*255
fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
cs,_=cv2.findContours(fg,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
m=np.zeros_like(fg); cv2.drawContours(m,[c],-1,255,-1); m=cv2.dilate(m,np.ones((3,3),np.uint8))
full=np.zeros((j.H,j.W),np.uint8); full[y0:y1,x0:x1]=m
j.mark_mask(full,feather=1.2,note='cyan-glow key ((G+B)/2 - R > 25) on the dark sign, closed 9 px, largest outer contour filled: spiral drop emblem')
