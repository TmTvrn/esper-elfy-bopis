from w8lib import *
j = Job('studies/nightcrawler-field-lamp')
L,T,R,B,c=17,16,1008,1521,92
poly=[(L,T+c),(L+c,T),(R-c,T),(R,T+c),(R,B-c),(R-c,B),(L+c,B),(L,B-c)]
j.warp('face',[(L,T),(R,T),(R,B),(L,B)],poly=poly,method_note='straight-on hanging card; chamfered die-cut corners from a hand-placed polygon; black backdrop excluded; hanger slot punched')
im=np.array(Image.open(j.dir/'face.png')); m=np.zeros(im.shape[:2],np.uint8)
cv2.rectangle(m,(438-L,57-T),(587-L,92-T),255,-1); cv2.circle(m,(438-L,75-T),18,255,-1); cv2.circle(m,(587-L,75-T),18,255,-1)
cv2.circle(m,(513-L,66-T),27,255,-1); m=cv2.GaussianBlur(m,(3,3),0)
im[:,:,3]=np.minimum(im[:,:,3],255-m); Image.fromarray(im,'RGBA').save(j.dir/'face.png',optimize=True)
try:
    j.mark_cutout((60,55,920,470), args=['--mode','grabcut','--rect','10,10,900,450','--pad','8'], method_note='Nightcrawler drip lettering with crescent moon and hanging Club sign')
except Exception as e:
    print('grabcut failed',e)
C=0.727
j.type({"canvas":[991,1505],"font":"Inter Display","weight":900,"italic":True,"round":10,"lines":[
 {"text":"Nightcrawler","x":495,"y":265,"size":150/C,"fill":"#8a3fd1","outline":{"color":"#c8f03a","width":6},"fit":880,"tracking":-0.03},
 {"text":"Club","x":478,"y":428,"size":70/C,"fill":"#d6f53a","outline":{"color":"#3a1f4f","width":5},"tracking":0.0}]}, proof_bg="#3b1d57")
