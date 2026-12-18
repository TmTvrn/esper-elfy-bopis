from w8lib import *
j = Job('gear/patchbay-mini-synth')
W,H = j.W,j.H
j.warp('face', [[0,0],[W,0],[W,H],[0,H]], method_note='full-bleed sign face, already straight-on; identity warp')
j.mark_cutout((52,180,515,95), args=['--mode','flat','--pad','8'], method_note='PATCHBAY logo with cable coupler')
# synth hero as art.png
x,y,w,h = 470,130,600,650
crop = TMP/'pb_synth.png'; Image.fromarray(j.img[y:y+h,x:x+w]).save(crop)
subprocess.run([PY,str(VP/'tools/cutout.py'),str(crop),str(j.dir/'art.png'),'--mode','grabcut','--rect','20,10,560,630','--report',str(TMP/'pb_art.json')],check=True,capture_output=True)
j.rec(j.dir/'art.png', crop_rect=[x,y,w,h], method='crop + tools/cutout.py --mode grabcut --rect 20,10,560,630; the synth hero without lettering')
C=0.727
j.type({"canvas":[1152,864],"font":"Inter Display","weight":800,"lines":[
 {"text":"PATCH","x":332,"y":250,"anchor":"end","size":60/C,"fill":"#c9ccd2","tracking":-0.01,"italic":False,"outline":{"color":"#2a2d33","width":3}},
 {"text":"BAY","x":336,"y":250,"anchor":"start","size":60/C,"fill":"#7ee81f","tracking":-0.01,"outline":{"color":"#1f3a0a","width":3}},
 {"text":"BEND","x":62,"y":435,"anchor":"start","size":95/C,"fill":"#8a2be2","weight":900,"fit":380},
 {"text":"THE","x":62,"y":542,"anchor":"start","size":95/C,"fill":"#7ed321","weight":900},
 {"text":"BEAT","x":62,"y":668,"anchor":"start","size":95/C,"fill":"#c8c9cc","weight":900,"fit":355}]})
print(j.outputs)
