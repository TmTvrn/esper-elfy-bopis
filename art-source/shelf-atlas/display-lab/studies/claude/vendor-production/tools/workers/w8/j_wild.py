from w8lib import *
j = Job('retail/wildflower-frequency-sound-vase')
W,H=j.W,j.H
j.warp('face',[[0,0],[W,0],[W,H],[0,H]],method_note='full-bleed square box front, already straight-on; identity warp')
j.mark_cutout((100,15,1060,290), args=['--mode','flat','--holes','punch','--pad','8'], method_note='Wildflower FREQUENCY lettering with gold sound contours')
x,y,w,h=330,270,560,890
crop=TMP/'wf_art.png'; Image.fromarray(j.img[y:y+h,x:x+w]).save(crop)
subprocess.run([PY,str(VP/'tools/cutout.py'),str(crop),str(j.dir/'art.png'),'--mode','grabcut','--rect','12,8,536,870','--report',str(TMP/'wf_art.json')],check=True,capture_output=True)
j.rec(j.dir/'art.png',crop_rect=[x,y,w,h],method='crop + tools/cutout.py --mode grabcut --rect 12,8,536,870; sound vase with three loop stems')
C=0.727
j.type({"canvas":[1254,1254],"font":"Inter Display","weight":900,"italic":False,"lines":[
 {"text":"Wildflower","x":627,"y":205,"size":130/C,"fill":"#17432a","outline":{"color":"#f4ead2","width":16},"round":8,"fit":900,"tracking":-0.02},
 {"text":"FREQUENCY","x":627,"y":256,"size":28/C,"fill":"#17432a","weight":700,"tracking":0.28,"case":"upper"}]})
