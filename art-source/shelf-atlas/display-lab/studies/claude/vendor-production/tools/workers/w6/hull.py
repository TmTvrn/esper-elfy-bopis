import sys, cv2, numpy as np
S='/tmp/claude-0/s/188646723268/scratchpad/vpsrc/art-source/shelf-atlas/display-lab/studies/astra/production/series/'
j=sys.argv[1]; thr=float(sys.argv[2])
im=cv2.imread(S+j+'.png'); h,w=im.shape[:2]
b=np.concatenate([im[:5].reshape(-1,3),im[-5:].reshape(-1,3),im[:,:5].reshape(-1,3),im[:,-5:].reshape(-1,3)]).astype(float)
bg=np.median(b,0); d=np.linalg.norm(im.astype(float)-bg,axis=2)
m=(d>thr).astype(np.uint8)*255
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(m); k=1+np.argmax(st[1:,4]); m=(l==k).astype(np.uint8)*255
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); c=max(cs,key=cv2.contourArea)
for eps in (0.005,0.01,0.02):
    print(eps, cv2.approxPolyDP(c,eps*cv2.arcLength(c,True),True).reshape(-1,2).tolist())
print('bbox',cv2.boundingRect(c))
cv2.imwrite('mask_'+j.split('/')[-1]+'.png',m)
