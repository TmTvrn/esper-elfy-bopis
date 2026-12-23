// Life on the plain rock beside the doors: a thin spring down the cliff at the east end of the front, and a crystal seam in each
// of the two standing stones of the geode gate.
import {mix, PI, sin, cos} from '../core/prop-kit.mjs'
import {fall, pool} from '../render/water.mjs'
import {LANDS} from '../core/lands.mjs'
import {addStillModel} from '../core/place-model.mjs'
const Y = 0.05,
  WET = '#3a2a5e',
  DARK = '#241a40',
  MOSS = ['#2f7a55', '#57a86a', '#8fd07a'],
  STONE = ['#5b3f7e', '#7d5a9c', '#a27ab4'],
  BLOOM = ['#ff8fb0', '#ffd27a', '#ffc6d8'],
  rnd = (i, k) => {
    const s = sin(i * 127.1 + k * 311.7) * 43758.5
    return s - Math.floor(s)
  }

// A tuft of moss or a small fern, growing out of the wall towards -z.
function tuft(b, x, y, r, k) {
  for (let i = 0; i < 5; i++)
    b.ball(
      r * (0.5 + 0.4 * rnd(k, i)),
      x + r * 1.5 * (rnd(k, i + 9) - 0.5) * 2,
      y + r * 0.4 * rnd(k, i + 19),
      -0.06 - 0.05 * rnd(k, i + 29),
      {c: MOSS[(i + k) % 3], detail: 0, s: [1.3, 0.6, 0.7]},
    )
  if (k % 2)
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.5,
        l = r * (2.2 + rnd(k, i + 40))
      b.bar([[x, y, -0.08], [x + l * 0.6 * sin(a), y + l * 0.5, -0.2], [x + l * sin(a), y + l * 0.2, -0.34]], 0.014, {c: MOSS[1], n: 3})
      for (let j = 1; j < 5; j++) {
        const t = j / 5,
          px = x + l * sin(a) * t,
          py = y + l * (t < 0.6 ? 0.8 * t : 0.48 - 0.7 * (t - 0.6)),
          pz = -0.08 - 0.27 * t
        b.tri([px, py + 0.03, pz], [px + 0.07, py - 0.06, pz - 0.04], [px - 0.07, py - 0.06, pz - 0.04], {c: MOSS[(j + i) % 3]})
        b.tri([px, py + 0.03, pz], [px - 0.07, py - 0.06, pz - 0.04], [px + 0.07, py - 0.06, pz - 0.04], {c: MOSS[0]})
      }
    }
  if (k % 3 === 0) {
    b.ball(0.05, x + r, y + r * 0.6, -0.2, {c: BLOOM[k % 2], detail: 0})
    b.ball(0.022, x + r, y + r * 0.6, -0.25, {c: '#fff1b0', glow: true, detail: 0})
  }
}
const LEDGE = [[0, 7.3, 1.0], [-0.35, 5.4, 1.25], [0.3, 3.35, 1.5], [-0.1, 1.55, 1.75]]

function cliff(b) {
  b.at(40.29, Y, -3.3, -PI / 2, () => {
    // local x runs south
    // damp stains spread under every ledge, dark in the middle
    LEDGE.forEach(([x, y, w], i) => {
      const end = i < 3 ? LEDGE[i + 1][1] : 0.2
      for (let k = 0; k < 7; k++) {
        const u = x - w * 0.48 + w * 0.16 * k,
          l = (y - end) * (0.45 + 0.5 * rnd(i, k)),
          q = 0.09 + 0.07 * rnd(k, i)
        b.slab(
          [[-q, 0], [q, 0], [q * 0.5, -l * 0.7], [0, -l], [-q * 0.6, -l * 0.6]],
          0.012,
          u,
          y - 0.05,
          -0.012 - 0.003 * k,
          {c: mix(k % 2 ? WET : STONE[0], '#8a5a92', 0.45)},
        )
      }
    })
    // three sizes of crack
    const crack = (P, r) =>
      b.bar(
        P.map(([x, y]) => [x, y, -0.02]),
        t => r * (1 - 0.75 * t),
        {c: DARK, n: 4, smooth: false},
      )
    crack([[0.1, 8.6], [-0.05, 7.9], [0.05, 7.35]], 0.12)
    crack([[-1.5, 7.6], [-1.2, 6.5], [-1.6, 5.3], [-1.3, 4.2]], 0.07)
    crack([[1.9, 6.6], [1.6, 5.4], [1.95, 4.4], [1.7, 3.1], [2.1, 2.2]], 0.07)
    crack([[-2.4, 3.6], [-2.0, 2.7], [-2.3, 1.6]], 0.05)
    for (let i = 0; i < 12; i++) {
      const x = -2.6 + 5.0 * rnd(i, 3),
        y = 0.8 + 6.4 * rnd(i, 5),
        s = i % 2 ? 1 : -1
      crack([[x, y], [x + s * 0.18, y - 0.2], [x + s * 0.12, y - 0.48], [x + s * 0.3, y - 0.66]], 0.026)
    }
    // ledges of harder stone, wet on top, with moss at both ends
    LEDGE.forEach(([x, y, w], i) => {
      const d = 0.24 + 0.07 * i,
        P = [[-w / 2, 0.02], [w / 2, 0.05], [w * 0.44, -0.18], [w * 0.12, -0.3], [-w * 0.3, -0.22]]
      b.slab(P, d * 2, x, y, 0, {c: [STONE[0], STONE[2]]})
      b.slab(
        P.map(([a, c]) => [a * 0.8, c * 0.75 + 0.045]),
        d * 2 + 0.06,
        x,
        y + 0.005,
        0,
        {c: [STONE[1], '#c79ac0']},
      )
      b.slab([[-w * 0.34, 0.0], [w * 0.34, 0.0], [w * 0.3, 0.03], [-w * 0.3, 0.03]], d * 2 + 0.05, x, y + 0.07, 0, {c: '#7fd8dc'})
      for (const s of [-1, 1]) b.at(0, 0, -d * 0.55, 0, () => tuft(b, x + s * w * 0.42, y + 0.08, 0.13 + 0.03 * i, i * 2 + (s > 0 ? 1 : 0)))
    })
    for (let i = 0; i < 9; i++) tuft(b, -2.5 + 5 * rnd(i, 61), 0.9 + 5.8 * rnd(i, 67), 0.1 + 0.07 * rnd(i, 71), i + 8)
    // bowl at the foot, with stones, reeds and a brass cup on a chain for anyone who is thirsty
    for (let i = 0; i < 11; i++) {
      const a = (PI * i) / 10,
        x = -1.15 * cos(a),
        z = -0.5 * sin(a)
      b.ball(0.17 + 0.07 * rnd(i, 81), x, 0.09, z, {c: STONE[i % 3], detail: 1, s: [1.2, 0.8, 0.9], ry: i})
    }
    b.cyl(1.05, 0.02, 0, 0.1, -0.03, {c: '#1c5f86', n: 18, s: [1, 1, 0.45]})
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const x = s * (1.35 + 0.11 * i),
          h = 0.5 + 0.5 * rnd(i, s + 90)
        b.bar([[x, 0, -0.16], [x + 0.03 * s, h * 0.6, -0.18], [x + 0.1 * s, h, -0.24]], 0.013, {c: MOSS[i % 3], n: 3})
        if (i % 2)
          b.lathe(
            [[0.01, -0.06], [0.03, -0.03], [0.03, 0.05], [0.01, 0.08]],
            x + 0.1 * s,
            h,
            -0.24,
            {c: i % 4 === 1 ? '#ffb45a' : BLOOM[0], n: 6},
          )
      }
    const M = LANDS.tide.metal
    b.box(0.1, 0.16, 0.05, 1.62, 1.12, -0.03, {c: M[1], bevel: 0.012})
    b.bar([[1.62, 1.08, -0.06], [1.7, 0.86, -0.09], [1.62, 0.72, -0.1]], 0.008, {c: M[0], n: 4})
    b.lathe([[0.03, 0], [0.05, 0.02], [0.06, 0.1], [0.052, 0.1], [0.04, 0.03]], 1.62, 0.62, -0.1, {c: M, n: 9})
  })
}

// Stone to the side of the gate, x 8.7 to 10.3: the rock has split and shows what it is made of.
function seams(b) {
  const M = LANDS.tide.metal,
    HUE = [['#7a4fd0', '#c9a6ff'], ['#2fa7b4', '#9ff5ee'], ['#d0508e', '#ffb8d8']]
  for (const s of [-1, 1])
    b.at(s * 9.55, 0, -9.5, PI, () => {
      // faces the doors
      const C = [[-0.05, 0.35, 0.12], [0.1, 0.95, 0.42], [-0.02, 1.6, 0.56], [-0.14, 2.3, 0.5], [-0.05, 3.0, 0.34], [0.08, 3.6, 0.1]],
        side = (k, g) => C.map(([x, y, w]) => [x + k * (w + g), y]),
        ring = g => [...side(1, g), [C[5][0], 3.6 + g * 1.4], ...side(-1, g).reverse(), [C[0][0], 0.35 - g]]
      // the lips of the split, one mineral inside the other, each a step deeper into the stone
      b.slab(ring(0.26), 0.3, 0, 0, -0.0, {c: [STONE[0], '#4a3270']})
      b.slab(ring(0.17), 0.3, 0, 0, -0.035, {c: [M[1], '#d98a3e']})
      b.slab(ring(0.11), 0.3, 0, 0, -0.06, {c: '#1f8f92'})
      b.slab(ring(0.055), 0.3, 0, 0, -0.085, {c: '#fff0d8'})
      b.slab(ring(0.0), 0.3, 0, 0, -0.1, {c: ['#6a3fc0', '#b98aff'], glow: true})
      const spike = (x, y, dx, dy, l, r, c, d, glow) =>
        b.bar(
          [[x, y, -0.2], [x + dx * l * 0.6, y + dy * l * 0.6, -0.24 - l * 0.55], [x + dx * l, y + dy * l, -0.24 - l]],
          t => r * (t < 0.6 ? 1 : Math.max(0.04, 1 - (t - 0.6) * 2.4)),
          {c: [c, d], n: 5, seg: 6, smooth: false, glow},
        )
      for (let i = 0; i < 46; i++) {
        const t = ((i + 0.5) / 46) * 4.96,
          k = Math.floor(t),
          f = t - k,
          L = j => C[k][j] + (C[k + 1][j] - C[k][j]) * f,
          w = L(2) - 0.05
        if (w < 0.05) continue
        const u = ((i * 0.618) % 1) * 2 - 1,
          [c, d] = HUE[(i * 7) % 3]
        spike(
          L(0) + u * w,
          L(1),
          -u * 0.55,
          0.25 * (rnd(i, s + 4) - 0.4),
          0.14 + 0.24 * rnd(i, s + 7),
          0.045 + 0.045 * rnd(i, s + 9),
          c,
          d,
          i % 3 === 0,
        )
      }
      for (const [x, y, k] of [[0.62, 0.7, 3], [-0.6, 1.35, 1], [0.58, 2.5, 5], [-0.62, 3.2, 6], [0.3, 4.1, 7]])
        tuft(b, x, y, 0.13, k)
      for (let i = 0; i < 5; i++) {
        const x = (i % 2 ? -1 : 1) * (0.5 + 0.12 * i),
          y = 1 + 0.62 * i
        b.bar(
          [[x, y, -0.03], [x + 0.1, y - 0.25, -0.03], [x - 0.02, y - 0.5, -0.03]],
          t => 0.03 * (1 - 0.7 * t),
          {c: DARK, n: 4, smooth: false},
        )
      }
    })
}

export function buildCliffSpring() {
  addStillModel('Front · spring on the cliff', 'props0', cliff)
  addStillModel('Geode · seams in the stones', 'props0', seams)
  // local x south is park -z; the water steps from ledge to ledge
  const at = (x, y, out) => [40.29 - out, Y + y, -3.3 - x]
  let p = at(0.02, 8.0, 0.03)
  for (const [i, [x, y]] of LEDGE.entries()) {
    const out = 0.3 + 0.07 * i
    fall({from: p, to: at(x, y + 0.09, out - 0.04), w: 0.26 + 0.07 * i, speed: 2.6, bow: 0.6})
    p = at(x + (i < 3 ? (LEDGE[i + 1][0] - x) * 0.6 : 0.05), y + 0.09, out + 0.02)
  }
  fall({from: p, to: at(-0.02, 0.14, 0.42), w: 0.55, speed: 2.6, bow: 0.6})
  pool({
    outline: Array.from({length: 12}, (_, i) => {
      const a = (PI * i) / 11
      return [40.27 - 0.46 * sin(a), -3.3 + 1.0 * cos(a)]
    }),
    y: Y + 0.13,
    foam: 0.14,
  })
}
