// Shared sculpted low-poly automotive helpers for parked pods and drive-up hover cars:
// outward-oriented lofted body panels, non-flat sculpted underbody keels, hover pads with skirts & arms,
// recessed set-in lamps, window pillars, and sculpted interior seats.
import {mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'

export function outTri(b, p, q, r, out, c, o = {}) {
  const ax = q[0] - p[0],
    ay = q[1] - p[1],
    az = -(q[2] - p[2]),
    bx = r[0] - p[0],
    by = r[1] - p[1],
    bz = -(r[2] - p[2])
  if ((ay * bz - az * by) * out[0] + (az * bx - ax * bz) * out[1] + (ax * by - ay * bx) * -out[2] >= 0) b.tri(p, q, r, {c, ...o})
  else b.tri(p, r, q, {c, ...o})
}

export function outQuad(b, p, q, r, s, out, c, o = {}) {
  outTri(b, p, q, r, out, c, o)
  outTri(b, p, r, s, out, c, o)
}

// Loft equal-length cross-section rings along Z (nose -z to tail +z).
// Each ring is symmetric or arbitrary [x, y, z] points ordered around the ring center.
export function loftZ(b, rings, colFn, {capFront, capRear} = {}) {
  const m = rings[0].length
  for (let i = 0; i < rings.length - 1; i++) {
    const A = rings[i],
      B = rings[i + 1]
    let cx = 0,
      cy = 0,
      cz = 0
    for (let j = 0; j < m; j++) {
      cx += A[j][0] + B[j][0]
      cy += A[j][1] + B[j][1]
      cz += A[j][2] + B[j][2]
    }
    cx /= 2 * m
    cy /= 2 * m
    cz /= 2 * m
    for (let j = 0; j < m; j++) {
      const k = (j + 1) % m
      const mx = (A[j][0] + A[k][0] + B[j][0] + B[k][0]) * 0.25 - cx,
        my = (A[j][1] + A[k][1] + B[j][1] + B[k][1]) * 0.25 - cy,
        mz = (A[j][2] + A[k][2] + B[j][2] + B[k][2]) * 0.25 - cz
      const res = colFn(i, j, m)
      const c = typeof res === 'string' ? res : res.c
      const o = typeof res === 'string' ? {} : res
      outQuad(b, A[j], A[k], B[k], B[j], [mx, my, mz], c, o)
    }
  }
  if (capFront) {
    const R = rings[0]
    for (let j = 0; j < m; j++) outTri(b, capFront.p, R[j], R[(j + 1) % m], [0, 0, -1], capFront.c)
  }
  if (capRear) {
    const R = rings.at(-1)
    for (let j = 0; j < m; j++) outTri(b, capRear.p, R[(j + 1) % m], R[j], [0, 0, 1], capRear.c)
  }
}

// 10-point symmetric sculpted car body cross-section at station z:
// non-flat V-keel belly -> angled lower rocker -> flared fender crease -> beltline shoulder -> sloped deck/hood.
export function carSection({z, keelY, rockerY, fenderY, beltY, deckY, wKeel, wRocker, wFender, wBelt, wDeck}) {
  return [
    [0, keelY, z], // 0: bottom center keel (non-flat belly!)
    [wKeel, keelY + 0.035, z], // 1: lower belly chine (+x)
    [wRocker, rockerY, z], // 2: lower rocker skirt edge (+x)
    [wFender, fenderY, z], // 3: mid fender body crease (+x)
    [wBelt, beltY, z], // 4: upper beltline shoulder (+x)
    [wDeck, deckY, z], // 5: deck / hood edge (+x)
    [-wDeck, deckY, z], // 6: deck / hood edge (-x)
    [-wBelt, beltY, z], // 7: upper beltline shoulder (-x)
    [-wFender, fenderY, z], // 8: mid fender body crease (-x)
    [-wRocker, rockerY, z], // 9: lower rocker skirt edge (-x)
    [-wKeel, keelY + 0.035, z], // 10: lower belly chine (-x)
  ]
}

// Real sculpted hover pad with beveled rubber skirt, upper shroud collar, glowing emitter ring & suspension arm.
// Base of skirt hovers at yBase (default 0.16); attaches into hull at [ax, ay, z].
export function hoverPad(b, x, z, r, {yBase = 0.16, dark = '#1b1633', skirt = '#342e4d', shroud = '#585272', trim = '#e8e4f0', glow = '#39d8e6', attachX = x * 0.62, attachY = yBase + 0.28, n = 8, detail = true} = {}) {
  // Sculpted flared hover skirt + upper shroud collar
  b.lathe(
    [
      [r * 0.72, 0.015],
      [r * 1.03, 0.04],
      [r * 0.94, 0.115],
      [r * 0.56, 0.178],
      [0.001, 0.19],
    ],
    x,
    yBase,
    z,
    {c: [dark, skirt], n},
  )
  // Upper fender shroud ring & trim lip
  if (detail) {
    b.cyl(r * 0.84, 0.032, x, yBase + 0.132, z, {c: shroud, n, open: true})
    b.cyl(r * 0.99, 0.024, x, yBase + 0.072, z, {c: trim, n, open: true})
  }
  // Glowing thruster ring & recessed inner emitter disc peaking cleanly beneath the skirt
  b.cyl(r * 0.8, 0.026, x, yBase + 0.004, z, {c: glow, glow: true, n})
  // Angled suspension strut joining pad crown cleanly into the chassis
  b.bar([[x, yBase + 0.16, z], [attachX, attachY, z]], detail ? 0.042 : 0.036, {c: dark, n: 4, smooth: false})
}

// Recessed set-in headlamp or taillamp housing (dark outer bezel + bright glowing inset lens).
export function insetLamp(b, x, y, z, w, h, d, bezel, glowCol, {ry = 0, rx = 0, rz = 0, dir = -1} = {}) {
  b.at(x, y, z, ry, () => {
    b.box(w, h, d, 0, 0, 0, {c: bezel, rx, rz})
    b.box(w * 0.78, h * 0.68, d * 0.4, 0, 0, dir * (d * 0.46), {c: glowCol, glow: true, rx, rz})
  })
}

// Sculpted low-poly car seat (base cushion, angled contoured backrest, headrest) — ~48 tris, looks great through cabin glass.
export function carSeat(b, x, y, z, col, trim, {scale = 1, lean = 0.2} = {}) {
  const dark = mix(col, '#181428', 0.35),
    hi = mix(col, '#ffffff', 0.22)
  b.at(x, y, z, 0, () => {
    b.box(0.42, 0.1, 0.42, 0, 0.05, 0, {c: dark})
    b.box(0.36, 0.04, 0.38, 0, 0.11, -0.01, {c: col})
    b.box(0.4, 0.42, 0.1, 0, 0.29, 0.19, {c: col, rx: lean})
    b.box(0.28, 0.32, 0.03, 0, 0.3, 0.145, {c: hi, rx: lean})
    b.box(0.24, 0.13, 0.09, 0, 0.56, 0.24, {c: trim, rx: lean * 0.6})
  }, scale)
}

export {mix}
