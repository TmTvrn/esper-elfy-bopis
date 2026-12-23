// West crossover. Local metres east from the Wings camera, up from the G
// deck, north from the masking line. The stage steps end at x=.375.
import * as T from 'three'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {mixPoints, addScaled} from '../../core/points.mjs'
import {tau} from '../../core/math.mjs'

export function buildStageCrossover() {
  const set = 'backstageG',
    crew = 'peopleBackstageG',
    pair = [-1, 1],
    pi = tau / 2
  const black = 0x110d20,
    ink = 0x220f26,
    plum = 0x491738,
    berry = 0x7e1b41,
    ruby = 0xbc1941,
    rose = 0xf13551,
    pink = 0xff8373,
    red = 0x8a0e37,
    wine = 0x420e29,
    rust = 0x843a29,
    brass = 0xda8035,
    gilt = 0xffbe54,
    lemon = 0xffec87,
    ivory = 0xfff4cc,
    peach = 0xffb479,
    mint = 0x87fff2,
    lake = 0x118a8f,
    slate = 0x214252,
    teal = 0x42cfc7,
    steel = 0x8c99b8
  const batch = () => ({p: [], c: []}),
    room = batch(),
    hand = batch(),
    cache = new Map()
  // Depth is measured from the north lining. Recess the cabinet, trolley
  // and prompt desk together, including trim, contact patches and signage.
  let depth = 1
  const fit = z => 3.71 + (z - 3.71) * depth
  let dst = room
  ctx.group(set)
  function pt([x, y, z], c, k) {
    if (!cache.has(c)) cache.set(c, new T.Color(c))
    const b = cache.get(c)
    // The operator leans in over the tread. Keep the contact points on the fang.
    if (dst === hand) z -= Math.min(0.129, Math.max(0, (z - 0.939) * 0.48))
    dst.p.push(x - 38, y + 1.5, -78 - fit(z))
    dst.c.push(b.r * k, b.g * k, b.b * k)
  }
  function tri(a, b, c, A, B = A, C = B, k = 1) {
    pt(a, A, k)
    pt(b, B, k)
    pt(c, C, k)
  }
  function q(a, b, c, d, A, B = A, C = B, D = A, k = 1) {
    tri(a, b, c, A, B, C, k)
    tri(c, d, a, C, D, A, k)
  }

  const wall = (x, y, z, w, h, A, B = A) =>
    q([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], A, A, B, B)
  const end = (x, y, z, w, h, A, B = A) =>
    q([x, y - h / 2, z - w / 2], [x, y - h / 2, z + w / 2], [x, y + h / 2, z + w / 2], [x, y + h / 2, z - w / 2], A, A, B, B)
  const box = (x, y, z, w, h, d, c, lit = false) => ctx.box(x - 38, y + 1.5, 78 + fit(z), w, h, d * depth, c, 0, 0, 0, lit)
  function rod(a, b, r, A, B = A, R = r, n = 6, caps = false) {
    const e = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    const u = e.clone().cross(Math.abs(e.y) > 0.9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)).normalize(),
      v = e.clone().cross(u)
    const axis = i =>
      u.clone().multiplyScalar(cos((i * tau) / n)).addScaledVector(v, sin((i * tau) / n)).toArray()
    let p = axis(0)
    for (let i = 1; i <= n; i++) {
      const t = axis(i),
        l = addScaled(a, p, r),
        m = addScaled(a, t, r),
        o = addScaled(b, t, R),
        h = addScaled(b, p, R)
      const k = 0.81 + 0.25 * p[1] - 0.16 * p[0] + 0.1 * p[2]
      if (r) tri(l, m, o, A, A, B, k)
      if (R) tri(o, h, l, B, B, A, k)
      if (caps) {
        if (r) tri(a, l, m, A)
        if (R) tri(b, h, o, B)
      }
      p = t
    }
  }
  function wire(path, r, A, B = A, n = 4) {
    for (let i = 1; i < path.length; i++) rod(path[i - 1], path[i], r, A, B, r, n)
  }
  function fan(p, edge, A, B = A, n = 10) {
    for (let i = 0; i < n; i++) tri(p, edge((i * tau) / n), edge(((i + 1) * tau) / n), A, B, B)
  }
  const disk = (x, y, z, w, h, A, B = A, n = 10) => fan([x, y, z], t => [x + w * cos(t), y + h * sin(t), z], A, B, n)
  const shadow = (x, z, w, d, y = 0.018, A = black, B = A) =>
    fan([x, y, z], t => [x + w * cos(t), y, Math.min(3.71, Math.max(0.001, z + d * sin(t)))], A, B, 10)
  function loft(x, y, z, rows, f = 1, n = 8) {
    let prev
    for (const [h, r, col, dx = 0, dz = 0] of rows) {
      const ring = Array.from({length: n}, (_, j) => [x + dx + r * cos((j * tau) / n), y + h, z + dz + r * f * sin((j * tau) / n)])
      if (prev)
        for (let j = 0; j < n; j++) {
          const k = (j + 1) % n,
            l = 0.8 - 0.27 * cos(((j + 0.5) * tau) / n + 0.45)
          if (prev.r) tri(prev.ring[j], prev.ring[k], ring[j], prev.col, prev.col, col, l)
          if (r) tri(ring[k], ring[j], prev.ring[k], col, col, prev.col, l)
        }
      prev = {r, ring, col}
    }
  }
  function gem(x, y, z, w, h, d, A, B = A, C = B, n = 7) {
    loft(x, y, z, [[-h, 0, A], [-h * 0.35, w * 0.89, A], [h * 0.31, w, B], [h * 0.71, w * 0.72, C], [h, 0, C]], d / w, n)
  }
  function loop(x, y, z, w, h, r, A, B = A, a = 0, b = tau, n = 12) {
    const p = (t, s) => [x + (w + s) * cos(t), y + (h + s) * sin(t), z]
    for (let i = 0; i < n; i++) {
      const t = a + ((b - a) * i) / n,
        u = a + ((b - a) * (i + 1)) / n
      q(p(t, -r), p(u, -r), p(u, r), p(t, r), A, A, B, B)
    }
  }
  function blade(a, b, w, bulge, A, B, C) {
    const m = mixPoints(a, b, 0.43),
      l = addScaled(m, w),
      r = addScaled(m, w, -1),
      p = addScaled(m, bulge)
    tri(a, l, p, A, B, C)
    tri(a, r, p, A, A, C)
    tri(l, b, p, B, B, C)
    tri(r, b, p, A, B, C)
    tri(a, l, r, A, B, A)
    tri(b, l, r, B, B, A)
  }
  // Painted board faces stop short of the stage. The uninterrupted finish
  // carries the pools from the cage lamps and narrow diagonal spill fans.
  const floor = (x, z) => [x, 0.009, z]
  for (let i = 0; i < 19; i++) {
    const x = -1.32 + i
    for (let j = 0; j < 6; j++) {
      const z = 0.001 + j * 0.624,
        a = i % 3 === 0 ? 0x692842 : 0x5f253f,
        b = j === 0 || j === 5 ? 0x271329 : 0x86364e
      q(floor(x, z), floor(x + 0.991, z), floor(x + 0.991, z + 0.62), floor(x, z + 0.62), b, a, b, a, 0.97 - 0.07 * (j % 2))
    }
  }
  for (const [x, w, l] of [
    [1.45, 0.55, 2.9],
    [4.13, 0.78, 2.8],
    [5.65, 0.26, 2.1],
    [7.3, 0.86, 3.22],
    [8.6, 0.17, 2.6],
    [11.82, 0.67, 3],
    [14.42, 0.37, 2.45],
    [16.1, 0.85, 2.9],
  ]) {
    const p = (s, t) => [x + s * w - t * 0.53, 0.013, t]
    for (const [s, t, A, B] of [[0, 0.27, 0xad395b, 0xff6b66], [0.27, 0.48, 0xff6b66, peach], [0.48, 1, peach, 0xdb4760]])
      q(p(s, 0.1), p(t, 0.1), p(t, l), p(s, l), A, B, 0x702847, 0x6a2946)
  }
  for (const [x, z] of [[1.85, 2.8], [2.45, 1.58], [4.8, 2.98], [6, 1.44], [9.4, 3.04], [13, 2.85]]) {
    const p = (u, v) => [x + u, 0.016, z + v]
    q(p(0, 0), p(0.16, 0), p(0.16, 0.044), p(0, 0.044), brass, gilt)
    q(p(0.063, 0.044), p(0.098, 0.044), p(0.098, 0.14), p(0.063, 0.14), gilt, brass)
  }
  // Low folds are independent of the original rear masking. Leave the
  // open wing and access to the stairs free on the west and east ends.
  for (let i = 0; i < 49; i++) {
    const x = 0.56 + i * 0.3
    for (const s of pair) {
      const a = x + 0.15 * s
      q([x, 0.04, 0.095], [a, 0.04, 0.012], [a, 7.23, 0.012], [x, 7.23, 0.092], 0x2f102b, black, 0x1d0b1d, s > 0 ? 0x4c1932 : 0x341026)
    }
  }
  for (const x of [1.45, 4.13, 5.65, 7.3, 8.6, 11.82, 14.42]) {
    for (const [w, A, B] of [[0.05, red, rose], [0.019, peach, lemon]]) {
      const z = w > 0.03 ? 0.102 : 0.105
      q([x - w, 0.06, z], [x + w, 0.06, z], [x + 0.043 + w * 0.43, 6.92, z], [x + 0.043 - w * 0.43, 6.92, z], A, A, B, B)
    }
  }
  for (let i = 0; i < 19; i++) {
    const x = -1.25 + i
    wall(x + 0.5, 3.79, 3.733, 0.994, 7.55, i % 2 ? 0x391b34 : 0x482039, 0x732344)
    box(x, 2.37, 3.697, 0.076, 4.72, 0.075, plum)
    wall(x - 0.02, 2.37, 3.656, 0.013, 4.71, plum, 0xad4867)
    if (i % 2 === 1) {
      wall(x, 0.14, 3.633, 0.68, 0.13, slate, teal)
      wall(x, 0.14, 3.626, 0.57, 0.065, mint)
      shadow(x, 3.41, 0.47, 0.31, 0.014, lake, 0x311933)
    }
  }
  box(7.98, 0.073, 3.68, 19.36, 0.14, 0.095, ink)
  for (const [i, z] of [3.51, 3.52, 3.51, 0.37, 0.6].entries()) {
    const h = i < 3 ? 3.37 + 0.145 * i : 4.24
    rod([-0.74, h, z], [17.69, h, z], i === 1 ? 0.056 : 0.048, i < 3 ? steel : brass, plum)
  }
  // Fly sheaves, stepped arch ribs, a caged amber lamp on each crossbar.
  for (const x of [1, 4.55, 8.25, 12.13, 15.48]) {
    const u = x - 0.083
    box(x, 4.05, 1.9, 0.16, 0.19, 3.69, berry)
    for (const s of pair) {
      const z = 1.9 + 1.694 * s
      box(x, 3.82, z, 0.19, 0.69, 0.17, red)
      const arc = [[z, 3.37], [z - 0.34 * s, 3.68], [z - 0.9 * s, 3.87], [1.9, 3.93]]
      for (let i = 1; i < arc.length; i++) {
        const [a, b] = arc[i - 1],
          [c, d] = arc[i]
        q([u, b, a], [u, d, c], [u, d + 0.15, c], [u, b + 0.15, a], ruby, rose, berry, berry)
        q([u, b, a], [u, d, c], [x + 0.08, d, c], [x + 0.08, b, a], wine, berry)
        q([x + 0.08, b, a], [x + 0.08, d, c], [x + 0.08, d + 0.15, c], [x + 0.08, b + 0.15, a], ruby, berry)
        end(u - 0.018, b + 0.065, a, 0.056, 0.055, gilt, brass)
      }
      for (const h of [3.55, 4.04]) {
        box(x, h, z, 0.226, 0.19, 0.224, rust)
        rod([u - 0.03, h, z], [u - 0.068, h, z], 0.051, brass, gilt, 0.043, 6, true)
      }
    }
    for (const z of [0.37, 0.6]) {
      rod([x, 4.23, z - 0.065], [x, 4.23, z + 0.065], 0.147, rust, brass, 0.147, 9, true)
      rod([x, 4.23, z - 0.08], [x, 4.23, z + 0.08], 0.051, gilt, gilt, 0.051, 6, true)
    }
    const z = 1.88
    loft(x, 3.61, z, [
      [-0.31, 0, rust],
      [-0.26, 0.114, brass],
      [-0.21, 0.122, peach],
      [0.04, 0.138, ivory],
      [0.105, 0.176, lemon],
      [0.17, 0.13, brass],
      [0.21, 0.06, rust],
      [0.38, 0.06, black],
    ])
    for (let i = 0; i < 6; i++) {
      const a = x + 0.144 * cos((i * tau) / 6),
        b = z + 0.144 * sin((i * tau) / 6)
      rod([a, 3.36, b], [a, 3.73, b], 0.014, brass, rust, 0.014, 4)
    }
    for (const y of [3.39, 3.53, 3.7]) rod([x, y, z], [x, y + 0.021, z], 0.16, rust, gilt, 0.16, 8)
  }
  for (let j = 0; j < 3; j++) rod([-0.5, 4.38, 0.9 + j * 0.18], [17.77, 4.38, 0.9 + j * 0.18], 0.033, rust, brass)
  // The east return is closed. Keep its push plate visible down the aisle.
  end(17.86, 3.76, 1.86, 3.72, 7.52, 0x321630, 0x70203b)
  const Z = 1.985
  box(17.815, 1.37, Z, 0.066, 2.72, 1.96, ink)
  end(17.768, 1.32, Z, 1.69, 2.58, 0x17474c, 0x2b8580)
  end(17.757, 1.89, Z, 0.59, 0.55, brass, slate)
  end(17.75, 1.89, Z, 0.5, 0.46, black, 0x204159)
  end(17.747, 1.89, Z, 0.38, 0.35, 0x18374a, 0x328993)
  for (const s of pair) {
    box(17.739, 1.37, Z + s * 0.91, 0.139, 2.72, 0.122, slate)
    box(17.688, 1.11, Z + s * 0.687, 0.153, 0.32, 0.115, brass, true)
  }
  box(17.611, 1.11, Z, 0.109, 0.093, 1.42, gilt, true)
  box(17.726, 2.714, Z, 0.152, 0.11, 1.96, lake)
  box(17.747, 2.99, Z, 0.18, 0.432, 1.05, 0x137665, true)
  ctx.sign('EXIT', -20.36, 4.49, 78 + Z, 1, 0.371, '#0ca788', -pi / 2, '#e5ffdc')
  end(17.746, 0.046, Z, 1.7, 0.065, ivory, gilt)
  q([17.736, 0.014, Z - 0.9], [17.736, 0.014, Z + 0.9], [17.22, 0.014, Z + 1], [17.22, 0.014, Z - 1], brass, gilt, 0x6d2447, plum)
  // Detachable upper plate. The long canines sweep back into the cradle.
  const wheel = (x, y, z, r) => {
    rod([x, y, z - 0.057], [x, y, z + 0.057], r, ink, slate, r, 10, true)
    disk(x, y, z + 0.059, r * 0.68, r * 0.68, brass, rust)
    disk(x, y, z + 0.061, r * 0.29, r * 0.29, gilt, brass, 6)
  }
  const cart = (a, b, z, d) => {
    shadow((a + b) / 2, z, (b - a) * 0.61, d * 0.81)
    for (const x of [a + 0.12, b - 0.12])
      for (const s of pair) {
        const u = z + s * (d / 2 - 0.086)
        wheel(x, 0.131, u, 0.121)
        box(x, 0.218, u, 0.084, 0.179, 0.094, rust)
      }
    box((a + b) / 2, 0.29, z, b - a, 0.092, d, berry)
    for (const s of pair) wall((a + b) / 2, 0.31, z + s * (d / 2 + 0.003), b - a, 0.042, rust, gilt)
  }
  cart(1.25, 6.58, 0.562, 0.729)
  for (const x of [1.53, 6.3]) {
    box(x, 1.63, 0.247, 0.13, 2.66, 0.131, red)
    box(x, 2.92, 0.536, 0.205, 0.185, 0.723, berry)
    rod([x, 0.338, 0.84], [x, 1.95, 0.37], 0.079, ruby, berry)
    for (const y of [0.46, 1.42, 2.82]) {
      box(x, y, 0.25, 0.197, 0.15, 0.179, brass)
      rod([x - 0.09, y, 0.25], [x - 0.123, y, 0.25], 0.052, gilt, rust, 0.046, 6, true)
    }
  }
  for (const z of [0.21, 0.49]) rod([1.54, 0.562, z], [6.27, 0.562, z], 0.11, plum, berry)
  for (const x of [1.69, 2.58, 3.4, 4.38, 5.27, 6.11]) {
    box(x, 0.393, 0.55, 0.48, 0.142, 0.52, rust)
    gem(x, 0.508, 0.453, 0.3, 0.145, 0.221, 0x734039, 0xe69a57, peach)
  }
  const gum = x => 1.864 + 0.16 * sin((x - 1.78) * 0.89) - 0.205 * Math.max(0, x - 4.1)
  const crown = x => 2.93 + 0.17 * cos((x - 1.48) * 1.2) - 0.19 * Math.max(0, x - 4.65)
  const lip = x => 0.794 + 0.145 * sin((x - 1.8) * 0.72)
  const fold = (x, i) => {
    const y = gum(x),
      h = crown(x) - y,
      z = lip(x)
    return [
      [x, y + 0.04, 0.33],
      [x, y, z - 0.14],
      [x, y + 0.09, z],
      [x, y + h * 0.48, z + 0.019],
      [x, y + h * 0.87, z - 0.049],
      [x, y + h, z - 0.218],
      [x, y + h - 0.14, 0.246],
      [x, y + 0.04, 0.33],
    ][i]
  }
  const fabric = [wine, berry, ruby, red, rose, red, wine, wine]
  for (let i = 0; i < 16; i++) {
    const a = 1.76 + i * 0.286,
      b = a + 0.286
    for (let j = 0; j < 7; j++)
      q(fold(a, j), fold(b, j), fold(b, j + 1), fold(a, j + 1), fabric[j], fabric[j], fabric[j + 1], fabric[j + 1], i % 2 ? 0.82 : 1)
    for (const j of [2, 5]) rod(fold(a, j), fold(b, j), j === 2 ? 0.024 : 0.017, brass, gilt, undefined, 5)
    if (i % 2 === 0) gem(a, gum(a) + 0.093, lip(a) + 0.02, 0.028, 0.034, 0.022, brass, lemon)
  }
  for (const x of [1.76, 6.336]) for (let j = 1; j < 6; j++) tri(fold(x, 0), fold(x, j), fold(x, j + 1), wine, red, berry)
  function fang(x, y, z, w, h, hook) {
    loft(
      x,
      y,
      z,
      [
        [-h, 0, 0x9ddee2, hook, -0.096],
        [-h * 0.69, w * 0.55, ivory, hook * 0.42, -0.036],
        [-h * 0.27, w, 0xffe7b6, 0, 0.009],
        [-h * 0.11, w * 0.98, peach],
        [0, w * 0.81, 0x935043],
      ],
      0.79,
      8,
    )
  }
  for (let i = 0; i < 10; i++) {
    const x = 2.802 + i * 0.347
    fang(
      x,
      gum(x) + 0.029,
      lip(x) - 0.172,
      i === 7 ? 0.215 : 0.167,
      [0.61, 0.46, 0.58, 0.51, 0.63, 0.54, 0.68, 1.087, 0.48, 0.69][i],
      i === 7 ? -0.32 : i % 2 ? 0.102 : -0.085,
    )
  }
  // Puckered velvet around the two amber slit jewels.
  for (const [x, y, z, w, h] of [[2.727, 2.441, 0.968, 0.932, 0.351], [4.986, 2.19, 1.003, 0.91, 0.327]]) {
    const p = (i, s, d) => {
      const t = (i * tau) / 12,
        l = cos(t) * s
      return [x + w * l, y + h * s * sin(t) * (1 - 0.56 * Math.abs(cos(t))) - l * 0.192, z + d - 0.126 * l * l]
    }
    for (let i = 0; i < 12; i++) {
      const bands = [
        [1.26, -0.04, red],
        [1.1, 0.03, rose],
        [1.048, 0.042, gilt],
        [0.99, 0.041, brass],
        [0.9, 0.039, ink],
        [0.82, 0.054, 0xff7725],
        [0.54, 0.113, gilt],
      ]
      for (let j = 1; j < bands.length; j++) {
        const [r, a, A] = bands[j - 1],
          [s, b, B] = bands[j]
        q(p(i, r, a), p(i + 1, r, a), p(i + 1, s, b), p(i, s, b), A, A, B, B, i % 2 ? 0.88 : 1)
      }
      tri([x, y, z + 0.14], p(i, 0.54, 0.113), p(i + 1, 0.54, 0.113), lemon, i % 2 ? 0xff8722 : gilt, lemon)
    }
    blade(
      [x - 0.054, y + h * 0.84, z + 0.095],
      [x + 0.059, y - h * 0.84, z + 0.094],
      [0.112, 0.023, 0.003],
      [0, 0, 0.073],
      black,
      ink,
      rust,
    )
    gem(x - 0.092, y + 0.093, z + 0.157, 0.048, 0.057, 0.021, ivory, ivory)
    // Small chased flourishes follow the two corners of the eyelid.
    for (const s of pair) {
      const curl = [[0.39, 0.43], [0.57, 0.39], [0.72, 0.267], [0.88, 0.201], [0.956, 0.237], [0.923, 0.29], [0.868, 0.272]]
      wire(
        curl.map(([u, v]) => [x + s * u * w, y + v - s * u * 0.192, z + 0.066 - 0.126 * u * u]),
        0.011,
        brass,
        gilt,
      )
    }
  }
  // Hinge and lift are modelled from both ends, with an outboard brake
  // and clevis on the camera side. A bright open socket receives tooth 01.
  const link = (p, t, r = 0.072) => {
    rod(p, t, r, berry, rose, r, 6, true)
    for (const [x, y, z] of [p, t]) {
      rod([x, y, z - 0.08], [x, y, z + 0.102], r * 1.46, rust, brass, r * 1.46, 8, true)
      disk(x, y, z + 0.106, r * 0.72, r * 0.72, gilt, rust, 6)
    }
  }
  link([1.411, 0.389, 0.73], [1.707, 1.752, 0.709])
  link([1.707, 1.752, 0.709], [1.402, 2.953, 0.635])
  link([1.411, 0.389, 0.73], [2.05, 0.911, 0.513], 0.055)
  const P = [1.561, 1.756, 0.558],
    Q = [1.41, 2.87, 0.346]
  rod(P, Q, 0.058, steel, ivory)
  for (const [a, b, r, A, B] of [[0.06, 0.52, 0.099, ruby, rust], [0.47, 0.574, 0.129, rust, gilt], [0.74, 0.84, 0.093, rust, gilt]])
    rod(mixPoints(P, Q, a), mixPoints(P, Q, b), r, A, B, r, 8, true)
  for (const [r, z, A, B] of [
    [0.254, 0.854, rust, brass],
    [0.214, 0.88, brass, gilt],
    [0.189, 0.9, rust, brass],
    [0.091, 0.94, brass, gilt],
    [0.054, 0.968, rust, gilt],
  ])
    rod([1.743, 1.784, 0.749], [1.743, 1.784, z], r, A, B, r, 10, true)
  for (let i = 0; i < 6; i++) disk(1.743 + 0.15 * cos((i * tau) / 6), 1.784 + 0.15 * sin((i * tau) / 6), 0.91, 0.024, 0.024, ink, brass, 6)
  for (const x of [1.35, 1.39])
    wire([[x, 2.91, 0.236], [x, 1.144, 0.417], [x, 0.372, 0.724]], 0.019, brass, peach)
  box(1.39, 0.4, 0.954, 0.236, 0.23, 0.136, lake)
  wall(1.39, 0.447, 1.026, 0.202, 0.08, slate, teal)
  rod([1.344, 0.387, 1.026], [1.196, 0.267, 1.117], 0.029, brass, gilt)
  gem(1.19, 0.261, 1.113, 0.067, 0.078, 0.046, lake, mint)
  for (const [y, r, A, B] of [
    [1.951, 0.266, rust, brass],
    [1.88, 0.293, brass, gilt],
    [1.809, 0.248, rust, brass],
    [1.756, 0.222, ink, rust],
  ]) {
    rod([2.32, y - 0.035, 0.788], [2.32, y + 0.049, 0.788], r, A, B, r, 10, true)
  }
  fang(2.32, 1.749, 0.788, 0.194, 0.665, 0.175)
  box(2.395, 0.194, 1.047, 0.62, 0.087, 0.362, brass)
  wall(2.395, 0.182, 1.232, 0.62, 0.074, rust, gilt)
  for (const x of [2.152, 2.609]) wheel(x, 0.089, 1.137, 0.085)
  // Three-spined technician. Turns towards the socket, visible cheek
  // nearly in profile, boot planted on the little retractable step.
  dst = hand
  const suit = 0x762962,
    light = 0xba5086,
    cuff = 0xb95b33,
    skin = 0x55ccd4
  shadow(2.934, 1.294, 0.225, 0.168, 0.019)
  function boot(x, y, z) {
    loft(
      x,
      y,
      z,
      [
        [0, 0.116, black, 0, -0.04],
        [0.042, 0.122, 0x371a2a, 0, -0.04],
        [0.066, 0.126, 0x99503c, 0, -0.04],
        [0.107, 0.116, 0x7e3841, 0, -0.046],
        [0.16, 0.085, 0x643439, 0, 0.02],
        [0.203, 0.096, brass, 0, 0.024],
      ],
      1.49,
    )
    for (let i = 0; i < 3; i++)
      rod(
        [x - 0.089, y + 0.094 + 0.022 * i, z - 0.124 + 0.03 * i],
        [x + 0.083, y + 0.101 + 0.022 * i, z - 0.124 + 0.03 * i],
        0.008,
        peach,
        brass,
        0.008,
        4,
      )
  }
  boot(2.924, 0.016, 1.319)
  boot(2.438, 0.239, 1.059)
  for (const [a, b, c] of [
    [[2.924, 0.194, 1.349], [2.792, 0.456, 1.328], [2.739, 0.76, 1.23]],
    [[2.438, 0.419, 1.082], [2.392, 0.696, 1.063], [2.59, 0.791, 1.23]],
  ]) {
    rod(a, b, 0.099, plum, light, 0.11, 7)
    rod(a, mixPoints(a, b, 0.18), 0.114, berry, light, 0.121, 7, true)
    gem(...b, 0.112, 0.114, 0.113, plum, suit, light)
    rod(b, c, 0.111, suit, plum, 0.143, 7)
  }
  loft(
    2.659,
    0.754,
    1.239,
    [
      [-0.105, 0, plum],
      [-0.054, 0.152, plum],
      [0.072, 0.172, suit],
      [0.121, 0.165, black],
      [0.14, 0.164, brass],
      [0.153, 0.183, gilt],
      [0.277, 0.151, 0xe58421, -0.037, -0.03],
      [0.421, 0.194, gilt, -0.058, -0.085],
      [0.488, 0.092, lemon, -0.052, -0.1],
      [0.563, 0.093, lake, -0.052, -0.1],
    ],
    0.73,
  )
  gem(2.477, 0.813, 1.314, 0.09, 0.119, 0.071, rust, brass, gilt)
  for (let i = 0; i < 3; i++) {
    const p = [2.436 + i * 0.038, 0.931 + i * 0.026, 1.327]
    rod([2.461, 0.835, 1.305], p, 0.011, slate, steel)
    gem(...p, 0.02, 0.03, 0.022, i ? teal : rose, i ? mint : gilt)
  }
  // Far palm cradles the tip. Near hand wraps the fluted upper edge.
  for (const [a, b, c] of [
    [[2.752, 1.158, 1.128], [2.692, 1.071, 0.965], [2.493, 1.158, 0.771]],
    [[2.435, 1.158, 1.203], [2.235, 1.167, 1.042], [2.171, 1.421, 0.913]],
  ]) {
    gem(...a, 0.095, 0.102, 0.106, suit, light, pink)
    rod(a, b, 0.1, plum, light, 0.077, 7)
    gem(...b, 0.078, 0.08, 0.082, suit, light)
    rod(b, c, 0.074, suit, berry, 0.058)
    rod(mixPoints(b, c, 0.66), mixPoints(b, c, 0.89), 0.083, cuff, gilt, 0.077, 6, true)
    gem(...c, 0.066, 0.09, 0.067, rust, gilt, lemon)
  }
  for (let i = 0; i < 3; i++) {
    rod([2.169, 1.375 + 0.04 * i, 0.936], [2.291, 1.417 + 0.04 * i, 0.955], 0.022, brass, lemon, 0.017, 5, true)
    rod([2.487, 1.14, 0.737 + 0.035 * i], [2.432, 1.184, 0.734 + 0.035 * i], 0.019, brass, gilt, 0.016, 5, true)
  }
  for (let i = 0; i < 4; i++) {
    const a = [2.614 - 0.028 * i, 1.537 - 0.057 * i, 1.234]
    blade(
      a,
      [2.847 - 0.15 * i, 1.638 - 0.132 * i, 1.462 - 0.026 * i],
      [0.068, 0.054, 0.034],
      [-0.104, 0.013, 0.014],
      lake,
      i % 2 ? 0xc09af5 : mint,
      skin,
    )
  }
  loft(
    2.58,
    1.46,
    1.163,
    [
      [-0.174, 0, lake, 0, -0.083],
      [-0.123, 0.16, 0x277892, 0, -0.055],
      [-0.01, 0.205, skin],
      [0.11, 0.193, mint],
      [0.161, 0.123, skin],
      [0.184, 0, teal],
    ],
    1.094,
    9,
  )
  gem(2.566, 1.448, 0.981, 0.126, 0.084, 0.111, lake, skin, mint)
  for (const s of pair) {
    const x = 2.58 + 0.155 * s
    gem(x, 1.49, 1.058, 0.042, 0.087, 0.105, plum, black, lake)
    gem(x + 0.026 * s, 1.506, 1.025, 0.028, 0.066, 0.056, light, black, ink)
    gem(x + 0.047 * s, 1.547, 1.013, 0.016, 0.023, 0.021, ivory, ivory)
    rod([x, 1.417, 1.238], [x + 0.077 * s, 1.417, 1.238], 0.094, rust, gilt, 0.098, 9, true)
    rod([x + 0.071 * s, 1.417, 1.238], [x + 0.097 * s, 1.417, 1.238], 0.073, ruby, rose, 0.065, 8, true)
    gem(x + 0.104 * s, 1.417, 1.238, 0.015, 0.034, 0.034, brass, lemon)
  }
  wire(
    [
      [2.352, 1.431, 1.234],
      [2.398, 1.593, 1.247],
      [2.501, 1.663, 1.233],
      [2.674, 1.663, 1.233],
      [2.78, 1.571, 1.243],
      [2.808, 1.431, 1.234],
    ],
    0.022,
    rust,
    gilt,
  )
  wire([[2.452, 1.408, 0.961], [2.463, 1.394, 0.991], [2.491, 1.406, 1.026]], 0.006, ink)
  dst = room
  // Dressing cabinet and open ribbon drawer. The shallow brass reveal
  // leaves the spare faces visible from either approach along the corridor.
  depth = 0.74
  const walnut = 0x732241,
    mauve = 0xa96cdc,
    lilac = 0xe7adff
  shadow(2.22, 3.577, 1.094, 0.315)
  box(2.249, 1.407, 3.656, 1.705, 2.701, 0.111, plum)
  wall(2.249, 1.681, 3.592, 1.678, 2.08, walnut, 0xa43746)
  for (const x of [1.4, 3.098]) {
    box(x, 1.409, 3.579, 0.066, 2.706, 0.181, brass)
    wall(x, 1.413, 3.481, 0.057, 2.694, rust, gilt)
    for (const y of [0.25, 0.734, 2.663]) disk(x, y, 3.474, 0.02, 0.02, lemon, brass, 6)
  }
  for (const y of [0.181, 0.749, 2.606]) {
    box(2.249, y, 3.502, 1.764, 0.074, 0.38, rust)
    wall(2.249, y + 0.01, 3.309, 1.762, 0.052, brass, gilt)
  }
  for (let i = 0; i < 5; i++) {
    const x = 1.546 + 0.35 * i
    rod([x, 2.566, 3.39], [x, 2.511, 3.39], 0.067, rust, gilt, 0.076, 7)
    gem(x, 2.499, 3.39, 0.061, 0.067, 0.062, gilt, ivory, ivory)
  }
  disk(2.278, 2.672, 3.562, 0.344, 0.353, rust, brass)
  loop(2.278, 2.672, 3.553, 0.345, 0.348, 0.026, gilt, brass, 0, pi)
  blade([2.278, 2.978, 3.528], [2.278, 2.688, 3.528], [0.121, 0, 0], [0, 0, -0.105], berry, rose, pink)
  box(2.262, 0.378, 3.468, 1.547, 0.247, 0.467, ink)
  wall(2.262, 0.405, 3.23, 1.553, 0.284, plum, red)
  for (const y of [0.255, 0.549]) wall(2.262, y, 3.225, 1.562, 0.034, rust, gilt)
  for (const [x, A, B] of [[1.866, brass, lemon], [2.613, ruby, pink]]) {
    rod([x, 0.494, 3.464], [x, 0.636, 3.464], 0.136, A, B, 0.136, 10, true)
    for (const r of [0.104, 0.074, 0.035]) rod([x, 0.634, 3.464], [x, 0.654 - 0.1 * r, 3.464], r, A, r > 0.07 ? A : ink, r, 10, true)
    q([x, 0.599, 3.339], [x + 0.12, 0.599, 3.339], [x + 0.103, 0.584, 3.211], [x - 0.029, 0.584, 3.211], A, B, B, A)
    q([x - 0.029, 0.584, 3.211], [x + 0.103, 0.584, 3.211], [x + 0.141, 0.324, 3.193], [x + 0.076, 0.372, 3.193], A, B, A, B)
    tri([x - 0.029, 0.584, 3.211], [x + 0.076, 0.372, 3.193], [x + 0.01, 0.318, 3.193], A, B, A)
  }
  for (const [i, x, y] of [[0, 1.912, 1.981], [1, 2.687, 1.932], [2, 2.051, 1.197], [3, 2.791, 1.302]]) {
    rod([x, y, 3.59], [x, y, 3.354], 0.049, rust, gilt, 0.035, 7, true)
    if (i === 3) {
      disk(x, y, 3.344, 0.062, 0.063, brass, gilt, 7)
      wire([[x, y, 3.399], [x - 0.07, 1.091, 3.393], [x - 0.141, 0.978, 3.398]], 0.007, gilt)
      wall(x - 0.12, 0.972, 3.383, 0.175, 0.253, peach, ivory)
      loop(x - 0.12, 0.972, 3.37, 0.047, 0.048, 0.011, walnut, brass)
      continue
    }
    const A = [peach, 0x813ea1, berry][i],
      B = [ivory, lilac, rose][i],
      w = i === 2 ? 0.38 : 0.314
    disk(x, y, 3.564, w * 1.22, 0.429, black, plum)
    for (const s of pair) {
      const at = (a, b, d) => [x + a * w * s, y + b, 3.407 - d]
      const edge = [[0, -0.351], [0.72, -0.133], [1, 0.127], [0.83, 0.255], [0.41, 0.331], [0, 0.267]]
      wire([at(0.7, 0.192, -0.017), at(1.11, 0.074, -0.066), at(0.927, -0.259, -0.048), at(0.47, -0.188, -0.075)], 0.018, rust, brass)
      for (let j = 1; j < edge.length; j++) tri(at(0.094, 0.069, 0.156), at(...edge[j - 1], 0), at(...edge[j], 0), B, A, j % 2 ? B : A)
      q(at(0, -0.351, 0), at(0.094, 0.069, 0.156), at(0, 0.267, 0), at(0, 0.038, 0.154), A, B, B, A)
      if (i === 0) {
        for (const t of pair)
          blade(at(0.747, 0.202, 0.04), at(0.803 + 0.36 * t, 0.338, 0.062), [0.055, 0.035, 0], [0, 0, -0.044], brass, lemon, gilt)
        blade(at(0.798, 0.218, 0.03), at(1.171, -0.047, 0.045), [0.042, 0, 0], [0, 0, -0.036], brass, gilt, lemon)
      } else if (i === 1) {
        blade(at(0.653, 0.14, 0.004), at(0.902, 0.467, 0.014), [0.087, 0.019, 0.004], [0, 0, -0.071], A, lilac, mauve)
        gem(...at(0.902, 0.457, 0.014), 0.034, 0.04, 0.034, brass, gilt)
      } else {
        blade(at(0.36, -0.103, 0.021), at(1.266, 0.344, 0.038), [0.076, -0.072, 0], [0, 0, -0.094], wine, ruby, pink)
        wire([at(0, -0.333, 0.033), at(0.534, 0.176, 0.069), at(1.244, 0.345, 0.047)], 0.013, brass, gilt)
      }
      blade(at(0.152, -0.028, 0.179), at(0.868, 0.123, 0.076), [0.024, 0.078, 0], [0, 0, -0.03], A, i === 2 ? gilt : plum, black)
      blade(
        at(0.213, -0.018, 0.189),
        at(0.811, 0.108, 0.112),
        [0.015, 0.054, 0],
        [0, 0, -0.025],
        black,
        i === 2 ? lemon : ink,
        i === 2 ? gilt : black,
      )
      if (i === 1)
        for (let j = 0; j < 4; j++) {
          const a = 0.161 * j,
            b = -0.119 + 0.118 * a * a
          tri(
            at(a, b, 0.152 - 0.049 * a),
            at(a + 0.145, b + 0.027 * a, 0.151 - 0.049 * a),
            at(a + 0.067, b - 0.067, 0.132 - 0.049 * a),
            ivory,
            lemon,
            peach,
          )
        }
    }
    if (i !== 1) {
      blade(
        [x, y + 0.244, 3.34],
        [x, y - 0.327, 3.346],
        [0.057, 0, 0],
        [0, 0, -0.142],
        i ? brass : berry,
        i ? gilt : rose,
        i ? lemon : peach,
      )
      if (i === 2) blade([x, y + 0.18, 3.231], [x, y - 0.052, 3.193], [0.023, 0, 0], [0, 0, -0.043], ink, black, rust)
    }
  }
  // Wardrobe trolley. Wedge pleats and a second row of stylised teeth
  // are sewn into the mantle. The tiny coat has four full sleeves.
  cart(3.401, 5.462, 3.427, 0.448)
  for (const x of [3.52, 5.331]) rod([x, 0.319, 3.401], [x, 2.591, 3.401], 0.036, rust, gilt)
  rod([3.438, 2.587, 3.401], [5.43, 2.587, 3.401], 0.047, brass, gilt, 0.047, 8, true)
  for (const x of [3.946, 4.885]) {
    loop(x, 2.551, 3.401, 0.068, 0.08, 0.013, rust, gilt, -0.28, pi * 1.55)
    wire([[x - 0.347, 2.289, 3.402], [x, 2.481, 3.402], [x + 0.347, 2.289, 3.402]], 0.018, rust, brass)
  }
  for (let i = 0; i < 15; i++) {
    const p = (j, t) => [
      3.946 + (j - 7.5) * (0.034 + 0.026 * t),
      2.373 - 1.744 * t + 0.04 * cos(j * 0.73) * t,
      3.364 + (j % 2 ? 0.042 : -0.039) - 0.053 * t,
    ]
    const bands = [
      [0, rose],
      [0.146, ruby],
      [0.66, berry],
      [0.831, red],
      [0.847, gilt],
      [0.856, berry],
      [0.949, wine],
      [0.964, gilt],
      [0.987, berry],
      [1, brass],
    ]
    for (let k = 1; k < bands.length; k++) {
      const [a, A] = bands[k - 1],
        [b, B] = bands[k]
      q(p(i, a), p(i + 1, a), p(i + 1, b), p(i, b), A, A, B, B, i % 2 ? 0.59 : 1)
    }
    tri(
      addScaled(p(i, 0.855), [0, 0, -0.008]),
      addScaled(p(i + 1, 0.855), [0, 0, -0.008]),
      addScaled(mixPoints(p(i, 0.926), p(i + 1, 0.926), 0.5), [0, 0, -0.007]),
      peach,
      ivory,
      lemon,
    )
    rod(p(i, 1), addScaled(p(i, 1), [0, -0.116, 0]), 0.017, brass, gilt, 0.023, 4)
    const hem = j => addScaled(p(j, 0.734 + 0.074 * sin(((j % 5) * pi) / 5)), [0, 0, -0.01])
    rod(hem(i), hem(i + 1), 0.009, brass, gilt, 0.009, 4)
  }
  loft(
    4.879,
    1.297,
    3.392,
    [
      [0, 0.338, brass],
      [0.028, 0.338, gilt],
      [0.045, 0.33, teal],
      [0.401, 0.181, lake],
      [0.451, 0.194, brass],
      [0.493, 0.196, gilt],
      [0.747, 0.288, lake],
      [0.883, 0.18, mint],
    ],
    0.44,
    10,
  )
  for (const s of pair) {
    for (const j of [0, 1]) {
      const x = 4.879 + s * (0.283 + 0.048 * j),
        y = 1.711 + 0.301 * j
      gem(x, y, 3.385, 0.132, 0.194, 0.115, slate, lake, teal)
      rod([x, y - 0.184, 3.385], [x, y - 0.123, 3.385], 0.081, brass, gilt, 0.101)
    }
    wire([[4.879 + 0.173 * s, 1.317, 3.25], [4.879, 1.723, 3.275], [4.879 + 0.17 * s, 2.074, 3.257]], 0.016, brass, gilt)
  }
  for (const [x, y] of [[4.879, 1.7], [4.759, 1.935], [4.999, 1.935], [4.879, 2.041]]) {
    blade([x, y + 0.074, 3.248], [x, y - 0.059, 3.248], [0.046, 0, 0], [0, 0, -0.043], brass, gilt, lemon)
    disk(x, y + 0.01, 3.201, 0.021, 0.029, mint, lake, 5)
  }
  for (let j = 0; j < 17; j++) {
    const p = i => [4.879 + 0.434 * cos((i * tau) / 17), 2.221 + 0.224 * sin((i * tau) / 17), 3.3 - (i % 2 ? 0.099 : 0)]
    tri([4.879, 2.189, 3.181], p(j), p(j + 1), brass, j % 2 ? lemon : gilt, j % 2 ? gilt : ivory)
  }
  // Prompt desk. Cue plungers, fly lines and a wired headset.
  box(6.807, 1.567, 3.551, 2.206, 2.203, 0.219, plum)
  wall(6.807, 1.692, 3.438, 2.097, 1.942, ink, berry)
  loop(6.807, 2.446, 3.441, 1.074, 0.741, 0.064, rust, gilt, 0, pi)
  for (let i = 1; i < 12; i++) {
    const t = (i * pi) / 12,
      x = 6.807 + cos(t) * 1.024,
      y = 2.446 + 0.704 * sin(t)
    fang(x, y, 3.424, 0.097, 0.241 + 0.086 * (i % 2), -0.05 * cos(t))
  }
  ctx.sign('GRIN • WEST', -31.193, 3.976, 78 + fit(3.265), 2.085, 0.322, '#35122f', -0.145, '#ffd789')
  for (const [i, A, B] of [[0, 0xff193f, pink], [1, 0xff8619, lemon], [2, 0x0ae59f, mint]]) {
    const x = 6.063 + i * 0.496
    loft(x, 2.024, 3.264, [[-0.102, 0, B], [-0.048, 0.109, B], [0.079, 0.094, A], [0.151, 0.058, rust], [0.202, 0.061, brass]])
    rod([x, 2.035, 3.264], [x, 2.181, 3.264], 0.158, A, wine, 0.069, 8)
    disk(x, 2.036, 3.137, 0.063, 0.038, ivory, B)
  }
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 2; j++) {
      const x = 6.02 + 0.207 * i,
        y = 1.49 + 0.192 * j
      wall(x, y, 3.43, 0.127, 0.131, slate, rust)
      rod([x, y, 3.414], [x, y + ((i + j) % 3 ? 0.05 : -0.05), 3.303], 0.023, brass, gilt, 0.034, 5, true)
    }
  box(6.793, 1.158, 3.392, 2.187, 0.115, 0.597, rust)
  wall(6.793, 1.173, 3.088, 2.19, 0.041, brass, gilt)
  for (const s of pair) {
    q(
      [6.631, 1.259, 3.103],
      [6.631 + 0.377 * s, 1.239, 3.103],
      [6.631 + 0.377 * s, 1.426, 3.384],
      [6.631, 1.441, 3.383],
      peach,
      ivory,
      lemon,
      peach,
    )
    gem(7.522 + 0.154 * s, 1.657, 3.332, 0.079, 0.132, 0.09, black, slate, brass)
  }
  loop(7.522, 1.698, 3.356, 0.203, 0.263, 0.027, black, steel, -0.16, pi + 0.16)
  wire([[7.663, 1.683, 3.259], [7.697, 1.426, 3.219], [7.445, 1.448, 3.209]], 0.019, black, steel)
  depth = 1
  for (let i = 0; i < 3; i++) {
    const x = 8.471 + i * 0.642
    for (const s of pair) rod([x + 0.071 * s, 1.311, 3.412], [x + 0.071 * s, 4.146, 3.412], 0.028, brass, rust)
    for (let j = 0; j < 3; j++) loop(x, 1.231 - 0.098 * j, 3.381 - 0.015 * j, 0.196 + 0.015 * j, 0.348, 0.024, ink, j ? rust : brass)
    wall(x, 1.85, 3.344, 0.384, 0.411, brass, gilt)
    ctx.sign(String(12 + i), x - 38, 3.349, 81.332, 0.356, 0.304, '#eaa45d', 0, '#34162a')
  }
  depth = 0.74
  for (const x of [6.422, 7.374, 9.084, 11.445, 13.673]) {
    box(x, 0.436, 3.421, 0.824, 0.718, 0.528, plum)
    for (const y of [0.107, 0.69, 0.801]) wall(x, y, 3.151, 0.832, 0.051, rust, brass)
    for (const s of pair) wall(x + 0.38 * s, 0.425, 3.149, 0.05, 0.682, rust, brass)
    wall(x, 0.616, 3.147, 0.129, 0.172, brass, gilt)
    wall(x, 0.171, 3.146, 0.472, 0.064, lake, mint)
  }
  // Most geometry is unlit painted facets. The kit batches solid cases
  // and the labels, keeping figure visibility separate from the scenery.
  const mat = new T.MeshBasicMaterial({side: T.DoubleSide, vertexColors: true})
  for (const [name, b] of [[set, room], [crew, hand]]) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3))
    ctx.group(name).add(new T.Mesh(g, mat))
  }
  ctx.group(set)
}
