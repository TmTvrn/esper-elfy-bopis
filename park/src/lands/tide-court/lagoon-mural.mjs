// North wall of the Agate Lagoon paint shop: a mural of the lagoon at sunrise, drips running down to the skirting, brush marks at
// the ends, and a last patch that is only drawn, with the ladder still in front of it.
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {addStillModel} from '../../core/place-model.mjs'
const X0 = -35.35,
  X1 = -26.05,
  Z = 52.06,
  W = X1 - X0,
  SEA = ['#1d2f6f', '#1f5f9c', '#1fa0b8', '#4fd6c8', '#b8f5e0'],
  SKY = ['#3a1f66', '#7a2f8f', '#e0528f', '#ff9a5c', '#ffd98a']
const noise = i => {
  const v = Math.sin(i * 47.3 + 5.1) * 43758.5
  return v - Math.floor(v)
}

function mural(b) {
  // Seen from the north, so u runs from the viewer's left (east end) to the right (west end).
  b.at((X0 + X1) / 2, 0.08, Z, PI, () => {
    const flat = (pts, d, c, o = {}) => b.slab(pts, 0.02, 0, 0, -d, {c, ...o}),
      H = 4.55,
      done = -W / 2 + 2.3 // left of `done` the paint has not reached yet
    b.box(W, H, 0.06, 0, H / 2, 0, {c: '#d9c8bd'})
    b.box(W, 0.34, 0.16, 0, 0.17, -0.06, {c: '#3a2d5c', bevel: 0.02})
    b.box(W, 0.05, 0.2, 0, 0.36, -0.07, {c: '#e0a34a'})
    b.box(W + 0.1, 0.16, 0.24, 0, H, -0.08, {c: '#e0a34a', bevel: 0.04})
    for (const s of [-1, 1]) b.box(0.16, H, 0.2, s * (W / 2 - 0.02), H / 2, -0.06, {c: '#5b3357', bevel: 0.03})
    // sky in five ragged washes, brushed unevenly at the open end
    SKY.forEach((c, i) => {
      const y1 = H - 0.1 - i * 0.52,
        y0 = y1 - 0.62,
        P = [[W / 2 - 0.1, y0], [W / 2 - 0.1, y1]]
      for (let k = 0; k < 6; k++) P.push([done + noise(i * 9 + k) * 0.9 + (k % 2) * 0.35, y1 - ((y1 - y0) * (k + 0.5)) / 6])
      flat(P, 0.035 + i * 0.002, c)
    })
    // agate sun: rings inside rings
    const sun = [1.5, 2.55]
    ;['#fff0b0', '#ffb84a', '#ff6f61', '#c23b7a', '#ffe39a', '#ff9ec4'].forEach((c, i) => {
      const r = 1.12 - 0.17 * i,
        P = []
      for (let k = 0; k < 26; k++) {
        const a = (k * tau) / 26,
          q = r * (1 + 0.045 * sin(a * 3 + i) + 0.03 * sin(a * 5 + i * 2))
        P.push([sun[0] + q * cos(a), sun[1] + q * sin(a)])
      }
      flat(P, 0.05 + i * 0.006, c)
    })
    // five swells, each with a cream crest line; the nearest are the darkest
    SEA.slice().reverse()
      .forEach((c, i) => {
        const y = 2.05 - i * 0.36,
          A = 0.16 + 0.03 * i,
          x0 = done - 0.3 + noise(i + 40) * 1.1,
          top = x => y + A * sin(x * (1.7 - 0.16 * i) + i * 1.9) + 0.05 * sin(x * 4 + i),
          P = [[W / 2 - 0.1, 0.38], [x0, 0.38]]
        const n = 30,
          L = []
        for (let k = 0; k <= n; k++) {
          const x = x0 + ((W / 2 - 0.1 - x0) * k) / n
          L.push([x, top(x)])
        }
        flat([...P, ...L], 0.09 + i * 0.012, c)
        flat(
          [
            ...L.map(([x, q]) => [x, q + 0.035]),
            ...L.slice().reverse()
              .map(([x, q]) => [x, q - 0.03]),
          ],
          0.103 + i * 0.012,
          '#fff2d4',
        )
        for (let k = 2; k < n; k += 5)
          b.slab(
            [[-0.16, 0], [0, 0.035], [0.16, 0], [0, -0.03]],
            0.01,
            L[k][0],
            L[k][1] - 0.16,
            -0.108 - i * 0.012,
            {c: mix(c, '#ffffff', 0.45)},
          )
      })
    // a long-necked lagoon creature with crystal fins, painted across the swells
    const neck = []
    for (let k = 0; k <= 16; k++) {
      const t = k / 16
      neck.push([-1.9 + 0.55 * sin(t * 5.2) + t * 0.5, 1.15 + t * 2.05, -0.175])
    }
    b.bar(
      neck.map(([x, y, z]) => [x, y, z]),
      t => 0.26 - 0.15 * t,
      {c: '#7a4fd0', n: 6, seg: 20, s: [1, 1, 0.999]},
    )
    b.slab([[-0.34, 0], [-0.1, 0.22], [0.2, 0.16], [0.42, -0.02], [0.16, -0.16], [-0.16, -0.14]], 0.05, -1.2, 3.26, -0.24, {c: '#8f66e0'})
    b.cyl(0.075, 0.03, -1.12, 3.32, -0.29, {c: '#fff7d8', rx: PI / 2, n: 10})
    b.cyl(0.036, 0.035, -1.1, 3.31, -0.3, {c: '#1b1230', rx: PI / 2, n: 8})
    for (let k = 2; k < 15; k += 2) {
      const p = neck[k]
      b.slab([[0, -0.1], [0.34, 0.12], [0, 0.12]], 0.03, p[0] + 0.16, p[1], -0.2, {c: ['#4fd6c8', '#ffd98a', '#ff8fb0'][(k / 2) % 3]})
    }
    // wet drips off every colour, down over the skirting to the floor
    for (let i = 0; i < 26; i++) {
      const x = done + 0.2 + ((W / 2 - 0.35 - done) * (i + noise(i) * 0.6)) / 26,
        h = 0.35 + noise(i + 70) * 0.8,
        c = [...SEA, '#ff8fb0', '#ffd98a', '#7a4fd0'][Math.floor(noise(i + 20) * 8)]
      b.box(0.045 + 0.03 * noise(i + 3), h, 0.02, x, 0.62 + h / 2 - 0.24, -0.17, {c})
      b.ball(0.045 + 0.02 * noise(i + 3), x, 0.4, -0.175, {c, detail: 0, s: [1, 1.5, 0.5]})
      if (i % 4 === 0) {
        b.box(0.05, 0.36, 0.02, x, 0.19, -0.155, {c})
        b.cyl(0.14 + 0.1 * noise(i), 0.012, x, -0.07, -0.3, {c, n: 9})
      }
    }
    // the unpainted patch: pencil lines, tape, colour tests
    for (let i = 0; i < 5; i++) {
      const y = 2.05 - i * 0.36,
        P = []
      for (let k = 0; k <= 8; k++) {
        const x = -W / 2 + 0.2 + ((done + W / 2 - 0.1) * k) / 8
        P.push([x, y + (0.16 + 0.03 * i) * sin(x * (1.7 - 0.16 * i) + i * 1.9), -0.045])
      }
      b.bar(P, 0.009, {c: '#5b4a86', n: 4, seg: 16})
    }
    for (let i = 0; i < 6; i++) {
      const y = 1.1 + i * 0.19
      b.slab(
        [[-0.26, -0.06], [0.2 + 0.08 * (i % 3), -0.07], [0.25, 0.06], [-0.22, 0.07]],
        0.012,
        -W / 2 + 0.62,
        y + 1.6,
        -0.05,
        {c: [...SEA, '#ff8fb0'][i]},
      )
      b.box(0.22, 0.025, 0.005, -W / 2 + 1.12, y + 1.6, -0.05, {c: '#5b4a86'})
    }
    // pots, a tray and brushes on a dust sheet under the patch
    b.box(2.3, 0.012, 0.75, -W / 2 + 1.35, -0.07, -0.62, {c: '#e9dcd0'})
    for (let i = 0; i < 5; i++) {
      const x = -W / 2 + 0.45 + i * 0.34,
        z = -0.5 - 0.18 * (i % 2),
        c = SEA[i]
      b.cyl(0.13, 0.26, x, 0.06, z, {c: '#c9cfe0', n: 12})
      b.cyl(0.115, 0.01, x, 0.193, z, {c, n: 12})
      b.ring(0.13, 0.012, x, 0.19, z, {c, rx: PI / 2, n: 12, m: 4})
      b.bar([[x - 0.13, 0.18, z], [x, 0.3, z - 0.09], [x + 0.13, 0.18, z]], 0.007, {c: '#7d8aa8', n: 4})
    }
    b.bar([[-W / 2 + 0.8, 0.2, -0.5], [-W / 2 + 0.66, 0.62, -0.36]], 0.016, {c: '#c98b56', n: 5})
    b.box(0.1, 0.12, 0.04, -W / 2 + 0.83, 0.2, -0.52, {c: '#1fa0b8', rz: 0.3})
    // two lamps that wash the finished end
    for (const x of [-1.6, 2.6]) {
      b.bar([[x, 4.3, -0.1], [x, 4.42, -0.5], [x, 4.3, -0.72]], 0.028, {c: '#e0a34a', n: 6})
      b.lathe([[0.18, -0.12], [0.13, 0.02], [0.04, 0.08]], x, 4.25, -0.76, {c: '#8d5a2b', n: 10})
      b.ball(0.1, x, 4.15, -0.76, {c: '#ffe6b0', glow: true})
    }
  })
}

export function buildLagoonMural() {
  addStillModel('Lagoon · mural', 'props0', mural)
}
