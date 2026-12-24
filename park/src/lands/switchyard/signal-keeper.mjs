// Three lands you know from a postage stamp, by one large shape each: a drop of ink caught on a paper moon (Ink Arcade), a game
// piece as tall as the room that leans over the table to throw (Game Night), a signal keeper with folded arms over the turntable
// (the Switchyard). And upstairs in the Collectors' Quarter, a collectible that has outgrown its box. Also the type cabinet behind the press, and the three plants to remember. Places stand in plan_north.py.
import * as T from 'three'
import {ctx} from '../../core/scene-context.mjs'
import {define, mix, shaded, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {hero, lean} from '../../core/lean-builder-flat.mjs'
import {LANDS} from '../../core/lands.mjs'
const PAPER = '#fbeccb',
  PAPER2 = '#d9ba86',
  RED = '#d8362c',
  RED2 = '#7a1a26',
  TEAL = '#1f8f8c',
  NAVY = '#1c1f4a',
  INK = '#10143c',
  BLUE = '#2a35b8',
  CREAM = '#fff3d8',
  GOLD = '#ffc936',
  [STEEL, STEEL2] = LANDS.yard.metal,
  WOOD = '#a8683c',
  WOOD2 = '#6a3a28'
const star = (r, k = 0.46, n = 5) =>
  Array.from({length: n * 2}, (_, i) => {
    const t = PI / 2 + (i * PI) / n,
      q = i % 2 ? r * k : r
    return [q * cos(t), q * sin(t)]
  })

// ---------- Ink Arcade: the drop at the moment it lands, before a moon of paper. Faces the street and the room.
function drop(b) {
  const Y = 3.85,
    R = 1.3
  b.at(17.75, 0, 60.9, -PI / 2, () => {
    b.cyl(R, 0.05, 0, Y, 0, {c: [PAPER2, PAPER], n: 28, rx: PI / 2})
    b.ring(R, 0.05, 0, Y, 0, {c: [RED2, RED], n: 28, m: 5})
    for (const s of [-1, 1])
      b.bar([[s * 0.8, Y + 1.02, 0], [s * 0.8, 7.95, 0]], 0.016, {c: RED, n: 4, smooth: false})
    const TOP = [
      [0.001, -0.5],
      [0.24, -0.46],
      [0.42, -0.31],
      [0.5, -0.08],
      [0.45, 0.16],
      [0.29, 0.42],
      [0.13, 0.7],
      [0.045, 0.93],
      [0.012, 1.12],
    ]
    b.lathe(
      TOP.map(([r, h]) => [r * 0.86, h * 0.82]),
      0,
      Y + 0.46,
      0,
      {c: [INK, BLUE], n: 16},
    )
    // the crown it throws up, and the pool below
    const base = Y - 0.98
    b.lathe([[0.001, -0.1], [0.62, -0.08], [0.8, 0], [0.6, 0.06], [0.001, 0.05]], 0, base, 0, {c: [INK, BLUE], n: 18})
    b.lathe(
      [[0.56, 0], [0.5, 0.14], [0.56, 0.3], [0.68, 0.4], [0.63, 0.41], [0.5, 0.3], [0.44, 0.14], [0.5, 0]],
      0,
      base,
      0,
      {c: [INK, BLUE], n: 18},
    )
    b.around(
      9,
      i => {
        const h = 0.46 + 0.16 * (i % 3 === 0) + 0.07 * (i % 2)
        b.bar(
          [[0, base + 0.3, -0.56], [0, base + h, -0.72], [0, base + h + 0.12, -0.79]],
          t => 0.07 * (1 - t * 0.6),
          {c: BLUE, n: 5, seg: 4},
        )
        b.ball(0.075 + 0.02 * (i % 2), 0, base + h + 0.2 + 0.05 * (i % 3), -0.84, {c: BLUE, detail: 1})
      },
      0.2,
    )
    for (const s of [-1, 1]) {
      // light on the drop, and what it has spattered on the moon
      b.bar(
        [[s * -0.17, Y + 0.8, s * 0.24], [s * -0.27, Y + 0.6, s * 0.3], [s * -0.28, Y + 0.4, s * 0.32]],
        t => 0.045 * sin(PI * (0.12 + 0.76 * t)),
        {c: CREAM, n: 5, seg: 8},
      )
      b.ball(0.04, s * -0.22, Y + 0.25, s * 0.33, {c: CREAM, detail: 1})
      for (const [x, y, r] of [
        [0.86, 0.35, 0.09],
        [-0.92, 0.12, 0.07],
        [0.72, 0.74, 0.06],
        [-0.7, 0.72, 0.1],
        [-0.98, -0.28, 0.05],
        [1.02, -0.12, 0.06],
      ])
        b.cyl(r, 0.03, s * x, Y + y, s * 0.035, {c: BLUE, n: 10, rx: PI / 2})
      for (const [x, y, q] of [[0.86, 0.35, 0.4], [-0.7, 0.72, 2.3]])
        b.box(0.17, 0.035, 0.03, s * (x + 0.14 * cos(q)), Y + y + 0.14 * sin(q), s * 0.035, {c: BLUE, rz: s * q})
    }
    // the way out hangs below the moon, where nothing stands before it
    b.box(2.3, 0.34, 0.05, 0, 2.36, 0, {c: '#1c2a78'})
    for (const s of [-1, 1]) {
      b.box(2.36, 0.035, 0.07, 0, 2.36 + s * 0.17, 0, {c: RED})
      b.bar([[s * 0.6, 2.5, 0], [s * 0.6, 2.72, 0]], 0.014, {c: RED, n: 4})
      b.slab(star(0.11), 0.02, s * 0.85, 2.36, -0.03, {c: CREAM})
    }
    b.slab(star(0.13), 0.02, 0, 2.36, -0.03, {c: RED})
  })
  ctx.sign('To the Switchyard', 17.785, 2.36, 60.9, 2.1, 0.28, '#1c2a78', PI / 2, CREAM)
}

// ---------- Behind the press: the type cabinet, big wooden type standing on it, and the rollers on their rail.
function typeCabinet(b) {
  b.at(22.75, 0.08, 59.6, -PI / 2, () => {
    // front looks west into the room; u runs south
    const W = 2.9
    b.box(W, 0.1, 0.34, 0, 0.06, -0.18, {c: '#2a1830'})
    b.chamfer(W, 1.16, 0.36, 0, 0.69, -0.18, {c: [WOOD2, WOOD], r: 0.02})
    b.box(W + 0.08, 0.05, 0.42, 0, 1.29, -0.2, {c: [PAPER2, '#e0a868']})
    // five columns of flat type drawers, one left open
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 6; j++) {
        const x = (i - 2) * 0.565,
          y = 0.21 + j * 0.19,
          o = i === 3 && j === 4 ? 0.2 : 0
        b.box(0.52, 0.155, 0.05 + o, x, y, -0.375 - o / 2, {
          c: [mix(WOOD, '#3a1a20', 0.25), mix(WOOD, '#ffcf8a', 0.18 + 0.1 * ((i + j) % 2))],
        })
        b.box(0.17, 0.07, 0.012, x - 0.1, y + 0.005, -0.405 - o, {c: CREAM})
        b.box(0.08, 0.04, 0.03, x + 0.13, y, -0.415 - o, {c: LANDS.paper.metal[0]})
        if (o) for (let k = 0; k < 6; k++) b.box(0.05, 0.05, 0.12, x - 0.2 + k * 0.08, y + 0.09, -0.45, {c: [RED, TEAL, PAPER2][k % 3]})
      }
    // wooden type as tall as an arm, printing faces out, still wet with colour
    const glyph = [
      (x, y, c) => b.slab(star(0.17), 0.05, x, y, -0.3, {c}),
      (x, y, c) => {
        for (let k = 0; k < 3; k++)
          b.bar(
            [-0.15, -0.05, 0.05, 0.15].map(u => [x + u, y - 0.1 + k * 0.1 + 0.035 * sin(u * 22), -0.3]),
            0.022,
            {c, n: 4, smooth: false},
          )
      },
      (x, y, c) =>
        b.slab(
          [[0, 0.2], [0.07, 0.05], [0.12, -0.05], [0.08, -0.15], [0, -0.18], [-0.08, -0.15], [-0.12, -0.05], [-0.07, 0.05]],
          0.05,
          x,
          y,
          -0.3,
          {c},
        ),
      (x, y, c) => {
        b.ring(0.13, 0.03, x, y, -0.3, {c, n: 14, m: 4})
        b.ball(0.045, x, y, -0.3, {c, detail: 1})
      },
      (x, y, c) =>
        b.slab(
          [[-0.02, 0.19], [0.12, 0.19], [0.04, 0.03], [0.13, 0.03], [-0.07, -0.19], [-0.01, -0.02], [-0.11, -0.02]],
          0.05,
          x,
          y,
          -0.3,
          {c},
        ),
      (x, y, c) => {
        for (const s of [-1, 1])
          b.slab([[0, s * 0.02], [0.14, s * 0.02], [0.07, s * 0.17], [-0.07, s * 0.17], [-0.14, s * 0.02]], 0.05, x, y, -0.3, {c})
      },
    ]
    const inks = [RED, TEAL, NAVY, '#e0912c', RED, TEAL]
    let x = -1.36
    glyph.forEach((g, i) => {
      const w = [0.46, 0.44, 0.36, 0.42, 0.38, 0.4][i],
        h = [0.5, 0.44, 0.54, 0.42, 0.5, 0.46][i]
      x += w / 2
      b.chamfer(w, h, 0.2, x, 1.32 + h / 2, -0.17, {c: [WOOD, '#e8b878'], r: 0.02})
      g(x, 1.32 + h / 2, inks[i])
      x += w / 2 + 0.05
    })
    // rail with rollers, over the mops at the north end
    b.bar([[-2.3, 2.15, -0.12], [-1.5, 2.15, -0.12]], 0.022, {c: LANDS.paper.metal[0], n: 5})
    for (let i = 0; i < 3; i++) {
      const u = -2.2 + i * 0.3,
        c = inks[i]
      b.bar([[u, 2.15, -0.13], [u, 1.86, -0.15]], 0.02, {c: WOOD, n: 5})
      b.bar(
        [[u - 0.1, 1.74, -0.15], [u - 0.1, 1.86, -0.15], [u + 0.1, 1.86, -0.15], [u + 0.1, 1.74, -0.15]],
        0.01,
        {c: STEEL, n: 4, smooth: false},
      )
      b.cyl(0.05, 0.18, u, 1.73, -0.15, {c, n: 9, rz: PI / 2})
    }
  })
}
// ---------- Game Night: the big piece. It has waited long enough and leans in to throw.
function piece(b) {
  b.at(2.62, 0.08, 78.75, -1.2, () => {
    const A = 0.15,
      K = 1.09,
      P = (x, y, d) => [x * K, y * K * cos(A) - d * sin(A), -(y * K * sin(A) + d * cos(A))],
      WOOD_LT = '#dcf866',
      WOOD_FR = '#b8e63e',
      WOOD_MD = '#8ec22a',
      WOOD_SD = '#62901f',
      WOOD_DK = '#3f6418',
      WOOD_FT = '#2c4814',
      RIM_C = '#76ac28',
      FELT = '#3e1638',
      FELT_HI = '#5e2250',
      EDGE = '#1d3c14',
      EYE_DK = '#210c34',
      SCORE_C = '#4c741a',
      cl01 = v => Math.min(1, Math.max(0, v))

    // Helper: loft closed rings with outward winding (prop-kit mirrors z -> -z, so reverse ring order for outward normals)
    const loft = (rings, colorFn, capBot = null, capTop = null) => {
      const n = rings[0].length
      for (let r = 0; r < rings.length - 1; r++) {
        const A0 = rings[r],
          B0 = rings[r + 1]
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n,
            c = colorFn(r, i, n)
          b.tri(A0[i], B0[j], A0[j], {c})
          b.tri(A0[i], B0[i], B0[j], {c})
        }
      }
      if (capBot) {
        const R0 = rings[0],
          mid = R0.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]).map(v => v / n)
        for (let i = 0; i < n; i++) b.tri(mid, R0[i], R0[(i + 1) % n], {c: capBot})
      }
      if (capTop) {
        const R1 = rings.at(-1),
          mid = R1.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]).map(v => v / n)
        for (let i = 0; i < n; i++) b.tri(mid, R1[(i + 1) % n], R1[i], {c: capTop})
      }
    }

    // Ring helper around (cx, y, cz) with turned-wood side bevel ridge at cos(a) = +-1
    const woodRing = (cx, y, cz, rx, rz, n = 12, rim = 0.03) =>
      Array.from({length: n}, (_, i) => {
        const a = (i * tau) / n,
          ca = cos(a),
          sa = sin(a),
          ridge = rim * Math.pow(Math.abs(ca), 6)
        return P(cx + (rx + ridge) * ca, y, cz + rz * sa)
      })

    // Shade wooden facets: worn lighter chartreuse front (sa > 0), olive side rim (|ca| > 0.85), deeper stained foot & back
    const woodCol = (yNorm, i, n, groove = false) => {
      if (groove) return WOOD_DK
      const a = ((i + 0.5) * tau) / n,
        front = sin(a),
        side = Math.abs(cos(a))
      if (yNorm < 0.14) return front > 0.2 ? WOOD_DK : WOOD_FT
      if (side > 0.84) return mix(WOOD_DK, RIM_C, cl01(0.15 + yNorm * 0.95))
      if (front > 0.32) return mix(WOOD_MD, WOOD_LT, cl01(0.28 + yNorm * 0.72))
      if (front > -0.25) return mix(WOOD_SD, WOOD_FR, cl01(0.18 + yNorm * 0.65))
      return mix(WOOD_DK, WOOD_MD, cl01(0.2 + yNorm * 0.65))
    }

    // 1. Two sturdy turned wooden legs + plum felt soles resting flat on floor
    for (const s of [-1, 1]) {
      const legSpec = [
        [0.08, 0.48, 0.02, 0.25, 0.27],
        [0.44, 0.44, 0.0, 0.22, 0.23],
        [0.86, 0.38, 0.0, 0.24, 0.24],
        [1.14, 0.33, 0.0, 0.28, 0.26],
      ]
      const legRings = legSpec.map(([y, cx, cz, rx, rz]) => woodRing(s * cx, y, cz, rx, rz, 8, 0.02))
      loft(legRings, (r, i, n) => woodCol(legSpec[r][0] / 3.2, i, n), FELT, WOOD_SD)
      // Plum felt sole pad + dark turned wooden foot rim resting squarely on y=0
      b.cyl(0.29 * K, 0.065, s * 0.49 * K, 0.032, 0, {c: [FELT, FELT_HI], n: 8, s: [1.02, 1, 1.12]})
      b.cyl(0.275 * K, 0.08, s * 0.49 * K, 0.095, -0.01, {c: [WOOD_FT, WOOD_DK], n: 8, s: [1.0, 1, 1.08]})
    }

    // 2. Full round sculpted torso: pelvis -> turned waist groove -> broad rounded shoulders -> turned neck collar
    const torsoSpec = [
      [0.86, 0.56, 0.29, 0.01, false],
      [1.08, 0.61, 0.32, 0.02, false],
      [1.40, 0.52, 0.29, 0.035, true], // turned-wood waist groove
      [1.52, 0.55, 0.31, 0.035, false],
      [1.86, 0.88, 0.36, 0.05, false],
      [2.12, 1.00, 0.39, 0.055, false],
      [2.36, 0.90, 0.36, 0.045, false],
      [2.56, 0.58, 0.32, 0.03, true], // turned-wood neck collar groove
      [2.68, 0.38, 0.28, 0.02, false],
      [2.80, 0.34, 0.26, 0.01, false],
    ]
    const torsoRings = torsoSpec.map(([y, rx, rz, rim]) => woodRing(0, y, 0, rx, rz, 12, rim))
    loft(torsoRings, (r, i, n) => woodCol(torsoSpec[r][0] / 3.4, i, n, torsoSpec[r][4]), WOOD_DK, WOOD_MD)

    // 3. Full round turned-wood pawn head (ellipsoidal lathe along leaning spine + turned finial crown)
    const headSpec = [
      [2.76, 0.33, 0.28],
      [2.92, 0.46, 0.39],
      [3.12, 0.54, 0.45],
      [3.32, 0.55, 0.46],
      [3.52, 0.47, 0.40],
      [3.68, 0.31, 0.27],
      [3.76, 0.10, 0.10],
    ]
    const headRings = headSpec.map(([y, rx, rz]) => woodRing(0, y, 0.01, rx, rz, 12, 0.025))
    loft(headRings, (r, i, n) => woodCol(0.68 + r * 0.05, i, n), WOOD_SD, WOOD_LT)
    b.ball(0.105, ...P(0, 3.77, 0.01), {c: [WOOD_FR, WOOD_LT], detail: 0, s: [1.3, 0.55, 1.1]})

    // 4. Expressive face: three large recessed eyes with glints, cocked brow, carved crooked smile
    const eyeAt = (ex, ey, er, tilt = 0) => {
      const dSurf = 0.46 * Math.sqrt(Math.max(0.1, 1 - (ex / 0.55) ** 2 - ((ey - 3.24) / 0.52) ** 2))
      b.ball(er * 1.32, ...P(ex, ey, dSurf - 0.01), {c: EDGE, n: 8, s: [1.05, 1.18, 0.42], rz: tilt})
      b.ball(er, ...P(ex, ey, dSurf + 0.02), {c: EYE_DK, n: 8, s: [1.0, 1.22, 0.45], rz: tilt})
      b.ball(er * 0.34, ...P(ex - er * 0.28, ey + er * 0.32, dSurf + 0.062), {c: CREAM, detail: 0})
    }
    eyeAt(-0.20, 3.21, 0.108, 0.06)
    eyeAt(0.20, 3.21, 0.108, -0.06)
    eyeAt(0, 3.48, 0.09, 0) // third eye, for the rules

    // Raised playful right brow, steady left brow
    b.bar([P(-0.33, 3.38, 0.39), P(-0.20, 3.40, 0.44), P(-0.08, 3.37, 0.45)], 0.032, {c: EDGE, n: 4, seg: 3})
    b.bar([P(0.08, 3.41, 0.44), P(0.21, 3.48, 0.43), P(0.34, 3.45, 0.37)], 0.032, {c: EDGE, n: 4, seg: 3})

    // Carved crooked smile with dark recessed mouth & upturned corner dimple
    b.bar([P(-0.19, 3.00, 0.39), P(-0.06, 2.94, 0.43), P(0.08, 2.96, 0.43), P(0.22, 3.04, 0.38)], 0.03, {c: EYE_DK, n: 4, seg: 5})
    b.bar([P(0.20, 3.07, 0.37), P(0.26, 3.01, 0.35)], 0.018, {c: EDGE, n: 4})

    // 5. Back storytelling: maker's felt medallion with gold star, plus carved tally/score marks in the wood
    const starPts = star(0.22, 0.46, 5)
    b.at(...P(0, 2.12, -0.395), PI, () => {
      b.cyl(0.32, 0.035, 0, 0, 0, {c: [FELT, FELT_HI], n: 10, rx: PI / 2 - A})
      b.slab(starPts, 0.03, 0, 0, -0.025, {c: GOLD, rx: -A})
    })
    // Old score marks (two five-tally groups) carved into the lower back wood
    for (const [gx, gy] of [[-0.22, 1.48], [0.18, 1.38]]) {
      for (let i = 0; i < 4; i++) {
        const ox = gx + (i - 1.5) * 0.062
        b.bar([P(ox, gy - 0.11, -0.315), P(ox, gy + 0.11, -0.315)], 0.014, {c: EDGE, n: 4, smooth: false})
      }
      b.bar([P(gx - 0.14, gy - 0.09, -0.322), P(gx + 0.14, gy + 0.09, -0.322)], 0.015, {c: SCORE_C, n: 4, smooth: false})
    }

    // 6. Real throwing arm (-x): shoulder joint -> bent elbow -> forearm -> flat open hand holding the die
    const shL = P(-0.88, 2.20, 0.06),
      elL = P(-1.02, 1.94, 0.38),
      wrL = P(-0.74, 2.08, 0.88)
    b.ball(0.24, ...shL, {c: [WOOD_SD, WOOD_FR], detail: 1})
    b.bar([shL, elL, wrL], t => 0.21 - 0.055 * t, {c: [WOOD_MD, WOOD_LT], n: 7, seg: 5})
    b.ball(0.185, ...elL, {c: [WOOD_SD, WOOD_MD], detail: 0})
    const palmX = wrL[0] + 0.08,
      palmY = wrL[1] + 0.10,
      palmZ = wrL[2] - 0.14
    b.cyl(0.25, 0.09, palmX, palmY, palmZ, {c: [WOOD_FR, WOOD_LT], n: 8})
    for (const [fx, fz, ang] of [[-0.17, -0.15, -0.4], [0, -0.22, 0], [0.17, -0.15, 0.4]])
      b.box(0.085, 0.075, 0.15, palmX + fx, palmY + 0.02, palmZ + fz, {c: WOOD_LT, ry: ang, rx: -0.2})
    b.box(0.095, 0.075, 0.13, palmX + 0.23, palmY + 0.03, palmZ + 0.04, {c: WOOD_FR, ry: -0.9})
    // The big die resting on the flat palm
    b.at(palmX, palmY + 0.27, palmZ, 0.5, () => {
      b.chamfer(0.44, 0.44, 0.44, 0, 0, 0, {c: ['#cfc6f2', '#ffffff'], r: 0.05})
      for (const [u, v] of [[-0.11, -0.11], [0.11, 0.11], [0, 0], [-0.11, 0.11], [0.11, -0.11]])
        for (const s of [-1, 1]) b.cyl(0.036, 0.012, u, v, s * 0.223, {c: '#c2277a', n: 5, rx: PI / 2})
      for (const s of [-1, 1]) for (const u of [-0.1, 0.1]) b.cyl(0.036, 0.012, s * 0.223, u, u, {c: '#c2277a', n: 5, rz: PI / 2})
    })

    // 7. Real second arm (+x): bent gracefully down to rest its flat wooden hand on the hex table rim
    const shR = P(0.88, 2.20, 0.06),
      elR = [1.06, 1.72, -0.90],
      wrR = [0.22, 0.94, -1.49],
      handR = [0.14, 0.90, -1.55]
    b.ball(0.24, ...shR, {c: [WOOD_SD, WOOD_FR], detail: 1})
    b.bar([shR, elR, wrR], t => 0.21 - 0.06 * t, {c: [WOOD_SD, WOOD_FR], n: 7, seg: 5})
    b.ball(0.18, ...elR, {c: [WOOD_SD, WOOD_MD], detail: 0})
    b.ball(0.135, ...wrR, {c: [WOOD_FR, WOOD_LT], detail: 0})
    b.at(handR[0], handR[1], handR[2], 0.55, () => {
      b.chamfer(0.30, 0.09, 0.28, 0, 0, 0, {c: [WOOD_FR, WOOD_LT], r: 0.025})
      for (const fx of [-0.095, 0, 0.095]) b.box(0.075, 0.07, 0.14, fx, -0.01, -0.17, {c: WOOD_LT, rx: 0.2})
      b.box(0.085, 0.07, 0.13, -0.18, 0, -0.04, {c: WOOD_FR, ry: 0.6})
    })
  })
}
// ---------- Collectors' Quarter: too big for the box. By the spring it has burst through the lid and wears it as a hat; at the Sky
// Gate its twin still holds the lid overhead. Eyes on three sides, so it looks down every street.
const [PEARL, PEARL2] = LANDS.collect.metal,
  [RUBY, RUBY2] = LANDS.collect.seat,
  BOX = '#17493a',
  SKIN = '#ffb796',
  SKIN2 = '#dc6470',
  BELLY = '#ffe2b8'

function outgrown(b, x, z, ang, out, k = 1) {
  b.at(
    x,
    6.0,
    z,
    ang,
    () => {
      const H = out ? 1.72 : 1.62,
        W = 1.5,
        D = 1.0,
        hy = out ? 2.42 : 1.92
      // plinth, back, sides with a round hole, and pearl posts
      b.chamfer(W + 0.24, 0.2, D + 0.24, 0, 0.1, 0, {c: [RUBY2, RUBY], r: 0.04})
      b.box(W + 0.1, 0.05, D + 0.1, 0, 0.22, 0, {c: PEARL})
      b.box(W - 0.1, H - 0.24, 0.06, 0, 0.24 + (H - 0.24) / 2, D / 2 - 0.05, {c: [shaded(BOX, 0.4), BOX]})
      for (const s of [-1, 1]) {
        b.box(0.06, H - 0.24, D - 0.1, s * (W / 2 - 0.05), 0.24 + (H - 0.24) / 2, 0, {c: [BOX, '#3b8a62']})
        for (const d of [-1, 1])
          b.chamfer(0.13, H - 0.2, 0.13, s * (W / 2 - 0.03), 0.24 + (H - 0.2) / 2, d * (D / 2 - 0.03), {c: [PEARL2, PEARL], r: 0.02})
        b.ring(0.27, 0.05, s * (W / 2 + 0.0), 1.2, 0, {c: PEARL, n: 14, m: 4, ry: PI / 2})
        for (const d of [-1, 1])
          b.ball(0.095, s * (W / 2 - 0.03), H + 0.1, d * (D / 2 - 0.03), {c: [RUBY, '#ff9db0'], gem: true, glow: true})
        // torn flaps of the lid seal
        b.box(0.05, 0.1, D - 0.16, s * (W / 2 - 0.03), H, 0, {c: PEARL})
      }
      for (const d of [-1, 1]) b.box(W - 0.1, 0.1, 0.06, 0, H, d * (D / 2 - 0.03), {c: PEARL})
      // the window: an arch in a card front, with the belly pressing out of it
      const w = W / 2 - 0.1,
        front = [
          [-w, 0.24],
          [-0.52, 0.24],
          [-0.52, 1.0],
          ...Array.from({length: 9}, (_, i) => {
            const t = PI - (i * PI) / 8
            return [0.52 * cos(t), 1.0 + 0.5 * sin(t)]
          }),
          [0.52, 0.24],
          [w, 0.24],
          [w, H - 0.03],
          [-w, H - 0.03],
        ]
      b.slab(front, 0.06, 0, 0, -D / 2 + 0.03, {c: [BOX, '#4a9c62']})
      b.bar(
        [
          [-0.52, 0.26, -D / 2 - 0.01],
          [-0.52, 1.0, -D / 2 - 0.01],
          ...Array.from({length: 7}, (_, i) => {
            const t = PI - ((i + 1) * PI) / 8
            return [0.52 * cos(t), 1.0 + 0.5 * sin(t), -D / 2 - 0.01]
          }),
          [0.52, 1.0, -D / 2 - 0.01],
          [0.52, 0.26, -D / 2 - 0.01],
        ],
        0.035,
        {c: PEARL, n: 4, smooth: false},
      )
      b.ball(0.64, 0, 0.92, -0.12, {c: [SKIN2, SKIN], detail: 1, s: [0.96, 1.06, 0.92]})
      b.ball(0.4, 0, 0.88, -0.46, {c: [mix(BELLY, SKIN2, 0.25), BELLY], detail: 2, s: [1, 1.2, 0.72]})
      // four ruby stones down the front, the mark of the set
      for (let i = 0; i < 4; i++)
        b.ball(0.075 - 0.008 * i, 0, 1.2 - i * 0.19, -0.725 - 0.03 * sin((PI * (i + 0.6)) / 4), {c: RUBY, gem: true, s: [1, 1.15, 0.5]})
      // the box is lit from inside: a warm seam behind the window frame and one along the rim, under the chin
      b.bar(
        [
          [-0.475, 0.28, -D / 2 - 0.03],
          [-0.475, 1.0, -D / 2 - 0.03],
          ...Array.from({length: 7}, (_, i) => {
            const t = PI - ((i + 1) * PI) / 8
            return [0.475 * cos(t), 1.0 + 0.455 * sin(t), -D / 2 - 0.03]
          }),
          [0.475, 1.0, -D / 2 - 0.03],
          [0.475, 0.28, -D / 2 - 0.03],
        ],
        0.02,
        {c: ['#ffb04a', '#ffe9b0'], n: 4, smooth: false, glow: true},
      )
      b.bar([[-0.62, H + 0.075, -D / 2 + 0.06], [0.62, H + 0.075, -D / 2 + 0.06]], 0.024, {c: '#ffdf9a', n: 4, glow: true})
      // two feet have found their own way out
      for (const s of [-1, 1]) {
        b.ball(0.2, s * 0.3, 0.35, -0.66, {c: [SKIN2, SKIN], detail: 1, s: [1, 0.72, 1.35]})
        for (let i = -1; i < 2; i++) b.ball(0.066, s * 0.3 + i * 0.11, 0.34, -0.91, {c: BELLY, detail: 1})
      }
      // neck and head: wide, soft, with cheeks that catch on the rim
      b.lathe([[0.6, H - 0.32], [0.58, H + 0.02], [0.5, hy - 0.3]], 0, 0, 0, {c: [SKIN2, SKIN], n: 14})
      b.ball(0.62, 0, hy, -0.02, {c: [SKIN2, SKIN], detail: 2, s: [1.1, 0.86, 0.88]})
      // three eyes: a great one in front and one that looks round each corner
      const eye = (x, y, z, e, ang) =>
        b.at(x, y, z, ang, () => {
          b.ball(0.3 * e, 0, 0, 0, {c: '#fff6e2', detail: e < 1 ? 1 : 2, s: [1, 1.08, 0.62]})
          b.ball(0.17 * e, 0, -0.01, -0.15 * e, {c: '#2a1230', detail: e < 1 ? 0 : 1, s: [1, 1.2, 0.42]})
          b.ball(0.05 * e, -0.06 * e, 0.09 * e, -0.225 * e, {c: '#ffffff', detail: 0})
        })
      eye(0, hy + 0.12, -0.46, 1, 0)
      for (const s of [-1, 1]) {
        eye(s * 0.54, hy + 0.1, -0.27, 0.7, -s * 0.85)
        b.ball(0.13, s * 0.37, hy - 0.24, -0.44, {c: '#ff6f7d', detail: 0, s: [1, 0.65, 0.5]})
      }
      // a grin of relief, or a mouth pressed tight with the effort
      if (out) {
        b.slab(
          Array.from({length: 9}, (_, i) => {
            const t = PI + (i * PI) / 8
            return [0.25 * cos(t), 0.2 * sin(t)]
          }),
          0.05,
          0,
          hy - 0.16,
          -0.54,
          {c: '#5a1433', rx: -0.18},
        )
        b.ball(0.1, 0.03, hy - 0.31, -0.52, {c: '#ff7f92', detail: 1, s: [1.1, 0.55, 0.5]})
      } else
        b.bar(
          [[-0.17, hy - 0.24, -0.52], [-0.06, hy - 0.19, -0.56], [0.06, hy - 0.24, -0.56], [0.17, hy - 0.19, -0.52]],
          0.026,
          {c: '#5a1433', n: 4},
        )
      // arms: one waves and one leans out, or both hold the lid up
      const hand = (x, y, z, up) => {
        b.ball(0.165, x, y, z, {c: SKIN, detail: 1})
        for (let i = -1; i < 2; i++)
          b.bar(
            [[x + i * 0.06, y + up * 0.08, z], [x + i * 0.15, y + up * 0.31, z - 0.02]],
            t => 0.062 - 0.008 * t,
            {c: [SKIN, BELLY], n: 5, seg: 2},
          )
      }
      const arm = (p, c = [SKIN2, SKIN]) => b.bar(p, t => 0.15 - 0.03 * t, {c, n: 7, seg: 8})
      if (out) {
        arm([[0.6, 1.2, 0], [1.0, 1.26, -0.04], [1.22, 1.6, -0.08], [1.2, 2.15, -0.1]])
        hand(1.2, 2.28, -0.1, 1)
        arm([[-0.6, 1.2, 0], [-1.0, 1.2, -0.04], [-1.24, 1.44, -0.1], [-1.3, 1.9, -0.14]])
        hand(-1.31, 2.0, -0.14, 1)
      } else
        for (const s of [-1, 1]) {
          arm([[s * 0.6, 1.2, 0], [s * 1.0, 1.3, -0.02], [s * 1.12, 1.85, -0.03], [s * 0.86, 2.38, -0.04]])
          b.ball(0.17, s * 0.84, 2.42, -0.04, {c: SKIN, detail: 1})
          for (let i = -1; i < 2; i++)
            b.bar([[s * 0.86 + i * 0.09, 2.42, -0.12], [s * 0.86 + i * 0.1, 2.5, -0.62]], 0.05, {c: [SKIN, BELLY], n: 5})
        }
      // the lid
      const ly = out ? hy + 0.6 : 2.56,
        tilt = out ? -0.2 : 0.07
      b.at(out ? 0.06 : 0, ly, 0, 0, () => {
        const cs = cos(tilt),
          sn = sin(tilt),
          P = (u, v) => [u * cs - v * sn, u * sn + v * cs]
        const part = (w, h, d, v, c, r = 0.03) => {
          const [px, py] = P(0, v)
          b.chamfer(w, h, d, px, py, 0, {c, r, rz: tilt})
        }
        part(W + 0.12, 0.14, D + 0.12, 0, [PEARL2, PEARL])
        part(W + 0.06, 0.1, D + 0.06, 0.11, [RUBY2, RUBY])
        part(W - 0.04, 0.13, D - 0.04, 0.21, [PEARL, '#f4f7ea'], 0.05)
        part(W - 0.55, 0.12, D - 0.4, 0.33, [PEARL2, PEARL], 0.05)
        const [kx, ky] = P(0, 0.48)
        b.ball(0.14, kx, ky, 0, {c: [RUBY, '#ff9db0'], gem: true, glow: true})
      })
      // a small star plate instead of a name
      b.cyl(0.13, 0.03, 0, 0.13, -(D / 2 + 0.13), {c: PEARL, n: 10, rx: PI / 2})
      b.slab(star(0.1), 0.02, 0, 0.13, -(D / 2 + 0.155), {c: RUBY})
    },
    k,
  )
}
// ---------- The Switchyard: the keeper hangs from the roof truss over the turntable, arms folded until the way is clear. Two faces.
const DROP = 0.3

// The great signal plate he stands before: enamel on both faces, one orange ring, cut straight over the engine, with a lit sill. It passes through his middle.
function plate(b) {
  b.at(12.7, -DROP, 67, -0.38, () => {
    const y = 3.85,
      R = 1.72,
      F = 2.74,
      arc = (r, n) => {
        const h = Math.asin((F - y) / r)
        return Array.from({length: n + 1}, (_, i) => {
          const a = h + ((PI - 2 * h) * i) / n
          return [r * cos(a), y + r * sin(a)]
        })
      },
      flat = (r, n) => arc(r, n).map(p => [p[0], p[1], 0]),
      w = 2 * Math.sqrt(R * R - (F - y) ** 2)
    b.slab(arc(R, 28), 0.07, 0, 0, 0, {c: ['#ffe9bd', '#c4ab7c'], glow: true})
    b.bar(flat(1.5, 26), 0.085, {c: LANDS.yard.seat[0], n: 4, seg: 26})
    b.bar(flat(R, 28), 0.055, {c: [STEEL2, STEEL], n: 4, seg: 28})
    b.box(w + 0.12, 0.1, 0.26, 0, F, 0, {c: [STEEL2, STEEL]})
    for (const f of [-1, 1]) b.box(w - 0.1, 0.035, 0.05, 0, F + 0.06, f * 0.1, {c: '#ffe39a', glow: true})
  })
}

function keeper(b) {
  b.at(12.7, -DROP, 67, -0.38, () => {
    const COAT_DK = '#101432',
      COAT_MD = '#1c2254',
      COAT_HI = '#2d377a',
      LAPEL = '#151942',
      CAP_DK = '#6e1620',
      CAP_MD = '#b82824',
      CAP_HI = '#de3c30',
      VISOR_DK = '#0d1024',
      IRON = '#22283d',
      IRON_LT = '#3c4560',
      STRIPE_R = '#941c24',
      STRIPE_N = '#141736',
      GLOVE_DK = '#141730',
      GLOVE_HI = '#2c3352'

    // Helper: loft closed octangular/rounded-rect rings symmetrically for two-sided railway sculpture
    const coatRing = (y, rx, rz, bevel = 0.28) => {
      const bx = rx * (1 - bevel),
        bz = rz * (1 - bevel)
      return [
        [bx, y, rz],
        [rx, y, bz],
        [rx, y, -bz],
        [bx, y, -rz],
        [-bx, y, -rz],
        [-rx, y, -bz],
        [-rx, y, bz],
        [-bx, y, rz],
      ]
    }
    const loftCoat = (rings, colFn, capBot, capTop) => {
      const n = rings[0].length
      for (let r = 0; r < rings.length - 1; r++) {
        const A0 = rings[r],
          B0 = rings[r + 1]
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n,
            c = colFn(r, i)
          b.tri(A0[i], A0[j], B0[j], {c})
          b.tri(A0[i], B0[j], B0[i], {c})
        }
      }
      if (capBot) {
        const R0 = rings[0],
          y = R0[0][1]
        for (let i = 0; i < n; i++) b.tri([0, y, 0], R0[(i + 1) % n], R0[i], {c: capBot})
      }
      if (capTop) {
        const R1 = rings.at(-1),
          y = R1[0][1]
        for (let i = 0; i < n; i++) b.tri([0, y, 0], R1[i], R1[(i + 1) % n], {c: capTop})
      }
    }

    // 1. Overhead roof truss mount & twin bolted suspension struts
    b.chamfer(3.04, 0.14, 0.3, 0, 5.1 + DROP, 0, {c: [STEEL2, STEEL], r: 0.02})
    for (const s of [-1, 1]) {
      b.bar([[s * 0.44, 5.05 + DROP, 0], [s * 0.44, 4.35, 0]], 0.05, {c: [STEEL2, STEEL], n: 6})
      b.chamfer(0.18, 0.12, 0.22, s * 0.44, 5.0 + DROP, 0, {c: IRON, r: 0.02})
    }

    // 2. Tailored double-breasted railway greatcoat: flared hem -> cinched waist -> broad structured shoulders
    const coatSpec = [
      [2.94, 0.72, 0.34, 0.22],
      [3.24, 0.68, 0.35, 0.24],
      [3.48, 0.60, 0.33, 0.26], // cinched waist
      [3.66, 0.66, 0.36, 0.26],
      [3.98, 0.78, 0.38, 0.24], // broad chest
      [4.24, 0.86, 0.35, 0.24], // wide structured shoulders
      [4.34, 0.64, 0.31, 0.28], // shoulder slope into collar
    ]
    const coatRings = coatSpec.map(([y, rx, rz, bv]) => coatRing(y, rx, rz, bv))
    loftCoat(
      coatRings,
      (r, i) => {
        const side = i === 1 || i === 5
        if (r === 0) return side ? COAT_DK : mix(COAT_DK, COAT_MD, 0.6)
        if (r >= 4) return side ? COAT_MD : COAT_HI
        return side ? COAT_DK : COAT_MD
      },
      COAT_DK,
      COAT_HI,
    )
    // Waist belt with brass buckle on both fronts
    loftCoat(
      [coatRing(3.43, 0.635, 0.355, 0.26), coatRing(3.56, 0.645, 0.362, 0.26)],
      () => VISOR_DK,
      VISOR_DK,
      VISOR_DK,
    )
    // High turned-up railway collar + gold-trimmed epaulettes on shoulders
    loftCoat(
      [coatRing(4.28, 0.50, 0.30, 0.30), coatRing(4.44, 0.56, 0.33, 0.28)],
      (r, i) => (i === 0 || i === 4 ? LAPEL : COAT_HI),
      COAT_DK,
      COAT_MD,
    )
    for (const s of [-1, 1]) {
      b.chamfer(0.32, 0.06, 0.34, s * 0.72, 4.30, 0, {c: [COAT_DK, COAT_HI], r: 0.02, rz: -s * 0.14})
      b.box(0.28, 0.025, 0.36, s * 0.72, 4.335, 0, {c: GOLD, rz: -s * 0.14})
    }

    // 3. Sculpted iron-navy railway head (tapered cheeks & jaw, NOT a plain box)
    const headRings = [
      coatRing(4.36, 0.44, 0.27, 0.30),
      coatRing(4.48, 0.54, 0.30, 0.28),
      coatRing(4.68, 0.58, 0.31, 0.26),
      coatRing(4.82, 0.52, 0.29, 0.28),
    ]
    loftCoat(headRings, (r, i) => (i === 1 || i === 5 ? COAT_DK : r >= 2 ? COAT_HI : COAT_MD), COAT_DK, COAT_MD)

    // 4. Railway conductor's cap: navy hatband, gold braid, flared red crown, curved peaks & brass badges on both fronts
    b.cyl(0.55, 0.09, 0, 4.86, 0, {c: [VISOR_DK, COAT_MD], n: 12, s: [1.04, 1, 0.62]})
    b.cyl(0.56, 0.028, 0, 4.91, 0, {c: GOLD, n: 12, s: [1.04, 1, 0.62]})
    b.lathe(
      [[0.52, 4.90], [0.60, 5.04], [0.56, 5.10], [0.36, 5.14], [0.01, 5.15]],
      0,
      0,
      0,
      {c: [CAP_DK, CAP_HI], n: 12, s: [1.04, 1, 0.66]},
    )

    // Helper: tapered semaphore blade segment between 2D points A -> B with optional outer end caps
    const bladeSeg = (ax, ay, bx, by, wA, wB, z, halfD, col, capA = false, capB = false) => {
      const dx = bx - ax,
        dy = by - ay,
        L = Math.hypot(dx, dy) || 1,
        nx = -dy / L,
        ny = dx / L
      const q = (x, y, w, dz) => [x + nx * w, y + ny * w, z + dz]
      const a0 = q(ax, ay, -wA, -halfD),
        a1 = q(ax, ay, wA, -halfD),
        a2 = q(ax, ay, wA, halfD),
        a3 = q(ax, ay, -wA, halfD)
      const b0 = q(bx, by, -wB, -halfD),
        b1 = q(bx, by, wB, -halfD),
        b2 = q(bx, by, wB, halfD),
        b3 = q(bx, by, -wB, halfD)
      const F = [a0, a1, a2, a3],
        G = [b0, b1, b2, b3]
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4
        b.tri(F[i], F[j], G[j], {c: col})
        b.tri(F[i], G[j], G[i], {c: col})
      }
      if (capA) {
        b.tri(a0, a2, a1, {c: col})
        b.tri(a0, a3, a2, {c: col})
      }
      if (capB) {
        b.tri(b0, b1, b2, {c: col})
        b.tri(b0, b2, b3, {c: col})
      }
    }

    // 5. Two identical fronts (f = -1 south, f = +1 north)
    for (const f of [-1, 1]) {
      // Double-breasted lapels, center placket seam, belt buckle & two rows of brass buttons
      b.box(0.05, 1.32, 0.04, 0, 3.60, f * 0.365, {c: VISOR_DK})
      b.box(0.20, 0.14, 0.05, 0, 3.495, f * 0.375, {c: GOLD})
      b.box(0.10, 0.07, 0.056, 0, 3.495, f * 0.382, {c: VISOR_DK})
      for (const s of [-1, 1]) {
        // Folded lapel wing
        b.tri([0, 3.74, f * 0.372], [s * 0.38, 4.24, f * 0.365], [s * 0.16, 4.26, f * 0.368], {c: LAPEL})
        b.tri([0, 3.74, f * 0.372], [s * 0.16, 4.26, f * 0.368], [s * 0.38, 4.24, f * 0.365], {c: LAPEL})
        // Two rows of gleaming brass coat buttons (4 per side)
        for (let k = 0; k < 4; k++) {
          const by = 3.12 + k * 0.28 + (k >= 2 ? 0.14 : 0),
            bx = s * (0.21 + (k >= 2 ? 0.05 : 0))
          b.box(0.095, 0.095, 0.036, bx, by, f * 0.372, {c: GOLD, rz: PI / 4})
        }
      }

      // Unified heavy overhanging iron brow visor across BOTH lamps so they read as expressive eyes
      b.chamfer(1.06, 0.11, 0.20, 0, 4.74, f * 0.35, {c: [VISOR_DK, IRON], r: 0.025})
      b.box(1.08, 0.026, 0.04, 0, 4.71, f * 0.445, {c: GOLD})

      // Red and green signal eyes under the heavy brow (exact colors & order preserved)
      for (const [s, c] of [[-1, '#ff4a3a'], [1, '#8dff5a']]) {
        const ex = s * f * 0.265
        b.cyl(0.215, 0.12, ex, 4.56, f * 0.32, {c: VISOR_DK, n: 10, rx: PI / 2})
        b.ring(0.195, 0.025, ex, 4.56, f * 0.375, {c: GOLD, n: 10, m: 3})
        b.cyl(0.162, 0.05, ex, 4.555, f * 0.365, {c, n: 10, rx: PI / 2, glow: true})
        b.ball(0.042, ex - s * f * 0.045, 4.60, f * 0.395, {c: CREAM, detail: 0, glow: true})
      }

      // Sculpted chin guard / louvered railway mouth grille beneath the eyes
      b.box(0.54, 0.11, 0.11, 0, 4.39, f * 0.31, {c: [VISOR_DK, IRON]})
      for (const gy of [4.37, 4.415]) b.box(0.42, 0.018, 0.04, 0, gy, f * 0.365, {c: GOLD})

      // Cap peak (projecting curved brim) & brass winged-star conductor badge
      b.box(0.84, 0.05, 0.28, 0, 4.825, f * 0.38, {c: VISOR_DK, rx: f * 0.18})
      b.cyl(0.105, 0.03, 0, 4.99, f * 0.37, {c: GOLD, n: 8, rx: PI / 2})
      for (const s of [-1, 1]) b.box(0.13, 0.04, 0.022, s * 0.14, 4.99, f * 0.365, {c: GOLD, rz: s * 0.15})

      // Jointed signal arms: round shoulder plates -> upper arm -> outer elbow joint -> tapered striped blade -> gloved hand
      for (const s of [-1, 1]) {
        const p = [s * 0.96, 4.18],
          elbow = [s * 0.62, 3.74],
          wrist = [-s * 1.12, 3.10],
          z = f * (s * f > 0 ? 0.45 : 0.62)

        // Multi-tiered round bolted shoulder plate
        b.cyl(0.32, 0.14, p[0], p[1], z, {c: [VISOR_DK, IRON_LT], n: 10, rx: PI / 2})
        b.cyl(0.25, 0.17, p[0], p[1], z, {c: [STEEL2, STEEL], n: 10, rx: PI / 2})
        b.cyl(0.13, 0.21, p[0], p[1], z, {c: GOLD, n: 7, rx: PI / 2})

        // Upper arm segment (shoulder -> elbow)
        bladeSeg(p[0], p[1], elbow[0], elbow[1], 0.175, 0.16, z, 0.055, STRIPE_N, true, false)
        // Round jointed elbow pivot housing
        b.cyl(0.20, 0.15, elbow[0], elbow[1], z, {c: [VISOR_DK, IRON], n: 8, rx: PI / 2})
        b.cyl(0.088, 0.185, elbow[0], elbow[1], z, {c: GOLD, n: 6, rx: PI / 2})

        // Tapered striped semaphore blade (elbow -> wrist) in 6 clean alternating crimson/navy bands
        const N = 6,
          dx = wrist[0] - elbow[0],
          dy = wrist[1] - elbow[1],
          ang = Math.atan2(dy, dx)
        for (let i = 0; i < N; i++) {
          const t0 = i / N,
            t1 = (i + 1) / N,
            w0 = 0.15 + 0.068 * t0,
            w1 = 0.15 + 0.068 * t1
          bladeSeg(
            elbow[0] + dx * t0,
            elbow[1] + dy * t0,
            elbow[0] + dx * t1,
            elbow[1] + dy * t1,
            w0,
            w1,
            z,
            0.052,
            i % 2 ? STRIPE_R : STRIPE_N,
            false,
            i === N - 1,
          )
        }
        // Gloved end: gold-trimmed gauntlet cuff + broad railway signal-mitten hand with thumb
        const L = Math.hypot(dx, dy),
          ux = dx / L,
          uy = dy / L,
          px = -uy,
          py = ux
        b.box(0.11, 0.44, 0.14, wrist[0] + ux * 0.04, wrist[1] + uy * 0.04, z, {c: GOLD, rz: ang})
        bladeSeg(wrist[0] + ux * 0.08, wrist[1] + uy * 0.08, wrist[0] + ux * 0.35, wrist[1] + uy * 0.35, 0.21, 0.16, z, 0.068, GLOVE_DK, true, false)
        bladeSeg(wrist[0] + ux * 0.35, wrist[1] + uy * 0.35, wrist[0] + ux * 0.46, wrist[1] + uy * 0.46, 0.16, 0.09, z, 0.055, GLOVE_HI, false, true)
        const thDir = s > 0 ? -1 : 1
        b.box(0.18, 0.10, 0.11, wrist[0] + ux * 0.22 + px * thDir * 0.21, wrist[1] + uy * 0.22 + py * thDir * 0.21, z, {
          c: GLOVE_HI,
          rz: ang + thDir * 0.55,
        })
      }
    }

    // 6. Hanging railway lantern over the engine
    b.bar([[0, 3.0, 0], [0, 2.93, 0]], 0.032, {c: STEEL, n: 5})
    b.lathe([[0.21, 0], [0.14, 0.13], [0.045, 0.17]], 0, 2.79, 0, {c: [CAP_DK, CAP_HI], n: 8})
    b.ring(0.14, 0.018, 0, 2.77, 0, {c: GOLD, n: 8, m: 3, rx: PI / 2})
    b.ball(0.095, 0, 2.79, 0, {c: '#ffe39a', glow: true, detail: 0})
  })
}
// ---------- The plants to remember. Leaves and fruit are the land's own idea.
define('brushbloom_ink', b => {
  lean(b) // grows out of an ink bottle; every flower is a full brush
  b.chamfer(0.5, 0.44, 0.5, 0, 0.22, 0, {c: [INK, BLUE], r: 0.07})
  b.lathe([[0.15, 0.42], [0.13, 0.52], [0.18, 0.54], [0.18, 0.6], [0.12, 0.6]], 0, 0, 0, {c: [BLUE, '#5a68e8'], n: 10})
  b.box(0.3, 0.22, 0.02, 0, 0.22, -0.255, {c: PAPER})
  b.slab(star(0.07), 0.015, 0, 0.22, -0.27, {c: RED})
  for (const [i, [a, h, r]] of [[0, 1.95, 0.1], [1.5, 1.62, 0.34], [2.8, 1.42, 0.42], [4.1, 1.78, 0.3], [5.3, 1.3, 0.46]].entries()) {
    const x = r * cos(a),
      z = r * sin(a),
      c = [RED, TEAL, '#e0912c', BLUE, '#c23a7c'][i],
      p = [x, h, z]
    b.bar([[0, 0.55, 0], [x * 0.25, h * 0.55, z * 0.25], [x * 0.8, h * 0.86, z * 0.8], p], t => 0.026 - 0.01 * t, {
      c: ['#3a5a3c', '#8fbf5a'],
      n: 5,
      seg: 7,
    })
    b.cyl(0.05, 0.09, x, h + 0.03, z, {c: LANDS.paper.metal, n: 8})
    b.lathe([[0.045, 0], [0.1, 0.09], [0.11, 0.17], [0.06, 0.29], [0.002, 0.4]], x, h + 0.06, z, {c: [PAPER, c], n: 9})
    b.ball(0.035, x + 0.09, h + 0.02, z - 0.05, {c, detail: 0})
    for (const s of [-1, 1]) {
      const q = a + s * 1.1,
        y = h * (0.45 + 0.12 * s),
        bx = x * 0.3,
        bz = z * 0.3,
        e = [bx + 0.36 * cos(q), y + 0.2, bz + 0.36 * sin(q)],
        m = [bx + 0.2 * cos(q), y + 0.24, bz + 0.2 * sin(q)],
        w = [-0.07 * sin(q), 0, 0.07 * cos(q)]
      for (const k of [-1, 1]) {
        const o = [m[0] + k * w[0], m[1] - 0.06, m[2] + k * w[2]],
          g = {c: k > 0 ? '#5f9f58' : '#9fd070'}
        b.tri([bx, y, bz], m, o, g)
        b.tri(o, m, [bx, y, bz], g)
        b.tri(m, e, o, g)
        b.tri(o, e, m, g)
      }
    }
  }
})
define('dicebush_games', b => {
  lean(b) // grows in a throwing cup; its fruit come ripe with one to six
  b.lathe(
    [[0.001, 0], [0.2, 0], [0.27, 0.42], [0.3, 0.44], [0.3, 0.5], [0.24, 0.5], [0.22, 0.4]],
    0,
    0,
    0,
    {c: ['#4a1a68', '#a23ac0'], n: 12},
  )
  b.ring(0.29, 0.02, 0, 0.47, 0, {c: LANDS.midway.metal[0], n: 12, rx: PI / 2, m: 4})
  b.cyl(0.23, 0.02, 0, 0.42, 0, {c: '#2a1a22', n: 10})
  b.bar(
    [[0, 0.4, 0], [0.05, 0.75, 0.02], [-0.04, 1.1, 0], [0.02, 1.4, 0]],
    t => 0.05 - 0.02 * t,
    {c: ['#4a2a48', '#7a4a68'], n: 6, seg: 6},
  )
  const six = Array.from({length: 6}, (_, i) => [0.17 * cos((i * tau) / 6), 0.17 * sin((i * tau) / 6)])
  for (let i = 0; i < 14; i++) {
    const t = i * 2.4,
      y = 0.78 + 0.066 * i,
      r = 0.42 * (1.05 - 0.045 * i) * (i % 2 ? 1 : 0.75),
      x = r * cos(t),
      z = r * sin(t)
    b.bar([[0, y - 0.12, 0], [x, y, z]], 0.013, {c: '#6a3a5a', n: 4})
    b.cyl(0.19 - 0.004 * i, 0.03, x, y, z, {c: ['#168a78', '#5ff0b8'], n: 6, rx: 0.35 * sin(t), rz: -0.35 * cos(t)})
  }
  for (const [i, [a, y, r, c]] of [
    [0.5, 0.98, 0.44, '#ffc936'],
    [2.2, 1.18, 0.42, '#f0469c'],
    [3.6, 0.9, 0.46, '#fff0d0'],
    [4.7, 1.32, 0.34, '#5ff0e0'],
    [5.7, 1.12, 0.42, '#ff8a3c'],
    [1.3, 1.52, 0.12, '#c9ff4a'],
  ].entries()) {
    const x = r * cos(a),
      z = r * sin(a)
    b.at(x, y, z, a * 1.7, () => {
      b.chamfer(0.17, 0.17, 0.17, 0, 0, 0, {c: [mix(c, '#3a0a4c', 0.2), c], r: 0.025})
      b.bar([[0, 0.08, 0], [0, 0.18, 0]], 0.01, {c: '#6a3a5a', n: 4})
      for (const f of [0, PI / 2, PI])
        b.at(0, 0, 0, f, () => {
          for (const [u, v] of i % 2
            ? [[-0.04, -0.04], [0.04, 0.04]]
            : [[-0.04, -0.04], [0, 0], [0.04, 0.04]])
            b.cyl(0.017, 0.008, u, v, -0.086, {c: c === '#fff0d0' ? '#c2277a' : '#2a0f3d', n: 6, rx: PI / 2})
        })
    })
  }
})
define('pompalm_tumble', b => {
  lean(b) // a stem of stacking rings with a wool crown; soft down to the pot
  const C = ['#ff8f6a', '#ffc95a', '#7fcf9a', '#5fb8c8', '#a58ae0', '#f08ab8']
  b.lathe([[0.001, 0], [0.32, 0], [0.38, 0.1], [0.36, 0.24], [0.28, 0.3], [0.001, 0.3]], 0, 0, 0, {c: ['#7a5a48', '#c89a78'], n: 14})
  for (let i = 0; i < 6; i++)
    b.ring(0.235 - 0.022 * i, 0.085 - 0.005 * i, 0.02 * sin(i * 1.4), 0.37 + i * 0.155, 0.02 * cos(i * 1.9), {
      c: [mix(C[i], '#5a3a6a', 0.25), C[i]],
      n: 14,
      m: 7,
      rx: PI / 2,
    })
  b.bar([[0, 1.2, 0], [0.03, 1.5, 0], [0, 1.72, 0]], 0.06, {c: ['#c89a78', '#ffe0b0'], n: 7})
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7,
      R = 0.72,
      q = t => [R * t * cos(a), 1.72 + 0.34 * sin(t * 2.5) - 0.26 * t * t, R * t * sin(a)]
    b.bar([q(0), q(0.35), q(0.7), q(1)], t => 0.03 - 0.012 * t, {c: ['#4a9a6a', '#8fdc9c'], n: 5, seg: 6})
    for (let k = 1; k < 4; k++) {
      const p = q(k / 3)
      b.ball(0.075 + 0.03 * k, ...p, {c: [mix(C[(i + k) % 6], '#4a3a6a', 0.15), C[(i + k) % 6]], detail: 1})
    }
  }
  b.ball(0.17, 0, 1.86, 0, {c: ['#e0a040', '#ffe27a'], detail: 1})
})

export function buildSignalKeeper() {
  hero('Ink Arcade · the drop', 'shell0', drop)
  hero('Ink Arcade · type cabinet', 'shell0', typeCabinet)
  hero('Game Night · the big piece', 'shell0', piece)
  hero('Switchyard · the keeper', 'shell0', keeper)
  hero('Switchyard · the signal plate', 'shell0', plate)
  hero('Collectors · too big for the box', 'props1', b => {
    outgrown(b, -3.55, 54.15, PI + 0.3, true, 1.1)
    outgrown(b, -0.75, 79.4, PI, false)
  })
  // What the lit boxes give to belly, chin and floor. These feed the light field only and cost nothing to draw.
  for (const [x, y, z, p] of [[-3.8, 7.9, 55.05, 30], [-0.75, 7.7, 80.25, 26]]) {
    const l = new T.PointLight('#ffc27a', p, 5, 2)
    l.position.set(x, y, -z)
    l.name = 'Collectors · light from the box'
    ctx.group('night1').add(l)
  }
}
