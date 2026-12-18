from w8lib import *
j = Job('gear/lord-of-the-dings-chime-game')
W,H=j.W,j.H
j.warp('face',[[0,0],[W,0],[W,H],[0,H]],method_note='full-bleed square package front, already straight-on; identity warp')
j.mark_poly([(218,766),(1036,766),(1036,960),(992,1062),(885,1135),(627,1200),(369,1135),(262,1062),(218,960)], method_note='shield silhouette with CROWN CHIMES and crossed-mallet seal')
x,y,w,h=40,40,1180,790
crop=TMP/'cc_art.png'; Image.fromarray(j.img[y:y+h,x:x+w]).save(crop)
subprocess.run([PY,str(VP/'tools/cutout.py'),str(crop),str(j.dir/'art.png'),'--mode','grabcut','--rect','10,10,1160,770','--report',str(TMP/'cc_art.json')],check=True,capture_output=True)
j.rec(j.dir/'art.png',crop_rect=[x,y,w,h],method='crop + tools/cutout.py --mode grabcut --rect 10,10,1160,770; the five-plate chime instrument without the shield (shield top overlaps the plinth front)')
C=0.66
j.type({"canvas":[1254,1254],"font":"Caladea","weight":700,"lines":[
 {"text":"CROWN","x":637,"y":897,"size":112/C,"fill":"#e2b23c","outline":{"color":"#6b4a0c","width":3},"fit":620,"tracking":0.01},
 {"text":"CHIMES","x":622,"y":1008,"size":104/C,"fill":"#e4e6ea","outline":{"color":"#4b4f57","width":3},"fit":660,"tracking":0.0}]})
