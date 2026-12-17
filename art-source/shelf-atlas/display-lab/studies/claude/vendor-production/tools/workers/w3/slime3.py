from common import *
j = Job('toys/slime-division-tubs')
f = np.array(Image.open('slime_face_rgb.png'))
crop = (20, 15, 338, 205)
sub = f[crop[1]:crop[3], crop[0]:crop[2]].copy()
g = (sub[..., 1].astype(int) - np.maximum(sub[..., 0], sub[..., 2]).astype(int)) > 25
yy, xx = np.mgrid[0:sub.shape[0], 0:sub.shape[1]]
creature = g & (((yy >= 135) & (xx >= 280)) | ((yy >= 40) & (xx >= 310)))
creature = cv2.dilate(creature.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
sub[creature] = (30, 30, 32)  # Jellykeep's gel body overlaps the lockup's right edge
rgba, bb = silhouette_mask(sub, Lmin=42, Cmin=30, close=13, dilate=3)
Image.fromarray(rgba, 'RGBA').save(f'{j.out}/mark.png', optimize=True)
j.prov('mark.png', 'SLIME DIVISION lockup with the JELLYKEEP tab, from face.png: silhouette mask (L>42 or chroma>30, opened, closed 13 px, holes filled, largest component, dilated 3 px to keep the dark keyline, 1 px feather); Jellykeep gel pixels at the right edge painted out first', {'from': 'face.png', 'face_crop': crop, 'bbox_in_crop': bb})
