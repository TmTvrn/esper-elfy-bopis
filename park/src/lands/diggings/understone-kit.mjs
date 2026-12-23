// Kit of the Understone rock mouth: its colours, rock strata helpers and the merged vertex-colour buffers (rock, basalt,
// contact shadows, added glows) that the cut crystals, chisel planes and tools are painted into.
import * as T from 'three'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import basaltModUrl from '../../../assets/materials/fossil-dig/m04-understone-basalt-mod-512.webp?inline'
import basaltNormalUrl from '../../../assets/materials/fossil-dig/m04-understone-basalt-normal-gl-512.png?inline'
import basaltRoughUrl from '../../../assets/materials/fossil-dig/m04-understone-basalt-roughness-512.webp?inline'
import {randomAt} from '../../core/random.mjs'
import {requestRedraw} from '../../core/redraw.mjs'

const PI = Math.PI

export const Y0 = 0.08 // level 0 deck surface
export const ROCK = ['#392543', '#47284d', '#542f62', '#673355'] // charcoal-violet strata, dark enough to frame the lit opening in grey
export const ROCK2 = ['#221832', '#361e3c', '#502957', '#73385f', '#8f476c'] // N10 outer layer: deep basalt & weathered limestone ledges
export const SEAM = '#15121f',
  UNDER = '#1d1a2b',
  CLEFT = '#110e1b'
export const HOT = '#ffe6b0',
  AMB = '#ffb845',
  EMB = '#ff8a3c'

let understoneBasaltMat

function understoneBasalt() {
  if (understoneBasaltMat) return understoneBasaltMat
  const loader = new T.TextureLoader()
  const load = (url, colorSpace) => {
    const t = loader.load(url, requestRedraw)
    t.colorSpace = colorSpace
    t.wrapS = T.RepeatWrapping
    t.wrapT = T.RepeatWrapping
    t.anisotropy = 4
    return t
  }
  return (understoneBasaltMat = new T.MeshStandardMaterial({
    map: load(basaltModUrl, T.SRGBColorSpace),
    normalMap: load(basaltNormalUrl, T.NoColorSpace),
    normalScale: new T.Vector2(0.75, 0.75),
    roughnessMap: load(basaltRoughUrl, T.NoColorSpace),
    roughness: 1,
    metalness: 0,
    vertexColors: true,
    side: T.DoubleSide,
  }))
}

let poolMat

export function pool() {
  if (poolMat) return poolMat
  const cv = document.createElement('canvas')
  cv.width = cv.height = 128
  const a = cv.getContext('2d'),
    g = a.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,196,120,0.8)')
  g.addColorStop(0.45, 'rgba(255,160,80,0.34)')
  g.addColorStop(1, 'rgba(255,140,60,0)')
  a.fillStyle = g
  a.fillRect(0, 0, 128, 128)
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  return (poolMat = new T.MeshBasicMaterial({
    map: t,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  }))
}
export const disc = new T.CircleGeometry(1, 24)

export function createCaveKit() {
  const {box, groups} = ctx
  const B = (x, y, z, w, h, d, c, rx, ry, rz, lit) => box(x, y, z, w, h, d, c, rx, ry, rz, lit)
  // One stratum: x0..x1, z0..z1, bottom y, thickness t. A touch of tilt and yaw so the stack reads as stone, not as a wall.
  let n = 0
  const nextStratum = () => ++n // one count for every stratum, so each gets its own tilt
  const slab = (x0, x1, z0, z1, y, t, col, tilt = 0.04) => {
    const j = nextStratum()
    B(
      (x0 + x1) / 2,
      y + t / 2,
      (z0 + z1) / 2,
      x1 - x0,
      t,
      z1 - z0,
      col,
      (randomAt(j) - 0.5) * tilt,
      (randomAt(j + 7) - 0.5) * tilt * 2.2,
      (randomAt(j + 13) - 0.5) * tilt,
      false,
    )
  }
  const seam = (x0, x1, z0, z1, y) => B((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0 - 0.12, 0.05, z1 - z0 - 0.12, SEAM)
  const rock = i => (i % 3 === 2 ? ROCK[3] : ROCK[Math.floor(randomAt(i * 3.7) * 3)]) // every third stratum is a warm sandstone band
  // A leaning slab (the reference's tilted blocks): rotated about z (leans along x) or x (leans along z).
  const lean = (x, y, z, w, h, d, col, rx, ry, rz) => B(x, y, z, w, h, d, col, rx, ry, rz)

  // One baked mesh for the mineral cuts, tools and cast, plus single-batch painted
  // contact shadows (RGBA) and additive lantern/crystal glows (+2 draw calls total).
  // Work in plan coordinates throughout. Local u,v faces the visitor; d points out.
  const positions = [],
    colors = [],
    inks = new Map()
  const bPos = [],
    bCol = [],
    bUv = []
  const shPos = [],
    shCol = [],
    glPos = [],
    glCol = []
  const ink = c => {
    if (!inks.has(c)) inks.set(c, new T.Color(c))
    return inks.get(c)
  }
  function tri(a, b, c, i, j = i, k = i) {
    for (const [p, col] of [[a, i], [b, j], [c, k]]) {
      positions.push(p[0], p[1], -p[2])
      const {r, g, b} = ink(col)
      colors.push(r, g, b)
    }
  }
  // M04b stepped basalt fracture faces: world-aligned 1.2 m repeat (U = -worldX/1.2, V = worldY/1.2)
  function basaltTri(a, b, c, i, j = i, k = i) {
    for (const [p, col] of [[a, i], [b, j], [c, k]]) {
      bPos.push(p[0], p[1], -p[2])
      bUv.push(-p[0] / 1.2, p[1] / 1.2)
      const {r, g, b} = ink(col)
      bCol.push(r, g, b)
    }
  }
  const quad = (a, b, c, d, i, j = i) => {
    tri(a, b, c, i, i, j)
    tri(a, c, d, i, j, j)
  }
  function shTri(a, b, c, ca, aa, cb = ca, ab = aa, cc = ca, ac = aa) {
    for (const [p, col, al] of [[a, ca, aa], [b, cb, ab], [c, cc, ac]]) {
      shPos.push(p[0], p[1], -p[2])
      const {r, g, b} = ink(col)
      shCol.push(r, g, b, al)
    }
  }
  function shadowDisc(x, y, z, rx, rz, alpha = 0.54, col = '#0c0518', n = 14) {
    const c = [x, y, z]
    const rim = Array.from({length: n}, (_, i) => {
      const a = (i * 2 * PI) / n
      return [x + rx * cos(a), y, z + rz * sin(a)]
    })
    for (let i = 0; i < n; i++) shTri(c, rim[i], rim[(i + 1) % n], col, alpha, col, 0, col, 0)
  }
  function shadowStrip(x0, x1, zIn, zOut, y = 0.1004, alpha = 0.5, col = '#0c0518') {
    const a = [x0, y, zIn],
      b = [x1, y, zIn],
      c = [x1, y, zOut],
      d = [x0, y, zOut]
    shTri(a, b, c, col, alpha, col, alpha, col, 0)
    shTri(a, c, d, col, alpha, col, 0, col, 0)
  }
  function glTri(a, b, c, ca, ia, cb = ca, ib = ia, cc = ca, ic = ia) {
    for (const [p, col, k] of [[a, ca, ia], [b, cb, ib], [c, cc, ic]]) {
      glPos.push(p[0], p[1], -p[2])
      const {r, g, b} = ink(col)
      glCol.push(r * k, g * k, b * k)
    }
  }
  function glowDisc(p, rx, ry, d, core, coreI, mid = core, midI = coreI * 0.36, n = 16) {
    const ctr = p(0, 0, d)
    const mRing = Array.from({length: n}, (_, i) => {
      const a = (i * 2 * PI) / n
      return p(rx * 0.45 * cos(a), ry * 0.45 * sin(a), d)
    })
    const oRing = Array.from({length: n}, (_, i) => {
      const a = (i * 2 * PI) / n
      return p(rx * cos(a), ry * sin(a), d)
    })
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      glTri(ctr, mRing[i], mRing[j], core, coreI, mid, midI, mid, midI)
      glTri(mRing[i], oRing[i], oRing[j], mid, midI, mid, 0, mid, 0)
      glTri(mRing[i], oRing[j], mRing[j], mid, midI, mid, 0, mid, midI)
    }
  }
  function glowCone(x, yTop, z, rTop, yBot, rBot, col, topI, n = 12) {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n,
        b = (((i + 1) % n) * 2 * PI) / n
      const t0 = [x + rTop * cos(a), yTop, z + rTop * sin(a)],
        t1 = [x + rTop * cos(b), yTop, z + rTop * sin(b)]
      const b0 = [x + rBot * cos(a), yBot, z + rBot * sin(a)],
        b1 = [x + rBot * cos(b), yBot, z + rBot * sin(b)]
      glTri(t0, t1, b1, col, topI, col, topI, col, 0)
      glTri(t0, b1, b0, col, topI, col, 0, col, 0)
    }
  }
  function glowBeam(a0, a1, b0, b1, col, topI) {
    const midTop = a0.map((v, i) => (v + a1[i]) / 2),
      midBot = b0.map((v, i) => (v + b1[i]) / 2)
    glTri(a0, midTop, midBot, col, 0, col, topI, col, 0)
    glTri(a0, midBot, b0, col, 0, col, 0, col, 0)
    glTri(midTop, a1, b1, col, topI, col, 0, col, 0)
    glTri(midTop, b1, midBot, col, topI, col, 0, col, 0)
  }
  const cycle = (n, fn) => Array.from({length: n}, (_, i) => fn((i * 2 * PI) / n, i))
  function join(a, b, palette, edge, closed = true) {
    for (let i = 0; i < a.length - (closed ? 0 : 1); i++) {
      const j = (i + 1) % a.length,
        c = palette[i % palette.length],
        e = edge ? edge[i % edge.length] : c
      tri(a[i], a[j], b[j], c, c, e)
      tri(a[i], b[i], b[j], c, e, edge ? edge[(i + 1) % edge.length] : palette[(i + 1) % palette.length])
    }
  }
  function basaltJoin(a, b, palette, edge, closed = true) {
    for (let i = 0; i < a.length - (closed ? 0 : 1); i++) {
      const j = (i + 1) % a.length,
        c = palette[i % palette.length],
        e = edge ? edge[i % edge.length] : c
      const e2 = edge ? edge[(i + 1) % edge.length] : palette[(i + 1) % palette.length]
      basaltTri(a[i], a[j], b[j], c, c, e)
      basaltTri(a[i], b[j], b[i], c, e2, e)
    }
  }
  const fan = (p, a, palette, core) =>
    a.forEach((v, i) => tri(v, a[(i + 1) % a.length], p, palette[i % palette.length], palette[(i + 1) % palette.length], core))
  const slate = ['#27162f', '#57305b', '#482555', '#321b41', '#78345e', '#281933', '#3f2250']
  const teal = ['#12455c', '#29a6a8', '#143b52', '#157a8f', '#21566a']
  const mint = ['#76ffd8', '#33e8d2', '#f0fff6', '#54f4c2', '#00c2c4']
  const gold = ['#a14b24', '#fdaf26', '#ffe782', '#d56c14', '#ffdc69']
  const fire = ['#ff6a0e', '#ffca24', '#fff7a3', '#ff941e']
  const grape = ['#4e0f82', '#22093f', '#7d1ab5', '#a622d6', '#31074f', '#640f9c']
  const candy = ['#cf28eb', '#8b1fd1', '#fff0ff', '#e47aff', '#861ac8', '#ff48ef']
  const orchid = ['#db3aff', '#7816b8', '#ffe8ff', '#f494ff', '#550d8c', '#ff5ef5']
  const iron = ['#231731', '#613e58', '#322245', '#20172d', '#392840']
  const plane =
    (x, y, z) =>
    (u, v, d = 0) => [x - u, y + v, z + d]
  const west =
    (x, y, z) =>
    (u, v, d = 0) => [x - d, y + v, z - u]
  function ring(p, r, s, d, n = 8, phase = 0) {
    return cycle(n, a => p(r * cos(a + phase), s * sin(a + phase), d))
  }
  function bezel(p, r, s, w, d, metal = gold, n = 8, depth = 0.022) {
    const a = ring(p, r, s, d, n),
      b = ring(p, r - w, s - w, d, n)
    join(ring(p, r, s, d - depth, n), a, iron, metal)
    join(a, b, metal, metal)
    join(b, ring(p, r - w, s - w, d - depth, n), metal, iron)
  }
  // Multi-tiered six-sided cut crystal with beveled crown shoulder, crisp specular
  // ridge facets, deep root shadow, and razor-sharp asymmetrical apex.
  function shard(p, x, y, X, Y, r, h = 0, pal = grape, tip = candy, n = 6) {
    const dx = X - x,
      dy = Y - y,
      l = Math.hypot(dx, dy) || 0.001
    const ux = -dy / l,
      uy = dx / l
    const section = (t, w, d) => cycle(n, a => p(x + dx * t + ux * w * cos(a), y + dy * t + uy * w * cos(a), h + d + w * 0.52 * sin(a)))
    const root = section(0.03, r * 0.48, -r * 0.3)
    const belly = section(0.52, r * 1.04, r * 0.04)
    const crown = section(0.76, r * 0.74, r * 0.11)
    const apex = p(X, Y, h + r * 0.24)
    fan(p(x, y, h - r * 0.38), root, pal, pal[1] || pal[0])
    join(root, belly, pal, pal)
    join(belly, crown, pal, tip)
    for (let i = 0; i < n; i++) {
      const bright = i === 1 || i === 2
      const c0 = bright ? tip[2] : tip[i % tip.length]
      const c1 = bright ? tip[3 % tip.length] : pal[(i + 2) % pal.length]
      tri(crown[i], crown[(i + 1) % n], apex, c0, c1, tip[2])
    }
  }
  // Low induction coupler pedestal & hovering hex ring (strictly z <= 56.96).
  function coupler(p, r) {
    const f = (u, v, d) => p(u * r, v * r, d * r)
    bezel(f, 1, 0.99, 0.3, 0, candy, 6, 0.31)
    bezel(f, 0.707, 0.704, 0.09, 0.011, mint, 6, 0.13)
    for (const a of [0, PI, PI / 2]) {
      const t = (u, v, d) => f(u + 0.958 * cos(a), v + 0.892 * sin(a), d)
      const pin = ring(t, 0.225, 0.221, 0.073, 6)
      join(ring(t, 0.225, 0.221, -0.19, 6), pin, gold, fire)
      fan(t(0, 0, 0.103), pin, fire, '#ffd769')
    }
  }
  // Chisel planes crossing the courses of masonry. Recesses leave the two mineral
  // cuts, fixture mark and workshop tools clear. Angled end walls read on the return.
  function crag(p, w, h, cols, rows, seed, emit = join) {
    let previous
    for (let j = 0; j <= rows; j++) {
      const verts = []
      for (let i = 0; i <= cols; i++) {
        const id = seed + j * (cols + 1) + i
        const u = i + (i && i < cols ? 0.67 * (randomAt(id) - 0.5) : 0)
        const v = j + (j && j < rows ? 0.86 * (randomAt(id + 7) - 0.5) : 0)
        verts.push(p((w * u) / cols, (h * v) / rows, 0.013 + randomAt(id + 14) * 0.049))
      }
      if (previous) emit(previous, verts, slate.slice(j % 4), j % 2 ? slate : slate.slice(2), false)
      previous = verts
    }
  }
  // The merged meshes, added once every scene has painted into the buffers.
  function flush() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    groups.cave0.add(new T.Mesh(geo, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide})))
    // M04b Understone Basalt: stepped basalt fracture faces around wallShardling() (+1 draw call)
    if (bPos.length) {
      const bGeo = new T.BufferGeometry()
      bGeo.setAttribute('position', new T.Float32BufferAttribute(bPos, 3))
      bGeo.setAttribute('color', new T.Float32BufferAttribute(bCol, 3))
      bGeo.setAttribute('uv', new T.Float32BufferAttribute(bUv, 2))
      bGeo.computeVertexNormals()
      groups.cave0.add(new T.Mesh(bGeo, understoneBasalt()))
    }
    // Single-draw-call painted contact shadows (RGBA vertex colors)
    if (shPos.length) {
      const sGeo = new T.BufferGeometry()
      sGeo.setAttribute('position', new T.Float32BufferAttribute(shPos, 3))
      sGeo.setAttribute('color', new T.Float32BufferAttribute(shCol, 4))
      groups.cave0.add(
        new T.Mesh(
          sGeo,
          new T.MeshBasicMaterial({
            vertexColors: true,
            transparent: true,
            depthWrite: false,
            side: T.DoubleSide,
            polygonOffset: true,
            polygonOffsetFactor: -1,
          }),
        ),
      )
    }
    // Single-draw-call additive warm barn-lantern, crystal fault, geode & workshop-exit glows
    if (glPos.length) {
      const gGeo = new T.BufferGeometry()
      gGeo.setAttribute('position', new T.Float32BufferAttribute(glPos, 3))
      gGeo.setAttribute('color', new T.Float32BufferAttribute(glCol, 3))
      groups.cave0.add(
        new T.Mesh(
          gGeo,
          new T.MeshBasicMaterial({
            vertexColors: true,
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
            side: T.DoubleSide,
          }),
        ),
      )
    }
  }
  return {
    B,
    nextStratum,
    slab,
    seam,
    rock,
    lean,
    positions,
    colors,
    inks,
    bPos,
    bCol,
    bUv,
    shPos,
    shCol,
    glPos,
    glCol,
    ink,
    tri,
    basaltTri,
    quad,
    shTri,
    shadowDisc,
    shadowStrip,
    glTri,
    glowDisc,
    glowCone,
    glowBeam,
    cycle,
    join,
    basaltJoin,
    fan,
    slate,
    teal,
    mint,
    gold,
    fire,
    grape,
    candy,
    orchid,
    iron,
    plane,
    west,
    ring,
    bezel,
    shard,
    coupler,
    crag,
    flush,
  }
}
