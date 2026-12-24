// The paint and stencil ink counter of the print shop in Ink Arcade (level 0, x -14.0..-10.7, z 52.3..53.15 as authored).
// Coordinates: x, height, north (plan metres). Its default export also draws the Riftwick mineral stand and the Rotten Glitch
// figure, which belong to the same product run (317-328 and 337-339). Group names carry the level suffix: art30, art3G.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import ppLogo from '../../../assets/logos/paintpuddle-logo.png?inline'
import {PI, tau} from '../../core/math.mjs'
import {frame, canvasMat, decal} from '../../props/shop-frame.mjs'
import {PP, ppWall, paintpuddle, scribblepop} from './stencil-kits.mjs'
import {facing, hangPrints} from '../../merchandise/studio-prints.mjs'
const L0 = ctx.D.levels['0'] + 0.08

// arc radius, sweep (radians either side of its spoke), half width

// upright outline [viewer-right, up] with the lobe up

// Shared two-ink block for the relief drums, continuous proof and overhead fanfold.
function proofInk(g, w, h) {
  g.fillStyle = '#ffedc7'
  g.fillRect(0, 0, w, h)
  for (const x of [0.415, 0.5, 0.585]) {
    g.lineWidth = w * 0.059
    g.strokeStyle = '#00898b'
    g.beginPath()
    for (let j = 0; j <= 36; j++) g.lineTo(w * (x + 0.12 * sin((tau * j) / 36)), (h * j) / 36)
    g.stroke()
  }
  for (const [x, y, r] of [[0.195, 0.26, 0.14], [0.8, 0.74, 0.14]]) {
    g.beginPath()
    for (let j = 0; j < 10; j++) {
      const a = (j * PI) / 5 + 0.26,
        R = r * w * (j % 2 ? 0.57 : 1)
      g.lineTo(w * x + R * cos(a), h * y + R * sin(a))
    }
    g.closePath()
    g.lineJoin = 'round'
    g.strokeStyle = '#ec3d20'
    g.lineWidth = 0.045 * w
    g.stroke()
  }
  for (const [x, y] of [[0.79, 0.18], [0.9, 0.29], [0.21, 0.83], [0.12, 0.68]]) {
    g.fillStyle = '#ffa215'
    g.fillRect(x * w, y * h, 0.055 * w, 0.055 * w)
  }
  g.fillStyle = '#aa6245'
  for (let i = 0; i < 16; i++) for (let x of [0.024, 0.96]) g.fillRect(x * w, ((i + 0.25) * h) / 16, w * 0.014, h * 0.027)
}

// The ink counter. Coordinates in metres from the centre of its south edge, +z into the shop.
export function buildPrintCounter() {
  const X = -12.35,
    Z = 52.3,
    grp = ctx.group('art30')
  const plum = '#452455',
    wine = '#281633',
    coral = '#fb553f',
    gold = '#ec9034',
    lemon = '#ffe28b',
    aqua = '#37e7dc',
    berry = '#eb2366',
    ivory = '#fff0cc'
  const box = (x, y, z, w, h, d, c, L = false, ax = 0, ay = 0, az = 0) => ctx.box(X + x, L0 + y, Z + z, w, h, d, c, ax, ay, az, L)
  const seg = (p, q, r, c, l = false) => ctx.beam([X + p[0], L0 + p[1], Z + p[2]], [X + q[0], L0 + q[1], Z + q[2]], r, c, l)
  const disc = (x, y, z, r, d, c, l = false) => seg([x - d / 2, y, z], [x + d / 2, y, z], r, c, l)
  const jar = (x, y, z, r, d, c, l = false) => seg([x, y - d / 2, z], [x, y + d / 2, z], r, c, l)
  const gem = (x, y, z, a, b, d, c, l = false) => ctx.put('stone', X + x, L0 + y, Z + z, a, b, d, c, 0, 0, 0, l)
  const spire = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0, l = false) =>
    ctx.put('spire', X + x, L0 + y, Z + z, w, h, d, c, rx, ry, rz, l)
  // Two batches, one for shaded paper and one for the low-poly metal, glass and ink facets.
  const geo = () => ({pos: [], color: [], uv: []}),
    flat = geo(),
    paper = geo()
  function point(M, [x, y, z], c, [u, v] = [0, 0]) {
    M.pos.push(x, y, -z)
    M.color.push(...new T.Color(c).toArray())
    M.uv.push(u, v)
  }
  function tri(a, b, c, col, hi = col) {
    point(flat, a, col)
    point(flat, b, col)
    point(flat, c, hi)
  }
  function quad(a, b, c, d, lo, hi = lo) {
    tri(a, b, c, lo, hi)
    tri(c, d, a, hi, lo)
  }
  function flatRect(x0, x1, z0, z1, y, c0, c1 = c0) {
    quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], c0, c1)
  }
  function flatStar(cx, cy, cz, R, r, n, col, hi = col, plane = 'xz', rot = 0) {
    const pt = k => {
      const a = rot + (k * PI) / n,
        rd = k % 2 ? r : R
      return plane === 'xz'
        ? [cx + rd * cos(a), cy, cz + rd * sin(a)]
        : plane === 'xy'
          ? [cx + rd * cos(a), cy + rd * sin(a), cz]
          : [cx, cy + rd * sin(a), cz + rd * cos(a)]
    }
    for (let k = 0; k < n * 2; k++) tri(pt(k), pt(k + 1), [cx, cy, cz], col, hi)
  }
  function mesh(batch, map) {
    const b = new T.BufferGeometry()
    for (const [key, attr, n] of [['position', 'pos', 3], ['color', 'color', 3], ['uv', 'uv', 2]])
      b.setAttribute(key, new T.Float32BufferAttribute(batch[attr], n))
    const o = new T.Mesh(b, new T.MeshBasicMaterial({vertexColors: true, map, side: T.DoubleSide}))
    o.position.copy(V(X, L0, Z))
    grp.add(o)
  }
  // Local paths give the cross-section of a strip. Adjacent panels share the same winding and print phase.
  function print(path) {
    for (let i = 1; i < path.length; i++) {
      const edge = (j, u) => {
        const [x, y, z, w, v, c, t = 0] = path[j]
        point(paper, [x + (u - 0.5) * w, y + (u - 0.5) * t, z], c, [u, v])
      }
      edge(i - 1, 0)
      edge(i - 1, 1)
      edge(i, 1)
      edge(i, 1)
      edge(i, 0)
      edge(i - 1, 0)
    }
  }
  const head = (x, y, z, angle = 0, s = 1) => frame(X + x, L0 + y, Z + z, PI / 2 + angle, s)

  // ---- Painted floor contact shadows, dark berry work mat, sunlit canopy shafts & SW wax-star wayfinding ----
  // Exact floor heights relative to L0 (0.08): S2 inner field = 0, S2 peach border = -0.025, Station walkway = -0.08.
  // Deep mulberry contact shadow skirt hugging the Ink counter base inside S2 & across the peach threshold
  flatRect(-1.45, 1.68, -0.1, 0.96, 0.004, '#241136', '#3d1d4f') // tight counter base shadow on S2 mat
  flatRect(-1.62, 1.72, -0.29, -0.11, -0.021, '#3a1d44', '#9b6b76') // feathered shadow across peach threshold
  flatRect(-1.64, -1.46, -0.11, 0.98, -0.021, '#3a1d44', '#9b6b76') // west peach border shadow
  flatRect(-1.86, -1.65, -0.28, 1.02, -0.075, '#5c3c55', '#c79e88') // west walkway soft ambient shadow
  flatRect(-1.68, 1.78, -0.62, -0.3, -0.075, '#5c3c55', '#c79e88') // south walkway soft ambient shadow
  flatRect(1.62, 1.94, -0.08, 0.96, 0.004, '#2b153c', '#6e3a6b') // east counter overhang shadow
  // Dark berry work mat & peach threshold accent along the counter frontage
  flatRect(-1.44, 1.65, -0.09, 0.02, 0.005, '#53234c', '#6a2d5e')
  flatRect(-1.44, 1.65, -0.105, -0.088, 0.006, '#f6bfa6', '#ffd7b8')
  // FL-NW operable lift & foreground print rack painted floor contact shadow (Station walkway y = -0.075)
  flatRect(-1.72, -1.35, -2.45, -1.28, -0.075, '#311b44', '#9e7d82')
  flatRect(-1.35, -0.55, -1.3, -1.04, -0.075, '#311b44', '#9e7d82')
  // Slotted canopy sunlight shafts slanting cleanly across the cream aisle floor
  for (let i = 0; i < 4; i++) {
    const sx = -1.25 + i * 0.74
    quad([sx, -0.074, -1.24], [sx + 0.36, -0.074, -1.24], [sx + 0.58, -0.074, -0.34], [sx + 0.22, -0.074, -0.34], '#f6dfb8', '#ffefc9')
  }
  // Inset wax-star wayfinding band along the visible SW marigold path (flush on Station walkway y = -0.074)
  for (const [wx, wz, rot] of [[-2.18, 0.48, 0.18], [-2.14, 1.34, -0.12], [-2.1, 2.2, 0.24]]) {
    flatStar(wx, -0.074, wz, 0.2, 0.085, 5, '#f7c244', '#ffe484', 'xz', rot)
    flatStar(wx, -0.073, wz, 0.12, 0.052, 5, '#e09128', '#f8c44a', 'xz', rot)
  }

  // Recessed shelving. Stock stops short of the rim to leave real cast shadow gaps.
  box(0, 0.39, 0.57, 3.22, 0.73, 0.56, '#3a1a63')
  box(0, 0.41, 0.303, 3.21, 0.64, 0.045, '#200f37')
  box(0, 0.063, 0.43, 3.26, 0.126, 0.87, '#25104a')
  box(0, 0.025, -0.012, 3.28, 0.018, 0.012, '#199da4', true) // reflected peacock-cyan floor bounce along toe-kick
  // Deep violet counter with a broad gilt edge and corner stars, as on the 03/04 sheet.
  box(0, 0.79, 0.43, 3.3, 0.06, 0.9, '#4c2180')
  box(0, 0.806, -0.022, 3.33, 0.04, 0.022, gold, true)
  for (const x of [-1.658, 1.658]) box(x, 0.806, 0.43, 0.022, 0.04, 0.9, gold, true)
  for (const x of [-1.64, 1.64]) {
    box(x, 0.41, -0.02, 0.07, 0.72, 0.03, '#4a1f7a')
    for (const y of [0.1, 0.722]) flatStar(x, y, -0.04, 0.085, 0.03, 4, gold, lemon, 'xy', PI / 2)
  }
  box(0, 0.723, 0.43, 3.29, 0.085, 0.9, '#391866')
  // Low scalloped plum-and-brass paper guide lip on front & east rim (keeps full sightline to Paintpuddle & Wavy Stars)
  box(0, 0.828, -0.014, 3.29, 0.018, 0.016, '#522968')
  box(0, 0.838, -0.018, 3.29, 0.008, 0.009, gold, true)
  for (const y of [0.138, 0.752]) {
    box(0, y, 0.421, 3.28, 0.038, 0.886, '#6a3398')
    box(0, y + 0.009, -0.023, 3.29, 0.017, 0.014, lemon, true)
  }
  // Warm recessed apricot under-shelf lighting inside every cubby bay
  for (const [cx, w] of [[-1.18, 0.72], [-0.39, 0.68], [0.35, 0.64], [1.15, 0.76]]) {
    box(cx, 0.672, 0.085, w, 0.012, 0.038, '#ffcf75', true)
    flatRect(cx - w / 2, cx + w / 2, 0.01, 0.28, 0.159, '#1a1030', '#2a3f5c') // subtle cyan-tinted cubby floor bounce
  }
  for (const x of [-1.587, -0.77, -0.004, 0.71, 1.584]) {
    box(x, 0.41, 0.15, 0.07, 0.56, 0.32, '#48207a')
    box(x - 0.022, 0.41, -0.012, 0.009, 0.55, 0.008, '#b85378', true)
    gem(x, 0.682, -0.03, 0.048, 0.058, 0.027, gold, true)
    flatStar(x, 0.682, -0.046, 0.056, 0.024, 4, gold, lemon, 'xy', PI / 4) // crisp 4-point beveled corner star medallion
  }
  const face = head(0, 0, 0)
  face.sign('Puddle Pods', -0.029, 0.704, 1.17, 0.71, 0.091, PP.ink, lemon)
  face.sign('Wavy Stars', -0.029, 0.704, 0.39, 0.65, 0.091, '#2b1658', lemon)
  // Front-row Puddle Pods & Wavy Stars stock cartons + deep back-row gold-crown refill cartons
  for (let j = 0; j < 6; j++) {
    const x = [-1.426, -1.18, -0.934, -0.617, -0.397, -0.177][j],
      z = 0.014 + 0.012 * (j % 3),
      h = 0.458 - 0.017 * (j % 2)
    box(x, 0.158 + h / 2, z + 0.125, 0.211, h, 0.248, j < 3 ? '#f7be7f' : '#792266')
    box(x, 0.158 + h / 2, z, 0.201, h - 0.016, 0.008, j < 3 ? '#ffe8ba' : '#561f69', true)
    box(x, 0.164 + h, z + 0.019, 0.103, 0.008, 0.038, gold, true)
    box(x, 0.162 + h - 0.04, z - 0.004, 0.198, 0.006, 0.006, j < 3 ? '#d89452' : '#b855c9', true) // crisp lid crease seam
    if (j < 3) {
      const path = Array.from({length: 7}, (_, i) => [x + 0.039 * cos(i * 0.94), 0.178 + i * 0.045, z - 0.007])
      // Cropped teal tracks on the pod cartons.
      for (let i = 1; i < 7; i++)
        for (let k = -1; k <= 1; k++) {
          const edge = (j, d) => [path[j][0] + k * 0.023 + d, path[j][1], z - 0.007]
          quad(edge(i - 1, -0.009), edge(i - 1, 0.009), edge(i, 0.009), edge(i, -0.009), '#067f89', aqua)
        }
      seg([x - 0.064, 0.463, z - 0.018], [x + 0.064, 0.463, z - 0.018], 0.023, '#1bb3aa', true)
      for (let k = 0; k < 8; k++) {
        const p = (a, t) => [x + (0.036 + t) * cos((a * PI) / 4), 0.525 + (0.046 + t) * sin((a * PI) / 4), z - 0.009]
        quad(p(k, -0.009), p(k + 1, -0.009), p(k + 1, 0.009), p(k, 0.009), '#027580', '#11bdbe')
      }
      // Coloured pod indicator pips along the lower carton rim
      for (const [dx, pc] of [[-0.052, PP.pink], [-0.017, PP.orange], [0.017, PP.yellow], [0.052, PP.blue]])
        gem(x + dx, 0.188, z - 0.009, 0.011, 0.011, 0.006, pc, true)
      // Dark-indigo Doodlevolt refill sleeve tucked cleanly behind in the deep cubby recess
      box(x, 0.34, 0.265, 0.185, 0.34, 0.045, '#1d183b')
      flatStar(x, 0.45, 0.241, 0.048, 0.024, 5, gold, lemon, 'xy', 0)
    } else {
      for (const [r, c] of [[0.104, '#fc2b85'], [0.075, '#32123d'], [0.06, '#ffbe24']]) {
        const star = k => [
          x + r * (k % 2 ? 0.59 : 1) * sin((k * PI) / 5),
          0.385 + r * 1.28 * (k % 2 ? 0.59 : 1) * cos((k * PI) / 5),
          z - 0.014 + r * 0.07,
        ]
        for (let k = 0; k < 10; k++) tri(star(k), star(k + 1), [x, 0.385, z - 0.014 + r * 0.07], c)
      }
      for (const [dx, dy, sc] of [[-0.068, 0.52, aqua], [0.068, 0.24, lemon]])
        flatStar(x + dx, dy, z - 0.012, 0.018, 0.007, 4, sc, '#ffffff', 'xy', 0)
      // Stacked slim stencil refill envelopes above the cartons
      box(x, 0.632, 0.14, 0.195, 0.018, 0.21, ['#f12c91', '#ffd91a', '#ff7a1c'][j - 3], true)
    }
  }
  // Flat-file drawers in Cubby 3: drawer #2 pulled slightly ajar with colorful fresh print corners peeking out
  for (let j = 0; j < 4; j++) {
    const y = 0.222 + j * 0.13,
      z = j === 2 ? -0.004 : 0.05
    box(0.353, y, z + 0.118, 0.611, 0.113, 0.245, ['#118691', '#22bcaf', '#ec4779', '#fe9646'][j])
    box(0.353, y - 0.052, z - 0.004, 0.605, 0.009, 0.008, j < 2 ? '#6ef5e8' : '#ffb470', true) // cyan/warm lower drawer rim bounce
    box(0.353, y, z - 0.011, 0.225, 0.063, 0.024, gold, true)
    box(0.353, y, z - 0.026, 0.17, 0.035, 0.01, ivory, true)
    box(0.353, y + 0.047, z - 0.011, 0.12, 0.021, 0.032, wine)
    for (const sx of [-0.26, 0.26]) gem(0.353 + sx, y, z - 0.008, 0.011, 0.011, 0.008, gold, true) // brass drawer corner rivets
    if (j === 2) {
      // Peeking fresh colorful print sheets protruding 2.5 cm from the open berry drawer
      for (const [k, pc, ox] of [[0, ivory, -0.12], [1, aqua, 0.01], [2, coral, 0.13], [3, lemon, -0.04]]) {
        quad(
          [0.18 + ox, y + 0.048 + k * 0.005, -0.034],
          [0.42 + ox, y + 0.048 + k * 0.005, -0.034],
          [0.44 + ox, y + 0.05 + k * 0.005, 0.02],
          [0.19 + ox, y + 0.05 + k * 0.005, 0.02],
          pc,
          ivory,
        )
      }
    }
  }
  function roll(x, y, z, r, w, phase = 0) {
    const path = []
    for (let i = 0; i <= 16; i++) {
      const a = (tau * i) / 16,
        l = Math.round(195 + 59 * cos(a - 0.57))
      path.push([x, y + r * sin(a), z - r * cos(a), w, phase + i / 16, 'rgb(' + l + ',' + (l - 10) + ',' + (l - 16) + ')'])
    }
    print(path)
  }
  // Cubby 4: four staggered rolled color proofs with varied end-flanges & brass dowel cores
  for (const [y, z, r, ph, cap] of [
    [0.265, 0.145, 0.102, 0.24, coral],
    [0.495, 0.145, 0.096, 0.62, '#16b5a8'],
    [0.265, 0.345, 0.082, 0.08, berry],
    [0.515, 0.335, 0.076, 0.45, gold],
  ]) {
    roll(1.15, y, z, r, 0.615, ph)
    disc(1.15, y, z, 0.034, 0.78, gold)
    for (const x of [0.834, 1.466]) {
      disc(x, y, z, r + 0.004, 0.024, cap)
      disc(x + (x < 1.15 ? -0.014 : 0.014), y, z, 0.052, 0.012, lemon, true)
    }
  }
  // West end, matching flat files face the cross aisle, with index tabs and peeking proof paper on top drawer
  for (let j = 0; j < 3; j++) {
    const y = 0.23 + j * 0.171,
      pull = j === 2 ? -0.022 : 0
    box(-1.617 + pull, y, 0.43, 0.024, 0.145, 0.797, ['#633d79', '#833965', '#aa4969'][j])
    box(-1.635 + pull, y + 0.04, 0.43, 0.02, 0.024, 0.69, '#d6706b')
    box(-1.65 + pull, y, 0.43, 0.037, 0.062, 0.223, gold, true)
    box(-1.67 + pull, y, 0.43, 0.01, 0.029, 0.145, ivory, true)
    for (const sz of [-0.32, 0.32]) gem(-1.638 + pull, y, 0.43 + sz, 0.01, 0.01, 0.01, gold, true)
    box(-1.64 + pull, y + 0.048, 0.16, 0.012, 0.024, 0.09, [aqua, PP.yellow, PP.pink][j], true)
    if (j === 2) quad([-1.665, y + 0.068, 0.18], [-1.62, y + 0.068, 0.18], [-1.62, y + 0.068, 0.66], [-1.665, y + 0.068, 0.66], ivory, aqua)
  }

  // ---- Tabletop painted contact shadows (y = 0.822) so every merchandising prop sits with real weight ----
  flatRect(-1.62, -1.04, 0.06, 0.66, 0.822, '#1d0b38', '#4c2180') // under Paintpuddle wedge
  flatRect(-1.14, -0.74, 0.05, 0.46, 0.822, '#12283f', '#4c2180') // under teal brayer & paint swatch
  flatRect(-0.56, 0.56, -0.01, 0.49, 0.822, '#49325c', '#4c2180') // under Wavy Stars case, lid & paper
  flatRect(0.64, 1.24, 0.03, 0.32, 0.822, '#593f56', '#4c2180') // under fresh print sheets & coral brayer
  flatRect(1.24, 1.62, 0.04, 0.41, 0.822, '#3c1f40', '#4c2180') // under Chrome Splat ink tin
  flatRect(-1.6, -1.24, 0.62, 0.83, 0.822, '#4d2e4c', '#4c2180') // under west ink bottles

  // The original merchandising proofs are on separate risers. Keep the swatch visible at the corner.
  paintpuddle(head(-0.22, 0.82 * (1 - 0.98), -0.012, 0, 0.98))
  scribblepop(head(0.09, 0.82 * (1 - 0.86), -0.075, 0, 0.86))

  // ---- Individually crafted loose Paintpuddle gel pods on a ceramic swatch saucer (west foreground corner) ----
  jar(-1.49, 0.828, 0.11, 0.105, 0.014, PP.cream)
  jar(-1.49, 0.836, 0.11, 0.095, 0.006, '#e3d4b8')
  for (const [px, pz, col, hi, ang] of [[-1.53, 0.095, PP.pink, '#ff94c8', 0.45], [-1.45, 0.125, PP.yellow, '#fff6a0', -1.15]]) {
    ctx.put('round', X + px, L0 + 0.855, Z + pz, 0.048, 0.026, 0.031, col, 0, ang, 0, false)
    gem(px - 0.008, 0.874, pz - 0.005, 0.018, 0.009, 0.011, hi, true) // glossy pod specular highlight
    box(px, 0.846, pz, 0.074, 0.009, 0.044, '#f8f1e2', false, 0, ang, 0) // molded snap collar
    gem(px + 0.026, 0.855, pz, 0.01, 0.014, 0.014, '#dffaf8', true) // clear snap clip nub
  }
  // ---- Cluster of 3 colorful glass ink bottles (west rear counter corner, clear of wedge & Doodlevolt) ----
  const labels = []
  for (const [bx, bz, ic, ih, h, name] of [
    [-1.53, 0.72, '#ff3d2e', '#ff8ab8', 0.115, 'ink-magma'],
    [-1.41, 0.76, '#5a2cff', '#b9a4ff', 0.132, 'ink-squid'],
    [-1.31, 0.69, '#10c98a', '#a2fff7', 0.105, 'ink-moss'],
  ]) {
    box(bx, 0.82 + h / 2, bz, 0.078, h, 0.078, ic, true)
    box(bx, 0.82 + h * 0.82, bz, 0.082, h * 0.36, 0.082, '#5e4976') // shaded glass shoulder
    quad(
      [bx - 0.038, 0.82 + h * 0.15, bz - 0.041],
      [bx - 0.022, 0.82 + h * 0.15, bz - 0.041],
      [bx - 0.022, 0.82 + h * 0.92, bz - 0.041],
      [bx - 0.038, 0.82 + h * 0.92, bz - 0.041],
      ih,
      '#ffffff',
    )
    labels.push({key: name, w: 0.07, h: 0.07, on: facing([X + bx, L0 + 0.82 + h * 0.45, Z + bz - 0.0425], [0, -1])})
    jar(bx, 0.82 + h + 0.022, bz, 0.026, 0.036, gold, true) // fluted brass screw cap
    jar(bx, 0.82 + h + 0.043, bz, 0.028, 0.009, lemon, true)
  }
  // ---- Colorful fresh print sheets fan + brass star paperweight (east worktop, right of Wavy Stars paper) ----
  for (const [k, ox, oz, rot, accent] of [[0, 0.74, 0.14, -0.14, aqua], [1, 0.82, 0.17, 0.08, coral], [2, 0.89, 0.14, -0.05, berry]]) {
    const y = 0.826 + k * 0.005,
      c = cos(rot),
      s = sin(rot)
    const pt = (u, v) => [ox + u * c - v * s, y, oz + u * s + v * c]
    quad(pt(-0.11, -0.08), pt(0.11, -0.08), pt(0.11, 0.08), pt(-0.11, 0.08), '#f5e4c2', ivory)
    // Screenprinted mini motif on each fresh sheet
    if (k === 0) quad(pt(-0.07, -0.025), pt(0.07, -0.015), pt(0.07, 0.025), pt(-0.07, 0.015), '#047c86', accent)
    else if (k === 1) flatStar(ox, y + 0.002, oz, 0.052, 0.024, 5, accent, '#ff9642', 'xz', rot)
    else {
      flatStar(ox - 0.02, y + 0.002, oz, 0.042, 0.022, 6, accent, '#ff7ec2', 'xz', rot)
      quad(pt(0.02, -0.04), pt(0.07, -0.04), pt(0.07, 0.03), pt(0.02, 0.03), PP.blue, aqua)
    }
  }
  // Tiny brass star paperweight pinning the fresh sheets
  jar(0.73, 0.846, 0.09, 0.028, 0.014, gold, true)
  flatStar(0.73, 0.856, 0.09, 0.026, 0.011, 5, gold, lemon, 'xz', 0.3)
  // ---- Second tactile coral-orange accent brayer roller + fresh ridged coral paint swatch ----
  const brx = 1.08,
    brz = 0.11
  disc(brx, 0.862, brz, 0.042, 0.155, '#d43a1f')
  for (let k = -3; k <= 3; k++) disc(brx + k * 0.021, 0.862, brz, 0.047, 0.009, k % 2 ? coral : '#ff8252', true) // tactile ribbed coral drum
  for (const dx of [-0.085, 0.085]) {
    disc(brx + dx, 0.862, brz, 0.022, 0.014, gold, true)
    seg([brx + dx, 0.862, brz], [brx + dx * 0.7, 0.885, brz + 0.09], 0.011, gold)
  }
  seg([brx - 0.06, 0.885, brz + 0.09], [brx + 0.06, 0.885, brz + 0.09], 0.012, gold, true) // brass axle yoke
  seg([brx, 0.885, brz + 0.09], [brx + 0.02, 0.875, brz + 0.22], 0.022, plum) // ergonomic plum handle
  gem(brx + 0.024, 0.874, brz + 0.23, 0.024, 0.022, 0.024, '#7a3ea0')
  // 3-strand fresh coral swatch rolled just south of the coral brayer
  for (let j = -1; j <= 1; j++)
    quad(
      [brx - 0.06, 0.825, brz - 0.048 + j * 0.018],
      [brx + 0.06, 0.825, brz - 0.048 + j * 0.018],
      [brx + 0.05, 0.825, brz - 0.082 + j * 0.018],
      [brx - 0.05, 0.825, brz - 0.082 + j * 0.018],
      coral,
      '#ff8d63',
    )

  // The brand plaque fastens to the top of the peg bay. Leave the Doodlevolt tools below it.
  const logo = head(-0.5, 0, 2.53, -0.35)
  logo.B(0.048, 2.17, 0, 0.11, 1.12, 2.08, '#6a2850') // deep plum bevel shadow backing
  logo.B(0.028, 2.17, 0, 0.095, 1.07, 2.035, '#fff1db') // puffy cream 3D molded plaque border
  logo.B(0.039, 2.17, 0, 0.107, 1.053, 2.016, '#923c62')
  logo.plane('pp-wall', 512, 264, ppWall, -0.018, 2.17, 0, 1.978, 1.01)
  decal(logo, ppLogo, 512 / 264, -0.03, 2.17, 0, 1.809)
  for (const z of [-0.94, 0.94])
    for (const y of [1.712, 2.636]) {
      logo.D(-0.027, y, z, 0.032, 0.016, '#b55a2c')
      logo.D(-0.033, y, z, 0.022, 0.019, gold, true)
    }
  for (const x of [-1.25, 0.213]) box(x, 1.94, 2.89, 0.052, 0.685, 0.129, wine)

  // ---- Ink Parade Working Press: heightened cast-iron/mulberry cheeks, brass rollers, bolts & tension rods ----
  const shaft = 0.557,
    low = 1.486,
    high = 1.95
  for (const x of [-0.545, 1.293]) {
    // Stepped cast-iron mounting base with brass anchor hex bolts
    box(x, 0.858, 0.608, 0.22, 0.074, 0.5, wine)
    box(x, 0.896, 0.608, 0.185, 0.06, 0.451, '#3a1d4a')
    for (const dx of [-0.082, 0.082]) for (const dz of [-0.2, 0.2]) jar(x + dx, 0.905, 0.608 + dz, 0.016, 0.024, gold, true)
    // Main structural cheeks with dark recessed web cutouts & beveled mulberry edge highlights
    box(x, 1.454, 0.715, 0.118, 1.147, 0.147, plum)
    box(x, 1.46, 0.715, 0.126, 0.68, 0.072, wine) // recessed cast lightening pocket
    box(x, 1.799, 0.625, 0.112, 0.931, 0.126, plum, false, 0.293)
    box(x, 2.3, 0.6, 0.14, 0.085, 0.34, '#5c2c6d') // beveled upper arch crown cap
    box(x, 2.345, 0.6, 0.115, 0.022, 0.29, gold, true) // gilded crown bevel strip
    for (const y of [low, high, 2.217]) {
      disc(x, y, shaft, 0.136, 0.148, plum)
      disc(x, y, shaft, 0.115, 0.162, '#5e2c6b')
      disc(x, y, shaft, 0.09, 0.182, '#cf673d')
      disc(x, y, shaft, 0.044, 0.235, lemon, true)
    }
    box(x, 1.184, 0.521, 0.12, 0.14, 0.415, plum)
    box(x, 1.199, 0.302, 0.112, 0.062, 0.023, gold, true)
    flatStar(x, 1.2, 0.284, 0.044, 0.019, 5, gold, lemon, 'xy', 0) // embossed front cheek star crest
    seg([x, 0.9, 0.398], [x, 1.51, 0.56], 0.046, '#993658')
    seg([x, 0.92, 0.386], [x, 1.51, 0.545], 0.014, '#d96a88', true) // cast rib edge catchlight
  }
  // Horizontal brass cross-tie tension rods & coiled press springs spanning between the cheeks
  for (const [ty, tz] of [[1.05, 0.58], [1.24, 0.36], [2.1, 0.79]]) {
    disc(0.374, ty, tz, 0.022, 1.98, gold)
    for (const x of [-0.63, 1.38]) disc(x, ty, tz, 0.036, 0.032, lemon, true) // outer hex tension nuts
  }
  // Grooved brass paper nip-guide bar with 5 tension spring fingers right at the emergence nip
  disc(0.374, 1.724, 0.295, 0.018, 1.76, gold, true)
  for (let k = -2; k <= 2; k++) box(0.374 + k * 0.28, 1.724, 0.285, 0.028, 0.044, 0.032, lemon, true)
  // Two counter-rotating relief print drums with stepped cast-iron/brass end flanges & radial bolt rings
  for (const y of [low, high]) {
    roll(0.374, y, shaft, 0.23, 1.504, y === high ? 0.015 : 0.49)
    for (const s of [-1, 1]) {
      const cx = 0.374 + s * 0.785
      disc(cx, y, shaft, 0.232, 0.074, '#d63e26')
      disc(0.374 + s * 0.76, y, shaft, 0.238, 0.016, '#ff9a59', true)
      disc(0.374 + s * 0.832, y, shaft, 0.172, 0.044, '#341842') // beveled cast-iron flange collar
      disc(0.374 + s * 0.842, y, shaft, 0.158, 0.038, '#803049')
      disc(0.374 + s * 0.864, y, shaft, 0.068, 0.07, gold, true)
      // Six radial brass bolt heads on each drum endcap
      for (let b = 0; b < 6; b++) {
        const a = (b * PI) / 3 + (y === high ? 0.25 : 0)
        gem(0.374 + s * 0.826, y + 0.188 * sin(a), shaft + 0.188 * cos(a), 0.015, 0.015, 0.015, lemon, true)
      }
    }
  }
  // Open-spoked brass drive wheel with spoke rivets, bevel flange, meshed lower pinion, bronze idler gear & sculpted crank
  function wheel(y, r, n, ox = -0.702, oz = shaft) {
    const m = n * 2
    function at(i, s, dx = 0) {
      return [ox + dx, y + s * r * sin((i * tau) / m), oz + s * r * cos((i * tau) / m)]
    }
    for (let i = 0; i < m; i++) {
      const a = (i * tau) / m
      quad(at(i, 0.81, -0.039), at(i + 1, 0.81, -0.039), at(i + 1, 1, -0.039), at(i, 1, -0.039), gold, i % 4 ? '#ffc25f' : lemon)
      quad(at(i, 0.81, 0.039), at(i + 1, 0.81, 0.039), at(i + 1, 1, 0.039), at(i, 1, 0.039), '#cf6632', gold)
      for (const j of [0.81, 1])
        quad(at(i, j, -0.039), at(i + 1, j, -0.039), at(i + 1, j, 0.039), at(i, j, 0.039), i % 3 ? '#e78a23' : '#b5561e', '#883524')
      if (i % 2 === 0) box(...at(i, 1.036), 0.07, r * 0.121, 0.034, '#ffb229', false, a)
    }
    for (let i = 0; i < 6; i++) {
      box(...at((i * m) / 6, 0.5), 0.055, r * 0.115, r * 0.8, '#faac39', false, (i * PI) / 3)
      gem(...at((i * m) / 6, 0.89, -0.044), 0.014, 0.014, 0.012, lemon, true) // rim spoke rivets
    }
    disc(ox, y, oz, r * 0.29, 0.146, '#bd5e2a')
    disc(ox - 0.073, y, oz, r * 0.219, 0.046, lemon, true)
    disc(ox - 0.103, y, oz, r * 0.119, 0.03, '#832e24')
  }
  wheel(high, 0.292, 24)
  wheel(low, 0.149, 12)
  wheel(1.42, 0.108, 10, -0.68, 0.305) // meshed lower-front bronze idler gear
  seg([-0.813, high, shaft], [-0.813, 1.766, 0.373], 0.029, gold, true)
  disc(-0.856, 1.766, 0.373, 0.051, 0.103, gold)
  seg([-0.907, 1.766, 0.373], [-0.907, 1.528, 0.441], 0.025, lemon, true)
  // Tapered crimson hand crank grip with brass ferrule collar & domed end cap
  disc(-0.916, 1.528, 0.441, 0.042, 0.024, gold, true)
  disc(-0.962, 1.528, 0.441, 0.052, 0.11, coral, true)
  disc(-1.022, 1.528, 0.441, 0.04, 0.024, '#af143b')
  gem(-1.038, 1.528, 0.441, 0.02, 0.03, 0.03, lemon, true)
  // Under the valves the three colour stations have different ink levels, finial valves, highlight slivers & bubbles.
  disc(0.374, 2.228, shaft, 0.043, 1.74, gold)
  const inks = [[berry, '#9d1243', '#ff88b4'], ['#ffb10a', '#d34e0e', '#fff985'], ['#16d5da', '#094f87', '#83fff0']]
  for (const [k, x] of [-0.18, 0.37, 0.92].entries()) {
    const [c, shade, glint] = inks[k],
      h = 2.395,
      l = [0.26, 0.214, 0.161][k]
    disc(x, 2.233, shaft, 0.057, 0.48, shade)
    for (const sx of [-0.24, 0.24]) disc(x + sx, 2.233, shaft, 0.066, 0.024, '#a85c26') // bronze bearing collars
    for (let i = -3; i <= 3; i++) disc(x + i * 0.061, 2.233, shaft, 0.067, 0.038, c, true)
    // Brass metering T-valve & coloured feed pipe into each ink roller
    jar(x, h - 0.058, shaft, 0.044, 0.042, gold, true)
    const route = [[x, h - 0.03, 0.56], [x, h - 0.035, 0.347], [x + 0.099, h - 0.071, 0.321], [x + 0.099, 2.206, 0.33]]
    for (let j = 1; j < route.length; j++) seg(route[j - 1], route[j], 0.023, c, true)
    for (const y of [h - 0.032, h + 0.371]) jar(x, y, shaft, 0.095, 0.052, gold)
    for (const y of [h - 0.003, h + 0.342]) jar(x, y, shaft, 0.089, 0.013, lemon, true)
    // Turned brass finial cap & petcock cross-valve on top of every pear reservoir
    jar(x, h + 0.418, shaft, 0.042, 0.048, gold, true)
    gem(x, h + 0.454, shaft, 0.028, 0.028, 0.028, lemon, true)
    disc(x, h + 0.42, shaft, 0.013, 0.11, gold, true)
    const profile = [[0.063, 0], [0.133, 0.061], [0.166, 0.143], [0.17, l], [0.166, 0.291], [0.123, 0.33], [0.063, 0.351]]
    const v = (i, j) => [x + profile[j][0] * cos((i * PI) / 5), h + profile[j][1], shaft + profile[j][0] * sin((i * PI) / 5)]
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 6; j++) {
        const glass = j >= 3,
          s = [1, 2, 7].includes(i)
        const dark = glass ? (s ? '#8685a8' : '#4f385c') : s ? c : shade
        const light = glass ? (s ? '#f8f6ef' : '#b58d9f') : s || j === 2 ? glint : c
        quad(v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1), dark, light)
      }
    jar(x, h + l, shaft, 0.175, 0.014, glint, true)
    // Crisp vertical glass specular ribbon + extra luminous trapped ink bubbles
    quad(
      [x - 0.154, h + 0.08, shaft - 0.05],
      [x - 0.138, h + 0.08, shaft - 0.075],
      [x - 0.126, h + 0.3, shaft - 0.072],
      [x - 0.142, h + 0.3, shaft - 0.046],
      '#fff6ee',
      '#ffffff',
    )
    for (const [dx, dy, r] of [
      [-0.106, 0.074, 0.014],
      [-0.093, 0.114, 0.021],
      [-0.045, 0.131, 0.011],
      [0.042, 0.088, 0.015],
      [-0.02, 0.17, 0.012],
    ])
      gem(x + dx, h + dy, 0.424, r, r, r, glint, true)
    gem(x - 0.156, h + 0.204, 0.52, 0.016, 0.073, 0.026, '#fff6ee', true)
  }

  // ---- Twin articulated brass & mulberry overhead press task lamps (casting warm apricot workshop depth) ----
  for (const [lx, dir] of [[-0.545, 1], [1.293, -1]]) {
    const arm = [[lx, 2.34, 0.58], [lx, 2.62, 0.52], [lx + dir * 0.08, 2.74, 0.38], [lx + dir * 0.14, 2.68, 0.24]]
    for (let j = 1; j < arm.length; j++) {
      seg(arm[j - 1], arm[j], 0.02, gold, true)
      gem(...arm[j], 0.028, 0.028, 0.028, '#b55a2c')
    }
    const [sx, sy, sz] = arm[3]
    // Faceted plum-and-brass conical shade with bright apricot-gold inner reflector & warm glowing bulb
    const nS = 8,
      topR = 0.048,
      botR = 0.155,
      shH = 0.13
    for (let i = 0; i < nS; i++) {
      const a0 = (i * tau) / nS,
        a1 = ((i + 1) * tau) / nS
      const t0 = [sx + topR * cos(a0), sy, sz + topR * sin(a0)],
        t1 = [sx + topR * cos(a1), sy, sz + topR * sin(a1)]
      const b0 = [sx + botR * cos(a0), sy - shH, sz + botR * sin(a0)],
        b1 = [sx + botR * cos(a1), sy - shH, sz + botR * sin(a1)]
      quad(t0, t1, b1, b0, plum, '#7a387c')
      quad(
        b0,
        b1,
        [sx + topR * 0.6 * cos(a1), sy - 0.02, sz + topR * 0.6 * sin(a1)],
        [sx + topR * 0.6 * cos(a0), sy - 0.02, sz + topR * 0.6 * sin(a0)],
        '#ffa640',
        lemon,
      )
    }
    jar(sx, sy - shH + 0.006, sz, botR + 0.006, 0.014, gold, true) // brass shade rim
    gem(sx, sy - 0.088, sz, 0.048, 0.054, 0.048, '#fff4c2', true) // warm glowing task bulb
  }

  // ---- Compact multi-tier brass-wire drying print rack on the east rear corner of the press ----
  // Strictly inside counter footprint (x = 1.38..1.60, z = .54..0.84) so east guest aisle stays 100% open.
  for (const x of [1.39, 1.59]) {
    seg([x, 0.84, 0.82], [x, 1.62, 0.78], 0.014, plum)
    seg([x, 0.84, 0.58], [x, 1.62, 0.56], 0.014, plum)
    gem(x, 1.63, 0.78, 0.018, 0.018, 0.018, gold, true)
    gem(x, 1.63, 0.56, 0.018, 0.018, 0.018, gold, true)
  }
  const dryCols = [[aqua, '#047c86'], [coral, '#d63e26'], [berry, '#9d1243'], [PP.yellow, '#f5981a']]
  for (let t = 0; t < 4; t++) {
    const ry = 1.02 + t * 0.165
    seg([1.38, ry, 0.57], [1.6, ry, 0.57], 0.009, gold, true)
    seg([1.38, ry + 0.045, 0.8], [1.6, ry + 0.045, 0.8], 0.009, gold, true)
    // Freshly printed colorful sheet resting at an angle on each drying tier
    const [c1, c2] = dryCols[t]
    quad([1.4, ry + 0.008, 0.56], [1.58, ry + 0.008, 0.56], [1.58, ry + 0.052, 0.79], [1.4, ry + 0.052, 0.79], '#f7e4c0', ivory)
    quad([1.43, ry + 0.016, 0.59], [1.55, ry + 0.016, 0.59], [1.55, ry + 0.044, 0.75], [1.43, ry + 0.044, 0.75], c2, c1)
  }

  // Lit ink bands on the upper drum and a loose fresh print curling forward off the nip
  for (const [bx, bc] of [[-0.18, berry], [0.37, '#ffb10a'], [0.92, aqua]])
    disc(bx, high, shaft, 0.238, 0.07, bc, true)
  for (const [bx, bc] of [[0.1, aqua], [0.64, berry]])
    disc(bx, low, shaft, 0.238, 0.05, bc, true)
  print(
    [
      [0.62, 1.74, 0.3],
      [0.62, 1.83, 0.17],
      [0.62, 1.9, 0.03],
      [0.62, 1.9, -0.07],
      [0.62, 1.84, -0.13],
      [0.62, 1.75, -0.12],
      [0.62, 1.7, -0.06],
    ].map(([x, y, z], j) => [
      x,
      y,
      z,
      0.62,
      j * 0.2,
      ['#ffffff', '#fff1cb', '#ffe7ae', '#ffffff', '#ffd79a', '#fff6cd', '#ffe7ae'][j],
      0.03,
    ]),
  )
  // Paper stock and output tray. The web advances from the rear roll into the nip, bends down, then concertinas.
  disc(0.354, 1.916, 0.834, 0.182, 1.55, '#ffe3bb', true)
  for (const x of [-0.442, 1.144]) {
    disc(x, 1.916, 0.834, 0.082, 0.042, '#b85e2a')
    disc(x, 1.916, 0.834, 0.068, 0.066, gold, true)
  }
  box(0.331, 1.121, 0.222, 1.481, 0.056, 0.434, plum)
  box(0.331, 1.136, 0.002, 1.485, 0.039, 0.018, gold, true)
  flatRect(-0.39, 1.05, 0.02, 0.42, 1.151, '#ffdf9e', '#fff2cf') // warm task-lamp pool on catch tray
  const pleats = [
    [0.83, 1.728],
    [0.56, 1.718],
    [0.309, 1.718],
    [0.19, 1.7],
    [0.116, 1.62],
    [0.085, 1.49],
    [0.073, 1.382],
    [0.138, 1.177],
    [0.081, 1.289],
    [0.021, 1.159],
    [-0.027, 1.19],
  ]
  print(
    pleats.map(([z, y], j) => [
      0.35,
      y,
      z,
      1.262,
      j * 0.17,
      ['#c76753', '#fff9ee', '#ffe7ae', '#ffe7ae', '#ffffff', '#fff1cb', '#ffca83', '#b86a46', '#fff6cd', '#ca784b', '#fffce9'][j],
      j > 5 ? 0.022 * sin(j) : 0,
    ]),
  )
  // Oversize folded proof, hung clear of the canopy sign, with crisp brass binder rings at every hanger.
  const zig = []
  for (let j = 0; j <= 16; j++) {
    const x = -1.59 + j * 0.208,
      y = (j % 2 ? 2.78 : 3.2) + 0.074 * cos(j * 0.36),
      z = 1.04
    if (j % 4 === 0) {
      jar(x, (3.425 + y) / 2, z, 0.015, 3.425 - y, gold)
      box(x, y, z, 0.068, 0.079, 0.079, lemon, true)
      disc(x, y + 0.055, z, 0.034, 0.018, gold, true)
      gem(x, y - 0.032, z - 0.042, 0.016, 0.016, 0.016, coral, true)
    }
    zig.push([x, y, z])
  }
  for (let j = 1; j < zig.length; j++) {
    const edge = (i, t) => {
      const [x, y, z] = zig[i]
      point(paper, [x, y + 0.1 * t, z + 0.64 * t], i % 2 ? '#fff0b8' : '#ff5a3c', [t, i * 0.5])
    }
    edge(j - 1, 0)
    edge(j - 1, 1)
    edge(j, 1)
    edge(j, 1)
    edge(j, 0)
    edge(j - 1, 0)
  }
  // Brass incoming Star Post parcel tube with clear faceted glass sleeve, bolted flanges & star-sealed capsule inside.
  const pipe = [
    [-1.47, 3.41, 2.24],
    [-1.47, 2.902, 2.24],
    [-1.36, 2.791, 2.24],
    [-0.639, 2.791, 2.24],
    [-0.528, 2.773, 2.119],
    [-0.521, 2.396, 0.852],
    [-0.52, 2.281, 0.581],
  ]
  for (let i = 1; i < pipe.length; i++) {
    if (i === 3) {
      // Scroll capsule inside the clear sleeve
      disc(-1.02, 2.791, 2.24, 0.046, 0.34, '#ffdca0', true)
      for (const sx of [-1.17, -0.87]) disc(sx, 2.791, 2.24, 0.052, 0.024, gold, true)
      // Faceted glass-sheen barrel around the capsule (upper/lower specular highlights, open visual clarity)
      for (let s = 0; s < 8; s++) {
        const a0 = (s * tau) / 8,
          a1 = ((s + 1) * tau) / 8,
          r = 0.078
        const p = (x, a) => [x, 2.791 + r * sin(a), 2.24 + r * cos(a)]
        const cLo = [1, 2].includes(s) ? '#9cebf4' : '#57467b',
          cHi = [1, 2].includes(s) ? '#ffffff' : '#b9a8d8'
        if (s !== 5 && s !== 6) quad(p(-1.3, a0), p(-0.72, a0), p(-0.72, a1), p(-1.3, a1), cLo, cHi)
      }
    } else seg(pipe[i - 1], pipe[i], 0.041, gold)
  }
  for (const x of [-1.32, -1.28, -0.75, -0.71]) {
    disc(x, 2.791, 2.24, 0.086, 0.024, gold, true)
    for (let b = 0; b < 4; b++) {
      const a = (b * PI) / 2 + 0.4
      gem(x, 2.791 + 0.09 * sin(a), 2.24 + 0.09 * cos(a), 0.011, 0.011, 0.011, lemon, true)
    }
  }
  // Wall-mount brass hanger collars fastening the parcel tube
  for (const x of [-1.38, -0.66]) box(x, 2.791, 2.35, 0.045, 0.09, 0.14, '#8f4a24')
  flatStar(-1.02, 2.792, 2.155, 0.064, 0.028, 5, berry, '#ff7bb2', 'xy', 0.18)

  const seg0 = seg,
    gem0 = gem,
    spire0 = spire,
    tri0 = tri
  {
    const S = 1.55,
      PX = 1.0,
      PY = 1.164,
      PZ = 0.1,
      Tp = ([x, y, z]) => [PX + (x - PX - 0.05) * S, PY + (y - PY) * S, PZ + (z - PZ) * S]
    const seg = (p, q, r, c, l) => seg0(Tp(p), Tp(q), r * S, c, l)
    const gem = (x, y, z, a, b, d, c, l) => gem0(...Tp([x, y, z]), a * S, b * S, d * S, c, l)
    const spire = (x, y, z, w, h, d, c, rx, ry, rz, l) => spire0(...Tp([x, y, z]), w * S, h * S, d * S, c, rx, ry, rz, l)
    const tri = (a, b, c, col, hi) => tri0(Tp(a), Tp(b), Tp(c), col, hi)
    // ---- Folded Origami Proof Minder with pleated collar & paint-dipped brushes ----
    const origami = '#edaa82'
    for (const s of [-1, 1]) {
      const f = [1.05 + s * 0.103, 1.164, 0.107],
        k = [1.054 + s * 0.12, 1.247, 0.077]
      seg(f, k, 0.026, wine)
      seg(k, [1.045, 1.297, 0.161], 0.033, '#703755')
      gem(...f, 0.067, 0.026, 0.042, origami)
      tri([1.041, 1.457, 0.137], [1.051 + s * 0.119, 1.236, 0.143], [1.048, 1.283, 0.032], s > 0 ? origami : ivory, coral)
      const arm = [1.035 + s * 0.16, 1.417, 0.102],
        hand = s < 0 ? [0.87, 1.552, 0.083] : [1.226, 1.322, 0.072]
      seg([1.058, 1.383, 0.182], arm, 0.024, origami, true)
      seg(arm, hand, 0.017, ivory, true)
      gem(...hand, 0.026, 0.034, 0.032, ivory, true)
    }
    // Pleated origami neck collar ruffles
    for (let p = 0; p < 6; p++) {
      const a0 = -0.8 + p * 0.32,
        a1 = a0 + 0.26,
        r = 0.088
      tri(
        [1.04, 1.42, 0.1],
        [1.04 + r * sin(a0), 1.365, 0.1 - r * cos(a0)],
        [1.04 + r * sin(a1), 1.382, 0.1 - r * cos(a1)],
        p % 2 ? ivory : coral,
        origami,
      )
    }
    // Slung painter brushes with brightly dipped cyan, magenta & yellow bristle tips
    const dipCols = [aqua, berry, PP.yellow]
    for (let i = 0; i < 3; i++) {
      const tip = [1.247 + i * 0.037, 1.59 + i * 0.051, 0.217]
      seg([1.047, 1.287, 0.217], tip, 0.012, gold, true)
      gem(...tip, 0.021, 0.065, 0.02, '#341e49')
      spire(tip[0] + 0.006, tip[1] + 0.042, tip[2], 0.02, 0.038, 0.02, dipCols[i], 0, 0, -0.34, true)
    }
    const folds = [[0.849, 1.537, 0.12], [1.051, 1.763, 0.148], [1.213, 1.55, 0.124], [1.038, 1.405, 0.073]]
    for (let j = 0; j < 4; j++) {
      tri(folds[j], folds[(j + 1) % 4], [0.978, 1.562, -0.02], ['#ffdab6', '#ffd3ab', '#e8986b', '#ffd49d'][j], ivory)
      tri(folds[j], folds[(j + 1) % 4], [1.092, 1.57, 0.289], origami, ivory)
    }
    tri(folds[1], [1.134, 1.831, 0.156], [1.14, 1.787, 0.145], ivory, origami)
    tri([1.134, 1.831, 0.156], [1.14, 1.787, 0.145], [1.218, 1.738, 0.141], wine, origami)
    for (const x of [0.922, 1.04]) {
      const v = i => [x + (i % 2 ? 0.026 : 0.052) * cos((i * PI) / 10), 1.558 + (i % 2 ? 0.025 : 0.058) * sin((i * PI) / 10), -0.014]
      for (let i = 0; i < 20; i++) tri(v(i), v(i + 1), [x, 1.558, -0.016], '#6d3a55', '#180e29')
      gem(x - 0.005, 1.572, -0.022, 0.009, 0.012, 0.009, '#ffffff', true)
    }
    seg([0.946, 1.485, 0.008], [0.996, 1.47, 0.007], 0.006, wine)
    seg([0.996, 1.47, 0.007], [1.055, 1.51, 0.005], 0.006, wine)
  }

  // ---- Chrome-Violet Elastic Splat Mascot rising from its half-open brass-rimmed red ink tin ----
  const tx = 1.431
  jar(tx, 0.946, 0.218, 0.168, 0.22, '#c81349')
  for (const y of [0.846, 1.05]) jar(tx, y, 0.218, 0.178, 0.024, gold, true)
  jar(tx, 1.065, 0.218, 0.157, 0.01, wine)
  labels.push({key: 'ink-splat-tin', w: 0.2, h: 0.2, on: facing([X + tx, L0 + 0.944, Z + 0.036], [0, -1]), round: true})
  labels.push({key: 'ink-mini-drops', w: 0.2, h: 0.25, deep: 0.08, on: facing([X - 1.0, L0 + 0.945, Z + 0.3], [-0.25, -1])})
  hangPrints(grp, 'Wet Ink', labels)
  // Properly sculpted propped-open circular red ink tin lid with gold beveled rim & brass hinge
  const lx = 1.592,
    ly = 1.08,
    lz = 0.222,
    lr = 0.168
  ctx.put('post', X + lx, L0 + ly, Z + lz, lr, 0.028, lr, '#c81349', 0, 0, -0.92, false)
  ctx.put('post', X + lx, L0 + ly, Z + lz, lr + 0.01, 0.014, lr + 0.01, gold, 0, 0, -0.92, true)
  ctx.put('post', X + lx - 0.012, L0 + ly - 0.008, Z + lz, lr - 0.016, 0.01, lr - 0.016, wine, 0, 0, -0.92, false)
  box(1.575, 1.045, 0.222, 0.038, 0.028, 0.055, gold, true) // brass tin hinge
  gem(tx, 1.166, 0.186, 0.157, 0.149, 0.145, '#6d45b2', true)
  // Faceted chrome-lavender highlight crown + three glossy upturned droplet antennae
  for (const [x, y, z] of [[1.282, 1.288, 0.149], [1.507, 1.422, 0.216], [1.581, 1.245, 0.196]]) {
    tri([tx - 0.118, 1.199, 0.139], [tx + 0.089, 1.207, 0.107], [x, y, z], '#492880', '#c9aaff')
    gem(x, y, z, 0.038, 0.043, 0.039, '#b6a2ff', true)
    gem(x - 0.019, y + 0.017, z - 0.017, 0.013, 0.012, 0.015, '#ffffff', true)
  }
  // Dripping violet ink bead over the tin's front brass rim
  gem(tx - 0.09, 1.045, 0.046, 0.024, 0.032, 0.018, '#9d66ff', true)
  for (const x of [1.338, 1.435]) {
    gem(x, 1.2, 0.076, 0.039, 0.054, 0.033, '#311347', true)
    gem(x - 0.005, 1.205, 0.054, 0.022, 0.035, 0.024, '#ff6fc4', true)
    gem(x - 0.012, 1.222, 0.036, 0.009, 0.011, 0.008, '#ffffff', true)
  }
  tri([1.307, 1.16, 0.069], [1.466, 1.162, 0.046], [1.366, 1.095, 0.037], wine, berry)
  tri([1.322, 1.15, 0.058], [1.453, 1.155, 0.036], [1.363, 1.129, 0.032], ivory)

  // ---- Two additional pocket-sized Mini Ink-Drop Alien Mascots (Berry-Pink & Cyan) ----
  function inkDropMascot(mx, my, mz, cBody, cHi, cDark, cEye, scale = 1) {
    // Glossy painted puddle base
    flatStar(mx, my + 0.004, mz, 0.095 * scale, 0.072 * scale, 6, cDark, cBody, 'xz', 0.2)
    // Plump teardrop alien body with curved top splash-tip & twin cheeky cheek-splats
    gem(mx, my + 0.072 * scale, mz, 0.068 * scale, 0.074 * scale, 0.064 * scale, cBody, true)
    spire(mx, my + 0.145 * scale, mz, 0.042 * scale, 0.072 * scale, 0.042 * scale, cHi, 0, 0, 0.18, true)
    for (const s of [-1, 1]) {
      gem(mx + s * 0.056 * scale, my + 0.095 * scale, mz + 0.006 * scale, 0.022 * scale, 0.028 * scale, 0.022 * scale, cHi, true)
      gem(mx + s * 0.026 * scale, my + 0.086 * scale, mz - 0.054 * scale, 0.019 * scale, 0.024 * scale, 0.014 * scale, '#241038', true)
      gem(mx + s * 0.025 * scale, my + 0.089 * scale, mz - 0.064 * scale, 0.012 * scale, 0.016 * scale, 0.009 * scale, cEye, true)
      gem(mx + s * 0.021 * scale, my + 0.096 * scale, mz - 0.07 * scale, 0.005 * scale, 0.006 * scale, 0.005 * scale, '#ffffff', true)
    }
    // Happy crescent grin
    tri(
      [mx - 0.024 * scale, my + 0.058 * scale, mz - 0.058 * scale],
      [mx + 0.024 * scale, my + 0.058 * scale, mz - 0.058 * scale],
      [mx, my + 0.04 * scale, mz - 0.062 * scale],
      '#241038',
      ivory,
    )
  }
  inkDropMascot(-1.16, 0.82, 0.04, berry, '#ff7ec2', '#8c1242', aqua, 0.92) // Berry-Pink helper beside Paintpuddle swatch
  inkDropMascot(-0.35, 1.15, 0.14, '#16d5da', '#83fff0', '#0a6b8a', lemon, 0.96) // Cyan helper perched on west press tray lip

  // ---- Foreground Graphic Print Rack & Crisp Operable Lift FL-NW Reveal ----
  // Rack backing is trimmed back 11 cm on the north side (z_world <= 50.86) to cleanly reveal FL-NW's NW corner,
  // uninterrupted yellow safety bands, and a crisp illuminated operable lift badge & floor call column.
  const rack = frame(-13.707, 0, 50.492, 0)
  rack.B(0, 1.745, -0.055, 0.011, 2.58, 0.854, '#2b1d46')
  for (const z of [-0.445, 0.355]) {
    rack.B(-0.014, 1.714, z, 0.02, 2.34, 0.034, '#653667')
    rack.B(-0.027, 1.714, z, 0.007, 2.29, 0.008, '#bc5b72', true)
  }
  // Operable lift FL-NW corner trim, illuminated cyan [O] lift emblem & 4-deck floor status / call panel (z_local = +.375..+.505)
  // Chamfered brass & plum corner guard split cleanly around the 3 yellow safety bands (y = 0.30..0.39, 1.67..1.76, 3.04..3.13)
  for (const [y0, y1] of [[0.42, 1.64], [1.79, 3.01]]) {
    const ym = (y0 + y1) / 2,
      yh = y1 - y0
    rack.B(-0.008, ym, 0.505, 0.026, yh, 0.026, '#3a255c')
    rack.B(-0.018, ym, 0.512, 0.012, yh - 0.02, 0.012, gold, true)
  }
  // Upper operable lift portal badge [O] + ▲/▼ travel arrows (y = 1.94..2.38, directly above mid yellow safety band)
  rack.B(-0.012, 2.14, 0.432, 0.024, 0.44, 0.118, '#1b1433')
  rack.B(-0.019, 2.14, 0.432, 0.012, 0.452, 0.128, gold)
  rack.B(-0.025, 2.14, 0.432, 0.008, 0.418, 0.102, '#191230')
  // Glowing cyan square-with-circle lift icon [O] in flat (rack local -> printCounter local: dx = -1.357, dy = -0.08, dz = -1.808)
  const liftX = -1.387,
    liftY = 2.14 - L0,
    liftZ = -1.376
  for (const [y0, y1, z0, z1] of [
    [0.048, 0.062, -0.044, 0.044],
    [-0.062, -0.048, -0.044, 0.044],
    [-0.062, 0.062, -0.044, -0.032],
    [-0.062, 0.062, 0.032, 0.044],
  ]) {
    quad(
      [liftX, liftY + y0, liftZ + z0],
      [liftX, liftY + y0, liftZ + z1],
      [liftX, liftY + y1, liftZ + z1],
      [liftX, liftY + y1, liftZ + z0],
      aqua,
      '#a2fff7',
    )
  }
  for (let i = 0; i < 10; i++) {
    const a0 = (i * tau) / 10,
      a1 = ((i + 1) * tau) / 10
    quad(
      [liftX, liftY + 0.026 * sin(a0), liftZ + 0.026 * cos(a0)],
      [liftX, liftY + 0.026 * sin(a1), liftZ + 0.026 * cos(a1)],
      [liftX, liftY + 0.015 * sin(a1), liftZ + 0.015 * cos(a1)],
      [liftX, liftY + 0.015 * sin(a0), liftZ + 0.015 * cos(a0)],
      aqua,
      '#ffffff',
    )
  }
  // Glowing ▲ / ▼ direction chevrons above & below the [O] icon
  tri([liftX, liftY + 0.092, liftZ - 0.028], [liftX, liftY + 0.092, liftZ + 0.028], [liftX, liftY + 0.138, liftZ], lemon, '#ffffff')
  tri([liftX, liftY - 0.092, liftZ - 0.028], [liftX, liftY - 0.092, liftZ + 0.028], [liftX, liftY - 0.138, liftZ], aqua, '#ffffff')
  // Mid 4-deck lift readout (B · 0 · 1 · 2, active ground deck 0 lit bright) + glowing cyan call button (y = 1.06..1.54)
  rack.B(-0.012, 1.3, 0.432, 0.024, 0.46, 0.116, '#1b1433')
  rack.B(-0.019, 1.3, 0.432, 0.012, 0.472, 0.126, gold)
  rack.B(-0.025, 1.3, 0.432, 0.008, 0.438, 0.1, '#191230')
  for (let d = 0; d < 4; d++) {
    const active = d === 1 // deck 0 (Station) lit
    rack.B(-0.031, 1.34 + d * 0.044, 0.432, 0.008, 0.024, 0.068, active ? aqua : '#342a58', active)
    if (active) rack.B(-0.034, 1.34 + d * 0.044, 0.432, 0.005, 0.012, 0.052, '#ffffff', true)
  }
  rack.D(-0.029, 1.18, 0.432, 0.034, 0.014, gold, true) // brass call button collar
  rack.D(-0.036, 1.18, 0.432, 0.022, 0.012, aqua, true) // glowing cyan call button

  // Hanging screenprint stacks on gleaming gold rails with wire-loop brass binder clips & curled sheet edges
  for (const [i, y] of [2.046, 1.385, 0.879].entries()) {
    const tilt = [-0.082, 0.067, -0.044][i],
      z = [-0.014, 0.014, -0.006][i]
    rack.B(-0.018, y + 0.24, -0.045, 0.026, 0.028, 0.834, gold, true) // gleaming brass horizontal hanger rail
    rack.B(-0.028, y + 0.248, -0.045, 0.009, 0.009, 0.82, lemon, true) // specular highlight strip on rail
    for (const bz of [-0.435, 0.345]) rack.B(-0.022, y + 0.24, bz, 0.04, 0.044, 0.026, '#b55a2c') // bronze rail end brackets
    for (let j = 0; j < 5; j++)
      rack.K(
        'box',
        -0.02 - j * 0.009,
        y - 0.009 + j * 0.003,
        z + 0.009 * j,
        0.01,
        0.3,
        0.45,
        [plum, '#9c5e5a', '#c5836b', '#edc594', '#ffe0af'][j],
        tilt * (j - 1.5) * 0.45,
        0,
        0,
        false,
      )
    const m = new T.Mesh(
      new T.PlaneGeometry(0.45, 0.3),
      canvasMat('press-imprint-' + i, 288, 192, (g, w, h) => rackInk(g, w, h, i)),
    )
    m.position.copy(V(-13.769, y, z + 50.522))
    m.quaternion.setFromEuler(new T.Euler(0, -PI / 2, -tilt, 'YXZ'))
    grp.add(m)
    // Chunky brass binder clip + twin angled spring wire loops
    rack.B(-0.067, y + 0.205, z, 0.033, 0.067, 0.088, '#cc6028')
    rack.D(-0.082, y + 0.242, z, 0.034, 0.028, gold, true)
    rack.D(-0.099, y + 0.242, z, 0.015, 0.014, wine)
    rack.B(-0.082, y + 0.181, z, 0.012, 0.014, 0.082, lemon, true)
    for (const s of [-1, 1]) rack.L([-0.072, y + 0.235, z + s * 0.026], [-0.092, y + 0.295, z + s * 0.014], 0.006, lemon, true)
    rack.L([-0.092, y + 0.295, z - 0.014], [-0.092, y + 0.295, z + 0.014], 0.006, lemon, true)
  }
  // Bottom sticker & label tape dispenser: coral-star tape roll (north) + magenta/teal dot roll (south) + brass tear bar
  for (const z of [-0.406, 0.315]) {
    rack.B(-0.042, 0.553, z, 0.09, 0.123, 0.034, plum)
    rack.D(-0.067, 0.553, z + (z < 0 ? 0.024 : -0.024), 0.052, 0.016, gold, true) // stepped brass flange collars
  }
  rack.L([-0.067, 0.553, -0.406], [-0.067, 0.553, 0.315], 0.022, gold, true)
  rack.L([-0.155, 0.395, -0.38], [-0.155, 0.395, 0.29], 0.01, gold, true) // toothed brass tear-off bar
  for (const [idx, z] of [-0.182, 0.108].entries()) {
    rack.K('post', -0.067, 0.553, z, 0.097, 0.193, 0.097, ivory, PI / 2, 0, 0, true)
    for (const s of [-1, 1]) rack.K('post', -0.067, 0.553, z + s * 0.098, 0.048, 0.012, 0.048, '#9d4d24', PI / 2, 0, 0, false)
    rack.B(-0.163, 0.48, z, 0.005, 0.155, 0.191, ivory, true)
    if (idx === 0) {
      // Magenta & teal polka-dot sticker roll
      for (let i = 0; i < 3; i++)
        for (const s of [-1, 1])
          rack.D(-0.169, 0.429 + i * 0.058, z + s * 0.041, 0.025, 0.007, s < 0 != (i % 2 === 1) ? berry : '#00afae', true)
    } else {
      // Coral-red outlined wavy star sticker roll (matching 04.png bottom-right!)
      const sx = -1.357 - 0.171,
        sz = -1.808 + z
      for (let i = 0; i < 3; i++) {
        const sy = 0.426 + i * 0.054 - 0.08
        flatStar(sx, sy, sz, 0.034, 0.017, 5, '#ef4a1c', '#fb553f', 'yz', 0)
        flatStar(sx - 0.001, sy, sz, 0.019, 0.009, 5, ivory, ivory, 'yz', 0)
      }
    }
  }
  // Freshly pulled proofs pegged on a sagging line over the press, the 03/04 garland.
  {
    const n = 9,
      line = t => [-1.02 + 2.5 * t, 3.13 - 0.13 * Math.sin(PI * t), 0.02]
    for (let i = 0; i < 10; i++) seg(line(i / 10), line((i + 1) / 10), 0.012, gold, true)
    for (let i = 0; i < n; i++) {
      const [x, y, z] = line((i + 0.5) / n),
        t = i % 2 ? 0.07 : -0.07,
        d = i % 2 ? 0.075 : -0.02
      print([
        [x, y - 0.01, z, 0.27, i * 0.31, '#ffffff', t * 0.3],
        [x + 0.012, y - 0.2, z + d, 0.27, i * 0.31 + 0.5, '#f3e6d4', t],
        [x, y - 0.4, z - d * 0.4, 0.27, i * 0.31 + 1, '#ffffff', t * 1.5],
      ])
      box(x, y, z - 0.012, 0.045, 0.07, 0.024, i % 3 === 0 ? berry : i % 3 === 1 ? aqua : gold, true)
    }
    for (const t of [0, 1]) seg(line(t), [line(t)[0], 3.56, 0.02], 0.008, gold, true)
  }
  const map = canvasMat('ink-parade-block', 256, 224, proofInk).map
  map.wrapT = T.RepeatWrapping
  mesh(flat, null)
  mesh(paper, map)
}

function rackInk(g, w, h, k) {
  const ink = '#302259',
    mag = '#e21d72',
    sea = '#007b89',
    blue = '#2551ba',
    cream = '#ffebbf'
  const dot = (x, y, a, b, c) => {
    g.beginPath()
    g.ellipse(x, y, a, b, 0, 0, tau)
    g.fillStyle = c
    g.fill()
  }
  const path = (pts, c) => {
    g.beginPath()
    for (const p of pts) g.lineTo(...p)
    g.closePath()
    g.fillStyle = c
    g.fill()
  }
  const star = (x, y, r, c, n = 5) =>
    path(
      Array.from({length: n * 2}, (_, i) => [
        x + (i % 2 ? 0.55 : 1) * r * sin((i * PI) / n),
        y - (i % 2 ? 0.55 : 1) * r * cos((i * PI) / n),
      ]),
      c,
    )
  g.fillStyle = cream
  g.fillRect(0, 0, w, h)
  // Subtle screenprint crop registration marks at corners
  g.strokeStyle = 'rgba(48,34,89,0.22)'
  g.lineWidth = 2
  g.strokeRect(8, 8, w - 16, h - 16)
  for (let i = 0; i < 27; i++)
    for (let j = 0; j < 7; j++)
      dot(31 + 8 * i + 3 * j, 147 + 5 * j - 38 * sin(i * 0.15), 0.55 + j * 0.45, 0.55 + j * 0.45, [blue, sea, mag][k])
  if (k === 0) {
    for (const [x, y] of [[63, 64], [147, 28], [231, 45], [249, 102]]) {
      path([[113, 128], [x, y], [184, 123]], blue)
      dot(x, y, 13, 13, mag)
      dot(x - 3, y - 4, 4.5, 3.5, cream)
    }
    dot(149, 107, 74, 47, mag)
    dot(148, 98, 68, 41, ink)
    for (const x of [115, 157]) {
      dot(x, 86, 13, 18, cream)
      dot(x + 1, 93, 7, 12, mag)
    }
    path([[98, 110], [137, 118], [193, 98], [165, 128], [123, 131]], cream)
  } else if (k === 1) {
    g.save()
    g.translate(142, 97)
    g.rotate(-0.47)
    for (let j = 0; j < 3; j++) {
      g.beginPath()
      g.ellipse(0, 0, 119 - 10 * j, 42 - 10 * j, 0, 0, tau)
      g.strokeStyle = j === 1 ? '#16b5a8' : sea
      g.lineWidth = 6.5
      g.stroke()
    }
    g.restore()
    star(133, 94, 86, '#ef4a1c')
    star(133, 94, 58, cream)
    star(221, 129, 24, '#f5981a', 4)
    star(61, 49, 18, '#f5981a', 4)
  } else {
    for (let j = 0; j < 7; j++)
      path([[16 + j, 164 - j * 9], [258 - j * 8, 21 + j * 6], [185, 83]], mag)
    path([[172, 86], [211, 165], [150, 132], [104, 159], [146, 81]], ink)
    path([[80, 70], [151, 17], [212, 74], [152, 128]], '#dd8b61')
    path([[86, 68], [151, 17], [193, 68], [152, 123]], cream)
    for (const x of [118, 164]) star(x, 69, 19, ink, 12)
    path([[119, 93], [142, 97], [164, 87], [144, 102]], ink)
  }
  for (const [x, y] of [[34, 86], [237, 79], [84, 26], [248, 157]])
    star(x, y, 8.5, k === 1 ? '#fb770e' : mag, 4)
}
