from n7lib import *
import math
j = Job('retail/forest-curlcrop')
cx, R = 437.5, 318.5
yt0, st, yb0, sb = 527.0, 74.0, 846.0, 68.0
phim = math.radians(72)
Wout = int(round(R * 2 * phim)); Hout = 340
src = j.img.astype(np.float32)
mapx = np.zeros((Hout, Wout), np.float32); mapy = np.zeros((Hout, Wout), np.float32)
for xo in range(Wout):
    phi = -phim + (xo + 0.5) / Wout * 2 * phim
    x = cx + R * math.sin(phi); c = math.cos(phi)
    yt, yb = yt0 + st * c, yb0 + sb * c
    mapx[:, xo] = x
    mapy[:, xo] = yt + (np.arange(Hout) + 0.5) / Hout * (yb - yt)
rgb = cv2.remap(j.img, mapx, mapy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
a = np.full((Hout, Wout), 255, np.uint8)
# die-cut window: source x 322..545, from the band top to y 797 at the centre
def u(x): return (math.asin((x - cx) / R) + phim) / (2 * phim) * Wout
wx0, wx1 = int(u(322)), int(u(545))
wy1 = int((797 - (yt0 + st)) / ((yb0 + sb) - (yt0 + st)) * Hout)
r = 10
win = np.zeros_like(a); cv2.rectangle(win, (wx0, 0), (wx1, wy1 - r), 255, -1); cv2.rectangle(win, (wx0 + r, 0), (wx1 - r, wy1), 255, -1)
cv2.circle(win, (wx0 + r, wy1 - r), r, 255, -1); cv2.circle(win, (wx1 - r, wy1 - r), r, 255, -1)
a = np.minimum(a, 255 - win)
out = j.dir / 'face.png'
Image.fromarray(np.dstack([rgb, a])[:Hout - 8], 'RGBA').save(out, optimize=True)
j.rec(out, method=f'cylinder unwrap of the moss-green jar band: centre x {cx}, radius {R} px, ±72° of arc (144° of the 360° band), top edge y = {yt0} + {st}·cos φ, bottom edge y = {yb0} + {sb}·cos φ (the view is slightly from above); the die-cut window (source x 322-545, open at the band top, foot at y 797) is alpha 0; the bottom 8 rows (glass below the band edge) are trimmed',
      unwrap={'centre_x': cx, 'radius_px': R, 'arc_deg': 144, 'top_edge': [yt0, st], 'bottom_edge': [yb0, sb]}, face='jar band, front 144°')
strip = [(380,150),(484,150),(484,212),(505,222),(512,262),(505,300),(484,312),(484,598),(380,598),(380,312),(359,300),(352,262),(359,222),(380,212)]
xs=[p[0] for p in strip]; ys=[p[1] for p in strip]
j.warp('face-2', [[min(xs),min(ys)],[max(xs),min(ys)],[max(xs),max(ys)],[min(xs),max(ys)]], poly=strip, method_note='the narrow seal strip that crosses the cap seam (round tab on the lid with a gold spiral, tail down the lid side to the band), as photographed; foreshortened on the lid top')
m = np.zeros((j.H, j.W), np.uint8)
reg = j.img[420:510, 385:480]; hsv = cv2.cvtColor(reg, cv2.COLOR_RGB2HSV)
g = ((hsv[:,:,0] > 12) & (hsv[:,:,0] < 35) & (hsv[:,:,1] > 70) & (hsv[:,:,2] > 110)).astype(np.uint8) * 255
g = cv2.morphologyEx(g, cv2.MORPH_CLOSE, np.ones((2,2), np.uint8))
m[420:510, 385:480] = g
j.mark_mask(m, feather=0.6, note='gold key (hue 12-35, S>70, V>110) on the strip below the lid: the gold spiral mark')
C = 0.66
j.type({"canvas":[680,340],"font":"Caladea","weight":400,"lines":[
 {"text":"CURLCROP","x":340,"y":262,"size":44/C,"fill":"#c9a24a","tracking":0.03,"fit":330},
 {"text":"Spiral crisps","x":340,"y":300,"size":24/C,"fill":"#c9a24a","fit":200}]}, proof_bg="#36452a")
