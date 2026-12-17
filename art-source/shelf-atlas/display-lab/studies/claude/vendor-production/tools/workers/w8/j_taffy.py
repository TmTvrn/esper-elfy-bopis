from w8lib import *
j = Job('retail/taffy-circuit-pixel-pod')
W,H=j.W,j.H
j.warp('face',[[0,0],[W,0],[W,H],[0,H]],method_note='full-bleed square front art, already straight-on; identity warp; original bead/candy lettering retained as printed')
try:
    j.mark_cutout((40,22,575,315), args=['--mode','flat','--holes','punch','--pad','8'], method_note='TAFFY CIRCUIT candy lettering with bead orbit')
except Exception as e:
    print('flat failed', e); j.mark_cutout((40,22,575,315), args=['--mode','grabcut','--rect','6,6,563,303','--pad','8'], method_note='TAFFY CIRCUIT candy lettering with bead orbit')
x,y,w,h=380,100,860,1040
crop=TMP/'tc_art.png'; Image.fromarray(j.img[y:y+h,x:x+w]).save(crop)
subprocess.run([PY,str(VP/'tools/cutout.py'),str(crop),str(j.dir/'art.png'),'--mode','grabcut','--rect','10,10,840,1000','--report',str(TMP/'tc_art.json')],check=True,capture_output=True)
j.rec(j.dir/'art.png',crop_rect=[x,y,w,h],method='crop + tools/cutout.py --mode grabcut --rect 10,10,840,1000; pixel pod toy with bead loop')
C=0.727
j.type({"canvas":[1254,1254],"font":"Inter Display","weight":900,"round":10,"lines":[
 {"text":"TAFFY","x":340,"y":190,"size":86/C,"fill":"#ff4fa3","outline":{"color":"#fff3e6","width":10},"round":10,"fit":410,"tracking":0.02},
 {"text":"CIRCUIT","x":340,"y":292,"size":86/C,"fill":"#8a5cff","outline":{"color":"#fff3e6","width":10},"round":10,"fit":470,"tracking":0.02},
 {"text":"PIXEL POD","x":288,"y":420,"size":52/C,"fill":"#fbeed2","weight":900,"fit":420,"tracking":0.02}]})
