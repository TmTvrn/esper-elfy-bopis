import cv2,numpy as np,sys
im=cv2.imread(sys.argv[1]).astype(int); B,G,R=im[...,0],im[...,1],im[...,2]
mode=sys.argv[2]
if mode=='navy': m=((B-R>25)&(B<160)&(R<90))
else:
  hsv=cv2.cvtColor(im.astype(np.uint8),cv2.COLOR_BGR2HSV); m=(hsv[...,1]>40)|(hsv[...,2]<200)
m=m.astype(np.uint8)*255
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((25,25),np.uint8)); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
c=max(cs,key=cv2.contourArea); hull=cv2.convexHull(c)
for eps in [0.01,0.02,0.04]:
  print(eps,cv2.approxPolyDP(hull,eps*cv2.arcLength(hull,True),True).reshape(-1,2).tolist())
cv2.imwrite(sys.argv[3],m)
