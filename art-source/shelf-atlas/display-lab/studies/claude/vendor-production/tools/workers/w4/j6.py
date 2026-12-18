from w4lib import *
j=Job('retail/tumbletub-floating-rings')
face=Image.fromarray(cv2.cvtColor(j.img,cv2.COLOR_BGR2RGBA))
j.save(face,'face.png',quad=[[0,0],[j.W,0],[j.W,j.H],[0,j.H]],method='full-frame square front-panel artwork (prompt: full-bleed, no carton mockup); identity copy as RGBA',face='front panel')
box=(40,100,1225,365)
j.cutout(face.crop(box).convert('RGB'),'mark.png',['--mode','grabcut','--rect','14,14,1157,230','--pad','8','--shadow','drop'],crop_in_face=list(box),mark='TumbleTub inflated multicolour wordmark')
m=Image.open(j.out/'mark.png'); b=Image.new('RGBA',m.size,(255,0,255,255)); b.alpha_composite(m); b.save('chk_tt.png')
