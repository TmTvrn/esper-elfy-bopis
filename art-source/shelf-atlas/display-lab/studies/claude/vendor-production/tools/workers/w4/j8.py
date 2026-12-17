from w4lib import *
j=Job('toys/night-owl-veyr-scout')
q=[[180,690],[1370,690],[1376,782],[174,782]]
f,qq=j.warp(q,1196,92)
j.save(f,'face.png',quad=qq,method='cv2.getPerspectiveTransform on the straight front lip of the display plinth (the only printed face; product is shown unboxed per prompt)',face='plinth lip with VEYR SCOUT')
outer=[(95,785),(95,700),(120,640),(140,530),(170,500),(205,452),(165,290),(242,246),(315,224),(433,202),(521,180),(550,143),(565,55),(610,40),(930,40),(948,84),(970,180),(1036,202),(1175,216),(1271,260),(1359,312),(1315,466),(1396,525),(1404,584),(1411,614),(1440,694),(1445,785)]
holes=[[(690,385),(735,350),(800,350),(850,385),(845,470),(835,545),(722,545),(705,470)],[(600,72),(900,72),(918,175),(862,172),(852,118),(676,118),(660,180),(588,182)]]
m,off=polycut(j.img,outer,inner=14,outer=10)
a=np.asarray(m).copy(); hm=np.zeros(a.shape[:2],np.uint8)
cv2.fillPoly(hm,[np.int32(h)-np.int32(off) for h in holes],255); hm=cv2.GaussianBlur(hm,(0,0),1.5)
a[...,3]=(a[...,3].astype(float)*(1-hm/255.)).astype(np.uint8)
m=Image.fromarray(a,'RGBA')
j.save(m,'mark.png',method='hand-traced vehicle-and-plinth silhouette refined with cv2.grabCut (GC_INIT_WITH_MASK); open gap between the eyes and the roll-hoop opening punched from a traced polygon; floor light pools and store background removed',
       outline_px=[list(p) for p in outer],hole_px=[[list(p) for p in h] for h in holes],crop_origin_px=off,mark='Veyr Scout hover rover on its plinth (hero cutout)')
b=Image.new('RGBA',m.size,(255,0,255,255)); b.alpha_composite(m); b.save('chk_vy.png')
j.type({"badge":{"shape":"rect","fill":"#16171b","rx":10},"padding":26,
 "lines":[{"text":"Veyr","font":"Inter Display","weight":900,"italic":True,"size":110,"tracking":0.06,"case":"upper","fill":"#cfd2d8","outline":{"color":"#4a4c52","width":4}},
          {"text":"Scout","font":"Inter Display","weight":800,"italic":True,"size":54,"tracking":0.08,"case":"upper","fill":"#e3a21c","gap":10}],
 "mark_lines":1,"source":{"board":"veyr","prompt":"toys/night-owl-veyr-scout.txt","proposed_use":"Veyr Scout","files":[j.mrel],
 "notes":"Stamped slanted brushed-silver VEYR with small gold SCOUT in the same family, re-set in Inter Display Black/ExtraBold Italic. Master sets them on one line; the editable lockup stacks them so the plate reads at shelf height. No other words."}})
j.proof()
