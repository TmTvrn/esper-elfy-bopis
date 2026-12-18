from n7lib import *
j = Job('retail/lumnal-prismelt')
j.warp('face', [[165,592],[549,655],[549,930],[168,848]], method_note='printed front panel of the Prismelt freezer cart (silver PRISMELT / Twin ice on satin black), perspective-corrected; the sample pop overlaps the right fifth and the wheel the lower-left corner, both left in as photographed')
o, r = j.mark_cutout((340, 146, 200, 340), args=['--mode','flat','--pad','8'], method_note='the suspended blush-to-blue double-pointed prism, the brand emblem, keyed off the black field')
print(r.get('mode'), r.get('confidence'))
x,y,w,h = 470,690,150,360
crop = TMP/'pm_pop.png'; Image.fromarray(j.img[y:y+h,x:x+w]).save(crop)
subprocess.run([PY,str(VP/'tools/cutout.py'),str(crop),str(j.dir/'art.png'),'--mode','grabcut','--rect','10,5,130,345','--report',str(TMP/'pm_pop.json')],check=True,capture_output=True)
j.rec(j.dir/'art.png', crop_rect=[x,y,w,h], method='crop + tools/cutout.py --mode grabcut --rect 10,5,130,345: the bitten twin-colour pop on its stick (product hero)')
C=0.66
j.type({"canvas":[384,280],"font":"Caladea","weight":400,"lines":[
 {"text":"PRISMELT","x":192,"y":125,"size":46/C,"fill":"#d9dadd","tracking":0.12,"fit":300},
 {"text":"Twin ice","x":192,"y":168,"font":"Inter","weight":400,"size":22/0.727,"fill":"#c9cacd","tracking":0.01}]}, proof_bg="#121214")
