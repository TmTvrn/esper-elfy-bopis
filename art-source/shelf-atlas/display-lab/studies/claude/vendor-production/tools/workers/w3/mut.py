from common import *
j = Job('toys/mutation-station-letter-kit')
quad = [[38,72],[1049,47],[1050,1322],[37,1314]]
H = 1258; W = int(round(H * 417 / 538))
f = warp_quad(j.rgb, quad, W, H)
save_rgba(f, f'{j.out}/face.png')
j.prov('face.png', 'cv2.getPerspectiveTransform 4-corner warp, opaque rectangle (carton front, window included)', {'quad': quad, 'aspect_source': 'plan.tsv carton 417x538 mm (measured edges 1012x1258)'})
Image.fromarray(f).save('mut_face_rgb.png')
# title lettering mark
crop = (20, 40, W - 20, 520)
rgba, bb, board = key_board(f[crop[1]:crop[3], crop[0]:crop[2]], sample=(0, 0, 40, 40), t0=14, t1=32, surface=True, drop_gray=0)
Image.fromarray(rgba, 'RGBA').save(f'{j.out}/mark.png', optimize=True)
j.prov('mark.png', 'Title lettering (MUTATION STATION built from kit parts) keyed off the matte black board: Lab distance to a fitted quadratic board surface, t0=14 t1=32, specks <60 px removed, holes <400 px filled', {'face_crop': crop, 'bbox_in_crop': bb, 'board_lab': board})
print(W, H)
