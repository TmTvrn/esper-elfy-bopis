// The ceiling of the Star Post: red beams with brass shoes, and between them trays of violet boards. Some trays have a milky border with small
// lights in it, some a folded brass star. Nothing hangs lower than y 4.33.
import {Set3, T, block, turned, PI} from '../../../style/pbr/kit.mjs'
import {TIMBER, NIGHT, GOLD, DARK_GOLD, GREEN, BULB, CARTON, GIFTS} from './looks.mjs'
import {sparkle} from './walls.mjs'
import {HUB} from './rings.mjs'
export const ready = true
const LID = 4.555

/** A board under the ceiling, from x to x and z to z: its face at y looks down, its edges are cut and run up into the ceiling. */
// sides: true for all four, or the number of the one side that can be seen (0 toward -z, 1 +x, 2 +z, 3 -x)
function board(x0, z0, x1, z1, y, cut = 0.012, sides = true) {
  const o = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => [x, y + cut, z]),
    i = [[x0 + cut, z0 + cut], [x1 - cut, z0 + cut], [x1 - cut, z1 - cut], [x0 + cut, z1 - cut]].map(([x, z]) => [x, y, z]),
    top = o.map(([x, , z]) => [x, LID + 0.01, z]),
    pos = [...i[0], ...i[1], ...i[2], ...i[0], ...i[2], ...i[3]]
  for (let k = 0; k < 4; k++) {
    const j = (k + 1) % 4
    pos.push(...i[k], ...o[k], ...o[j], ...i[k], ...o[j], ...i[j])
    if (sides === true || sides === k) pos.push(...o[k], ...top[k], ...top[j], ...o[k], ...top[j], ...o[j])
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}

export function build() {
  const s = new Set3('ceiling'),
    TONES = [{...NIGHT, a: '#312954', c: '#42366c', wear: 0.12}, {...NIGHT, a: '#282046', b: '#120e24', c: '#382e5a', wear: 0.12}, {...NIGHT, a: '#3c2f5c', b: '#1a1430', c: '#4c3c6e', wear: 0.12}],
    MILK = {a: '#c4a8a4', b: '#6e5662', c: '#e2ccc0', rough: 0.45, wear: 0.15}, // the panes of the lit borders
    SLATE = {...GREEN, a: '#2a5a5c', b: '#12282c', c: '#1d4448', rough: 0.36, wear: 0.15},
    SPARK = {...BULB, a: '#ffb050', c: '#ffe9b0', k: [2.2]}
  s.add('enamel', block(28.35, 0.05, 12.2, 0.004), {at: [8.27, 4.58, 3.8], ...TONES[1]})
  const Z = [[-2.3, -0.72], [-0.48, 1.08], [1.22, 4.08], [4.22, 7.08], [7.22, 8.34], [8.58, 9.6]],
    main = Array.from({length: 10}, (_, i) => -5.5 + 3 * i)

  // ---- trays between the beams
  main.slice(0, 9).forEach((x, i) => {
    for (const [side, x0, x1] of [[0, x + 0.095, x + 1.275], [1, x + 1.725, x + 2.905]])
      Z.forEach(([z0, z1], j) => {
        if ([x0, x1].every(u => [z0, z1].every(v => Math.hypot((u - HUB[0]) / 3.42, (v - HUB[2]) / 2.05) < 1))) return // above the dial of the planet machine nobody sees it
        const lit = (i + j + side) % 2 === 0 && j > 0 && j < 5,
          e = 0.045,
          m = lit ? 0.14 : 0
        // a slim rail all round
        for (const [a, b, c, d, k] of [[x0, z0, x0 + e, z1, 1], [x1 - e, z0, x1, z1, 3], [x0 + e, z0, x1 - e, z0 + e, 2], [x0 + e, z1 - e, x1 - e, z1, 0]]) s.add('enamel', board(a, b, c, d, 4.512, 0.01, k), SLATE)
        const [a, b, c, d] = [x0 + e, z0 + e, x1 - e, z1 - e]
        if (lit) {
          for (const q of [[a, b, a + m, d], [c - m, b, c, d], [a + m, b, c - m, b + m], [a + m, d - m, c - m, d]]) s.add('enamel', board(...q, 4.532, 0.008, false), MILK)
          const n = Math.max(2, Math.round((d - b) / 0.62))
          for (const q of [a + m / 2, c - m / 2]) for (let k = 0; k < n; k++) if ((k * 7 + i * 3 + j) % 5) s.add('lamp', board(q - 0.017, b + ((k + 0.5) * (d - b)) / n - 0.017, q + 0.017, b + ((k + 0.5) * (d - b)) / n + 0.017, 4.524, 0.004, false), SPARK)
        }
        // boards, and a brass line round the field
        const n = j % 5 ? 4 : 2,
          w = (c - a - 2 * m) / n
        for (let k = 0; k < n; k++) s.add('enamel', board(a + m + k * w, b + m, a + m + (k + 1) * w, d - m, 4.543, 0.007, false), TONES[(k * 5 + i + 2 * j + side) % 3])
        const l = 0.05 + m
        if (j < 5)
          for (const q of [[a + l, b + l, a + l + 0.008, d - l], [c - l - 0.008, b + l, c - l, d - l], [a + l, b + l, c - l, b + l + 0.008], [a + l, d - l - 0.008, c - l, d - l]]) s.add('brass', board(...q, 4.5385, 0.002, false), DARK_GOLD)
      })
    // the long strip between the pair of small beams
    for (const [z0, z1] of Z) {
      s.add('enamel', board(x + 1.36, z0, x + 1.64, z1, 4.53, 0.01), SLATE)
      s.add('enamel', board(x + 1.45, z0 + 0.05, x + 1.55, z1 - 0.05, 4.516, 0.012), {...SLATE, a: '#7c94a0', b: '#3c4854', c: '#94a8ac'})
    }
  })

  // ---- beams, thick to thin
  for (const x of main) s.add('wood', block(0.18, 0.21, 12.1, 0.026), {at: [x, 4.465, 3.75], ...TIMBER, along: 'z'})
  for (const x of main.slice(0, 9)) for (const e of [-1, 1]) s.add('wood', block(0.1, 0.14, 9.2, 0.018), {at: [x + 1.5 + e * 0.175, 4.492, 3.93], ...TIMBER, along: 'z'})
  for (const z of [-0.6, 8.46]) {
    s.add('wood', block(28.3, 0.17, 0.23, 0.026), {at: [8.27, 4.455, z], ...TIMBER, along: 'x'})
    for (const e of [-1, 1]) s.add('brass', block(28.3, 0.014, 0.016, 0.004), {at: [8.27, 4.42, z + e * 0.118], ...DARK_GOLD})
  }
  for (const z of [1.15, 4.15, 7.15]) {
    s.add('enamel', block(28.3, 0.08, 0.13, 0.014), {at: [8.27, 4.512, z], ...SLATE})
    s.add('enamel', block(28.3, 0.03, 0.05, 0.01), {at: [8.27, 4.466, z], ...MILK, a: '#8c8494', b: '#443c4c', c: '#a89cac'})
  }
  // brass shoes with two bolts where beams cross, and small clips on the pairs
  const bolt = turned([[0.017, 0], [0.014, 0.01], [0, 0.013]], 6)
  for (const x of main)
    for (const z of [-0.6, 1.15, 4.15, 7.15, 8.46]) {
      const wide = z === -0.6 || z === 8.46
      s.add('brass', block(0.2, 0.1, wide ? 0.3 : 0.12, 0.014), {at: [x, 4.398, z], ...(wide ? GOLD : DARK_GOLD)})
      for (const e of wide ? [-1, 1] : [0]) s.add('brass', bolt, {at: [x, 4.348, z + e * 0.1], turn: [PI, 0, 0], ...DARK_GOLD})
    }
  for (const x of main.slice(0, 9)) for (const z of [1.15, 4.15, 7.15]) s.add('brass', block(0.47, 0.03, 0.07, 0.01), {at: [x + 1.5, 4.424, z], ...DARK_GOLD})

  // ---- folded stars, no two alike
  const rays = [[1, 0.5, 0.78, 0.42], [0.9, 0.46, 1, 0.5], [1, 0.42, 0.7, 0.55]]
  main.slice(0, 9).forEach((x, i) =>
    [[2.65, 0], [5.65, 1], [7.78, 0], [0.3, 1]].forEach(([z, side], j) => {
      const r = (j > 1 ? 0.4 : 0.46) * (0.88 + 0.12 * ((i * 5 + j * 3) % 4) / 1.5)
      s.add('brass', sparkle(r, 0.052, 0.22, rays[(i + j) % 3]), {at: [x + (side ? 2.315 : 0.685), 4.502, z], turn: [-PI / 2, 0.35 * ((i * 3 + j) % 5) - 0.6, 0], ...GOLD, a: '#ffdc96', wear: 0.2})
      s.add('brass', turned([[0.03, 0], [0.03, 0.05]], 8), {at: [x + (side ? 2.315 : 0.685), 4.5, z], ...DARK_GOLD})
    }),
  )
  // two letters that flew too high one day
  for (const [x, z, a] of [[0.95, 5.25, 0.5], [6.1, 7.6, -0.8]]) {
    s.add('paper', block(0.2, 0.012, 0.13, 0.003), {at: [x, 4.516, z], turn: [0.12, a, 0.07], ...CARTON, a: '#ecd8b0', c: '#fff4dc'})
    s.add('paper', turned([[0.018, 0], [0.014, 0.006], [0, 0.007]], 8), {at: [x, 4.51, z], turn: [PI + 0.12, a, 0.07], ...GIFTS[1]})
  }
  return {group: s.finish()}
}
