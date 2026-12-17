from w8lib import *
j = Job('retail/think-drip-makers')
P1,P2,P3,P4=(110,420),(473,272),(607,403),(243,603)
board=[(447,478),(880,383),(985,640),(540,780)]
# keep = top-face quad minus the acrylic board polygon
m=np.zeros((j.H,j.W),np.uint8); cv2.fillPoly(m,[np.int32([P1,P2,P3,P4])],255); cv2.fillPoly(m,[np.int32(board)],0)
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); poly=max(cs,key=cv2.contourArea)[:,0,:]
j.warp('face',[P2,P3,P4,P1],size=(210,400),poly=poly,method_note='off-white sleeve top panel, rotated so THINK DRIP reads upright; the lower-right corner is hidden by the clear maze board and left transparent; hands excluded')
j.warp('mark',[(167,187),(390,105),(430,247),(221,339)],round_px=6,method_note='printed maze-and-eye solution panel from inside the lid; flat panel used as the hero mark')
p=j.dir/'face.png'; im=Image.open(p); im=im.crop((0,0,210,388)); im.save(p,optimize=True)
d=json.load(open(j.dir/'face.json')); d['output_size']=[210,388]; d['method']+='; bottom 12 px (side-face sliver) trimmed'; (j.dir/'face.json').write_text(json.dumps(d,indent=2)+'\n')
C=0.727
j.type({"canvas":[210,388],"font":"Inter","weight":600,"lines":[{"text":"THINK DRIP","x":98,"y":236,"size":17/C,"fill":"#232323","tracking":0.01}]})
