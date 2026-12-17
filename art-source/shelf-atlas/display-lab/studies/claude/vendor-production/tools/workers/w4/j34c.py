from w4lib import *
P={'gear/three-aces-splash-targets':[(430,660),(455,648),(520,648),(545,665),(600,658),(750,660),(830,672),(832,685),(825,760),(780,768),(765,800),(750,812),(515,812),(495,800),(490,780),(430,772),(415,755),(412,730),(420,690)],
   'gear/three-aces-water-blaster':[(52,527),(65,520),(150,522),(160,537),(430,537),(472,550),(477,620),(420,655),(415,695),(370,715),(255,725),(145,715),(95,690),(90,655),(40,630),(35,605),(40,550)]}
for jid,poly in P.items():
    j=Job(jid)
    m,off=polycut(j.img,poly)
    j.save(m,'mark.png',method='hand-traced badge outline refined with cv2.grabCut (GC_INIT_WITH_MASK, 5 iters), largest blob, holes filled, 1 px feather',
           outline_px=[list(p) for p in poly],crop_origin_px=off,mark='3 ACES SPLASH badge including its navy shield and rim')
    b=Image.new('RGBA',m.size,(255,0,255,255)); b.alpha_composite(m); b.save('chk_'+jid.split('/')[1]+'.png')
