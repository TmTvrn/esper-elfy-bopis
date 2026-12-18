from w4lib import *
j=Job('toys/fuzion-phase-core')
face=Image.fromarray(cv2.cvtColor(j.img,cv2.COLOR_BGR2RGBA))
j.save(face,'face.png',quad=[[0,0],[j.W,0],[j.W,j.H],[0,j.H]],method='full-frame back-panel photograph (prompt: macro photograph for the back panel, no carton or room); identity copy as RGBA',face='back panel',
  note='The out-of-focus hoverboard nose and bike stem at the top are sister products carrying the amber S seam, requested by the prompt; no people or animals.')
q=[[250,821],[1290,821],[1352,953],[188,953]]
p2,qq=j.warp(q,1160,132)
j.save(p2,'face-2.png',quad=qq,method='cv2.getPerspectiveTransform on the recessed enamel PHASE CORE plate (inner rectangle between the chamfers)',face='name plate')
# mark: elliptical roundel of the split gear dial in its socket
cx,cy,ax,ay=765,553,445,248
a=np.zeros((j.H,j.W),np.uint8); cv2.ellipse(a,(cx,cy),(ax,ay),0,0,360,255,-1); a=cv2.GaussianBlur(a,(0,0),1.2)
rgb=cv2.cvtColor(j.img,cv2.COLOR_BGR2RGB)
m=Image.fromarray(np.dstack([rgb,a]),'RGBA').crop((cx-ax-4,cy-ay-4,cx+ax+4,cy+ay+4))
j.save(m,'mark.png',method='elliptical roundel crop (cv2.ellipse alpha, 1.2 px feather) of the split gear dial, amber S seam and gold indices in their socket',ellipse_px=[cx,cy,ax,ay],mark='split gear dial roundel')
j.type({"badge":{"shape":"rect","fill":"#121214","stroke":"#d4a437","stroke_width":5,"rx":18},"padding":30,
 "lines":[{"text":"Phase Core","font":"Inter Display","weight":900,"italic":True,"size":120,"tracking":0.02,"case":"upper","fill":"#d7dadf","outline":{"color":"#3a3b3f","width":6}}],
 "mark_lines":1,"source":{"board":"veyr","prompt":"toys/fuzion-phase-core.txt","proposed_use":"Phase Core","files":[j.mrel],
 "notes":"Silver chunky italic on the enamel plate, re-set in Inter Display Black Italic on a black plate with a gold rim. Prompt allows only PHASE CORE; no reference brand name is set."}})
j.proof()
