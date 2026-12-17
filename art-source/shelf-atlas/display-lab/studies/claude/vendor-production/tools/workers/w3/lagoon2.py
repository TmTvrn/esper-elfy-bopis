from common import *
j = Job('toys/black-lagoon-ooze-tin')
f = np.array(Image.open('lagoon_face_rgb.png'))
crop = (55, 70, 457, 425)
sub = f[crop[1]:crop[3], crop[0]:crop[2]].copy()
yy, xx = np.mgrid[0:sub.shape[0], 0:sub.shape[1]]
rr = np.hypot(xx + crop[0] - 256, yy + crop[1] - 256); sub[rr > 222] = (14, 14, 16)   # keep the rim out
rgba, bb, board = key_board(sub, t0=17, t1=34, min_area=30, fill_holes=40, drop_gray=0, surface=True, sample=(0, 0, 30, 30))
Image.fromarray(rgba, 'RGBA').save(f'{j.out}/mark.png', optimize=True)
j.prov('mark.png', 'BLACK LAGOON lettering, sun disc, wake lines and varnish ripples keyed off the black enamel of face.png (Lab distance to a quadratic enamel surface fitted to the board, t0=17 t1=34, specks <30 px removed); rim masked out beyond r=222', {'from': 'face.png', 'face_crop': crop, 'bbox_in_crop': bb})
