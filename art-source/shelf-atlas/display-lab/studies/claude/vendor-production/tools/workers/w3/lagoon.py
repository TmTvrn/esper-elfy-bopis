from common import *
j = Job('toys/black-lagoon-ooze-tin')
cx, cy, a, b, rot = 574.7, 308.8, 263.7, 255.5, -2.0   # cv2.fitEllipse on 397 outer-rim points (upper half and sides)
D = 512
f, al = ellipse_to_disc(j.rgb, cx, cy, a, b, D, rot)
# visibility in source: the ooze fold and the tin interior hide the lower-right of the lid
vis = np.full(j.rgb.shape[:2], 255, np.uint8)
ooze = np.int32([[600,620],[603,548],[612,516],[630,500],[655,489],[686,489],[706,497],[726,509],[760,519],[805,560],[805,620]])
cv2.fillPoly(vis, [ooze], 0); vis[549:] = 0
v, _ = ellipse_to_disc(np.dstack([vis] * 3), cx, cy, a, b, D, rot); v = v[..., 0] > 128
fill = f.copy()
mir = f[:, ::-1]; mv = v[:, ::-1]
use = ~v & mv; fill[use] = mir[use]; v2 = v | use            # left-right mirror (plain lid, rim)
up = fill[::-1]; uv = v2[::-1]
use2 = ~v2 & uv; fill[use2] = up[use2]; v3 = v2 | use2         # bottom cap from the top band (rim and black only)
rest = (~v3).astype(np.uint8)
if rest.any(): fill = cv2.inpaint(fill, rest * 255, 5, cv2.INPAINT_TELEA)
seam = cv2.dilate((use | use2).astype(np.uint8), np.ones((3, 3))) - (use | use2).astype(np.uint8)
al = cv2.erode(al, np.ones((5, 5), np.uint8))  # trim 2 px so no slate backdrop shows at the rim
save_rgba(fill, f'{j.out}/face.png', al)
Image.fromarray(fill).save('lagoon_face_rgb.png')
j.prov('face.png', 'Lid print: affine ellipse-to-disc warp (ellipse from cv2.fitEllipse on the brushed rim) with circular alpha. The ooze fold and tin hide ~12% of the lower lid (plain black enamel and rim only); that area is filled by left-right mirroring, then by the top rim band, then Telea inpaint for the remainder.',
       {'ellipse': {'cx': cx, 'cy': cy, 'a': a, 'b': b, 'rot_deg': rot}, 'disc_px': D, 'occluder_polygon_src': ooze.tolist(), 'occluded_cut_y': 549,
        'filled_fraction': round(float((~v & (al > 128)).sum() / (al > 128).sum()), 3)})
print(round(float((~v & (al > 128)).sum() / (al > 128).sum()), 3))
