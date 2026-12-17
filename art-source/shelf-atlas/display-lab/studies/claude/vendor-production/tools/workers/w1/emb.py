import sys; sys.path.insert(0,'.')
from fx import *
def emblem(job, label):
    t,m,p,im=load(job); d=outdir(job); A=rgba_of(im)
    a=A[:,:,3].astype(np.float32)/255
    a[a<16/255]=0
    hard=(a>0.5).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(hard,8)
    keep=np.zeros_like(hard)
    for i in range(1,n):
        if st[i,4]>=300: keep[lab==i]=1
    near=cv2.dilate(keep,np.ones((7,7),np.uint8)).astype(bool)
    a[~near]=0
    A[:,:,3]=(a*255).astype(np.uint8)
    f,bb=trim(A,4)
    save(f,d+'/face.png')
    prov(job,d+'/face.png',m,p,'master already has true alpha and is straight-on: alpha < 16 zeroed, specks < 300 px and their haze removed, trimmed to the alpha bbox + 4 px',
         quad=[[bb[0],bb[1]],[bb[2],bb[1]],[bb[2],bb[3]],[bb[0],bb[3]]],extra={'face':label})
    return t,m,p,A,d,bb
