// The winged numbers over the desks and the two EXIT signs.
import {Set3, T, block, hull, slab, turned, tube, ring, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD as SHINY, DARK_GOLD as DARK, INK, GREEN, EMERALD, GILT} from './looks.mjs'
import {word} from './letters.mjs'
import {DESKS} from './desks.mjs'
import {star, fin, bulbs, smoothly} from './works.mjs'
export const ready = true
const SM = {smooth: 40},
  SIGN = [0, 2.49, 4.724], // the middle of a sign, x from its desk
  CREAM = GILT
/** A plate that is wider above than below. */
const plate = (top, low, y0, y1) => [[-low, y0], [low, y0], [top, y1], [-top, y1]]
/** The gem: six sides, pointed above and below, cut to a point in front and behind. */
const GEM = (() => {
  const rim = [[0, 0.13], [0.088, 0.066], [0.088, -0.05], [0, -0.105], [-0.088, -0.05], [-0.088, 0.066]]
  return hull([...rim.flatMap(([x, y]) => [[x, y, 0.022], [x, y, -0.022]]), [-0.012, 0.016, 0.085], [0.012, 0.016, -0.085]])
})()
const SETTING = (grow, hole, d) => {
  const o = g => [[0, 0.13 + g * 1.18], [0.088 + g, 0.066 + g * 0.55], [0.088 + g, -0.05 - g * 0.5], [0, -0.105 - g * 1.18], [-0.088 - g, -0.05 - g * 0.5], [-0.088 - g, 0.066 + g * 0.55]].reverse()
  return slab(o(grow), d, 0.01, {holes: [o(hole).reverse()]}).translate(0, 0, -d / 2)
}

export function build() {
  const s = smoothly(new Set3('signs')),
    // the signs hang before the sun of the planet machine: polished like the rest they would only show its glare
    GOLD = {...SHINY, a: '#e8c274', rough: 0.2, k: [0, 0.45]},
    DARK_GOLD = {...DARK, rough: 0.27},
    PLATE = {...INK, rough: 0.85, coat: 0},
    lit = [],
    ball = turned([[0.0185, 0], [0.014, 0.01], [0, 0.016]], 7).rotateX(PI / 2),
    frame = slab(plate(0.39, 0.335, -0.36, 0.36), 0.15, 0.016, {holes: [plate(0.315, 0.265, -0.285, 0.285).reverse()]}).translate(0, 0, -0.075),
    lip = slab(plate(0.365, 0.312, -0.335, 0.335), 0.186, 0.012, {holes: [plate(0.332, 0.28, -0.302, 0.302).reverse()]}).translate(0, 0, -0.093),
    inner = slab(plate(0.33, 0.278, -0.3, 0.3), 0.1, 0.006).translate(0, 0, -0.05),
    boss = turned([[0.06, 0], [0.06, 0.088], [0.049, 0.104], [0.032, 0.1], [0, 0.11]], 8).rotateX(PI / 2),
    fins = [[0.38, 0.16, 0.15], [0.33, 0.005, 0.14], [0.27, -0.14, 0.128]].map(([l, y, h]) => [fin(l, h, {thick: 0.13, lift: 0.26, n: 4}), y])
  DESKS.forEach((x, i) => {
    const o = [x + (i ? 0 : 0.18), SIGN[1], SIGN[2]], // desk 1 stands at the wall: its sign keeps clear of the letter rack and has no fins there
      put = (mat, g, look, at = [0, 0, 0], turn) => s.add(mat, g, {at: at.map((v, k) => v + o[k]), turn, ...look}),
      G = {...GOLD, ...(i === 3 && {a: '#8e622a', rough: 0.34}), ...SM}, // sign 4 hangs closest to the sun
      D = {...DARK_GOLD, ...SM}
    put('brass', frame, D)
    put('brass', lip, G)
    put('enamel', inner, PLATE)
    for (const e of [-1, 1]) {
      for (const [u, v] of [[0.352, 0.322], [0.3, -0.322]]) for (const b of [0, PI]) put('brass', boss, G, [e * u, v, 0], [0, b, 0])
      if (i || e > 0) fins.forEach(([g, y]) => put('brass', g, G, [e * (0.352 + 0.08 * y), y, 0], [0, e < 0 ? PI : 0, 0]))
      // the rail that holds the fins
      put('brass', block(0.04, 0.4, 0.11, 0.012), D, [e * 0.378, 0.03, 0], [0, 0, -e * 0.076])
      for (const b of [-1, 1]) for (const [u, v] of [[0.265, 0.235], [0.225, -0.235]]) put('enamel', star(0.022, {n: 4, high: 0.006, waist: 0.4}), {...GILT, ...SM}, [e * u, v, b * 0.051], [0, b < 0 ? PI : 0, 0])
    }
    // number: a brass channel with a red back, and a round bulb in every place
    const back = word(String(i + 1), {size: 0.44, depth: 0.014, bevel: 0, fat: 1.36}),
      n = word(String(i + 1), {size: 0.44, depth: 0.026, bevel: 0.008, fat: 1.02, step: 0.118})
    for (const b of [-1, 1]) {
      const turn = [0, b < 0 ? PI : 0, 0]
      put('brass', back.solid, {...GOLD, a: '#8a5220', b: '#3a1c08', ...SM}, [0, 0, b * 0.049], turn)
      put('enamel', n.solid, {a: '#b87410', b: '#5a2c08', c: '#96580a', rough: 0.22, wear: 0.15, ...SM}, [0, 0, b * 0.06], turn)
      for (const [u, v] of n.bulbs) lit.push(ball.clone().rotateY(turn[1]).translate(o[0] + u * b, o[1] + v, o[2] + b * 0.084))
    }
    // the gem in its setting, held by two curled leaves of brass
    put('crystal', GEM, EMERALD, [0, 0.5, 0])
    put('brass', SETTING(0.03, -0.004, 0.09), G, [0, 0.5, 0])
    put('brass', SETTING(0.018, -0.012, 0.07), D, [0, 0.5, 0])
    put('brass', block(0.3, 0.035, 0.12, 0.012), G, [0, 0.372, 0])
    for (const e of [-1, 1]) {
      put('brass', fin(0.12, 0.05, {thick: 0.06, lift: 0.3, n: 4}), G, [e * 0.045, 0.4, 0], [0, e < 0 ? PI : 0, 0])
      put('brass', turned([[0.026, -0.04], [0.032, -0.03], [0.032, 0.03], [0.026, 0.04]], 10).rotateX(PI / 2), G, [e * 0.17, 0.385, 0])
    }
    // mast down to the counter
    put('brass', turned([[0.075, -1.37], [0.075, -1.35], [0.05, -1.33], [0.028, -1.3], [0.021, -1.26], [0.021, -0.86], [0.034, -0.85], [0.034, -0.82], [0.021, -0.81], [0.021, -0.5], [0.04, -0.47], [0.04, -0.44], [0.06, -0.41], [0.075, -0.375], [0.075, -0.35]], 8), D)
    put('brass', block(0.22, 0.03, 0.12, 0.01), G, [0, -0.375, 0])
  })

  // ---- EXIT. Whoever looks at it sees the arrows point to the doors, toward +x
  const exit = ([x, y, z], w, h, size, big) => {
    const cut = (a, b, c) => [[-a + c, -b], [a - c, -b], [a - c, -b + c * 0.55], [a, -b + c], [a, b - c], [a - c, b - c * 0.55], [a - c, b], [-a + c, b], [-a + c, b - c * 0.55], [-a, b - c], [-a, -b + c], [-a + c, -b + c * 0.55]],
      put = (mat, g, look, at = [0, 0, 0], turn) => s.add(mat, g, {at: [x + at[0], y + at[1], z + at[2]], turn, ...look}),
      [a, b, c] = [w / 2, h / 2, h * 0.24],
      G = {...GOLD, ...SM}
    put('brass', slab(cut(a, b, c), 0.075, 0.012, {holes: [cut(a - 0.028, b - 0.028, c).reverse()]}).translate(0, 0, -0.0375), G)
    put('enamel', slab(cut(a - 0.024, b - 0.024, c), 0.05, 0.004).translate(0, 0, -0.025), GREEN)
    const t = word('EXIT', {size, depth: 0.02, bevel: 0.006}),
      k = size / 0.26
    for (const e of [-1, 1]) {
      const turn = [0, e < 0 ? PI : 0, 0]
      put('brass', slab(cut(a - 0.055, b - 0.055, c), 0.006, 0.002, {holes: [cut(a - 0.066, b - 0.066, c).reverse()]}), G, [0, 0, e * 0.0245], turn)
      put('enamel', t.solid, {...CREAM, ...SM}, [0, 0, e * 0.025], turn)
      const side = t.wide / 2 + 0.17 * k
      if (big) {
        for (const u of [-1, 1]) {
          put('enamel', slab([[-0.09, -0.012], [0.02, -0.012], [0.02, -0.05], [0.09, 0], [0.02, 0.05], [0.02, 0.012], [-0.09, 0.012]], 0.014, 0.004), {...CREAM, ...SM}, [u * side, 0, e * 0.025])
          put('enamel', star(0.05, {n: 4, high: 0.012, waist: 0.32}), {...GILT, ...SM}, [u * (side + 0.2), 0, e * 0.025], turn)
        }
      } else for (const u of [-1, 1]) put('enamel', star(0.05, {n: 4, high: 0.012, waist: 0.32}), {...GILT, ...SM}, [u * side, 0, e * 0.025], turn)
    }
    // scrolls above and below, with a drop in the middle
    for (const v of [-1, 1])
      for (const u of [-1, 1]) {
        const q = b + 0.002,
          m = h / 0.5
        put('brass', tube([[0.24, 0], [0.17, 0.012], [0.11, 0.05], [0.055, 0.07], [0.028, 0.045], [0.045, 0.024], [0.062, 0.036]].map(([i, j]) => [u * i * m * 1.35, v * (q + j * m * 1.2), 0]), i => 0.012 * m * (1.1 - 0.4 * i), {n: 6, steps: 16}), G)
        if (u > 0) put('enamel', star(0.05 * m, {n: 4, high: 0.016, waist: 0.4, both: true}), {...GILT, ...SM}, [0, v * (q + 0.07 * m), 0])
      }
    for (const u of [-1, 1]) {
      put('brass', turned([[0.022, 0], [0.022, 0.02], [0.009, 0.034], [0.009, 4.52 - y - b]], 8), {...DARK_GOLD, ...SM}, [u * (a - 0.2 * (w / 1.9) - 0.04), b, 0])
      put('brass', turned([[0.04, -0.03], [0.04, 0], [0.012, 0.0]].reverse().map(([r, q]) => [r, -q]), 8), {...DARK_GOLD, ...SM}, [u * (a - 0.2 * (w / 1.9) - 0.04), 4.5 - y, 0])
    }
  }
  exit([8.7, 2.82, 7.48], 1.9, 0.5, 0.26, true)
  exit([12.6, 2.98, 9.3], 1, 0.3, 0.15, false)
  s.own(bulbs(lit))
  return {group: s.finish()}
}
