// Tessel Morrow at the way out of the Grin: a lit window at the end of the exit lock. Tessel stands with the back to you.
// Look away and back again, and Tessel has turned round. Nothing moves while you watch, and nothing makes a sound.
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {gatherStillModel, gatherMovingModel} from '../../motion/merged-models.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {every} from '../../core/clock.mjs'
import {board} from '../../style/signage.mjs'
import {LANDS} from '../../core/lands.mjs'
const [MT, MT2] = LANDS.midway.metal
const Y = 1.52,
  X = -21.5,
  Z = 73.02,
  FL = Y + 0.34
const SKIN = '#cfc9c4',
  SKIN2 = '#8a8380',
  NAVY = '#3a4a94',
  NAVY2 = '#1a2250',
  SILVER = '#d8d4cc',
  RED = '#e01f2c',
  RED2 = '#7c0d1a',
  BLACK = '#1b1a20',
  INK = '#1a0b2c'
// a skin over rings of points: rows[j][i] = [x,y,z], colour by (i,j)
const skin = (b, rows, paint, close = true) => {
  for (let j = 0; j < rows.length - 1; j++) {
    const A = rows[j],
      B = rows[j + 1],
      n = A.length
    for (let i = 0; i < (close ? n : n - 1); i++) {
      const k = (i + 1) % n,
        c = paint(i, j)
      b.tri(A[i], A[k], B[k], {c})
      b.tri(A[i], B[k], B[i], {c})
    }
  }
}
const oval = (n, rx, rz, y, cx = 0, cz = 0, f = () => 1, a0 = 0) =>
  Array.from({length: n}, (_, i) => {
    const a = a0 + (i * tau) / n,
      k = f(i, a)
    return [cx + rx * k * cos(a), y, cz + rz * k * sin(a)]
  })

function body(b) {
  // feet: split toes, a thin heel, a silver strap; the legs stand a stride apart
  for (const [s, fz, ry] of [[-1, -0.05, 0.25], [1, 0.07, -0.3]]) {
    b.at(s * 0.17, 0, fz, ry, () => {
      for (const k of [-1, 1])
        b.bar(
          [[k * 0.03, 0.1, 0.06], [k * 0.038, 0.05, -0.1], [k * 0.03, 0.028, -0.21]],
          t => 0.048 - 0.016 * t,
          {c: BLACK, n: 6, seg: 4},
        )
      b.bar(
        [[0, 0.13, 0.07], [0, 0.0, 0.1]],
        t => 0.026 - 0.017 * t,
        {c: BLACK, n: 5, seg: 1},
      )
      b.cyl(0.052, 0.2, 0, 0.2, 0.05, {c: BLACK, n: 7, r2: 0.056})
      b.box(0.125, 0.028, 0.05, 0, 0.105, -0.05, {c: SILVER, rx: -0.5})
      b.cyl(0.076, 0.075, 0, 0.305, 0.05, {c: [SKIN2, SILVER], n: 9})
    })
    // balloon trousers in knife pleats, gathered into the cuff
    const top = [s * 0.075, 0.98, 0.0],
      foot = [s * 0.17, 0.33, fz + 0.03],
      P = [[0.085, 0], [0.17, 0.1], [0.205, 0.28], [0.19, 0.5], [0.155, 0.75], [0.13, 1]],
      n = 18
    skin(
      b,
      P.map(([r, v]) =>
        oval(n, r, r * 0.95, foot[1] + (top[1] - foot[1]) * v, foot[0] + (top[0] - foot[0]) * v, foot[2] + (top[2] - foot[2]) * v, i =>
          i % 2 ? 1.06 : 0.9,
        ),
      ),
      i => (i % 2 ? NAVY : mix(NAVY2, NAVY, 0.35)),
    )
  }
  // jacket: narrow waist, flared hem that drops to a point on one side
  const n = 14,
    R = [[0.215, 0.86], [0.19, 0.98], [0.142, 1.12], [0.158, 1.26], [0.19, 1.4], [0.168, 1.47], [0.075, 1.52]]
  skin(
    b,
    R.map(([r, y], j) =>
      oval(n, r, r * 0.68, y, 0, 0, () => 1).map(([x, q, z]) => [x, q - (j === 0 ? 0.1 * Math.max(0, x / r) * (z < 0 ? 1 : 0.5) : 0), z]),
    ),
    (i, j) => mix(NAVY2, NAVY, j === 0 ? 0.55 : 0.45 + (0.5 * ((i * 5) % 3)) / 2),
  )
  b.bar(
    oval(n, 0.219, 0.15, 0.862).map(([x, y, z]) => [x, y - 0.1 * Math.max(0, x / 0.219) * (z < 0 ? 1 : 0.5), z]),
    0.011,
    {c: SILVER, n: 4, closed: true, seg: 16},
  )
  // the wrap across the front: two silver lines and a round clasp; a seam down the back
  for (const d of [0, 0.024])
    b.bar(
      [[-0.07 + d, 1.5, -0.07], [-0.02 + d, 1.36, -0.135], [0.06 + d, 1.2, -0.115], [0.1 + d, 1.1, -0.098]],
      0.0075,
      {c: SILVER, n: 3, seg: 6},
    )
  b.cyl(0.036, 0.02, 0.1, 1.1, -0.105, {c: [SKIN2, SILVER], n: 10, rx: PI / 2})
  b.bar([[-0.075, 1.5, 0.06], [0, 1.34, 0.135], [0.075, 1.5, 0.06]], 0.009, {c: SILVER, n: 4, seg: 6})
  b.bar([[0, 1.34, 0.135], [0, 1.12, 0.103], [0, 0.88, 0.152]], 0.007, {c: SILVER, n: 3, seg: 4})
  // sleeves to the elbow with a double line, long grey arms, longer fingers
  const arm = (P, cuff) => {
    b.bar(P.slice(0, 3), t => 0.062 + 0.034 * t, {c: [NAVY2, NAVY], n: 8, seg: 5})
    b.bar(P.slice(2), t => 0.034 - 0.007 * t, {c: SKIN, n: 6, seg: 6})
    const [x, y, z] = P[2]
    b.ball(0.098, x, y, z, {c: NAVY2, s: [1, 0.32, 1]})
    b.at(x, y - 0.01, z, 0, () => b.ring(0.094, 0.01, 0, 0, 0, {c: SILVER, rx: cuff, n: 10, m: 4}))
  }
  arm([[-0.17, 1.43, 0], [-0.27, 1.27, 0.02], [-0.32, 1.12, -0.0], [-0.35, 0.96, -0.03], [-0.36, 0.78, -0.08]], PI / 2)
  for (const [dx, dz, l] of [[-0.05, -0.03, 0.17], [-0.02, -0.06, 0.2], [0.015, -0.055, 0.19], [0.045, -0.02, 0.15], [0.03, 0.03, 0.1]])
    b.bar(
      [[-0.36, 0.79, -0.08], [-0.36 + dx, 0.72, -0.08 + dz], [-0.36 + dx * 1.5, 0.79 - l * 1.05, -0.07 + dz * 0.6]],
      t => 0.016 - 0.009 * t,
      {c: SKIN, n: 4, seg: 4},
    )
  arm([[0.17, 1.43, 0], [0.3, 1.33, -0.02], [0.35, 1.24, -0.09], [0.4, 1.42, -0.15], [0.27, 1.62, -0.17]], PI / 2)
  for (const [dx, dy] of [[-0.09, 0.075], [-0.115, 0.03], [-0.11, -0.02], [-0.07, -0.06]])
    b.bar(
      [[0.27, 1.62, -0.17], [0.27 + dx * 0.55, 1.64 + dy, -0.215], [0.27 + dx * 1.2, 1.62 + dy * 1.1, -0.2]],
      t => 0.017 - 0.009 * t,
      {c: SKIN, n: 4, seg: 4},
    )
  // scarf round the neck, and its two frayed tails over the back
  b.cyl(0.052, 0.16, 0, 1.53, 0, {c: SKIN2, n: 7})
  for (const [y, r, t] of [[1.5, 0.092, 0.2], [1.545, 0.082, -0.18]])
    b.ring(r, 0.034, 0, y, 0, {c: y < 1.53 ? SKIN2 : SKIN, rx: PI / 2 + t, n: 12, m: 5, s: [1, 1, 1]})
  for (const [s, l] of [[-1, 0.78], [1, 0.62]]) {
    const W = [0, 0.25, 0.5, 0.75, 1].map(u => {
      const x = s * (0.05 + 0.16 * u) + 0.03 * sin(u * 7),
        y = 1.5 - l * u * (0.35 + 0.65 * u),
        z = 0.12 + 0.13 * sin(u * 2.6),
        w = 0.05 + 0.035 * u
      return [[x - w, y + 0.01, z], [x, y - 0.012, z + 0.022], [x + w, y + 0.012, z]]
    })
    skin(b, W, i => (i ? SKIN2 : mix(SKIN, SKIN2, 0.4)), false)
    skin(
      b,
      W.map(r => [...r].reverse()),
      i => (i ? SKIN2 : mix(SKIN, SKIN2, 0.55)),
      false,
    )
    for (let k = 0; k < 4; k++) {
      const e = W[4][0],
        x = e[0] + 0.055 * k
      b.bar([[x, e[1] + 0.01, e[2] + 0.01], [x + 0.012 * s, e[1] - 0.07 - 0.02 * (k % 2), e[2]]], 0.006, {c: SKIN2, n: 3})
    }
  }
}

// The head turns on its own: a long grey wedge drawn out to a point at one side, the other half a red mask with five flames.
function head(b) {
  // rings from chin to crown; x<0 is the grey half
  const H = [
      [0, 0.025, 0.03, 0, -0.055],
      [0.045, 0.075, 0.065, -0.005, -0.04],
      [0.11, 0.135, 0.1, -0.02, -0.015],
      [0.175, 0.165, 0.115, -0.035, 0],
      [0.235, 0.14, 0.105, -0.03, 0.01],
      [0.285, 0.075, 0.06, -0.01, 0.015],
      [0.3, 0.01, 0.01, 0, 0.015],
    ],
    n = 14
  skin(
    b,
    H.map(([y, rx, rz, cx, cz], j) => oval(n, rx, rz, y, cx, cz, (i, a) => (cos(a) < -0.75 && j > 1 && j < 5 ? 1.42 : 1))),
    (i, j) => {
      const a = ((i + 0.5) * tau) / n
      return cos(a) > 0.12 && sin(a) < 0.55
        ? mix(RED2, RED, 0.35 + 0.6 * ((i + j) % 2))
        : mix(SKIN2, SKIN, 0.45 + (0.5 * ((i * 3 + j) % 3)) / 2)
    },
  )
  // the grey eye, half shut
  b.ball(0.034, -0.085, 0.165, -0.098, {c: '#1a1a22', s: [1.5, 0.75, 0.5], detail: 1})
  b.ball(0.022, -0.08, 0.16, -0.115, {c: '#8fc4d8', s: [1, 0.8, 0.6]})
  b.bar([[-0.155, 0.185, -0.075], [-0.09, 0.192, -0.122], [-0.03, 0.17, -0.125]], 0.013, {c: SKIN, n: 4, seg: 4})
  // the red eye, and the grin that crosses the seam
  b.ball(0.027, 0.062, 0.17, -0.117, {c: '#ffb09a', glow: true, s: [1.35, 0.75, 0.7], rz: 0.35})
  b.bar(
    [[0.015, 0.185, -0.128], [0.07, 0.205, -0.118], [0.125, 0.225, -0.08]],
    t => 0.016 - 0.008 * t,
    {c: RED, n: 4, seg: 4},
  )
  b.bar([[-0.07, 0.062, -0.09], [0, 0.052, -0.112], [0.06, 0.075, -0.105], [0.105, 0.115, -0.075]], 0.017, {c: '#16060c', n: 4, seg: 6})
  for (let i = 0; i < 7; i++) {
    const u = (i - 3) / 3
    b.box(0.013, 0.026, 0.012, 0.02 + u * 0.075, 0.062 + 0.022 * Math.max(0, u) + 0.004 * Math.abs(u), -0.119 + 0.03 * u * u, {
      c: '#efe3cc',
      rz: u * 0.4,
    })
  }
  // flames
  for (const [x, y, z, dx, h, g] of [
    [0.03, 0.285, -0.03, 0.05, 0.13, 0],
    [0.075, 0.27, -0.04, 0.09, 0.2, 1],
    [0.11, 0.23, -0.03, 0.13, 0.19, 1],
    [0.12, 0.17, -0.02, 0.12, 0.12, 0],
    [0.06, 0.27, 0.03, 0.1, 0.15, 0],
  ])
    b.bar(
      [[x, y - 0.03, z], [x + dx * 0.75, y + h * 0.3, z], [x + dx * 0.72, y + h * 0.65, z], [x + dx * 1.05, y + h, z + 0.01]],
      t => 0.032 * (1 - t * 0.93),
      {c: g ? ['#ff4a35', RED] : [RED2, RED], n: 5, seg: 6},
    )
  b.ball(0.03, 0.085, 0.245, -0.035, {c: '#ff5a3c', glow: true, s: [1, 1.4, 0.5], detail: 0})
}

function window(b) {
  const W = 2.56,
    H = 2.9,
    D = 0.68
  b.at(X, Y, Z, 0, () => {
    // a raised box with a deep sill; its back wall is a night sky round one large pale moon
    b.box(W, 0.34, 1.4, 0, 0.17, 0, {c: [INK, '#3a1250']})
    b.box(W + 0.06, 0.09, 1.46, 0, 0.3, 0, {c: [MT2, MT], bevel: 0.02})
    for (let i = 0; i < 7; i++)
      b.slab([[-0.13, 0], [0, 0.075], [0.13, 0], [0, -0.075]], 0.02, -1.08 + i * 0.36, 0.14, -0.71, {c: i % 2 ? MT : '#7a2a9c'})
    b.box(W, H, 0.06, 0, 0.34 + H / 2, D - 0.03, {c: ['#5a1f7c', '#1c0a34']})
    for (const s of [-1, 1]) b.box(0.07, H, 1.36, s * (W / 2 - 0.035), 0.34 + H / 2, 0, {c: ['#2c1660', '#120828']})
    b.box(W, 0.5, 1.36, 0, 0.34 + H + 0.25, 0, {c: [INK, '#2a1044']})
    b.cyl(0.92, 0.03, 0.0, 1.94, D - 0.08, {c: '#e8d9ff', glow: true, n: 26, rx: PI / 2})
    b.ring(0.96, 0.035, 0, 1.94, D - 0.09, {c: MT, n: 26, m: 4})
    for (const [x, y, r] of [[-0.55, 2.3, 0.13], [0.6, 1.6, 0.18], [0.5, 2.4, 0.08]])
      b.cyl(r, 0.012, x, y, D - 0.098, {c: '#c9b3ee', glow: true, n: 12, rx: PI / 2})
    for (let i = 0; i < 16; i++) {
      const x = -1.16 + 2.32 * ((i * 0.618) % 1),
        y = 0.7 + 2.3 * ((i * 0.37) % 1)
      if (Math.hypot(x, y - 1.94) > 1.08)
        b.ball(0.022 + 0.01 * (i % 3), x, y, D - 0.08, {c: i % 3 ? '#fff0cc' : '#9fe8ff', glow: true, detail: 0})
    }
    // floor of the box: worn boards and a ring where the figure stands
    for (let i = 0; i < 8; i++) b.box(W / 8 - 0.02, 0.02, 1.3, -W / 2 + (W / 8) * (i + 0.5), 0.35, 0, {c: i % 2 ? '#5a3a78' : '#4a2e68'})
    b.ring(0.46, 0.016, 0, 0.364, 0, {c: '#cfe2ff', glow: true, rx: PI / 2, n: 22, m: 3})
    // front frame with a curtain tied back at each side and a shut lid of teeth above
    for (const s of [-1, 1]) {
      b.box(0.14, H + 0.06, 0.12, s * (W / 2 - 0.05), 0.34 + H / 2, -D, {c: [MT2, MT], bevel: 0.02})
      for (let k = 0; k < 4; k++)
        b.bar(
          [
            [s * (1.17 - k * 0.075), 3.2, -0.56],
            [s * (1.18 - k * 0.045), 2.3, -0.57],
            [s * (1.2 - k * 0.012), 1.6, -0.58],
            [s * (1.19 - k * 0.05), 0.42, -0.57],
          ],
          0.042,
          {c: k % 2 ? '#8f1838' : '#5c0f28', n: 5, seg: 6},
        )
      b.ring(0.07, 0.022, s * 1.13, 1.6, -0.6, {c: MT, rx: PI / 2, n: 9, m: 4})
    }
    b.box(W + 0.1, 0.42, 0.14, 0, 3.42, -D, {c: [MT2, MT], bevel: 0.03})
    for (let i = 0; i < 13; i++) {
      const h = 0.15 + 0.07 * (i % 2)
      b.slab([[-0.085, 0], [0.085, 0], [0, -h]], 0.05, -1.08 + i * 0.18, 3.23, -0.69, {c: '#ffeccb'})
    }
    for (const s of [-1, 1]) b.box(0.035, 2.6, 0.03, s * 1.02, 1.8, -0.55, {c: '#ffd6c0', glow: true})
  })
}
// ---- seen or not: the turn only happens while the window is out of sight
const tessel = (ctx.tessel = {turned: false})
const watch = (() => {
  let seen = 0,
    away = 0
  return (dt, cam) => {
    if (!cam?.matrixWorld) return
    const e = cam.matrixWorld.elements,
      dx = X - e[12],
      dy = Y + 1.6 - e[13],
      dz = -Z - e[14],
      d = Math.hypot(dx, dy, dz)
    const inFront = -(dx * e[8] + dy * e[9] + dz * e[10]) / d,
      open = d < 16 && -e[14] < Z - 0.5 && -e[14] > 59 && Math.abs(e[13] - 3) < 3
    const cone = cos(Math.min(1.3, (((cam.fov || 60) * PI) / 360) * Math.max(1, cam.aspect || 1) * 1.05))
    if (open && inFront > cone) {
      away = 0
      if (d < 9) seen += dt
    } else {
      away += dt
      if (!tessel.turned && seen > 0.7 && away > 0.25) {
        tessel.turned = true
        seen = 0
      } else if (tessel.turned && away > (seen > 0.7 ? 9 : 40)) {
        tessel.turned = false
        seen = 0
      }
    }
  }
})()

export function buildTesselMorrow() {
  gatherStillModel('Grin · exit window', 'propsG', window)
  // back to the guest: the front of a figure is south, where the guest comes from
  gatherMovingModel('Tessel Morrow · body', 'propsG', [X, FL, Z + 0.02], body, o => {
    o.rotation.y = tessel.turned ? 0.12 : PI + 0.22
    o.position.z = -(Z + (tessel.turned ? -0.16 : 0.02))
  })
  gatherMovingModel('Tessel Morrow · head', 'propsG', [X, FL + 1.6, Z + 0.02], head, (o, t) => {
    const k = tessel.turned
    o.rotation.y = k ? -0.1 : PI - 0.62
    o.rotation.z = k ? 0.16 : -0.06
    o.position.z = -(Z + (k ? -0.18 : 0.02))
  })
  board({
    key: 'Tessel window',
    level: 'G',
    x: X,
    y: Y + 0.17,
    z: Z - 0.735,
    ang: 0,
    p: {x: 0, y: 0, w: 1.5, h: 0.17, z: 0},
    bg: INK,
    px: 300,
    draw: (g, W, H, L) => {
      L(g, 'TESSEL MORROW', W * 0.32, H * 0.54, H * 0.62, W * 0.58, '#ffeccb', INK, INK)
      L(g, 'leaves when you do', W * 0.81, H * 0.54, H * 0.44, W * 0.34, '#ff9f9a', INK, INK)
    },
  })
  every((t, dt, v) => watch(dt || 0, v?.cam))
}
