import cv2,numpy as np,sys
p=sys.argv[1]; im=cv2.imread(p)
hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV)
bgref=np.median(np.concatenate([im[:5].reshape(-1,3),im[-5:].reshape(-1,3)]),0)
d=np.linalg.norm(im.astype(float)-bgref,axis=2)
m=(d>float(sys.argv[2])).astype(np.uint8)*255
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
c=max(cs,key=cv2.contourArea)
hull=cv2.convexHull(c)
for eps in [0.01,0.02,0.03,0.04]:
  a=cv2.approxPolyDP(hull,eps*cv2.arcLength(hull,True),True)
  print(eps,a.reshape(-1,2).tolist())
cv2.imwrite(sys.argv[3],m)
