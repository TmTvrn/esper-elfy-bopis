from w8lib import *
j = Job('retail/tideform-makers')
j.warp('face',[[461,93],[684,98],[684,378],[461,378]],method_note='hanging blade sign face; bracket and room excluded')
j.warp('face-2',[[381,460],[681,445],[842,628],[501,681]],method_note='tilted tryout panel with the three rune wheels in the solved state, perspective-corrected (measured edge aspect)')
j.mark_cutout((520,120,125,170), args=['--mode','flat','--pad','8'], method_note='glowing spiral drop emblem from the sign')
C=0.68
j.type({"canvas":[223,285],"font":"Caladea","weight":700,"lines":[{"text":"TIDEFORM","x":111,"y":252,"size":24/C,"fill":"#bff3ff","outline":{"color":"#1aa6c8","width":1.2},"fit":170,"tracking":0.02}],"background":"#22262a"})
