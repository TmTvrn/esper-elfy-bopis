// Two hover-pad field carts at the dock, the spotter beside them and the trim on the parked truck. Coordinates: x, height, north.
import {cos, sin} from '../core/scene-context.mjs'
import * as T from 'three'
import {randomAt} from '../core/random.mjs'
import {tau} from '../core/math.mjs'

const PI = Math.PI
const QY = new T.Vector3(0, 1, 0),
  QZ = new T.Vector3(0, 0, 1)

export function buildDockFieldCarts({glow, add, sign}) {
  // Local enamel, metal and wood are all one faceted mesh per vehicle. The rings
  // below share a profile for turned parts, without the caps between layers.
  {
    const forest = '#125344',
      pine = '#092e32',
      leaf = '#cbe42a',
      lemon = '#fff874',
      iron = '#393449',
      smoke = '#1a1729',
      rim = '#ffebd4',
      silver = '#b0b3c4',
      brass = '#ffb735',
      mint = '#90ffca'
    const colors = new Map(),
      shadePos = [],
      shadeInk = []
    function batch(cx, cz, a, base) {
      const xyz = [],
        rgb = [],
        world = ([x, y, z]) => [cx + x * cos(a) - z * sin(a), base + y, cz + x * sin(a) + z * cos(a)]
      function vertex(p, c, k = 1) {
        const [x, y, z] = world(p)
        if (!colors.has(c)) colors.set(c, new T.Color(c))
        const v = colors.get(c)
        xyz.push(x, y, -z)
        rgb.push(v.r * k, v.g * k, v.b * k)
      }
      function tri(p, q, r, c, d = c, e = d, k = 1) {
        vertex(p, c, k)
        vertex(q, d, k)
        vertex(r, e, k)
      }
      function quad(p, q, r, s, c, d = c, k = 1) {
        tri(p, q, r, c, c, d, k)
        tri(p, r, s, c, d, d, k)
      }
      function slab(x, y, z, w, h, d, c, top = c) {
        const p = (i, v) => [x + w * (i % 4 === 0 || i % 4 === 3 ? -0.5 : 0.5), y + h * v, z + d * (i % 4 < 2 ? -0.5 : 0.5)]
        for (let i = 0; i < 4; i++) quad(p(i, -0.5), p(i + 1, -0.5), p(i + 1, 0.5), p(i, 0.5), c, top, [0.96, 0.84, 0.61, 0.72][i])
        for (const v of [-0.5, 0.5]) quad(p(0, v), p(1, v), p(2, v), p(3, v), v > 0 ? top : c, v > 0 ? top : c, v > 0 ? 1.1 : 0.45)
      }
      function turn(x, y, z, rows, n = 8, axis = 'y') {
        let prev
        for (const [h, w, d, c] of rows) {
          const points = Array.from({length: n}, (_, i) => {
            const u = w * cos((i * tau) / n),
              v = d * sin((i * tau) / n)
            return axis === 'y' ? [x + u, y + h, z + v] : axis === 'x' ? [x + h, y + v, z + u] : [x + u, y + v, z + h]
          })
          if (prev)
            for (let i = 0; i < n; i++) {
              const j = (i + 1) % n,
                t = ((i + 0.5) * tau) / n,
                k = 0.78 + 0.22 * cos(t + (axis === 'y' ? 1.8 : -1.95))
              if (prev.w) tri(prev.points[i], prev.points[j], points[j], prev.c, prev.c, c, k)
              if (w) tri(prev.points[i], points[j], points[i], prev.c, c, c, k * 0.97)
            }
          prev = {points, c, w}
        }
      }
      const jewel = (x, y, z, w, h, d, c, cap = rim, n = 6) =>
        turn(x, y, z, [[-h, 0, 0, c], [-h * 0.15, w, d, c], [h * 0.55, w * 0.62, d * 0.62, cap], [h, 0, 0, cap]], n)
      // Parallel-transport the section around the actual bend to keep elbows closed.
      function pipe(path, r, c, n = 5) {
        let u, prev
        const pts = path.map(p => new T.Vector3(...p))
        pts.forEach((p, j) => {
          const v = (pts[j + 1] || p).clone().sub(pts[j - 1] || p).normalize()
          if (!u) u = Math.abs(v.y) < 0.91 ? QY : QZ
          const w = new T.Vector3().crossVectors(v, u).normalize()
          u = new T.Vector3().crossVectors(w, v)
          const ring = Array.from({length: n}, (_, i) =>
            p.clone().addScaledVector(u, r * cos((i * tau) / n)).addScaledVector(w, r * sin((i * tau) / n)),
          )
          if (prev)
            ring.forEach((pt, i) => {
              const b = (i + 1) % n,
                f = 0.76 + (0.28 * (pt.y - p.y - 0.38 * (pt.z - p.z))) / r
              quad(prev[i].toArray(), prev[b].toArray(), ring[b].toArray(), pt.toArray(), c, c, f)
            })
          prev = ring
        })
      }
      // Alpha falloff preserves the pedestrian paint. The white boundary runs above the pool.
      function shadow(x, y, z, w, d, glow = false) {
        function point(t, r, c, alpha) {
          const [X, Y, Z] = world([x + r * w * cos(t), y, z + r * d * sin(t)]),
            v = new T.Color(c)
          shadePos.push(X, Y, -Z)
          shadeInk.push(v.r, v.g, v.b, alpha)
        }
        for (let i = 0; i < 14; i++) {
          const u = (i * tau) / 14,
            v = ((i + 1) * tau) / 14
          const tint = glow ? mint : '#1d1437'
          point(u, 0, tint, glow ? 0.93 : 0.76)
          point(u, 0.62, tint, glow ? 0.78 : 0.58)
          point(v, 0.62, tint, glow ? 0.78 : 0.58)
          point(u, 0.62, tint, glow ? 0.78 : 0.58)
          point(u, 1, tint, 0)
          point(v, 1, tint, 0)
          point(u, 0.62, tint, glow ? 0.78 : 0.58)
          point(v, 1, tint, 0)
          point(v, 0.62, tint, glow ? 0.78 : 0.58)
        }
      }
      const finish = name => bake(name, xyz, rgb)
      return {tri, quad, slab, turn, jewel, pipe, shadow, finish, world}
    }
    function bake(name, xyz, rgb, transparent = false) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(rgb, transparent ? 4 : 3))
      const m = new T.Mesh(g, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide, transparent, depthWrite: !transparent}))
      m.name = name
      add('Site', m)
    }
    function lift(f, x, s, hero) {
      const {turn, quad, pipe, shadow, slab} = f,
        z = 0.87 * s,
        n = hero ? 14 : 10
      shadow(x, 0.009, z, 0.73, 0.56)
      shadow(x, 0.014, z, 0.4, 0.235, true)
      turn(
        x,
        0,
        z,
        [
          [0.178, 0, 0, mint],
          [0.178, 0.35, 0.23, mint],
          [0.2, 0.41, 0.28, '#43dbbc'],
          [0.218, 0.46, 0.31, smoke],
          [0.269, 0.55, 0.36, iron],
          [0.277, 0.565, 0.38, '#cb6622'],
          [0.321, 0.565, 0.38, brass],
          [0.331, 0.546, 0.366, lemon],
          [0.338, 0.542, 0.362, smoke],
          [0.405, 0.455, 0.31, '#48445b'],
          [0.44, 0.325, 0.205, '#585568'],
          [0.457, 0.18, 0.14, iron],
          [0.457, 0, 0, smoke],
        ],
        n,
      )
      slab(x, 0.479, z, 0.26, 0.07, 0.21, smoke, iron)
      pipe([[x, 0.48, s * 0.91], [x, 0.55, s * 0.91], [x, 0.641, s * 0.74], [x, 0.65, s * 0.59]], 0.112, silver, 6)
      slab(x, 0.52, s * 1.005, 0.126, 0.036, 0.018, iron)
      const profile = [[-0.5, 0.568], [-0.37, 0.731], [0.355, 0.731], [0.5, 0.568]]
      for (let j = 1; j < 4; j++) {
        const p = (i, t, d) => [x + profile[i][0], profile[i][1] + t, s * d]
        quad(p(j - 1, 0.062, 0.72), p(j, 0.062, 0.72), p(j, 0.062, 1.08), p(j - 1, 0.062, 1.08), silver, rim)
        quad(p(j - 1, -0.062, 1.08), p(j, -0.062, 1.08), p(j, 0.062, 1.08), p(j - 1, 0.062, 1.08), '#818097', silver)
        quad(p(j - 1, -0.062, 0.72), p(j, -0.062, 0.72), p(j, -0.062, 1.08), p(j - 1, -0.062, 1.08), iron)
      }
      if (hero)
        for (let j = -5; j <= 5; j++) {
          const u = x + j * 0.061,
            a = j % 2 ? 0.016 : -0.016
          for (const v of [0.699, 0.753]) {
            const p = (dx, dy) => [u + dx, v + dy, s * 1.083]
            quad(p(-a, -0.021), p(0.008, 0), p(a, 0.021), p(-0.008, 0), '#777389', rim)
          }
        }
    }
    function badge(f, x, y, z, r, axis = 'x', s = 1) {
      const {turn, pipe, tri, jewel} = f
      turn(
        x,
        y,
        z,
        [
          [0, r, r, iron],
          [s * 0.025, r, r, silver],
          [s * 0.04, 0.86 * r, 0.86 * r, rim],
          [s * 0.041, 0.8 * r, 0.8 * r, pine],
          [s * 0.043, 0, 0, smoke],
        ],
        12,
        axis,
      )
      const p = (u, v) => (axis === 'x' ? [x + 0.045 * s, y + r * v, z + r * u] : [x + r * u, y + r * v, z + 0.045 * s])
      pipe([p(0, -0.45), p(0, 0.37)], 0.057 * r, leaf, 4)
      for (const side of [-1, 0, 1]) {
        const a = p(0.12 * side, side ? -0.14 : 0.12),
          b = p(0.55 * side, side ? 0.36 : 0.7)
        const u = 0.36 * side,
          h = side ? 0.09 : 0.4
        tri(a, p(u - 0.16, h + 0.1 * side), b, '#66a51c', leaf, lemon)
        tri(a, p(u + 0.16, h - 0.1 * side), b, leaf, lemon, leaf)
      }
      jewel(...p(0, -0.48), 0.113 * r, 0.175 * r, 0.113 * r, '#ff831a', lemon, 5)
    }
    function cab(f, hero) {
      const {pipe, slab, turn, quad, jewel, tri} = f
      slab(1.16, 0.757, 0, 1.23, 0.053, 1.42, iron, smoke)
      slab(1.96, 0.987, 0, 0.27, 0.5, 1.36, pine, forest)
      slab(2.09, 0.802, 0, 0.126, 0.132, 1.45, '#6c941f', leaf)
      slab(2.16, 0.8, 0, 0.012, 0.023, 1.19, rim)
      for (const s of [-1, 1]) {
        const v = s * 0.69
        slab(1.92, 0.986, v, 0.34, 0.52, 0.088, '#79a314', leaf)
        slab(2.135, 0.807, v, 0.075, 0.144, 0.11, silver, rim)
        turn(
          2.074,
          0.967,
          s * 0.472,
          [
            [0, 0.126, 0.121, smoke],
            [0.049, 0.126, 0.121, iron],
            [0.065, 0.11, 0.108, brass],
            [0.07, 0.087, 0.087, '#d9690e'],
            [0.106, 0.076, 0.076, '#ffaf21'],
            [0.121, 0, 0, '#fff7bb'],
          ],
          10,
          'x',
        )
        jewel(2.18, 1.001, s * 0.472 - 0.025, 0.012, 0.025, 0.021, '#fffec5', '#ffffff', 4)
        quad([1.75, 1.23, v], [2.095, 1.23, v], [2.095, 1.345, v * 0.72], [1.75, 1.345, v * 0.72], leaf, '#f5f957')
        for (const x of [1.751, 2.096]) tri([x, 1.228, v], [x, 1.228, v * 0.72], [x, 1.345, v * 0.72], forest, pine, leaf)
        slab(1.188, 0.787, v, 1.12, 0.045, 0.125, iron, silver)
        for (let j = 0; j < 7; j++) slab(0.78 + j * 0.136, 0.815, v, 0.054, 0.012, 0.078, silver, rim)
      }
      slab(1.93, 1.277, 0, 0.343, 0.127, 1.01, forest, leaf)
      slab(1.925, 1.35, 0, 0.36, 0.03, 0.998, leaf, lemon)
      badge(f, 2.09, 1.15, 0, 0.185)
      // Upholstery bolsters, gold webbing on spruce backing, and lap latch.
      const yolk = '#ffcc12',
        ochre = '#d77612'
      slab(0.973, 0.883, 0, 0.58, 0.18, 0.609, smoke, iron)
      slab(0.979, 0.983, 0, 0.619, 0.07, 0.66, iron, smoke)
      slab(1.025, 1.071, 0, 0.559, 0.135, 0.515, ochre, yolk)
      for (let j = 0; j < 4; j++) slab(0.855 + j * 0.126, 1.143, 0, 0.114, 0.024, 0.48, '#ea9915', '#ffdb27')
      slab(0.718, 1.393, 0, 0.11, 0.633, 0.52, ochre, yolk)
      for (let j = 0; j < 4; j++) slab(0.795, 1.236 + j * 0.126, 0, 0.08, 0.116, 0.423, ochre, yolk)
      for (const s of [-1, 1]) {
        pipe(
          [
            [1.306, 1.067, s * 0.257],
            [1.24, 1.097, s * 0.293],
            [0.823, 1.097, s * 0.29],
            [0.765, 1.17, s * 0.29],
            [0.711, 1.61, s * 0.273],
            [0.723, 1.677, s * 0.215],
          ],
          0.084,
          yolk,
          7,
        )
        pipe([[0.72, 1.66, s * 0.108], [0.7, 1.84, s * 0.108]], 0.019, silver)
        const belt = [[0.708, 1.72, 0.177], [0.872, 1.679, 0.176], [0.89, 1.22, 0.15], [0.967, 1.165, 0.123], [1.136, 1.164, 0.04]]
        for (const [r, l, c] of [[0.049, 0, pine], [0.029, 0.006, '#ffdc1b']]) {
          const p = (j, u) => {
            const [x, y, z] = belt[j]
            return [x + l, y + l, (z + u * r) * s]
          }
          for (let j = 1; j < belt.length; j++) quad(p(j - 1, -1), p(j - 1, 1), p(j, 1), p(j, -1), c)
        }
        slab(0.903, 1.465, s * 0.165, 0.031, 0.083, 0.09, iron, brass)
        slab(0.925, 1.465, s * 0.165, 0.016, 0.047, 0.056, yolk, lemon)
        pipe([[1.52, 0.772, 0.15 * s], [1.566, 0.91, s * 0.15]], 0.018, iron, 4)
        slab(1.533, 0.909, s * 0.15, 0.054, 0.118, 0.125, iron, silver)
        for (let j = 0; j < 3; j++) slab(1.502, 0.866 + j * 0.037, s * 0.15, 0.02, 0.014, 0.102, smoke)
      }
      slab(1.136, 1.189, 0, 0.117, 0.054, 0.135, iron, rim)
      slab(1.136, 1.22, 0, 0.043, 0.012, 0.086, smoke)
      turn(
        0.7,
        1.842,
        0,
        [[-0.12, 0, 0, ochre], [-0.094, 0.113, 0.193, ochre], [0.071, 0.115, 0.193, yolk], [0.12, 0.089, 0.155, lemon], [0.12, 0, 0, yolk]],
        8,
      )
      // Raked column and steering wheel. The three spokes share its tilted plane.
      const hub = [1.422, 1.489, 0.109],
        wheel = t => [hub[0] + 0.16 * sin(t), hub[1] + 0.124 * sin(t), hub[2] + 0.194 * cos(t)]
      pipe([[1.752, 0.91, 0.109], hub], 0.047, smoke, 7)
      pipe(
        Array.from({length: 17}, (_, j) => wheel((j * tau) / 16)),
        0.025,
        iron,
        6,
      )
      for (let i = 0; i < 3; i++) pipe([hub, wheel((i * tau) / 3 - 0.27)], 0.018, silver, 4)
      jewel(...hub, 0.066, 0.054, 0.065, smoke, iron)
      turn(
        1.744,
        1.348,
        -0.32,
        [[0, 0.081, 0.081, iron], [-0.061, 0.081, 0.081, smoke], [-0.069, 0.065, 0.065, silver], [-0.071, 0, 0, rim]],
        9,
        'x',
      )
      pipe([[1.665, 1.333, -0.347], [1.665, 1.389, -0.29]], 0.007, '#fc3340', 4)
      for (const s of [-1, 1]) {
        const loop = [
          [0.539, 0.81],
          [0.528, 1.92],
          [0.55, 2.09],
          [0.606, 2.209],
          [0.72, 2.32],
          [0.868, 2.366],
          [1.345, 2.366],
          [1.48, 2.319],
          [1.603, 2.211],
          [1.695, 2.061],
          [1.752, 1.858],
          [1.789, 1.25],
        ]
        const path = loop.map(([x, y]) => [x, y, s * 0.652])
        pipe(path, 0.055, forest, hero ? 8 : 6)
        for (const i of [1, 5, 6, 10]) {
          const [x, y, z] = path[i],
            u = i === 5 || i === 6 ? 0.039 : 0,
            v = u ? 0 : 0.039
          pipe([[x - u, y - v, z], [x + u, y + v, z]], 0.067, silver, 7)
          jewel(x, y, z + s * 0.066, 0.014, 0.014, 0.008, iron, rim, 4)
        }
        slab(0.532, 0.931, 0.65 * s, 0.147, 0.257, 0.152, pine, forest)
      }
      for (const x of [0.863, 1.341])
        pipe([[x, 2.356, -0.65], [x, 2.356, 0.65]], 0.038, pine, 6)
    }
    function cargo(f, hero) {
      const {slab, pipe, turn, quad, tri, jewel} = f
      const wood = '#bc6438',
        honey = '#f9ac57',
        cord = '#ffe635',
        sea = '#12c8b0'
      function handle(x, y, z) {
        slab(x, y, z, 0.306, 0.097, 0.034, '#9f531b', brass)
        slab(x, y, z - 0.02, 0.243, 0.06, 0.023, smoke, iron)
      }
      // The tied chest sits behind a tilted open tray. A second crew returns empty.
      if (!hero) {
        slab(-1.427, 1.024, 0, 0.822, 0.548, 1.39, wood, honey)
        slab(-1.43, 1.38, 0, 0.86, 0.183, 1.43, pine, forest)
        handle(-1.43, 1.383, -0.723)
        turn(
          -0.32,
          0.75,
          0,
          [[0, 0.37, 0.37, pine], [0.66, 0.33, 0.33, sea], [0.7, 0.36, 0.36, leaf], [0.724, 0.3, 0.3, forest], [0.724, 0, 0, pine]],
          9,
        )
        return
      }
      for (const [x, z, w, d, h] of [[-1.483, -0.4, 0.691, 0.716, 1.855], [-1.09, 0.337, 1.205, 0.702, 1.999]]) {
        slab(x, (h + 0.75) / 2, z, w, h - 0.75, d, wood, honey)
        slab(x, h - 0.124, z, w + 0.023, 0.23, d + 0.036, pine, '#326952')
        slab(x, h + 0.024, z, w + 0.035, 0.07, d + 0.043, pine, forest)
        handle(x, h - 0.124, z - d * 0.5 - 0.036)
        for (const side of [-1, 1]) {
          slab(x + side * (0.5 * w - 0.037), h + 0.012, z, 0.097, 0.102, d + 0.052, '#a46324', brass)
          jewel(x + side * (0.5 * w - 0.037), h + 0.012, z - d * 0.5 - 0.029, 0.019, 0.019, 0.012, smoke, rim, 4)
        }
      }
      slab(-0.789, 1.179, -0.391, 0.659, 0.863, 0.743, wood, '#934331')
      slab(-0.789, 1.61, -0.391, 0.695, 0.142, 0.768, '#783727', honey)
      handle(-0.79, 1.606, -0.77)
      for (let j = 0; j < 3; j++) {
        const z = -0.642 + j * 0.185,
          y = 1.66 + j * 0.082
        slab(-0.788, y, z, 0.646, 0.124, 0.199, wood, smoke)
        for (let i = 0; i < 4; i++)
          jewel(-1.019 + i * 0.154, y + 0.073, z, 0.078, 0.102, 0.089, i < 2 ? '#04a5ac' : '#fa5752', i < 2 ? mint : '#ffca7c', 5)
      }
      for (const x of [-1.116, -0.79, -0.46]) {
        const p = (y, z) => [x, y, z]
        quad(p(1.636, -0.761), p(1.636, -0.063), p(1.963, -0.063), p(1.733, -0.761), '#4a2325', honey)
        pipe([p(1.733, -0.76), p(1.963, -0.063)], 0.016, honey, 4)
      }
      const strap = [
        [-0.928, 1.282],
        [-0.928, 1.554],
        [-0.76, 1.91],
        [-0.036, 1.91],
        [0.034, 2.062],
        [0.71, 2.062],
        [0.922, 1.532],
        [0.922, 1.303],
      ]
      for (let j = 1; j < strap.length; j++) {
        const p = (i, u) => [-1.694 + u, strap[i][1], strap[i][0]]
        quad(p(j - 1, -0.056), p(j - 1, 0.056), p(j, 0.056), p(j, -0.056), '#f4b211', cord)
      }
      slab(-1.694, 1.485, -0.946, 0.143, 0.157, 0.06, iron, silver)
      slab(-1.694, 1.48, -0.983, 0.107, 0.076, 0.019, '#ffb817', lemon)
      slab(-1.694, 1.39, -0.973, 0.106, 0.038, 0.049, iron, rim)
      // Milk-glaze irrigation tank, offset dosing pump and a hose hung on the pump.
      for (const [x, z, h, c, cap] of [[-0.206, -0.578, 1.728, '#c89562', '#fff3d1'], [0.152, -0.353, 1.851, '#c53b1c', '#ff9224']]) {
        turn(
          x,
          0,
          z,
          [
            [0.76, 0.191, 0.191, c],
            [h - 0.072, 0.196, 0.196, cap],
            [h, 0.117, 0.117, cap],
            [h + 0.023, 0.112, 0.112, c],
            [h + 0.026, 0, 0, c],
          ],
          8,
        )
        turn(x, h, z, [[0, 0.105, 0.105, smoke], [0.072, 0.105, 0.105, silver], [0.077, 0.077, 0.077, rim], [0.08, 0, 0, iron]], 7)
      }
      pipe(
        [[0.152, 1.912, -0.353], [0.152, 2.001, -0.353], [0.101, 2.034, -0.353], [-0.02, 2.034, -0.353], [-0.02, 2.008, -0.353]],
        0.021,
        brass,
      )
      pipe(
        Array.from({length: 16}, (_, i) => [0.162 + 0.128 * cos(i * 0.8), 1.55 + 0.18 * sin(i * 0.8), -0.526 - i * 0.009]),
        0.026,
        pine,
      )
      // Open vitrified carrier. Brass hoops and bright bevels imply clear sides
      // while leaving the stems visible without a second transparent material.
      const x = 0.126,
        z = 0.349
      turn(x, 0, z, [[0.752, 0.21, 0.21, forest], [1.522, 0.218, 0.218, sea], [1.56, 0.222, 0.222, brass], [1.57, 0, 0, forest]], 10)
      for (const y of [1.61, 1.865]) {
        turn(
          x,
          y,
          z,
          [[0, 0.194, 0.194, brass], [0, 0.243, 0.243, '#a55820'], [0.041, 0.243, 0.243, brass], [0.047, 0.211, 0.211, lemon]],
          10,
        )
      }
      for (const s of [-1, 1]) {
        slab(x + s * 0.221, 1.758, z, 0.033, 0.245, 0.056, brass, rim)
        slab(x + s * 0.123, 1.763, z - 0.181, 0.012, 0.251, 0.013, sea, '#fffde2')
        for (const l of [0, 1]) {
          const p = (u, v, d = 0) => [x + u * s * 0.791 - d * 0.63, v, z + u * s * 0.63 + d * 0.791]
          const points = [
            [0, 1.56],
            [0.02, 1.831],
            [0.052, 1.952],
            [0.126, 2.026],
            [0.215, 2.053],
            [0.279, 2.045],
            [0.328, 2.006],
            [0.342, 1.928],
            [0.303, 1.861],
            [0.233, 1.847],
            [0.187, 1.901],
            [0.195, 1.952],
            [0.227, 1.967],
          ]
          const at = (i, w) => {
            const [u, v] = points[i]
            return p(l ? 0.856 * u : u, v + l * 0.161 + w * 0.77, w + l * 0.04)
          }
          for (let j = 1; j < points.length; j++) {
            const k = j === points.length - 1 ? 0.006 : 0.046
            quad(at(j - 1, -0.046), at(j - 1, 0.046), at(j, k), at(j, -k), '#147044', j < 6 ? '#ace924' : '#69bf23', j % 2 ? 0.82 : 1.02)
            quad(at(j - 1, -0.047), at(j - 1, -0.038), at(j, -k + 0.009), at(j, -k), leaf, lemon)
          }
          if (!l) {
            pipe([p(0.226, 1.965), p(0.239, 1.903)], 0.007, brass, 3)
            jewel(...p(0.239, 1.899), 0.044, 0.063, 0.044, '#e37208', lemon)
          }
        }
      }
      pipe([[x, 1.55, z], [x, 2.182, z]], 0.018, '#7ab923')
      turn(
        x,
        0,
        z,
        [[2.076, 0, 0, '#9b1254'], [2.17, 0.09, 0.089, '#fa1779'], [2.258, 0.061, 0.06, '#ff7eb2'], [2.334, 0, 0, '#ffedef']],
        6,
      )
      tri([x, 2.33, z], [x - 0.017, 2.17, z - 0.084], [x + 0.06, 2.255, z - 0.05], '#ffffcd', '#ff92c8', '#fffdf5')
      pipe([[x, 1.86, z - 0.2], [x, 1.93, z - 0.245], [x + 0.1, 1.77, z - 0.281]], 0.008, brass)
      slab(x + 0.095, 1.739, z - 0.282, 0.147, 0.186, 0.014, '#f2c36f', rim)
      for (const s of [-1, 1])
        tri([x + 0.093, 1.695, z - 0.292], [x + 0.095 + 0.044 * s, 1.783, z - 0.292], [x + 0.093, 1.753, z - 0.292], pine, forest, forest)
    }
    function bed(f, s, a, hero) {
      const {turn, world, slab, pipe, quad, tri, jewel} = f
      slab(-0.751, 0.951, s * 0.837, 2.409, 0.472, 0.079, pine, forest)
      slab(-0.75, 1.19, s * 0.842, 2.39, 0.033, 0.09, pine, '#4a8860')
      for (let i = 0; i < 3; i++) {
        const y = 1.251 + i * 0.092
        slab(-0.75, y, s * 0.844, 2.34, 0.086, 0.064, i === 1 ? '#a75529' : '#ad6034', i === 1 ? '#dd8c46' : '#efa750')
        if (hero)
          for (let j = 0; j < 8; j++) {
            const x = -1.89 + j * 0.266,
              h = y + 0.045 * randomAt(i * 8 + j) - 0.025
            tri(
              [x, h, s * 0.878],
              [x + 0.14, h + 0.013, s * 0.878],
              [x + 0.24, h + 0.005, s * 0.878],
              '#753524',
              j % 2 ? '#d98132' : '#ffb55c',
              '#773925',
            )
          }
      }
      slab(-0.75, 1.514, s * 0.84, 2.44, 0.068, 0.091, pine, forest)
      for (const x of [-1.93, -1.034, -0.072, 0.417]) {
        const corner = x < -1.4 || x > 0
        slab(x, corner ? 1.151 : 1.366, s * 0.858, 0.077, corner ? 0.772 : 0.377, 0.094, '#739411', leaf)
        for (const y of [1.482, corner ? 0.823 : 1.235]) jewel(x, y, s * 0.913, 0.024, 0.025, 0.019, iron, rim, 4)
      }
      slab(-0.403, 0.805, s * 0.895, 1.363, 0.188, 0.059, smoke, pine)
      sign('STILLGROVE', ...world([-0.403, 0.812, s * 0.928]), 1.348, 0.188, pine, s > 0 ? PI + a : a, '#ffeeda')
      badge(f, 0.243, 1.034, 0.885 * s, 0.123, 'z', s)
      for (const x of [-1.837, 0.364]) {
        pipe([[x, 1.154, 0.92 * s], [x - 0.048, 0.871, 0.937 * s]], 0.016, silver, 4)
        jewel(x, 1.154, 0.929 * s, 0.029, 0.029, 0.026, iron, rim, 4)
      }
      slab(-0.859, 1.047, s * 0.88, 1.859, 0.229, 0.048, pine, '#124435')
      // A bent roller bail with tufts, pivoted orange secateurs, and three inset markers.
      const p = (x, y, d = 0.954) => [x, y, d * s]
      pipe([p(-1.76, 1.071), p(-1.76, 0.954), p(-1.332, 0.954), p(-1.332, 1.071)], 0.012, silver, 4)
      pipe([p(-1.537, 0.96), p(-1.572, 0.841, 1.003)], 0.024, '#45926a', 5)
      turn(
        -1.543,
        1.064,
        s * 0.946,
        [
          [-0.203, 0, 0, forest],
          [-0.176, 0.085, 0.085, '#6e9815'],
          [-0.047, 0.095, 0.095, leaf],
          [0.027, 0.08, 0.08, '#95bf18'],
          [0.181, 0.092, 0.092, leaf],
          [0.191, 0, 0, '#70971a'],
        ],
        7,
        'x',
      )
      if (hero)
        for (let j = 0; j < 12; j++) {
          const x = -1.721 + j * 0.027
          tri(
            p(x, 1.01, 1.018),
            p(x + 0.019, 1.084 + randomAt(j) * 0.077, 1.043),
            p(x + 0.032, 1.022, 1.023),
            '#668308',
            j % 2 ? leaf : lemon,
            '#9fca1d',
          )
        }
      for (const k of [-1, 1]) {
        const point = (x, h) => p(x, 1.056 + h * k)
        pipe(
          [
            point(-1.26, 0.052),
            point(-1.2, 0.065),
            point(-1.125, 0.041),
            point(-1.057, 0),
            point(-0.99, -0.052),
            point(-0.921, -0.067),
            point(-0.87, -0.051),
          ],
          0.021,
          silver,
          4,
        )
        pipe([point(-1.273, 0.05), point(-1.201, 0.066), point(-1.145, 0.05)], 0.033, '#ff7516', 5)
      }
      jewel(...p(-1.057, 1.056, 0.971), 0.046, 0.042, 0.033, iron, rim)
      for (const x of [-0.767, -0.62, -0.473]) {
        turn(
          x,
          1.056,
          s * 0.913,
          [
            [0, 0.071, 0.094, smoke],
            [s * 0.023, 0.069, 0.088, brass],
            [s * 0.027, 0.059, 0.081, pine],
            [s * 0.054, 0.053, 0.068, '#cd6411'],
            [s * 0.074, 0, 0, lemon],
          ],
          8,
          'z',
        )
        jewel(x - 0.013, 1.03, s * 0.983, 0.024, 0.026, 0.014, brass, '#ffff90', 4)
        jewel(x + 0.016, 1.094, s * 0.97, 0.011, 0.014, 0.009, rim, '#fffbea', 4)
      }
      // Stitched grafting sheath, silver hook blade and binding twine.
      pipe([p(-0.22, 0.931), p(-0.278, 1.076)], 0.045, '#a9532a', 5)
      pipe([p(-0.238, 0.933, 1.002), p(-0.295, 1.075, 1.002)], 0.006, '#ffba6c', 3)
      pipe([p(-0.28, 1.083), p(-0.324, 1.148), p(-0.383, 1.149)], 0.022, silver, 4)
      slab(-0.266, 1.068, s * 0.957, 0.098, 0.024, 0.088, brass)
      turn(
        -0.03,
        1.057,
        s * 0.966,
        [
          [-0.099, 0, 0, iron],
          [-0.09, 0.087, 0.067, brass],
          [-0.072, 0.064, 0.057, '#d83d45'],
          [0.075, 0.069, 0.058, '#ff8064'],
          [0.087, 0.084, 0.069, rim],
          [0.091, 0, 0, brass],
        ],
        7,
      )
      if (hero)
        for (let i = 0; i < 5; i++) pipe([p(-0.092, 1.0 + i * 0.028, 1.011), p(0.024, 1.012 + i * 0.028, 1.018)], 0.006, '#ffb988', 3)
    }
    function fieldCart(x, z, a, y, hero) {
      const f = batch(x, z, a, y),
        {slab, pipe, jewel, shadow} = f
      shadow(0, 0.005, 0.08, 2.682, 1.392)
      slab(-0.05, 0.611, 0, 3.926, 0.158, 1.488, pine, forest)
      slab(-0.039, 0.708, 0, 3.934, 0.076, 1.644, forest, pine)
      slab(0.459, 1.136, 0, 0.068, 0.796, 1.616, pine, forest)
      slab(-1.95, 0.953, 0, 0.086, 0.469, 1.648, pine, forest)
      for (let j = 0; j < 3; j++) slab(-1.95, 1.239 + j * 0.095, 0, 0.07, 0.084, 1.632, '#ac5529', '#f9a751')
      slab(-1.95, 1.514, 0, 0.095, 0.071, 1.686, pine, forest)
      for (const s of [-1, 1]) {
        slab(-0.059, 0.606, 0.739 * s, 3.903, 0.098, 0.071, '#67931a', leaf)
        slab(-0.045, 0.546, 0.726 * s, 3.79, 0.018, 0.029, mint)
        for (const x of [-1.303, 1.252]) lift(f, x, s, hero)
        bed(f, s, a, hero)
        slab(-2.001, 0.809, 0.621 * s, 0.042, 0.103, 0.202, '#d11738', '#ff5943')
        slab(-2.003, 0.814, 0.429 * s, 0.046, 0.066, 0.113, brass, lemon)
        pipe([[-2.003, 0.95, 0.741 * s], [-2.003, 1.384, 0.741 * s]], 0.027, silver)
        for (const y of [0.98, 1.354]) slab(-2.011, y, 0.745 * s, 0.081, 0.074, 0.114, iron, rim)
      }
      badge(f, -1.994, 1.041, 0, 0.15, 'x', -1)
      pipe([[-1.95, 0.685, 0], [-2.32, 0.685, 0]], 0.041, smoke)
      jewel(-2.313, 0.698, 0, 0.066, 0.068, 0.064, silver)
      cab(f, hero)
      cargo(f, hero)
      f.finish(hero ? 'Stillgrove · propagation run' : 'Stillgrove · return run')
    }
    fieldCart(-88, 58.7, 0, 0.065, true)
    fieldCart(-105.6, 71.2, PI / 2 + 0.06, 0.09, false)
    // A spotter just outside the hazard ring, between two beacons. All three
    // feet remain on the apron, clear of the road and the suspended pallet.
    {
      const f = batch(-86.144, 64.612, -0.29, 0.04),
        {turn, jewel, pipe, slab, quad, tri, shadow} = f
      const plum = '#722866',
        lav = '#df64ac',
        lime = '#deff31',
        orange = '#ff791b',
        jade = '#1a9e65'
      shadow(0, 0.009, 0, 0.643, 0.368)
      for (const [x, z] of [[-0.22, -0.114], [0.22, -0.114], [0.03, 0.219]]) {
        turn(x, 0, z, [[0, 0.139, 0.137, smoke], [0.092, 0.122, 0.146, plum], [0.237, 0.098, 0.105, lav]], 6)
      }
      turn(
        0,
        0,
        0,
        [
          [0.116, 0, 0, smoke],
          [0.18, 0.34, 0.265, plum],
          [0.335, 0.396, 0.309, '#943780'],
          [0.58, 0.36, 0.299, lav],
          [0.966, 0.31, 0.267, plum],
          [1.257, 0.276, 0.259, lav],
          [1.308, 0, 0, lav],
        ],
        10,
      )
      turn(
        0,
        0,
        0,
        [
          [0.274, 0.409, 0.328, '#5e7913'],
          [0.35, 0.398, 0.331, lime],
          [0.68, 0.395, 0.334, '#aec617'],
          [0.844, 0.342, 0.301, lime],
          [0.866, 0.304, 0.275, lemon],
        ],
        10,
      )
      turn(0, 0, 0, [[0.408, 0.421, 0.362, '#612637'], [0.518, 0.417, 0.36, '#9b512c']], 10)
      slab(0.22, 0.453, -0.285, 0.169, 0.186, 0.114, '#873622', '#da7b3a')
      slab(0.22, 0.492, -0.356, 0.178, 0.073, 0.035, '#9c502e')
      jewel(0.22, 0.467, -0.374, 0.031, 0.027, 0.023, brass)
      for (const s of [-1, 1]) {
        pipe([[0.169 * s, 0.835, -0.255], [0.222 * s, 0.696, -0.27], [0.244 * s, 0.519, -0.263]], 0.031, rim, 4)
        const x = -0.073 + 0.141 * s
        jewel(x, 1.07, -0.244, 0.126, 0.132, 0.068, pine, smoke, 7)
        jewel(x, 1.071, -0.288, 0.096, 0.108, 0.061, '#02dab6', mint, 7)
        jewel(x - 0.031, 1.103, -0.347, 0.032, 0.037, 0.016, '#fffde9', '#fff', 5)
        pipe([[x - 0.103, 1.181, -0.277], [x, 1.219, -0.301], [x + 0.109, 1.182, -0.257]], 0.019, plum)
      }
      pipe([[-0.126, 0.93, -0.264], [-0.079, 0.94, -0.271], [-0.027, 0.924, -0.276]], 0.016, smoke)
      turn(
        0,
        0,
        0,
        [[1.162, 0.336, 0.317, '#b73421'], [1.24, 0.336, 0.314, orange], [1.35, 0.254, 0.239, '#ff9a25'], [1.379, 0.131, 0.139, brass]],
        10,
      )
      turn(-0.091, 1.19, -0.18, [[-0.024, 0.344, 0.253, '#a43827'], [0.026, 0.348, 0.249, orange], [0.026, 0, 0, brass]], 9)
      for (const s of [-1, 0, 1]) {
        const tip = [0.212 * s, 1.72 - 0.119 * Math.abs(s), 0.06],
          root = [s * 0.054, 1.34, 0]
        tri(root, [s * 0.136 - 0.092, 1.534, 0.021], tip, forest, jade, lemon)
        tri(root, [s * 0.136 + 0.092, 1.526, 0.062], tip, forest, leaf, mint)
      }
      pipe([[-0.264, 0.713, 0], [-0.478, 0.852, 0], [-0.616, 1.113, 0.042]], 0.088, plum, 6)
      jewel(-0.619, 1.111, 0.043, 0.111, 0.135, 0.089, jade, leaf)
      pipe([[-0.625, 1.148, 0.035], [-0.688, 1.329, 0.042]], 0.039, leaf)
      jewel(-0.543, 1.126, 0.029, 0.071, 0.058, 0.065, jade, leaf)
      pipe([[0.322, 0.74, -0.162], [0.205, 0.534, -0.413], [-0.178, 0.645, -0.526]], 0.098, plum, 7)
      jewel(-0.158, 0.646, -0.537, 0.121, 0.099, 0.079, jade, leaf)
      const screen = (u, v, d = 0) => [-0.267 + u - 0.55 * v, 0.786 + v, -0.577 - 0.08 * v + d]
      quad(screen(-0.132, -0.153), screen(0.132, -0.153), screen(0.132, 0.129), screen(-0.132, 0.129), brass, lemon)
      tri(screen(-0.132, 0.129), screen(0.132, 0.129), screen(0, 0.222), leaf, lemon)
      quad(
        screen(-0.105, -0.13, -0.01),
        screen(0.105, -0.13, -0.01),
        screen(0.105, 0.107, -0.01),
        screen(-0.105, 0.107, -0.01),
        pine,
        forest,
      )
      for (const s of [-1, 1])
        tri(screen(0, -0.093, -0.017), screen(s * 0.085, 0.059, -0.017), screen(0.009 * s, 0.026, -0.017), mint, leaf, mint)
      f.finish('Stillgrove · freight spotter')
    }
    // Garnish the parked #22 only. The carriage, cable and all three truck
    // assemblies stay with their single source of dimensions in art-crew.
    {
      const f = batch(-93.45, 58.45, PI, 0.115),
        {slab, turn, shadow, pipe, quad, jewel} = f
      shadow(-0.091, 0.009, 0, 1.921, 0.987)
      for (const s of [-1, 1]) {
        slab(-1.469, 0.889, 0.644 * s, 0.056, 0.721, 0.038, '#dd6618', '#ffc332')
        slab(-0.61, 2.207, 0.557 * s, 0.126, 0.151, 0.037, iron, silver)
        slab(-0.166, 2.33, 0.521 * s, 1.105, 0.063, 0.219, smoke, iron)
        slab(-0.159, 2.37, 0.595 * s, 1.109, 0.017, 0.087, silver)
        slab(0.603, 1.023, 0.906 * s, 1.12, 0.047, 0.022, '#ef7713', '#ffdb45')
      }
      for (let j = 0; j < 3; j++) {
        slab(-1.542, 1.123 + j * 0.046, 0, 0.036, 0.024, 0.796, smoke, silver)
        slab(-1.549, 0.829 - j * 0.049, 0, 0.042, 0.023, 0.796, smoke, silver)
      }
      // Angled rear glazing reflections kept above the counterweight marks.
      slab(-0.619, 1.815, 0, 0.009, 0.842, 0.918, '#1d243b', '#457290')
      for (const dz of [-0.24, 0.064]) {
        const p = (y, z) => [-0.627, y, z + dz]
        quad(p(1.432, -0.173), p(1.432, -0.121), p(2.211, 0.21), p(2.211, 0.063), '#283b55', '#76acc0')
      }
      turn(
        -0.3,
        2.729,
        0,
        [[-0.123, 0.119, 0.119, iron], [-0.062, 0.124, 0.124, '#a7551d'], [0.054, 0.113, 0.113, brass], [0.099, 0, 0, lemon]],
        8,
      )
      pipe([[-1.545, 0.68, 0.42], [-1.595, 0.68, 0.42]], 0.078, iron, 6)
      slab(-2.45, 0.739, 0.828, 0.222, 0.364, 0.02, forest, pine)
      for (let i = 0; i < 3; i++) slab(-2.45, 0.651 + i * 0.085, 0.843, 0.124, 0.039, 0.019, mint)
      jewel(-2.45, 1.258, 0.781, 0.071, 0.073, 0.073, '#2ebebc', mint)
      f.finish('Stack Shift · charge bay trim')
    }
    bake('Field carts · reflected lift and contact', shadePos, shadeInk, true)
  }
}
