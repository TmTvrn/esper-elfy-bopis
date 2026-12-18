from w8lib import *
j = Job('gear/campoodle-nesting-flask')
W,H=j.W,j.H
j.warp('face',[[0,0],[W,0],[W,H],[0,H]],method_note='full-bleed portrait print, already straight-on; identity warp')
j.mark_cutout((70,85,730,370), args=['--mode','flat','--holes','punch','--pad','8'], method_note='Campoodle Outdoors contour lettering')
x,y,w,h=300,450,420,560
crop=TMP/'cp_art.png'; Image.fromarray(j.img[y:y+h,x:x+w]).save(crop)
subprocess.run([PY,str(VP/'tools/cutout.py'),str(crop),str(j.dir/'art.png'),'--mode','flat','--shadow','drop','--report',str(TMP/'cp_art.json')],check=True,capture_output=True)
j.rec(j.dir/'art.png',crop_rect=[x,y,w,h],method='crop + tools/cutout.py --mode flat --shadow drop; map flask nested in the enamel mug')
C=0.727
j.type({"canvas":[864,1152],"font":"Inter Display","weight":900,"round":6,"lines":[
 {"text":"Campoodle","x":432,"y":272,"size":150/C,"fill":"#1d4fc4","fit":690,"tracking":-0.03,"round":6},
 {"text":"outdoors","x":445,"y":420,"size":120/C,"fill":"#e8641c","fit":600,"tracking":-0.02,"round":6}]})
