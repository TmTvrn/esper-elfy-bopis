from common import *
j = Job('toys/mondomold-spiral-mold')
f = np.array(Image.open('mondo_face_rgb.png'))
crop = (88, 76, 552, 170)
sub = f[crop[1]:crop[3], crop[0]:crop[2]]
lab = cv2.cvtColor(sub, cv2.COLOR_RGB2LAB).astype(np.float32)
L = lab[..., 0] * 100 / 255; C = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
h, w = L.shape; yy, xx = np.mgrid[0:h, 0:w]; xx = xx / w - .5; yy = yy / h - .5
A = np.stack([np.ones_like(xx), xx, yy, xx * xx, yy * yy, xx * yy], -1).reshape(-1, 6)
sel = ((C < 26) & (L > 58)).reshape(-1)
for it in range(2):
    cL, *_ = np.linalg.lstsq(A[sel], L.reshape(-1)[sel], rcond=None); cC, *_ = np.linalg.lstsq(A[sel], C.reshape(-1)[sel], rcond=None)
    Lb = (A @ cL).reshape(h, w); Cb = (A @ cC).reshape(h, w)
    sel = (((C - Cb) < 8) & ((Lb - L) < 10)).reshape(-1)
fg = (((C - Cb) > 14) | ((Lb - L) > 22)).astype(np.uint8)
fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
n, lbl, st, _ = cv2.connectedComponentsWithStats(fg, 8)
m = np.isin(lbl, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= 25]).astype(np.uint8)
inv = 1 - m; n2, l2, s2, _ = cv2.connectedComponentsWithStats(inv, 4)
m = (m | np.isin(l2, [i for i in range(1, n2) if s2[i, cv2.CC_STAT_AREA] < 60])).astype(np.float32)
al = (np.clip(cv2.GaussianBlur(m, (0, 0), 0.8), 0, 1) * 255).astype(np.uint8)
ys, xs = np.nonzero(al > 8); bb = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
rgba = np.dstack([sub, al])[bb[1]:bb[3], bb[0]:bb[2]]; board = None
Image.fromarray(rgba, 'RGBA').save(f'{j.out}/mark.png', optimize=True)
j.prov('mark.png', 'Dough-rope wordmark cut from the ivory label of face.png by colour against a quadratic label surface (chroma +14 or L -22 vs the fitted ivory, opened 3 px, closed 5 px, specks < 25 px dropped, holes < 60 px filled, 0.8 px feather). NOTE: the master wordmark reads "Moindomold" (inherited from the reference); this raster mark keeps that spelling, so use type.svg ("Mondomold") wherever the name must read correctly.', {'from': 'face.png', 'face_crop': crop, 'bbox_in_crop': bb, 'board_lab': board})
