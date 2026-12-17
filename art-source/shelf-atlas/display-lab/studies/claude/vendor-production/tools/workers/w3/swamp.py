from common import *
j = Job('toys/swamp-club-local-life')
im = np.array(Image.open(j.mpath).convert('RGBA'))
a = im[..., 3].copy(); a[a < 8] = 0
ys, xs = np.nonzero(a > 32); pad = 8
bb = [max(xs.min() - pad, 0), max(ys.min() - pad, 0), min(xs.max() + pad + 1, im.shape[1]), min(ys.max() + pad + 1, im.shape[0])]
face = im[bb[1]:bb[3], bb[0]:bb[2]].copy(); face[..., 3] = a[bb[1]:bb[3], bb[0]:bb[2]]
Image.fromarray(face, 'RGBA').save(f'{j.out}/face.png', optimize=True)
j.prov('face.png', "Die-cut logo face: the master is already a true RGBA die-cut (clean alpha, checked on black and magenta). Alpha < 8 zeroed, trimmed to alpha > 32 bbox + 8 px. No warp (front-facing).", {'bbox_src': [int(v) for v in bb]})
poly = np.int32([[933,130],[945,123],[965,120],[985,124],[1000,128],[1020,135],[1032,145],[1041,158],[1035,166],[1018,175],[1006,190],[999,204],[1006,210],[1013,218],[1009,228],[996,232],[975,235],[950,232],[937,226],[935,216],[945,208],[959,205],[964,195],[955,181],[945,170],[938,158],[932,145]])
m = np.zeros(a.shape, np.uint8); cv2.fillPoly(m, [poly], 255)
m = cv2.GaussianBlur(m, (0, 0), 0.8)
x0, y0, x1, y1 = poly[:, 0].min() - 4, poly[:, 1].min() - 4, poly[:, 0].max() + 5, poly[:, 1].max() + 5
mk = im[y0:y1, x0:x1].copy(); mk[..., 3] = np.minimum(a[y0:y1, x0:x1], m[y0:y1, x0:x1])
Image.fromarray(mk, 'RGBA').save(f'{j.out}/mark.png', optimize=True)
j.prov('mark.png', 'Hero inhabitant: the pleated green mist-catcher cup with three lens eyes on its orange suction rim (top of the P), cut with a hand-placed polygon (0.8 px feather) intersected with the master alpha. Native size, small: suited to shelf-edge headers and seals at <=128 px.', {'polygon_src': poly.tolist(), 'bbox_src': [int(x0), int(y0), int(x1), int(y1)]})
