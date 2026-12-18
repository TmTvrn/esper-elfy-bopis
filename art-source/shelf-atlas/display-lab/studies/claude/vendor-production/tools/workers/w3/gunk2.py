from common import *
j = Job('toys/gunkworks-mixing-kit')
f = np.array(Image.open('gunk_face_rgb.png'))
crop = (4, 5, 705, 300)
sub = f[crop[1]:crop[3], crop[0]:crop[2]].copy(); c = sub[200:210, 680:690].mean((0,1)); sub[268:, 662:] = c; sub[:, 694:] = c
rgba, bb, board = key_board(sub, sample=(5, 5, 60, 40), t0=12, t1=30, surface=True, drop_gray=14)
Image.fromarray(rgba, 'RGBA').save(f'{j.out}/mark.png', optimize=True)
j.prov('mark.png', 'Lab distance key off the midnight-violet board (key_board t0=12 t1=30, quadratic board surface fitted to board pixels), specks <60 px removed, holes <400 px filled, 1 px feather; cut from face.png', {'face_crop': crop, 'bbox_in_face': bb, 'board_lab': board})
