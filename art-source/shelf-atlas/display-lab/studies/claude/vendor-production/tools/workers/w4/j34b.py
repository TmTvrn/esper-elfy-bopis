from w4lib import *
for jid,box,thr in [('gear/three-aces-splash-targets',(400,640,850,822),150),('gear/three-aces-water-blaster',(20,505,490,735),150)]:
    j=Job(jid); face=Image.open(j.out/'face.png')
    m=rimfill(face.crop(box),thr=thr,close=7)
    b=Image.new('RGBA',m.size,(255,0,255,255)); b.alpha_composite(m); b.save('chk_'+jid.split('/')[1]+'.png')
