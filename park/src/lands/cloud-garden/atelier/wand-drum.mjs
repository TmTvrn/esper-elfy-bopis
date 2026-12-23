// The jewelled pedestal drum of the Calyx Orbit demo with five royal wands, and the lilac counter mascot.
import * as T from 'three'
import {ctx, cos, sin} from '../../../core/scene-context.mjs'

const PI = Math.PI

export function buildWandDrum(kit) {
  const {
    tau,
    cream,
    shine,
    gold,
    bronze,
    plum,
    berry,
    deepPlum,
    rose,
    cyan,
    opal,
    paints,
    tri,
    quad,
    rod,
    base,
    drop,
    star,
    front,
    hoop,
    planet,
    L,
    floor,
  } = kit
  // Center Calyx Orbit pedestal carousel drum & 5 bespoke royal wands.
  // The existing Calyx dish, reversible stylus, six-petal demo & Calyx Orbit nameplate stay completely free.
  for (const y of [0.206, 0.856, 1.125])
    base(37, y, 31.7, y > 0.98 ? 0.482 : y > 0.7 ? 0.612 : 0.508, y > 0.98 ? 0.482 : y > 0.7 ? 0.612 : 0.508, 0.026, bronze, gold)
  // Royal jeweled carousel drum: 12 sculpted vertical gold ribs & inlaid gold diamond starbursts around the pedestal,
  // cleanly framing the front Calyx Orbit nameplate window (z ~ 31.39, y ~ 0.48..0.60, x ~ 36.75..37.25).
  for (let k = 0; k < 12; k++) {
    const a = (k * tau) / 12,
      am = ((k + 0.5) * tau) / 12,
      R = 0.312
    const rx = 37 + R * cos(a),
      rz = 31.7 + R * sin(a)
    const frontSign = rz < 31.48 && Math.abs(rx - 37) < 0.26
    if (!frontSign) rod([rx, 0.23, rz], [rx, 0.85, rz], 0.011, gold)
    else {
      rod([rx, 0.23, rz], [rx, 0.455, rz], 0.01, gold)
      rod([rx, 0.625, rz], [rx, 0.85, rz], 0.01, gold)
    }
    const mx = 37 + (R + 0.006) * cos(am),
      mz = 31.7 + (R + 0.006) * sin(am)
    const midSign = mz < 31.48 && Math.abs(mx - 37) < 0.25
    const dp = (u, v, w = 0) => [mx - u * sin(am) + w * cos(am), (midSign ? 0.735 : 0.54) + v, mz + u * cos(am) + w * sin(am)]
    star(dp, midSign ? 0.054 : 0.088, 4, gold)
    if (!midSign) star(dp, 0.038, 4, shine)
  }
  // Alternating faceted jewel studs around the dais step perimeter (R = 0.918, flush with marquee bulbs).
  for (let k = 0; k < 12; k++) {
    const a = (k * tau) / 12 + PI / 12
    drop(
      37 + 0.918 * cos(a),
      0.088,
      31.7 + 0.918 * sin(a),
      0.024,
      0.034,
      k % 2 ? [rose, shine, opal[3], cream, rose, gold] : [cyan, shine, opal[0], cream, cyan, gold],
    )
  }
  // Beveled gold-and-berry wand holder collar + 5 individually designed royal wands.
  base(37.07, 1.14, 32.075, 0.272, 0.082, 0.112, berry, gold)
  for (let k = -2; k <= 2; k++)
    drop(37.07 + k * 0.088, 1.195, 31.992, 0.022, 0.034, [gold, cream, opal[(k + 3) % 6], shine, gold, bronze], 0.012)
  for (let j = -2; j <= 2; j++) {
    const X = 37.07 + 0.252 * j,
      Y = 1.825 + 0.076 * (2 - Math.abs(j)) + 0.108 * (j % 2),
      Z = 32.073
    const stick = t => [37.07 + 0.099 * j + 0.153 * j * t, 1.23 + (Y - 1.23) * t, Z]
    rod(stick(0), stick(1), 0.025, gold)
    // candy-spiral ribbon wrap along each wand shaft
    for (let n = 0; n < 7; n++) {
      const a = stick(n / 7),
        b = stick((n + 0.52) / 7)
      quad(
        [a[0] - 0.031, a[1], Z - 0.025],
        [a[0] + 0.03, a[1] + 0.038, Z - 0.025],
        [b[0] + 0.027, b[1] + 0.032, Z - 0.026],
        [b[0] - 0.027, b[1], Z - 0.026],
        paints[4 + j],
        shine,
        paints[4 + j],
        cream,
      )
    }
    // sculpted gold calyx leaf hilt cup at the base of each wand finial
    const h0 = stick(0.88)
    for (const s of [-1, 1])
      tri(h0, [h0[0] + s * 0.065, h0[1] + 0.068, Z - 0.01], [h0[0] + s * 0.02, h0[1] + 0.092, Z + 0.01], bronze, gold, cream)
    if (j === -2) {
      // Aqua crystal spire wand with crescent guard
      drop(X, Y + 0.04, Z, 0.058, 0.145, [cyan, shine, opal[0], opal[1], cream, cyan])
      hoop(front(X, Y - 0.01, Z), 0.095, 0.055, 0.018, -0.3, 12)
    } else if (j === -1) {
      // Glowing ringed Saturn-planet wand
      planet(X, Y, Z, 0.112, '#e47bff')
    } else if (j === 0) {
      // Grand layered 5-point royal gold star wand with faceted opal core
      star(front(X, Y + 0.02, Z), 0.188, 5, gold)
      star(front(X, Y + 0.02, Z - 0.016), 0.092, 5, cream)
      drop(X, Y + 0.02, Z - 0.024, 0.044, 0.052)
    } else if (j === 1) {
      // Sculpted blooming pink-and-opal lotus crystal flower wand
      for (let n = -2; n <= 2; n++) {
        tri(
          [X, Y - 0.097, Z],
          [X + 0.084 * n - 0.048, Y + 0.135 - 0.044 * Math.abs(n), Z],
          [X + 0.084 * n + 0.048, Y + 0.136 - 0.044 * Math.abs(n), Z],
          cream,
          opal[n + 2],
          rose,
        )
      }
      drop(X, Y + 0.02, Z - 0.022, 0.042, 0.068, [rose, shine, opal[3], cream, opal[4], rose])
    } else {
      // Winged rose-quartz diamond prism wand
      for (const s of [-1, 1])
        tri([X, Y - 0.02, Z], [X + s * 0.135, Y + 0.075, Z - 0.01], [X + s * 0.095, Y - 0.055, Z + 0.01], gold, cream, opal[3])
      drop(X, Y + 0.02, Z, 0.062, 0.128, [rose, shine, opal[3], cream, opal[2], rose])
    }
  }

  // Cute lilac counter mascot perched on a stepped velvet stand.
  // Upgraded with multi-faceted crystal fan crest, sculpted pointed ears, gold tunic trim & cupped hands.
  {
    const x = 33.98,
      z = 28.92
    const local = (a, y, d = 0) => [x + 0.59 * a + 0.807 * d, y, z + 0.807 * a - 0.59 * d]
    base(x, 1.611, z, 0.295, 0.23, 0.026, deepPlum, bronze)
    base(x, 1.637, z, 0.268, 0.208, 0.024, plum, gold)
    const blob = (a, y, d, w, h, r, col, roll = 0) => {
      const [X, Y, Z] = local(a, y, d)
      const q = new T.Quaternion().setFromEuler(new T.Euler(0, 0.939, roll, 'YXZ'))
      ctx.put('round', X, floor + Y, Z, w, h, r, col, q, 0, 0, true)
    }
    blob(0, 1.842, 0, 0.224, 0.29, 0.162, '#713068')
    // Gold V-collar tunic trim
    for (const s of [-1, 1]) rod(local(s * 0.15, 1.98, 0.115), local(0, 1.88, 0.168), 0.015, gold)
    // 11-vane multi-faceted iridescent crystal crest flaring behind her head
    for (let k = -5; k <= 5; k++) {
      const a = k * 0.363,
        r = 0.568 + 0.054 * cos(k * 2.24)
      const vane = (b, l, d) => local(sin(b) * l, 2.219 + cos(b) * l, d)
      const root = vane(a, 0.155, -0.121),
        mid = vane(a, r * 0.56, -0.092),
        tip = vane(a, r, -0.098)
      const R = vane(a + 0.206, r * 0.78, -0.144),
        L = vane(a - 0.206, r * 0.78, -0.144)
      tri(root, L, mid, '#7866c9', opal[(k + 6) % 6], shine)
      tri(mid, L, tip, opal[(k + 7) % 6], opal[(k + 6) % 6], shine)
      tri(root, mid, R, '#584992', opal[(k + 8) % 6], '#c2b9ff')
      tri(mid, tip, R, shine, '#d6f8ff', opal[(k + 7) % 6])
    }
    // Sculpted pointed fairy/alien ears framing her cheeks
    for (const s of [-1, 1]) {
      tri(local(s * 0.26, 2.2, 0.02), local(s * 0.49, 2.27, -0.04), local(s * 0.27, 2.1, 0.02), '#b7b0f8', '#d8d2ff', '#9b90e8')
      tri(local(s * 0.28, 2.19, 0.035), local(s * 0.43, 2.245, -0.01), local(s * 0.28, 2.13, 0.035), '#e8a8d8', '#ffc8e8', '#b98be0')
    }
    blob(0, 2.209, 0, 0.34, 0.263, 0.233, '#c1bcff')
    blob(0, 2.123, 0.047, 0.265, 0.187, 0.197, '#dddcff')
    for (const s of [-1, 1]) {
      blob(s * 0.152, 2.207, 0.193, 0.104, 0.072, 0.038, '#51204d', s * 0.23)
      blob(s * 0.141, 2.205, 0.226, 0.044, 0.055, 0.018, '#e68550', s * 0.23)
      blob(s * 0.135, 2.214, 0.244, 0.024, 0.039, 0.011, plum, s * 0.23)
      blob(s * 0.147, 2.242, 0.254, 0.013, 0.019, 0.008, shine)
      blob(s * 0.124, 2.192, 0.252, 0.007, 0.009, 0.006, cream)
      blob(s * 0.158, 1.799, 0.075, 0.075, 0.163, 0.081, gold, -s * 0.28)
      blob(s * 0.213, 1.916, 0.111, 0.053, 0.153, 0.064, '#adaefa', s * 0.333)
      blob(s * 0.216, 1.98, 0.116, 0.062, 0.024, 0.068, gold, s * 0.333)
      blob(s * 0.207, 2.025, 0.118, 0.108, 0.058, 0.085, '#c3caff', s * 0.46)
      blob(s * 0.201, 2.099, 0.181, 0.044, 0.02, 0.02, '#ffa3cb')
    }
    drop(...local(0, 2.382, 0.202), 0.046, 0.078)
    tri(local(-0.056, 2.109, 0.249), local(0.056, 2.107, 0.249), local(0.006, 2.072, 0.248), plum, plum, berry)
    star((a, b, d) => local(a, 1.886 + b, 0.164 + d), 0.086, 4, gold)
  }
}
