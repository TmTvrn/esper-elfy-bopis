import cv2, numpy as np, sys
from PIL import Image
def cobalt_mask(rgb, close=15, sat=120, val=90, extra=None, open_=17):
    hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV)
    m=((hsv[...,0]>=100)&(hsv[...,0]<=128)&(hsv[...,1]>=sat)&(hsv[...,2]>=val)).astype(np.uint8)*255
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((close,close),np.uint8))
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    c=max(cs,key=cv2.contourArea)
    f=np.zeros_like(m); cv2.drawContours(f,[c],-1,255,-1)
    if open_:
        k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(open_,open_)); f=cv2.morphologyEx(f,cv2.MORPH_OPEN,k)
        cs,_=cv2.findContours(f,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea); f=np.zeros_like(f); cv2.drawContours(f,[c],-1,255,-1)
    if extra is not None:
        f=np.maximum(f,extra)
    s=4
    big=cv2.resize(f,(f.shape[1]*s,f.shape[0]*s),interpolation=cv2.INTER_LINEAR)
    big=cv2.GaussianBlur(big,(5,5),0)
    return cv2.resize(big,(f.shape[1],f.shape[0]),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    im=np.array(Image.open(sys.argv[1]).convert('RGB'))
    x,y,w,h=map(int,sys.argv[3].split(','))
    c=im[y:y+h,x:x+w]; a=cobalt_mask(c)
    o=np.dstack([c,a]); Image.fromarray(o).save(sys.argv[2])
