from common import *
j = Job('toys/sludge-bunny-local-creature')
im = np.array(Image.open(j.mpath).convert('RGBA'))
a = im[..., 3].copy(); a[a < 8] = 0
ys, xs = np.nonzero(a > 32); pad = 8
bb = [max(xs.min() - pad, 0), max(ys.min() - pad, 0), min(xs.max() + pad + 1, im.shape[1]), min(ys.max() + pad + 1, im.shape[0])]
face = im[bb[1]:bb[3], bb[0]:bb[2]].copy(); face[..., 3] = a[bb[1]:bb[3], bb[0]:bb[2]]
Image.fromarray(face, 'RGBA').save(f'{j.out}/face.png', optimize=True)
j.prov('face.png', "Raster die-cut of the full Sludge Wink logo, native 1:1 from the master (already a true RGBA die-cut; alpha < 8 zeroed, trimmed to alpha > 32 bbox + 8 px). Complements, does not replace, Astra's vector redraw (studies/astra/finishing/wink/: wink.svg, wink-card.svg, wink-seals.svg, wink-front.webp); use Astra's files for the card, seals and print.", {'bbox_src': [int(v) for v in bb]})
# hero: the folded-plush W creature (with its pink droplet), bounded by the midnight-plum keyline
x0, y0, x1, y1 = 135, 428, 560, 700
sub = im[y0:y1, x0:x1, :3]
lab = cv2.cvtColor(np.ascontiguousarray(sub), cv2.COLOR_RGB2LAB).astype(np.float32); L = lab[..., 0] * 100 / 255
C = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
light = ((L > 45) & ~((lab[..., 1] < 118) & (lab[..., 2] > 150))).astype(np.uint8)   # not lime
light = cv2.morphologyEx(light, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, lbl, st, _ = cv2.connectedComponentsWithStats(light, 4)
seeds = [(250 - x0, 520 - y0), (470 - x0, 600 - y0), (300 - x0, 650 - y0), (420 - x0, 470 - y0)]
ids = {lbl[y, x] for x, y in seeds} - {0}
m = np.isin(lbl, list(ids)).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
inv = 1 - m; n2, l2, s2, _ = cv2.connectedComponentsWithStats(inv, 4)
border = set(np.unique(np.concatenate([l2[0], l2[-1], l2[:, 0], l2[:, -1]])))
m = (m | np.isin(l2, [i for i in range(1, n2) if i not in border])).astype(np.uint8)
m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))   # keep ~3 px of plum keyline
al = (np.clip(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.8), 0, 1) * 255).astype(np.uint8)
al = np.minimum(al, a[y0:y1, x0:x1])
yy, xx = np.nonzero(al > 8); b2 = (xx.min(), yy.min(), xx.max() + 1, yy.max() + 1)
mk = np.dstack([sub, al])[b2[1]:b2[3], b2[0]:b2[2]]
Image.fromarray(mk, 'RGBA').save(f'{j.out}/mark.png', optimize=True)
j.prov('mark.png', 'Hero creature: the folded-plush W with its recessed violet wink and squeezed pink droplet, isolated by the light-region components inside the midnight-plum keyline (L > 45, lime excluded), closed 9 px, holes filled, dilated 3 px to keep the keyline, 0.8 px feather.', {'crop_src': [x0, y0, x1, y1], 'seeds_src': [[x + x0, y + y0] for x, y in seeds], 'bbox_in_crop': [int(v) for v in b2]})
