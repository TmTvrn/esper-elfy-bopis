// Ember Peak, the small volcano of the Orchard Trail, with its ore tram and lookout. The build also draws the lava path, the
// Lava Cube and the Bramblepop stones, then lights all of them for night. Day geometry is in 'volcano2', night in 'night2'.
import * as T from 'three'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {basaltSkin} from '../../style/fitted-fabrics.mjs'
import {FY, LAVA, HOT, CORE, add, pool, light, column, enamel, slab, pick, VX, VZ} from './lava-kit.mjs'
import {buildLavaCube, CX, CZ, BY, loc, tx, tz} from './lava-cube.mjs'
import {buildLavaPath} from './lava-path.mjs'
import {buildBramblepopTrail} from './bramblepop-trail.mjs'
import {tau} from '../../core/math.mjs'

const H = 3.1

function buildVolcano() {
  const {put, sign} = ctx
  // ================= VOLCANO (Ember Peak) =================
  const brass = '#f4a64c',
    glint = '#ffe498',
    bronze = '#a45127',
    wine = '#532440',
    ink = '#22142c'
  const {tri, quad, loop, join, lid, gem, rod, mix, shade, finish} = enamel('Ember Peak · split basalt and marble lift')
  const radial = (a, r, h, t = 0) => [VX + r * cos(a) - t * sin(a), h, VZ + r * sin(a) + t * cos(a)]
  const radius = y => 1.83 - 0.428 * y
  const count = 30,
    arc = tau / count,
    angle = k => -1.085 + arc * k
  const basalt = basaltSkin()
  const streams = new Map([[0, 1], [2, 0.61], [7, 0.85], [10, 0.64], [16, 1], [21, 0.78], [25, 0.87], [28, 0.54]])
  const strata = [0, 0.28, 0.42, 0.89, 1.04, 1.56, 1.74, 2.22, 2.35, 2.77, 2.9, H]
  const shift = (k, j) => 0.035 * sin(k * 1.6 + Math.floor((j + 1) / 2) * 2.7)
  const lip = (k, j) => angle(k) + shift(k, j)
  const height = (k, j) => strata[j] + (j && j !== strata.length - 1 ? 0.08 * (randomAt(17 * k + j) - 0.5) : 0)
  const melt = (k, j) => (streams.get(k) || 0) * (0.098 + 0.014 * cos(k + j * 2)) // wide incandescent rivers
  // Local tangent-up-outward frame and compact faceted prism/crystal helpers (zero extra draw calls).
  const frame = (ox, oy, oz, a) => (u, v, w) => [ox + w * cos(a) - u * sin(a), oy + v, oz + w * sin(a) + u * cos(a)]
  function vPrism(pt, u0, v0, w0, su, sv, sw, lo, hi, topCol = hi, botCol = shade(lo, 0.45)) {
    const hu = su / 2,
      hv = sv / 2,
      hw = sw / 2
    const p = (du, dv, dw) => pt(u0 + du, v0 + dv, w0 + dw)
    const b0 = p(-hu, -hv, -hw),
      b1 = p(hu, -hv, -hw),
      b2 = p(hu, -hv, hw),
      b3 = p(-hu, -hv, hw)
    const t0 = p(-hu, hv, -hw),
      t1 = p(hu, hv, -hw),
      t2 = p(hu, hv, hw),
      t3 = p(-hu, hv, hw)
    quad(b3, b2, t2, t3, lo, shade(lo, 0.86), hi, shade(hi, 1.08))
    quad(b1, b0, t0, t1, shade(lo, 0.68), shade(lo, 0.62), shade(hi, 0.74), shade(hi, 0.7))
    quad(b2, b1, t1, t2, shade(lo, 0.82), shade(lo, 0.72), shade(hi, 0.92), shade(hi, 0.82))
    quad(b0, b3, t3, t0, shade(lo, 0.74), shade(lo, 0.84), shade(hi, 0.82), shade(hi, 0.94))
    quad(t3, t2, t1, t0, topCol, shade(topCol, 0.9), shade(topCol, 0.82), shade(topCol, 0.94))
    quad(b0, b1, b2, b3, botCol, botCol, botCol, botCol)
  }
  function gemShard(a, b, r, lo, mid, hi, n = 5) {
    const va = new T.Vector3(...a),
      vb = new T.Vector3(...b),
      vec = vb.clone().sub(va),
      dir = vec.clone().normalize()
    const x = new T.Vector3().crossVectors(dir, Math.abs(dir.y) < 0.94 ? new T.Vector3(0, 1, 0) : new T.Vector3(1, 0, 0)).normalize()
    const y = new T.Vector3().crossVectors(x, dir)
    const ring = (t, w) => {
      const c = va.clone().addScaledVector(vec, t)
      return loop(n, u =>
        c.clone().addScaledVector(x, w * cos(u)).addScaledVector(y, w * sin(u)).toArray(),
      )
    }
    const r1 = ring(0.26, r),
      r2 = ring(0.64, r * 0.78)
    lid(r1, a, lo, shade(lo, 0.62))
    join(r1, r2, mid, hi, true)
    lid(r2, b, hi, mix(hi, '#fffef0', 0.45))
  }
  // Each line of basalt flanks a recessed channel. All three strata share the
  // same folded channel edges, even where the basalt sticks out over the flow.
  const halo = {prev: null},
    HX = [],
    HR = [],
    HI = [],
    HC = ['#000000', '#7a2306', '#a83a08', '#7a2306', '#000000'].map(c => new T.Color(c))
  const haloQuad = (a, b, c, d, A, B) => {
    const n = HX.length / 3,
      cs = [A, B, B, A]
    for (const [p, col] of [[a, A], [b, B], [c, B], [d, A]]) {
      HX.push(p[0], p[1], -p[2])
      HR.push(col.r, col.g, col.b)
    }
    HI.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  for (let k = 0; k < count; k++) {
    const next = (k + 1) % count,
      stoneInk = pick(['#341d3d', '#492446', '#2d1c3c', '#542b56', '#432144', '#271936'], k + 52)
    const bands = [0, 3 + (k % 3), 7 + (k % 2), 11]
    for (let l = 0; l < 3; l++) {
      const first = bands[l],
        last = bands[l + 1],
        lift = 0.045 + randomAt(21 * k + l) * 0.115
      const hotL = streams.has(k),
        hotR = streams.has(next)
      const shoulder = (j, t) => {
        const y = height(k, j) * (1 - t) + height(next, j) * t + (j === 11 ? 0.2 * (randomAt(k + 7) - 0.42) + t * 0.048 : 0)
        const a = lip(k, j) + melt(k, j),
          b = angle(k + 1) + shift(next, j) - melt(next, j)
        const e = t === 0 || t === 1 ? -0.045 : lift * (t === 0.18 ? 0.85 : 1) + (j === last ? 0.036 : 0)
        return radial(a + (b - a) * t, radius(y) + e, y)
      }
      const face = j => [0, 0.18, 0.77, 1].map(t => shoulder(j, t))
      let prev = face(first)
      // Dramatic warm lava-bounce underside bevel along overhanging basalt ledges.
      if (l > 0) {
        const tuck = [0, 0.18, 0.77, 1].map(t => {
          const y = height(k, first) * (1 - t) + height(next, first) * t - 0.045
          const a = lip(k, first) + melt(k, first),
            b = angle(k + 1) + shift(next, first) - melt(next, first)
          return radial(a + (b - a) * t, radius(y) - 0.035, y)
        })
        for (let z = 0; z < 3; z++) {
          const bCol = hotL || hotR ? '#ff6d1c' : '#9a324d'
          quad(
            tuck[z],
            tuck[z + 1],
            prev[z + 1],
            prev[z],
            shade(bCol, 0.45),
            shade(bCol, 0.52),
            bCol,
            mix(bCol, '#ffbe48', hotL || hotR ? 0.38 : 0.1),
          )
        }
      }
      for (let j = first + 1; j <= last; j++) {
        const row = face(j),
          c = shade(stoneInk, 0.72 + l * 0.28 + randomAt(k * 20 + j) * 0.18)
        for (let z = 0; z < 3; z++) {
          const warm = (z === 0 && hotL) || (z === 2 && hotR)
          const col = warm ? mix(c, '#ff5418', 0.38) : shade(c, [0.46, 1.12, 0.37][z])
          const low = shade(col, j === first + 1 ? 0.31 : 0.82),
            high = j === last ? mix(col, '#f85c88', l === 2 ? 0.28 : 0.12) : col
          if (z === 1) basalt.course([prev[z], prev[z + 1], row[z + 1], row[z]], k, count, 1.12 + l * 0.32)
          else quad(prev[z], prev[z + 1], row[z + 1], row[z], low, shade(low, 0.8), high, shade(high, 1.24))
        }
        prev = row
      }
      const peak = radial(angle(k + 0.5), radius(strata[last]) - 0.15, strata[last] - 0.028)
      for (let j = 0; j < 3; j++)
        tri(prev[j], prev[j + 1], peak, shade('#c85478', 0.48 + 0.4 * randomAt(k + j)), l === 2 ? '#ff6368' : '#8e426c', wine)
    }
    // A dark core closes little gaps at the ledges and the broken crown.
    const base = radial(angle(k), 1.75, -0.058),
      rim = radial(angle(k), 0.44, H)
    quad(base, radial(angle(k + 1), 1.75, -0.058), radial(angle(k + 1), 0.44, H), rim, '#150d20', '#180d1e', '#482138', '#3b1c36')
    if (!streams.has(k)) continue
    const heat = ['#d11c14', '#ff6a0a', '#ffc21a', '#fffbc0', '#ffc21a', '#ff6a0a', '#d51a14']
    let prev
    for (let j = 0; j < strata.length; j++) {
      const y = height(k, j),
        r = radius(y),
        spark = j % 3 === 1
      const row = [-1, -0.79, -0.39, 0, 0.39, 0.79, 1].map((t, i) =>
        radial(lip(k, j) + melt(k, j) * t, r + 0.012 + 0.045 * (1 - Math.abs(t)), y),
      )
      if (prev)
        for (let i = 0; i < 6; i++)
          quad(
            prev[i],
            prev[i + 1],
            row[i + 1],
            row[i],
            heat[i],
            heat[i + 1],
            spark && i === 2 ? '#ffffc9' : heat[i + 1],
            spark && i === 3 ? '#ffffcf' : heat[i],
          )
      prev = row
      // Pass 3: additive heat halo hugging the river (one shared draw call, no lights).
      const hr = [-2.6, -1.5, 0, 1.5, 2.6].map((t, i) => radial(lip(k, j) + melt(k, j) * t, r + 0.05 + 0.012 * (i === 2), y))
      if (halo.prev) for (let i = 0; i < 4; i++) haloQuad(halo.prev[i], halo.prev[i + 1], hr[i + 1], hr[i], HC[i], HC[i + 1])
      halo.prev = hr
    }
    halo.prev = null
    const a = lip(k, 0),
      w = 0.32 * streams.get(k) + 0.035
    const puddle = (r, y) =>
      loop(9, (t, i) =>
        radial(a, 2.014 + cos(t) * r * (0.33 + 0.09 * randomAt(k + i)), y, r * w * sin(t) * (0.89 + 0.16 * randomAt(k + i))),
      )
    join(puddle(1.18, -0.052), puddle(0.99, 0.028), '#1e1026', '#7c211a', true) // cooled obsidian splash-crust collar
    join(puddle(1, -0.048), puddle(0.8, 0.078), '#c02d19', '#ff7809', true)
    join(puddle(0.8, 0.078), puddle(0.47, 0.104), '#ff7e0d', '#ffdd31')
    lid(puddle(0.47, 0.104), radial(a, 2.014, 0.132), '#ffe030', '#fffee0')
    gem(radial(a, 2.14, 0.095, w * 0.32), 0.06, 0.024, 0.055, '#26142e', '#7d2d34') // floating cooled basalt islet
    pool(VX + 2 * cos(a), VZ + 2 * sin(a), 1.24)
  }
  // Terraced cooling caldera rim & recessed blazing molten cauldron at the summit.
  {
    const nRim = 18,
      calR = (r, y) => loop(nRim, (t, i) => radial(-1.085 + t, r + 0.03 * sin(i * 2.3), y))
    join(calR(0.55, H - 0.09), calR(0.5, H + 0.05), '#451f3d', '#b53d5e', true)
    join(calR(0.5, H + 0.05), calR(0.41, H + 0.02), '#ff6614', '#ffbb28', true)
    join(calR(0.41, H + 0.02), calR(0.25, H + 0.065), '#ff8010', '#ffe858')
    lid(calR(0.25, H + 0.065), radial(0, 0, H + 0.105), '#ffea60', '#fffce0')
    for (let i = 0; i < nRim; i++) {
      const a = -1.085 + (tau * i) / nRim
      let nearStream = false
      for (const k of streams.keys()) {
        const d = Math.atan2(sin(a - lip(k, 11)), cos(a - lip(k, 11)))
        if (Math.abs(d) < 0.14) nearStream = true
      }
      const cragH = nearStream ? 0.07 : 0.16 + 0.12 * randomAt(i + 31),
        r0 = 0.51 + 0.04 * randomAt(i + 9)
      const baseR = loop(5, u => radial(a + u * 0.001, r0 + 0.095 * cos(u), H - 0.06, 0.105 * sin(u)))
      const topR = loop(5, u => radial(a, r0 - 0.02 + 0.058 * cos(u), H + cragH, 0.062 * sin(u)))
      join(baseR, topR, nearStream ? '#82232c' : '#2c1836', nearStream ? '#ff6e1c' : '#a83c63', true)
      lid(topR, radial(a, r0 - 0.03, H + cragH + 0.045), nearStream ? '#ff8e24' : '#d45276', nearStream ? '#ffdf6a' : '#692c4d')
      // Warm magma bounce strip along the inner caldera wall facing the molten cauldron.
      const p0 = radial(a - 0.12, 0.45, H - 0.01),
        p1 = radial(a + 0.12, 0.45, H - 0.01)
      const q0 = radial(a - 0.1, 0.47, H + cragH * 0.75),
        q1 = radial(a + 0.1, 0.47, H + cragH * 0.75)
      quad(p0, p1, q1, q0, '#ff6812', '#ff8a1e', '#c2333e', '#94263b')
    }
    for (let i = 0; i < 4; i++) gem(radial(i * 1.6 + 0.4, 0.21, H + 0.095), 0.068, 0.028, 0.052, '#28142f', '#8c2934')
  }
  // Stepped hexagonal basalt buttress columns ringing clear pockets at the volcano foot.
  for (const [a, rOff, h, w, tilt] of [
    [-2.1, 0.06, 0.78, 0.22, 0.16],
    [-1.95, 0.14, 0.52, 0.19, 0.12],
    [-1.78, 0.18, 0.38, 0.17, 0.08],
    [-1.36, 0.08, 0.74, 0.21, 0.15],
    [-1.24, 0.15, 0.44, 0.18, 0.1],
    [-0.93, 0.1, 0.62, 0.19, 0.14],
    [-0.82, 0.16, 0.38, 0.16, 0.09],
    [0.58, 0.12, 0.66, 0.2, 0.14],
    [0.72, 0.16, 0.44, 0.17, 0.1],
    [1.26, 0.1, 0.72, 0.21, 0.14],
    [1.42, 0.15, 0.46, 0.18, 0.09],
    [1.78, 0.12, 0.68, 0.2, 0.14],
    [2.56, 0.1, 0.76, 0.22, 0.15],
    [2.74, 0.16, 0.48, 0.18, 0.1],
    [2.98, 0.12, 0.6, 0.19, 0.12],
    [3.64, 0.1, 0.7, 0.21, 0.14],
    [3.84, 0.16, 0.44, 0.18, 0.09],
  ]) {
    const rr = 1.82 + rOff,
      n = 6
    const bot = loop(n, u => radial(a, rr + w * cos(u), -0.045, w * sin(u)))
    const mid = loop(n, u => radial(a, rr - tilt * 0.4 + w * 0.86 * cos(u), h * 0.78, w * 0.86 * sin(u)))
    const top = loop(n, u => radial(a, rr - tilt + w * 0.64 * cos(u), h, w * 0.64 * sin(u)))
    basalt.column(bot, mid, top, a)
    lid(top, radial(a, rr - tilt, h + 0.04), '#cf5579', '#7d335a')
    // Subtle molten crevice sliver at the foot of front-facing buttresses.
    if (a > -2.2 && a < 1.0)
      rod(radial(a, rr + w * 0.52, 0.015, -w * 0.42), radial(a, rr + w * 0.52, 0.015, w * 0.42), 0.016, '#ff6614', 4, 0.014, '#ffcf48')
  }
  // Broken foot columns and little mineral nests on two projecting crust plates.
  function crystals(a, r, y, s) {
    for (let j = -1; j <= 1; j++) {
      const w = s * (j ? 0.076 : 0.095),
        h = s * (j ? 0.24 : 0.36),
        p = radial(a, r, y, j * 0.132 * s)
      const ring = (v, t) => loop(5, u => [p[0] + w * cos(u) + t * cos(a + 1.4 * j), p[1] + v, p[2] + w * sin(u) + t * sin(a + 1.4 * j)])
      const crown = ring(h * 0.64, h * 0.2),
        tip = radial(a, r + 0.064 * s, y + h, j * 0.21 * s)
      join(ring(0, 0), crown, '#075466', '#36ffdc', true)
      lid(crown, tip, '#34ddcf', '#e1fff0')
    }
  }
  for (const [a, y, s] of [
    [-1.68, 0.12, 1.1],
    [-1.51, 1.53, 0.82],
    [-0.22, 2.48, 1.05],
    [0.88, 0.74, 0.86],
    [2.72, 1.2, 1],
    [-2.64, 1.74, 1.1],
  ]) {
    const r = radius(y) + 0.085
    for (let j = -1; j <= 1; j++) {
      gem(radial(a, r, y + 0.07 * s, j * 0.22 * s), 0.27 * s, 0.16 * s, 0.25 * s, '#370f2b', j ? '#a53657' : '#dc4b61')
      if (y < 0.2) gem(radial(a, r + 0.02, 0.22, j * 0.28), 0.36, 0.36, 0.36, '#1c1228', '#732c55', -0.1)
    }
    crystals(a, r - 0.04, y + 0.17 * s, s)
    rod(radial(a, r + 0.23, y + 0.09 * s), radial(a, r + 0.29, y + 0.1 * s), 0.059 * s, bronze, 7, 0.043 * s, glint)
  }
  // Both viewing ports follow the rake of the slope. The mechanism faces the
  // original east steps. The lower north port still looks into the hot core.
  function port(a, y, w, h, mechanism) {
    const at = (x, v, d) => radial(a, radius(y + v) + d, y + v, x)
    const rim = (r, d) => loop(10, t => at(w * r * cos(t + tau / 20), h * r * sin(t + tau / 20), d))
    const disc = (x, v, d, r, c, n = 10) =>
      lid(
        loop(n, t => at(x + r * cos(t), v + r * sin(t), d)),
        at(x, v, d),
        c,
      )
    const boss = (x, v, d, r, c, cap = glint, n = 8) => {
      const circle = (R, D) => loop(n, t => at(x + R * cos(t), v + R * sin(t), D))
      join(circle(r, d - 0.034), circle(r * 0.88, d), c, cap, true)
      lid(circle(r * 0.88, d), at(x, v, d + 0.006), cap, c)
    }
    const bar = (x, y, u, v, d, r, c) => rod(at(x, y, d), at(u, v, d), r, c, 5, r, c)
    join(rim(1, 0.005), rim(1, 0.226), ink, bronze, true)
    join(rim(1, 0.226), rim(0.97, 0.258), bronze, glint, true)
    join(rim(0.97, 0.258), rim(0.86, 0.258), brass, '#ef8c31', true)
    join(rim(0.86, 0.258), rim(0.825, 0.183), bronze, '#552033', true)
    lid(rim(0.85, 0.183), at(0, 0, 0.183), mechanism ? '#39172a' : '#fd4718', mechanism ? '#9d361c' : '#ffed6b')
    for (let j = 0; j < 10; j++) {
      const t = ((j + 0.5) * tau) / 10
      boss(w * 0.92 * cos(t), h * 0.92 * sin(t), 0.273, 0.026, bronze, glint, 6)
    }
    if (!mechanism) {
      for (let j = -1; j <= 1; j++) gem(at(j * 0.15, -0.16, 0.204), 0.094, 0.19, 0.074, '#e54612', '#fffe9e', j * 0.042)
      return
    }
    function gear(x, y, r, n, d, c) {
      const ring = l => loop(n * 4, (t, i) => at(x + r * l(i) * cos(t), y + r * l(i) * sin(t), d))
      join(
        ring(() => 0.69),
        ring(i => (i % 4 < 2 ? 1 : 0.85)),
        bronze,
        c,
      )
      for (let j = 0; j < 5; j++) {
        const t = (j * tau) / 5
        bar(x, y, x + r * 0.73 * cos(t), y + r * 0.73 * sin(t), d, 0.015, c)
      }
      boss(x, y, d + 0.025, 0.051, bronze, glint)
    }
    gear(-0.192, 0.006, 0.232, 17, 0.196, '#e08131')
    gear(0.198, -0.18, 0.197, 14, 0.208, '#ffc76a')
    gear(0.17, 0.254, 0.126, 9, 0.207, '#db7841')
    bar(-0.23, -0.5, 0.25, 0.44, 0.239, 0.034, '#41212a')
    bar(-0.22, -0.5, 0.26, 0.44, 0.262, 0.012, brass)
    for (let i = 0; i < 5; i++) {
      const x = -0.288 + 0.092 * i,
        y = -0.355 + 0.183 * i
      const bowl = (s, h) => loop(9, t => at(x + s * cos(t), y + h, 0.284 + s * sin(t)))
      join(bowl(0.044, -0.057), bowl(0.137, 0.005), '#6d2930', '#eb9b54', true)
      join(bowl(0.137, 0.005), bowl(0.137, 0.019), brass, glint)
      gem(at(x, y + 0.052, 0.303), 0.093, 0.093, 0.093, '#ff4e00', '#ffbd0a')
      gem(at(x - 0.024, y + 0.086, 0.371), 0.023, 0.021, 0.015, '#ffdd64', '#fffbc8')
    }
    // Pressure gauge and enamel crank, with a raised ferrule and ribbed grip.
    const gx = 0.642,
      gy = 0.086
    rod(at(gx, gy, 0.005), at(gx, gy, 0.214), 0.2, bronze, 16, 0.204, brass)
    boss(gx, gy, 0.245, 0.206, bronze, glint, 16)
    disc(gx, gy, 0.253, 0.165, '#fff1b3', 18)
    for (let j = 0; j < 11; j++) {
      const t = -0.48 + j * 0.41
      bar(gx + 0.115 * cos(t), gy + 0.115 * sin(t), gx + 0.149 * cos(t), gy + 0.149 * sin(t), 0.257, 0.009, j < 3 ? '#e02125' : wine)
    }
    bar(gx - 0.038, gy - 0.02, gx + 0.1, gy + 0.078, 0.274, 0.012, '#f12b25')
    boss(gx, gy, 0.291, 0.03, wine, '#c31f25')
    const cy = -0.318
    rod(at(gx, cy, 0.02), at(gx, cy, 0.222), 0.216, '#093146', 10, 0.207, '#2cb7ae')
    boss(gx, cy, 0.253, 0.205, '#118a87', '#29b8a0', 10)
    for (let j = 0; j < 5; j++) boss(gx + 0.144 * cos((j * tau) / 5), cy + 0.144 * sin((j * tau) / 5), 0.266, 0.022, bronze, glint, 6)
    boss(gx, cy, 0.301, 0.097, bronze, glint)
    bar(gx, cy, gx + 0.188, cy - 0.112, 0.317, 0.034, brass)
    rod(at(gx + 0.188, cy - 0.112, 0.286), at(gx + 0.188, cy - 0.112, 0.512), 0.055, bronze)
    for (let i = 0; i < 6; i++)
      rod(at(gx + 0.188, cy - 0.112, 0.36 + i * 0.042), at(gx + 0.188, cy - 0.112, 0.4 + i * 0.042), 0.067, '#df5905', 9, 0.061, '#ffb01c')
    // Obsidian hatchling: three independent eyes and a pair of quartz feet.
    for (const s of [-1, 1]) gem(at(0.084 + s * 0.146, -0.459, 0.386), 0.055, 0.094, 0.064, '#147575', '#85ffe6', -0.024 * s)
    gem(at(0.084, -0.343, 0.405), 0.139, 0.143, 0.235, '#130e21', '#67356f', 0.012)
    gem(at(0.138, -0.259, 0.404), 0.088, 0.119, 0.095, '#331f3f', '#b85e99', 0.035)
    for (let i = -1; i <= 1; i++) {
      const u = 0.084 + 0.081 * i,
        v = -0.343 - 0.014 * i,
        depth = 0.559 - 0.011 * i
      rod(at(u, v, 0.459), at(u, v, depth - 0.002), 0.042, '#312040', 8, 0.04, '#24132c')
      disc(u, v, depth, 0.034, '#ffe651')
      disc(u - 0.004, v, depth + 0.004, 0.019, ink, 8)
      disc(u - 0.01, v + 0.012, depth + 0.007, 0.007, '#fff8ba', 5)
    }
  }
  port(-0.244, 1.395, 0.527, 0.628, true)
  port(tau / 4, 0.97, 0.49, 0.52, false)
  // Enamelled risers keep both original footprints and tread heights.
  for (const [x, z, d, w, h] of [[1.95, 0, 1.06, 1.56, 0.565], [2.62, -0.05, 0.5, 1.06, 0.29]]) {
    const front = x + d / 2
    slab(VX + x, 0.002, VZ + z, d + 0.12, 0.012, w + 0.12, '#190d20') // dark floor contact-shadow skirt
    slab(VX + x, 0, VZ + z, d - 0.052, h - 0.05, w - 0.05, '#5e2c50')
    slab(VX + x, h - 0.052, VZ + z, d, 0.052, w, '#a95171')
    for (let j = 0; j < 15; j++) {
      const q = VZ + z + ((j - 7) * (w - 0.08)) / 15
      slab(VX + x - 0.01, h, q, d - 0.049, 0.009, (w - 0.106) / 15, j % 2 ? '#753653' : '#692d50')
      slab(VX + front - 0.024, 0, q, 0.004, h - 0.049, 0.007, '#321727')
    }
    slab(VX + front - 0.01, h - 0.063, VZ + z, 0.045, 0.065, w, brass)
    slab(VX + front + 0.012, h - 0.018, VZ + z, 0.005, 0.009, w, glint, 0, true)
    for (const s of [-1, 1]) {
      const q = VZ + z + s * w * 0.274
      slab(VX + front - 0.017, h - 0.202, q, 0.032, 0.115, 0.253, '#281527')
      slab(VX + front, h - 0.192, q, 0.024, 0.096, 0.229, bronze)
      slab(VX + front + 0.014, h - 0.174, q, 0.016, 0.059, 0.191, '#ffbb39', 0, true)
      slab(VX + front + 0.023, h - 0.163, q, 0.005, 0.035, 0.161, '#fff5a1', 0, true)
      slab(VX + front - 0.022, h - 0.066, VZ + z + s * (w * 0.5 - 0.053), 0.082, 0.077, 0.104, '#ffd077')
      slab(VX + x, h - 0.062, VZ + z + s * (w * 0.5 + 0.008), d - 0.04, 0.048, 0.024, bronze) // beveled bronze side-rail trim
      slab(VX + x, h - 0.026, VZ + z + s * (w * 0.5 + 0.016), d - 0.08, 0.014, 0.012, brass)
    }
  }
  // Glowing obsidian, amber & jewel crystal clusters bursting out of carved rocky alcoves.
  function crystalAlcove(a, y, s, cLo, cMid, cHi) {
    const r = radius(y) + 0.03,
      pt = frame(VX + r * cos(a), y, VZ + r * sin(a), a)
    // Recessed dark obsidian pocket + overhanging basalt brow with warm magma bounce underneath.
    vPrism(pt, 0, 0, -0.06, 0.48 * s, 0.38 * s, 0.14 * s, '#11091a', '#21122e', '#2d183b', '#0c0612')
    vPrism(pt, 0, 0.2 * s, 0.09 * s, 0.56 * s, 0.11 * s, 0.28 * s, '#341b3c', '#7d335c', '#c44d74', '#ff6f1c')
    vPrism(pt, 0, -0.2 * s, 0.07 * s, 0.52 * s, 0.09 * s, 0.24 * s, '#241430', '#59284f', '#963b64', '#160c1f')
    for (const sx of [-1, 1]) vPrism(pt, sx * 0.25 * s, 0, 0.04 * s, 0.1 * s, 0.38 * s, 0.2 * s, '#291636', '#662d55', '#9b3f67', '#1a0d24')
    // Glowing molten seam inside the alcove cavity illuminating the overhang.
    vPrism(pt, 0, -0.12 * s, 0.02 * s, 0.32 * s, 0.04 * s, 0.06 * s, '#ff5e0c', '#ffdc58', '#fff8b0', '#ff4800')
    // Bursting multi-spire obsidian-ember and jewel crystal cluster.
    const spires = [
      [0, -0.08, 0.02, 0, 0.18, 0.34, 0.068],
      [-0.11, -0.1, 0.02, -0.24, 0.1, 0.26, 0.05],
      [0.12, -0.09, 0.02, 0.25, 0.12, 0.27, 0.052],
      [-0.05, -0.12, 0.04, -0.12, -0.04, 0.3, 0.044],
      [0.06, -0.11, 0.04, 0.16, -0.02, 0.28, 0.042],
    ]
    for (let i = 0; i < spires.length; i++) {
      const [u0, v0, w0, u1, v1, w1, rr] = spires[i]
      const obs = i === 1 || i === 4
      gemShard(
        pt(u0 * s, v0 * s, w0 * s),
        pt(u1 * s, v1 * s, w1 * s),
        rr * s,
        obs ? '#1b1029' : cLo,
        obs ? '#ff6e14' : cMid,
        obs ? '#fff078' : cHi,
        5,
      )
    }
  }
  crystalAlcove(-1.3, 1.08, 0.92, '#5d1b7d', '#d444b8', '#ffa8f2') // front-left amethyst & obsidian-ember alcove
  crystalAlcove(-0.88, 1.44, 0.86, '#085866', '#29e0cc', '#b8fff3') // front-center teal & obsidian-ember alcove
  crystalAlcove(0.68, 1.22, 0.88, '#a3162a', '#ff6d1c', '#ffe86e') // northeast ruby-amber alcove
  crystalAlcove(2.12, 1.32, 0.92, '#0b5e68', '#38f2d4', '#d6fff6') // northwest emerald-obsidian alcove
  // Tiny readable shelf stories: individually crafted fiery alien critters, glowing lava-core eggs,
  // faceted ember-gem prisms, volcanic rock-creature toys, and colorful miniature display placards.
  function critterMagmaPip(pt, u, v, w, sc = 1) {
    const o = (du, dv, dw) => pt(u + du * sc, v + dv * sc, w + dw * sc)
    gem(o(0, 0.078, 0), 0.064 * sc, 0.068 * sc, 0.06 * sc, '#d42c12', '#ffaa24', 0.008 * sc) // plump fiery tangerine body
    gem(o(0, 0.145, 0.006), 0.052 * sc, 0.046 * sc, 0.05 * sc, '#eb4614', '#ffc838', 0.006 * sc) // expressive round head
    for (const s of [-1, 1]) {
      gem(o(s * 0.036, 0.02, 0.018), 0.024 * sc, 0.02 * sc, 0.03 * sc, '#26142e', '#6a2d54') // stubby volcanic feet
      gem(o(s * 0.064, 0.082, 0.016), 0.02 * sc, 0.034 * sc, 0.02 * sc, '#c42812', '#ff8a1e', s * 0.012 * sc) // raised cheer arms
      rod(o(s * 0.028, 0.178, 0), o(s * 0.056, 0.225, -0.012), 0.014 * sc, '#1f122b', 5, 0.005 * sc, '#7a3562') // curved obsidian horns
      gem(o(s * 0.021, 0.152, 0.048), 0.015 * sc, 0.017 * sc, 0.01 * sc, '#0b7a85', '#64fff0') // bright turquoise-cyan eyes
      gem(o(s * 0.018, 0.157, 0.057), 0.005 * sc, 0.005 * sc, 0.004 * sc, '#ffffff', '#ffffff') // eye catchlights
      gem(o(s * 0.034, 0.134, 0.044), 0.008 * sc, 0.007 * sc, 0.006 * sc, '#ff477e', '#ff9ec2') // rosy cheek gems
    }
    gemShard(o(0, 0.185, -0.006), o(0, 0.262, -0.018), 0.02 * sc, '#ff4a08', '#ffae1a', '#fff9a6', 4) // blazing flame mohawk crest
    gemShard(o(-0.018, 0.18, -0.008), o(-0.032, 0.238, -0.024), 0.014 * sc, '#e6340c', '#ff8514', '#ffe666', 4)
    gemShard(o(0.018, 0.18, -0.008), o(0.032, 0.238, -0.024), 0.014 * sc, '#e6340c', '#ff8514', '#ffe666', 4)
    rod(o(0, 0.052, -0.048), o(0.038, 0.095, -0.095), 0.014 * sc, '#e63a10', 5, 0.007 * sc, '#ffd940') // curled ember tail
  }
  function critterCinderPuff(pt, u, v, w, sc = 1) {
    const o = (du, dv, dw) => pt(u + du * sc, v + dv * sc, w + dw * sc)
    gem(o(0, 0.076, 0), 0.066 * sc, 0.07 * sc, 0.062 * sc, '#0a6873', '#4ffce0', -0.006 * sc) // round teal-emerald crystal torso
    gem(o(0, 0.145, 0.004), 0.054 * sc, 0.046 * sc, 0.052 * sc, '#0d7f88', '#82fff0', -0.004 * sc) // cute sprite head
    for (const s of [-1, 1]) {
      gem(o(s * 0.034, 0.018, 0.014), 0.022 * sc, 0.018 * sc, 0.028 * sc, '#3b1a4a', '#9c3d7c') // plum stubby feet
      gem(o(s * 0.064, 0.152, -0.004), 0.034 * sc, 0.02 * sc, 0.016 * sc, '#691f6e', '#f268b8', s * 0.015 * sc) // floppy magenta ear-fins
      gem(o(s * 0.02, 0.15, 0.049), 0.015 * sc, 0.016 * sc, 0.009 * sc, '#ff9a14', '#fff278') // warm golden button eyes
      gem(o(s * 0.019, 0.15, 0.057), 0.008 * sc, 0.009 * sc, 0.005 * sc, '#1c1026', '#1c1026') // dark pupils
      gem(o(s * 0.015, 0.155, 0.061), 0.004 * sc, 0.004 * sc, 0.003 * sc, '#ffffff', '#ffffff') // catchlights
    }
    gemShard(o(0, 0.186, 0), o(0, 0.246, -0.008), 0.018 * sc, '#7a228c', '#f55ec4', '#ffd6f5', 4) // amethyst crown tuft
    gem(o(0, 0.078, 0.058), 0.026 * sc, 0.024 * sc, 0.024 * sc, '#ff5408', '#fff078') // hugged glowing ember pebble
  }
  function toyRockGolem(pt, u, v, w, sc = 1) {
    const o = (du, dv, dw) => pt(u + du * sc, v + dv * sc, w + dw * sc)
    vPrism(pt, u, v + 0.082 * sc, w, 0.124 * sc, 0.105 * sc, 0.092 * sc, '#211330', '#6e3578', '#9a4e9e', '#140b20') // boxy boulder torso
    vPrism(pt, u, v + 0.172 * sc, w + 0.004 * sc, 0.102 * sc, 0.078 * sc, 0.084 * sc, '#2a173d', '#85408f', '#b860b5', '#190e26') // faceted rock head
    // Glowing molten-orange diamond chest core & smiling crack (pure geometric, zero glyphs).
    gem(o(0, 0.085, 0.049), 0.024 * sc, 0.028 * sc, 0.012 * sc, '#ff5908', '#fff385')
    vPrism(pt, u, v + 0.148 * sc, w + 0.045 * sc, 0.046 * sc, 0.011 * sc, 0.008 * sc, '#ff6a0c', '#ffe55c', '#fff7a8', '#ff4800')
    for (const s of [-1, 1]) {
      vPrism(pt, u + s * 0.038 * sc, v + 0.022 * sc, w, 0.042 * sc, 0.044 * sc, 0.052 * sc, '#1a0f26', '#4d2559') // sturdy basalt boots
      vPrism(pt, u + s * 0.084 * sc, v + 0.082 * sc, w + 0.01 * sc, 0.036 * sc, 0.086 * sc, 0.046 * sc, '#261538', '#783982') // chunky rock arms
      gem(o(s * 0.024, 0.18, 0.045), 0.014 * sc, 0.015 * sc, 0.01 * sc, '#ffb814', '#ffff8c') // glowing lemon-yellow eyes
      gem(o(s * 0.024, 0.18, 0.053), 0.006 * sc, 0.006 * sc, 0.004 * sc, '#21102e', '#21102e')
      gemShard(o(s * 0.034, 0.208, -0.008), o(s * 0.05, 0.252, -0.018), 0.015 * sc, '#0a5f6b', '#3cf5d8', '#c8fff4', 4) // shoulder/brow crystal horns
    }
  }
  function lavaEgg(pt, u, v, w, sc = 1, shellLo = '#281433', shellHi = '#8f2b52') {
    const o = (du, dv, dw) => pt(u + du * sc, v + dv * sc, w + dw * sc)
    // Miniature 4-claw bronze nest cradle + cracked glowing lava-core collectible egg.
    rod(o(0, 0.008, 0), o(0, 0.028, 0), 0.054 * sc, bronze, 8, 0.062 * sc, brass)
    for (let k = 0; k < 4; k++) {
      const a = (k * tau) / 4 + 0.4
      rod(o(0.046 * cos(a), 0.024, 0.046 * sin(a)), o(0.058 * cos(a), 0.082, 0.058 * sin(a)), 0.011 * sc, bronze, 4, 0.006 * sc, glint)
    }
    gem(o(0, 0.095, 0), 0.056 * sc, 0.078 * sc, 0.056 * sc, '#ff4c06', '#fff385') // blazing molten inner egg core
    gem(o(0, 0.072, 0), 0.062 * sc, 0.048 * sc, 0.062 * sc, shellLo, shellHi) // cracked lower obsidian shell
    gem(o(0.008, 0.142, -0.005), 0.052 * sc, 0.04 * sc, 0.052 * sc, shellLo, shellHi, 0.008 * sc) // tilted upper shell cap
    for (let k = 0; k < 3; k++) {
      const a = (k - 1) * 0.75
      gem(o(0.052 * sin(a), 0.106, 0.052 * cos(a)), 0.016 * sc, 0.02 * sc, 0.014 * sc, '#ff7a0c', '#fff8a6') // glowing lava fissure beads
    }
  }
  function emberPrism(pt, u, v, w, sc, lo, mid, hi, tilt = 0) {
    const o = (du, dv, dw) => pt(u + du * sc, v + dv * sc, w + dw * sc)
    rod(o(0, 0.006, 0), o(0, 0.026, 0), 0.044 * sc, '#261833', 6, 0.038 * sc, bronze) // dark iron specimen base
    for (let k = 0; k < 3; k++) {
      const a = (k * tau) / 3 + 0.3
      rod(o(0.032 * cos(a), 0.024, 0.032 * sin(a)), o(0.038 * cos(a), 0.068, 0.038 * sin(a)), 0.008 * sc, brass, 4, 0.005 * sc, glint)
    }
    gemShard(o(0, 0.024, 0), o(tilt * 0.08, 0.225, 0.035), 0.046 * sc, lo, mid, hi, 6)
    gemShard(o(-0.035, 0.022, 0.01), o(-0.072 + tilt * 0.04, 0.138, 0.038), 0.026 * sc, lo, mid, hi, 5)
  }
  function miniPlacard(pt, u, v, w, bgLo, bgHi, emblemCol, kind = 0) {
    // Miniature brass-bezel tabletop enameled display placard with abstract geometric icon (zero lettering).
    vPrism(pt, u, v + 0.012, w, 0.11, 0.022, 0.065, '#261530', '#592c54', bronze, '#160b1f')
    const p = (du, dv, dw) => pt(u + du, v + 0.022 + dv, w + dw - dv * 0.35) // gentle backward easel tilt
    quad(p(-0.078, 0, 0.004), p(0.078, 0, 0.004), p(0.078, 0.116, 0.004), p(-0.078, 0.116, 0.004), bronze, brass, glint, brass)
    quad(p(-0.065, 0.012, 0.011), p(0.065, 0.012, 0.011), p(0.065, 0.104, 0.011), p(-0.065, 0.104, 0.011), bgLo, bgLo, bgHi, bgHi)
    if (kind === 0) {
      // geometric volcano peak emblem
      tri(p(-0.042, 0.022, 0.017), p(0.042, 0.022, 0.017), p(0, 0.088, 0.017), emblemCol, emblemCol, '#fff6b0')
      tri(p(-0.016, 0.056, 0.019), p(0.016, 0.056, 0.019), p(0, 0.092, 0.019), '#ff6614', '#ff6614', '#fff9c4')
    } else if (kind === 1) {
      // geometric faceted crystal diamond
      tri(p(-0.028, 0.058, 0.018), p(0.028, 0.058, 0.018), p(0, 0.095, 0.018), emblemCol, emblemCol, '#ffffff')
      tri(p(-0.028, 0.058, 0.018), p(0, 0.02, 0.018), p(0.028, 0.058, 0.018), shade(emblemCol, 0.65), emblemCol, emblemCol)
    } else {
      // geometric glowing egg & twin stars
      tri(p(-0.024, 0.03, 0.018), p(0.024, 0.03, 0.018), p(0, 0.086, 0.018), '#ff5e0c', '#ff9a1c', '#fff7a8')
      for (const sx of [-1, 1])
        tri(p(sx * 0.04, 0.068, 0.018), p(sx * 0.049, 0.055, 0.018), p(sx * 0.031, 0.055, 0.018), emblemCol, emblemCol, '#ffffff')
    }
  }
  // Carved stepped volcanic display ledges around the lava-rock base.
  function displayLedge(ox, oy, oz, a, w, d) {
    const pt = frame(ox, oy, oz, a)
    // Dark stepped obsidian corbel bracket + warm amber under-bounce + beveled plum deck + brass front lip.
    vPrism(pt, 0, -0.155, -0.04, w * 0.68, 0.15, d * 0.65, '#190e24', '#3a1f42', '#522a52', '#100818')
    vPrism(pt, 0, -0.065, 0.02, w * 0.88, 0.085, d * 0.88, '#261533', '#5e2c57', '#8f3f69', '#ff6b18')
    vPrism(pt, 0, -0.022, 0.05, w, 0.052, d, '#3b1e44', '#8a3d66', '#b5517a', '#ff8a24')
    vPrism(pt, 0, -0.008, 0.05 + d / 2 + 0.014, w + 0.03, 0.036, 0.028, bronze, brass, glint, bronze) // riveted brass front lip
    for (const sx of [-1, 0, 1]) gem(pt(sx * w * 0.38, -0.008, 0.05 + d / 2 + 0.03), 0.013, 0.013, 0.01, bronze, glint)
    return pt
  }
  // Ledge A (Front-Left foreground, between lava streams k=0 and k=28).
  {
    const a = -1.3,
      y = 0.42,
      r = radius(y) + 0.12
    const pt = displayLedge(VX + r * cos(a), y, VZ + r * sin(a), a, 0.64, 0.3)
    critterCinderPuff(pt, -0.15, 0.006, 0.05, 0.96)
    emberPrism(pt, 0.06, 0.006, 0.04, 0.95, '#9e122c', '#ff5c1a', '#ffeb6e', 0.22)
    miniPlacard(pt, 0.22, 0.006, 0.09, '#0c4f5c', '#29c7b8', '#ffe866', 1)
  }
  // Ledge B (Front-Center stage right between the two hero front lava flows k=0 and k=2).
  {
    const a = -0.88,
      y = 0.5,
      r = radius(y) + 0.12
    const pt = displayLedge(VX + r * cos(a), y, VZ + r * sin(a), a, 0.68, 0.3)
    critterMagmaPip(pt, -0.16, 0.006, 0.05, 1.0)
    lavaEgg(pt, 0.07, 0.006, 0.05, 1.02, '#261333', '#a12e58')
    miniPlacard(pt, 0.24, 0.006, 0.09, '#7d1838', '#e6495c', '#ffea70', 0)
  }
  // Ledge C (South Step-Cheek Curio Shelf hugging the south edge of the upper riser step).
  {
    const pt = displayLedge(19.06, 0.56, 21.14, -1.48, 0.76, 0.28)
    toyRockGolem(pt, -0.2, 0.006, 0.04, 0.98)
    lavaEgg(pt, 0.01, 0.006, 0.05, 0.9, '#1c112b', '#5e276b')
    emberPrism(pt, 0.17, 0.006, 0.04, 0.88, '#4f1875', '#c844d4', '#ffb8f5', -0.18)
    miniPlacard(pt, 0.3, 0.006, 0.08, '#421a5c', '#9c3fa6', '#ffdf66', 2)
  }
  // Ledge D (North-Flank Arrival Shelf beside the north viewing port).
  {
    const a = 1.95,
      y = 0.46,
      r = radius(y) + 0.12
    const pt = displayLedge(VX + r * cos(a), y, VZ + r * sin(a), a, 0.7, 0.3)
    critterMagmaPip(pt, -0.19, 0.006, 0.05, 0.92)
    toyRockGolem(pt, 0.01, 0.006, 0.04, 0.9)
    lavaEgg(pt, 0.19, 0.006, 0.05, 0.92, '#0d4a54', '#2eb5a8')
    miniPlacard(pt, 0.3, 0.006, 0.09, '#145c52', '#34d1a8', '#ffea70', 1)
  }
  // Ornate volcanic brass & wrought-iron observation lantern posts (strictly outside PL-E lift zone).
  function lanternPost(x, z, aim, h = 1.68) {
    const pt = frame(x, 0, z, aim),
      fy = Math.hypot(x - VX, z - VZ) < 3.4 ? 12.038 - FY : 0.004
    // Dark floor contact shadow apron + stepped octagonal basalt plinth + bronze bolted collar.
    const base = (r, y) => loop(8, t => pt(r * sin(t), y, r * cos(t)))
    lid(base(0.3, fy), pt(0, fy + 0.002, 0), '#1a0d22', '#13081a')
    join(base(0.22, 12.034 - FY), base(0.19, 0.18), '#21122e', '#4d2650', true)
    join(base(0.19, 0.18), base(0.14, 0.28), '#522952', '#9c4068', true)
    lid(base(0.14, 0.28), pt(0, 0.3, 0), '#b84d72', wine)
    rod(pt(0, 0.27, 0), pt(0, 0.35, 0), 0.125, bronze, 8, 0.105, brass)
    // Tapered fluted volcanic iron shaft with ornate brass waist collar & diamond spire finial.
    rod(pt(0, 0.34, 0), pt(0, h, 0), 0.064, '#261834', 7, 0.044, '#52325c')
    rod(pt(0, h * 0.54, 0), pt(0, h * 0.59, 0), 0.078, bronze, 8, 0.078, glint)
    rod(pt(0, h - 0.04, 0), pt(0, h + 0.04, 0), 0.066, bronze, 8, 0.056, glint)
    gemShard(pt(0, h + 0.03, 0), pt(0, h + 0.24, 0), 0.048, bronze, brass, glint, 6)
    // Curved wrought-iron & brass scroll bracket arm + suspended octagonal brass-cage volcanic lantern.
    const arm = [pt(0, h - 0.1, 0.02), pt(0, h + 0.04, 0.16), pt(0, h + 0.08, 0.3), pt(0, h - 0.02, 0.38)]
    for (let i = 0; i < arm.length - 1; i++) rod(arm[i], arm[i + 1], 0.024, i === 1 ? brass : bronze, 5, 0.02, glint)
    rod(pt(0, h - 0.32, 0.03), pt(0, h - 0.02, 0.24), 0.016, bronze, 4, 0.014, brass) // diagonal scroll brace
    rod(pt(0, h - 0.02, 0.38), pt(0, h - 0.13, 0.38), 0.012, brass, 5, 0.012, glint) // hanger chain link
    // Suspended brass-cage lantern housing a blazing faceted amber-gold ember crystal core.
    const ly = h - 0.33,
      lw = 0.38
    rod(pt(0, ly + 0.15, lw), pt(0, ly + 0.2, lw), 0.125, bronze, 8, 0.032, glint) // domed bronze lantern hood
    rod(pt(0, ly + 0.13, lw), pt(0, ly + 0.155, lw), 0.136, brass, 8, 0.13, glint) // upper brass gallery rim
    rod(pt(0, ly - 0.09, lw), pt(0, ly - 0.06, lw), 0.11, bronze, 8, 0.122, brass) // lower brass saucer
    gemShard(pt(0, ly - 0.08, lw), pt(0, ly - 0.18, lw), 0.036, bronze, brass, glint, 6) // bottom pendant drop
    gemShard(pt(0, ly - 0.06, lw), pt(0, ly + 0.14, lw), 0.088, '#ff5a08', '#ffb81c', '#fff8b0', 6) // blazing amber crystal core
    for (let k = 0; k < 4; k++) {
      // 4 vertical brass lantern cage mullions
      const a = (k * tau) / 4 + 0.4
      rod(
        pt(0.105 * sin(a), ly - 0.06, lw + 0.105 * cos(a)),
        pt(0.118 * sin(a), ly + 0.14, lw + 0.118 * cos(a)),
        0.012,
        bronze,
        4,
        0.011,
        glint,
      )
    }
  }
  lanternPost(VX + 2.38 * cos(-1.74), VZ + 2.38 * sin(-1.74), -0.35, 1.72) // south-left flank (frames left silhouette of artEmberPeak)
  lanternPost(VX + 2.38 * cos(-2.45), VZ + 2.38 * sin(-2.45), 0.7, 1.68) // west-southwest plaza flank
  lanternPost(16.15, 26.05, 0.15, 1.74) // west curb of lava path north of Ember Peak sign
  lanternPost(15.55, 28.45, 0.05, 1.74) // west curb of lava path bend (visible right of artEmberPeak)
  // A spray opens out before the plume curls back. The amber tails and crisp
  // bi-pyramidal ember crystals read sharply against the purple coffered ceiling.
  for (let j = 0; j < 3; j++)
    put('post', VX, FY + H + 0.012 + j * 0.035, VZ, 0.48 - j * 0.114, 0.054, 0.48 - j * 0.114, [LAVA, HOT, CORE][j], 0, 0, 0, true)
  for (let j = 0; j < 12; j++) {
    const a = -1.05 + (j * tau) / 12 + 0.14 * sin(j * 3),
      r0 = 0.34 + 0.1 * randomAt(j + 17),
      r1 = 0.82 + 0.44 * randomAt(j + 29)
    const y0 = H + 0.16 + 0.12 * randomAt(j + 3),
      y1 = H + 0.56 + 0.46 * randomAt(j + 7)
    gemShard(radial(a, r0, y0), radial(a, r1, y1), 0.078 + 0.036 * randomAt(j + 5), '#e0330a', '#ff9a14', '#fff7a0', 5)
  }
  for (let j = 0; j < 19; j++) {
    const a = j * 2.4,
      r = 0.25 + randomAt(j + 44) * 0.92,
      y = H + 0.2 + 0.62 * randomAt(91 + j),
      s = 0.047 + 0.061 * randomAt(8 + j)
    const tip = radial(a, r, y),
      tail = radial(a, r * 0.64, y - 0.22)
    rod(tail, tip, 0.008, '#ffef54', 5, s, '#ff9914')
    gem(tip, s * 1.2, s, s * 1.2, '#ff5204', '#fff649', 0.042 * cos(a))
  }
  for (let j = 0; j < 33; j++) {
    const r = 0.012 + 0.016 * randomAt(48 + j)
    gem(radial(j * 2.1, 0.51 + 0.89 * randomAt(j + 8), H + 0.12 + 1.28 * randomAt(j + 39)), r, r * 1.7, r, '#ff7405', '#fff49b')
  }
  for (let j = 0; j < 11; j++) {
    const y = H + 0.27 + j * 0.33,
      r = 0.21 + 0.054 * j,
      a = 1.51 * j
    for (let k = 0; k < 3; k++) {
      const p = radial(a, r * 0.46, y + 0.082 * k, r * 0.47 * (k - 1))
      gem(p, r, r * 0.79, r * 0.85, j < 4 ? '#ff8628' : '#f5876e', k === 0 ? '#ffe5b0' : j < 4 ? '#ffd4d0' : '#d9a5e6', 0.11 * cos(a))
    }
  }
  // Bevelled peach flags with baked contact shadows at the foot, steps and plinths,
  // plus vivid amber spill under the outlets.
  const floorY = 12.034 - FY
  const tile = (x, z, y = 0) => [x, floorY + y, z]
  function ground(x, z) {
    const r = Math.hypot(x - VX, z - VZ)
    let c = mix('#3c1830', '#dc977c', T.MathUtils.smoothstep(r, 1.82, 2.88))
    if (r < 2.02) c = shade(c, 0.72)
    for (const k of streams.keys()) {
      const a = lip(k, 0),
        d = Math.hypot(x - VX - 2.16 * cos(a), z - VZ - 2.16 * sin(a))
      if (d < 0.88) c = mix(c, '#ffb944', 0.9 * (1 - d / 0.88))
    }
    if (x > 18.58 && x < 20.18 && Math.abs(z - VZ) < 0.96) c = shade(c, 0.54)
    if (Math.hypot(x - (VX + 2.38 * cos(-1.74)), z - (VZ + 2.38 * sin(-1.74))) < 0.48) c = shade(c, 0.66)
    return c
  }
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 8; j++) {
      const x = 14.978 + i * 0.904,
        z = 16.83 + j * 0.94,
        u = x + 0.898,
        v = z + 0.935
      const pts = [[x, z], [u, z], [u, v], [x, v]],
        mid = tile(x + 0.45, z + 0.47, 0.003)
      for (let k = 0; k < 4; k++) {
        const a = pts[k],
          b = pts[(k + 1) % 4]
        tri(tile(...a), tile(...b), mid, ground(...a), ground(...b), ground(mid[0], mid[2]))
      }
      quad(tile(x, z), tile(u, z), tile(u, z + 0.012, 0.001), tile(x, z + 0.012, 0.001), '#764352', '#91555a', '#ffc680', '#e9ab82')
    }
  for (const r of [2.613, 2.665]) {
    let a
    for (let j = 0; j <= 36; j++) {
      const t = -2.52 + j * 0.098,
        b = [radial(t, r, floorY + 0.006), radial(t, r + 0.018, floorY + 0.006)]
      if (a) quad(...a, b[1], b[0], bronze, glint, brass, bronze)
      a = b
    }
  }
  basalt.finish()
  finish()
  {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(HX, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(HR, 3))
    g.setIndex(HI)
    const m = new T.Mesh(
      g,
      new T.MeshBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide}),
    )
    m.name = 'Ember Peak · river heat halo'
    m.position.y = FY
    add('volcano2', m)
  }
  // The suspended twin rails, coffers and lamps hide with the roof on plan
  // cutaways. Everything hangs overhead, including the little loading tower.
  {
    const {quad, tri, loop, join, rod, gem, finish} = enamel('Ember Peak · ore tram', 'roof')
    // The ceiling over the spring is drawn by building/spring-ceiling.mjs.
    const track = (a, up = 0, out = 0) => {
      const u = (7.7 + out) * sin(a),
        v = (7.7 + out) * cos(a) - 3.1
      return [VX + 0.503 * u - 0.864 * v, 5.58 + up, VZ + 0.864 * u + 0.503 * v]
    }
    for (const h of [-0.145, 0.145]) {
      const rings = Array.from({length: 33}, (_, i) => loop(6, t => track((i - 16) * 0.074, h + 0.041 * cos(t), 0.047 * sin(t))))
      for (let i = 1; i < rings.length; i++) join(rings[i - 1], rings[i], bronze, '#e28343', true)
      for (let j = -16; j < 16; j++) rod(track(0.074 * j, h - 0.027, -0.033), track(0.074 * (j + 1), h - 0.027, -0.033), 0.011, glint, 3)
    }
    for (let j = -16; j <= 16; j += 2) {
      const t = j * 0.074
      rod(track(t, -0.155), track(t, 0.155), 0.023, brass)
      if (j % 4) continue
      for (const s of [-1, 1]) rod(track(t + s * 0.042, 0.155), track(t, 0.917), 0.024, brass)
      rod(track(t, 0.92), track(t, 1.93), 0.031, '#8e5260')
      rod(track(t, 0.058, 0.064), track(t, 0.058, -0.085), 0.154, bronze, 10, 0.151, brass)
      rod(track(t, 0.058, -0.09), track(t, 0.058, -0.127), 0.093, ink, 8, 0.065, glint)
    }
    for (const a of [-0.91, -0.544, 0.36, 0.785, 1.136]) {
      const tip = a > 1 ? 0.69 : 0
      const cart = (u, v, d) => track(a + (u * cos(tip) + v * sin(tip)) / 7.7, v * cos(tip) - u * sin(tip), d - 0.118)
      const corners = (w, v, d) => [cart(-w, v, d), cart(w, v, d), cart(w, v, -d), cart(-w, v, -d)]
      join(corners(0.346, -0.208, 0.192), corners(0.48, 0.196, 0.247), '#0c505c', '#37c3af', true)
      join(corners(0.5, 0.187, 0.263), corners(0.5, 0.241, 0.263), '#387c86', '#a2f8d3', true)
      for (let i = 0; i < 6; i++)
        gem(cart(((i % 3) - 1) * 0.235, 0.249 + randomAt(i) * 0.08, (i > 2 ? 1 : -1) * 0.075), 0.17, 0.161, 0.156, '#ff3a00', '#ffdb38')
      for (const s of [-1, 1]) {
        rod(cart(s * 0.264, -0.195, -0.17), cart(s * 0.264, -0.195, -0.226), 0.072, ink, 7, 0.05, brass)
        tri(cart(0.038 * s, 0.115, -0.251), cart(-0.132 * s, -0.084, -0.251), cart(0.113 * s, -0.084, -0.251), glint, brass, '#ffbb34')
      }
    }
    // Tower hopper and diagonal ties underneath the tipping skip.
    for (const s of [-1, 1]) {
      rod(track(1.157 + s * 0.058, -2.07), track(1.157 + s * 0.058, 0.355), 0.066, '#8c425c', 5)
      for (let i = 0; i < 2; i++) rod(track(1.157 + s * 0.056, -2.04 + i * 0.56), track(1.157 - s * 0.056, -1.48 + i * 0.56), 0.029, brass)
    }
    for (const v of [-2.03, -0.9]) rod(track(1.08, v), track(1.231, v), 0.139, wine, 6, 0.139, '#d86273')
    for (let i = 0; i < 5; i++) gem(track(1.17 + 0.006 * i, -0.386 - 0.097 * i, -0.106), 0.086, 0.091, 0.081, '#ff5500', '#fff02e')
    for (const item of ctx.D.items) {
      if (item.l !== '2' || item.k !== 'root') continue
      const [x, z] = item.b,
        a = Math.atan2(z + 0.18 - 28, x + 0.18)
      const p = (u, y) => [x + 0.18 + u * cos(a), y, z + 0.18 + u * sin(a)]
      rod(p(0, 5.8), p(0, 7.38), 0.122, '#563052', 7)
      rod(p(0, 5.94), p(0, 6.08), 0.168, bronze, 7, 0.206, glint)
      for (const s of [-1, 1]) {
        rod(p(0, 6.06), p(s * 1.38, 7.36), 0.068, '#753f5c')
        rod(p(0, 4.84), p(s * 0.829, 4.81), 0.042, brass)
        rod(p(0, 4.42), p(s * 0.65, 4.82), 0.025, bronze)
        rod(p(s * 0.81, 4.81), p(s * 0.81, 4.56), 0.028, brass)
        rod(p(s * 0.81, 4.56), p(s * 0.81, 4.21), 0.079, bronze, 8, 0.271, '#773851')
        rod(p(s * 0.81, 4.21), p(s * 0.81, 4.18), 0.247, '#ff8b38', 8, 0.235, '#fff1ab')
      }
    }
    finish()
  }
  // Fine openwork on the inner edge of the gold lane, clear of the Spring
  // landing. The floating observatory gets small windows and hanging jewels.
  {
    const {rod, gem, tri, finish} = enamel('Ember Peak · lookout')
    const guard = (a, y) => [14.289 * cos(a), y, 28 + 14.289 * sin(a)]
    for (let j = 0; j < 31; j++) {
      const t = -1.275 + j * 0.061
      rod(guard(t, 1), guard(t + 0.061, 1), 0.038, bronze, 6, 0.038, glint)
      for (const s of [-1, 1]) {
        rod(guard(t, 0.0), guard(t + s * 0.012, 0.57), 0.024, bronze)
        rod(guard(t + s * 0.012, 0.57), guard(t + s * 0.0305, 0.967), 0.024, brass)
      }
      gem(guard(t, 0.59), 0.068, 0.147, 0.069, bronze, glint)
    }
    for (let j = 0; j < 22; j++) {
      const a = (tau * j) / 22,
        y = 15.41 + 0.56 * sin(3 * a) - FY
      const p = (r, v, t = 0) => [r * cos(a) - t * sin(a), y + v, 28 + r * sin(a) + t * cos(a)]
      rod(p(6.671, 0.813), p(6.671, 1.366), 0.126, '#ffb24b', 6, 0.112, '#fff4a7')
      tri(p(6.777, 1.36, -0.104), p(6.777, 1.36, 0.104), p(6.777, 1.49), '#ffe78c')
      rod(p(7.413, 0.226), p(7.413, 0.649), 0.032, brass)
      const t = a + tau / 22
      rod(p(7.413, 0.645), [7.413 * cos(t), 15.41 + 0.56 * sin(3 * t) - FY + 0.645, 28 + 7.413 * sin(t)], 0.035, brass)
      if (j % 2 === 0) gem(p(6.66, -0.87), 0.173, 0.352, 0.187, '#ff8316', '#ffe048')
    }
    finish()
  }
}

export function buildEmberPeak() {
  const {group} = ctx
  group('volcano2')
  buildLavaCube()
  const puffs = buildLavaPath()
  buildVolcano()
  buildBramblepopTrail()
  group('volcano2')

  // ================= NIGHT =================
  group('night2')
  pool(CX, CZ, 2.8, '255,120,40')
  pool(CX + 1.5, CZ - 1.0, 1.6, '255,170,60')
  light(CX, FY + BY + 2.0, CZ, 9.5, 8.5, '#ff8830')
  {
    const [fx, fz] = loc(0, 1.35)
    light(fx, FY + BY + 0.75, fz, 5.0, 4.8, '#ff9a4a')
  }
  column(tx, FY + BY + 1.25, tz, 0.48, 0.18, 2.8, 0.18, '#ff8e38')
  for (const [x, z] of [[22.9, 32.9], [19.4, 31.5], [17.1, 28.8], [17.3, 25.9]])
    pool(x, z, 1.7, '255,110,40')
  light(22.6, FY + 0.7, 32.8, 3.5, 5)
  light(17.1, FY + 0.9, 28.5, 4.5, 6)
  light(17.4, FY + 0.9, 25.6, 3.5, 4.5)
  for (const [x, z] of puffs) pool(x, z, 0.8, '255,150,90')
  pool(VX, VZ, 3.4, '255,100,35')
  pool(VX, VZ + 2.1, 1.4, '255,170,60')
  pool(18.1, 20.4, 1.35, '255,155,55') // warm glow across front volcanic display ledges
  for (const [lx, lz] of [
    [VX + 2.38 * cos(-1.74), VZ + 2.38 * sin(-1.74)],
    [VX + 2.38 * cos(-2.45), VZ + 2.38 * sin(-2.45)],
    [16.15, 26.05],
    [15.55, 28.45],
  ])
    pool(lx, lz, 1.15, '255,175,75')
  light(VX, FY + H + 0.5, VZ, 10, 9)
  light(VX, FY + 1.0, VZ + 2.0, 4.5, 4)
  light(VX + 2.1, FY + 1.1, VZ, 3, 4)
  light(VX + 2.2 * cos(-1.74), FY + 1.5, VZ + 2.2 * sin(-1.74), 3.2, 4.5, '#ffab48')
  light(16.15, FY + 1.5, 26.05, 2.8, 4.2, '#ffab48')
  column(VX, FY + H, VZ, 0.55, 0.2, 3.4, 0.13)
  pool(17.6, 36.0, 1.4, '160,200,255', FY + 0.02) // the Bramblepop trail catches a little moonlight-cool fill
}
