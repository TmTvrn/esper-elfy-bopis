// The Archways roller robot on a plinth (products 294-295) in the Paper Lane houses, level 2.
// Canvas plates are drawn in code; no source image is copied.
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {roundedRectPath} from '../../core/canvas.mjs'
import {F2, FONT, BLACK} from '../../props/wall-display-kit.mjs'

// ---- Archways (#294): chunky lime lettering, stone outline ----------------------------------------------------------
function awWord(a, W, H) {
  a.fillStyle = '#2b2f38'
  roundedRectPath(a, 0, 0, W, H, H * 0.2)
  a.fill()
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.lineJoin = 'round'
  a.font = `900 ${H * 0.66}px ${BLACK}`
  a.strokeStyle = '#14161c'
  a.lineWidth = H * 0.16
  a.strokeText('ARCHWAYS', W / 2, H * 0.52, W * 0.92)
  a.fillStyle = '#a8dd2a'
  a.fillText('ARCHWAYS', W / 2, H * 0.52, W * 0.92)
  a.fillStyle = 'rgba(255,255,255,.28)'
  a.fillRect(W * 0.06, H * 0.26, W * 0.88, H * 0.04)
}

function awTag(a, W, H) {
  a.fillStyle = '#e8e4d8'
  roundedRectPath(a, 0, 0, W, H, H * 0.2)
  a.fill()
  a.fillStyle = '#2b2f38'
  a.font = `900 ${H * 0.3}px ${FONT}`
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.fillText('ROLLER BOT', W / 2, H * 0.35, W * 0.9)
  a.font = `700 ${H * 0.2}px ${FONT}`
  a.fillStyle = '#e8751a'
  a.fillText('follows the path', W / 2, H * 0.7, W * 0.9)
}

export function buildArchwaysRoller(kit) {
  const {tube} = ctx
  const {disp} = kit
  const ARCH = {x: 17.4, z: 3.1, face: 'N'}
  {
    const d = disp(ARCH.x, ARCH.z, ARCH.face, F2)
    d.b(0, 0.3, 0, 0.9, 0.6, 0.56, '#6e707a')
    d.b(0, 0.3, 0.56, 0.96, 0.66, 0.05, '#4a4c56') // stone plinth (body 0..0.56, front d=0.60; cap 0.56..0.61, front d=0.63)
    d.b(0, 0.3, 0.61, 0.9, 0.58, 0.02, '#7ab648') // moss top (0.61..0.63; top surface = 0.63 m)
    d.b(0, 0.604, 0.205, 0.75, 0.008, 0.15, '#2b2f38')
    d.pl('awword', 768, 160, awWord, 0, 0.612, 0.28, 0.8, 0.17)
    d.b(0.22, 0.604, 0.058, 0.27, 0.008, 0.084, '#c8c2b4')
    d.pl('awtag', 384, 128, awTag, 0.22, 0.612, 0.1, 0.3, 0.1)
    // winding stone path across the top (0.63..0.642), staying inside the moss and clear of the grounded wheels
    for (let i = 0; i < 5; i++) {
      const a = -0.32 + i * 0.14,
        dd = 0.12 + i * 0.1 + sin(i * 1.3) * 0.05
      d.b(a, dd + 0.05, 0.63, 0.15, 0.12, 0.012, '#d8d2c0')
    }
    // N50 remodel (geometry, Neon study as the modelling reference; #294 proportions kept): a tall egg-like orange shell on a low belly with a delicate lit
    // amber seam, a small brass monocular lens, a short bulb antenna, and THREE ribbed plum wheels: 1 front, 2 rear (as #294; Neon reversed this).
    // The pod is turned a quarter toward the viewer. Local axes: l across, f forward, y up from the moss (0.63 m top; G=0.628 gives 2 mm tread bite). k scales the whole pod.
    const k = 1.1,
      A = 0.04,
      D = 0.3,
      G = 0.628,
      T = 0.85,
      FA = -sin(T),
      FD = cos(T),
      RA = cos(T),
      RD = sin(T)
    const L = (l, f, y) => [A + k * (l * RA + f * FA), D + k * (l * RD + f * FD), G + k * y]
    const SH = '#e8751a',
      BELLY = '#c95f10',
      BRASS2 = '#c9a24a',
      PLUM = '#4a2a62',
      RIB = '#6b4688'
    d.s('seed', ...L(0, 0, 0.17), 0.2 * k, 0.075 * k, 0.2 * k, BELLY) // belly, clear of the moss
    d.s('dome', ...L(0, 0, 0.17), 0.195 * k, 0.27 * k, 0.195 * k, SH) // tall egg-like upper shell
    d.s('seed', ...L(-0.05, -0.03, 0.33), 0.09 * k, 0.08 * k, 0.09 * k, '#f58a2c') // soft shoulder highlight
    d.p(L(0, 0, 0)[0], L(0, 0, 0)[1], G + 0.163 * k, 0.205 * k, 0.014 * k, '#ffb830', true) // amber seam, lit
    // monocular: slim brass tube set into the front of the shell, dark amber glass at its end
    d.bm(...L(0, 0.13, 0.27), ...L(0, 0.25, 0.29), 0.04 * k, BRASS2)
    d.bm(...L(0, 0.225, 0.285), ...L(0, 0.255, 0.29), 0.052 * k, '#8a6a22')
    d.s('seed', ...L(0, 0.262, 0.292), 0.03 * k, 0.03 * k, 0.018 * k, '#3a2410')
    d.s('seed', ...L(0, 0.272, 0.294), 0.019 * k, 0.019 * k, 0.01 * k, '#e6a83a', true)
    // antenna: brass collar, springy black stalk, warm bulb
    d.s('seed', ...L(0.05, -0.06, 0.435), 0.03 * k, 0.012 * k, 0.03 * k, BRASS2)
    d.tb([L(0.05, -0.06, 0.44), L(0.05, -0.05, 0.5), L(0.065, -0.03, 0.545), L(0.09, -0.01, 0.57)], 0.007, '#1c1820', false, true)
    d.s('seed', ...L(0.09, -0.01, 0.585), 0.02 * k, 0.02 * k, 0.02 * k, '#ffd27a', true)
    // wheels: ribbed plum tyres (core + symmetric raised rings), brass hubs + axle pins, grounded contact shadow collars on the 0.63 m moss deck,
    // and brass struts/fork joining hubs cleanly to the belly. Rear pair at l = +-.21, front single wheel on a braced fork.
    const R = 0.075
    const wheel = (l, f, w) => {
      const hw = w / 2,
        [wa, wd] = L(l, f, 0),
        rPad = hw * k + 0.0055
      d.p(wa, wd, 0.63, rPad, 0.0035, '#3f6324') // outer compressed-moss shadow collar
      d.p(wa, wd, 0.6305, rPad - 0.01, 0.004, '#263c16') // inner tyre contact occlusion pad
      d.bm(...L(l - hw, f, R), ...L(l + hw, f, R), R * k * 0.93, PLUM)
      for (const o of [-0.68, -0.23, 0.23, 0.68]) d.bm(...L(l + o * hw - 0.006, f, R), ...L(l + o * hw + 0.006, f, R), R * k, RIB)
      d.bm(...L(l - hw - 0.016, f, R), ...L(l + hw + 0.016, f, R), 0.03 * k, BRASS2)
      d.bm(...L(l - hw - 0.02, f, R), ...L(l + hw + 0.02, f, R), 0.015 * k, '#8a6a22')
    }
    for (const sg of [-1, 1]) {
      wheel(sg * 0.21, -0.1, 0.07)
      d.bm(...L(sg * 0.11, -0.09, 0.145), ...L(sg * 0.162, -0.1, R), 0.013 * k, BRASS2)
      d.s('seed', ...L(sg * 0.135, -0.095, 0.122), 0.022 * k, 0.018 * k, 0.022 * k, '#8a6a22') // belly strut socket collar
      d.s('seed', ...L(sg * 0.162, -0.1, R), 0.022 * k, 0.022 * k, 0.022 * k, BRASS2) // inner hub axle knuckle
    }
    wheel(0, 0.27, 0.06)
    for (const sg of [-1, 1]) {
      d.bm(...L(sg * 0.042, 0.11, 0.14), ...L(sg * 0.046, 0.27, R), 0.011 * k, BRASS2)
      d.s('seed', ...L(sg * 0.046, 0.27, R), 0.018 * k, 0.018 * k, 0.018 * k, BRASS2) // front fork axle boss
    }
    d.bm(...L(-0.043, 0.155, 0.123), ...L(0.043, 0.155, 0.123), 0.01 * k, BRASS2) // front fork cross-brace
  }
}
