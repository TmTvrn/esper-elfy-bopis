// The Tanglefin landed in the freight basin, and the Lantern Skiff, the second airship.
import {pose, HE, limb, taper, ramp, K, surf, addTube, flush, nightRim, q_, enamel} from './tanglefin-kit.mjs'
import {hull} from './tanglefin-hull.mjs'
import {smoothstep, tau} from '../core/math.mjs'
import {cos, sin, V, ctx} from '../core/scene-context.mjs'
import * as T from 'three'
import {randomAt} from '../core/random.mjs'
import {crawl, PINKS, crate, glowTex} from './tanglefin-cargo.mjs'
import {ANCHOR} from '../core/anchors.mjs'

// ---- pose 2: water-landed in the freight basin --------------------------------------------------
export function water() {
  const [wx, wy, wz] = ANCHOR.water,
    yaw = -Math.PI / 2
  // Basin nominal surface WY = -0.60, deep water = -0.58, hull-shade disc under (-132, 96) tops at -0.475.
  // Hull centre at wy + 3.0 = +2.40 seats main hull bottom at -2.50 (1.90 m draft below WY), keeps lower portholes dry
  // (centres +0.40, rims -0.02), and lets the side fins (finDroop 0.10) skim the waterline as buoyant stabilisers.
  const hullY = wy + 3.0,
    surfTop = wy + 0.125
  const P = pose('tanglefinWater', [wx, hullY, wz], yaw, 0, 0.015)
  hull(P, {finDroop: 0.1, steam: true, look: [1, -0.5, -0.3]})
  // Ground/water envelope for crawling tentacles: south quay (z <= 80, y 0.02), working pontoon (x -141.5..-120.5, z 82.2..84.8, y 0.10), water (-0.48)
  const g = (x, z) => {
    const q = 1 - smoothstep(79.6, 80.6, z)
    const p =
      smoothstep(-142.2, -141.2, x) * (1 - smoothstep(-120.8, -119.8, x)) * smoothstep(81.7, 82.4, z) * (1 - smoothstep(84.5, 85.2, z))
    return -0.48 + q * (0.02 - -0.48) + (1 - q) * p * (0.1 - -0.48)
  }
  // Waterline displacement collar + low-poly contact ripple rings hugging the exact hull cross-section at surfTop (-0.475).
  {
    const yw = surfTop - hullY,
      ells = [...HE, {c: [-2.5, -2.9, 0], r: [9, 2.8, 5.3]}],
      N = 44
    const ringY = (x, z) => {
      const u = Math.hypot((x - wx) / 16.12, (z - wz) / 10.4)
      const t = smoothstep(0.99, 1.08, u)
      return (surfTop + 0.01) * (1 - t) + (wy + 0.03) * t
    }
    const basePts = []
    for (let i = 0; i < N; i++) {
      const a = (i / N) * tau,
        dx = cos(a),
        dz = sin(a)
      let best = 0
      for (const {c, r} of ells) {
        const f2 = 1 - ((yw - c[1]) / r[1]) ** 2
        if (f2 <= 0) continue
        const ox = -1.5 - c[0],
          A = (dx / r[0]) ** 2 + (dz / r[2]) ** 2,
          B = (2 * ox * dx) / r[0] ** 2,
          C = (ox / r[0]) ** 2 - f2
        const disc = B * B - 4 * A * C
        if (disc > 0) best = Math.max(best, (-B + Math.sqrt(disc)) / (2 * A))
      }
      const lx = -1.5 + best * dx,
        lz = best * dz
      basePts.push([wx + lz, wz - lx])
    }
    const nrm = basePts.map((p, i) => {
      const a = basePts[(i + N - 1) % N],
        b = basePts[(i + 1) % N],
        tx = b[0] - a[0],
        tz = b[1] - a[1],
        l = Math.hypot(tx, tz) || 1
      let nx = tz / l,
        nz = -tx / l
      if (nx * (p[0] - wx) + nz * (p[1] - (wz + 1.5)) < 0) {
        nx = -nx
        nz = -nz
      }
      return [nx, nz]
    })
    const addStrip = (grp, rings, mat, name, zMin = -999) => {
      const pos = [],
        col = [],
        idx = [],
        R = rings.length
      for (let i = 0; i < N; i++)
        for (let j = 0; j < R; j++) {
          const {off, yfn, c} = rings[j],
            m = 1 + 0.05 * sin((i / N) * tau * 5 + j)
          const x = basePts[i][0] + nrm[i][0] * off * m,
            z = basePts[i][1] + nrm[i][1] * off * m,
            y = yfn(x, z)
          const v = V(x, y, z)
          pos.push(v.x, v.y, v.z)
          col.push(c.r, c.g, c.b)
        }
      for (let i = 0; i < N; i++) {
        const ni = (i + 1) % N
        if (basePts[i][1] + nrm[i][1] * rings[R - 1].off < zMin || basePts[ni][1] + nrm[ni][1] * rings[R - 1].off < zMin) continue
        for (let j = 0; j < R - 1; j++) {
          const a = i * R + j,
            b = ni * R + j,
            c = i * R + j + 1,
            d = ni * R + j + 1
          idx.push(a, c, b, b, c, d)
        }
      }
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
      geo.setIndex(idx)
      geo.computeVertexNormals()
      const mesh = new T.Mesh(geo, mat)
      mesh.name = name
      grp.add(mesh)
    }
    const wg = ctx.group(P.name)
    // 1) Low-poly beveled displacement collar: bright foam meniscus cresting at -0.40 and tapering smoothly into the basin
    addStrip(
      wg,
      [
        {off: -0.3, yfn: () => surfTop + 0.12, c: new T.Color('#f4fffc')},
        {off: 0.16, yfn: () => surfTop + 0.075, c: new T.Color('#e6fcf7')},
        {off: 0.68, yfn: (x, z) => ringY(x, z) + 0.004, c: new T.Color('#b8f0e6')},
        {off: 1.25, yfn: () => wy + 0.01, c: new T.Color('#5ec4bc')},
      ],
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.35,
        metalness: 0.04,
        emissive: '#0d4245',
        emissiveIntensity: 0.35,
        side: T.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
      }),
      'waterCollar',
    )
    // 2) Subtle flat waterline contact ripple rings right at basin surface (+0.01 m, zero z-fighting), broken at the pontoon
    const ripMat = op =>
      new T.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: op,
        depthWrite: false,
        side: T.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -5,
        polygonOffsetUnits: -5,
      })
    addStrip(
      wg,
      [{off: 1.15, yfn: ringY, c: new T.Color('#e4fcf7')}, {off: 1.55, yfn: ringY, c: new T.Color('#a6e8df')}],
      ripMat(0.78),
      'waterRippleInner',
      85.1,
    )
    addStrip(
      wg,
      [{off: 2.05, yfn: ringY, c: new T.Color('#c8f6ee')}, {off: 2.38, yfn: ringY, c: new T.Color('#86d8d0')}],
      ripMat(0.52),
      'waterRippleOuter',
      85.2,
    )
    // 3) Small contact rings where the outer bow tentacles touch open water flanking the pontoon
    const bowRip = new T.MeshBasicMaterial({
      color: '#d8faf2',
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -5,
      polygonOffsetUnits: -5,
    })
    for (const [rx, rz, r0, r1] of [[wx - 4.5, 86.6, 0.9, 1.2], [wx + 4.2, 86.6, 0.85, 1.15]]) {
      const m = new T.Mesh(new T.RingGeometry(r0, r1, 16), bowRip)
      m.rotation.x = -Math.PI / 2
      m.position.copy(V(rx, ringY(rx, rz), rz))
      m.name = 'bowRipple'
      wg.add(m)
    }
  }
  // front mass spilling over the pontoon & quay edge, curled on the water
  const mouth = (rr, ang) => P.W([11.4 + rr * sin(0.3) * cos(ang), -1.3 + rr * cos(0.3) * cos(ang), rr * sin(ang)])
  for (let i = 0; i < 17; i++) {
    const r = mouth(0.4 + randomAt(i + 9) * 2.8, i * 2.4)
    limb(
      P.M,
      crawl(r, {
        az: yaw + (randomAt(i) - 0.5) * 1.5,
        L: 11 + randomAt(i + 3) * 10,
        th0: 0.15 + randomAt(i + 5) * 0.3,
        th1: 0.8,
        curl: 2,
        wob: 0.45,
        ph: i * 1.7,
        rad: 0.46 - 0.1 * randomAt(i + 2),
        g,
        lay: true,
        planCurl: (randomAt(i + 8) > 0.5 ? 1 : -1) * (4.2 + randomAt(i) * 1.6),
        turn: (randomAt(i + 11) - 0.5) * 0.5,
        n: 46,
        u0: 0.6,
      }),
      taper(0.46 - 0.1 * randomAt(i + 2), 0.9),
      ramp(PINKS[i % 4][0], PINKS[i % 4][1], 1.3),
    )
  }
  // aft tentacles floating, a little lilac
  for (let i = 0; i < 6; i++) {
    const r = P.W([-13.3, -1 + randomAt(i) * 1.2, (randomAt(i + 4) - 0.5) * 3.2])
    limb(
      P.M,
      crawl(r, {
        az: yaw + Math.PI + (randomAt(i + 1) - 0.5) * 1.1,
        L: 7 + randomAt(i + 6) * 6,
        th0: 0.2,
        th1: 0.7,
        curl: 2,
        wob: 0.4,
        ph: i,
        rad: 0.3,
        g,
        lay: true,
        planCurl: (i % 2 ? 1 : -1) * 5,
        n: 28,
      }),
      taper(0.3, 0.9),
      ramp(i % 2 ? K.lilac : K.pink2, i % 2 ? '#f0c0ee' : K.pink3, 1.3),
    )
  }
  // two gangway tentacles from the port hatches to clear slots on the east quay (avoiding piles at 84.5/87.5/96.5/99.5 & bollards at 89/95/101)
  for (const [k, [lx, qx, qz]] of [[7, -114.6, 86.2], [-1.5, -114.6, 98.0]].entries()) {
    const zs = surf(lx, -0.9).z,
      hp = P.W([lx, -0.9, zs + 0.2]),
      h2 = P.W([lx, -0.9, zs + 1.2]),
      tgt = [qx, 0.22, qz]
    P.put('post', [lx, -0.9, zs], [1.35, 0.5, 1.35], K.brassD, [Math.PI / 2, 0, 0])
    P.put('post', [lx, -0.9, zs + 0.15], [1.05, 0.5, 1.05], K.dark, [Math.PI / 2, 0, 0])
    const mid = [(h2[0] + tgt[0]) / 2, 1.08 - 0.12 * k, (h2[2] + tgt[2]) / 2]
    const pts = [
      hp,
      h2,
      [h2[0] + 1.8, h2[1] - 0.05, h2[2] - 0.2 * (k ? -1 : 1)],
      mid,
      [tgt[0] - 1.6, 0.56, tgt[2] + 0.1],
      tgt,
      [tgt[0] + 1.4, 0.12, tgt[2] - 0.08],
    ]
    addTube(P.M, pts, s => 0.95 * (1 - 0.35 * s), ramp(K.pink3, K.pink, 1), {flat: 0.5, seg: 10})
    for (const off of [-0.9, 0.9]) {
      const r = pts.map(p => [p[0], p[1] + 1.05, p[2] + off * 0.9])
      addTube(
        P.M,
        r.slice(1, 6),
        () => 0.07,
        () => new T.Color(K.brass),
        {seg: 5},
      )
      for (const i of [1, 2, 3, 5]) {
        ctx.beam([pts[i][0], pts[i][1] + 0.4, pts[i][2] + off * 0.9], r[i], 0.07, K.brassD)
      }
    }
  }
  // pallets waiting on the south quay beside the hull's reach (seated flush at y 0.01, clear of basin.mjs tugger, planters and bollards)
  crate([-124.8, 1.43, 78.2], 0.15, [2.6, 2, 2], '#e08a3e')
  crate([-121.6, 1.43, 77.6], -0.08, [2.4, 2, 2], '#3d8f9e')
  crate([-121.6, 3.86, 77.6], 0.14, [2.1, 1.8, 1.8], '#8a5aa8')
  flush(P)
  const n = ctx.group('nightTanglefin')
  nightRim(P, n)
  const spr = new T.SpriteMaterial({map: glowTex(), blending: T.AdditiveBlending, transparent: true, depthWrite: false})
  for (const [x, y, s] of [[-5, 1.6, 6], [-0.6, 0.9, 7], [4, 0.3, 6]])
    for (const side of [-1, 1]) {
      const w = P.W([x, y, side * (surf(x, y)?.z || 0) * 1.1]),
        sp = new T.Sprite(spr)
      sp.position.copy(V(...w))
      sp.scale.set(s, s, 1)
      n.add(sp)
    }
  const lamp = new T.PointLight('#ffb35c', 200, 38, 2)
  lamp.position.copy(V(wx + 9, wy + 3, wz - 9))
  n.add(lamp)
}

// ---- the second airship: the Lantern Skiff. A different build from the Tanglefin: a plum-and-peach gas-bag envelope with
// amber cinch hoops, an underslung gondola on rigging, a ducted tail propeller, cross fins and trailing rose streamers.
export function skiff(P) {
  const E = [0, 2.2, 0],
    R = [9.4, 4.3, 4.3],
    axX = q_(0, 0, Math.PI / 2)
  enamel(P, E, R, '#4a2b78', '#b86fb4', '#ffd7b8', 20)
  enamel(P, [7.2, 1.6, 0], [3.1, 2.6, 2.6], '#7a3d7a', '#f08f84', '#ffe0bb', 12)
  // amber cinch hoops following the envelope radius at each station
  for (const [i, x] of [-6.4, -3.4, -0.4, 2.6, 5.4].entries()) {
    const k = Math.sqrt(1 - (x / R[0]) ** 2),
      r = R[1] * k
    P.put('post', [x, E[1], 0], [r * 1.035, 0.55, r * 1.035], i % 2 ? K.brass : K.orange, axX)
    P.put('post', [x, E[1], 0], [r * 1.05, 0.16, r * 1.05], K.brassL, axX)
  }
  // spine keel strip and a top lantern on a short mast with a coral pennant
  P.put('box', [0, E[1] + R[1] * 0.93, 0], [10, 0.3, 0.9], K.brassD)
  P.beam([1, 6.1, 0], [1, 9.2, 0], 0.14, K.brassD)
  P.put('round', [1, 9.5, 0], [0.62, 0.62, 0.62], K.glow, 0, true)
  P.put('tri', [-0.5, 8.3, 0], [2.2, 1.3, 0.12], K.coral, [0, 0, -0.1])
  // gondola: a wooden cabin with lit windows, slung from four rigging lines
  const gy = -3.0
  P.put('box', [0.4, gy, 0], [7.2, 1.9, 3.0], K.wood)
  P.put('box', [0.4, gy - 0.95, 0], [7.6, 0.3, 3.3], K.woodD)
  P.put('box', [0.4, gy + 0.98, 0], [7.8, 0.28, 3.5], K.brassD)
  P.put('round', [4.3, gy - 0.1, 0], [1.0, 1.0, 1.4], K.amber)
  for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) P.put('box', [-2 + i * 1.7, gy + 0.1, sd * 1.52], [0.9, 0.8, 0.1], K.glow, 0, true)
  for (const sx of [-2.6, 3.2]) for (const sz of [-1.2, 1.2]) P.beam([sx, gy + 1.1, sz], [sx * 0.8, 0.9, sz * 1.9], 0.13, K.brassD)
  // ducted tail propeller and cross fins
  P.put('post', [-10.3, 2, 0], [1.5, 0.5, 1.5], K.brass, axX)
  P.put('round', [-9.9, 2, 0], [0.6, 0.6, 0.6], K.brassL)
  for (let b = 0; b < 4; b++) {
    const a = (b * Math.PI) / 2 + 0.5
    P.put('box', [-10.6, 2 + cos(a) * 1.2, sin(a) * 1.2], [0.16, 1.9, 0.5], K.orange, [a, 0, 0])
  }
  for (const [a, c] of [[0, '#2f8f87'], [Math.PI / 2, '#2f8f87'], [Math.PI, '#8a4aa0'], [-Math.PI / 2, '#8a4aa0']]) {
    const dy = cos(a),
      dz = sin(a)
    P.put('tri', [-8.4, 2 + dy * 2.9, dz * 2.9], [3.4, 2.6, 0.18], c, [a, 0, Math.PI * 0.5])
  }
  // side sails: two folded amber vanes
  for (const sd of [-1, 1]) {
    P.put('tri', [1.5, 0.4, sd * 4.7], [5.5, 2.8, 0.2], K.amber, [sd * 0.5, 0, 0.15])
    P.put('tri', [1.5, 0.1, sd * 4.9], [3.4, 1.6, 0.24], K.coral, [sd * 0.5, 0, 0.15])
  }
  // twin glow-lamps on stalks at the bow
  for (const sd of [-1, 1]) {
    P.tube(
      [[9.4, 2.2, sd * 1], [11.8, 3.4, sd * 1.6], [12.8, 2.6, sd * 2.2]],
      s => 0.2 - 0.08 * s,
      ramp('#ff9aa8', '#ffc66d'),
      {seg: 5, step: 0.6},
    )
    P.put('round', [12.8, 2.4, sd * 2.2], [0.55, 0.55, 0.55], K.glow, 0, true)
  }
  // eight rose streamers trail from the stern and belly
  for (let i = 0; i < 8; i++) {
    const u = i / 7 - 0.5,
      root = [-4.5 + i * 1.2, gy - 1, u * 2.4]
    P.tube(
      [
        root,
        [root[0] - 0.8, root[1] - 2.2, root[2] * 1.2],
        [root[0] - 2.4, root[1] - 4.4 - randomAt(i) * 1.6, root[2] * 1.6 + sin(i)],
        [root[0] - 3.9, root[1] - 6.2 - randomAt(i + 3) * 2, root[2] * 2 + sin(i * 2) * 0.7],
      ],
      s => 0.34 * (1 - s) + 0.05,
      ramp(PINKS[i % 4][0], PINKS[i % 4][1], 1.1),
      {seg: 6, step: 0.8},
    )
  }
}
