// The shelf unit under the dig tray: leaning plum cheeks with worn brass, pale boards full of kits, two teal expedition crates, a row of
// specimen cases on the ledge, a plaster cast that somebody signed, and the belt of whoever just went for lunch.
import {Set3, T, block, slab, tube, turned, ring, hull, warp, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sculpt, brick, orb, limb, fuse, carve, hewn, lumpy} from '../../../style/pbr/sculpt.mjs'
import {FIXTURE, BOARD, BRASS, DARK_WOOD, PLASTER, TOOTH, IRON, LACQUER, CASE, HIDE, LEATHER} from './looks.mjs'
export const ready = true
const X0 = -3.4, X1 = 0.6, MID = -1.4, Z = -3.5
const COLORS = {red: '#d8452a', teal: '#1f8f88', violet: '#6a3aa8', ochre: '#d08a24', wine: '#a02458', crate: '#1d7f80', plum: '#5a2c5c'}
const at2 = (n, f) => Array.from({length: n}, (_, i) => f((i / n) * TAU))
export const lobes = (R, n = 24) => at2(n, a => { const q = R * (1 + 0.34 * Math.cos(3 * (a - PI / 2))); return [q * Math.cos(a), q * Math.sin(a)] })
const circle = (n, R) => at2(n, a => [R * Math.cos(a), R * Math.sin(a)])
const hole = (n, R, x = 0, y = 0) => circle(n, R).reverse().map(p => [p[0] + x, p[1] + y])
/** The picture signs of the dig, h thick, about r large, facing +z. */
export const SIGN = {
  giant: (r, h) => [slab(lobes(r * 0.8), h, h * 0.3, {holes: [hole(12, r * 0.3)]})],
  crystal: (r, h) => [[0, 1, 0.24, 0], [-0.52, 0.62, 0.17, 0.3], [0.52, 0.55, 0.17, -0.3]].map(([x, l, w, t]) => slab([[-w * 0.6, -0.72], [w * 0.6, -0.72], [w, l * 0.45], [0, l], [-w, l * 0.45]].map(([a, b]) => { const c = Math.cos(t), d = Math.sin(t); return [r * (x * 0.8 + a * c - b * d), r * (a * d + b * c)] }), h, h * 0.3)),
  rib: (r, h) => [slab([[-0.13, -0.95], [0.13, -0.95], [0.15, -0.1], [0.62, 0.5], [0.72, 0.9], [0.5, 0.98], [0.34, 0.62], [0.0, 0.24], [-0.34, 0.62], [-0.5, 0.98], [-0.72, 0.9], [-0.62, 0.5], [-0.15, -0.1]].map(p => p.map(v => v * r)), h, h * 0.3)],
  drops: (r, h) => [slab(circle(20, r * 0.92), h, h * 0.3, {holes: [hole(8, r * 0.2, 0, r * 0.42), hole(8, r * 0.2, -r * 0.38, -r * 0.25), hole(8, r * 0.2, r * 0.38, -r * 0.25)]})],
  rings: (r, h) => [slab(circle(20, r * 0.95), h, h * 0.3, {holes: [hole(16, r * 0.7)]}), slab(circle(16, r * 0.48), h, h * 0.3, {holes: [hole(12, r * 0.24)]})],
}

export function build() {
  const s = new Set3('table'),
    brass = (g, o) => s.add('brass', g, {...BRASS, ...o}),
    knob = (x, y, z, k = 1, d = 1) => brass(turned([[0.021, 0], [0.019, 0.008], [0.011, 0.015], [0, 0.017]].map(q => q.map(v => v * k)), 9).rotateX(d * PI / 2), {at: [x, y, z], smooth: 60})

  // ------------------------------------------------ the two cheeks. They lean out toward the foot, every part of them with the same lean
  for (const e of [-1, 1]) {
    const lean = g => warp(g, (x, y, z) => { const k = 1 - Math.min(1, Math.max(0, y / 1.42)); return [x + e * k * (0.02 + 0.32 * Math.max(0, x * e)), y, Z + z * (1 + 0.09 * k)] }).translate(e > 0 ? 0.6 : -3.4, 0, 0),
      part = (mat, w, h, d, x, y, z, bevel, o) => s.add(mat, lean(block(w, h, d, bevel).translate(e * x, y, z)), o)
    const plum = {along: 'y', ...FIXTURE}
    for (const z of [-0.41, 0.41]) part('paintedWood', 0.13, 1.4, 0.12, 0.075, 0.71, z, 0.016, plum) // stiles
    part('paintedWood', 0.085, 1.36, 0.78, 0.055, 0.7, 0, 0.01, plum) // the panel between them
    for (const [y, h] of [[0.12, 0.2], [0.74, 0.1], [1.35, 0.1]]) part('paintedWood', 0.115, h, 0.72, 0.066, y, 0, 0.012, {along: 'z', ...FIXTURE})
    for (const z of [-0.41, 0.41]) {
      const d = Math.sign(z)
      part('brass', 0.158, 0.15, 0.15, 0.072, 1.355, z + d * 0.004, 0.022, BRASS) // cap
      part('brass', 0.128, 0.02, 0.12, 0.072, 1.435, z + d * 0.004, 0.008, BRASS)
      part('brass', 0.156, 0.2, 0.15, 0.073, 0.1, z + d * 0.002, 0.02, BRASS) // shoe
      part('brass', 0.146, 0.09, 0.135, 0.075, 0.6, z + d * 0.003, 0.012, BRASS) // band
      part('brass', 0.022, 1.02, 0.02, 0.139, 0.78, z + d * 0.054, 0.006, {...BRASS, wear: 0.55}) // edge strip, bright from sleeves
      for (const y of [1.36, 0.6, 0.14]) s.add('brass', lean(turned([[0.02, 0], [0.018, 0.009], [0, 0.016]], 9).rotateX(d * PI / 2).translate(e * 0.07, y, z + d * (y === 0.6 ? 0.071 : 0.078))), {smooth: 60, ...BRASS})
    }
    // on the outside: a round window of brass with the giant's sign, and rivets
    s.add('brass', lean(ring(0.17, 0.013, {n: 26, m: 6}).rotateY(PI / 2).translate(e * 0.1, 1.04, 0)), {smooth: 60, ...BRASS})
    s.add('brass', lean(slab(lobes(0.1), 0.018, 0.005, {holes: [hole(12, 0.036)]}).rotateY(e * PI / 2).translate(e * 0.096, 1.04, 0)), {smooth: 30, ...BRASS})
    for (const z of [-0.26, 0, 0.26]) for (const y of [0.74, 0.17]) s.add('brass', lean(turned([[0.016, 0], [0.014, 0.008], [0, 0.013]], 8).rotateZ(-e * PI / 2).translate(e * 0.122, y, z)), {smooth: 60, ...BRASS})
  }

  // ------------------------------------------------ boards. Tops at 0.10, 0.45, 0.80, 1.15 (right) and 0.94 (left): products stand on them
  for (const [i, x] of Array.from({length: 13}, (_, i) => [i, X0 + (i + 0.5) * (4 / 13)])) s.add('wood', block(4 / 13 + 0.001, 1.4, 0.034 + 0.004 * (i % 2), 0.005), {at: [x, 0.72, Z], along: 'y', ...DARK_WOOD})
  for (const [x0, x1, y] of [[X0, X1, 0.1], [X0, X1, 0.45], [X0, X1, 0.8], [-2.3, X1, 1.15], [X0, -2.3, 0.94]])
    for (const e of [1, -1]) {
      const w = x1 - x0, x = (x0 + x1) / 2
      s.add('wood', block(w, 0.03, 0.44, 0.006), {at: [x, y - 0.015, Z + e * 0.24], along: 'x', ...BOARD})
      if (y === 0.8 || y === 0.94) continue // behind the apron
      s.add('wood', block(w, 0.046, 0.028, 0.01), {at: [x, y - 0.0235, Z + e * 0.471], along: 'x', ...BOARD}) // nosing
      brass(block(w, 0.009, 0.02, 0.003), {at: [x, y - 0.0505, Z + e * 0.468]})
    }
  s.add('paintedWood', block(0.04, 0.34, 0.9, 0.008), {at: [-2.3, 1.29, Z], along: 'y', ...FIXTURE}) // between the crates and the packs
  s.add('paintedWood', block(2.92, 0.03, 0.92, 0.008), {at: [-0.85, 1.465, Z], along: 'x', ...FIXTURE})
  s.add('paintedWood', block(4.0, 0.075, 0.03, 0.01), {at: [MID, 0.04, -3.05], along: 'x', ...FIXTURE})
  // label frames on the nosings, the larger ones stand up over the edge as grips
  const frame = (x, y, z, w, h, d = 0.014) => brass(slab([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], d, 0.004, {holes: [[[-w / 2 + 0.013, 0.012], [-w / 2 + 0.013, h - 0.013], [w / 2 - 0.013, h - 0.013], [w / 2 - 0.013, 0.012]]]}), {at: [x, y, z]})
  for (const [x, y] of [[-2.35, 0.45], [-0.75, 0.45], [0.2, 0.45], [-2.2, 0.1], [-1.0, 0.1], [0.2, 0.1]]) frame(x, y - 0.045, -3.012, 0.13, 0.042)
  for (const [x, y] of [[-3.2, 0.45], [-1.5, 0.45], [-3.2, 0.1]]) {
    frame(x, y - 0.042, -3.01, 0.25, 0.09, 0.02)
    s.add('paper', block(0.225, 0.06, 0.004, 0.001), {at: [x, y + 0.002, -3.004], a: '#b89a6c', b: '#6a4628', c: '#d8bf94', wear: 0.3, rough: 0.95, coat: 0})
    for (const e of [-1, 1]) brass(block(0.016, 0.026, 0.045, 0.005), {at: [x + e * 0.108, y + 0.012, -3.02]})
  }

  // ------------------------------------------------ the apron and its ledge
  for (const e of [1, -1]) {
    const z = Z + e * 0.505
    s.add('paintedWood', block(4.02, 0.128, 0.05, 0.012), {at: [MID, 0.856, z], along: 'x', ...FIXTURE})
    s.add('wood', block(4.0, 0.026, e > 0 ? 0.17 : 0.09, 0.009), {at: [MID, 0.937, e > 0 ? -2.977 : Z - 0.5], along: 'x', ...BOARD})
    // edges of brass, in lengths, so that no single one mirrors a lamp along the whole shelf
    for (let i = 0; i < 8; i++) for (const [y, dz] of [[0.915, 0.026], [0.797, 0.022]]) brass(block(0.494, 0.014, 0.016, 0.004), {at: [X0 + 0.25 + i * 0.5, y, z + e * dz], wear: 0.55})
    for (let i = 0; i < 9; i++) if (i !== 4) knob(MID + (i - 4) * 0.46, 0.856, z + e * 0.024, 1.25, e)
    // the sign of the giant in the middle, on a small shield
    brass(slab(circle(22, 0.078), 0.014, 0.005).rotateY(e > 0 ? 0 : PI), {at: [MID, 0.86, z + e * 0.024], smooth: 30})
    brass(slab(lobes(0.052), 0.02, 0.006, {holes: [hole(12, 0.018)]}).rotateY(e > 0 ? 0 : PI), {at: [MID, 0.856, z + e * 0.034], smooth: 30})
  }

  // ------------------------------------------------ two expedition crates, open where the kits stand in them
  const enamel = (g, color, o) => s.add('enamel', g, {tint: color, ...CASE, ...o})
  for (const cx of [-3.082, -2.568]) {
    const w = 0.505
    for (const e of [1, -1]) {
      const zf = Z + e * 0.47, // the front of this half
        put = o => ({...o, at: [cx + (o.at?.[0] ?? 0), o.at?.[1] ?? 0, zf + e * (o.at?.[2] ?? 0)]})
      // corner posts with brass feet
      for (const q of [-1, 1]) {
        enamel(block(0.044, 0.56, 0.044, 0.008), COLORS.crate, put({at: [q * (w / 2 - 0.022), 1.22, 0]}))
        brass(block(0.07, 0.07, 0.058, 0.012), put({at: [q * (w / 2 - 0.028), 0.98, 0.006]}))
        brass(block(0.06, 0.09, 0.054, 0.01), put({at: [q * (w / 2 - 0.022), 1.34, 0.006]}))
      }
      // a low front board, so that nothing slides out: a plum field, the giant's sign on a disc, a worn brass foot
      enamel(block(w - 0.03, 0.13, 0.022, 0.006), COLORS.crate, put({at: [0, 1.01, 0.002]}))
      enamel(block(w - 0.17, 0.085, 0.014, 0.005), COLORS.plum, put({at: [0, 1.022, 0.012]}))
      brass(block(w - 0.13, 0.026, 0.014, 0.004), put({at: [0, 0.962, 0.016]}))
      s.add('ivory', slab(circle(18, 0.04), 0.008, 0.002).rotateY(e > 0 ? 0 : PI), put({at: [0, 1.024, 0.017], ...TOOTH}))
      brass(slab(lobes(0.024), 0.008, 0.002, {holes: [hole(8, 0.009)]}).rotateY(e > 0 ? 0 : PI), put({at: [0, 1.023, 0.024]}))
      // the lid: a lip that grips the posts, a body with broken edges, a raised field
      const lid = (hw, hd, y0, y1, c) => hull([[hw, y0, hd - c], [hw - c, y0, hd], [hw - c, y0, -hd + c], [hw, y0, -hd + c]].flatMap(([x, y, z]) => [[x, y, z], [-x, y, z], [x, y1 - c, z], [-x, y1 - c, z], [x - c * 0.9, y1, z * (1 - c / hd)], [-x + c * 0.9, y1, z * (1 - c / hd)]]))
      enamel(lid(w / 2 + 0.004, 0.236, 0, 0.05, 0.008), COLORS.crate, put({at: [0, 1.478, -0.22]}))
      enamel(lid(w / 2 - 0.008, 0.226, 0, 0.1, 0.028), COLORS.crate, put({at: [0, 1.527, -0.222]}))
      brass(block(w + 0.012, 0.012, 0.014, 0.004), put({at: [0, 1.529, 0.012]}))
      // two straps over the lid, each with a buckle and a tongue
      for (const q of [-0.125, 0.125]) {
        const strap = [[-0.44, 1.632], [-0.03, 1.632], [-0.004, 1.615], [0.01, 1.59], [0.024, 1.53], [0.024, 1.4]]
        for (let i = 0; i < strap.length - 1; i++) {
          const [a, b] = [strap[i], strap[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1])
          brass(block(0.052, 0.012, l + 0.008, 0.003), put({at: [q, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2], turn: [-e * Math.atan2(b[1] - a[1], b[0] - a[0]), 0, 0]}))
        }
        brass(slab([[-0.042, -0.05], [0.042, -0.05], [0.042, 0.05], [-0.042, 0.05]], 0.022, 0.006, {holes: [[[-0.024, -0.03], [-0.024, 0.03], [0.024, 0.03], [0.024, -0.03]]]}), put({at: [q, 1.455, e > 0 ? 0.022 : 0.044]}))
        s.add('steel', block(0.016, 0.075, 0.016, 0.004), put({at: [q, 1.455, 0.045], ...IRON}))
        knob(cx + q, 1.415, zf + e * 0.03, 0.6, e)
      }
      for (const q of [-1, 1]) brass(hull([[0, 0, 0], [0.05, 0, 0], [0, 0, -0.05], [0, 0.05, 0], [0.05, 0.05, 0], [0, 0.05, -0.05], [0.006, 0.07, -0.006], [0.04, 0.066, -0.02], [0.02, 0.066, -0.04]].map(([x, y, z]) => [-q * x, y, e * z])), put({at: [q * (w / 2 + 0.008), 1.53, 0.01]}))
      if (e > 0) for (const q of [-0.2, 0, 0.2]) knob(cx + q, 1.565, zf + 0.004, 0.75)
    }
    enamel(block(w - 0.02, 0.5, 0.05, 0.008), COLORS.plum, {at: [cx, 1.21, Z]}) // the wall both halves share
  }

  // ------------------------------------------------ five specimen cases, each for one kind of find
  const F = -2.918 // their fronts
  ;[[-1.62, 0.34, 0.2, 'red', 'rings'], [-1.215, 0.39, 0.188, 'teal', 'crystal'], [-0.8, 0.38, 0.204, 'violet', 'rib'], [-0.395, 0.34, 0.194, 'ochre', 'giant'], [-0.035, 0.28, 0.2, 'wine', 'drops']].forEach(([x, w, h, color, sign], i) => {
    const y = 0.951, body = h * 0.66, turn = [0, [0.02, -0.015, 0.012, -0.03, 0.04][i], 0], m = new T.Matrix4().compose(new T.Vector3(x, y, F - 0.055), new T.Quaternion().setFromEuler(new T.Euler(...turn)), new T.Vector3(1, 1, 1)),
      c = {matrix: m}
    enamel(block(w, body, 0.105, 0.009), COLORS[color], {at: [0, body / 2, 0], ...c})
    enamel(hull([-1, 1].flatMap(q => [[q * (w / 2 + 0.005), 0, 0.057], [q * (w / 2 + 0.005), 0, -0.057], [q * (w / 2 + 0.005), 0.018, 0.057], [q * (w / 2 + 0.005), 0.018, -0.057], [q * (w / 2 - 0.004), h - body - 0.012, 0.05], [q * (w / 2 - 0.004), h - body - 0.012, -0.05], [q * (w / 2 - 0.018), h - body - 0.004, 0.036], [q * (w / 2 - 0.018), h - body - 0.004, -0.036]])), COLORS[color], {at: [0, body + 0.004, 0], ...c})
    s.add('vinyl', block(w - 0.004, 0.008, 0.102, 0.002), {at: [0, body + 0.001, 0], ...c, ...LEATHER}) // the seal
    for (const q of [-1, 1]) {
      brass(block(0.036, 0.034, 0.113, 0.007), {at: [q * (w / 2 - 0.013), 0.016, 0], ...c})
      brass(block(0.032, 0.03, 0.119, 0.007), {at: [q * (w / 2 - 0.008), h - 0.022, 0], ...c})
      brass(block(0.026, 0.044, 0.014, 0.004), {at: [q * w * 0.27, body + 0.004, 0.058], ...c}) // clasps
      brass(turned([[0.009, 0], [0.007, 0.006], [0, 0.008]], 7).rotateX(PI / 2), {at: [q * w * 0.27, body - 0.01, 0.064], smooth: 60, ...c})
    }
    // carrying handle, folded to the front
    s.add('brass', tube([[-0.055, 0, 0], [-0.052, 0.014, 0.004], [0, 0.02, 0.006], [0.052, 0.014, 0.004], [0.055, 0, 0]], 0.0065, {n: 6, steps: 12}), {at: [0, h - 0.004, 0.02], ...c, smooth: 60, ...BRASS})
    for (const g of SIGN[sign](0.054, 0.007)) s.add('ivory', g, {at: [0, body * 0.48, 0.0515], ...c, ...TOOTH})
  })

  // ------------------------------------------------ the plaster cast: a print of a ring with three drops, and the scribble of whoever found it
  {
    const x = 0.425, y = 0.955, lie = new T.Matrix4().compose(new T.Vector3(x, y + 0.012, -2.995), new T.Quaternion().setFromEuler(new T.Euler(-0.13, 0, 0.015)), new T.Vector3(1, 1, 1))
    const plate = hewn(0.012, brick([0, 0.205, 0], [0.17, 0.2, 0.038], 0.02), [[[1, 0.9, 0], 0.355], [[-1, 0.5, 0.1], 0.275], [[-0.8, 1.2, 0.2], 0.33], [[1, -0.35, 0], 0.13], [[-1, -0.7, 0], 0.115], [[0.12, 1, 0], 0.398]]),
      drop = a => { const [c, d] = [Math.sin(a), Math.cos(a)], o = [0.0, 0.215]; return limb([o[0] + c * 0.088, o[1] + d * 0.088, 0.042], [o[0] + c * 0.126, o[1] + d * 0.126, 0.046], 0.028, 0.04) }
    const print = (a, b, z) => { const d = Math.hypot(Math.hypot(a, b - 0.215) - 0.044, z - 0.034) - 0.024; return d }
    s.add('stone', sculpt(lumpy(0.002, 0.05, carve(0.005, plate, print, drop(0), drop(2.09), drop(-2.09)), 3), {lo: [-0.18, 0, -0.045], hi: [0.18, 0.41, 0.045], cell: 0.0115}), {matrix: lie, smooth: 38, ...PLASTER})
    // the scribble: one looping line
    s.add('vinyl', tube([[-0.02, 0.05], [0.0, 0.085], [0.018, 0.078], [0.004, 0.045], [0.03, 0.06], [0.04, 0.072], [0.047, 0.055], [0.06, 0.07], [0.068, 0.056], [0.082, 0.07], [0.12, 0.078]].map(([a, b]) => [a + 0.02, b - 0.012, 0.0385]), 0.0024, {n: 4, steps: 40}), {matrix: lie, smooth: 60, ...LEATHER})
    for (const q of [-0.115, 0.115]) {
      brass(block(0.042, 0.085, 0.016, 0.006), {at: [x + q, y + 0.038, -2.925]})
      brass(turned([[0.024, 0], [0.024, 0.01], [0.012, 0.016]], 10), {at: [x + q, y - 0.004, -2.918], smooth: 50})
      knob(x + q, y + 0.055, -2.917, 0.5)
      brass(block(0.03, 0.014, 0.1, 0.004), {at: [x + q, y + 0.004, -2.97]})
    }
  }

  // ------------------------------------------------ a leather loop on the right cheek: chisel, brush and pouch
  {
    const x = 0.665, y = 0.98, z = -2.955, hide = (g, o) => s.add('vinyl', g, {smooth: 0, ...HIDE, ...o})
    brass(turned([[0.026, 0], [0.026, 0.008], [0.012, 0.012], [0.012, 0.04], [0.02, 0.044], [0.018, 0.052], [0, 0.055]], 12).rotateX(PI / 2), {at: [x, y + 0.01, z - 0.02], smooth: 50})
    const band = (pts, w) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); hide(block(w, l + 0.012, 0.009, 0.003), {at: [x + (a[0] + b[0]) / 2, y + (a[1] + b[1]) / 2, z + 0.004 + (a[2] ?? 0)], turn: [0, 0, -Math.atan2(b[0] - a[0], b[1] - a[1])]}) } }
    band([[0.0, 0.05], [0.028, 0.045], [0.04, 0.0], [0.034, -0.12], [0.05, -0.2]], 0.026)
    band([[0.0, 0.052], [-0.028, 0.045], [-0.036, 0.0], [-0.024, -0.12], [-0.045, -0.2]], 0.026)
    hide(block(0.07, 0.05, 0.02, 0.006), {at: [x + 0.004, y - 0.1, z + 0.008]})
    brass(slab([[-0.034, -0.026], [0.034, -0.026], [0.034, 0.026], [-0.034, 0.026]], 0.012, 0.004, {holes: [[[-0.02, -0.013], [-0.02, 0.013], [0.02, 0.013], [0.02, -0.013]]]}), {at: [x + 0.004, y - 0.1, z + 0.014]})
    for (const q of [-1, 1]) brass(tube([[q * 0.05, -0.19], [q * 0.068, -0.215], [q * 0.06, -0.25], [q * 0.04, -0.245]].map(([a, b]) => [x + a, y + b, z + 0.012]), 0.0065, {n: 6}), {smooth: 60})
    // the pouch, a little open, with its flap stitched
    hide(hull([[-0.062, 0], [0.062, 0], [0.07, -0.1], [0.05, -0.17], [-0.05, -0.17], [-0.068, -0.1]].flatMap(([a, b]) => [[a, b, -0.018], [a * 0.93, b * 0.97 - 0.003, 0.03]])), {at: [x, y - 0.25, z + 0.012]})
    hide(hull([[-0.066, 0.004], [0.066, 0.004], [0.06, -0.05], [0.0, -0.08], [-0.06, -0.05]].flatMap(([a, b]) => [[a, b, 0.028], [a * 0.95, b * 0.95, 0.042]])), {at: [x, y - 0.25, z + 0.008]})
    knob(x, y - 0.31, z + 0.048, 0.65)
    // tools that stand in it
    s.add('steel', block(0.016, 0.13, 0.007, 0.003), {at: [x - 0.028, y - 0.21, z + 0.006], turn: [0, 0, 0.12], ...IRON})
    brass(turned([[0.012, 0], [0.013, 0.02], [0.009, 0.03]], 8), {at: [x + 0.03, y - 0.235, z + 0.008], smooth: 50, turn: [0, 0, -0.1]})
    s.add('paintedWood', turned([[0.0, 0], [0.012, 0.004], [0.015, 0.06], [0.011, 0.1], [0, 0.105]], 9), {at: [x + 0.03, y - 0.21, z + 0.008], turn: [0, 0, -0.1], smooth: 50, along: 'uv', ...LACQUER})
    s.add('paintedWood', turned([[0.0, 0], [0.013, 0.006], [0.017, 0.03], [0.014, 0.09], [0.018, 0.13], [0.012, 0.15], [0, 0.15]], 10), {at: [x + 0.004, y - 0.57, z + 0.006], smooth: 50, along: 'uv', ...LACQUER})
  }
  return {group: s.finish()}
}
