// The Gloxnor creature island in the Goo Sluice.
import {PI, L} from './goo-plates.mjs'
import {cos, sin, ctx} from '../../core/scene-context.mjs'
import * as T from 'three'

// Gloxnor shares the theatre tank and its pipework. Bake colour by facet so the underside
// of the hand stays legible against the dark vault, even without local lights.
export function gloxnor(group) {
  const pos = [],
    rgb = []
  const plum = 0x8a2fae,
    bruise = 0x61207f,
    shadow = 0x35104c,
    lime = 0xa8ff20,
    acid = 0x75d70e,
    gold = 0xffb541
  const lav = 0xbd62d8,
    deep = 0x1c0628,
    ivory = 0xfff0aa,
    limeHi = 0xf3ff8e,
    emDeep = 0x329e1c
  // Sections run down, toward the viewer, or across the room. The last
  // two dimensions are radii in the section plane.
  function shell(rows, axis = 'y', n = 8) {
    let prev
    for (const [x, y, z, w, d, c] of rows) {
      const ring = Array.from({length: n}, (_, j) => {
        const a = (2 * PI * (j + 0.5)) / n,
          u = w * cos(a),
          v = d * sin(a)
        return axis === 'y' ? [x + u, y, z + v] : axis === 'z' ? [x + u, y + v, z] : [x, y + u, z + v]
      })
      if (prev)
        for (let j = 0; j < n; j++) {
          const k = (j + 1) % n,
            a = (2 * PI * k) / n
          const brightness = 0.69 + 0.23 * (axis === 'z' ? sin(a) : -sin(a)) - 0.12 * cos(a)
          const col = new T.Color(c).multiplyScalar(brightness)
          for (const p of [prev[j], prev[k], ring[k], ring[k], ring[j], prev[j]]) {
            pos.push(p[0] - 34, p[1], -18 - p[2])
            rgb.push(col.r, col.g, col.b)
          }
        }
      prev = ring
    }
  }
  const part = (shape, x, y, z, w, h, d, c, roll = 0, lit = false) => ctx.put(shape, ...L(x, y, z), w, h, d, c, 0, 0, roll, lit)
  const lump = (...args) => part('round', ...args)
  // Translucent-look lime drip bead with a bright specular catchlight pip at the teardrop crown.
  const beadPip = (x, y, z, r) => {
    part('seed', x, y, z, r * 0.88, r * 1.28, r * 0.88, 0xdcff30, 0, true)
    part('seed', x - 0.02, y + r * 0.32, z - r * 0.72, r * 0.34, r * 0.44, r * 0.24, 0xfcffc6, 0, true)
  }
  function leak(x, y, z, h, r) {
    const end = y - h
    shell(
      [
        [x, y, z, r * 1.8, r],
        [x, y - h * 0.19, z, r * 0.64, r * 0.55, lime],
        [x, end + r * 1.4, z, r * 0.33, r * 0.32, acid],
        [x, end + r * 0.65, z, r * 0.7, r * 0.68, lime],
        [x, end + r * 0.23, z, r * 0.53, r * 0.51, lime],
        [x, end, z, 0, 0, acid],
      ],
      'y',
      7,
    )
    // Specular translucent-lime catchlight on the terminal hanging bead
    part('seed', x - 0.018, end + r * 0.62, z - r * 0.62, r * 0.28, r * 0.42, r * 0.2, 0xfbffbe, 0, true)
  }
  // Broken laminated slag. Distort the shared stone template before computing
  // facet normals, then bake a cool skylight and a green bounce from the vat.
  const stone = new T.IcosahedronGeometry(1, 1).attributes.position
  const yaw = 0.47,
    co = cos(yaw),
    si = sin(yaw)
  const skull = (u, y, d) => [-3.37 + co * u + si * d, y, 6.56 + si * u - co * d]
  function crust(center, w, h, d, c, roll = 0, face = false, rough = 0.08) {
    const [x, y, z] = center,
      corners = [],
      colour = new T.Color(c)
    for (let j = 0; j < stone.count; j++) {
      const a = stone.getX(j),
        b = stone.getY(j),
        e = stone.getZ(j)
      const r = 1 + rough * sin(7 * a + 11 * b + 4 * e + x * 24 + y)
      const u = (w * a * cos(roll) - h * b * sin(roll)) * r,
        v = (w * a * sin(roll) + h * b * cos(roll)) * r
      corners.push(new T.Vector3(x + (face ? co * u - si * d * e * r : u), y + v, z + (face ? si * u + co * d * e * r : d * e * r)))
      if (corners.length !== 3) continue
      const n = T.Triangle.getNormal(...corners, new T.Vector3())
      const sky = Math.max(0, n.y * 0.78 - n.z * 0.54 - n.x * 0.3)
      const lip = Math.max(0, n.x * 0.72 + n.y * 0.55 + n.z * 0.42) ** 5
      const bounce = Math.max(0, -n.y) ** 3
      for (const p of corners) {
        const k = 0.32 + sky * 0.78 + (0.14 * (p.y - y)) / h
        pos.push(p.x - 34, p.y, -18 - p.z)
        rgb.push(colour.r * k + 0.16 * lip, colour.g * k + 0.035 * lip + 0.035 * bounce, colour.b * k + 0.22 * lip + 0.008 * bounce)
      }
      corners.length = 0
    }
  }
  const carve = (u, y, d, w, h, l, c, a = 0, r) => crust(skull(u, y, d), w, h, l, c, a, true, r)
  crust([-4.13, 2.83, 8.14], 1.76, 1.79, 1.98, bruise)
  crust([-3.88, 3.74, 7.96], 1.47, 1.32, 1.59, plum)
  // Mountain of shoulders broken by seams of trapped slime.
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) * 0.41
    crust([-3.87 + 1.42 * sin(a), 3.56 + 1.07 * cos(a), 7.35 + 0.15 * sin(7 * a)], 0.53, 0.49, 0.83, i % 2 ? plum : bruise, -a)
  }
  // The raised elbow loads onto the shoulder. Keep the underside above
  // 3.4 m inside the aisle and recess the fingertips to show the wrist.
  shell(
    [
      [-3.55, 3.42, 8.16, 1.11, 1.28],
      [-2.76, 3.97, 8.12, 1.24, 1.32, bruise],
      [-2.14, 4.51, 8.04, 1.01, 1.26, plum],
      [-1.41, 4.56, 7.72, 0.85, 1.08, bruise],
      [-0.75, 4.67, 7.04, 0.77, 1.04, plum],
      [0.18, 4.81, 6.46, 0.62, 0.74, bruise],
    ],
    'x',
  )
  crust([-1.93, 4.63, 7.86], 0.92, 0.91, 1.22, plum)
  crust([-0.94, 4.73, 7.16], 0.83, 0.78, 1.01, plum)
  crust([0.06, 4.64, 6.4], 1.31, 0.67, 1.06, bruise, -0.08)
  for (let i = 0; i < 4; i++) {
    const x = -0.99 + 0.75 * i,
      z = 5.11 + 0.19 * i + 0.14 * cos(i * 2),
      y = 4.04 + 0.16 * sin(i * 2.4),
      root = x * 0.72
    shell(
      [
        [root, 4.64, 6.62, 0.38, 0.44],
        [root, 4.67, 6.11, 0.43, 0.46, bruise],
        [x, 4.56, z + 0.33, 0.39, 0.44, plum],
        [x, 4.37, z, 0.33, 0.42, shadow],
        [x, y + 0.12, z - 0.12, 0.28, 0.27, bruise],
        [x, y, z - 0.14, 0.18, 0.14, deep],
      ],
      'z',
    )
    crust([x, 4.52, z + 0.16], 0.39, 0.43, 0.44, plum, -0.16)
    crust([x, y + 0.17, z - 0.11], 0.32, 0.32, 0.34, bruise)
    const tip = Math.max(3.36, y - 0.7)
    crust([x, y + 0.4, z - 0.12], 0.4, 0.37, 0.42, i % 2 ? plum : bruise, 0, false, 0.05)
    shell(
      [
        [x, y + 0.14, z - 0.36, 0.17, 0.14, 0xc4621c],
        [x, y + 0.02, z - 0.52, 0.255, 0.22, 0xffa62c],
        [x - 0.02, (y + tip) / 2 - 0.1, z - 0.55, 0.15, 0.14, 0xffbc48],
        [x - 0.05, tip, z - 0.5, 0, 0, 0xffe08a],
      ],
      'y',
      5,
    )
    if (i === 3) continue
    // A taut slime string sags from fang to fang, in front of the webbed palm.
    shell(
      Array.from({length: 7}, (_, j) => {
        const t = j / 6,
          bow = Math.sin(PI * t),
          r = 0.12 - 0.075 * bow
        return [x + 0.75 * t, y + 0.1 - 0.36 * bow, z - 0.5 + 0.15 * t, r, r * 0.6, j % 3 ? lime : acid]
      }),
      'x',
      6,
    )
    leak(x + 0.3, y - 0.24, z - 0.44, 0.3 + 0.12 * (i % 2), 0.085)
    // The scalloped lower web thins into a liquid pendant.
    const web = []
    for (let j = 0; j <= 10; j++) {
      const t = j / 10,
        bow = Math.sin(PI * t)
      web.push([x + 0.75 * t, 4.43 - 0.29 * bow, z + 0.12 + 0.15 * t, 0.3 - 0.15 * bow, 0.2 - 0.08 * bow, j < 3 ? acid : lime])
    }
    shell(web, 'x', 7)
    leak(x + 0.375, 4.2, z + 0.05, [0.78, 0.95, 0.6][i], 0.19)
    leak(x + 0.13, 4.3, z - 0.14, [0.3, 0.42, 0.24][i], 0.1)
  }
  crust([-1.07, 4.28, 6.34], 0.54, 0.43, 0.56, plum, 0.36)
  shell([
    [-1.08, 4.45, 6.3, 0.36, 0.39],
    [-1.43, 4.14, 6.01, 0.34, 0.34, bruise],
    [-1.56, 3.86, 5.9, 0.23, 0.24, shadow],
    [-1.54, 3.62, 5.94, 0.14, 0.13, deep],
    [-1.39, 3.51, 6.04, 0, 0, shadow],
  ])
  leak(-1.23, 4.23, 5.89, 0.7, 0.084)

  // Tilt the entire skull toward the arriving cart, including its bite.
  carve(0, 3.68, 0.08, 1.15, 1.2, 1.11, bruise)
  carve(0, 4.12, 0.5, 0.87, 0.86, 0.77, plum)
  carve(0, 2.91, 1.01, 0.73, 0.37, 0.34, deep)
  carve(0, 2.66, 1.04, 0.75, 0.32, 0.41, bruise)
  carve(0, 3.19, 1.06, 0.63, 0.25, 0.37, plum)
  for (const s of [-1, 1]) {
    carve(0.75 * s, 3.27, 0.63, 0.37, 0.73, 0.43, bruise, -s * 0.23)
    carve(0.68 * s, 3.43, 0.96, 0.42, 0.21, 0.36, plum, s * 0.51)
    carve(0.417 * s, 3.62, 1.07, 0.42, 0.29, 0.29, deep, s * 0.39)
    lump(...skull(s * 0.391, 3.616, 1.34), 0.255, 0.142, 0.09, 0xff6a00, s * 0.4, true)
    lump(...skull(s * 0.369, 3.617, 1.406), 0.112, 0.076, 0.052, 0xffd23a, s * 0.4, true)
    carve(0.455 * s, 3.89, 1.107, 0.54, 0.22, 0.36, plum, s * 0.43)
    carve(0.33 * s, 4.27, 0.98, 0.39, 0.59, 0.34, plum, -s * 0.34)
    for (let j = 0; j < 3; j++) {
      carve((0.58 + 0.2 * j) * s, 4.46 - 0.26 * j, 0.55, 0.31, 0.45, 0.44, j % 2 ? bruise : plum, s * 0.49, 0.14)
      carve((0.33 + 0.176 * j) * s, 2.61 + 0.035 * j, 1.08 - 0.07 * j, 0.23, 0.26, 0.24, plum, -s * 0.26)
    }
    // Two irregular rows of blunt ochre incisors with worn edges.
    for (let j = 0; j < 4; j++) {
      const u = s * (0.083 + j * 0.159),
        bite = 2.949 - 0.26 * u * u + 0.021 * sin(21 * u)
      for (const side of [-1, 1]) {
        const x = u + (side < 0 ? 0.021 : 0),
          z = 1.45 - 0.59 * x * x + (side < 0 ? -0.03 : 0)
        shell(
          [
            [...skull(x, bite + 0.205 * side, z - 0.107), 0.077, 0.067],
            [...skull(x, bite + 0.145 * side, z - 0.029), 0.086, 0.093, 0xb58338],
            [...skull(x, bite + 0.043 * side, z), 0.083, 0.088, side > 0 ? 0xffda68 : 0xe8b94b],
            [...skull(x, bite + 0.012 * side, z), 0.058, 0.064, ivory],
            [...skull(x, bite + 0.006 * side, z), 0, 0, 0xe0ae4b],
          ],
          'y',
          7,
        )
      }
    }
  }
  carve(0, 3.52, 1.18, 0.205, 0.34, 0.218, bruise)
  carve(0, 3.37, 1.36, 0.279, 0.154, 0.183, plum)
  for (const s of [-1, 1]) carve(0.103 * s, 3.354, 1.52, 0.057, 0.073, 0.035, deep, s * 0.44)
  // Pointed ears break the skull into a clear cat-fiend silhouette.
  for (const s of [-1, 1])
    shell(
      [
        [...skull(0.82 * s, 4.35, 0.5), 0.34, 0.24, bruise],
        [...skull(1.12 * s, 4.78, 0.55), 0.24, 0.17, plum],
        [...skull(1.42 * s, 5.3, 0.6), 0, 0, lav],
      ],
      'y',
      5,
    )
  // Scalp seam divides around the sockets. Jaw drool rejoins the reservoir.
  for (const s of [-1, 1]) {
    shell(
      [
        [...skull(0, 4.95, 0.38), 0.23, 0.16],
        [...skull(0.46 * s, 4.91, 0.83), 0.21, 0.19, lime],
        [...skull(0.82 * s, 4.54, 1), 0.14, 0.13, acid],
        [...skull(0.97 * s, 4.22, 0.93), 0.12, 0.12, emDeep],
        [...skull(0.95 * s, 3.92, 0.97), 0.088, 0.105, lime],
      ],
      'y',
    )
    leak(...skull(0.95 * s, 3.99, 0.97), s < 0 ? 1.18 : 0.71, 0.089)
  }
  for (const [u, y, d, h, r] of [
    [-0.6, 4.55, 1.12, 0.66, 0.13],
    [-0.24, 4.62, 1.2, 0.34, 0.11],
    [0.36, 4.66, 1.18, 0.5, 0.12],
    [0.72, 4.28, 1.2, 0.3, 0.1],
  ]) {
    shell(
      [
        [...skull(u * 0.55, 4.98, 0.55), 0.2, 0.12],
        [...skull(u * 0.9, 4.83, 0.98), 0.17, 0.12, lime],
        [...skull(u, y, d), 0.13, 0.1, acid],
      ],
      'y',
      7,
    )
    leak(...skull(u, y + 0.04, d + 0.03), h, r)
  }
  shell([[-0.55, 5.42, 6.95, 0.2, 0.16], [-0.7, 5.3, 6.25, 0.34, 0.14, lime], [-0.82, 4.95, 5.82, 0.26, 0.1, acid]], 'z', 7)
  leak(-0.82, 5.02, 5.8, 0.95, 0.14)
  leak(-1.5, 5.25, 6.1, 1.1, 0.15)
  leak(0.45, 4.9, 5.75, 0.6, 0.11)
  shell(
    [
      [-3.33, 5.11, 7.12, 0.21, 0.17],
      [-3.25, 5.02, 6.19, 0.29, 0.16, lime],
      [-2.93, 4.68, 5.45, 0.18, 0.15, acid],
      [-2.78, 4.23, 5.27, 0.08, 0.086, lime],
    ],
    'z',
  )
  leak(-2.78, 4.3, 5.27, 0.46, 0.067)
  shell([[-3.15, 2.63, 5.1, 0.08, 0.08], [-2.81, 2.57, 5.19, 0.102, 0.155, lime], [-2.45, 2.59, 5.39, 0.11, 0.12, acid]], 'x')
  leak(-2.782, 2.637, 5.11, 1.24, 0.17)
  leak(-3.25, 2.72, 4.5, 0.8, 0.14)
  leak(-3.95, 2.82, 4.6, 0.62, 0.12)
  leak(-2.479, 2.632, 5.342, 0.754, 0.13)
  // Weight on the rail, with the flood splitting over individual knuckles (flush bevels stay strictly below grin sightline).
  shell(
    [
      [-4.61, 3.34, 7.04, 0.841, 0.853],
      [-4.34, 2.77, 6.36, 0.809, 0.707, plum],
      [-3.92, 2.169, 5.57, 0.844, 0.602, bruise],
      [-3.541, 2.031, 4.93, 0.756, 0.473, plum],
      [-3.48, 1.89, 4.72, 0.67, 0.351, shadow],
    ],
    'z',
  )
  for (let i = 0; i < 4; i++) {
    const x = -3.926 + 0.362 * i
    shell([
      [x, 2.41, 4.99, 0.14, 0.19],
      [x + 0.03, 2.26, 4.78, 0.25, 0.36, plum],
      [x + 0.09, 2.01, 4.61, 0.236, 0.302, bruise],
      [x + 0.12, 1.61, 4.56, 0.19, 0.21, shadow],
    ])
    // Flush blue dorsal knuckle bevel + dark inter-finger shadow crevice for clean 4-knuckle read
    shell([[x + 0.01, 2.39, 4.88, 0.11, 0.08], [x + 0.04, 2.24, 4.66, 0.13, 0.09, lav], [x + 0.08, 1.98, 4.5, 0.1, 0.07, plum]], 'z', 5)
    if (i < 3)
      shell(
        [[x + 0.19, 2.24, 4.76, 0.042, 0.12], [x + 0.23, 1.98, 4.58, 0.04, 0.11, deep], [x + 0.26, 1.66, 4.54, 0.034, 0.08, deep]],
        'y',
        4,
      )
    shell(
      [
        [x - 0.924, 3.75, 6.92, 0.165, 0.12],
        [x - 0.93, 3.422, 6.47, 0.191, 0.085, lime],
        [x - 0.425, 2.627, 5.54, 0.106, 0.088, acid],
        [x - 0.114, 2.51, 4.94, 0.166, 0.059, lime],
        [x - 0.074, 2.21, 4.49, 0.075, 0.085, acid],
        [x - 0.032, 1.65, 4.44, 0.054, 0.052, lime],
      ],
      'z',
      6,
    )
    part('seed', x - 0.07, 2.18, 4.4, 0.028, 0.075, 0.022, 0xf6ff9e, 0, true)
  }
  // Flat lime curtain that thins into a bead; width runs across the aisle, thickness along it.
  const sheet = (x, y, z, w, len, th = 0.07, ax = 0) => {
    const end = y - len
    shell(
      [
        [x, y, z, w, th * 0.55, lime],
        [x, y - len * 0.35, z, w * 0.9, th, acid],
        [x + ax * 0.5, y - len * 0.72, z, w * 0.72, th * 1.2, lime],
        [x + ax, end + 0.13, z, w * 0.46, th * 1.5, acid],
        [x + ax, end, z, 0, 0, lime],
      ],
      'y',
      8,
    )
    beadPip(x + ax - w * 0.35, end + 0.1, z - th, 0.038)
    beadPip(x + ax + w * 0.4, end + 0.18, z - th, 0.032)
  }
  // Residue settles only on the tank skin, the pan and the rim ledge, never on the dry lane.
  const splat = (x, z, r, y = 1.345) => {
    lump(x, y, z, r, 0.022, r * 0.78, 0x9dec16, 0, true)
    lump(x + r * 0.2, y + 0.012, z - r * 0.1, r * 0.5, 0.02, r * 0.38, 0xd4ff3c, 0, true)
  }
  // Upper arm: the forearm runs back along the west wall over the tubs to a knobbed elbow.
  shell(
    [
      [-4.95, 3.0, 10.75, 0.5, 0.55, bruise],
      [-4.92, 3.2, 9.7, 0.68, 0.72, plum],
      [-4.82, 3.34, 8.7, 0.8, 0.84, bruise],
      [-4.62, 3.36, 7.95, 0.92, 0.92, plum],
    ],
    'z',
    8,
  )
  shell(
    [
      [-4.93, 3.63, 10.6, 0.13, 0.1, lav],
      [-4.9, 3.9, 9.7, 0.2, 0.14, lav],
      [-4.78, 4.08, 8.7, 0.22, 0.15, lav],
      [-4.6, 4.14, 8.0, 0.2, 0.14, plum],
    ],
    'z',
    5,
  )
  lump(-4.98, 3.0, 10.9, 0.58, 0.54, 0.54, 0x55206e)
  for (let i = 0; i < 4; i++) {
    const z = 8.3 + i * 0.78
    part('stone', -4.9 + 0.03 * i, 3.72 + 0.08 * (i % 2) + 0.1 * i * 0.4 - 0.02 * i, z, 0.14, 0.36, 0.14, i % 2 ? 0x74309a : lav)
  }
  // Slime ropes and sheets sliding off the arm onto the tank
  sheet(-4.4, 2.6, 9.75, 0.2, 1.15, 0.08)
  sheet(-5.1, 2.55, 10.1, 0.16, 1.0, 0.07)
  leak(-4.75, 2.56, 8.4, 0.95, 0.09)
  splat(-4.4, 9.75, 0.38)
  splat(-5.1, 10.1, 0.3)
  splat(-4.75, 8.4, 0.3)
  // The rail hand digs claws into the goo, each finger its own hook
  for (let i = 0; i < 4; i++) {
    const x = -3.926 + 0.362 * i + 0.1
    shell(
      [
        [x, 1.78, 4.55, 0.14, 0.19, 0xc4621c],
        [x + 0.01, 1.6, 4.44, 0.19, 0.2, 0xffa62c],
        [x + 0.01, 1.32, 4.3, 0.11, 0.12, 0xffbc48],
        [x, 1.06, 4.24, 0, 0, 0xffe08a],
      ],
      'y',
      5,
    )
  }
  for (const x of [-3.72, -3.36, -3.0]) sheet(x, 2.0, 4.4, 0.15, 0.62, 0.06)
  splat(-3.5, 4.2, 0.42)
  splat(-3.0, 4.35, 0.3)
  // Fold the west falls around the pipe lips, neck them down, then
  // fan them into the foam. Keep the two falls beside Quiver Glop narrow.
  for (const [i, z] of [9.9, 11.9, 13.6, 15, 16.15, 17.1].entries()) {
    const w = i === 1 || i === 2 ? 0.158 : 0.32 - 0.023 * i
    const flow = [
      [4.41, -3.04, 0.94],
      [4.23, -2.91, 1.08],
      [3.93, -2.79, 0.93],
      [3.54, -2.73, 0.74],
      [2.26, -2.72, 0.57],
      [1.62, -2.71, 0.72],
      [1.42, -2.7, 1.12],
      [1.33, -2.69, 1.74],
    ]
    for (let j = 0; j < 4; j++) {
      const f = (j - 1.5) * 0.51
      shell(
        flow.map(([y, x, r], k) => [
          x + 0.05 * sin(i + j * 2 + k * 0.71),
          y,
          z + w * f * r,
          w * 0.47 * r,
          w * 0.42 * r,
          [emDeep, acid, lime, emDeep][j],
        ]),
        'y',
        7,
      )
    }
    leak(-2.79, 3.98, z - w * 0.87, 0.48 + 0.55 * sin(i) ** 2, 0.06)
    splat(-2.72, z, w * 1.72)
  }
  // Pipes shed wide sheets into the west tank
  sheet(-3.64, 2.55, 9.2, 0.3, 1.2, 0.1)
  for (let i = 0; i < 3; i++) sheet(-3.0, 2.85, 11.5 + i * 2.4 - 0.4, 0.25, 1.5, 0.09)
  splat(-3.64, 9.0, 0.5)
  for (let i = 0; i < 3; i++) splat(-3.0, 11.1 + i * 2.4, 0.42)
  // Bubbling tubs: big glossy bubbles with specular pips
  for (let i = 0; i < 40; i++) {
    const z = 2.5 + i * 0.37 + 0.12 * sin(i * 3.1),
      x = -2.95 - 0.5 * ((i * 7) % 5) - 0.12 * sin(i * 1.3),
      r = 0.09 + 0.09 * sin(i * 2.3) ** 2
    const c = [0xa6f028, 0x7fdc1a, 0xc8ff3a, 0x66c81e][i % 4]
    lump(x, 1.34 + r * 0.5, z, r, r * 0.8, r, c, 0, true)
    part('seed', x - r * 0.28, 1.34 + r * 0.95, z - r * 0.55, r * 0.3, r * 0.34, r * 0.2, 0xf7ffc0, 0, true)
  }
  // Pouring return: pipe mouth with a hand valve and a thicker, brighter stream
  lump(2.54, 5.02, 5.66, 0.58, 0.3, 0.24, 0xa8ff20, 0, true)
  sheet(2.54, 4.78, 4.52, 0.4, 0.9, 0.14)
  part('post', 2.54, 5.82, 7.0, 0.07, 0.34, 0.07, 0xffb541)
  part('post', 2.54, 6.02, 7.0, 0.4, 0.045, 0.4, 0xd4382a)
  part('post', 2.54, 6.06, 7.0, 0.09, 0.06, 0.09, 0xffb541)
  part('box', 2.54, 6.04, 7.0, 0.7, 0.04, 0.06, 0xd4382a)
  part('box', 2.54, 6.04, 7.0, 0.06, 0.04, 0.7, 0xd4382a)
  splat(2.54, 4.2, 0.52, 3.87)
  // Bold flat chevrons painted on the grating, pointing along the walk (replace the old tube ones)
  for (let i = 0; i < 5; i++)
    for (const s of [-1, 1]) {
      const z0 = 3 + i * 3.3,
        dx = -s * 0.9,
        dz = 1.15,
        n = Math.hypot(dx, dz),
        th = Math.atan2(-dx, -dz)
      ctx.put('box', ...L(s * 0.46, 0.052, z0 + 0.55), 0.3, 0.03, n, 0xff9a24, 0, th, 0)
      ctx.put('box', ...L(s * 0.46, 0.056, z0 + 0.55), 0.12, 0.03, n * 0.92, 0xffc45a, 0, th, 0)
    }
  // Return spout, with a bright multi-tone specular crest and a deep copper catch pan.
  shell(
    [
      [2.54, 4.96, 5.72, 0.38, 0.23],
      [2.53, 4.92, 5.19, 0.443, 0.29, acid],
      [2.52, 4.69, 4.65, 0.434, 0.284, lime],
      [2.51, 4.39, 4.37, 0.373, 0.211, lime],
      [2.5, 3.83, 4.31, 0.364, 0.134, acid],
    ],
    'z',
    10,
  )
  // Glossy chartreuse-white outer specular ribbon & deep emerald inner-curve shadow band on the pouring waterfall
  shell(
    [
      [2.46, 5.08, 5.68, 0.11, 0.05],
      [2.45, 5.05, 5.12, 0.14, 0.06, limeHi],
      [2.44, 4.79, 4.54, 0.13, 0.06, 0xf8ffb6],
      [2.43, 4.42, 4.24, 0.1, 0.05, limeHi],
      [2.42, 3.86, 4.19, 0.09, 0.04, lime],
    ],
    'z',
    5,
  )
  shell(
    [
      [2.62, 4.82, 5.68, 0.12, 0.06],
      [2.6, 4.75, 5.2, 0.14, 0.07, emDeep],
      [2.58, 4.5, 4.72, 0.13, 0.06, emDeep],
      [2.56, 3.86, 4.42, 0.11, 0.05, emDeep],
    ],
    'z',
    5,
  )
  shell(
    [
      [2.54, 3.84, 4.78, 0.69, 0.69],
      [2.54, 3.68, 4.78, 0.71, 0.71, 0xf46a23],
      [2.54, 3.49, 4.78, 0.381, 0.381, 0x983221],
      [2.54, 3.49, 4.78, 0, 0, 0x76221b],
    ],
    'y',
    12,
  )
  // Crisp beveled copper catch-pan lip highlight + glowing pooled lime top meniscus
  shell([[2.54, 3.86, 4.78, 0.73, 0.73], [2.54, 3.79, 4.78, 0.75, 0.75, 0xff8b38], [2.54, 3.74, 4.78, 0.72, 0.72, 0xc84b1e]], 'y', 12)
  leak(2.37, 3.87, 4.103, 0.448, 0.079)
  beadPip(2.37, 3.62, 4.07, 0.044)
  for (let i = 0; i < 11; i++) {
    const z = 4.31 + i * 1.18
    shell(
      [
        [-2.69, 1.63, z, 0.062, 0.24],
        [-2.46, 1.681, z, 0.073, 0.196, lime],
        [-2.31, 1.52, z, 0.102, 0.147, acid],
        [-2.235, 1.35, z, 0.072, 0.111, lime],
      ],
      'x',
    )
    leak(-2.226, 1.43, z, 0.32 + 0.42 * sin(i * 2.1) ** 2, 0.105)
  }
  for (let i = 0; i < 8; i++) {
    const z = 2.25 + 1.94 * i
    part('box', -2.176, 1.05, z, 0.139, 0.92, 0.147, 0x42374c, 0.251)
    for (let j = 0; j < 6; j++) {
      const r = 0.087 + 0.099 * sin(j * 2 + i) ** 2,
        t = z + 0.21 + j * 0.296,
        h = 0.82 + 0.29 * sin(i + j * 4) ** 2
      lump(-2.203, h, t, 0.082, r, r, j % 2 ? 0xb6ec0a : 0x8bcd08, 0, true)
      lump(-2.137, h + r * 0.47, t - r * 0.16, 0.024, r * 0.22, r * 0.29, 0xfaff94, 0, true)
    }
  }
  const mesh = new T.BufferGeometry()
  mesh.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  mesh.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  group.add(new T.Mesh(mesh, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide})))
}
