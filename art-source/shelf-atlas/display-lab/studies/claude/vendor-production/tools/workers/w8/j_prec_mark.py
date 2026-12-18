from w8lib import *
j = Job('gear/precision-finish-craft-paints')
x0,y0,x1,y1=100,365,1440,685
reg=j.img[y0:y1,x0:x1]
hsv=cv2.cvtColor(reg,cv2.COLOR_RGB2HSV)
V,S,Hh=hsv[:,:,2].astype(int),hsv[:,:,1].astype(int),hsv[:,:,0].astype(int)
fg=((V>150)&(S<110)) | ((S>140)&((Hh<8)|(Hh>170))&(V>90)) | ((S>140)&(Hh>100)&(Hh<125)&(V>150))
fg=fg.astype(np.uint8)*255
fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)))
cs,_=cv2.findContours(fg,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cs=[c for c in cs if cv2.contourArea(c)>150]
m=np.zeros_like(fg); cv2.drawContours(m,cs,-1,255,-1); m=cv2.dilate(m,np.ones((5,5),np.uint8))
full=np.zeros((j.H,j.W),np.uint8); full[y0:y1,x0:x1]=m
cv2.fillPoly(full,[np.int32([(322,622),(1197,622),(1168,666),(352,666)])],255)
j.outputs=[]
j.mark_mask(full,feather=1.0,note='HSV key for silver (V>150,S<110), lacquer red and the bright blue banner, closed 13 px, outer contours filled, grown 2 px: PRECISION FINISH MODEL PAINTS lockup with speed rules; blue banner added as a hand polygon')
