// Pop Ops Rock Drop (product 307) near Radbug in Crawler Canyon, level 0: the ball drops down the track and bursts into crystals.
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {roundedRectPath} from '../../core/canvas.mjs'
import {F0, BLACK, star} from '../../props/wall-display-kit.mjs'

const PI = Math.PI

// ---- Pop Ops (#306/#307: cracked cream POP, red or lime OPS with a star in the O, steel sub-plate) ---------------------
function poLogo(a, W, H, sub, ops, oplate = '#16224a') {
  a.clearRect(0, 0, W, H)
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.lineJoin = 'round'
  a.font = `900 ${H * 0.52}px ${BLACK}`
  a.strokeStyle = '#14101e'
  a.lineWidth = H * 0.12
  a.strokeText('POP', W * 0.27, H * 0.34, W * 0.46)
  a.fillStyle = '#efe4cc'
  a.fillText('POP', W * 0.27, H * 0.34, W * 0.46)
  a.strokeStyle = oplate
  a.lineWidth = H * 0.12
  a.strokeText('OPS', W * 0.73, H * 0.34, W * 0.46)
  a.strokeStyle = '#14101e'
  a.lineWidth = H * 0.12
  a.strokeText('OPS', W * 0.73, H * 0.34, W * 0.46)
  a.fillStyle = ops
  a.fillText('OPS', W * 0.73, H * 0.34, W * 0.46)
  // crack lines and the star in the first O of OPS
  a.strokeStyle = 'rgba(60,40,20,.55)'
  a.lineWidth = 2.5
  a.beginPath()
  a.moveTo(W * 0.1, H * 0.2)
  a.lineTo(W * 0.16, H * 0.34)
  a.lineTo(W * 0.13, H * 0.46)
  a.moveTo(W * 0.3, H * 0.15)
  a.lineTo(W * 0.33, H * 0.3)
  a.stroke()
  a.fillStyle = '#14101e'
  star(a, W * 0.545, H * 0.34, H * 0.09, H * 0.035, 5)
  a.fill()
  a.fillStyle = '#16224a'
  roundedRectPath(a, W * 0.2, H * 0.66, W * 0.6, H * 0.24, H * 0.05)
  a.fill()
  a.strokeStyle = '#8f98ab'
  a.lineWidth = H * 0.025
  a.stroke()
  a.fillStyle = '#efe4cc'
  a.font = `900 ${H * 0.15}px ${BLACK}`
  a.fillText(sub, W * 0.5, H * 0.78, W * 0.54)
}

function poStarBall(a, W, H) {
  a.clearRect(0, 0, W, H)
  a.fillStyle = '#9be02a'
  star(a, W / 2, H / 2, W * 0.48, W * 0.2, 5)
  a.fill()
  a.strokeStyle = '#4a7a10'
  a.lineWidth = W * 0.04
  a.lineJoin = 'round'
  a.stroke()
}

function poSmileStar(a, W, H) {
  a.clearRect(0, 0, W, H)
  a.fillStyle = '#a8dd2a'
  star(a, W / 2, H * 0.56, W * 0.5, W * 0.23, 5)
  a.fill()
  a.strokeStyle = '#6a9a14'
  a.lineWidth = W * 0.03
  a.lineJoin = 'round'
  a.stroke()
  a.strokeStyle = '#1c2a0c'
  a.lineWidth = W * 0.028
  a.lineCap = 'round'
  for (const x of [0.4, 0.6]) {
    a.beginPath()
    a.arc(W * x, H * 0.5, W * 0.035, PI * 1.1, PI * 1.9)
    a.stroke()
  }
  a.beginPath()
  a.arc(W * 0.5, H * 0.58, W * 0.1, 0.1, PI - 0.1)
  a.closePath()
  a.fillStyle = '#1c2a0c'
  a.fill()
}

export function buildRockDrop(kit) {
  const {box} = ctx
  const {disp, lvl} = kit
  const ROCK = {x: 32.95, z: 79.1, face: 'S'}
  lvl('toys30')
  {
    const d0 = disp(ROCK.x, ROCK.z, ROCK.face, F0),
      K = 0.88 // squeezed across the width: the R2/I island is 0.02 m west of the full-width box
    const d = {
      ang: d0.ang,
      b: (a, dd, y, wa, wd, h, c, l) => d0.b(a * K, dd, y, wa * K, wd, h, c, l),
      p: (a, dd, y, r, h, c, l) => d0.p(a * K, dd, y, r, h, c, l),
      s: (kind, a, dd, y, rx, ry, rz, c, l, rot) => d0.s(kind, a * K, dd, y, rx * K, ry, rz, c, l, rot),
      bm: (a0, d_0, y0, a1, d1, y1, r, c, l) => d0.bm(a0 * K, d_0, y0, a1 * K, d1, y1, r, c, l),
      pl: (key, cw, ch, draw, a, dd, y, w, h) => d0.pl(key, cw, ch, draw, a * K, dd, y, w * K, h),
      fl: (key, cw, ch, draw, a, dd, y, w, h, sp) => d0.fl(key, cw, ch, draw, a * K, dd, y, w * K, h, sp),
      tb: (pts, r, c, l, sm) =>
        d0.tb(
          pts.map(([a, dd, y]) => [a * K, dd, y]),
          r,
          c,
          l,
          sm,
        ),
    }
    const NAVY = '#16224a',
      ORANGE = '#ff7a1a'
    d.b(0, 0.5, 0, 1.9, 0.9, 0.5, '#5b4a40')
    d.b(0, 0.5, 0.5, 1.96, 0.96, 0.05, '#3a2e28') // canyon-rock plinth
    d.b(0, 0.5, 0.55, 1.8, 0.8, 0.02, '#7a6a5e')
    d.b(0, 0.08, 0.55, 1.9, 0.04, 1.85, NAVY)
    d.b(0, 0.07, 0.55, 1.96, 0.02, 0.04, '#8f98ab') // navy backboard (the box lid)
    d.pl('porock', 1024, 400, (a, w, h) => poLogo(a, w, h, 'ROCK DROP', '#9be02a'), -0.4, 0.1, 2.2, 1.1, 0.43)
    // clear window ring (lime hoop from the box art)
    d.tb(
      Array.from({length: 21}, (_, i) => {
        const t = PI * 0.15 + (i * PI * 1.1) / 20
        return [-0.1 + 0.56 * cos(t), 0.13, 1.5 + 0.52 * sin(t)]
      }),
      0.016,
      '#a8dd2a',
      false,
      true,
    )
    // F5 remodel (Cloud Astra's study; one display, same footprint): one downhill translucent-orange chute on an X-braced trestle, one grey boulder with an
    // inset lime star riding between the rails, a lime scoop cup RAISED off the base on a grey lever that seesaws about a lime fulcrum and lifts a smiling lime
    // star on a red accordion mast. The lime base carries chevron stripes. The old crystal spray and star port are gone.
    // STAR_UP: false = star down (default, cup up); true = star raised (cup tipped by the ball, lever seesawed, accordion extended).
    const STAR_UP = false
    const LIMEB = '#a8dd2a',
      LIMED = '#7fb31c',
      OR2 = '#ffa43a',
      GREY = '#b9c0c9'
    const T0 = [-0.78, 1.95],
      T1 = [0.1, 1.0],
      dy = T1[1] - T0[1],
      da = T1[0] - T0[0],
      ln = Math.hypot(da, dy),
      ta = da / ln,
      ty = dy / ln,
      na = -ty,
      ny = ta // tangent (down-right) and upward normal
    const at = (t, o = 0) => [T0[0] + da * t + na * o, T0[1] + dy * t + ny * o]
    for (const dd of [0.105, 0.17, 0.235]) {
      d.bm(T0[0], dd, T0[1], T1[0], dd, T1[1], 0.034, OR2, true)
    } // translucent floor, three flat beams
    for (const dd of [0.072, 0.268]) {
      const p = at(0, 0.04),
        q = at(1, 0.04)
      d.bm(p[0], dd, p[1], q[0], dd, q[1], 0.02, ORANGE, true)
    } // side rails, inner gap .196-.04 = .156 m
    d.p(T0[0] - 0.02, 0.17, T0[1] - 0.06, 0.17, 0.04, OR2, true) // launch pad under the top of the chute
    for (const [t] of [[0.0], [0.33], [0.66]]) {
      const p = at(t, 0.0)
      for (const dd of [0.09, 0.25]) {
        d.bm(p[0] + 0.0, dd, 0.57, p[0] + 0.0, dd, p[1] - 0.03, 0.026, OR2, true)
      }
    } // trestle legs
    for (const [t0, t1] of [[0, 0.33], [0.33, 0.66]])
      for (const dd of [0.09, 0.25]) {
        const p = at(t0),
          q = at(t1)
        d.bm(p[0], dd, 0.62, q[0], dd, q[1] - 0.05, 0.016, OR2, true)
        d.bm(p[0], dd, p[1] - 0.08, q[0], dd, 0.62 + 0.02, 0.016, OR2, true)
      } // X braces
    d.b(-0.5, 0.17, 0.57, 1.0, 0.4, 0.03, '#8f98ab') // steel foot plate under the trestle
    // the boulder, resting on the floor between the rails (radius .095, well inside the .156 gap)
    const [ba, by] = at(0.52, 0.034 + 0.095)
    d.s('stone', ba, 0.17, by, 0.1, 0.1, 0.1, '#4a4a52', false, [0.3, 0.5, 0.2])
    d.s('round', ba, 0.17, by, 0.095, 0.095, 0.095, '#6a6a74')
    d.pl('postarball', 128, 128, poStarBall, ba, 0.17 + 0.1, by, 0.11, 0.11)
    // lime base with chevron stripes
    d.b(0.52, 0.2, 0.57, 0.9, 0.42, 0.1, LIMEB)
    d.b(0.52, 0.2, 0.67, 0.8, 0.34, 0.025, LIMED)
    for (const [w, y] of [[0.78, 0.575], [0.64, 0.607], [0.5, 0.639]])
      d.b(0.52 + ((0.78 - w) / 2) * 0.9, 0.415, y, w, 0.012, 0.022, LIMED) // chevron stripes on the front face
    // seesaw lever: pivots on a lime fulcrum at a=.5; cup end goes down as the star end rises
    const PV = [0.5, 0.9],
      half = 0.23,
      phi = STAR_UP ? 0.5 : 0.15
    const LE = [PV[0] - half * cos(phi), PV[1] - half * sin(phi)],
      RE = [PV[0] + half * cos(phi), PV[1] + half * sin(phi)]
    d.b(PV[0], 0.26, 0.67, 0.1, 0.06, 0.23, LIMEB) // fulcrum wedge (stem)
    d.bm(LE[0], 0.29, LE[1], RE[0], 0.29, RE[1], 0.017, GREY)
    d.s('seed', PV[0], 0.31, PV[1], 0.032, 0.032, 0.02, '#8f98ab')
    d.s('seed', LE[0], 0.31, LE[1], 0.022, 0.022, 0.015, '#8f98ab')
    d.s('seed', RE[0], 0.31, RE[1], 0.022, 0.022, 0.015, '#8f98ab')
    // lime scoop cup, raised well off the base (underside .16+ above it), linked to the lever's left end; it tips with the lever
    const CC = [LE[0] - 0.05, LE[1] + 0.1]
    d.bm(LE[0], 0.29, LE[1], CC[0] + 0.02, 0.2, CC[1] - 0.05, 0.014, GREY)
    d.s('dome', CC[0], 0.17, CC[1], 0.17, 0.13, 0.15, LIMEB, false, [PI, 0, -(phi - 0.15) * 0.6])
    d.s('seed', CC[0], 0.17, CC[1] - 0.003, 0.15, 0.014, 0.13, LIMED, false, [0, 0, -(phi - 0.15) * 0.6])
    // red accordion mast and the smiling star
    const MA = RE[0] + 0.0,
      MY = RE[1] + 0.0
    d.p(MA, 0.2, 0.67, 0.085, 0.2, LIMEB)
    d.p(MA, 0.2, 0.67, 0.11, 0.03, LIMED)
    d.bm(RE[0], 0.29, RE[1], MA, 0.2, MY, 0.012, GREY) // lever-to-mast clevis pin
    const nd = 6,
      sp = STAR_UP ? 0.036 : 0.021
    for (let i = 0; i < nd; i++) d.p(MA, 0.2, MY + 0.02 + i * sp, 0.075 - 0.006 * (i % 2), 0.016, '#d82a2a')
    const SY = MY + 0.02 + nd * sp + 0.12
    d.p(MA, 0.2, 0.85, 0.032, SY - 0.88, '#a31717') // inner accordion mast core from base to star stem
    d.p(MA, 0.2, SY - 0.1, 0.03, 0.07, '#d82a2a')
    d.pl('posmile', 256, 256, poSmileStar, MA, 0.215, SY, 0.25, 0.25)
    d.pl('posmile', 256, 256, poSmileStar, MA, 0.19, SY, 0.25, 0.25)
  }
}
