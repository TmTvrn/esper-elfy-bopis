// Shapes the Sniffle cabinet is cut from: lathes, cut-outs, bent strips and the lit liner.
import {ctx, V, cos, sin} from '../../core/scene-context.mjs'
import * as T from 'three'
import {tau} from '../../core/math.mjs'

export function sniffleShapes() {
  const floor = ctx.D.levels['0'] + 0.08,
    group = ctx.group('details0')
  const paint = {p: [], c: [], i: []},
    glass = {p: [], c: [], i: []},
    dapples = {p: [], c: [], i: []},
    guest = {p: [], c: [], i: []}
  let batch = paint,
    frame = (x, y, z) => [x, y, z]
  const cache = new Map(),
    sides = [-1, 1],
    pi = Math.PI
  const gold = 0xffb039,
    sun = 0xffee99,
    copper = 0xb35a29,
    brown = 0x66203a,
    ink = 0x190f2c,
    cherry = 0xc22b43,
    berry = 0x84183c,
    plum = 0x401239,
    cream = 0xffefcf,
    pink = 0xff7493,
    aqua = 0x29f6ff,
    blue = 0x1884b4,
    mist = 0xe2ffff,
    white = 0xffffff,
    violet = 0xa470dc
  function colour(c) {
    if (typeof c !== 'number') return c
    if (!cache.has(c)) cache.set(c, new T.Color(c))
    return cache.get(c)
  }
  const shade = (c, k) => colour(c).clone().multiplyScalar(k)
  function vertex(point, c) {
    const i = batch.p.length / 3
    batch.p.push(...frame(...point))
    const {r, g, b} = colour(c)
    batch.c.push(r, g, b)
    return i
  }
  function face(pts, c) {
    const n = batch.p.length / 3
    pts.forEach((p, i) => vertex(p, Array.isArray(c) ? c[i] : c))
    for (let i = 2; i < pts.length; i++) batch.i.push(n, n + i - 1, n + i)
  }
  // Later pieces choose which mesh they paint into and which way it faces.
  const useBatch = next => {
      batch = next
    },
    useFrame = next => {
      frame = next
    }
  function seeThrough(draw) {
    const prev = batch
    batch = glass
    draw()
    batch = prev
  }
  function dapple(draw) {
    const prev = batch
    batch = dapples
    draw()
    batch = prev
  }
  function mount(data, title, parent = group, opacity = 1) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(data.p, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(data.c, 3))
    g.setIndex(data.i)
    const translucent = opacity < 1
    const m = new T.Mesh(
      g,
      new T.MeshBasicMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        transparent: translucent,
        opacity,
        depthWrite: !translucent,
        forceSinglePass: true,
      }),
    )
    m.name = title
    m.rotation.y = pi / 2
    m.position.copy(V(-35, floor, 48.3))
    parent.add(m)
  }
  // Flat-sided lathe, with optional offsets for leaning figures and draped sleeves.
  function spin(x, y, z, rows, n = 8) {
    let last
    for (const [h, r, d, c, dx = 0, dz = 0] of rows) {
      const ring = []
      for (let i = 0; i < n; i++) {
        const a = (tau * i) / n
        ring.push([x + dx + r * cos(a), y + h, z + dz + d * sin(a)])
      }
      if (last)
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n,
            a = (tau * (i + 0.5)) / n
          const f = 0.83 - 0.24 * cos(a) + 0.13 * sin(a) + (i === n / 4 ? 0.18 : 0)
          const lo = shade(last.c, f),
            hi = shade(c, f)
          if (last.r === 0) face([last.ring[i], ring[i], ring[j]], [lo, hi, hi])
          else if (!r) face([last.ring[i], last.ring[j], ring[i]], [lo, lo, hi])
          else face([last.ring[i], last.ring[j], ring[j], ring[i]], [lo, lo, hi, hi])
        }
      last = {ring, c, r}
    }
  }
  function bead(x, y, z, r, h, d, c, tip = c, n = 6) {
    spin(x, y, z, [[-h, 0, 0, shade(c, 0.47)], [-h * 0.18, r, d, c], [h * 0.56, r * 0.8, d * 0.8, tip], [h, 0, 0, shade(tip, 1.3)]], n)
  }
  function drop(x, y, z, r, c = aqua, tip = mist) {
    spin(x, y, z, [[-r, 0, 0, tip], [-r * 0.6, r * 0.83, r * 0.83, c], [r * 0.13, r, r, shade(c, 0.6)], [2.35 * r, 0, 0, tip]], 7)
    face([[x - 0.8 * r, y, z + 0.55 * r], [x - 0.22 * r, y + 0.93 * r, z + 0.59 * r], [x - 0.42 * r, y - 0.26 * r, z + 0.94 * r]], white)
  }
  function sparkle(x, y, z, r, c = cream) {
    for (const s of sides) {
      face([[x, y + r * s, z], [x - r * 0.15, y, z], [x + r * 0.15, y, z]], c)
      face([[x + r * 0.68 * s, y, z], [x, y - r * 0.17, z], [x, y + r * 0.17, z]], c)
    }
  }
  function box(x, y, z, w, h, d, c, top = c) {
    const a = x - w / 2,
      b = x + w / 2,
      l = y - h / 2,
      u = y + h / 2,
      f = z + d / 2,
      k = z - d / 2
    const front = [[a, l, f], [b, l, f], [b, u, f], [a, u, f]],
      back = front.map(([x, y]) => [x, y, k])
    face(front, [c, c, top, top])
    face(back, shade(c, 0.7))
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      face([front[i], front[j], back[j], back[i]], shade(i === 2 ? top : c, [0.5, 0.67, 1.25, 1.02][i]))
    }
  }
  // A cut-out with actual returns. Used for the scroll, its lettering and brass shoes.
  function cut(points, z, depth, c, edge, tip = c) {
    const flat = points.map(([x, y]) => new T.Vector2(x, y))
    const under = points.map(([x, y]) => vertex([x, y, z - depth], edge))
    const front = points.map(([x, y]) =>
      vertex([x, y, z], colour(c).clone().lerp(colour(tip), 0.5 + 0.45 * sin(11 * y))),
    )
    for (const [a, b, d] of T.ShapeUtils.triangulateShape(flat, [])) {
      batch.i.push(front[a], front[b], front[d], under[a], under[d], under[b])
    }
    for (let i = 0; i < points.length; i++) {
      const j = (i + 1) % points.length
      const [x, y] = points[i],
        [u, v] = points[j]
      face([[x, y, z - depth], [u, v, z - depth], [u, v, z], [x, y, z]], edge)
    }
  }
  // Sweep five or six flat strips in one continuous bend. No new mesh per hose.
  function pipe(path, r, c, n = 5) {
    let last, axis
    for (let i = 0; i < path.length; i++) {
      const p = new T.Vector3(...path[i])
      const dir = new T.Vector3(...path[Math.min(i + 1, path.length - 1)]).sub(new T.Vector3(...path[Math.max(i - 1, 0)])).normalize()
      if (!axis) axis = Math.abs(dir.z) > 0.9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 0, 1)
      const cross = new T.Vector3().crossVectors(dir, axis).normalize()
      axis = new T.Vector3().crossVectors(cross, dir)
      const ring = []
      for (let j = 0; j < n; j++) {
        const a = (tau * j) / n
        ring.push(p.clone().addScaledVector(axis, r * cos(a)).addScaledVector(cross, r * sin(a)).toArray())
      }
      if (last)
        for (let j = 0; j < n; j++) {
          const k = (j + 1) % n
          face(
            [last[j], ring[j], ring[k], last[k]],
            Array.isArray(c) ? c[j % c.length] : shade(c, 0.85 + 0.33 * cos((tau * (j + 0.5)) / n)),
          )
        }
      last = ring
    }
  }
  const brass = [sun, gold, copper, 0x884323, gold]
  function disc(x, y, z, w, d, c, edge = c, n = 14) {
    const centre = vertex([x, y, z], c)
    for (let i = 0; i < n; i++) vertex([x + w * cos((tau * i) / n), y, z + d * sin((tau * i) / n)], edge)
    for (let i = 0; i < n; i++) batch.i.push(centre, centre + i + 1, centre + ((i + 1) % n) + 1)
  }
  function arc(x, y, z, r, h, start, end, n) {
    return Array.from({length: n + 1}, (_, i) => {
      const a = start + ((end - start) * i) / n
      return [x + r * cos(a), y + h * sin(a), z]
    })
  }
  function shell(x, y, z, r, c) {
    for (let i = -2; i <= 2; i++) {
      const a = 0.5 * i,
        h = r * (1 - 0.17 * Math.abs(i))
      const point = (dx, dy, dz) => [x + sin(a) * dy + cos(a) * dx, y + cos(a) * dy - sin(a) * dx, z + dz]
      const rim = [
        point(0, 0, 0),
        point(-0.22 * r, 0.78 * h, 0),
        point(-0.14 * r, h, 0),
        point(0.1 * r, h, 0),
        point(0.22 * r, h * 0.76, 0),
      ]
      for (let j = 0; j < 5; j++)
        face([rim[j], rim[(j + 1) % 5], point(0, 0.6 * h, r * 0.12)], [j < 2 ? cream : c, c, j < 2 ? c : shade(c, 0.58)])
    }
    bead(x, y, z + 0.009, r * 0.25, r * 0.17, 0.012, gold, sun)
  }

  // A pool of reflected light inside the walnut case, painted into a single gridded liner.
  for (let i = 0; i <= 16; i++)
    for (let j = 0; j <= 18; j++) {
      const x = (i - 8) * 0.0911,
        y = 0.082 + j * 0.0951
      const glow = Math.exp(-((x / 0.32) ** 2 + ((y - 0.56) / 0.36) ** 2))
      const c = new T.Color(0x171334).lerp(colour(0x572585), Math.max(0, 0.8 - y * 0.6)).lerp(colour(0x9efff1), glow)
        .lerp(colour(0x4695bc), 0.52 * Math.exp(-((x / 0.19) ** 2 + ((y - 1.16) / 0.34) ** 2)))
      const a = vertex([x, y, -0.231], c)
      if (i && j) batch.i.push(a - 20, a - 1, a, a, a - 19, a - 20)
    }
  box(0, 0.083, 0, 1.46, 0.004, 0.45, 0x502461, violet)
  disc(0, 0.086, 0, 0.415, 0.223, ink, 0x632873)
  spin(
    0,
    0,
    0,
    [
      [0.087, 0.267, 0.199, plum],
      [0.112, 0.278, 0.215, 0x8d47bd],
      [0.151, 0.258, 0.197, 0xd395ee],
      [0.157, 0.243, 0.193, gold],
      [0.159, 0.17, 0.138, sun],
    ],
    12,
  )
  for (const x of sides)
    for (const z of sides) {
      spin(
        x * 0.209,
        0,
        z * 0.181,
        [[0.089, 0.033, 0.031, copper], [0.108, 0.028, 0.026, gold], [0.188, 0.008, 0.008, sun], [0.211, 0, 0, gold]],
        7,
      )
    }
  return {
    floor,
    group,
    paint,
    glass,
    dapples,
    guest,
    sides,
    pi,
    gold,
    sun,
    copper,
    brown,
    ink,
    cherry,
    berry,
    plum,
    cream,
    pink,
    aqua,
    blue,
    mist,
    white,
    violet,
    colour,
    shade,
    face,
    useBatch,
    useFrame,
    seeThrough,
    dapple,
    mount,
    spin,
    bead,
    drop,
    sparkle,
    box,
    cut,
    pipe,
    brass,
    disc,
    arc,
    shell,
  }
}
