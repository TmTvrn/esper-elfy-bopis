from w8lib import *
j = Job('retail/buck-wild-camp-kitchen')
full=TMP/'bw_full.png'; Image.fromarray(j.img).save(full)
out=j.dir/'face.png'
subprocess.run([PY,str(VP/'tools/cutout.py'),str(full),str(out),'--mode','flat','--pad','12','--report',str(TMP/'bw_face.json')],check=True,capture_output=True)
r=json.load(open(TMP/'bw_face.json'))
j.rec(out,crop_quad=[[0,0],[j.W,0],[j.W,j.H],[0,j.H]],method='four-item Flipstone lockup sheet, straight-on (identity quad); white studio ground keyed out with tools/cutout.py --mode flat --pad 12',cutout_report={k:r.get(k) for k in ('mode','confidence','fringe','halo_ratio','bbox')})
items={'face-2':((10,80,640,470),'spoon with Flipstone handle plaque'),'face-3':((735,15,400,590),'coffee-bean jar with Flipstone label'),
       'face-4':((15,630,600,620),'loaf with Flipstone lockup'),'face-5':((615,680,630,570),'skillet with Flipstone lockup')}
for n,(rc,why) in items.items():
    j.mark_cutout(rc,name=n,args=['--mode','flat','--pad','8'],method_note=why)
C=0.66
j.type({"canvas":[1254,1254],"font":"Caladea","weight":700,"lines":[
 {"text":"FLIPSTONE","x":312,"y":1080,"size":110/C,"fill":"#ead7b0","outline":{"color":"#3a2414","width":8},"fit":480,"tracking":0.0},
 {"text":"CAMP KITCHEN","x":312,"y":1142,"size":40/C,"fill":"#f1e2c3","weight":700,"fit":330,"tracking":0.04}]}, proof_bg="#5a2f17")
# mascot mark: take the full-sheet alpha and cut the region above the jar lid
f=np.array(Image.open(j.dir/'face.png')); ox,oy=15-12,18-12
a=np.zeros((j.H,j.W),np.uint8); h,w=f.shape[:2]
a[oy:oy+h, ox:ox+w] = f[:min(h,j.H-oy), :min(w,j.W-ox), 3]
keep=np.zeros_like(a); keep[15:264,740:1115]=255
m=np.minimum(a,keep)
j.mark_mask(m,feather=0,note='alpha from the full-sheet flat key (face.png), limited to src x 740-1115, y 15-264 above the jar lid: Flipstone mascot, a lava-stone ring with bandana and three-eyed cap stone (original nonhuman resident)')
