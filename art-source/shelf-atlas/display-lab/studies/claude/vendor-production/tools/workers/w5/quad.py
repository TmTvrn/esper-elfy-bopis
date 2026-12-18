import cv2, numpy as np, sys
p=sys.argv[1]; im=cv2.imread(p); h,w=im.shape[:2]
# background from border ring
ring=np.concatenate([im[:8].reshape(-1,3),im[-8:].reshape(-1,3),im[:,:8].reshape(-1,3),im[:,-8:].reshape(-1,3)]).astype(float)
bg=np.median(ring,0)
d=np.linalg.norm(im.astype(float)-bg,axis=2)
thr=float(sys.argv[2]) if len(sys.argv)>2 else 30
m=(d>thr).astype(np.uint8)*255
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
c=max(cs,key=cv2.contourArea)
hull=cv2.convexHull(c)
for eps in [0.01,0.02,0.03,0.05]:
    a=cv2.approxPolyDP(hull,eps*cv2.arcLength(hull,True),True)
    print(eps,len(a),a.reshape(-1,2).tolist())
print('bbox',cv2.boundingRect(c),'bg',bg)
