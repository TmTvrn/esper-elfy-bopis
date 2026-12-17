from n7lib import *
import math
j = Job('retail/flowstate-tideglass')
cx, R, yt, yb = 671.5, 119.0, 377.0, 613.0
phim = math.radians(66)
Wout = int(round(R * 2 * phim)); Hout = int(yb - yt)
mapx = np.zeros((Hout, Wout), np.float32); mapy = np.zeros((Hout, Wout), np.float32)
for xo in range(Wout):
    phi = -phim + (xo + 0.5) / Wout * 2 * phim
    mapx[:, xo] = cx + R * math.sin(phi)
    mapy[:, xo] = yt + np.arange(Hout) + 0.5
rgb = cv2.remap(j.img, mapx, mapy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
out = j.dir / 'face.png'
Image.fromarray(np.dstack([rgb, np.full((Hout, Wout), 255, np.uint8)]), 'RGBA').save(out, optimize=True)
j.rec(out, method=f'cylinder unwrap of the centre bottle label (x {cx} ± {R} px, ±66° = 132° of arc), label edges y {yt}-{yb} (straight-on view, edges level)',
      unwrap={'centre_x': cx, 'radius_px': R, 'arc_deg': 132, 'y': [yt, yb]}, face='bottle label, front 132°')
j.warp('face-2', [[298,377],[1047,377],[1047,613],[298,613]], method_note='the shelf row: three labels whose frosted bands meet at the same height to make one continuous wave across the three bottles (cooler wire and glass between them left in as photographed); use for a three-facing sign or shelf strip')
j.mark_ellipse(672, 458, 74, 74)
d=json.load(open(j.dir/'mark.json')); d['method']='circular crop (centre 672,458, r 74) of the centre label: the curling-wave roundel with its white negative space on the frosted band; the band arms beyond the circle are cut'
(j.dir/'mark.json').write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
C = 0.727
j.type({"canvas":[400,236],"font":"Inter","weight":500,"lines":[
 {"text":"TIDEGLASS","x":200,"y":190,"size":34/C,"fill":"#1b2a3c","tracking":0.12,"fit":300},
 {"text":"SPARKLING WATER","x":200,"y":222,"size":17/C,"fill":"#1b2a3c","tracking":0.14,"fit":260}]})
