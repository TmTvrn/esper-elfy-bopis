from w8lib import *
j = Job('studies/field-office-press-pocket-guide')
TL,TR,BRv,BLv=(93,117),(810,37),(968,1400),(251,1480)
poly=[TL,TR,(968,1393),(218,1176)]
j.warp('face',[TL,TR,BRv,BLv],size=(720,1372),poly=poly,round_px=14,method_note='pocket guide card, rotated about 6 degrees, straightened; the strip below the jacket pocket edge is hidden and left transparent (diagonal lower edge); jacket excluded')
x,y,w,h=205,380,600,720
c=j.img[y:y+h,x:x+w].copy(); par=np.median(c[600:640,250:300].reshape(-1,3),0); c[1015-y:1090-y,230-x:440-x]=par
crop=TMP/'fo_mark.png'; Image.fromarray(c).save(crop)
subprocess.run([PY,str(VP/'tools/cutout.py'),str(crop),str(j.dir/'mark.png'),'--mode','grabcut','--rect','10,8,580,700','--pad','8','--report',str(TMP/'fo_mk.json')],check=True,capture_output=True)
j.rec(j.dir/'mark.png',crop_rect=[x,y,w,h],method='crop + tools/cutout.py --mode grabcut --rect 10,8,580,700: Vitreel, the stained-glass resident with falling shards; the VITREEL word (src 230-440 x 1015-1090) was filled with parchment colour in the working crop so it drops out')
C=0.66
j.type({"canvas":[720,1372],"font":"Caladea","weight":700,"lines":[
 {"text":"Field","x":62,"y":150,"anchor":"start","size":78/C,"fill":"#f1e6cf","tracking":-0.01},
 {"text":"Office","x":62,"y":238,"anchor":"start","size":78/C,"fill":"#f1e6cf","fit":330,"tracking":-0.01},
 {"text":"Press","x":420,"y":236,"anchor":"start","size":64/C,"italic":True,"fill":"#151515","fit":230},
 {"text":"VITREEL","x":40,"y":985,"anchor":"start","font":"Liberation Sans","weight":400,"size":54/0.73,"fill":"#d8382a","fit":185,"tracking":0.02}]}, proof_bg="#5b4a2c")
