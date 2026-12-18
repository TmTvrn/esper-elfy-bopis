from build import *
F = Flat('toys/gunkworks-mixing-kit', 'carton', ['--w', 420, '--h', 320, '--d', 200, '--window', '32.2,175.7,357.4,122.5', '--window-r', 27])
F.flood_all()
F.front('face.png')                    # fill+trim; window measured on face.png px 60..652 x 296..495
F.panel_image('right', ['face-2.png'], frac=(0.0, 1.0), flood=F.dom)
F.panel_type('left'); F.panel_type('top', (0.15, 0.85))
F.back()
p = F.write({'window_note': 'Window measured on face.png (px x 60-652, y 296-499 incl. its printed rim, corner r ~45 px) and mapped through the FRONT fill fit (0.6037 mm/px, origin -4.0, -3.0 mm), so the die-cut matches the printed window in the master.'})
print(p['flags'], p['atlas_size'], p['front_fit'])
