// Stock control at finished floor: cart lane, scan-in arch, screen prints, rack banks, parcel tug,
// bay shutter and trusses, on the footprints that the working rooms draw. Plan metres.
import * as T from 'three'
import {ctx, sin, cos} from '../../core/scene-context.mjs'
import {addScaled} from '../../core/points.mjs'
import {tau} from '../../core/math.mjs'

export function buildStockControlDressing() {
  const ink = '#19162f',
    navy = '#283253',
    petrol = '#17445d',
    steel = '#687399',
    chrome = '#bdd3dd',
    gold = '#ffb327',
    lemon = '#ffe063',
    cream = '#fff6ce',
    copper = '#a4412a',
    orange = '#fb7132',
    pink = '#ff6694',
    plum = '#5b275a',
    mint = '#58e4bd',
    wave = '#23b9cf',
    ice = '#91fffc',
    blue = '#3855c7',
    lilac = '#a9bcff',
    white = '#fffdf1',
    black = '#110e21',
    S = [-1, 1],
    W = -Math.PI / 2
  const room = ctx.group('stockControl0'),
    people = ctx.group('peopleStock0')
  ctx.group('stockControl0')
  const batch = () => ({p: [], c: [], uv: []}),
    solid = batch(),
    crew = batch(),
    veil = batch(),
    prints = batch(),
    held = batch()
  let out = solid
  const palette = new Map()
  function vertex([x, y, z], color, k = 1) {
    if (!palette.has(color)) palette.set(color, new T.Color(color))
    const c = palette.get(color)
    out.p.push(x, y, -z)
    if (out === veil) out.c.push(c.r, c.g, c.b, k)
    else out.c.push(c.r * k, c.g * k, c.b * k)
  }
  function tri(a, b, c, A, B = A, C = B, k = 1) {
    vertex(a, A, k)
    vertex(b, B, k)
    vertex(c, C, k)
  }
  function quad(a, b, c, d, A, B = A, C = B, D = C, k = 1) {
    tri(a, b, c, A, B, C, k)
    tri(c, d, a, C, D, A, k)
  }

  const frame =
    (x, y, z, a = 0) =>
    (u, h, d = 0) => [x + u * cos(a) + d * sin(a), y + h, z + u * sin(a) - d * cos(a)]
  const patch = (f, u, v, w, h, d, c, C = c) =>
    quad(f(u - w / 2, v - h / 2, d), f(u + w / 2, v - h / 2, d), f(u + w / 2, v + h / 2, d), f(u - w / 2, v + h / 2, d), c, c, C, C)
  const box = (...a) => ctx.box(...a)
  function pool(x, y, z, w, d, col = ink, k = 0.78) {
    const old = out
    out = veil
    for (let i = 0; i < 12; i++) {
      vertex([x, y, z], col, k)
      for (const j of [i, i + 1]) vertex([x + w * cos((j * tau) / 12), y, z + d * sin((j * tau) / 12)], col, 0)
    }
    out = old
  }
  function glowDisc(f, r, col, k = 0.42, n = 12, d = 0) {
    const old = out
    out = veil
    for (let i = 0; i < n; i++) {
      vertex(f(0, 0, d), col, k)
      for (const j of [i, i + 1]) vertex(f(r * cos((j * tau) / n), r * sin((j * tau) / n), d), col, 0)
    }
    out = old
  }
  function shadowBand(x, X, y, z, Z, col = ink, k = 0.46, edge = 0) {
    const old = out
    out = veil
    const m = (z + Z) / 2
    if (edge) {
      // Gradient from full alpha at z to 0 at Z
      vertex([x, y, z], col, k)
      vertex([X, y, z], col, k)
      vertex([X, y, Z], col, 0)
      vertex([X, y, Z], col, 0)
      vertex([x, y, Z], col, 0)
      vertex([x, y, z], col, k)
    } else {
      for (const [a, b, A, B] of [[z, m, 0, k], [m, Z, k, 0]]) {
        vertex([x, y, a], col, A)
        vertex([X, y, a], col, A)
        vertex([X, y, b], col, B)
        vertex([X, y, b], col, B)
        vertex([x, y, b], col, B)
        vertex([x, y, a], col, A)
      }
    }
    out = old
  }
  function footShadow(x, y, z, rx, rz, col = ink) {
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10,
        b = ((i + 1) * tau) / 10
      tri([x, y, z], [x + rx * cos(a), y, z + rz * sin(a)], [x + rx * cos(b), y, z + rz * sin(b)], col, '#39345a', '#39345a')
    }
  }
  // Turn a profile in an arbitrary local frame. The bright planes break up
  // into alternating copper and amber on the corrugated edges of the readers.
  function lathe(f, profile, n = 10) {
    let prev
    for (const [h, r, c] of profile) {
      const ring = Array.from({length: n}, (_, i) => f(r * cos((i * tau) / n), h, r * sin((i * tau) / n)))
      if (prev)
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n,
            k = 0.84 + 0.22 * sin(((i + 0.5) * tau) / n + 0.6) + 0.055 * cos(i * 8)
          if (prev.r) tri(prev.ring[i], prev.ring[j], ring[j], prev.c, prev.c, c, k)
          if (r) tri(ring[j], ring[i], prev.ring[i], c, c, prev.c, k)
        }
      prev = {ring, r, c}
    }
  }
  function gem([x, y, z], w, h, d, a, b = a, c = b, n = 7) {
    lathe(
      (u, v, t) => [x + u * w, y + v * h, z + t * d],
      [[-1, 0, a], [-0.43, 0.92, a], [0.27, 1, b], [0.8, 0.66, c], [1, 0, c]],
      n,
    )
  }
  function rod(a, b, r, c, C = c, R = r, n = 5) {
    const dir = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    const U = dir.clone().cross(Math.abs(dir.y) > 0.96 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)).normalize()
    const V = dir.clone().cross(U)
    lathe(
      (u, h, v) => addScaled(addScaled(h ? b : a, U.toArray(), u), V.toArray(), v),
      [[0, r, c], [1, R, C]],
      n,
    )
  }
  function line(path, r, c, C = c) {
    for (let j = 1; j < path.length; j++) rod(path[j - 1], path[j], r, c, C, r, 4)
  }
  // A chamfered block in the plane of a sign or housing, extruded in d.
  function casework(f, x, y, d, w, h, b, t, base, face, rim = face) {
    const ring = (s, k) =>
      [
        [-w / 2 + b, -h / 2 + s],
        [w / 2 - b, -h / 2 + s],
        [w / 2 - s, -h / 2 + b],
        [w / 2 - s, h / 2 - b],
        [w / 2 - b, h / 2 - s],
        [-w / 2 + b, h / 2 - s],
        [-w / 2 + s, h / 2 - b],
        [-w / 2 + s, -h / 2 + b],
      ].map(([u, v]) => f(x + u, y + v, d + k))
    const back = ring(0, 0),
      lip = ring(0, t * 0.77),
      front = ring(Math.min(0.022, b * 0.6), t)
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8
      quad(back[i], back[j], lip[j], lip[i], base, base, rim, rim, 0.6 + 0.05 * i)
      quad(lip[i], lip[j], front[j], front[i], rim, rim, face, face, i < 2 ? 0.6 : 1)
      tri(front[i], front[j], f(x, y, d + t), i < 2 ? base : face, face, face)
      tri(back[i], back[j], f(x, y, d), base)
    }
  }
  function stamp(f, x, y, d, r) {
    const p = (a, b) => f(x + a * r, y + b * r, d)
    quad(p(-0.89, 0.27), p(-0.26, 0.05), p(-0.26, -0.59), p(-0.89, -0.38), gold, gold, copper, orange)
    quad(p(-0.22, 0.05), p(0.28, 0.26), p(0.28, -0.35), p(-0.22, -0.59), lemon, lemon, gold, gold)
    tri(p(-0.89, 0.32), p(0.28, 0.32), p(-0.23, 0.61), gold, lemon, cream)
    for (let i = 0; i < 3; i++)
      quad(
        p(0.34, 0.35 - i * 0.19),
        p(0.99 - i * 0.13, 0.35 - i * 0.19),
        p(0.91 - i * 0.13, 0.21 - i * 0.19),
        p(0.34, 0.21 - i * 0.19),
        lemon,
        gold,
        orange,
        gold,
      )
    for (let i = 0; i < 4; i++) {
      const a = (i * tau) / 4,
        star = (u, v) => f(x + r * (-0.24 + u * cos(a) - v * sin(a)), y + r * (0.24 + u * sin(a) + v * cos(a)), d + 0.004)
      tri(star(0, 0), star(0.48, 0), star(0.1, 0.1), white, cream, lemon)
      tri(star(0, 0), star(0, 0.48), star(0.1, 0.1), navy, navy, petrol)
    }
  }
  function barcode(f, x, y, d, w, h) {
    patch(f, x, y, w, h, d, cream)
    for (let i = 0; i < 12; i++) patch(f, x + (w * (i - 5.5)) / 14, y, w * (i % 3 ? 0.033 : 0.069), h * 0.7, d + 0.003, ink)
  }

  // Rubber tiles carry the route paint above the .08 m raised OPS floor.
  // Keep the 1.8 m cart lane (z 41.1..42.9, x -58..-44.2) completely clear.
  const floor = 0.085,
    tile = (x, X, y, z, Z, c, C = c) => quad([x, y, z], [X, y, z], [X, y, Z], [x, y, Z], c, C, C, c)
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 5; j++) {
      const x = -57 + 1.28 * i,
        z = 37.6 + 1.16 * j
      const cool = i > 6 ? '#504b72' : i > 4 ? '#58537a' : ['#615c83', '#656387', '#645e85'][(3 * j + i + j * j) % 3]
      const hi = j === 3 ? (i > 6 ? '#6b6288' : '#82779b') : i > 6 ? '#5b557c' : '#716a8a'
      tile(x, x + 1.278, floor, z, z + 1.158, cool, hi)
    }
  // Flush metal threshold sill with recessed fasteners
  tile(-57.01, -56.91, 0.089, 37.8, 43.42, steel, chrome)
  tile(-56.91, -56.89, 0.088, 37.8, 43.42, navy)
  for (let i = 0; i < 18; i++) tile(-56.99, -56.966, 0.091, 37.87 + i * 0.31, 37.9 + i * 0.31, navy)
  // Bold dashed butter-yellow lane edges (z 41.1 & 42.9) and east-pointing chevrons
  for (const z of [41.1, 42.9])
    for (let x = -56.89; x < -44.9; x += 0.82) {
      tile(x - 0.01, x + 0.48, 0.09, z - 0.054, z + 0.054, '#3e365b')
      tile(x, x + 0.47, 0.092, z - 0.046, z + 0.046, gold, lemon)
    }
  for (const x of [-56.1, -54.45, -52.8, -50.9, -48.9, -46.9]) {
    for (const s of S) {
      quad([x + 0.03, 0.091, 42], [x - 0.27, 0.091, 42 + s * 0.41], [x - 0.48, 0.091, 42 + s * 0.41], [x - 0.18, 0.091, 42], '#393154')
      quad(
        [x, 0.093, 42],
        [x - 0.28, 0.093, 42 + s * 0.39],
        [x - 0.46, 0.093, 42 + s * 0.39],
        [x - 0.18, 0.093, 42],
        lemon,
        lemon,
        gold,
        gold,
      )
    }
  }
  // Subtle wheel-rub tracks along the clear 1.8 m lane
  for (const z of [41.55, 42.41])
    for (let i = 0; i < 16; i++) {
      const p = (j, b) => [-56.75 + j * 0.74, 0.087, z + 0.16 * cos(j * 0.45) + b]
      quad(p(i, 0), p(i + 1, 0), p(i + 1, 0.022), p(i, 0.022), '#534b6d')
    }
  // Baked architectural contact shadows & deep-background lighting rhythm on the floor
  shadowBand(-56.95, -46.0, 0.09, 43.52, 42.94, ink, 0.62, 1)
  shadowBand(-56.7, -44.4, 0.09, 38.28, 39.28, ink, 0.55, 1)
  pool(-51.7, 0.091, 38.49, 3.9, 1.05, ink, 0.72)
  pool(-46.65, 0.091, 38.55, 2.2, 0.95, ink, 0.68)
  // Receding alternating truss shadow bands & warm overhead pendant light pools down the lane
  for (const x of [-53.1, -49.3, -45.8]) shadowBand(x - 0.65, x + 0.65, 0.089, 39.4, 43.2, ink, 0.26)
  for (const x of [-54.8, -51.1, -47.35, -44.65]) pool(x, 0.09, 42.0, 1.15, 0.95, lemon, x > -48 ? 0.18 : 0.14)

  // Hero tangerine/steel SCAN IN portal arch (gx = -55.2).
  // North post boot stays strictly north of z = 42.9; south post stays south of z = 41.1.
  const gx = ctx.P.streets ? -53.3 : -55.2 // in the park plan it stands before a rack end, clear of the aisle
  for (const s of S) {
    const z = s === 1 ? 40.155 : 43.105,
      mid = z + 0.027
    pool(gx, 0.093, z, 0.82, 0.64, ink, 0.82)
    pool(gx - 0.34, 0.094, z, 0.78, 0.42, wave, 0.38)
    // Heavy rubber base pad + flared marigold crash boot (strictly clear of z 41.1..42.9)
    const boot = (u, v, t) => [gx + u, v, mid + t * (s === 1 ? 1 : 0.61)]
    lathe(
      boot,
      [
        [0.086, 0.372, black],
        [0.118, 0.37, ink],
        [0.168, 0.362, navy],
        [0.179, 0.36, copper],
        [0.338, 0.312, gold],
        [0.406, 0.264, lemon],
        [0.422, 0.23, orange],
        [0.422, 0, copper],
      ],
      8,
    )
    for (const a of [0, 1, 2, 3])
      gem(boot(0.34 * cos((a * tau) / 4 + 0.4), 0.13, 0.34 * sin((a * tau) / 4 + 0.4)), 0.02, 0.024, 0.02, ink, steel, chrome, 4)
    // Corrugated dark rubber ribs & inner petrol channel
    for (let i = 0; i < 16; i++) {
      const y = 0.48 + i * 0.174
      box(gx, y, z + s * 0.135, 0.335, 0.131, 0.074, i % 2 ? '#413855' : '#443950')
      box(gx, y + 0.054, z + s * 0.169, 0.344, 0.012, 0.014, steel)
    }
    box(gx, 1.81, z - s * 0.152, 0.31, 2.84, 0.045, petrol)
    // Inner-aisle diagonal hazard plate on boot
    const inner = frame(gx, 0, mid, s === 1 ? 0 : Math.PI)
    patch(inner, 0, 0.25, 0.26, 0.105, s === 1 ? 0.342 : 0.215, orange, lemon)
    for (let i = -1; i <= 1; i++) {
      const u = i * 0.078,
        dep = s === 1 ? 0.345 : 0.218
      quad(inner(u - 0.04, 0.2, dep), inner(u, 0.2, dep), inner(u + 0.04, 0.3, dep), inner(u, 0.3, dep), ink, ink, navy, navy)
    }
    for (const dir of S) {
      const f = frame(gx, 0, z, (dir * Math.PI) / 2)
      patch(f, 0, 1.84, 0.295, 2.87, 0.164, navy, petrol)
      patch(f, -s * dir * 0.13, 1.85, 0.018, 2.84, 0.166, steel)
      for (const y of [0.62, 2.89]) patch(f, 0, y, 0.18, 0.024, 0.169, chrome)
      // Upper beveled apricot shoulder & riveted corner knuckle
      casework(f, 0, 3.36, 0.14, 0.48, 0.36, 0.066, 0.086, copper, orange, lemon)
      casework(f, 0, 3.58, 0.197, 0.545, 0.465, 0.088, 0.055, navy, s === 1 ? petrol : orange, gold)
      // Corner amber clearance lamp
      gem(f(-s * dir * 0.21, 3.74, 0.255), 0.024, 0.024, 0.018, copper, orange, lemon, 5)
      if (s === 1) stamp(f, 0, 3.585, 0.255, 0.22)
      else {
        for (let i = -1; i <= 1; i++) patch(f, 0.064 * i, 3.595, 0.036, 0.168, 0.255, ink, plum)
        barcode(f, -0.11, 3.428, 0.255, 0.126, 0.059)
      }
      // Jointed tangerine/copper fairing cuffs with service latches
      for (const y of [1.19, 2.12]) {
        casework(f, 0, y, 0.153, 0.405, 0.315, 0.075, 0.078, copper, orange, lemon)
        for (const u of [-0.118, 0.118]) gem(f(u, y, 0.234), 0.014, 0.022, 0.022, navy, chrome)
      }
      // Large gimballed circular lime-opal laser iris scanner
      const pivot = frame(gx + dir * 0.24, 1.653, z + (s === 1 ? 0.02 : 0.17), dir * (s === 1 ? 2.39 : 0.67))
      const axial = (u, h, v) => pivot(u, v, h)
      lathe(
        axial,
        [
          [-0.105, 0.29, ink],
          [0.001, 0.362, petrol],
          [0.053, 0.355, steel],
          [0.075, 0.31, ink],
          [0.111, 0.296, copper],
          [0.158, 0.29, lemon],
          [0.177, 0.255, orange],
          [0.17, 0.232, copper],
          [0.197, 0.214, lemon],
          [0.199, 0.194, ink],
          [0.193, 0.182, '#61d75d'],
          [0.214, 0.16, '#d9ff3a'],
          [0.216, 0.138, '#58c641'],
          [0.229, 0.11, '#ddff68'],
          [0.264, 0.068, '#ffffbb'],
          [0.275, 0, white],
        ],
        14,
      )
      // Radial neon-lime lens glow halo in veil
      glowDisc(pivot, 0.46, '#8aff4a', 0.34, 12, 0.21)
      glowDisc(pivot, 0.28, '#dcff82', 0.42, 10, 0.25)
      for (let j = 0; j < 8; j++) {
        const a = (tau * j) / 8
        gem(pivot(0.328 * cos(a), 0.328 * sin(a), 0.058), 0.016, 0.016, 0.016, ink, chrome, white, 4)
      }
      for (const h of [-1, 1]) {
        tri(pivot(-0.132, h * 0.3, 0.064), pivot(0.132, h * 0.3, 0.064), pivot(0, h * 0.49, 0.064), wave, ice, white)
        patch(f, dir * s * 0.117, 1.65 + h * 0.697, 0.034, 0.38, 0.178, wave, ice)
      }
      // Glowing emerald-green checkmark reader on the NORTH (left) post, clear of z 42.9
      if (s === -1) {
        const tick = frame(gx + dir * 0.245, 1.65, z + 0.15, dir * 0.92)
        casework(tick, 0, 0, 0, 0.255, 0.28, 0.044, 0.135, ink, '#0a6d48', '#26c97a')
        patch(tick, 0, 0, 0.19, 0.215, 0.137, '#0d8c52', '#2ee87c')
        line([tick(-0.074, 0.005, 0.143), tick(-0.022, -0.06, 0.143), tick(0.08, 0.072, 0.143)], 0.024, '#c4ff58', white)
        glowDisc(tick, 0.24, '#4dff88', 0.28, 10, 0.146)
      } else {
        // Compact telemetry status strip on south post outer flank
        const tel = frame(gx + dir * 0.235, 1.65, z - 0.16, dir * 2.25)
        casework(tel, 0, 0, 0, 0.18, 0.22, 0.032, 0.1, ink, navy, petrol)
        patch(tel, 0, 0.04, 0.11, 0.035, 0.103, wave, ice)
        patch(tel, 0, -0.03, 0.11, 0.028, 0.103, gold, lemon)
      }
      // Bold diagonal hazard stripes over amber scuff plate on approach faces
      patch(f, 0, 0.255, 0.335, 0.115, 0.35, orange, lemon)
      for (let i = -1; i <= 1; i++) {
        const u = i * 0.096
        quad(f(u - 0.052, 0.2, 0.353), f(u, 0.2, 0.353), f(u + 0.052, 0.31, 0.353), f(u, 0.31, 0.353), ink, ink, navy, navy)
      }
    }
  }
  // Beveled tangerine & gold header frame centered cleanly on the SCAN IN plaque (z 41.645)
  for (const s of S) {
    for (const y of [3.33, 3.752]) box(gx + s * 0.211, y, 41.645, 0.022, 0.058, 2.34, orange)
    for (const z of [40.475, 42.815]) box(gx + s * 0.211, 3.54, z, 0.022, 0.42, 0.058, gold)
  }
  // Chamfered top crown cap & overhead yellow warning beacon
  box(gx, 3.808, 41.645, 0.42, 0.056, 2.85, petrol)
  box(gx, 3.842, 41.645, 0.34, 0.024, 2.45, copper)
  {
    const bf = frame(gx, 3.854, 41.645, W)
    lathe(
      bf,
      [
        [0, 0.12, navy],
        [0.032, 0.115, steel],
        [0.042, 0.092, copper],
        [0.052, 0.088, orange],
        [0.115, 0.084, gold],
        [0.152, 0.062, lemon],
        [0.172, 0, white],
      ],
      10,
    )
    glowDisc(frame(gx - 0.11, 3.95, 41.645, W), 0.34, lemon, 0.38, 10, 0)
    for (const dz of [-0.75, 0.75]) box(gx, 3.868, 41.645 + dz, 0.11, 0.028, 0.14, lemon, 0, 0, 0, true)
  }
  // Under-header glowing cyan reader teeth
  box(gx, 3.261, 41.645, 0.27, 0.028, 2.46, ink)
  for (let i = 0; i < 10; i++) {
    const z = 40.55 + i * 0.243
    box(gx, 3.238, z, 0.195, 0.034, 0.198, wave)
    box(gx, 3.218, z, 0.158, 0.011, 0.172, ice, 0, 0, 0, true)
  }
  // Layered translucent cyan scan-curtain veil fanning onto the incoming carton
  out = veil
  for (const [d, aScale] of [[-0.042, 0.85], [0, 1.0], [0.042, 0.85]]) {
    for (const [p, a] of [
      [[gx + d, 3.213, 42.44], 0.24 * aScale],
      [[gx + d, 3.213, 42.84], 0.52 * aScale],
      [[gx - 0.54 + d, 0.52, 43.18], 0.06 * aScale],
      [[gx + d, 3.213, 42.44], 0.24 * aScale],
      [[gx - 0.54 + d, 0.52, 43.18], 0.06 * aScale],
      [[gx - 0.54 + d, 0.52, 42.66], 0.16 * aScale],
      [[gx + d, 3.213, 42.72], 0.48 * aScale],
      [[gx + d, 3.213, 42.84], 0.56 * aScale],
      [[gx - 0.42 + d, 0.66, 43.16], 0.24 * aScale],
      [[gx + d, 3.213, 42.72], 0.48 * aScale],
      [[gx - 0.42 + d, 0.66, 43.16], 0.24 * aScale],
      [[gx - 0.42 + d, 0.66, 43.02], 0.2 * aScale],
    ])
      vertex(p, '#35fff3', a)
  }
  // Subtle inner laser sweep fan from left iris across the carton
  for (const [p, a] of [
    [[gx - 0.16, 1.65, 43.02], 0.44],
    [[gx - 0.42, 0.82, 43.14], 0.22],
    [[gx - 0.42, 0.52, 43.14], 0.18],
    [[gx - 0.16, 1.65, 43.02], 0.44],
    [[gx - 0.42, 0.52, 43.14], 0.18],
    [[gx - 0.24, 0.58, 43.06], 0.12],
  ])
    vertex(p, '#6cff9c', a)
  out = solid

  // Four screen prints share one atlas (zero extra draw calls). Keep the Daily Pour
  // wordmark, BLUE COFFEE line and hollow ring-foot cup consistent with 03.png.
  function art() {
    const cv = document.createElement('canvas')
    cv.width = 640
    cv.height = 448
    const a = cv.getContext('2d')
    const oval = (x, y, w, h, c) => {
      a.fillStyle = c
      a.beginPath()
      a.ellipse(x, y, w, h, 0, 0, tau)
      a.fill()
    }
    const poly = (c, ...pts) => {
      a.fillStyle = c
      a.beginPath()
      for (const p of pts) a.lineTo(...p)
      a.closePath()
      a.fill()
    }
    const text = (t, x, y, font, c, w) => {
      a.fillStyle = c
      a.font = font
      a.fillText(t, x, y, w)
    }
    for (let j = 0; j < 4; j++) {
      a.save()
      a.translate((j % 2) * 320, Math.floor(j / 2) * 224)
      const grad = a.createLinearGradient(0, 0, 100, 224)
      grad.addColorStop(0, ['#f0ad78', '#381054', '#da2831', '#83ba29'][j])
      grad.addColorStop(0.48, ['#ffd39e', '#7d1e7f', '#ff5b39', '#d4f64c'][j])
      grad.addColorStop(1, ['#eb9e69', '#411145', '#af1a37', '#a5d431'][j])
      a.fillStyle = grad
      a.fillRect(0, 0, 320, 224)
      // Crisp kraft tape seam & subtle border framing
      a.fillStyle = 'rgba(25,22,47,0.14)'
      a.fillRect(0, 0, 320, 7)
      a.fillRect(0, 217, 320, 7)
      if (!j) {
        text('The', 34, 50, 'italic bold 36px serif', ink, 90)
        for (const [t, y] of [['Daily', 108], ['Pour', 164]])
          text(t, 22, y, 'bold 82px serif', ink, 158)
        text('B L U E   C O F F E E', 25, 197, 'bold 14px sans-serif', ink, 165)
        oval(248, 195, 30, 6, blue)
        oval(248, 159, 38, 38, '#3765a6')
        oval(248, 154, 34, 33, '#85bcf0')
        oval(248, 157, 19, 20, '#ffbe86')
        oval(248, 96, 49, 38, blue)
        oval(248, 92, 46, 34, '#93c8f8')
        a.fillStyle = '#fec996'
        a.fillRect(191, 43, 112, 50)
        oval(248, 92, 49, 11, cream)
        oval(248, 91, 45, 9, copper)
        oval(248, 94, 42, 6, blue)
        poly('#143596', [224, 0], [244, 37], [247, 96], [251, 96], [254, 35], [271, 0])
        poly('#6fb7ff', [241, 0], [248, 37], [249, 88], [251, 37], [257, 0])
        for (let i = 0; i < 2; i++) poly(blue, [265 + i * 29, 224], [279 + i * 29, 224], [320, 167 + i * 31], [320, 151 + i * 31])
      } else if (j === 1) {
        // CHROMABYTE crystal shard artwork
        poly('rgba(145,255,252,0.12)', [140, 224], [235, 62], [300, 224])
        text('CHROMABYTE', 16, 62, 'italic 900 50px sans-serif', cream, 288)
        for (const [x, y, c, C] of [
          [242, 126, blue, ice],
          [82, 130, orange, lemon],
          [122, 82, '#ff4d2e', pink],
          [182, 98, '#1b87e6', ice],
          [208, 68, '#e00071', '#ffb5f2'],
        ]) {
          poly(c, [x, y], [x + 18, y + 44], [136, 212], [x - 25, y + 46])
          poly(C, [x, y], [x - 2, y + 46], [136, 212], [x - 25, y + 46])
          poly(cream, [x, y], [x + 18, y + 44], [x + 9, y + 37], [x - 25, y + 46])
        }
        for (const [x, y] of [[32, 120], [61, 78], [280, 104], [222, 188], [74, 186], [262, 158]])
          poly(lemon, [x - 11, y], [x - 2, y - 2], [x, y - 16], [x + 2, y - 2], [x + 13, y], [x + 2, y + 2], [x, y + 16], [x - 2, y + 2])
      } else if (j === 2) {
        poly(lemon, [0, 151], [230, 32], [166, 158], [0, 216])
        oval(162, 123, 83, 78, ink)
        oval(162, 118, 76, 71, cream)
        oval(162, 107, 70, 67, petrol)
        for (let i = -1; i <= 1; i++) {
          const x = 162 + 43 * i,
            y = i ? 102 : 74
          oval(x, y, 22, 24, gold)
          oval(x, y, 16, 19, black)
          oval(x + 6, y - 7, 6, 7, ice)
        }
        oval(162, 133, 22, 17, ink)
        oval(162, 141, 15, 7, pink)
        poly(chrome, [220, 192], [270, 95], [256, 58], [281, 38], [276, 74], [297, 76], [307, 49], [320, 93], [288, 106], [243, 199])
        oval(245, 162, 24, 21, mint)
      } else {
        for (const [x, y, c] of [[85, 144, blue], [239, 83, pink]]) {
          for (const d of S) {
            oval(x + 10 * d, y - 49, 14, 13, copper)
            oval(x + 10 * d, y - 49, 7, 7, lemon)
          }
          a.fillStyle = copper
          a.fillRect(x - 4, y - 45, 8, 23)
          oval(x, y, 68, 28, ink)
          oval(x + 2, y - 6, 61, 24, c)
          oval(x + 15, y - 17, 24, 14, ice)
          for (const d of S) {
            oval(x + d * 35, y + 14, 20, 20, black)
            oval(x + d * 35, y + 14, 11, 11, gold)
          }
        }
      }
      a.restore()
    }
    const map = new T.CanvasTexture(cv)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return map
  }
  function print(f, w, h, i) {
    const save = out
    out = out === crew ? held : prints
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      vertex(f((u - 0.5) * w, (v - 0.5) * h), white, v ? 0.96 : 0.82)
      out.uv.push(((i % 2) + 0.007 + 0.986 * u) / 2, (1 - Math.floor(i / 2) + 0.007 + 0.986 * v) / 2)
    }
    out = save
  }
  function cup(f, scale = 1, crack = false) {
    const p = (u, v, d = 0) => f(u * scale, v * scale, d * scale)
    lathe(p, [[0, 0.059, blue], [0.012, 0.064, lilac], [0.016, 0, blue]], 9)
    // An actual hollow foot, with a curved outer profile and shaded bore.
    lathe(
      (u, h, v) => p(u, 0.077 + v, h),
      [
        [-0.022, 0.043, blue],
        [-0.021, 0.07, lilac],
        [0.008, 0.077, '#78a1ef'],
        [0.028, 0.059, lilac],
        [0.023, 0.038, blue],
        [-0.022, 0.043, navy],
      ],
      11,
    )
    lathe(
      p,
      [
        [0.138, 0.031, blue],
        [0.156, 0.075, '#6694de'],
        [0.189, 0.093, lilac],
        [0.212, 0.098, cream],
        [0.212, 0.09, orange],
        [0.193, 0.086, blue],
        [0.165, 0, navy],
      ],
      11,
    )
    if (crack) line([p(-0.021, 0.212, 0.096), p(0.01, 0.184, 0.093), p(-0.01, 0.177, 0.087), p(0.018, 0.152, 0.074)], 0.005, ink)
  }

  // Left steel racking banks (i = 0..4) receding to the far bay door
  for (let i = 0; i < (ctx.P.streets ? 0 : 5); i++) {
    // the park plan has its own racks and open aisles here
    const x = -56.5 + 2.42 * i
    pool(x, 0.091, 43.36, 1.12, 0.56, ink, 0.82)
    for (const dx of [-0.482, 0.482]) {
      box(x + dx, 1.35, 43.42, 0.066, 2.56, 0.07, petrol)
      // Base footplate & steel flange bolts
      box(x + dx, 0.108, 43.41, 0.11, 0.045, 0.11, navy)
      if (i < 3) for (const y of [0.16, 1.03, 1.9]) gem([x + dx, y - 0.038, 43.36], 0.014, 0.014, 0.012, ink, chrome, white, 4)
    }
    // Subtle turquoise/amber bay indicator lamp atop far rack ends
    if (i > 0) box(x - 0.482, 2.66, 43.42, 0.044, 0.044, 0.044, i % 2 ? lemon : ice, 0, 0, 0, true)
    for (let tier = 0; tier < 3; tier++) {
      const y = 0.16 + tier * 0.87
      box(x, y - 0.039, 43.393, 1.03, 0.1, 0.056, navy)
      box(x, y - 0.083, 43.363, 0.995, 0.011, 0.018, steel)
      for (const dx of [-0.32, 0.32]) box(x + dx, y - 0.097, 43.401, 0.21, 0.014, 0.072, lemon, 0, 0, 0, true)
      // Warm under-shelf light bounce card across top of bins/cartons
      if (tier > 0 && i < 3) pool(x, y - 0.17, 43.48, 0.42, 0.18, lemon, 0.18)
      if (!i || tier === 1) ctx.sign('W-0' + (1 + i * 2) + '-' + 'CBA'[tier], x - 0.251, y - 0.034, 43.36, 0.34, 0.084, gold, 0, ink)
      for (const face of [0, W, Math.PI / 2]) {
        const f = frame(x, y + 0.35, 43.9, face),
          d = face ? 0.481 : 0.477
        const pl = (u, v, w, h, dep, a, b) => patch(f, u, v, w, h, d + dep, a, b)
        const index = (i + tier) % 4
        if (tier === 0) {
          // Bright yellow heavy ribbed storage bins with recessed hand-grip & charcoal latches
          pl(0, 0, 0.943, 0.694, 0, '#b85a10', '#ffd23b')
          pl(0, -0.31, 0.943, 0.075, 0.002, '#7c3a0b', '#a85212')
          pl(0, 0.208, 0.944, 0.04, 0.002, copper, orange)
          pl(0, 0.252, 0.944, 0.058, 0.004, gold, lemon)
          for (const u of [-0.385, 0.385, -0.18, 0.18]) {
            pl(u, -0.065, 0.042, 0.54, 0.003, orange, lemon)
            pl(u - 0.021, -0.065, 0.012, 0.54, 0.005, copper)
          }
          pl(0, 0.149, 0.305, 0.136, 0.006, copper, gold)
          pl(0, 0.165, 0.26, 0.088, 0.008, ink)
          for (const u of [-0.352, 0.352]) {
            pl(u, 0.253, 0.09, 0.094, 0.01, navy, steel)
            pl(u, 0.238, 0.055, 0.024, 0.013, ink)
          }
          barcode(f, 0.285, -0.245, d + 0.011, 0.193, 0.086)
        } else if (tier === 1 && i > 0) {
          // Turquoise pick trays with gleaming blue ring cups & collectible bots peeking out
          pl(0, 0, 0.942, 0.693, 0, petrol, '#185369')
          pl(0, -0.155, 0.923, 0.389, 0.002, '#147889', mint)
          pl(0, 0.029, 0.94, 0.04, 0.005, wave, ice)
          pl(0, -0.027, 0.22, 0.065, 0.008, ink)
          barcode(f, 0, -0.188, d + 0.006, 0.264, 0.084)
          if (face === 0 || i === 1) {
            for (const u of [-0.28, 0, 0.28]) {
              const p = (a, b, c = 0) => f(u + a, 0.033 + b, d + 0.007 + c)
              if (i === 1) cup(p, 1.24)
              else {
                const color = [orange, blue, pink][i - 2]
                gem(p(0, 0.109, 0.01), 0.093, 0.099, 0.045, navy, color, lemon, 5)
                patch(p, 0, 0.12, 0.137, 0.065, 0.055, ink)
                for (const s of S) patch(p, s * 0.037, 0.128, 0.02, 0.025, 0.056, ice)
                rod(p(0, 0.2), p(0.05, 0.257), 0.008, gold)
                gem(p(0.05, 0.257), 0.022, 0.024, 0.012, orange, lemon)
              }
            }
          }
        } else {
          const idx = i === 0 ? tier - 1 : face === W ? (index + 1) % 4 : index
          if (face === 0 || (face === W && i === 0)) print((u, v) => f(u, v, d + 0.003), 0.943, 0.693, idx)
          else {
            pl(0, 0, 0.943, 0.693, 0, i % 2 ? plum : copper, i % 2 ? '#d6409d' : lemon)
            pl(0, 0.19, 0.25, 0.078, 0.003, ink)
            barcode(f, 0.25, -0.207, d + 0.004, 0.251, 0.103)
            pl(-0.31, 0.291, 0.131, 0.108, 0.003, gold, orange)
          }
        }
      }
      // Deep-background top-shelf variety cartons on banks 2..4 for rich receding skyline
      if (tier === 2 && i >= 1) {
        const cTop = [plum, '#e3488a', gold, orange][i - 1]
        const hTop = [0.36, 0.44, 0.32, 0.4][i - 1]
        box(x + 0.04, y + 0.7 + hTop / 2, 44.15, 0.82, hTop, 0.78, cTop)
        box(x + 0.04, y + 0.7 + hTop + 0.01, 44.15, 0.83, 0.03, 0.12, lemon)
      }
      if (!i) {
        box(x - 0.5, y - 0.045, 45.88, 0.044, 0.098, 4.99, petrol)
        for (let j = 1; j < 5; j++) {
          const f = frame(x - 0.481, y + 0.353, 43.9 + j, W)
          if (tier === 2 || (tier === 1 && j === 2)) print(f, 0.932, 0.683, (j + tier) % 4)
          else if (tier === 1 && (j === 1 || j === 3)) {
            // Turquoise pick trays with blue ring cups peeking out on foreground west rack face
            patch(f, 0, -0.15, 0.925, 0.385, 0, '#147889', mint)
            patch(f, 0, 0.032, 0.94, 0.04, 0.005, wave, ice)
            patch(f, 0, -0.025, 0.21, 0.062, 0.008, ink)
            barcode(f, 0, -0.185, 0.006, 0.24, 0.078)
            for (const u of [-0.27, 0, 0.27]) cup((a, b, c = 0) => f(u + a, 0.04 + b, 0.02 + c), 1.15)
          } else {
            patch(f, 0, 0, 0.934, 0.685, 0, tier ? petrol : copper, tier ? mint : gold)
            patch(f, 0, 0.192, 0.932, 0.034, 0.004, lemon)
            patch(f, 0, 0.123, 0.273, 0.071, 0.004, ink)
            barcode(f, 0.195, -0.176, 0.005, 0.225, 0.108)
          }
          box(x - 0.51, y - 0.095, 43.9 + j, 0.048, 0.014, 0.49, lemon, 0, 0, 0, true)
        }
        // Hanging clipboard manifests with metallic spring clip, hook & cast shadow
        if (tier > 0) {
          const f = frame(x - 0.522, y - 0.23, 43.46, W)
          patch(f, 0.014, -0.014, 0.182, 0.284, -0.006, ink)
          patch(f, 0, 0, 0.176, 0.276, 0, '#c6a39a', cream)
          patch(f, 0, -0.006, 0.152, 0.222, 0.002, white)
          patch(f, 0, 0.132, 0.094, 0.048, 0.004, navy, chrome)
          line([f(-0.024, 0.152, 0.006), f(0, 0.196, 0.006), f(0.024, 0.152, 0.006)], 0.006, steel, chrome)
          for (let j = 0; j < 5; j++) {
            patch(f, -0.016, 0.076 - 0.036 * j, 0.092, 0.018, 0.004, [plum, orange, steel, wave, gold][j])
            patch(f, 0.048, 0.076 - 0.036 * j, 0.026, 0.018, 0.004, j % 2 ? mint : pink)
          }
        }
      }
    }
  }

  // Distant autonomous flatbed parcel tug staged in the deep north bay past Rack 4.
  // Footprint z ∈ [43.03, 43.53] stays strictly clear of the 1.8 m cart lane (z 41.1..42.9).
  if (!ctx.P.streets) {
    const tx = -45.65,
      tz = 43.28,
      tf = frame(tx, 0, tz, 0)
    pool(tx, 0.092, tz, 0.62, 0.38, ink, 0.82)
    pool(tx - 0.54, 0.092, tz, 0.38, 0.22, ice, 0.32)
    // Four chunky caster wheels with gold hubs
    for (const sx of [-0.32, 0.32])
      for (const sz of [-0.2, 0.2]) {
        lathe(
          (u, h, v) => [tx + sx + u, 0.165 + v, tz + sz + h],
          [[-0.035, 0, gold], [-0.032, 0.068, ink], [0.032, 0.068, navy], [0.035, 0, gold]],
          8,
        )
      }
    // Orange beveled flatbed chassis with petrol bumper trim
    box(tx, 0.265, tz, 0.88, 0.085, 0.48, orange)
    box(tx, 0.23, tz, 0.92, 0.038, 0.5, petrol)
    // Glowing cyan front navigation sensor bar & rear push-bar hoop
    box(tx - 0.465, 0.265, tz, 0.022, 0.042, 0.36, ice, 0, 0, 0, true)
    line(
      [[tx + 0.42, 0.3, tz - 0.2], [tx + 0.42, 0.82, tz - 0.2], [tx + 0.42, 0.82, tz + 0.2], [tx + 0.42, 0.3, tz + 0.2]],
      0.02,
      steel,
      chrome,
    )
    // Amber rear status beacon
    gem([tx + 0.42, 0.87, tz], 0.036, 0.042, 0.036, copper, gold, lemon, 6)
    // Loaded cargo: printed Daily Pour carton + bright yellow tote + violet parcel
    const cf = frame(tx - 0.14, 0.53, tz, W)
    box(tx - 0.14, 0.53, tz, 0.44, 0.44, 0.42, '#f2a86f')
    print((u, v) => cf(u, v, 0.224), 0.42, 0.4, 0)
    box(tx + 0.22, 0.46, tz, 0.28, 0.3, 0.38, gold)
    box(tx + 0.22, 0.62, tz, 0.29, 0.032, 0.4, lemon)
    box(tx + 0.22, 0.72, tz, 0.24, 0.18, 0.32, plum)
  }

  // Shutter on the west return of OPS0, leaving the south lift door free.
  for (let j = 0; j < 23; j++) {
    const y = 0.23 + 0.171 * j
    patch(frame(-44.202, y, 42, W), 0, 0, 3.38, 0.17, 0, j % 2 ? '#22203d' : '#2a264a', '#51456a')
  }
  stamp(frame(-44.216, 1.93, 42, W), 0, 0, 0, 1.24)
  // Recessed overhead roller hood & amber bay header beacon
  box(-44.32, 4.08, 42, 0.34, 0.32, 3.56, navy)
  box(-44.49, 3.96, 42, 0.04, 0.07, 3.38, petrol)
  box(-44.5, 4.08, 42, 0.03, 0.08, 1.15, lemon, 0, 0, 0, true)
  // Twin illuminated jamb safety columns with warm amber halos
  for (const s of S) {
    const jz = 42 + s * 1.603
    box(-44.22, 2.05, jz, 0.13, 3.88, 0.19, petrol)
    box(-44.27, 0.38, jz, 0.14, 0.58, 0.22, navy)
    for (const y of [0.64, 3.24]) {
      box(-44.3, y, jz, 0.048, 0.48, 0.115, gold)
      box(-44.325, y, jz, 0.026, 0.42, 0.088, lemon, 0, 0, 0, true)
      glowDisc(frame(-44.34, y, jz, W), 0.46, orange, 0.32, 10, 0)
    }
  }
  pool(-44.74, 0.091, 42, 0.68, 2.24, orange, 0.3)
  shadowBand(-44.72, -44.2, 0.09, 40.3, 43.7, ink, 0.42)

  // The strip curtain south of the bay door (z 38.9..40.0). Carts pass close by, so it is made of real strips.
  {
    const cz = 39.48
    for (const side of [-1, 1]) {
      box(-44.22, 1.38, cz + side * 0.54, 0.16, 2.62, 0.12, petrol)
      box(-44.31, 0.62, cz + side * 0.54, 0.03, 0.9, 0.1, orange)
    }
    box(-44.24, 2.68, cz, 0.2, 0.18, 1.22, navy)
    box(-44.16, 1.38, cz, 0.02, 2.5, 0.98, '#1d1238') // the dark behind
    for (let i = 0; i < 7; i++) {
      const z = cz - 0.42 + i * 0.14,
        near = i % 2
      box(near ? -44.25 : -44.21, 1.36, z, 0.014, 2.42 - near * 0.05, 0.156, near ? '#5a4a9c' : '#43357f')
      box(near ? -44.26 : -44.22, 2.0, z - 0.05, 0.006, 1.02, 0.016, '#8f84d6') // light along one edge
      box(near ? -44.26 : -44.22, 0.42, z, 0.006, 0.09, 0.15, orange) // the band at bumper height
    }
    rod([-44.27, 2.5, cz - 0.5], [-44.27, 2.5, cz + 0.5], 0.022, steel, copper)
    box(-44.35, 2.79, cz, 0.05, 0.05, 0.62, lemon, 0, 0, 0, true)
    pool(-44.65, 0.091, cz, 0.68, 0.62, orange, 0.2)
  }

  // Overhead indigo ceiling trusses, purlins & receding warm industrial pendant rows
  for (const x of [-54.9, -51.12, -47.37, -44.59]) {
    box(x, 4.51, 41.4, 0.124, 0.112, 8.78, '#383364')
    for (let j = 0; j < 10; j++) {
      rod([x, j % 2 ? 4.54 : 5.18, 37.1 + j * 0.86], [x, j % 2 ? 5.18 : 4.54, 37.96 + j * 0.86], 0.068, navy, '#433e78', 0.059, 4)
    }
    // Twin industrial linear warm-amber pendant fixtures suspended below each truss
    for (const pz of [39.6, 42.3]) {
      for (const dz of [-0.75, 0.75]) rod([x, 4.36, pz + dz], [x, 4.52, pz + dz], 0.018, steel, navy)
      box(x, 4.35, pz, 0.22, 0.07, 1.88, petrol)
      box(x, 4.305, pz, 0.14, 0.032, 1.76, orange)
      box(x, 4.285, pz, 0.1, 0.022, 1.68, lemon, 0, 0, 0, true)
    }
  }
  for (const z of [38, 40.7, 43.29, 45.8]) box(-50.6, 4.64, z, 12.6, 0.136, 0.119, navy)
  box(-50.61, 4.09, 44.8, 12.63, 0.17, 0.136, petrol)
  box(-50.61, 4.034, 44.724, 12.63, 0.025, 0.026, orange)
  for (const x of [-56.1, -53, -49, -45]) rod([x, 4.12, 44.8], [x, 5.18, 44.8], 0.05, steel, navy)

  // Pneumatic return tube overhead on the right, from label bench to lift diverter
  for (const z of [37.42, 37.744]) rod([-54.4, 3.21, z], [-44.7, 3.21, z], 0.014, lilac)
  out = veil
  for (let i = 0; i < 10; i++) {
    const a = (tau * i) / 10,
      b = (tau * (i + 1)) / 10
    for (const [x, t] of [[-54.41, a], [-44.7, a], [-44.7, b], [-54.41, a], [-44.7, b], [-54.41, b]])
      vertex(
        [x, 3.21 + 0.174 * sin(t), 37.58 + 0.174 * cos(t)],
        i === 1 ? ice : i === 2 ? '#99b2ff' : lilac,
        i === 1 ? 0.56 : i === 2 ? 0.24 : 0.15,
      )
  }
  out = solid
  for (let i = 0; i < 6; i++) {
    const x = -54.4 + i * 1.92
    rod([x, 3.21, 37.58], [x + 0.12, 3.21, 37.58], 0.196, copper, lemon, 0.196, 9)
    if (i === 5) continue
    lathe(
      (u, h, v) => [x + h, 3.21 + u, 37.58 + v],
      [
        [0.45, 0, orange],
        [0.52, 0.12, lemon],
        [0.6, 0.12, gold],
        [0.61, 0.122, blue],
        [0.96, 0.122, i % 2 ? pink : wave],
        [0.97, 0.12, gold],
        [1.05, 0.112, lemon],
        [1.12, 0, orange],
      ],
      8,
    )
  }
  box(-54.51, 3.12, 37.528, 0.32, 0.58, 0.45, navy)
  box(-44.545, 3.22, 37.521, 0.4, 0.66, 0.49, petrol)
  for (const x of [-54.51, -44.545]) rod([x, 2.08, 37.52], [x, 3, 37.52], 0.128, petrol, steel)

  // Shaded packing cubbies above the QA return. The STOCK CONTROL plaque stays clear.
  box(-51.57, 2.51, 37.422, 4.38, 0.856, 0.112, plum)
  for (let j = 0; j < 3; j++) box(-51.57, 2.108 + 0.399 * j, 37.545, 4.38, 0.05, 0.39, navy)
  for (let j = 0; j < 11; j++) {
    const x = -53.71 + j * 0.429
    box(x, 2.5, 37.58, 0.041, 0.81, 0.328, navy)
    if (j === 10) break
    for (let k = 0; k < 2; k++) {
      const y = 2.28 + k * 0.4,
        c = ['#ad5861', '#994778', '#49738c', '#a8734c'][(j + k * 3) % 4]
      box(x + 0.215, y, 37.61, 0.348, 0.279, 0.253, c)
      patch(frame(x + 0.215, y, 37.741, Math.PI), 0, 0, 0.185, 0.057, 0, chrome)
    }
  }
  // Articulated task lamps with warm translucent downward light cones
  for (const x of [-52.22, -50.26]) {
    line([[x, 2.18, 37.81], [x, 2.68, 37.84], [x - 0.252, 2.79, 38.42], [x - 0.252, 2.67, 38.45]], 0.032, ink, gold)
    gem([x, 2.68, 37.84], 0.075, 0.075, 0.075, copper, orange)
    lathe(frame(x - 0.252, 2.63, 38.45), [
      [-0.146, 0, white],
      [-0.146, 0.191, lemon],
      [-0.12, 0.2, gold],
      [0.035, 0.094, petrol],
      [0.065, 0, ink],
    ])
    pool(x - 0.25, 1.108, 38.28, 0.54, 0.34, lemon, 0.36)
    out = veil
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8,
        b = ((i + 1) * tau) / 8
      vertex([x - 0.252 + 0.16 * cos(a), 2.49, 38.45 + 0.16 * sin(a)], lemon, 0.24)
      vertex([x - 0.252 + 0.46 * cos(a), 1.15, 38.3 + 0.34 * sin(a)], lemon, 0)
      vertex([x - 0.252 + 0.46 * cos(b), 1.15, 38.3 + 0.34 * sin(b)], lemon, 0)
    }
    out = solid
  }
  // Dressed counter cabinet fronts
  for (let i = 0; i < 6; i++) {
    const f = frame(-53.09 + i * 0.594, 0.57, 38.455, Math.PI)
    patch(f, 0, 0, 0.583, 0.91, 0, navy, '#454267')
    patch(f, 0, 0.31, 0.217, 0.032, 0.002, chrome)
  }
  // Illuminated STOCK CONTROL desktop monitors (dressing crewfit terminals at -52.7, -51.3)
  for (const [mx, accent] of [[-52.7, ice], [-51.3, mint]]) {
    // Beveled sun-hood around monitor bezel
    box(mx, 1.635, 38.07, 0.62, 0.028, 0.12, petrol)
    for (const s of S) box(mx + s * 0.305, 1.41, 38.07, 0.026, 0.45, 0.11, petrol)
    // Crisp illuminated screen UI panel & status LEDs
    box(mx, 1.41, 38.112, 0.51, 0.33, 0.008, '#134866', 0, 0, 0, true)
    box(mx - 0.12, 1.5, 38.118, 0.21, 0.035, 0.006, accent, 0, 0, 0, true)
    box(mx + 0.11, 1.5, 38.118, 0.15, 0.035, 0.006, lemon, 0, 0, 0, true)
    for (let k = 0; k < 3; k++)
      box(mx - 0.05 + k * 0.03, 1.41 - 0.06 * k, 38.118, 0.34 - 0.06 * k, 0.022, 0.006, k === 1 ? gold : accent, 0, 0, 0, true)
    gem([mx + 0.24, 1.235, 38.11], 0.012, 0.012, 0.012, mint, white, white, 4)
    pool(mx, 1.109, 38.28, 0.36, 0.22, accent, 0.22)
  }
  // Colorful desktop clipboard, yellow tape dispenser & shipping sticker stack
  {
    const cf = frame(-53.02, 1.114, 38.34, 0.24)
    patch((u, v, d) => cf(u, d, v), 0, 0, 0.2, 0.27, 0, copper, '#cf8456')
    patch((u, v, d) => cf(u, d, v), 0, -0.006, 0.165, 0.22, 0.005, white)
    patch((u, v, d) => cf(u, d, v), 0, 0.12, 0.085, 0.032, 0.009, navy, chrome)
    for (let j = 0; j < 4; j++) patch((u, v, d) => cf(u, d, v), -0.01, 0.06 - 0.042 * j, 0.115, 0.018, 0.008, [wave, pink, gold, mint][j])
    // Yellow tape dispenser & colorful sticker pad
    box(-52.32, 1.145, 38.37, 0.13, 0.075, 0.062, gold)
    box(-52.27, 1.135, 38.37, 0.04, 0.04, 0.054, ink)
    for (let k = 0; k < 3; k++) box(-52.18, 1.112 + k * 0.009, 38.4, 0.085, 0.008, 0.07, [pink, lemon, ice][k])
  }
  // Rejected cracked cup in coral tray & raised glowing dial scale with red needle
  box(-53.233, 1.119, 38.26, 0.373, 0.038, 0.423, '#e63d55')
  for (const s of S) {
    box(-53.233 + s * 0.181, 1.155, 38.26, 0.022, 0.065, 0.432, pink)
    box(-53.233, 1.155, 38.26 + s * 0.204, 0.372, 0.065, 0.021, orange)
  }
  cup(frame(-53.227, 1.14, 38.254, W - 0.24), 1.17, true)
  // Raised scale dial bezel & luminous lemon dial face
  lathe(frame(-52.0, 1.145, 38.25), [[0, 0.165, petrol], [0.022, 0.158, navy], [0.026, 0.132, lemon], [0.027, 0, cream]], 12)
  for (let j = 0; j < 11; j++) {
    const a = (j * tau) / 11
    rod([-52 + 0.095 * cos(a), 1.174, 38.25 + 0.095 * sin(a)], [-52 + 0.118 * cos(a), 1.174, 38.25 + 0.118 * sin(a)], 0.005, navy)
  }
  rod([-52, 1.176, 38.25], [-52.061, 1.176, 38.18], 0.009, '#dc3230')
  // Open padded shipper with two blue ring cups & waiting sealed order
  {
    const f = frame(-51.665, 1.105, 38.29, W)
    box(-51.665, 1.154, 38.29, 0.42, 0.104, 0.394, '#725675')
    for (const s of S) {
      box(-51.665 + s * 0.208, 1.209, 38.29, 0.026, 0.207, 0.416, '#ec9559')
      box(-51.665, 1.209, 38.29 + s * 0.197, 0.418, 0.207, 0.027, '#ffba73')
      quad(
        f(s * 0.205, 0.2, -0.21),
        f(s * 0.205, 0.2, 0.21),
        f(s * 0.31, 0.294, 0.21),
        f(s * 0.31, 0.294, -0.21),
        orange,
        gold,
        cream,
        gold,
      )
      cup(frame(-51.665 + s * 0.095, 1.203, 38.29, W), 0.92)
    }
    stamp(f, 0, 0.116, 0.224, 0.104)
    box(-52.498, 1.224, 38.302, 0.35, 0.248, 0.328, '#faac65')
    box(-52.498, 1.354, 38.302, 0.066, 0.005, 0.325, copper)
    print(frame(-52.677, 1.224, 38.302, W), 0.326, 0.241, 0)
  }

  // Hovering emerald/copper Tanglefin freight courier on the overhead guide rail
  {
    const f = frame(-55.99, 3.48, 44.8, -0.43)
    // Rail trolley clamp gripping the guide rail at y = 4.09
    box(-55.99, 4.06, 44.8, 0.28, 0.13, 0.22, navy)
    box(-55.99, 4.03, 44.71, 0.22, 0.05, 0.04, lemon, 0, 0, 0, true)
    lathe(
      f,
      [
        [-0.271, 0, ink],
        [-0.239, 0.279, petrol],
        [-0.104, 0.425, '#087361'],
        [0.05, 0.466, '#16816a'],
        [0.135, 0.427, '#14a97d'],
        [0.22, 0.31, '#68e5a4'],
        [0.271, 0, '#138263'],
      ],
      12,
    )
    lathe(f, [
      [0.216, 0.123, copper],
      [0.307, 0.112, lemon],
      [0.324, 0.07, gold],
      [0.481, 0.069, copper],
      [0.486, 0.148, steel],
      [0.544, 0.159, navy],
    ])
    for (const s of S) {
      const eye = f(s * 0.195, 0.411, 0.391)
      line([f(s * 0.116, 0.146, 0.331), f(s * 0.136, 0.271, 0.338), eye], 0.022, copper, gold)
      gem(eye, 0.088, 0.091, 0.079, copper, orange, lemon)
      gem(f(s * 0.195, 0.414, 0.441), 0.068, 0.071, 0.053, gold, cream, white)
      gem(f(s * 0.195, 0.398, 0.477), 0.047, 0.053, 0.037, ink, black)
      gem(f(s * 0.195 - 0.014, 0.421, 0.511), 0.015, 0.015, 0.015, white)
      for (const t of [-1, 1]) {
        const a = f(s * 0.321, 0.01, t * 0.051),
          b = f(s * 0.62, 0.115, t * 0.143),
          c = f(s * 0.84, -0.036, t * 0.218),
          d = f(s * 0.551, -0.019, t * 0.208)
        tri(a, b, d, copper, lemon, orange)
        tri(c, d, b, orange, copper, gold)
      }
      const port = (u, h, v) => f(s * h, v, u)
      lathe(
        port,
        [
          [0.352, 0.183, ink],
          [0.428, 0.18, copper],
          [0.473, 0.16, lemon],
          [0.497, 0.128, orange],
          [0.494, 0.11, ink],
          [0.508, 0.085, gold],
          [0.534, 0, white],
        ],
        9,
      )
      glowDisc((u, v, d) => f(s * (0.54 + d), v, u), 0.22, lemon, 0.32, 10, 0)
      for (let i = 0; i < 5; i++) gem(f(s * (0.06 + i * 0.066), 0.079, 0.444 - 0.024 * i), 0.015, 0.014, 0.015, copper, gold, lemon, 4)
      const gripper = [
        f(0.083 * s, -0.084, 0.386),
        f(0.22 * s, -0.169, 0.49),
        f(0.299 * s, -0.31, 0.467),
        f(0.244 * s, -0.385, 0.43),
        f(0.189 * s, -0.414, 0.48),
      ]
      line(gripper, 0.034, '#c71e7b', pink)
      for (const p of gripper) gem(p, 0.042, 0.043, 0.039, plum, pink, '#ffb7be', 5)
    }
    casework(f, 0, -0.508, 0.19, 0.531, 0.266, 0.029, 0.262, '#a55a3a', '#f9b577', gold)
    for (const u of [-0.169, 0.169]) patch(f, u, -0.51, 0.028, 0.249, 0.456, navy)
    stamp(f, 0, -0.502, 0.456, 0.134)
  }

  // Cute autonomous blueberry/yellow one-wheel sorter-bot & incoming Daily Pour carton.
  // Kept in crew/held so figures toggle cleanly, staying clear of z 41.1..42.9.
  out = crew
  if (!ctx.P.streets) {
    const f = frame(-55.927, 0.087, 43.179, -0.37)
    footShadow(-55.927, 0.091, 43.179, 0.34, 0.25, ink)
    const axle = (u, h, v) => f(h, 0.197 + u, v)
    lathe(
      axle,
      [
        [-0.146, 0, orange],
        [-0.142, 0.152, gold],
        [-0.112, 0.194, navy],
        [0.088, 0.199, ink],
        [0.129, 0.176, navy],
        [0.148, 0.144, gold],
        [0.15, 0, copper],
      ],
      12,
    )
    for (let j = 0; j < 12; j++) {
      const a = (tau * j) / 12
      line(
        [
          axle(0.19 * cos(a), -0.112, 0.19 * sin(a)),
          axle(0.196 * cos(a + 0.18), 0, 0.196 * sin(a + 0.18)),
          axle(0.19 * cos(a), 0.112, 0.19 * sin(a)),
        ],
        0.015,
        '#504563',
        '#7a7091',
      )
    }
    // Blueberry torso with yellow collar trim
    casework(f, 0, 0.441, -0.117, 0.292, 0.248, 0.056, 0.24, ink, blue, gold)
    casework(f, 0, 0.697, -0.095, 0.52, 0.382, 0.092, 0.226, navy, blue, lilac)
    // Yellow brow trim strip & bright pale-lemon face visor
    patch(f, 0, 0.892, 0.36, 0.032, 0.13, gold, lemon)
    casework(f, 0, 0.699, 0.127, 0.448, 0.31, 0.072, 0.048, ink, '#fff562', petrol)
    for (const s of S) {
      // Cheeky sideways > < pixel eyes
      line([f(s * 0.138, 0.754, 0.182), f(s * 0.066, 0.708, 0.182), f(s * 0.118, 0.656, 0.182)], 0.018, ink)
      gem(f(s * 0.248, 0.684, -0.038), 0.068, 0.094, 0.096, copper, orange, lemon)
      gem(f(s * 0.3, 0.684, -0.038), 0.034, 0.062, 0.064, petrol, wave, ice)
    }
    // Happy little pixel smile curve
    line([f(-0.048, 0.618, 0.182), f(0, 0.602, 0.182), f(0.048, 0.618, 0.182)], 0.012, ink)
    line([f(-0.072, 0.879), f(-0.125, 1.018), f(-0.238, 1.026)], 0.018, copper, gold)
    gem(f(-0.238, 1.026), 0.048, 0.048, 0.048, gold, lemon, white)
    barcode(f, 0.022, 0.858, 0.148, 0.154, 0.074)
    // Held Daily Pour carton angled into the cyan scan curtain
    if (!ctx.P.streets) {
      const carton = frame(-55.595, 0.655, 43.123, -0.475)
      casework(carton, 0, 0, -0.103, 0.38, 0.286, 0.018, 0.202, copper, '#ffa56d', lemon)
      print((u, v) => carton(u, v, 0.101), 0.363, 0.267, 0)
      stamp((u, v, d) => carton(0.192, v, u), 0, 0, 0.002, 0.082)
      barcode((u, v, d) => carton(u, 0.144, -v), 0, 0, 0, 0.187, 0.091)
      for (const s of S) {
        const elbow = f(s * 0.15, 0.364, 0.126),
          wrist = carton(s * 0.178, -0.072, 0.052)
        rod(f(s * 0.14, 0.453, 0.05), elbow, 0.046, navy, lilac)
        rod(elbow, wrist, 0.048, blue, lilac)
        gem(elbow, 0.054, 0.054, 0.054, ink, steel)
        gem(wrist, 0.054, 0.056, 0.054, copper, orange, lemon)
        line([carton(s * 0.163, 0.007, 0.112), carton(s * 0.207, -0.064, 0.102), carton(s * 0.151, -0.113, 0.111)], 0.02, orange, lemon)
      }
    }
  }

  // Two separated, expressive alien clerks at the STOCK CONTROL counter (people group):
  // Tall coral/orchid-crested supervisor (east, x -50.68) & squat 3-eyed mint clerk (west, x -52.95).
  for (const tall of [true, false]) {
    const x = tall ? -50.68 : -52.95,
      z = tall ? 38.76 : 38.74
    const f = frame(x, 0, z, W),
      skin = tall ? '#ff62b4' : mint,
      shade = tall ? '#a12d8e' : '#128f83',
      light = tall ? '#ffaddd' : '#c1ffd1'
    const y = tall ? 2.04 : 1.62,
      shoulder = tall ? 1.62 : 1.32
    footShadow(x, 0.091, z, 0.28, 0.26, ink)
    for (const s of S) {
      gem(f(s * 0.12, 0.167, 0.039), 0.166, 0.083, 0.093, ink, petrol)
      rod(f(s * 0.12, 0.17), f(s * 0.105, 0.86), 0.062, petrol, navy, 0.107, 6)
    }
    lathe(f, [
      [0.704, 0.208, ink],
      [0.879, tall ? 0.188 : 0.246, navy],
      [1.058, 0.208, petrol],
      [shoulder - 0.13, 0.236, navy],
      [shoulder, 0.173, steel],
      [shoulder + 0.05, 0.109, gold],
    ])
    // Bright butter-yellow apron piping, winged badge & personal enamel pins
    for (const s of S)
      line([f(0.083 * s, 1.12, 0.186), f(0.121 * s, shoulder - 0.13, 0.19), f(0.137 * s, shoulder, 0.099)], 0.014, gold, lemon)
    stamp(f, 0, shoulder - 0.161, 0.242, 0.096)
    gem(f(-0.157, shoulder - 0.099, 0.195), 0.022, 0.034, 0.032, copper, orange, cream)
    gem(f(0.148, shoulder - 0.115, 0.198), 0.018, 0.024, 0.024, wave, ice, white)
    rod(f(0, shoulder + 0.034), f(0.06, y - 0.072, 0.057), 0.085, shade, skin, 0.074)
    gem(f(0.053, y, 0.057), 0.198, 0.231, tall ? 0.194 : 0.263, shade, skin, light, 9)
    const mouth = f(0.13, y - 0.089, 0.225)
    gem(mouth, 0.022, 0.044, 0.074, plum, black)
    gem(f(0.13, y - 0.105, 0.242), 0.018, 0.018, 0.048, orange, pink)
    if (tall) {
      // Swept 5-tendril coral/orchid ribbon crest
      for (let j = 0; j < 5; j++) {
        const p = [
          f(0.06, y + 0.14),
          f(-0.045, y + 0.315 - j * 0.046, -0.078),
          f(-0.228, y + 0.312 - j * 0.072, -0.115),
          f(-0.335, y + 0.235 - j * 0.105),
          f(-0.402, y + 0.282 - j * 0.124, 0.058),
        ]
        for (let k = 1; k < 5; k++)
          rod(p[k - 1], p[k], [0, 0.078, 0.07, 0.048, 0.034][k], shade, j % 2 ? '#ff78a2' : skin, [0, 0.07, 0.048, 0.034, 0.005][k])
      }
      for (const s of S) {
        const u = 0.059 + s * 0.097
        gem(f(u, y + 0.04, 0.199), 0.033, 0.076, 0.069, shade, cream, white)
        gem(f(u + 0.024, y + 0.026, 0.221), 0.031, 0.059, 0.046, plum, black)
        gem(f(u + 0.02, y + 0.042, 0.251), 0.012, 0.015, 0.015, white)
        line([f(u - 0.051, y + 0.096, 0.215), f(u + 0.005, y + 0.123, 0.213), f(u + 0.07, y + 0.104, 0.209)], 0.014, plum)
      }
      // Hinged twin-lens brass & glowing amber inspection goggles on brow
      line([f(-0.131, y + 0.025, 0.068), f(-0.105, y + 0.105, 0.228), f(0.19, y + 0.095, 0.275)], 0.013, copper, gold)
      for (const u of [0.03, 0.175]) {
        lathe(
          (a, h, b) => f(u + a, y + 0.072 + b, h),
          [[0.232, 0.094, copper], [0.254, 0.102, lemon], [0.282, 0.088, orange], [0.296, 0.074, cream], [0.29, 0.064, gold]],
          12,
        )
        gem(f(u + 0.024, y + 0.105, 0.302), 0.011, 0.02, 0.018, cream, white)
      }
      // Blue ring-foot cup held aloft for inspection
      cup((u, v, d) => f(0.38 + u, 1.62 + v, 0.22 + d), 1.28)
    } else {
      // Sideways tangerine cap with gold brim & star button
      lathe(
        (u, h, v) => f(u - 0.045, y + 0.154 + h - 0.2 * u, v - 0.052),
        [[0, 0.246, copper], [0.02, 0.25, gold], [0.124, 0.195, orange], [0.174, 0.076, gold], [0.184, 0, copper]],
        9,
      )
      gem(f(0.185, y + 0.122, -0.077), 0.178, 0.038, 0.194, copper, orange, gold)
      gem(f(-0.045, y + 0.34, -0.052), 0.03, 0.024, 0.03, gold, lemon, white, 6)
      for (let i = -1; i <= 1; i++) {
        const u = i * 0.155 + 0.036,
          h = y + (i ? 0.046 : 0.134)
        gem(f(u, h, 0.218), 0.092, 0.109, 0.107, shade, mint, light)
        gem(f(u + 0.017, h, 0.26), 0.079, 0.086, 0.089, plum, ink, black)
        gem(f(u + 0.005, h + 0.033, 0.334), 0.021, 0.026, 0.024, white)
        gem(f(u + 0.045, h - 0.024, 0.331), 0.009, 0.011, 0.013, ice)
      }
      // Desktop label printer feeding a curling white barcode ribbon into the mint clerk's hand
      casework(f, 0.41, 1.19, -0.065, 0.21, 0.22, 0.045, 0.162, navy, petrol, steel)
      const paper = [[0.385, 1.28, 0.085], [0.375, 1.4, 0.144], [0.352, 1.445, 0.234], [0.328, 1.422, 0.328], [0.312, 1.34, 0.384]]
      for (let j = 1; j < paper.length; j++) {
        const p = (k, s) => f(paper[k][0] + s * 0.065, paper[k][1], paper[k][2])
        quad(p(j - 1, -1), p(j - 1, 1), p(j, 1), p(j, -1), cream, cream, white, white)
        rod(p(j, -0.69), p(j, 0.69), 0.006, navy)
      }
    }
    for (const s of S) {
      const a = f(s * 0.159, shoulder - 0.049, 0.047),
        b = f(s * 0.201, shoulder - 0.25, 0.24)
      const hand = tall
        ? f(s < 0 ? 0.29 : 0.465, s < 0 ? 1.685 : 1.735, s < 0 ? 0.28 : 0.16)
        : f(s < 0 ? 0.295 : 0.39, s < 0 ? 1.35 : 1.275, s < 0 ? 0.385 : 0.11)
      rod(a, b, 0.066, skin, shade, 0.054, 7)
      gem(a, 0.082, 0.092, 0.076, shade, skin, light)
      rod(b, hand, 0.059, shade, light, 0.037, 6)
      gem(b, 0.057, 0.064, 0.063, shade, skin)
      gem(hand, 0.057, 0.063, 0.066, shade, skin, light)
      for (let j = -1; j <= 1; j++) gem(addScaled(hand, [-0.022, j * 0.03, -s * 0.039]), 0.038, 0.017, 0.04, skin, light, light, 5)
    }
  }

  function flush(group, data, name, map = null) {
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(data.p, 3))
    geom.setAttribute('color', new T.Float32BufferAttribute(data.c, data === veil ? 4 : 3))
    if (map) geom.setAttribute('uv', new T.Float32BufferAttribute(data.uv, 2))
    const mat = new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      map,
      transparent: data === veil,
      depthWrite: data !== veil,
    })
    mat.forceSinglePass = true
    const mesh = new T.Mesh(geom, mat)
    mesh.name = name
    group.add(mesh)
  }
  flush(room, solid, 'Receiving hardware')
  flush(room, veil, 'Scan light and floor shading')
  const map = art()
  flush(room, prints, 'Reserve carton prints', map)
  flush(people, held, 'Incoming shipment', map)
  flush(people, crew, 'Inspection and check-in')
}
