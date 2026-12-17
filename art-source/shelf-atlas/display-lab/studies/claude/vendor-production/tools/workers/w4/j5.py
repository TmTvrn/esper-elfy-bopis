from w4lib import *
j=Job('retail/sunclub-splash-stencils')
face=Image.fromarray(cv2.cvtColor(j.img,cv2.COLOR_BGR2RGBA))
j.save(face,'face.png',quad=[[0,0],[j.W,0],[j.W,j.H],[0,j.H]],method='full-frame flat print artwork (master is the package front itself, no room background); identity copy as RGBA',face='front panel')
poly=[(84,262),(100,232),(140,210),(205,190),(212,146),(252,126),(260,98),(316,76),(344,88),(368,80),(396,100),(436,96),(452,120),(476,160),(700,160),(756,184),(782,232),(786,282),(772,305),(730,327),(100,327),(84,315)]
m,off=polycut(j.img,poly,clip_y=327)
j.save(m,'mark.png',method='hand-traced lockup outline refined with cv2.grabCut (GC_INIT_WITH_MASK); bottom cut straight at y=327 where the pink 30 overlaps the pill',outline_px=[list(p) for p in poly],crop_origin_px=off,mark='Sunclub wordmark pill with grinning sun in pink glasses')
b=Image.new('RGBA',m.size,(255,0,255,255)); b.alpha_composite(m); b.save('chk_sun.png')
j.type({"badge":{"shape":"none"},"padding":20,
 "lines":[{"text":"Sunclub","font":"Inter Display","weight":900,"italic":True,"size":130,"tracking":0.0,"case":"as-is","fill":"#fbf4e2","outline":{"color":"#16306b","width":14},"round":2},
          {"text":"30 Splash Stencils","font":"Inter Display","weight":900,"size":66,"tracking":0.01,"case":"upper","fill":"#f2559a","outline":{"color":"#16306b","width":8},"gap":18}],
 "mark_lines":1,"source":{"board":"water","prompt":"retail/sunclub-splash-stencils.txt","proposed_use":"Sunclub 30 Splash Stencils","files":[j.mrel],
 "notes":"Name and count line only, per the prompt. The master's extra descriptor OUTDOOR WATER STENCIL KIT is dropped (prompt asked for no extra copy). Palm motifs in the master are not re-set."}})
j.proof()
