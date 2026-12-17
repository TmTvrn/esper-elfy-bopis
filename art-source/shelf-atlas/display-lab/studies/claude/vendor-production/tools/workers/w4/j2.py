from w4lib import *
j=Job('gear/blueberry-current-sail-racer')
quad=[[208,70],[1040,72],[1040,764],[208,765]]
face,q=j.warp(quad)
j.save(face,'face.png',quad=q,method='cv2.getPerspectiveTransform on the box front (edges measured from luminance steps against the ivory sweep)',face='front panel')
box=(185,30,650,330)
j.cutout(face.crop(box).convert('RGB'),'mark.png',['--mode','grabcut','--rect','10,8,445,284','--pad','8'],crop_in_face=list(box),mark='Blueberry Current glossy script with droplets')
