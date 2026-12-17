from w8lib import *
j = Job('gear/ravine-club-trail-pack')
W,H=j.W,j.H
j.warp('face',[[0,0],[W,0],[W,H],[0,H]],method_note='full-bleed portrait print, already straight-on; identity warp (the daypack is the product photographed on the print)')
try:
    o,r=j.mark_cutout((250,22,600,290), args=['--mode','grabcut','--rect','8,8,584,274','--pad','8'], method_note='embroidered Ravine Club patch')
except Exception as e:
    print(e)
x,y,w,h=80,300,900,1080
crop=TMP/'rc_art.png'; Image.fromarray(j.img[y:y+h,x:x+w]).save(crop)
subprocess.run([PY,str(VP/'tools/cutout.py'),str(crop),str(j.dir/'art.png'),'--mode','grabcut','--rect','10,8,880,1060','--report',str(TMP/'rc_art.json')],check=True,capture_output=True)
j.rec(j.dir/'art.png',crop_rect=[x,y,w,h],method='crop + tools/cutout.py --mode grabcut --rect 10,8,880,1060; canyon daypack')
C=0.727
j.type({"canvas":[1122,1402],"font":"Inter Display","weight":900,"round":8,"lines":[
 {"text":"Ravine","x":555,"y":200,"size":150/C,"fill":"#e0702a","outline":{"color":"#3a1c0c","width":6},"fit":520,"tracking":-0.02},
 {"text":"CLUB","x":565,"y":285,"size":72/C,"fill":"#a8a83a","outline":{"color":"#2f2f10","width":5},"fit":300,"tracking":0.02}]}, proof_bg="#16223a")
