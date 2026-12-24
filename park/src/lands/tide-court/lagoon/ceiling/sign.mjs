// The LITTLE LAGOON sign. Drawn in "sign units": u to the right of its middle, v down, traced from the picture, and turned into meters
// on a plane in front of the camera, so what is drawn here lands on the same pixel there.
import {T, slab, tube, ring, ball} from '../../../../style/pbr/kit.mjs'
import {deep, bar, smooth, bolt, block, turned} from './shapes.mjs'

const ZB = -3.07, // face of the board
  px = (u, v) => [890.2 + u / 3.445, v / 3.445]
/** meters of a sign point at depth z */
const at = (u, v, z = ZB) => deep(...px(u, v), z)
const xy = (pts, z) => pts.map(([u, v]) => at(u, v, z).toArray().slice(0, 2))
const M = 1 / 795 // meters in one sign unit, near enough for thicknesses

const ENAMEL = {a: '#05786a', b: '#1c2a30', c: '#05544c', wear: 0.35, rough: 0.46, coat: 0.3, smooth: 40}
const SHADE = {a: '#06222c', b: '#0a1a20', c: '#041820', wear: 0, coat: 0.3, smooth: 40}
const BRASS = {a: '#dfa05a', b: '#4a2a14', c: '#4f8a72', wear: 0.6, rough: 0.26, smooth: 40}
const CREAM = {a: '#f8d49a', b: '#a0704a', c: '#ffedc8', wear: 0.35, coat: 0.5, rough: 0.3, k: [0], smooth: 40}

// right half of the frame's middle line, from the middle outward; the left half is its mirror picture
const TOP = [[0, 72], [170, 80], [300, 93], [440, 111], [560, 132], [640, 153], [692, 170]]
const BOTTOM = [[0, 345], [150, 352], [285, 372], [400, 398], [500, 418], [585, 424], [645, 414], [690, 390], [712, 357], [712, 323], [696, 303], [672, 300], [661, 314], [668, 327]]
const CURL = [[692, 170], [716, 182], [731, 201], [730, 220], [716, 235], [697, 235], [688, 222], [697, 212]] // inner curl at the top
const LOOP = [[725, 208], [765, 204], [797, 222], [816, 254], [818, 290], [803, 320], [774, 342], [740, 352], [712, 342]] // the outer C
const mirror = (pts, s) => pts.map(([u, v]) => [s * u, v])

// letters: width, then outlines with y going up, 130 high, stems 33
const oval = (w, h, ix = 0, iy = 0, n = 20) => Array.from({length: n}, (_, i) => {
  const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), sq = q => Math.sign(q) * Math.abs(q) ** 0.82
  return [w / 2 + (w / 2 - ix) * sq(c), h / 2 + (h / 2 - iy) * sq(s)]
})
const G = () => {
  const p = (a, ix, iy) => [52 + (52 - ix) * Math.cos((a * Math.PI) / 180), 65 + (65 - iy) * Math.sin((a * Math.PI) / 180)]
  const out = [38, 62, 90, 118, 146, 174, 202, 230, 258, 290, 320, 345].map(a => p(a, 0, 0))
  const back = [318, 290, 260, 230, 200, 170, 140, 110, 80, 55].map(a => p(a, 32, 29))
  return [...out, [104, 70], [52, 70], [52, 45], [72, 45], ...back, p(38, 24, 22)]
}
const GLYPHS = {
  L: [79, [[0, 0], [79, 0], [79, 29], [34, 29], [34, 130], [0, 130]]],
  I: [37, [[0, 0], [37, 0], [37, 130], [0, 130]]],
  T: [88, [[27, 0], [61, 0], [61, 101], [88, 101], [88, 130], [0, 130], [0, 101], [27, 101]]],
  E: [80, [[0, 0], [80, 0], [80, 29], [34, 29], [34, 52], [72, 52], [72, 79], [34, 79], [34, 101], [79, 101], [79, 130], [0, 130]]],
  A: [116, [[0, 0], [35, 0], [42, 27], [74, 27], [81, 0], [116, 0], [77, 130], [39, 130]], [[47, 52], [69, 52], [58, 95]]],
  G: [104, G()],
  O: [108, oval(108, 134), oval(108, 134, 33, 29, 14)],
  N: [103, [[0, 0], [32, 0], [32, 77], [72, 0], [103, 0], [103, 130], [71, 130], [71, 54], [31, 130], [0, 130]]],
}
const WORDS = [['L', -630], ['I', -545], ['T', -498], ['T', -397], ['L', -293], ['E', -197], ['L', -30], ['A', 56], ['G', 182], ['O', 298], ['O', 420], ['N', 539]]
const base = u => 297 + 45 * (u / 610) ** 2

export function sign(s) {
  // ---- board: one closed outline inside the middle line of the bar
  const right = [...smooth(TOP, 4), ...smooth(LOOP, 3).slice(1, -1), ...smooth(BOTTOM.slice(0, 9), 4).reverse()]
  const out = [...right.slice(0, -1), ...mirror(right, -1).reverse()]
  const clean = out.filter((p, i) => i === 0 || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 4)
  s.add('enamel', slab(xy(clean), 0.05, 0.01), {at: [0, 0, ZB - 0.05], ...ENAMEL})

  // ---- the brass frame: flat bar, bead on it, curls, C loops
  const width = (w0, w1) => t => (w0 + (w1 - w0) * Math.max(0, t - 0.55) / 0.45) * M
  for (const side of [1, -1]) {
    const run = (pts, per, w, z0, z1) => s.add('brass', bar(xy(smooth(mirror(pts, side), per), z1), w, z0, z1, {cut: 0.009}), BRASS)
    const bead = (pts, per, r, z) => s.add('brass', tube(xy(smooth(mirror(pts, side), per), z).map(p => [...p, z]), r, {n: 6, straight: true}), BRASS)
    // a dark seat under the bar, so the brass stands out against the glaze
    for (const [pts, w, dv] of [[TOP, 50, 7], [BOTTOM, 46, -6], [LOOP, 34, 0]]) s.add('enamel', bar(xy(smooth(mirror(pts.slice(0, pts === BOTTOM ? 9 : pts.length), side), 4).map(([u, v]) => [u, v + dv]), ZB), w * M, ZB - 0.02, ZB + 0.006, {cut: 0.004}), SHADE)
    run(TOP, 5, 36 * M, ZB - 0.052, ZB + 0.036)
    run(BOTTOM, 5, width(38, 17), ZB - 0.052, ZB + 0.036)
    run(CURL, 4, width(32, 17), ZB - 0.048, ZB + 0.042)
    run(LOOP, 4, 28 * M, ZB - 0.046, ZB + 0.028)
    bead(TOP, 5, 7 * M, ZB + 0.036)
    bead(BOTTOM.slice(0, 9), 5, 7 * M, ZB + 0.036)
    bead(LOOP, 4, 5.5 * M, ZB + 0.028)
    for (const [u, v] of [[697, 212], [668, 327], [712, 340]]) s.add('brass', bolt(12 * M, 10), {at: at(side * u, v, ZB + 0.04).toArray(), ...BRASS})
    for (const [u, v] of [[215, 85], [400, 106], [570, 134], [120, 350], [330, 382], [520, 421]]) s.add('brass', bolt(8.5 * M), {at: at(side * u, v, ZB + 0.037).toArray(), ...BRASS})

    // ---- the eye that carries the sign, on its own foot
    const eye = at(side * 652, 98, ZB - 0.01)
    s.add('brass', ring(38 * M, 12.5 * M, {n: 20, m: 8}), {at: eye.toArray(), ...BRASS})
    s.add('brass', ring(24 * M, 4 * M, {n: 16, m: 5}), {at: [eye.x, eye.y, eye.z + 0.008], ...BRASS})
    s.add('brass', bar(xy([[side * 620, 148], [side * 632, 128], [side * 650, 122], [side * 672, 130], [side * 694, 165]], ZB), 22 * M, ZB - 0.035, ZB + 0.012), BRASS)

    // ---- chain to a saddle on the near beam
    const from = at(side * 652, 62, ZB - 0.01),
      to = new T.Vector3(side < 0 ? -0.27 : 0.99, 3.555, -3.05),
      run_ = to.clone().sub(from),
      n = Math.round(run_.length() / 0.04),
      q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), run_.clone().normalize())
    for (let i = 0; i <= n; i++) {
      const link = ring(0.02, 0.0065, {n: 10, m: 5}).scale(0.8, 1.35, 1)
      if (i % 2) link.rotateY(Math.PI / 2)
      link.applyQuaternion(q)
      s.add('brass', link, {at: from.clone().addScaledVector(run_, i / n).toArray(), ...BRASS})
    }
    s.add('brass', block(0.1, 0.17, 0.25, 0.014), {at: [to.x, 3.628, -3.075], turn: [0.36, 0, 0], ...BRASS})
    s.add('brass', ring(0.03, 0.01, {n: 14, m: 6}), {at: [to.x, to.y - 0.012, to.z], turn: [0, Math.PI / 2, 0], ...BRASS})
    for (const dy of [-0.035, 0.04]) s.add('brass', bolt(0.013), {at: [to.x, 3.63 + dy, -2.943 + dy * 0.36], ...BRASS})
    // back strap under the eye, seen only from behind
    const top = at(side * 625, 140, ZB), low = at(side * 615, 400, ZB)
    s.add('brass', block(0.05, top.y - low.y, 0.014, 0.004), {at: [top.x, (top.y + low.y) / 2, ZB - 0.056], ...BRASS})
    for (const k of [0.15, 0.85]) s.add('brass', bolt(0.012), {at: [top.x, low.y + (top.y - low.y) * k, ZB - 0.062], turn: [Math.PI, 0, 0], ...BRASS})
  }

  // gold flecks in the glaze, where it has been rubbed
  for (const [u, v, r] of [[-735, 262, 5], [-690, 300, 3.5], [-596, 135, 4], [-430, 330, 3], [-262, 138, 3.5], [-120, 352, 3], [-70, 175, 4], [232, 345, 3], [352, 140, 4.5], [505, 372, 3], [655, 230, 3.5], [742, 268, 5], [725, 300, 3]]) s.add('brass', bolt(r * M, 6), {at: at(u, v, ZB + 0.001).toArray(), ...BRASS})

  // ---- letters, each standing over its own shadow
  for (const [c, left] of WORDS) {
    const [w, outline, hole] = GLYPHS[c]
    const place = (pts, du, dv, z) => xy(pts.map(([x, y]) => [left + x + du, base(left + x) - y + dv]), z)
    const cut = (du, dv, z, depth, bevel) => slab(place(outline, du, dv, z), depth, bevel, {holes: hole ? [place(hole, du, dv, z)] : []})
    s.add('enamel', cut(7, 10, ZB + 0.004, 0.007, 0.002), {at: [0, 0, ZB - 0.001], ...SHADE})
    s.add('ceramic', cut(0, 0, ZB + 0.034, 0.034, 0.0065), {at: [0, 0, ZB], ...CREAM})
  }

  // ---- crest: a brass cup and a fan of seven water petals that roll forward at the tips
  const cup = Array.from({length: 17}, (_, i) => [150 * Math.cos(Math.PI - (i / 16) * Math.PI), 96 - 98 * Math.sin((i / 16) * Math.PI)])
  s.add('brass', slab(xy([...cup, [104, 120], [60, 150], [0, 176], [-60, 150], [-104, 120]]), 0.035, 0.008), {at: [0, 0, ZB - 0.03], ...SHADE})
  s.add('brass', bar(xy(smooth([[-172, 108], ...cup.filter((_, i) => i % 2 === 0), [172, 108]], 3), ZB + 0.03), 24 * M, ZB - 0.02, ZB + 0.03), BRASS)
  for (const side of [1, -1]) s.add('brass', bar(xy(smooth(mirror([[172, 108], [150, 122], [122, 112], [128, 94], [144, 100]], side), 4), ZB + 0.03), 19 * M, ZB - 0.01, ZB + 0.032), BRASS)
  const HEART = [0, 162]
  for (const [deg, long, wide, lift] of [[-70, 108, 37, 0], [70, 108, 37, 0], [-46, 132, 42, 0.009], [46, 132, 42, 0.009], [-23, 148, 46, 0.018], [23, 148, 46, 0.018], [0, 168, 52, 0.028]]) {
    const a = (deg * Math.PI) / 180,
      N = 9,
      line = Array.from({length: N + 1}, (_, i) => {
        const t = i / N
        return [HEART[0] + Math.sin(a) * long * 1.13 * t, HEART[1] - Math.cos(a) * long * t]
      })
    const w = t => wide * 1.24 * M * (t < 0.72 ? 0.28 + 0.72 * Math.sin((t / 0.72) * Math.PI * 0.5) : Math.sqrt(Math.max(0.12, 1 - ((t - 0.72) / 0.3) ** 2)))
    s.add('enamel', bar(xy(line, ZB + 0.02), t => w(t) + 0.008, ZB - 0.012, ZB + 0.008 + lift * 0.6, {cut: 0.002, z: t => 0.028 * t ** 4}), SHADE)
    s.add('ceramic', bar(xy(line, ZB + 0.04), w, ZB - 0.004, ZB + 0.028 + lift, {cut: 0.011, z: t => 0.03 * t ** 4 - 0.002}), CREAM)
    // the tip rolls over into a little curl, and a fine vein runs up to it
    const tip = at(line[N][0], line[N][1], ZB + 0.04), z1 = ZB + 0.03 + lift + 0.028
    s.add('ceramic', ball(wide * M * 0.2, 1), {at: [tip.x - Math.sin(a) * 0.006, tip.y - Math.cos(a) * 0.006, z1], size: [1, 0.85, 0.8], ...CREAM})
    s.add('brass', tube(line.slice(1, 8).map((p, i) => [...at(p[0], p[1], ZB + 0.04).toArray().slice(0, 2), ZB + 0.029 + lift + 0.03 * ((i + 1) / N) ** 4]), t => 0.0035 - 0.002 * t, {n: 5, straight: true}), BRASS)
  }
  // the drop they rise from
  const heart = at(0, 150, ZB + 0.06)
  s.add('brass', ring(33 * M, 11 * M, {n: 18, m: 6}), {at: heart.toArray(), ...BRASS})
  s.add('ceramic', ball(28 * M, 1), {at: heart.toArray(), size: [1, 1, 0.8], ...CREAM})
}
