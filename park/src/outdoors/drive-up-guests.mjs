// Drive Up, the guest's side: a call post at every bay, three hover cars being loaded, a window over the waiting bench where
// the parcels go by, and an arch that shows the way out. Bays, lanes and the crew's hand-over posts are in dock.mjs.
import {mix, PI, sin, cos, place} from '../core/prop-kit.mjs'
import {starPlate} from '../core/star-plate.mjs'
import {ctx} from '../core/scene-context.mjs'
import {LANDS} from '../core/lands.mjs'
import {addStillModel, addInstancedModel} from '../core/place-model.mjs'
const Y = 0.02,
  INK = '#1b1633',
  NAVY = '#1d3550',
  BLUE = '#4c7ea0',
  [GOLD, DIM] = LANDS.star.metal,
  CREAM = '#fff2d4',
  WARM = '#ffe39a',
  MINT = '#5cf0e4',
  ROSE = '#ff5c8a',
  ORANGE = '#ff8a3a'
const BAY = ['#3fd0c0', '#ffb845', '#ff7f6e', '#6fb6ff'],
  GIFT = [ROSE, '#ffcf3a', '#2fd6c4', '#7a5cff', ORANGE, '#5b7cff'],
  W = -PI / 2
const parcel = (b, x, y, z, w, h, d, c, r = CREAM) => {
  b.chamfer(w, h, d, x, y + h / 2, z, {c: [c, mix(c, '#ffffff', 0.2)], r: 0.015})
  b.box(0.035, h + 0.008, d + 0.008, x, y + h / 2, z, {c: r})
  b.box(w + 0.008, h + 0.008, 0.035, x, y + h / 2, z, {c: r})
  for (const s of [-1, 1]) b.ring(0.04, 0.013, x + s * 0.04, y + h + 0.025, z, {c: r, n: 8, m: 4, ry: s * 0.5})
}
const bag = (b, x, y, z, c) => {
  b.chamfer(0.26, 0.32, 0.17, x, y + 0.16, z, {c: [c, mix(c, '#ffffff', 0.3)], r: 0.02, top: [1.08, 1.15]})
  b.bar([[x - 0.07, y + 0.32, z], [x - 0.05, y + 0.43, z], [x + 0.05, y + 0.43, z], [x + 0.07, y + 0.32, z]], 0.01, {c: CREAM, n: 4})
  starPlate(b, 0.06, x, y + 0.17, z - 0.1, {c: CREAM, d: 0.012})
}
// A turned hull that lies along the car: pairs of [radius, place along the car], nose first.
const hull = (b, P, y, wide, tall, c, n = 18) => b.lathe(P, 0, y, 0, {c, n, s: [wide, 1, tall], rx: -PI / 2})
const pads = (b, x, zs, r, c) => {
  for (const s of [-1, 1])
    for (const z of zs) {
      b.lathe([[r * 0.7, 0], [r, 0.06], [r * 0.92, 0.15], [r * 0.5, 0.2]], s * x, 0.2, z, {c: [INK, '#4b4270'], n: 14})
      b.ring(r * 0.8, 0.03, s * x, 0.19, z, {c, glow: true, n: 16, m: 4, rx: PI / 2})
      b.cyl(r * 0.6, 0.015, s * x, 0.205, z, {c: mix(c, '#ffffff', 0.4), glow: true, n: 12})
    }
}

// Bay 3: the family bubble. Round, two colors, one big gate that swings up.
function bubble(b) {
  const A = '#ff7f6e',
    L = '#ffc2a0'
  pads(b, 0.74, [-0.95, 0.95], 0.34, MINT)
  hull(b, [[0.02, -1.72], [0.42, -1.62], [0.74, -1.3], [0.93, -0.7], [0.98, 0], [0.96, 0.7]], 0.66, 1, 0.42, [A, L], 22)
  b.chamfer(1.9, 0.14, 3.0, 0, 0.4, -0.05, {c: [INK, '#3a3060'], r: 0.05})
  b.ball(1, 0, 0.98, -0.22, {c: ['#1d3a66', '#5f9fc8'], n: 20, s: [0.76, 0.62, 1.02]})
  b.bar([[0, 1.03, -1.24], [0, 1.44, -0.8], [0, 1.625, -0.2], [0, 1.5, 0.45], [0, 1.36, 0.78]], 0.05, {c: CREAM, n: 6})
  b.ring(0.79, 0.045, 0, 1.0, -0.1, {c: CREAM, n: 26, m: 6, rx: PI / 2, s: [1, 1.28, 1]})
  for (const s of [-1, 1]) {
    b.bar([[s * 0.3, 1.5, -0.62], [s * 0.42, 1.3, -0.92]], 0.018, {c: '#dff6ff', n: 4})
    b.lathe([[0.001, -0.1], [0.15, -0.06], [0.17, 0], [0.13, 0.05]], s * 0.48, 0.72, -1.48, {c: CREAM, n: 14, rx: PI / 2})
    b.cyl(0.12, 0.03, s * 0.48, 0.72, -1.57, {c: '#fff3cf', glow: true, n: 14, rx: PI / 2})
    b.chamfer(0.09, 0.52, 0.95, s * 0.9, 0.84, 1.12, {c: [A, L], r: 0.03})
    b.lathe([[0.001, -0.26], [0.13, -0.1], [0.15, 0.1], [0.001, 0.3]], s * 0.92, 1.12, 1.3, {c: ROSE, n: 9, rx: PI / 2})
    b.cyl(0.075, 0.04, s * 0.86, 0.92, 1.61, {c: '#ff4f5e', glow: true, n: 10, rx: PI / 2})
    b.chamfer(0.05, 0.05, 0.24, s * 0.99, 0.92, -0.1, {c: GOLD, r: 0.015})
  }
  b.bar([[-0.5, 0.52, -1.6], [0, 0.44, -1.76], [0.5, 0.52, -1.6]], 0.05, {c: CREAM, n: 6})
  b.chamfer(1.86, 0.12, 0.16, 0, 0.5, 1.62, {c: CREAM, r: 0.04})
  // the load bay, lit from above, and the open gate
  b.box(1.74, 0.06, 0.95, 0, 0.6, 1.12, {c: '#4b4270'})
  b.box(1.7, 0.66, 0.05, 0, 0.92, 0.68, {c: [INK, '#4b4270']})
  b.box(1.5, 0.03, 0.05, 0, 1.24, 0.72, {c: WARM, glow: true})
  b.at(0, 1.42, 0.86, 0, () => {
    b.chamfer(1.7, 0.07, 1.0, 0, 0.26, 0.42, {c: [A, L], r: 0.03, rx: 0.5})
    b.chamfer(1.3, 0.03, 0.6, 0, 0.25, 0.46, {c: '#5f9fc8', r: 0.01, rx: 0.5})
    b.box(0.8, 0.02, 0.03, 0, 0.42, 0.83, {c: '#ff4f5e', glow: true})
    for (const s of [-1, 1])
      b.bar([[s * 0.8, -0.3, 0.2], [s * 0.78, 0.3, 0.55]], 0.018, {c: GOLD, n: 5})
  })
  parcel(b, -0.5, 0.63, 1.08, 0.5, 0.36, 0.4, GIFT[3])
  parcel(b, -0.52, 1.0, 1.06, 0.34, 0.22, 0.3, GIFT[1], ROSE)
  bag(b, 0.05, 0.63, 1.2, GIFT[2])
  bag(b, 0.42, 0.63, 1.02, ORANGE)
  b.ball(0.07, 0, 1.7, -0.2, {c: WARM, glow: true, detail: 1})
}

// Bay 5: the long skiff. Open to the sky, pointed like a boat, a flat deck with a tailgate that lets down.
function skiff(b) {
  const A = '#2a6fd0',
    L = '#7fd0ff'
  const plan = (w, k) =>
    [[-w, 1.8], [w, 1.8], [w * 1.02, -0.3], [w * 0.72, -1.2], [0.12, -2.05 * k], [-0.12, -2.05 * k], [-w * 0.72, -1.2], [-w * 1.02, -0.3]]
      .map(([x, z]) => [x, -z])
      .reverse()
  b.slab(plan(0.8, 0.96), 0.18, 0, 0.42, 0, {c: [INK, '#3a3060'], rx: -PI / 2})
  b.slab(plan(0.93, 1), 0.3, 0, 0.62, 0, {c: A, rx: -PI / 2, bevel: 0.05})
  b.slab(plan(0.97, 1.02), 0.05, 0, 0.8, 0, {c: CREAM, rx: -PI / 2})
  b.slab(plan(0.8, 0.9), 0.03, 0, 0.832, 0, {c: WARM, rx: -PI / 2})
  for (let i = 0; i < 6; i++) b.box(1.5, 0.012, 0.02, 0, 0.852, -0.9 + 0.52 * i, {c: '#c98b4a'})
  for (const s of [-1, 1]) {
    const x = s * 1.02
    b.lathe([[0.001, -0.7], [0.16, -0.5], [0.2, 0.1], [0.17, 0.62], [0.1, 0.72]], x, 0.42, 0.95, {c: [A, L], n: 12, rx: PI / 2})
    b.cyl(0.09, 0.04, x, 0.42, 1.69, {c: MINT, glow: true, n: 12, rx: PI / 2})
    b.slab([[-0.5, 0], [0.42, 0], [0.62, 0.62], [0.36, 0.56]], 0.05, x, 0.56, 1.05, {c: [A, L], ry: -PI / 2})
    b.ball(0.05, x, 1.2, 1.66, {c: '#ff4f5e', glow: true, detail: 1})
    b.bar([[s * 0.9, 0.84, 0.1], [s * 0.9, 1.06, 0.2], [s * 0.9, 1.06, 1.55], [s * 0.9, 0.84, 1.7]], 0.024, {c: GOLD, n: 6, smooth: false})
    b.cyl(0.1, 0.04, s * 0.34, 0.68, -1.72, {c: '#fff3cf', glow: true, n: 12, rx: PI / 2, ry: s * -0.5})
    // seats
    b.chamfer(0.52, 0.14, 0.5, s * 0.36, 0.92, -0.45, {c: [ROSE, '#ff9fb8'], r: 0.05})
    b.chamfer(0.52, 0.56, 0.13, s * 0.36, 1.2, -0.18, {c: [ROSE, '#ff9fb8'], r: 0.05, rx: -0.14})
  }
  b.lathe([[0.001, -0.9], [0.24, -0.6], [0.32, 0.2], [0.24, 0.9], [0.001, 1.0]], 0, 0.36, -0.25, {c: [INK, '#4b4270'], n: 12, rx: PI / 2})
  b.box(0.14, 0.02, 2.6, 0, 0.12, 0, {c: MINT, glow: true})
  b.slab([[-0.72, 0], [0.72, 0], [0.56, 0.46], [-0.56, 0.46]], 0.03, 0, 0.84, -1.0, {c: '#9fe0f5', rx: -0.5})
  b.bar([[-0.74, 0.84, -1.0], [-0.58, 1.26, -0.76], [0.58, 1.26, -0.76], [0.74, 0.84, -1.0]], 0.026, {c: GOLD, n: 6, smooth: false})
  b.ring(0.17, 0.02, 0.36, 1.14, -0.8, {c: INK, n: 14, m: 5, rx: 0.5})
  b.bar([[-0.86, 0.84, 0.08], [-0.78, 1.5, 0.06], [0.78, 1.5, 0.06], [0.86, 0.84, 0.08]], 0.04, {c: CREAM, n: 7, smooth: false})
  for (let i = 0; i < 4; i++) {
    b.lathe([[0.05, 0], [0.085, 0.07]], -0.48 + 0.32 * i, 1.55, -0.02, {c: INK, n: 9, rx: PI / 2})
    b.cyl(0.07, 0.02, -0.48 + 0.32 * i, 1.55, -0.1, {c: WARM, glow: true, n: 10, rx: PI / 2})
  }
  b.at(0, 0.78, 1.84, 0, () => {
    b.chamfer(1.6, 0.06, 0.52, 0, -0.1, 0.24, {c: [A, L], r: 0.02, rx: 0.35})
    for (const s of [-1, 1])
      b.bar([[s * 0.8, 0.24, -0.1], [s * 0.78, -0.16, 0.42]], 0.012, {c: GOLD, n: 4})
    starPlate(b, 0.14, 0, -0.05, 0.25, {c: CREAM, rx: -PI / 2 + 0.35, d: 0.02})
  })
  parcel(b, -0.4, 0.85, 0.78, 0.62, 0.52, 0.62, GIFT[4])
  parcel(b, 0.42, 0.85, 0.7, 0.5, 0.34, 0.5, GIFT[2], ROSE)
  parcel(b, 0.4, 1.2, 0.72, 0.34, 0.26, 0.34, GIFT[1])
  parcel(b, 0.1, 0.85, 1.4, 0.46, 0.24, 0.36, GIFT[0])
  bag(b, 0.58, 0.85, 1.36, GIFT[3])
  // a long roll strapped across the bar
  b.cyl(0.09, 1.9, -0.62, 1.28, 0.95, {c: ['#7a5cff', '#b7a4ff'], n: 12, rx: PI / 2 + 0.14})
  for (const z of [0.4, 1.35]) b.ring(0.095, 0.02, -0.62, 1.28 + (0.95 - z) * 0.14, z, {c: CREAM, n: 12, m: 4})
}

// Bay 8: the shell camper. Tall and round, a spiral on each side, two doors that open like a cupboard.
function camper(b) {
  const A = '#6a4fc4',
    L = '#b79cff',
    R = '#ffcf5a'
  pads(b, 0.78, [-1.05, 0.95], 0.32, '#ffb0f0')
  b.chamfer(1.84, 0.2, 3.5, 0, 0.44, -0.02, {c: [INK, '#3a3060'], r: 0.06})
  b.chamfer(1.8, 0.62, 3.36, 0, 0.8, -0.04, {c: [R, '#ffe9a8'], r: 0.16})
  b.box(1.83, 0.05, 3.2, 0, 0.86, -0.04, {c: CREAM})
  hull(b, [[0.5, -0.98], [0.82, -0.86], [0.95, -0.4], [0.98, 0.3], [0.95, 1.0], [0.9, 1.42]], 1.38, 1, 0.98, [A, L], 22)
  for (const s of [-1, 1])
    b.at(s * 0.95, 1.5, 0.3, (s * PI) / 2, () => {
      const P = []
      for (let i = 0; i <= 34; i++) {
        const a = i * 0.42,
          r = 0.09 + 0.0135 * i
        P.push([r * cos(a), r * sin(a), -0.09 + 0.0025 * i])
      }
      b.bar(P, t => 0.028 + 0.03 * t, {c: R, n: 6, seg: 52})
      b.cyl(0.075, 0.05, 0, 0, -0.08, {c: CREAM, n: 12, rx: PI / 2})
    })
  for (let i = 0; i < 4; i++) {
    const z = -0.55 + i * 0.55
    b.ring(0.985, 0.035, 0, 1.38, z, {c: R, n: 26, m: 5, arc: PI, s: [1, 0.99, 1]})
  }
  // cab: a round window with a brow, lamps, a small nose
  b.ball(1, 0, 1.42, -0.82, {c: ['#1d3a66', '#6fb4d8'], n: 18, s: [0.7, 0.5, 0.62]})
  b.ring(0.7, 0.05, 0, 1.38, -1.06, {c: CREAM, n: 24, m: 6, s: [1, 0.72, 1]})
  b.ball(0.13, 0, 1.0, -1.74, {c: ROSE, detail: 2})
  for (const s of [-1, 1]) {
    b.cyl(0.17, 0.07, s * 0.56, 0.92, -1.72, {c: CREAM, n: 16, rx: PI / 2})
    b.cyl(0.13, 0.03, s * 0.56, 0.92, -1.77, {c: '#fff3cf', glow: true, n: 16, rx: PI / 2})
    b.bar([[s * 0.3, 2.2, -0.55], [s * 0.44, 2.44, -0.72]], 0.02, {c: R, n: 5})
    b.ball(0.055, s * 0.46, 2.48, -0.75, {c: WARM, glow: true, detail: 1})
    b.cyl(0.07, 0.04, s * 0.8, 1.0, 1.65, {c: '#ff4f5e', glow: true, n: 10, rx: PI / 2})
  }
  // roof: a rolled tent, a lantern and a chimney
  b.box(1.0, 0.05, 1.2, 0, 2.36, 0.5, {c: GOLD})
  for (let i = 0; i < 8; i++) b.cyl(0.13, 0.15, -0.525 + i * 0.15, 2.5, 0.3, {c: i % 2 ? CREAM : ROSE, n: 12, rz: PI / 2})
  b.chamfer(0.5, 0.22, 0.4, 0.1, 2.49, 0.8, {c: ['#2fa59a', '#7fe0cc'], r: 0.05})
  b.lathe([[0.06, 0], [0.06, 0.2], [0.1, 0.22], [0.03, 0.32]], -0.4, 2.36, 0.85, {c: [INK, BLUE], n: 9})
  // inside: shelf, lamp, a corner with cushions; doors stand open
  b.box(1.5, 1.3, 0.04, 0, 1.42, 1.43, {c: ['#ffcf8a', '#ffe9b8'], glow: true})
  b.ring(0.92, 0.06, 0, 1.38, 1.44, {c: CREAM, n: 26, m: 6, s: [1, 0.95, 1]})
  b.box(1.5, 0.05, 0.3, 0, 0.86, 1.55, {c: DIM})
  b.box(1.5, 0.04, 0.12, 0, 1.42, 1.5, {c: DIM})
  for (const x of [-0.4, 0.1, 0.45])
    b.chamfer(0.22, 0.16 + 0.05 * (x > 0), 0.1, x, 1.53, 1.5, {c: GIFT[x > 0.3 ? 0 : x > 0 ? 3 : 2], r: 0.02})
  for (const s of [-1, 1])
    b.at(s * 0.92, 1.36, 1.46, s * 1.9, () => {
      b.slab(
        Array.from({length: 14}, (_, i) => {
          const a = -PI / 2 + (PI * i) / 13
          return [-(0.84 * cos(a)), 0.84 * sin(a)]
        }).reverse(),
        0.06,
        s < 0 ? 0.84 : 0,
        0,
        0,
        {c: A},
      )
      b.cyl(0.2, 0.08, s < 0 ? 0.5 : -0.34, 0.2, 0, {c: '#6fb4d8', n: 14, rx: PI / 2})
    })
  parcel(b, -0.42, 0.89, 1.56, 0.42, 0.34, 0.3, GIFT[5])
  bag(b, 0.08, 0.89, 1.58, GIFT[0])
  bag(b, 0.46, 0.89, 1.56, GIFT[2])
}

// A post you can reach from the seat: the number of the bay and one big button.
function post(b, c, n) {
  b.lathe([[0.21, 0], [0.22, 0.04], [0.1, 0.1], [0.07, 0.2], [0.065, 0.78], [0.1, 0.86]], 0, 0, 0, {c: [NAVY, BLUE], n: 12})
  b.ring(0.075, 0.018, 0, 0.5, 0, {c: GOLD, n: 12, m: 4, rx: PI / 2})
  b.chamfer(0.5, 0.72, 0.22, 0, 1.2, 0, {c: [NAVY, '#33587a'], r: 0.06})
  b.chamfer(0.56, 0.07, 0.28, 0, 1.58, 0, {c: GOLD, r: 0.025})
  b.chamfer(0.54, 0.05, 0.26, 0, 0.85, 0, {c: GOLD, r: 0.02})
  b.chamfer(0.3, 0.05, 0.14, 0, 1.635, 0, {c, glow: true, r: 0.02})
  for (const s of [-1, 1]) b.box(0.02, 0.62, 0.225, s * 0.245, 1.2, 0, {c, glow: true})
  for (const q of [0, PI])
    b.at(0, 0, 0, q, () => {
      b.ring(0.135, 0.03, 0, 1.16, -0.115, {c: GOLD, n: 20, m: 6})
      b.lathe(
        [[0.115, 0], [0.11, 0.04], [0.07, 0.07], [0.001, 0.08]],
        0,
        1.16,
        -0.11,
        {c: mix(c, '#ffffff', 0.35), glow: true, n: 18, rx: PI / 2},
      )
      b.cyl(0.028, 0.012, 0, 1.16, -0.195, {c: INK, n: 8, rx: PI / 2})
    })
}
const POSTS = [
  ...Array.from({length: 8}, (_, i) => [-79.55, i * 4 + 0.42, i + 1, BAY[i >> 1]]),
  ...Array.from({length: 4}, (_, i) => [-88.75, 8.5 + i * 3.5 + 0.42, i + 9, BAY[(i + 1) % 4]]),
]

function waiting(b) {
  // The window over the bench: the packing belt goes by behind it, so there is something to watch while you wait.
  b.at(-70.02, 0, 7.6, W, () => {
    const w = 2.3
    b.chamfer(w, 1.5, 0.3, 0, 2.05, -0.12, {c: [INK, NAVY], r: 0.05})
    b.box(w - 0.24, 1.2, 0.02, 0, 2.06, -0.275, {c: ['#ffb870', '#ffe6b8'], glow: true})
    for (let i = 0; i < 4; i++) b.box(0.3, 0.62, 0.012, -0.78 + i * 0.52, 2.24, -0.288, {c: ['#ff9d5c', '#ffd08a']})
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 3; k++)
        b.chamfer(0.2, 0.11 + 0.03 * ((i + k) % 2), 0.03, -0.78 + i * 0.52, 2.02 + k * 0.18, -0.3, {c: GIFT[(i * 2 + k) % 6], r: 0.01})
    for (const s of [-1, 1]) b.chamfer(0.12, 1.5, 0.24, (s * w) / 2, 2.05, -0.36, {c: [DIM, GOLD], r: 0.03})
    b.chamfer(w + 0.24, 0.13, 0.36, 0, 2.84, -0.36, {c: ORANGE, r: 0.04})
    b.chamfer(w + 0.3, 0.09, 0.42, 0, 1.29, -0.36, {c: GOLD, r: 0.03})
    b.box(w - 0.14, 0.09, 0.2, 0, 1.5, -0.38, {c: INK})
    b.box(w - 0.14, 0.02, 0.2, 0, 1.55, -0.38, {c: '#4b4270'})
    for (let i = 0; i < 9; i++) b.cyl(0.035, 0.03, -0.96 + i * 0.24, 1.5, -0.49, {c: GOLD, n: 9, rx: PI / 2})
    for (let i = 0; i < 8; i++)
      b.slab(
        [[-0.15, 0], [0.15, 0], [0.15, -0.12], [0.07, -0.19], [-0.07, -0.19], [-0.15, -0.12]],
        0.03,
        -1.05 + i * 0.3,
        2.78,
        -0.55,
        {c: i % 2 ? CREAM : '#3fd0c0', rx: -0.2},
      )
    b.lathe([[0.03, 0.16], [0.06, 0.1], [0.16, 0], [0.17, -0.01]], 0, 2.6, -0.38, {c: [NAVY, ORANGE], n: 12})
    b.cyl(0.13, 0.02, 0, 2.585, -0.38, {c: '#fff3cf', glow: true, n: 12})
  })
  // cushions, a small table and a planter make the bench a place to sit; a lamp marks it from the bays
  b.at(-70.62, 0, 6.4, W, () => {
    for (const [x, c] of [[-0.72, '#3fd0c0'], [0.76, ROSE]])
      b.chamfer(0.36, 0.34, 0.12, x, 0.72, 0.03, {c: [c, mix(c, '#ffffff', 0.3)], r: 0.05, rx: 0.25, rz: 0.08})
  })
  b.at(-70.55, 0, 4.72, W, () => {
    b.lathe(
      [[0.2, 0], [0.22, 0.03], [0.05, 0.07], [0.04, 0.5], [0.25, 0.54], [0.26, 0.57], [0.001, 0.58]],
      0,
      0.01,
      0,
      {c: [NAVY, GOLD], n: 16},
    )
    b.lathe([[0.04, 0], [0.05, 0.02], [0.05, 0.1], [0.04, 0.1]], -0.08, 0.59, -0.04, {c: [ROSE, '#ffb0c0'], n: 10})
    b.chamfer(0.2, 0.02, 0.14, 0.08, 0.6, 0.03, {c: '#5b7cff', r: 0.005, ry: 0.4})
    starPlate(b, 0.05, 0.08, 0.615, 0.03, {c: WARM, rx: -PI / 2, d: 0.006})
  })
}

function wayOut(b) {
  // Arch over the way out, the brother of the one at the way in: three arrows run to the road.
  for (const z of [1.05, 8.0]) {
    b.lathe([[0.34, 0], [0.36, 0.06], [0.17, 0.14], [0.13, 0.4], [0.11, 4.0], [0.18, 4.12]], -89.6, Y, z, {c: [NAVY, BLUE], n: 10})
    b.ring(0.16, 0.04, -89.6, 1.2, z, {c: ORANGE, n: 12, m: 5, rx: PI / 2})
    b.ring(0.15, 0.03, -89.6, 2.6, z, {c: MINT, glow: true, n: 12, m: 4, rx: PI / 2})
    b.ball(0.2, -89.6, 4.85, z, {c: WARM, glow: true, detail: 1})
  }
  b.chamfer(0.34, 0.74, 7.5, -89.6, 4.32, 4.52, {c: [INK, NAVY], r: 0.08})
  for (const y of [3.92, 4.72]) b.box(0.38, 0.05, 7.3, -89.6, y, 4.52, {c: MINT, glow: true})
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const z = 4.52 + s * (1.9 + 0.42 * i)
      for (const q of [-1, 1]) b.box(0.03, 0.09, 0.34, -89.41, 4.32 + q * 0.1, z, {c: i === 2 ? CREAM : WARM, glow: true, rx: q * s * 0.75})
    }
  // a bold arrow in the lane, standing on the floor paint
  b.at(-86.6, 0.055, 4.5, W, () => {
    b.slab(
      [[-0.16, -0.9], [0.16, -0.9], [0.16, 0.1], [0.5, 0.1], [0, 0.85], [-0.5, 0.1], [-0.16, 0.1]],
      0.012,
      0,
      0,
      0,
      {c: MINT, rx: -PI / 2},
    )
  })
}

export function buildDriveUpGuestSide() {
  const g = ctx.group('Site'),
    had = new Set(g.children)
  addStillModel('Drive Up · cars', 'Site', b => {
    for (const [i, fn] of [[2, bubble], [4, skiff], [7, camper]])
      b.at(-77.95 - (i === 4 ? 0.05 : 0), 0.045, i * 4 + 2, W, () => fn(b))
  })
  // The cars of the picture go home while somebody works a shift: the guests of the shift bring their own (play/index.mjs).
  const cars = g.children.filter(o => !had.has(o))
  ctx.parked = on => {
    for (const o of cars) o.visible = on
  }
  addStillModel('Drive Up · call posts', 'Site', b => {
    for (const [x, z, n, c] of POSTS) b.at(x, Y, z, W, () => post(b, c, n))
  })
  addStillModel('Drive Up · waiting', 'Site', waiting)
  addStillModel('Drive Up · way out', 'Site', wayOut)
  addInstancedModel(
    'Drive Up · belt',
    'Site',
    5,
    b => {
      parcel(b, 0, 0, 0, 0.24, 0.2, 0.13, '#ffffff', ROSE)
    },
    (i, t) => {
      const u = (i / 5 + t * 0.035) % 1
      return [-70.4, 1.565, 8.6 - 2 * u, W, 0, Math.min(1, u * 12, (1 - u) * 12) + 0.001]
    },
  )
  ctx.group('Site')
  const {sign} = ctx
  for (const [x, z, n, c] of POSTS)
    for (const s of [-1, 1]) {
      sign('BAY ' + n, x + s * 0.122, Y + 1.43, z, 0.46, 0.17, INK, (s * PI) / 2, c)
      sign("I'M HERE", x + s * 0.122, Y + 0.94, z, 0.46, 0.12, INK, (s * PI) / 2, CREAM)
    }
  sign('WAIT HERE', -70.56, 2.84, 7.6, 1.3, 0.12, INK, W, WARM)
  sign('WAY OUT', -89.42, 4.32, 4.52, 2.9, 0.6, INK, PI / 2, CREAM)
  // guests: one by the open bubble, one who has just pressed the button with a small one beside
  place('guest_shell_adult_wave', '0', -77.1, 0.055, 11.62, PI * 0.75, 1, '#16767d')
  place('guest_peak_adult_look', '0', -79.0, 0.055, 28.95, W, 1, '#c22a5c')
  place('guest_peak_child_look', '0', -78.35, 0.055, 28.6, W, 1, '#ffb845')
  place('guest_plume_adult_sit', '0', -70.62, 0.01, 5.75, W, 1, '#3a5fd0')
}
