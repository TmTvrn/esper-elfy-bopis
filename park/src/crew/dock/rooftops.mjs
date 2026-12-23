// The freight dock from above. The train runs past it at roof height, so its tops are part of the ride: painted berth numbers
// on the canopy, a mossy low roof under the rail, a ring-toss court beside the hatch and a hoarding the crew painted for guests.
import {fit} from '../../style/walls.mjs'
import {mix, place, PI, tau, sin, cos, WEST} from '../../core/prop-kit.mjs'
import {board} from '../../style/signage.mjs'
import {crowd} from '../../people/travellers.mjs'
import {SEG, BAR} from '../south-front.mjs'
import {randomAt} from '../../core/random.mjs'
import {addStillModel, addMovingModel, addInstancedModel} from '../../core/place-model.mjs'
const NAVY = '#2c4560',
  INK = '#1c1826',
  ORANGE = '#ff9a52',
  POP = '#ffd54a',
  CREAM = '#fff4da',
  STEEL = '#aeb8c4',
  WOOD = '#c4935c',
  WOOD2 = '#8a5b3a',
  PINK = '#ff7f9f',
  TEAL = '#1f6a6f',
  TEAL2 = '#4cb6b0',
  VIOLET = '#8b6fd6'
const LEAF = ['#4f9f6a', '#7fc58a', '#3b8a78', '#9ad07a', '#c9d86a']

// Land colours of the containers, front to back.
const BOX = [
  ['#a8344f', '#ff7f9f'],
  ['#a55f14', '#ffb845'],
  ['#1f6a6f', '#4cb6b0'],
  ['#4f3a8f', '#9d84ea'],
  ['#2f6b45', '#7fc58a'],
  ['#23508a', '#6fa8ff'],
  ['#a84a1c', '#ff9a52'],
]
const digit = (b, q, x, h, z, s, c) => {
  for (const k of SEG[q]) {
    const [u, v, wide] = BAR[k]
    b.box(wide ? 0.26 * s : 1.05 * s, 0.04, wide ? 1.05 * s : 0.26 * s, x + v * s, h, z - u * s, {c})
  }
}

// One container: ribbed sides, a painted stripe, doors with bars at the end, corner castings. Long side along local x.
function crate(b, i, L = 5.9) {
  const [d, c] = BOX[i % 7],
    W = 2.3,
    H = 2.35
  b.box(L, H, W, 0, H / 2, 0, {c: [d, c]})
  for (let k = 0; k < 9; k++)
    for (const s of [-1, 1])
      b.box(0.16, H - 0.5, 0.07, -L / 2 + 0.55 + (k * (L - 1.1)) / 8, H / 2, s * (W / 2 + 0.02), {c: [mix(d, INK, 0.15), d]})
  for (const s of [-1, 1]) for (const h of [0.1, H - 0.1]) b.box(L + 0.08, 0.2, 0.14, 0, h, (s * W) / 2, {c: d})
  for (const s of [-1, 1]) {
    b.box(0.05, H - 0.35, W - 0.3, s * (L / 2 + 0.02), H / 2, 0, {c: mix(c, CREAM, 0.25)})
    for (const v of [-0.55, -0.2, 0.2, 0.55]) b.box(0.05, H - 0.45, 0.06, s * (L / 2 + 0.06), H / 2, v, {c: STEEL})
    b.box(0.03, 0.22, 0.4, s * (L / 2 + 0.07), 1.55, 0.0, {c: CREAM})
  }
  // the top is what the train sees: a frame, three ribs and a round mark
  for (const s of [-1, 1]) b.box(L, 0.07, 0.16, 0, H + 0.03, s * (W / 2 - 0.1), {c: d})
  for (const u of [-L / 2 + 0.1, -L / 4, L / 4, L / 2 - 0.1]) b.box(0.16, 0.07, W, u, H + 0.03, 0, {c: d})
  b.cyl(0.55, 0.05, 0, H + 0.03, 0, {c: CREAM, n: 12})
  b.cyl(0.3, 0.06, 0, H + 0.04, 0, {c: d, n: i % 2 ? 3 : 6})
}

/** Stacks in the yard. list: [x,z,turn,[bottom,…,top]] */
export function buildCrateStacks({level = '0', y = 0, at = []}) {
  at.forEach(([x, z, a, list], n) =>
    fit(
      'top|stack' + n,
      b =>
        list.forEach((c, k) =>
          b.at(
            (randomAt(n * 5 + k) - 0.5) * 0.18,
            0.05 + k * 2.45,
            (randomAt(n * 3 + k) - 0.5) * 0.1,
            (randomAt(n + k * 7) - 0.5) * 0.03,
            () => crate(b, c),
          ),
        ),
      'crew',
      level,
      x,
      y,
      z,
      a,
      false,
    ),
  )
}

export function buildDockRooftops() {
  // ---- the canopy: one colour, one number for each berth, read from the west like the boards that hang below it
  const RX = -78.6,
    W = [-85.2, 7.9],
    E = [-70.6, 8.2],
    K = [['#b52f68', '#e8558a', '1'], ['#c98a1c', '#ffcf5a', ''], ['#17645f', '#2fa89a', '2'], ['#1f7a5a', '#46bd86', '3']]
  addStillModel('Dock · canopy paint', 'roof', b => {
    const at = (x, z, h = 0.17) => {
      const t = x < RX ? (RX - x) / (RX - W[0]) : (x - RX) / (E[0] - RX)
      return [x, 7.1 + (x < RX ? W[1] - 7.1 : E[1] - 7.1) * t + h, z]
    }
    const quad = (x0, x1, z0, z1, c, h) => {
      const p = at(x0, z0, h),
        q = at(x1, z0, h),
        r = at(x1, z1, h),
        s = at(x0, z1, h)
      b.tri(p, q, r, {c})
      b.tri(p, r, s, {c})
    }
    K.forEach(([d, c, n], k) => {
      const z0 = 61.15 + k * 5.8,
        z1 = z0 + 5.5,
        m = (z0 + z1) / 2
      quad(-85.05, -78.75, z0, z1, d, 0.16)
      quad(-84.8, -79.0, z0 + 0.25, z1 - 0.25, c, 0.175)
      // east of the gutter: rooflights in a painted frame, a strip of sedum, an arrow to the door
      quad(-78.45, -70.75, z0, z1, mix(d, INK, 0.25), 0.16)
      quad(-77.9, -74.9, z0 + 0.5, z1 - 0.5, '#ffe9b8', 0.18)
      for (const u of [-77.0, -75.9]) quad(u - 0.06, u + 0.06, z0 + 0.5, z1 - 0.5, NAVY, 0.2)
      quad(-77.9, -74.9, m - 0.06, m + 0.06, NAVY, 0.2)
      for (let j = 0; j < 2; j++) {
        const u = -74.1 + j * 1.35,
          p = at(u, m - 1.5, 0.18),
          q = at(u + 1.3, m, 0.18),
          r = at(u, m + 1.5, 0.18),
          s = at(u + 0.55, m, 0.18)
        b.tri(p, q, s, {c: c})
        b.tri(s, q, r, {c: c})
      }
      // the number lies on the slope, up is east
      if (n)
        b.at(-81.9, 7.1 + 0.8 * 0.5 + 0.2, m, 0, () =>
          b.at(0, 0, 0, 0, () => {
            for (const s of SEG[n]) {
              const [u, v, wide] = BAR[s],
                S = 1.75,
                x = v * S,
                h = -(0.8 / 6.6) * x
              b.box(wide ? 0.3 * S : 1.05 * S, 0.05, wide ? 1.05 * S : 0.3 * S, x, h, -u * S, {c: CREAM})
            }
          }),
        )
      else
        for (let j = 0; j < 3; j++) {
          const u = -84.2 + j * 1.75,
            p = at(u, m - 1.5, 0.2),
            q = at(u + 1.5, m, 0.2),
            r = at(u, m + 1.5, 0.2),
            s = at(u + 0.65, m, 0.2)
          b.tri(p, q, s, {c: INK})
          b.tri(s, q, r, {c: INK})
        }
    })
    // moss and small flowers along the gutter, where the wind puts them
    for (let i = 0; i < 22; i++) {
      const z = 61.6 + i * 1.03 + (randomAt(i) - 0.5) * 0.5
      b.ball(0.16 + 0.16 * randomAt(i + 3), RX + (randomAt(i + 9) - 0.5) * 0.5, 7.3, z, {c: LEAF[i % 5], detail: 0, s: [1.2, 0.6, 1.4]})
      if (i % 4 === 1) b.ball(0.07, RX + 0.1, 7.55, z, {c: [PINK, POP, CREAM][i % 3], detail: 0})
    }
  })
  // ---- the low roof under the rail: nothing on it is taller than a boot
  addStillModel('Dock · moss roof', 'roof', b => {
    const Y = 9.99,
      patch = (x, z, rx, rz, c, n, h = 0.05) => {
        const P = []
        for (let k = 0; k < n; k++) {
          const a = (k * tau) / n,
            r = 0.82 + 0.3 * randomAt(k + x * 3)
          P.push([x + rx * r * cos(a), Y + 0.012, z + rz * r * sin(a)])
        }
        for (let k = 0; k < n; k++) b.tri([x, Y + h, z], P[k], P[(k + 1) % n], {c: k % 3 ? c : mix(c, CREAM, 0.14)})
      }
    ;[
      [-67.4, 58.6, 2.2, 1.6],
      [-63.2, 61.6, 2.6, 1.5],
      [-58.4, 58.2, 2.7, 1.5],
      [-54.6, 61.7, 2.4, 1.4],
      [-49.6, 58.4, 2.5, 1.7],
      [-46.0, 61.6, 1.7, 1.5],
    ].forEach(([x, z, p, q], i) => {
      patch(x, z, p, q, LEAF[i % 5], 11, 0.09)
      patch(x + 0.7, z + 0.3, p * 0.5, q * 0.5, ['#e58ab0', '#ffd06a', '#a58be8'][i % 3], 8, 0.12)
    })
    for (let i = 0; i < 34; i++) {
      const x = -69.2 + i * 0.73,
        z = 59.9 + 0.55 * sin(i * 0.7) + (i % 2 ? 0.24 : -0.24)
      b.cyl(0.24 + 0.09 * randomAt(i), 0.05, x, Y + 0.02, z, {n: 6, c: i % 3 ? '#c9c2d8' : '#e9e2ee', ry: i})
    }
    for (let i = 0; i < 18; i++) {
      const x = -69 + i * 1.42,
        z = i % 2 ? 62.9 : 57.0
      b.ball(0.18, x, Y + 0.12, z + 0.2 * sin(i), {c: LEAF[(i + 2) % 5], detail: 0, s: [1.3, 0.8, 1.1]})
    }
  })
  // ---- the high roof: a deck with a ring-toss court east of the hatch, planted ends, two benches, washing on a line
  const Y = 12.93
  addStillModel('Dock · roof court', 'roof', b => {
    for (let i = 0; i < 20; i++)
      b.box(7.7, 0.07, 0.32, -49.05, Y + 0.3, 67.55 + i * 0.335, {c: ['#9c6f4c', '#b98a62', '#a87a54'][(i * 2 + (i > 9 ? 1 : 0)) % 3]})
    b.box(6.6, 0.03, 5.4, -49.05, Y + 0.345, 70.7, {c: TEAL})
    b.box(6.2, 0.03, 5.0, -49.05, Y + 0.36, 70.7, {c: TEAL2})
    for (const [r, c] of [[1.95, CREAM], [1.5, PINK], [1.02, CREAM], [0.55, POP]])
      b.cyl(r, 0.025, -49.05, Y + 0.38 + (2 - r) * 0.012, 70.7, {c, n: 20})
    b.cyl(0.07, 0.7, -49.05, Y + 0.75, 70.7, {c: [INK, CREAM], n: 8})
    b.ball(0.12, -49.05, Y + 1.15, 70.7, {c: POP, detail: 1})
    for (const [u, v, c] of [[0, 0.0, PINK], [1.2, 0.6, VIOLET], [-0.7, -1.1, ORANGE], [2.4, -1.6, POP]])
      b.ring(0.27, 0.05, -49.05 + u, Y + 0.45, 70.7 + v, {c, rx: PI / 2, n: 12, m: 5})
    for (const z of [66.9, 74.6]) {
      b.box(3.2, 0.1, 0.5, -49, Y + 0.6, z, {c: [WOOD2, WOOD], bevel: 0.03})
      for (const s of [-1, 1]) b.box(0.12, 0.5, 0.42, -49 + s * 1.3, Y + 0.3, z, {c: NAVY})
    }
    // planters with trees keep the rest from being a lid
    for (const [x, z, w, d] of [[-49.0, 77.7, 7.6, 3.4], [-50.6, 64.9, 4.6, 1.7], [-67.8, 70.6, 2.6, 4.6], [-67.8, 78.4, 2.6, 3.0]]) {
      b.box(w, 0.55, d, x, Y + 0.27, z, {c: [NAVY, '#4c7ea0'], bevel: 0.05})
      b.box(w + 0.12, 0.1, d + 0.12, x, Y + 0.56, z, {c: ORANGE})
      b.box(w - 0.2, 0.05, d - 0.2, x, Y + 0.61, z, {c: '#5a3f2c'})
      const n = Math.round(w * d * 0.8)
      for (let i = 0; i < n; i++) {
        const u = x + (randomAt(i + x) - 0.5) * (w - 0.7),
          v = z + (randomAt(i * 3 + z) - 0.5) * (d - 0.7),
          r = 0.3 + 0.22 * randomAt(i * 7)
        b.ball(r, u, Y + 0.62 + r * 0.4, v, {c: [mix(LEAF[i % 5], INK, 0.25), LEAF[i % 5]], detail: 0, s: [1.15, 0.8, 1.15]})
        if (i % 3 === 0) b.ball(0.09, u + 0.1, Y + 0.72 + r, v, {c: [PINK, POP, CREAM, '#a58be8'][i % 4], detail: 0})
      }
    }
    // rings and bright collars on the six vents
    for (const z of [66, 75, 82])
      for (const x of [-68.2, -45.8]) {
        b.cyl(1.34, 0.34, x, Y + 2.6, z, {c: ORANGE, n: 10})
        b.cyl(1.34, 0.16, x, Y + 1.4, z, {c: TEAL2, n: 10})
        b.cyl(1.34, 0.16, x, Y + 1.0, z, {c: CREAM, n: 10})
        b.cyl(1.76, 0.1, x, Y + 3.6, z, {c: [PINK, TEAL2, POP][z % 3], n: 10})
      }
    // the hoarding: planks on struts, seen from the rail to the west
    for (let i = 0; i < 9; i++) b.box(0.12, 2.3, 0.12, -69.75, Y + 1.75, 66.6 + i * 1.72, {c: WOOD2})
    for (let i = 0; i < 9; i += 2)
      b.bar([[-69.7, Y + 2.5, 66.6 + i * 1.72], [-68.7, Y + 0.1, 66.6 + i * 1.72]], 0.05, {c: WOOD2, n: 4})
    for (let k = 0; k < 4; k++)
      b.box(0.09, 0.5, 14.6 - (k % 2) * 0.3, -69.86, Y + 1.17 + k * 0.53, 73.5 + (k % 2 ? 0.12 : -0.05), {
        c: [WOOD2, k % 2 ? '#d5a873' : WOOD],
      })
  })
  board({
    key: 'dockhello',
    level: '2',
    x: -69.92,
    y: Y,
    z: 73.5,
    ang: -PI / 2,
    p: {x: 0, y: 1.97, w: 13.9, h: 1.9, z: 0},
    bg: '#d5a873',
    px: 74,
    draw: (g, W, H) => {
      for (let k = 0; k < 4; k++) {
        g.fillStyle = k % 2 ? '#c99760' : '#deb482'
        g.fillRect(0, (k * H) / 4, W, H / 4 - 3)
        g.fillStyle = 'rgba(80,45,20,.25)'
        for (let i = 0; i < 9; i++) g.fillRect(randomAt(i + k * 9) * W, ((k + 0.2 + 0.5 * randomAt(i * 3 + k)) * H) / 4, W * 0.05, 2)
      }
      const s = 'Hello, train!',
        C = ['#c43f6a', '#1f6a6f', '#5b3f9c', '#c4571c']
      g.font = `900 ${H * 0.74}px Inter, Arial, sans-serif`
      g.textBaseline = 'middle'
      g.textAlign = 'left'
      let x = H * 0.35
      ;[...s].forEach((q, i) => {
        const w = g.measureText(q).width
        g.save()
        g.translate(x + w / 2, H * (0.52 + 0.04 * sin(i * 2.3)))
        g.rotate((randomAt(i) - 0.5) * 0.1)
        g.textAlign = 'center'
        g.fillStyle = 'rgba(60,30,20,.35)'
        g.fillText(q, 4, 5)
        g.fillStyle = C[i % 4]
        g.fillText(q, 0, 0)
        g.restore()
        g.textAlign = 'left'
        x += w + H * 0.02
      })
      const r = H * 0.38,
        u = Math.min(W - r * 1.3, x + r * 1.6),
        v = H * 0.5
      g.fillStyle = '#ffb845'
      g.beginPath()
      g.arc(u, v, r, 0, tau)
      g.fill()
      g.fillStyle = INK
      for (const q of [-1, 0, 1]) {
        g.beginPath()
        g.arc(u + q * r * 0.42, v - r * 0.2, r * 0.12, 0, tau)
        g.fill()
      }
      g.strokeStyle = INK
      g.lineWidth = r * 0.12
      g.lineCap = 'round'
      g.beginPath()
      g.arc(u, v + r * 0.02, r * 0.5, 0.3, PI - 0.3)
      g.stroke()
    },
  })
  // one of the crew always hears it coming, and the foam hand is bigger than they are
  crowd('roof', Y, [{x: -66.7, z: 64.5, ang: WEST + 0.6, pose: 'wave', species: 'plume'}], 77)
  addMovingModel(
    'Dock · foam hand',
    'roof',
    [-67.3, Y + 0.9, 64.35],
    b => {
      b.cyl(0.05, 1.1, 0, 0.45, 0, {c: WOOD2, n: 6})
      b.chamfer(0.8, 0.75, 0.22, 0, 1.35, 0, {c: ['#ff9a52', POP], r: 0.1})
      for (let k = 0; k < 3; k++)
        b.chamfer(0.22, 0.7, 0.2, -0.28 + k * 0.28, 1.95 + (k === 1 ? 0.12 : 0), 0, {c: POP, r: 0.09, rz: (k - 1) * -0.16})
      b.chamfer(0.2, 0.5, 0.2, 0.52, 1.45, 0, {c: POP, r: 0.08, rz: -0.9})
      b.cyl(0.2, 0.03, 0, 1.35, -0.13, {c: PINK, rx: PI / 2, n: 12})
    },
    (o, t) => {
      o.rotation.set(0, WEST + 0.6 + PI * 0, 0.42 * sin(t * 4) * (0.35 + 0.65 * Math.max(0, sin(t * 0.7))), 'YXZ')
    },
  )
  addInstancedModel(
    'Dock · vent flowers',
    'roof',
    6,
    b => {
      for (let k = 0; k < 7; k++) {
        const a = (k * tau) / 7,
          p = [cos(a) * 0.2, 0.04, sin(a) * 0.2],
          q = [cos(a + 0.35) * 0.95, 0.16, sin(a + 0.35) * 0.95],
          r = [cos(a + 0.8) * 0.3, 0.04, sin(a + 0.8) * 0.3],
          o = {c: k % 2 ? CREAM : ORANGE}
        b.tri(p, q, r, o)
        b.tri(r, q, p, o)
      }
      b.ball(0.22, 0, 0.1, 0, {c: POP, detail: 1, s: [1, 0.6, 1]})
    },
    (i, t) => [i % 2 ? -45.8 : -68.2, Y + 3.7, [66, 75, 82][i >> 1], t * (0.5 + 0.2 * (i % 3)) * (i % 2 ? 1 : -1), 0, 1.7],
  )
  for (const [n, x, z, s] of [['tree_crew', -51.4, 77.8, 0.8], ['tree_crew', -47.0, 77.5, 0.95], ['tree_crew', -67.8, 71.4, 0.7]])
    place(n, 'roof', x, Y + 0.55, z, x, s)
  // ---- the waste yard's own roof: the six sorting colours, and its number
  addStillModel('Dock · waste roof', 'roof', b =>
    b.at(-70, 3.98, 85, 0, () => {
      const C = ['#c79a66', '#7ef3ff', '#86c95d', '#4cb6b0', '#b4f53a', '#ff7583']
      C.forEach((c, i) => b.box(1.25, 0.05, 4.6, 4.2 + i * 1.45, 0.02, 2.7, {c: [mix(c, INK, 0.2), c]}))
      b.cyl(1.55, 0.05, 1.9, 0.03, 2.7, {c: INK, n: 18})
      b.cyl(1.4, 0.06, 1.9, 0.04, 2.7, {c: POP, n: 18})
      digit(b, '4', 1.9, 0.1, 2.7, 0.75, INK)
    }),
  )
}
