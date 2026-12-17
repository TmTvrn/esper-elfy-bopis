from common import *
j = Job('toys/mondomold-spiral-mold')
p = dict(cx=494, R=254, top=512, bot=762, b_top=30, b_bot=32, tmax_deg=70)
f, W, H = cyl_unwrap(j.rgb, **p)
save_rgba(f, f'{j.out}/face.png')
Image.fromarray(f).save('mondo_face_rgb.png')
j.prov('face.png', 'Orthographic cylinder unwrap of the tub wall (torn-edge ivory label with dough lettering and colour fields), cv2.remap; edges are ellipses y = edge + b cos(theta) fitted by eye. Covers theta +/-70 deg of the visible front.', {'cylinder': p, 'unwrap_width_px': W, 'unwrap_height_px': H})
print(W, H)
