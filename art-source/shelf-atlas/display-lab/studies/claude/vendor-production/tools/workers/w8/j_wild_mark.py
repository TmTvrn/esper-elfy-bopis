from w8lib import *
j = Job('retail/wildflower-frequency-sound-vase')
x0,y0,x1,y1 = 100,15,1160,280
reg = j.img[y0:y1,x0:x1]
hsv = cv2.cvtColor(reg, cv2.COLOR_RGB2HSV)
bg = np.array([np.median(reg[:8].reshape(-1,3),0)])
d = np.linalg.norm(reg.astype(float)-bg,axis=2)
fg = (d>70).astype(np.uint8)*255
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
cs,_ = cv2.findContours(fg, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
cs = [c for c in cs if cv2.contourArea(c) > 400]
m = np.zeros_like(fg); cv2.drawContours(m, cs, -1, 255, -1)
m = cv2.erode(m, np.ones((2,2),np.uint8))
full = np.zeros((j.H,j.W),np.uint8); full[y0:y1,x0:x1]=m
j.mark_mask(full, feather=1.0, note='colour distance from the green paper (>70), opened 7 px to drop the fine gold contour lines, closed, outer contours filled: Wildflower lettering, ribbon o and FREQUENCY lozenge')
