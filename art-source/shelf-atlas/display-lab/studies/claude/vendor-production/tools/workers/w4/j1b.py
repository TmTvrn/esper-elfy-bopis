from w4lib import *
j=Job('gear/blue-basin-tide-puzzle')
face=Image.open(j.out/'face.png'); fw,fh=face.size
box=(int(fw*0.285),int(fh*0.80),int(fw*0.715),int(fh*0.985))
m,bg=lightkey(face.crop(box))
j.save(m,'mark.png',method='lightkey: one-sided lightness matte above the navy ground plus saturation matte for the coral diamond; colour unmixed against ground',ground_rgb=bg,crop_in_face=list(box),mark='BLUE BASIN lockup with coral diamond and rules')
j.typepng='/tmp/claude-0/s/188646723268/scratchpad/w4/type_gear__blue-basin-tide-puzzle.png'
j.proof()
