from common import *
j = Job('toys/slime-division-tubs')
D = 256
for name, (cx, cy, a, b), sym in [('face-3.png', (334, 256, 215, 47), 'golden key'), ('face-4.png', (818, 256, 215, 47), 'pink curl')]:
    f, al = ellipse_to_disc(j.rgb, cx, cy, a, b, D)
    save_rgba(f, f'{j.out}/{name}', al)
    j.prov(name, f'Cap top ({sym} + GOO CREW), affine ellipse-to-disc warp with circular alpha. Very oblique in the master (b/a = 0.22): only ~94 source rows, so vertical detail is soft; kept at 256 px rather than the 430 px width.', {'ellipse': {'cx': cx, 'cy': cy, 'a': a, 'b': b}, 'disc_px': D})
