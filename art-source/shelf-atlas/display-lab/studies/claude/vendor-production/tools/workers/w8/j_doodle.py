from w8lib import *
j = Job('toys/doodlevolt-stroke-kit')
j.warp('face',[[209,26],[1461,26],[1466,426],[204,426]],method_note='printed lid-interior panel of the open case (logo panel), straightened')
j.warp('face-2',[[197,7],[1476,7],[1504,936],[171,936]],method_note='whole open case seen from above (lid panel plus foam tray with crayon, marker and brush); bottom edge meets the image edge')
x0,y0,x1,y1=330,25,1360,420
reg=j.img[y0:y1,x0:x1]; hsv=cv2.cvtColor(reg,cv2.COLOR_RGB2HSV)
fg=((hsv[:,:,2]>95)|((hsv[:,:,1]>110)&(hsv[:,:,2]>60))).astype(np.uint8)*255
fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(21,21)))
cs,_=cv2.findContours(fg,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cs=[c for c in cs if cv2.contourArea(c)>400 and not ((c[:,0,0].mean()<60 or c[:,0,0].mean()>950) and c[:,0,1].mean()<110)]
m=np.zeros_like(fg); cv2.drawContours(m,cs,-1,255,-1); m=cv2.dilate(m,np.ones((7,7),np.uint8))
full=np.zeros((j.H,j.W),np.uint8); full[y0:y1,x0:x1]=m
j.mark_mask(full,feather=1.2,note='HSV key against the black lid felt (V>95 or S>110), closed 21 px, outer contours filled, grown 3 px, torn-paper corner pieces dropped: Doodlevolt chalk-paint lettering, crown, splatter and ART SUPPLIES brush banner (black shadow outline kept inside)')
C=0.727
j.type({"canvas":[1257,400],"font":"Inter Display","weight":900,"italic":True,"round":8,"lines":[
 {"text":"Doodlevolt","x":640,"y":255,"size":175/C,"fill":"#ff3d9a","outline":{"color":"#101014","width":10},"fit":930,"tracking":-0.02},
 {"text":"ART SUPPLIES","x":640,"y":340,"size":44/C,"fill":"#f4f1ea","italic":False,"weight":700,"tracking":0.06}]}, proof_bg="#111114")
