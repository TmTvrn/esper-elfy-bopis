from w8lib import *
j = Job('toys/kiln-and-line-light-tiles')
j.warp('face',[[113,157],[1197,160],[1200,1093],[117,1127]],method_note='box front panel in three-quarter view, perspective-corrected (measured edge aspect); lid top and left side excluded; the wavy window is printed board around the lit tiles')
x0,y0,x1,y1=80,210,388,1030
reg=j.img[y0:y1,x0:x1].astype(float)
bg=np.median(j.img[480:560,40:90].reshape(-1,3).astype(float),0)
d=np.linalg.norm(reg-bg,axis=2)
fg=(d>45).astype(np.uint8)*255
fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
cs,_=cv2.findContours(fg,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
m=np.zeros_like(fg); cv2.drawContours(m,[c],-1,255,-1)
full=np.zeros((j.H,j.W),np.uint8); full[y0:y1,x0:x1]=m
j.mark_mask(full,feather=1.0,note='colour distance from the teal board (>45), opened 5, closed 15, largest outer contour filled: the poured-glass Kiln & Line plaque')
C=0.66
j.type({"canvas":[1084,950],"font":"Caladea","weight":700,"italic":True,"lines":[
 {"text":"Kiln","x":140,"y":300,"size":125/C,"fill":"#121212","tracking":-0.02,"fit":240},
 {"text":"&","x":140,"y":515,"size":125/C,"fill":"#b8721c"},
 {"text":"Line","x":140,"y":725,"size":125/C,"fill":"#121212","tracking":-0.02,"fit":230}]})
