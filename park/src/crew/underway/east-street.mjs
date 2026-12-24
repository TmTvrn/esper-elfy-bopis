// The east Underway: cart lane with workshop windows, the tide end, lagoon portholes and lift backs.
import {fit} from '../../style/walls.mjs'
import {CREAM, INK, E_, NAVY, BLUE, STEEL, STEEL2, ORANGE, POP, WARM, RED, WOOD2, WOOD, W_, rnd, RED2} from '../street-kit.mjs'
import {PI, sin, cos, geometry, solid, tau, mix, define} from '../../core/prop-kit.mjs'
import {board} from '../../style/signage.mjs'
import * as T from 'three'
import {V, ctx} from '../../core/scene-context.mjs'
import {every} from '../../core/clock.mjs'
import {since} from '../../motion/turn-of-the-tide.mjs'
import {liquid} from '../../render/water.mjs'
import {LANDS} from '../../core/lands.mjs'
import {crest} from '../../style/crests.mjs'

// ---- East street, x 34..40, z 18..42: cart lane and footpath, and three windows into the workshops behind the wall.
define(
  'lid_pair',
  b => {
    for (const s of [-1, 1])
      b.lathe([[0.37, 0], [0.345, 0.14], [0.22, 0.31], [0.001, 0.37]], s * 0.52, 0, 0, {c: ['#6b3f9a', '#8f5fc4'], n: 12})
  },
  {ground: false},
)
const TOP = [['tide', 'Tide Court'], ['midway', 'The Midway'], ['orchard', 'Orchard Trail']]
// ---- Where the tide runs out: last wave, wet sand, a net with its catch, and a boat the orchard's roots have claimed.
const vy = z => 3 + Math.pow(Math.max(0, 1 - Math.abs(z - 13.5) / 4.4), 0.7)
// ---- Lagoon plant: portholes. Behind the walls is the lagoon itself, and it is not empty.
const HOLES = [
  ...[-36.2, -33.2, -30.2, -18.6, -15.6, -12.6, -9.8].map(x => [x, 27.72, 0, 0.56, 1.32]),
  ...[19.9, 22.4, 24.9].map(z => [-37.82, z, E_, 0.86, 1.75]),
  ...[19.9, 22.4, 24.9].map(z => [-8.18, z, W_, 0.86, 1.75]),
]
// Bobblers: one continuous pure-gray swimming shape (body, rolled cap and sweeping bobble-tail joined),
// chunky angled airfoil paddles with crisp edges, and three expressive eyes set in a rounded brow band.
define(
  'swimmer',
  b => {
    const G0 = '#ffffff', // glints, sclera, luminous pearl tip
      G1 = '#eeeeee', // crown, dorsal highlight, paddle top
      G2 = '#d8d8d8', // main body
      G3 = '#bcbcbc', // rolled cap shade, paddle edge
      G4 = '#9a9a9a', // underside & crease shadow
      G5 = '#747474', // brow ridge overhang & deep gill recess
      G6 = '#242424', // dark brow visor recess & smile
      G7 = '#121212' // crisp pupils
    const outTri = (p, q, r, out, c) => {
      const ax = q[0] - p[0],
        ay = q[1] - p[1],
        az = -(q[2] - p[2]),
        bx = r[0] - p[0],
        by = r[1] - p[1],
        bz = -(r[2] - p[2])
      if ((ay * bz - az * by) * out[0] + (az * bx - ax * bz) * out[1] + (ax * by - ay * bx) * -out[2] >= 0) b.tri(p, q, r, {c})
      else b.tri(p, r, q, {c})
    }
    const quad = (p, q, r, s, out, c) => {
      outTri(p, q, r, out, c)
      outTri(p, r, s, out, c)
    }
    const loft = (rings, colFn, {capA, capB} = {}) => {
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
          quad(A[j], A[k], B[k], B[j], [mx, my, mz], colFn(i, j, m))
        }
      }
      if (capA) {
        const R = rings[0]
        for (let j = 0; j < m; j++) outTri(capA.p, R[(j + 1) % m], R[j], capA.out, capA.c)
      }
      if (capB) {
        const R = rings.at(-1)
        for (let j = 0; j < m; j++) outTri(capB.p, R[j], R[(j + 1) % m], capB.out, capB.c)
      }
    }

    // 1. One continuous sculpted swimming shape: ventral keel -> plump torso -> rolled cap rim -> dome -> tail root
    const N = 14
    const bodyProf = [
      // [y, rx, rz, xOff, zOff, c]
      [-0.275, 0.1, 0.062, -0.02, 0.0, G4],
      [-0.215, 0.22, 0.122, -0.01, 0.0, G3],
      [-0.1, 0.285, 0.162, 0.0, -0.005, G2],
      [0.035, 0.295, 0.172, 0.01, -0.008, G1],
      [0.135, 0.255, 0.148, 0.0, -0.004, G3], // soft tucked crease under cap
      [0.168, 0.308, 0.178, -0.005, 0.0, G2], // plump rolled cap lower swell
      [0.215, 0.298, 0.172, -0.01, 0.0, G1], // rolled cap upper swell
      [0.268, 0.195, 0.118, -0.022, 0.0, G1], // domed crown
      [0.312, 0.088, 0.062, -0.036, 0.0, G2], // seamless flared tail root
    ]
    const bodyRings = bodyProf.map(([y, rx, rz, xo, zo]) =>
      Array.from({length: N}, (_, j) => {
        const a = (tau * j) / N,
          sa = sin(a),
          ca = cos(a)
        return [xo + ca * rx, y, zo + sa * rz * (sa < 0 ? 1.06 : 0.95)]
      }),
    )
    loft(
      bodyRings,
      (seg, j, m) => {
        const c = bodyProf[seg][5],
          a = (tau * (j + 0.5)) / m
        if (seg === 1 && sin(a) < -0.2) return G2
        if (seg === 2 && sin(a) < -0.3) return G1
        if (seg === 4) return G4
        return c
      },
      {
        capA: {p: [-0.02, -0.3, 0], out: [0, -1, 0], c: G4},
        capB: {p: [-0.036, 0.325, 0], out: [0, 1, 0], c: G2},
      },
    )

    // Joined sweeping bobble-tail arching out of the cap crown into a smooth teardrop pearl
    const tailPts = [
      [-0.036, 0.295, 0, 0.08],
      [-0.068, 0.378, 0, 0.056],
      [-0.018, 0.452, 0, 0.044],
      [0.072, 0.456, 0, 0.036],
      [0.136, 0.414, 0, 0.028],
      [0.15, 0.376, 0, 0.022],
    ]
    const tailRings = tailPts.map(([tx, ty, tz, r], idx) => {
      const prev = tailPts[Math.max(0, idx - 1)],
        next = tailPts[Math.min(tailPts.length - 1, idx + 1)]
      const dx = next[0] - prev[0],
        dy = next[1] - prev[1],
        L = Math.hypot(dx, dy) || 1
      const nx = -dy / L,
        ny = dx / L
      return Array.from({length: 7}, (_, j) => {
        const a = (tau * j) / 7
        return [tx + nx * cos(a) * r, ty + ny * cos(a) * r, tz + sin(a) * r * 0.88]
      })
    })
    loft(tailRings, seg => (seg < 2 ? G2 : G1), {
      capB: {p: [0.154, 0.36, 0], out: [0.2, -1, 0], c: G0},
    })
    b.lathe([[0.001, -0.062], [0.048, -0.022], [0.044, 0.016], [0.02, 0.046], [0.001, 0.052]], 0.156, 0.355, 0, {c: G0, n: 8})

    // Subtle dorsal spine ridge along the back (+z) so the rear silhouette is equally finished
    for (let i = 0; i < 3; i++) {
      const y0 = 0.08 - i * 0.1,
        y1 = y0 - 0.08,
        z0 = 0.155 - i * 0.022,
        h = 0.045 - i * 0.008
      outTri([0, y0, z0], [0, y1, z0 - 0.01], [0, (y0 + y1) * 0.5, z0 + h], [1, 0, 0], G3)
      outTri([0, y0, z0], [0, (y0 + y1) * 0.5, z0 + h], [0, y1, z0 - 0.01], [-1, 0, 0], G2)
    }

    // 2. Rounded sculpted brow band with three expressive 3D eyes built to read clearly through thick glass
    const browX = [-0.215, -0.17, -0.075, 0.025, 0.125, 0.215, 0.245]
    const browHalf = [0.014, 0.046, 0.052, 0.054, 0.052, 0.044, 0.012]
    const faceZ = x => -0.184 * Math.sqrt(Math.max(0.16, 1 - (x / 0.305) ** 2)) - 0.012
    for (let i = 0; i < browX.length - 1; i++) {
      const x0 = browX[i],
        x1 = browX[i + 1],
        h0 = browHalf[i],
        h1 = browHalf[i + 1],
        z0 = faceZ(x0),
        z1 = faceZ(x1),
        cy = 0.042
      // Sculpted overhanging upper brow ridge
      quad([x0, cy + h0, z0 - 0.014], [x1, cy + h1, z1 - 0.014], [x1, cy + h1 + 0.028, z1 + 0.01], [x0, cy + h0 + 0.028, z0 + 0.01], [0, 0.3, -1], G3)
      quad([x0, cy + h0 - 0.008, z0 - 0.005], [x1, cy + h1 - 0.008, z1 - 0.005], [x1, cy + h1, z1 - 0.014], [x0, cy + h0, z0 - 0.014], [0, -0.7, -1], G5)
      // Recessed dark pill-shaped brow visor framing all three eyes
      quad([x0, cy - h0, z0 - 0.005], [x1, cy - h1, z1 - 0.005], [x1, cy + h1 - 0.006, z1 - 0.005], [x0, cy + h0 - 0.006, z0 - 0.005], [0, 0, -1], G6)
      // Soft lower cheek lip beneath the brow band
      quad([x0, cy - h0 - 0.018, z0 + 0.008], [x1, cy - h1 - 0.018, z1 + 0.008], [x1, cy - h1, z1 - 0.005], [x0, cy - h0, z0 - 0.005], [0, -0.4, -1], G3)
    }
    // Three protruding 3D eyes with white domed sclera, crisp dark pupil and bright catchlight glint
    const eyeDisc = (ex, ey, ez, r, c, n = 8) => {
      const mid = [ex, ey, ez]
      for (let i = 0; i < n; i++) {
        const a0 = (tau * i) / n,
          a1 = (tau * (i + 1)) / n
        outTri(mid, [ex + r * cos(a0), ey + r * sin(a0), ez], [ex + r * cos(a1), ey + r * sin(a1), ez], [0, 0, -1], c)
      }
    }
    for (const [ex, ey, r] of [[-0.11, 0.04, 0.043], [0.015, 0.046, 0.049], [0.14, 0.04, 0.042]]) {
      const ez = faceZ(ex) - 0.008
      b.cyl(r, 0.016, ex, ey, ez - 0.004, {c: G2, n: 8, rx: PI / 2, open: true})
      eyeDisc(ex, ey, ez - 0.013, r, G0, 8)
      eyeDisc(ex + 0.007, ey - 0.002, ez - 0.018, r * 0.55, G7, 7)
      eyeDisc(ex - 0.009, ey + 0.012, ez - 0.022, r * 0.25, G0, 5)
    }
    // Cheerful curved smile beneath the brow band
    const sm = [[-0.075, -0.07], [0.015, -0.102], [0.11, -0.072]]
    for (let i = 0; i < 2; i++) {
      const [x0, y0] = sm[i],
        [x1, y1] = sm[i + 1],
        z0 = faceZ(x0) - 0.002,
        z1 = faceZ(x1) - 0.002
      quad([x0, y0 - 0.019, z0], [x1, y1 - 0.019, z1], [x1, y1, z1], [x0, y0, z0], [0, 0, -1], G6)
    }

    // 3. Two chunky sculpted swimming paddles: real airfoil thickness, pitched forward so sunlit camber faces viewer
    for (const s of [-1, 1]) {
      const stations = [
        [s * 0.23, -0.02, 0.0, 0.125, 0.056, -0.42],
        [s * 0.34, -0.055, 0.012, 0.175, 0.048, -0.58],
        [s * 0.445, -0.105, 0.028, 0.155, 0.032, -0.68],
        [s * 0.51, -0.145, 0.042, 0.088, 0.016, -0.72],
      ]
      const pRings = stations.map(([px, py, pz, ch, th, ti]) => {
        const ct = cos(ti),
          st = sin(ti)
        const pt = (u, v) => [px, py + v * ct - u * st, pz + u * ct + v * st]
        return [
          pt(-ch * 0.5, th * 0.06), // sharp leading edge
          pt(-ch * 0.15, th * 0.62), // upper camber front
          pt(ch * 0.22, th * 0.5), // upper camber rear
          pt(ch * 0.52, -th * 0.04), // crisp trailing edge
          pt(ch * 0.18, -th * 0.44), // lower rear
          pt(-ch * 0.18, -th * 0.46), // lower front
        ]
      })
      loft(pRings, (seg, j) => (j === 0 || j === 1 ? G1 : j === 2 ? G2 : j === 3 ? G3 : G4), {
        capB: {p: [s * 0.535, -0.16, 0.048], out: [s, -0.4, 0.2], c: G2},
      })
    }

    // Subtle ventral gill pleats across lower belly
    for (let i = 0; i < 2; i++) {
      const y = -0.16 - i * 0.044,
        w = 0.125 - i * 0.028,
        z = -0.142 + i * 0.024
      quad([-w, y - 0.01, z], [w, y - 0.01, z], [w, y + 0.008, z], [-w, y + 0.008, z], [0, -0.3, -1], G4)
    }
  },
  {ground: false},
)

export function buildEastStreet({level = 'B', y = 0, names = TOP}) {
  fit(
    'east|street',
    b => {
      b.box(2.5, 0.012, 23.6, 35.95, 0.012, 30, {c: '#3d4666'})
      b.box(1.95, 0.014, 23.6, 38.3, 0.014, 30, {c: '#a99a96'})
      for (let i = 0; i < 12; i++) b.box(0.09, 0.006, 1.0, 35.95, 0.022, 19.2 + i * 2, {c: CREAM})
      for (const x of [34.74, 37.16]) b.box(0.09, 0.006, 23.6, x, 0.022, 30, {c: '#ffc93f'})
      for (let i = 0; i < 30; i++) b.box(0.16, 0.07, 0.76, 37.28, 0.04, 18.6 + i * 0.79, {c: i % 2 ? '#ffc93f' : INK})
      for (let i = 0; i < 6; i++) {
        const z = 20.4 + i * 4
        for (const s of [-1, 1]) {
          b.cyl(0.085, 0.006, 38.3 + s * 0.14, 0.024, z + s * 0.16, {c: '#7a6a72', n: 7, s: [0.8, 1, 1.6]})
          for (let k = -1; k < 2; k++) b.cyl(0.03, 0.006, 38.3 + s * 0.14 + k * 0.05, 0.024, z + s * 0.16 + 0.17, {c: '#7a6a72', n: 5})
        }
      }
      for (const [z, s] of [[23, 1], [31, 1], [37, 1]])
        for (const q of [0])
          b.slab(
            [[0, 0.5], [0.24, 0.05], [0.08, 0.05], [0.08, -0.5], [-0.08, -0.5], [-0.08, 0.05], [-0.24, 0.05]],
            0.006,
            35.35 + q,
            0.024,
            z,
            {c: CREAM, rx: -PI / 2},
          )
      // lines of pennants under the pipes
      for (let i = 0; i < 7; i++) {
        const z = 19.8 + i * 3.4,
          ks = Object.values(LANDS)
        b.bar([[34.1, 3.42, z], [37, 3.12, z + 0.15], [39.9, 3.42, z]], 0.012, {c: INK, n: 3, seg: 6})
        for (let k = 1; k < 12; k++) {
          const t = k / 12,
            x = 34.1 + 5.8 * t,
            h = 3.42 - 0.3 * 4 * t * (1 - t)
          for (const s of [1, -1])
            b.tri(
              [x - s * 0.17, h, z + 0.15 * 4 * t * (1 - t)],
              [x + s * 0.17, h, z + 0.15 * 4 * t * (1 - t)],
              [x, h - 0.34, z + 0.15 * 4 * t * (1 - t)],
              {c: ks[(i * 5 + k) % 12].wall[2]},
            )
        }
      }
      const bay = (z, w, name, back, fn) =>
        b.at(34.24, 0, z, E_, () => {
          b.box(w, 2.75, 0.04, 0, 1.5, 0, {c: back})
          for (const s of [-1, 1]) b.box(0.2, 3.0, 0.62, s * (w / 2 + 0.1), 1.5, -0.28, {c: [INK, NAVY], bevel: 0.04})
          b.box(w + 0.5, 0.34, 0.74, 0, 3.02, -0.32, {c: [NAVY, BLUE], bevel: 0.05})
          b.box(w + 0.5, 0.06, 0.78, 0, 2.83, -0.33, {c: '#ffc93f'})
          b.box(w - 0.2, 0.035, 0.1, 0, 2.79, -0.2, {c: '#fff0c8', glow: true})
          fn(w)
        })
      const sill = (w, c) => {
        b.box(w, 0.62, 0.56, 0, 0.31, -0.28, {c})
        b.box(w + 0.06, 0.07, 0.68, 0, 0.65, -0.32, {c: '#ffc93f'})
      }
      // float garage: the shutter is half up because something inside sleeps with its nose out
      bay(24, 4.8, 'float', ['#170f24', '#3a2350'], w => {
        for (let i = 0; i < 5; i++) b.box(w, 0.17, 0.1, 0, 2.66 - i * 0.18, -0.5, {c: i % 2 ? STEEL : STEEL2})
        b.box(w, 0.1, 0.14, 0, 1.8, -0.52, {c: '#ffc93f'})
        b.ball(1.15, 0, 0.62, -0.02, {c: ['#5a2f8a', '#a878dc'], detail: 2, s: [1.35, 0.82, 0.5]})
        b.ball(0.62, 0, 0.38, -0.52, {c: ['#7a4ab0', '#c49af0'], detail: 2, s: [1.35, 0.62, 0.55]})
        for (const s of [-1, 1]) {
          b.ball(0.075, s * 0.22, 0.52, -0.84, {c: INK, detail: 1})
          b.ball(0.31, s * 0.52, 1.06, -0.46, {c: '#ffe27a', detail: 1})
          b.box(0.07, 0.36, 0.03, s * 0.52, 1.06, -0.76, {c: INK})
          b.slab([[0, 0], [0.42, 0.5], [0.16, 0.62], [-0.1, 0.2]], 0.12, s * 1.1, 1.16, -0.2, {c: ORANGE,...(s < 0 ? {ry: PI} : {})})
        }
        for (let k = 0; k < 5; k++)
          b.slab(
            [[-0.13, 0], [0.13, 0], [0, 0.42 - 0.05 * Math.abs(k - 2)]],
            0.08,
            (k - 2) * 0.3,
            1.42 - 0.05 * Math.abs(k - 2),
            -0.3,
            {c: [POP, ORANGE, '#ff7583', ORANGE, POP][k]},
          )
        for (let k = 0; k < 9; k++)
          b.ball(0.055, -0.8 + k * 0.2, 0.17 + 0.05 * Math.abs(k - 4) * 0.5, -0.78 + 0.02 * Math.abs(k - 4), {c: WARM, glow: true, gem: 1})
        b.box(1.0, 0.1, 0.4, -1.85, 0.06, -0.3, {c: INK})
        b.cyl(0.3, 0.16, -1.85, 0.36, -0.3, {c: INK, rx: PI / 2, n: 14})
        b.cyl(0.17, 0.18, -1.85, 0.36, -0.3, {c: POP, rx: PI / 2, n: 8})
        for (const [u, c] of [[1.75, RED], [2.1, '#4cb6b0']])
          b.lathe([[0.16, 0], [0.17, 0.42], [0.05, 0.5]], u, 0.02, -0.34, {c, n: 9})
      })
      // scenery paint shop
      bay(30, 4.0, 'paint', ['#2a3f66', '#ff9a7a'], w => {
        sill(w, [WOOD2, WOOD])
        b.cyl(0.42, 0.04, -1.1, 1.95, -0.05, {c: '#ffe3a0', rx: PI / 2, n: 18})
        b.slab(
          [[-2, 0], [-1.6, 0.5], [-1.1, 0.25], [-0.5, 0.8], [0.1, 0.35], [0.7, 0.6], [1.2, 0.2], [2, 0.5], [2, -0.6], [-2, -0.6]],
          0.05,
          0,
          1.3,
          -0.06,
          {c: ['#4a3f86', '#8b5aa8']},
        )
        b.slab(
          [[-2, 0.1], [-1, 0.35], [0.2, 0.05], [1.3, 0.3], [2, 0.1], [2, -0.5], [-2, -0.5]],
          0.05,
          0,
          1.1,
          -0.1,
          {c: ['#1f6a6f', '#4cb6b0']},
        )
        for (let i = 0; i < 9; i++) {
          const u = -1.75 + i * 0.43,
            c = ['#ff7583', POP, '#4cb6b0', '#8b6fd6', ORANGE, '#86c95d'][i % 6],
            h = 0.18 + 0.07 * (i % 3)
          b.cyl(0.14, h, u, 0.69 + h / 2, -0.38, {c: STEEL, n: 10})
          b.cyl(0.145, 0.04, u, 0.69 + h, -0.38, {c, n: 10})
          b.box(0.05, 0.12, 0.02, u + 0.05, 0.62 + h, -0.53, {c})
        }
        for (const [u, a] of [[-0.4, 0.3], [1.1, -0.35]]) {
          b.box(0.05, 1.0, 0.05, u, 1.35, -0.42, {c: WOOD, rz: a})
          b.box(0.2, 0.16, 0.07, u - sin(a) * 0.55, 1.35 + cos(a) * 0.55, -0.42, {c: STEEL2, rz: a})
          b.box(0.2, 0.18, 0.06, u - sin(a) * 0.7, 1.35 + cos(a) * 0.7, -0.42, {c: u < 0 ? '#ff7583' : POP, rz: a})
        }
      })
      // seed store
      bay(36, 2.9, 'seed', ['#3a2a22', '#6b4a34'], w => {
        sill(w, [WOOD2, WOOD])
        for (let r = 0; r < 5; r++)
          for (let k = 0; k < 6; k++) {
            const u = -1.18 + k * 0.47,
              h = 0.92 + r * 0.37
            b.box(0.43, 0.33, 0.12, u, h, -0.05, {c: [WOOD2, (r + k) % 2 ? WOOD : '#d6a068']})
            const c = ['#ff9ac0', '#86c95d', POP, '#8b6fd6', '#7ef3ff'][(r * 2 + k) % 5]
            b.ball(0.085, u, h + 0.01, -0.13, {c, gem: 1, s: [0.6, 1, 0.4]})
          }
        for (let k = 0; k < 4; k++) {
          b.lathe([[0.13, 0], [0.14, 0.3], [0.09, 0.38]], -0.95 + k * 0.62, 0.69, -0.4, {c: '#c9f0e4', n: 9})
          b.ball(0.09, -0.95 + k * 0.62, 0.84, -0.4, {c: ['#ffb845', '#a6f58a', '#ff9ac0', '#7ef3ff'][k], glow: true, detail: 0})
        }
      })
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  for (const [z, w, t] of [[24, 3.6, 'Float parking · asleep'], [30, 3.2, 'Scenery paint'], [36, 2.4, 'Seed store']])
    board({
      key: 'bay' + t[0] + t[1],
      level,
      x: 34.24,
      y,
      z,
      ang: E_,
      p: {x: z === 24 ? 0.5 : 0, y: 3.02, w, h: 0.25, z: -0.76},
      bg: '#26364e',
      px: 200,
      draw: (g, W, H, L) => L(g, t, W / 2, H / 2, H * 0.72, W * 0.96, '#fff4da', '#26364e', '#26364e'),
    })
  // what is upstairs, on the wall by the benches
  names.forEach(([k, t], i) => {
    const z = 28.15 + i * 1.85
    fit(
      'east|up' + k,
      b => {
        b.box(1.72, 1.5, 0.06, 0, 1.85, 0, {c: [LANDS[k].wall[0], LANDS[k].wall[1]], bevel: 0.02})
        b.box(1.78, 0.07, 0.1, 0, 2.62, -0.01, {c: LANDS[k].metal[0]})
        b.box(1.78, 0.07, 0.1, 0, 1.08, -0.01, {c: LANDS[k].metal[0]})
        b.cyl(0.42, 0.05, 0, 2.08, -0.05, {c: LANDS[k].wall[2], rx: PI / 2, n: 18})
        b.ring(0.43, 0.035, 0, 2.08, -0.07, {c: LANDS[k].metal[0], n: 18})
        b.at(0, 2.0, -0.09, 0, () => crest(b, k, 0, 0, 0, 1.25))
      },
      'under',
      level,
      39.74,
      y,
      z,
      W_,
      false,
    )
    board({
      key: 'up' + k,
      level,
      x: 39.74,
      y,
      z,
      ang: W_,
      p: {x: 0, y: 1.33, w: 1.6, h: 0.36, z: -0.04},
      bg: LANDS[k].wall[0],
      px: 260,
      draw: (g, W, H, L) => {
        L(g, t, W / 2, H * 0.32, H * 0.46, W * 0.94, '#fff4da', LANDS[k].wall[0], LANDS[k].wall[0])
        L(g, ['ground floor', 'one up', 'two up'][i], W / 2, H * 0.78, H * 0.3, W * 0.9, LANDS[k].glow, LANDS[k].wall[0], LANDS[k].wall[0])
      },
    })
  })
  // the sleeper opens one eye when nobody expects it
  const g = geometry('lid_pair'),
    m = new T.Mesh(g.solid, solid)
  m.name = 'sleeper'
  m.userData.plan = true
  m.position.copy(V(34.24 + 0.44, y + 1.06, 24))
  m.rotation.y = E_
  ctx.group('walls' + level).add(m)
  every(t => {
    const q = t % 19,
      s = since(34, 24),
      wake = s < 0 || s > 13 ? 0 : Math.min(1, s * 1.4, (13 - s) * 0.8),
      o = Math.max(q < 1.6 ? 0.72 * sin((q / 1.6) * PI) : 0, wake * (s > 5 && s < 5.35 ? 0.2 : 0.98))
    m.rotation.x = 0
    m.scale.set(1, 1 - o, 1)
    m.position.y = y + 1.06 + 0.17 * o
  })(3)
}

export function buildTideEnd({level = 'B', y = 0}) {
  // everything up here hangs from the inside of the pointed vault, so each strip follows its slope
  const N = 22,
    zs = Array.from({length: N + 1}, (_, j) => 9.5 + (j * 8) / N),
    wav = (x, a) => z => x + 0.7 * sin(z * 1.3 + a) + 0.3 * sin(z * 3.1 + a)
  {
    const e = wav(8.2, 0.4),
      p = [],
      q = [],
      ed = [],
      sp = [],
      at = (x, z, k) => {
        const o = V(x, y + vy(z) - 0.1, z)
        p.push(o.x, o.y, o.z)
        q.push(x, z)
        ed.push(k)
        sp.push(0.3)
      }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < 6; i++) {
        const X = (z, k) => 2 + ((e(z) - 2) * k) / 6,
          a = zs[j],
          c = zs[j + 1],
          E = k => k / 6
        for (const [z, k] of [[a, i], [a, i + 1], [c, i + 1], [a, i], [c, i + 1], [c, i]])
          at(X(z, k), z, E(k) > 0.9 ? 1 : 0.1)
      }
    const G = new T.BufferGeometry()
    G.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    G.setAttribute('uv', new T.Float32BufferAttribute(q, 2))
    G.setAttribute('edge', new T.Float32BufferAttribute(ed, 1))
    G.setAttribute('speed', new T.Float32BufferAttribute(sp, 1))
    G.computeVertexNormals()
    const m = new T.Mesh(G, liquid('tide'))
    m.name = 'water'
    m.userData.plan = true
    ctx.group('water' + level).add(m)
  }
  fit(
    'tide|end',
    b => {
      const S = ['#a87a55', '#d6a874', '#f0cd98'],
        quad = (x0, x1, z0, z1, h, c) => {
          const P = [[x0(z0), vy(z0) - h, z0], [x1(z0), vy(z0) - h, z0], [x1(z1), vy(z1) - h, z1], [x0(z1), vy(z1) - h, z1]]
          b.tri(P[0], P[1], P[2], {c})
          b.tri(P[0], P[2], P[3], {c})
          b.tri(P[2], P[1], P[0], {c})
          b.tri(P[3], P[2], P[0], {c})
        }
      const L = [
        [wav(8.0, 0.4), wav(8.5, 0.4), 0.13, CREAM],
        [wav(8.4, 0.4), wav(10.6, 1.4), 0.09, S[0]],
        [wav(10.4, 1.4), wav(12.9, 2.7), 0.075, S[1]],
        [wav(12.7, 2.7), wav(15.2, 4), 0.06, S[2]],
      ]
      for (const [a, c, h, k] of L) for (let j = 0; j < N; j++) quad(a, c, zs[j], zs[j + 1], h, k)
      for (let i = 0; i < 34; i++) {
        const x = 9 + 5.4 * rnd(i),
          z = 10 + 7 * rnd(i * 3 + 1),
          H = vy(z) - 0.12,
          k = i % 4
        if (k === 0)
          b.slab(
            Array.from({length: 10}, (_, j) => {
              const r = j % 2 ? 0.08 : 0.24
              return [r * cos((j * PI) / 5 + i), r * sin((j * PI) / 5 + i)]
            }),
            0.05,
            x,
            H,
            z,
            {c: [ORANGE, '#ff7f9f', POP][i % 3], rx: PI / 2},
          )
        else if (k === 1)
          b.lathe([[0.001, -0.14], [0.15, 0.02], [0.13, 0.06]], x, H, z, {c: ['#ffe0d0', '#f2b8c8'][i % 2], n: 9})
        else if (k === 2) b.ball(0.12 + 0.08 * rnd(i + 2), x, H, z, {c: ['#7a6a72', '#a59aa0'][i % 2], detail: 0, s: [1, 0.5, 1]})
        else
          for (let j = 0; j < 4; j++)
            b.bar(
              [[x + 0.05 * j, H + 0.05, z], [x + 0.06 * j + 0.03, H - 0.16, z + 0.03], [x + 0.08 * j, H - 0.34 - 0.05 * j, z]],
              0.02,
              {c: '#2f7a5c', n: 4},
            )
      }
      // ripple marks along the slope
      for (let i = 0; i < 9; i++) {
        const x = 9.6 + i * 0.55
        b.bar(
          Array.from({length: 12}, (_, j) => {
            const z = 10 + j * 0.62
            return [x + 0.16 * sin(j * 1.7 + i), vy(z) - 0.1, z]
          }),
          0.02,
          {c: S[0], n: 3, seg: 14},
        )
      }
      // the net
      const nx = i => 16 + i * 0.62,
        nz = j => 10.6 + j * 1.05,
        nh = (i, j) => vy(nz(j)) - 0.16 - 0.3 * sin((PI * i) / 8) * sin((PI * j) / 5)
      for (let j = 0; j < 6; j++)
        b.bar(
          Array.from({length: 9}, (_, i) => [nx(i), nh(i, j), nz(j)]),
          0.02,
          {c: '#e8d9b8', n: 3, smooth: false},
        )
      for (let i = 0; i < 9; i++)
        b.bar(
          Array.from({length: 6}, (_, j) => [nx(i), nh(i, j), nz(j)]),
          0.02,
          {c: '#e8d9b8', n: 3, smooth: false},
        )
      for (let i = 0; i < 9; i += 2)
        for (const j of [0, 5]) b.ball(0.14, nx(i), nh(i, j) - 0.06, nz(j), {c: i % 4 ? ORANGE : CREAM, detail: 1})
      for (const [u, v, c] of [[18, 11.6, '#7ef3ff'], [19.2, 14.9, '#ff9ac0'], [17.4, 15.2, POP], [18.6, 12.6, '#a6f58a']]) {
        const h = vy(v) - 0.5
        b.ball(0.16, u, h, v, {c, glow: true, detail: 1, s: [1.3, 0.8, 0.8]})
        for (const f of [0, 1]) {
          const P = [[u - 0.16, h, v], [u - 0.38, h + 0.13, v], [u - 0.38, h - 0.13, v]]
          b.tri(...(f ? P : P.reverse()), {c})
        }
      }
      // the island's red box holds a hose and a bell
      b.at(18, 0.26, 15.2, 0, () => {
        b.box(1.26, 0.08, 0.7, 0, 1.28, 0.34, {c: [RED2, RED], bevel: 0.02})
        b.box(1.0, 0.9, 0.05, 0, 0.68, -0.02, {c: RED2, bevel: 0.02})
        for (let k = 0; k < 3; k++) b.ring(0.34 - k * 0.09, 0.045, -0.12, 0.68, -0.09, {c: k % 2 ? '#e8d9b8' : '#d9c49a', n: 16, m: 4})
        b.cyl(0.08, 0.1, -0.12, 0.68, -0.09, {c: '#e0a040', rx: PI / 2, n: 9})
        b.box(0.09, 0.34, 0.06, 0.38, 0.66, -0.08, {c: STEEL})
        b.ball(0.13, 0, 1.42, 0.34, {c: '#ff8a5a', glow: true, detail: 1})
      })
      // the boat, seen from underneath
      b.at(26.2, 3.3, 11.7, 0.12, () => {
        b.ball(1, 0, 0, 0, {c: ['#c4433f', '#fff0dc'], detail: 2, s: [2.4, 0.56, 0.82]})
        b.box(3.6, 0.16, 0.09, 0, -0.52, 0, {c: [WOOD2, WOOD]})
        for (const q of [-0.34, -0.12, 0.12])
          b.ring(1, 0.018, 0, q, 0, {
            c: '#7a2a28',
            rx: PI / 2,
            n: 26,
            m: 3,
            s: [2.4 * Math.sqrt(1 - (q / 0.56) ** 2), 0.82 * Math.sqrt(1 - (q / 0.56) ** 2), 1],
          })
        b.slab([[0, 0], [0.42, 0.04], [0.36, -0.5], [0.06, -0.42]], 0.06, -2.42, 0.1, 0, {c: WOOD})
        for (const s of [-1, 1]) {
          b.bar([[-0.4, 0.1, s * 0.7], [0.7, -0.28, s * 1.15]], 0.03, {c: WOOD, n: 5})
          b.box(0.5, 0.05, 0.2, 0.95, -0.36, s * 1.24, {c: POP, ry: s * -0.38, rz: -0.32})
        }
        b.ball(0.1, 1.7, -0.3, 0.2, {c: '#a59aa0', detail: 0})
        b.ball(0.13, 1.45, -0.38, 0.12, {c: '#8d8088', detail: 0})
      })
      b.bar([[27.4, 3.7, 12.6], [27.5, 3.2, 12.7], [27.45, 2.98, 12.7]], 0.02, {c: '#e8d9b8', n: 4})
      b.at(27.45, 2.75, 12.7, 0.3, () => {
        b.box(0.06, 0.5, 0.06, 0, 0.0, 0, {c: STEEL2})
        b.bar([[-0.22, -0.08, 0], [-0.12, -0.25, 0], [0, -0.29, 0], [0.12, -0.25, 0], [0.22, -0.08, 0]], 0.035, {c: STEEL2, n: 5})
        b.box(0.3, 0.05, 0.05, 0, 0.17, 0, {c: STEEL2})
      })
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
}

export function buildLagoonPortholes({level = 'B', y = 0}) {
  const p = [],
    q = [],
    e = [],
    s = []
  fit(
    'pg|ports',
    b =>
      HOLES.forEach(([x, z, a, r, h], i) =>
        b.at(x, h, z, a, () => {
          b.cyl(r + 0.2, 0.1, 0, 0, -0.02, {c: [INK, '#4a6478'], rx: PI / 2, n: 20})
          b.ring(r + 0.06, 0.085, 0, 0, -0.09, {c: '#ffb845', n: 20, m: 4})
          b.ring(r - 0.05, 0.02, 0, 0, -0.12, {c: '#a6fff2', glow: true, n: 20, m: 3})
          for (let k = 0; k < 8; k++) {
            const t = (k * PI) / 4
            b.ball(0.045, (r + 0.14) * cos(t), (r + 0.14) * sin(t), -0.08, {c: STEEL, gem: true})
          }
          if (r > 0.7) {
            b.cyl(0.05, 1.5, r + 0.42, -0.1, -0.12, {c: '#1fd6c4', glow: true, n: 8})
            for (const w of [-0.86, 0.66]) b.box(0.22, 0.1, 0.2, r + 0.42, w, -0.1, {c: '#ffb845'})
            for (let k = 0; k < 6; k++) b.box(0.1, 0.02, 0.02, r + 0.56, -0.7 + k * 0.24, -0.12, {c: CREAM})
          }
        }),
      ),
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  for (const [x, z, a, r, h] of HOLES) {
    const n = 20,
      c = cos(a),
      d = sin(a),
      at = (u, w) => {
        // same turn as the kit: front is local -z
        const lx = u * r,
          ly = w * r,
          lz = -0.075,
          o = V(x, y + h, z)
        p.push(o.x + lx * c - lz * d * 1, o.y + ly, o.z - lx * d - lz * c)
        q.push(lx + x, ly + z)
        e.push(Math.hypot(u, w) > 0.9 ? 0.5 : 0.2)
        s.push(0.12)
      }
    for (let k = 0; k < n; k++) {
      at(0, 0)
      at(cos((k * tau) / n), sin((k * tau) / n))
      at(cos(((k + 1) * tau) / n), sin(((k + 1) * tau) / n))
    }
  }
  const G = new T.BufferGeometry()
  G.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  G.setAttribute('uv', new T.Float32BufferAttribute(q, 2))
  G.setAttribute('edge', new T.Float32BufferAttribute(e, 1))
  G.setAttribute('speed', new T.Float32BufferAttribute(s, 1))
  G.computeVertexNormals()
  const m = new T.Mesh(G, liquid('lagoon'))
  m.name = 'water'
  m.userData.plan = true
  ctx.group('water' + level).add(m)
  const im = new T.InstancedMesh(geometry('swimmer').solid, solid, HOLES.length),
    o = new T.Object3D(),
    col = new T.Color()
  im.name = 'swimmers'
  im.userData.plan = true
  im.frustumCulled = false
  ctx.group('walls' + level).add(im)
  HOLES.forEach((_, i) => im.setColorAt(i, col.set(['#ff9a52', '#ffd54a', '#ff7f9f', '#b48cff', '#fff0c8'][i % 5])))
  every(t => {
    HOLES.forEach(([x, z, a, r, h], i) => {
      const T0 = 9 + (i % 4) * 2.3,
        k = (((t + i * 3.7) % T0) / T0) * 2,
        dir = k < 1 ? 1 : -1,
        u = (k < 1 ? k : 2 - k) * 2 - 1,
        g = Math.sqrt(Math.max(0, 1 - u * u)),
        sz = r * 0.78 * Math.min(1, g * 1.25),
        lx = u * r * 0.8,
        ly = r * 0.24 * sin(t * 0.5 + i)
      const f = V(x, y + h, z)
      o.position.set(f.x + lx * cos(a) + 0.16 * sin(a), f.y + ly, f.z - lx * sin(a) + 0.16 * cos(a))
      o.rotation.set(0, a, 0.12 * sin(t * 1.3 + i))
      o.scale.set(dir * sz + 1e-4, sz + 1e-4, Math.max(0.2, sz))
      o.updateMatrix()
      im.setMatrixAt(i, o.matrix)
    })
    im.instanceMatrix.needsUpdate = true
  })(0)
}

// ---- Backs of the dock lifts on the lower floor, and the end of the Seed Spur.
export function buildLiftBacks({level = 'B', y = 0}) {
  const face = (x, z, a, w, k) =>
    fit(
      'lb|' + k,
      b => {
        b.box(w, 3.3, 0.08, 0, 1.68, 0, {
          c: [['#26364e', '#3f6a86'], ['#3a2a22', '#8a5b3a'], ['#1f4a4f', '#2f8a86'], ['#4a2347', '#a8446a']][k],
        })
        for (const s of [-1, 1]) b.box(0.2, 3.4, 0.24, s * (w / 2 - 0.1), 1.7, -0.06, {c: [INK, NAVY], bevel: 0.03})
        b.box(w, 0.2, 0.3, 0, 3.36, -0.08, {c: '#ffc93f', bevel: 0.04})
        b.box(w - 0.5, 0.04, 0.06, 0, 3.18, -0.12, {c: WARM, glow: true})
        if (k === 0) {
          for (let r = 0; r < 3; r++) {
            b.box(w - 0.5, 0.07, 0.44, 0, 0.42 + r * 0.62, -0.2, {c: STEEL2})
            for (let i = 0; i < 4; i++) {
              const u = -w / 2 + 0.68 + i * 0.68
              b.box(0.5, 0.42, 0.36, u, 0.68 + r * 0.62, -0.22, {c: [INK, ['#ffb52e', '#4cb6b0'][(i + r) % 2]], bevel: 0.03})
              b.box(0.3, 0.06, 0.02, u, 0.76 + r * 0.62, -0.41, {c: (i * 3 + r) % 4 ? '#7dff9a' : '#ff9a52', glow: true})
              for (const s of [-1, 1]) b.cyl(0.03, 0.06, u + s * 0.12, 0.92 + r * 0.62, -0.22, {c: STEEL, n: 6})
            }
          }
          b.bar([[-1.2, 2.3, -0.12], [-0.5, 2.7, -0.14], [0.4, 2.45, -0.12], [1.2, 2.75, -0.12]], 0.035, {c: RED, n: 5})
          b.slab([[0.1, 0.4], [-0.18, -0.05], [0, -0.05], [-0.1, -0.4], [0.2, 0.08], [0.02, 0.08]], 0.05, 0, 2.72, -0.1, {c: POP})
        } else if (k === 1) {
          for (let i = 0; i < 6; i++) {
            const u = -w / 2 + 0.6 + i * 0.45,
              c = [ORANGE, POP, '#4cb6b0'][i % 3]
            b.box(0.36, 0.9, 0.02, u, 2.25, -0.05, {c: '#c79a66'})
            if (i % 3 === 0) {
              b.box(0.07, 0.6, 0.05, u, 2.15, -0.1, {c: WOOD})
              b.box(0.28, 0.14, 0.1, u, 2.5, -0.1, {c: STEEL})
            } else if (i % 3 === 1) {
              b.box(0.06, 0.75, 0.04, u, 2.22, -0.1, {c: STEEL})
              b.ring(0.1, 0.03, u, 2.58, -0.1, {c: STEEL, n: 9, m: 4})
            } else {
              b.cyl(0.13, 0.1, u, 2.4, -0.12, {c, rx: PI / 2, n: 12})
              b.box(0.09, 0.5, 0.05, u, 2.1, -0.1, {c})
            }
          }
          b.box(w - 0.5, 0.08, 0.62, 0, 0.95, -0.3, {c: [WOOD2, WOOD]})
          for (const s of [-1, 1]) b.box(0.1, 0.9, 0.5, s * (w / 2 - 0.4), 0.46, -0.28, {c: NAVY})
          for (let i = 0; i < 5; i++)
            b.box(0.42, 0.3, 0.4, -1.0 + i * 0.5, 1.14, -0.28, {c: [INK, [ORANGE, '#4cb6b0', POP, '#8b6fd6', '#86c95d'][i]], bevel: 0.03})
        } else {
          for (let i = 0; i < 5; i++)
            b.slab(
              [[-w / 2 + 0.3, 0], [w / 2 - 0.3, 0], [w / 2 - 0.3, 0.16], [-w / 2 + 0.3, 0.16]],
              0.03,
              0,
              0.5 + i * 0.5,
              -0.05,
              {c: mix(k === 2 ? '#1f6a6f' : '#6e2544', CREAM, i * 0.12)},
            )
          b.slab(
            [[-0.42, -0.5], [0.42, -0.5], [0.42, 0.1], [0.75, 0.1], [0, 0.95], [-0.75, 0.1], [-0.42, 0.1]],
            0.07,
            0,
            1.6,
            -0.08,
            {c: POP},
          )
          b.slab(
            [[-0.3, -0.4], [0.3, -0.4], [0.3, 0.2], [0.48, 0.2], [0, 0.72], [-0.48, 0.2], [-0.3, 0.2]],
            0.08,
            0,
            1.6,
            -0.1,
            {c: ORANGE},
          )
        }
      },
      'under',
      level,
      x,
      y,
      z,
      a,
      false,
    )
  face(-50.1, 59.92, PI, 3.3, 0)
  face(-46.3, 59.92, PI, 3.3, 1)
  face(-44.5, 58, E_, 3.4, 2)
  face(-51.9, 58, W_, 3.4, 3)
  face(-38.28, 14.5, W_, 2.8, 3)
  face(35.28, 13.5, E_, 2.8, 2)
}
