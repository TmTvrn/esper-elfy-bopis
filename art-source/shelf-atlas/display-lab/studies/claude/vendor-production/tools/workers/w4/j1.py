from w4lib import *
j=Job('gear/blue-basin-tide-puzzle')
quad=[[101,198],[972,85],[1044,667],[174,783]]
face,q=j.warp(quad)
j.save(face,'face.png',quad=q,method='cv2.getPerspectiveTransform on the navy carton front (corners from navy mask hull, inset 2 px); window kept opaque (toy behind it is part of the face)',face='front panel')
fw,fh=face.size
lock=face.crop((int(fw*0.285),int(fh*0.80),int(fw*0.715),int(fh*0.985))).convert('RGB')
j.cutout(lock,'mark.png',['--mode','chroma','--holes','punch','--pad','8'],mark='BLUE BASIN lockup with coral diamond and rules, keyed off navy', crop_in_face=[int(fw*0.285),int(fh*0.80),int(fw*0.715),int(fh*0.985)])
j.type({"badge":{"shape":"rect","fill":"#1d2d4f","rx":6},"padding":28,
 "lines":[{"text":"Blue Basin","font":"Caladea","weight":700,"size":96,"tracking":0.01,"case":"upper","fill":"#f1ebdc"},
          {"text":"Tide Puzzle","font":"Inter","weight":500,"size":34,"tracking":0.22,"case":"upper","fill":"#f1ebdc","gap":30}],
 "mark_lines":1,"source":{"board":"water","prompt":"gear/blue-basin-tide-puzzle.txt","proposed_use":"Blue Basin Tide Puzzle","files":[j.mrel]}})
j.proof()
