import cv2, numpy as np
from PIL import Image
A='/tmp/claude-0/s/188646723268/scratchpad/vpsrc/art-source/shelf-atlas/display-lab/studies/astra/production/quantum-cookies/quantum-cookies-face.png'
img=cv2.imread(A); a=np.load('trav_alpha.npy')
hsv=cv2.cvtColor(img,cv2.COLOR_BGR2HSV)
dark=((hsv[...,2]<95)&(a>0)).astype(np.uint8)
dark=cv2.morphologyEx(dark,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(dark)
edge=cv2.dilate((a==0).astype(np.uint8),np.ones((5,5),np.uint8))
rm=np.zeros_like(a)
for i in range(1,n):
    if st[i,4]>30 and (edge[l==i]>0).any(): rm[l==i]=255
rm=cv2.dilate(rm,np.ones((3,3),np.uint8))
a2=a.copy(); a2[rm>0]=0
a2[635:720,565:640]=0  # cookie crumb below the left tentacle
n,l,st,_=cv2.connectedComponentsWithStats((a2>127).astype(np.uint8)); keep=1+np.argmax(st[1:,4]); a2[l!=keep]=0
a2=cv2.morphologyEx(a2,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
a2=cv2.GaussianBlur(a2,(3,3),0)
np.save('trav_alpha2.npy',a2)
rgb=cv2.cvtColor(img,cv2.COLOR_BGR2RGB)
o=Image.fromarray(np.dstack([rgb,a2]))
v=Image.new('RGBA',o.size,(0,255,0,255)); v.alpha_composite(o); v.crop((100,160,1000,780)).save('trav_view.png')
