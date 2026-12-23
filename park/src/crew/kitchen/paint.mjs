// Painter of the crew kitchen: merged room, staff and shade batches, with its leaves and seed lanterns.
// Heights are relative to the finished floor.
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import * as T from 'three'
import {addScaled, mixPoints} from '../../core/points.mjs'
import {tau} from '../../core/math.mjs'

export function createKitchenPainter() {
  const Y = 6.08,
    sides = [-1, 1],
    ink = '#231831',
    navy = '#24224a',
    teal = '#0d4955',
    sea = '#19847c',
    aqua = '#7ff4d6',
    brass = '#f58d27',
    gold = '#ffc449',
    silk = '#fff0ad',
    cream = '#fff7dd',
    plum = '#562c55',
    ember = '#db4924',
    coral = '#ff6148',
    berry = '#ff3570',
    bark = '#7b392b',
    cherry = '#9e3d28',
    jade = '#2ea66f',
    lime = '#cbef58',
    periwinkle = '#8185d6'
  const hall = ctx.group('crewFeast1'),
    people = ctx.group('peopleFeast1')
  ctx.group('crewFeast1')
  const batch = () => ({p: [], c: []}),
    room = batch(),
    staff = batch(),
    shade = batch(),
    colors = new Map()
  let out = room
  const paintInto = batch => {
      out = batch
    },
    painting = () => out
  function point([x, h, z], col, k = 1) {
    out.p.push(x, Y + h, -z)
    if (!colors.has(col)) colors.set(col, new T.Color(col))
    const c = colors.get(col)
    if (out === shade) out.c.push(c.r, c.g, c.b, k)
    else out.c.push(c.r * k, c.g * k, c.b * k)
  }
  function tri(a, b, c, A, B = A, C = B, k = 1) {
    point(a, A, k)
    point(b, B, k)
    point(c, C, k)
  }
  function quad(a, b, c, d, A, B = A, C = B, D = A, k = 1) {
    tri(a, b, c, A, B, C, k)
    tri(a, c, d, A, C, D, k)
  }
  const box = (x, h, z, w, d, l, c, lit = false) => ctx.box(x, Y + h, z, w, d, l, c, 0, 0, 0, lit)

  // Open-sided polygon tubes for ribs, seams, stems and articulated limbs.
  function rod(a, b, r, A, B = A, R = r, n = 5) {
    const dir = new T.Vector3(...b).sub(new T.Vector3(...a))
    if (dir.lengthSq() < 1e-9) return
    dir.normalize()
    const u = dir.clone().cross(Math.abs(dir.y) > 0.95 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)).normalize()
    const v = dir.clone().cross(u)
    const edge = i =>
      u.clone().multiplyScalar(cos((tau * i) / n)).addScaledVector(v, sin((tau * i) / n)).toArray()
    let p = edge(0)
    for (let i = 1; i <= n; i++) {
      const q = edge(i)
      quad(
        addScaled(a, p, r),
        addScaled(a, q, r),
        addScaled(b, q, R),
        addScaled(b, p, R),
        A,
        A,
        B,
        B,
        0.78 + 0.25 * p[1] - 0.17 * p[2] + 0.14 * p[0],
      )
      p = q
    }
  }
  function line(path, r, A, B = A, n = 4) {
    for (let i = 1; i < path.length; i++) rod(path[i - 1], path[i], r, A, B, r, n)
  }
  // Turn a short profile with a baked amber key light and cooler reflected light.
  function turn(x, h, z, profile, n = 8, aspect = 1, tilt = 0) {
    let prev
    for (const [y, r, C] of profile) {
      const ring = Array.from({length: n}, (_, i) => {
        const t = (tau * i) / n,
          dx = r * cos(t)
        return [x + dx, h + y + tilt * dx, z + aspect * r * sin(t)]
      })
      if (prev)
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n,
            k = 0.82 + 0.17 * cos((tau * (i + 0.5)) / n + 0.68) + 0.055 * sin(i * 21.1)
          if (prev.r) tri(prev.ring[i], prev.ring[j], ring[j], prev.C, prev.C, C, k)
          if (r) tri(ring[j], ring[i], prev.ring[i], C, C, prev.C, k)
        }
      prev = {ring, C, r}
    }
  }
  function gem(x, h, z, w, b, d, A, B = A, C = B, n = 7, tilt = 0) {
    turn(x, h, z, [[-b, 0, A], [-b * 0.32, w * 0.92, A], [b * 0.3, w, B], [b * 0.78, w * 0.68, C], [b, 0, C]], n, d / w, tilt)
  }
  function disc(x, y, z, r, d, c, n = 10) {
    turn(x, y, z, [[0, r, c], [0, 0, c]], n, d / r)
  }
  function shadow(x, h, z, r, d, alpha = 0.54, c = '#371c46', n = 8) {
    const keep = out
    out = shade
    for (let i = 0; i < n; i++) {
      point([x, h, z], c, alpha)
      for (const j of [i, i + 1]) point([x + r * cos((j * tau) / n), h, z + d * sin((j * tau) / n)], c, 0)
    }
    out = keep
  }
  // Pleated blade with a projecting spine. Its middle can droop independently of its tip.
  function blade(a, b, w, bulge, A, B, C) {
    const center = addScaled(mixPoints(a, b, 0.54), bulge)
    let last = [a, a, a]
    for (const [t, s, f] of [[0.31, 0.76, 0.78], [0.59, 1, 1], [0.82, 0.62, 0.55], [1, 0, 0]]) {
      const m = addScaled(mixPoints(a, b, t), bulge, f * 0.5)
      const next = [addScaled(m, w, -s), t === 1 ? b : mixPoints(addScaled(mixPoints(a, b, t), bulge, f), center, 0.14), addScaled(m, w, s)]
      for (let j = 0; j < 2; j++) {
        const low = j ? B : A,
          hi = j ? C : B
        if (t > 0.31) tri(last[j], last[j + 1], next[j], low, hi, low)
        if (t < 1) tri(next[j], last[j + 1], next[j + 1], low, hi, hi)
      }
      last = next
    }
  }
  // Faceted cut-crystal seed lantern: plum crown, hot-pink belly, luminous lemon-cream core & brass caps.
  function lantern(x, y, z, r, h = r * 1.46, peach = false) {
    const prof = peach
      ? [[-h, 0, cream], [-h * 0.45, r * 0.82, '#ffcf62'], [h * 0.05, r, '#ff7f58'], [h * 0.62, r * 0.72, '#e34c6b'], [h, 0, '#9d2d63']]
      : [[-h, 0, '#fff8a8'], [-h * 0.44, r * 0.84, '#ff9645'], [h * 0.04, r, '#ff3c7b'], [h * 0.58, r * 0.72, '#ad286d'], [h, 0, '#5d1f5d']]
    turn(x, y, z, prof, 7)
    // Brass crown cap & tiny lower finial stud.
    turn(x, y + h * 0.92, z, [[0, r * 0.28, bark], [h * 0.12, r * 0.22, brass], [h * 0.18, 0, silk]], 6)
    gem(x, y - h * 1.03, z, r * 0.14, r * 0.16, r * 0.14, brass, gold, cream, 5)
    // Cut-diamond lemon-cream core window facing +X toward the dining aisle.
    const t = [x + r * 0.84, y + 0.42 * h, z],
      b = [x + r * 0.66, y - 0.74 * h, z],
      m = [x + r * 1.06, y - 0.16 * h, z]
    for (const s of sides) {
      const e = [x + r * 0.92, y - h * 0.1, z + s * r * 0.46]
      const u = [x + r * 0.88, y + 0.24 * h, z + s * r * 0.26]
      tri(t, u, m, '#ff7aa2', '#ffd86b', cream)
      tri(u, e, m, '#ff9d47', '#ffea80', cream)
      tri(m, e, b, cream, '#fff6a0', '#ffad3b')
    }
    // Crisp specular crystal glint on the upper facet.
    tri(
      [x + 0.69 * r, y + 0.66 * h, z - 0.2 * r],
      [x + 0.96 * r, y + 0.16 * h, z - 0.35 * r],
      [x + 0.91 * r, y + 0.2 * h, z - 0.46 * r],
      cream,
    )
  }

  return {
    sides,
    ink,
    navy,
    teal,
    sea,
    aqua,
    brass,
    gold,
    silk,
    cream,
    plum,
    ember,
    coral,
    berry,
    bark,
    jade,
    lime,
    periwinkle,
    hall,
    people,
    room,
    staff,
    shade,
    paintInto,
    painting,
    tri,
    quad,
    box,
    rod,
    line,
    turn,
    gem,
    disc,
    shadow,
    blade,
    lantern,
  }
}
