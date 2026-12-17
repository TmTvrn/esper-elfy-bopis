from w4lib import *
j=Job('retail/tumbletub-floating-rings')
mk=Image.open(j.out/'mark.png'); ox,oy=51,107
canvas=Image.new('RGBA',(j.W,j.H),(0,0,0,0)); canvas.paste(mk,(ox,oy))
epoly=[(703,237),(720,207),(770,190),(813,203),(830,230),(827,263),(830,297),(817,323),(773,337),(727,320),(703,277)]
e,eo=polycut(j.img,epoly,inner=10,outer=5)
# paste e only where its alpha exceeds canvas alpha
ca=np.asarray(canvas).copy(); ea=np.asarray(e)
x0,y0=eo; h,w=ea.shape[:2]
sub=ca[y0:y0+h,x0:x0+w]; sel=ea[...,3]>sub[...,3]
sub[sel]=ea[sel]; ca[y0:y0+h,x0:x0+w]=sub
out=Image.fromarray(ca,'RGBA'); bb=out.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()
out=out.crop((bb[0]-8,bb[1]-8,bb[2]+8,bb[3]+8))
rec=json.load(open(j.out/'mark.json'))
out.save(j.out/'mark.png')
j.prov('mark.png',method=rec['method']+' on crop (40,100,1225,365); then the mint e (lost against the mint tub wall) added from a hand-traced outline refined by cv2.grabCut',
       cutout_report=rec['cutout_report'],e_outline_px=[list(p) for p in epoly],crop_origin_px=[bb[0]-8,bb[1]-8],mark='TumbleTub inflated multicolour wordmark')
b=Image.new('RGBA',out.size,(255,0,255,255)); b.alpha_composite(out); b.save('chk_tt.png')
j.type({"badge":{"shape":"none"},"padding":20,
 "lines":[{"text":"TumbleTub","font":"Inter Display","weight":900,"size":140,"tracking":0.0,"case":"as-is","fill":"#2f6fe0","outline":{"color":"#ffffff","width":14},"round":10},
          {"text":"Floating wave rings","font":"Inter","weight":700,"size":34,"tracking":0.16,"case":"upper","fill":"#1d8fae","gap":20}],
 "mark_lines":1,"source":{"board":"water","prompt":"retail/tumbletub-floating-rings.txt","proposed_use":"TumbleTub floating wave rings","files":[j.mrel],
 "notes":"The master letters each glyph in a different inflated colour; lettering.py takes one fill per line, so the editable type uses royal blue with a heavy round white outline. Recolour per glyph in the live SVG if needed. Descriptor from the queue title; the master prints only the name."}})
j.proof()
