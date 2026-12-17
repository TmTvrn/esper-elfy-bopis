from w8lib import *
j = Job('gear/fix-flow-effects-dial')
crop = TMP/'ff_full.png'; Image.fromarray(j.img).save(crop)
out = j.dir/'face.png'
subprocess.run([PY,str(VP/'tools/cutout.py'),str(crop),str(out),'--mode','grabcut','--rect','45,30,1165,1170','--pad','0','--report',str(TMP/'ff_face.json')],check=True,capture_output=True)
r=json.load(open(TMP/'ff_face.json'))
j.rec(out, crop_quad=[[0,0],[j.W,0],[j.W,j.H],[0,j.H]], method='card is straight-on (identity quad); die-cut hanging card silhouette alpha-cut from slate with tools/cutout.py --mode grabcut --rect 45,30,1165,1170 --pad 0', cutout_report={k:r.get(k) for k in ('mode','confidence','fringe','halo_ratio','bbox')})
j.mark_cutout((140,175,975,185), args=['--mode','grabcut','--rect','8,8,960,170','--pad','8'], method_note='Fix & Flow wordmark')
C=0.727
j.type({"canvas":[1254,1254],"font":"Inter Display","italic":True,"weight":900,"lines":[
 {"text":"Fix","x":160,"y":330,"anchor":"start","size":120/C,"fill":"#55585e","outline":{"color":"#d9dce0","width":3},"tracking":-0.02},
 {"text":"&","x":487,"y":330,"anchor":"start","size":120/C,"fill":"#f26a10","outline":{"color":"#d9dce0","width":3}},
 {"text":"Flow","x":640,"y":330,"anchor":"start","size":120/C,"fill":"#1556d6","outline":{"color":"#d9dce0","width":3},"tracking":-0.02,"fit":440},
 {"text":"ECHO MIX","x":627,"y":1120,"anchor":"middle","size":44/C,"fill":"#c9ccd2","italic":False,"weight":600,"tracking":0.22}]})
