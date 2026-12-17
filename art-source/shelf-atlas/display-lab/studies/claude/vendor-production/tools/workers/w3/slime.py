from common import *
j = Job('toys/slime-division-tubs')
params = {
  'face.png':   dict(cx=334.5, R=215, top=397, bot=610, b_top=45, b_bot=55, tmax_deg=70),
  'face-2.png': dict(cx=818, R=216, top=397, bot=610, b_top=45, b_bot=55, tmax_deg=70),
}
for name, p in params.items():
    f, W, H = cyl_unwrap(j.rgb, **p)
    save_rgba(f, f'{j.out}/{name}')
    Image.fromarray(f).save('slime_' + name.replace('.png', '_rgb.png'))
    who = 'JELLYKEEP (lime tub, left)' if name == 'face.png' else 'QUIVER GLOP (violet tub, right)'
    j.prov(name, 'Orthographic cylinder unwrap of the curved front wrap (cv2.remap). Column u maps to x = cx + R sin(theta); label edges are ellipses y = edge + b cos(theta), fitted by eye and saturation profiles. Covers theta +/-70 deg of the visible front; the seam side is out of view.',
           {'tub': who, 'cylinder': p, 'unwrap_width_px': W, 'unwrap_height_px': H})
print(W, H)
