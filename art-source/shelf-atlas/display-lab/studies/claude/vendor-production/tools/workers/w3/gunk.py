from common import *
j = Job('toys/gunkworks-mixing-kit')
quad = [[78,350],[740,370],[735,936],[88,885]]
W, H = 709, 540   # 420x320 carton front (bays.tsv / plan.tsv), height kept near native ~550
f = warp_quad(j.rgb, quad, W, H)
save_rgba(f, f'{j.out}/face.png')
j.prov('face.png', 'cv2.getPerspectiveTransform 4-corner warp, opaque rectangle (carton front)', {'quad': quad, 'aspect_source': 'plan.tsv carton 420x320 mm'})
# side panel (Gloop Lab flap): TL front-TR, outer corners
sq = [[744,371],[790,350],[786,900],[739,934]]
s = warp_quad(j.rgb, sq, 107, 540)  # 200 mm depth at same scale
save_rgba(s, f'{j.out}/face-2.png')
j.prov('face-2.png', 'cv2 4-corner warp of the right side flap (GLOOP LAB mark, 01 tab); heavily foreshortened, stretched from ~50 px', {'quad': sq, 'aspect_source': 'plan.tsv depth 200 mm'})
Image.fromarray(f).save('gunk_face_rgb.png')
