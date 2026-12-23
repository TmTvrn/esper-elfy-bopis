// The hanging ripple panel over the Little Lagoon and its night layer.
import * as T from 'three'
import {F, CX, PI, W, LZ1, LZ0, WLO, SZ1, SZ0, WHI, PEARL, AMBER, CORAL, MINT, PINK, GOLD, INDIGO, PEACH} from './little-lagoon-layout.mjs'
import {V, cos, sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function buildRipplePanel({vertices, colours, g, beam, put, sign, box, group}) {
  // =====================================================================================================================
  // Ripple panel, hung at 3.6 m
  // =====================================================================================================================
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  g.add(new T.Mesh(geo, new T.MeshBasicMaterial({side: T.DoubleSide, vertexColors: true})))
  const PW = 3.7,
    PD = 2.0,
    PCY = 3.36,
    PCZ = 43.95,
    tilt = -0.36 // north edge lower so the face tips toward the Sluice exit
  const ceil = F + 4.64
  // Hexagonal skylight bezel (flat-top hexagon, pale mint outer lip + recessed teal step), hung from six hangers.
  const fr = (a, b, r, ink) => beam(a, b, r, ink)
  const HEX = [[-PW / 2, 0], [-PW / 4, -PD / 2], [PW / 4, -PD / 2], [PW / 2, 0], [PW / 4, PD / 2], [-PW / 4, PD / 2]]
  const wp = (u, v, k = 1, dy = 0, dz = 0) => [CX + u * k, PCY + v * k * Math.sin(tilt) + dy, PCZ + v * k * Math.cos(tilt) + dz]
  const c = HEX.map(([u, v]) => wp(u, v)),
    cIn = HEX.map(([u, v]) => wp(u, v, 0.94, -0.025, 0))
  const zS = 43.3,
    yS = 3.8 // the name plaque keeps its place
  for (let i = 0; i < 6; i++) {
    fr(c[i], c[(i + 1) % 6], 0.095, '#eafff8')
    fr(cIn[i], cIn[(i + 1) % 6], 0.042, i % 2 ? '#ffd36b' : '#ffe9a8')
  }
  for (const p of c) {
    beam(p, [p[0], ceil, p[2]], 0.012, '#d8f3ea')
    put('flute', p[0], ceil, p[2], 0.07, 0.04, 0.07, '#bfe9dc')
    put('seed', p[0], p[1] - 0.03, p[2], 0.07, 0.07, 0.07, '#ffd36b', 0, 0, 0, true)
  }
  // panel with crisp concentric turquoise & white agate-ripple rings
  const rip = (() => {
    const cv = document.createElement('canvas')
    cv.width = 1024
    cv.height = 560
    const a = cv.getContext('2d')
    const rg = a.createRadialGradient(512, 280, 24, 512, 280, 540)
    rg.addColorStop(0, '#9af7e6')
    rg.addColorStop(0.55, '#57d9c4')
    rg.addColorStop(1, '#29a59c')
    a.fillStyle = rg
    a.fillRect(0, 0, 1024, 560)
    // Bold concentric centre skylight ripples echoing the ceiling medallion
    for (let k = 1; k <= 11; k++) {
      a.lineWidth = k % 2 ? 8 : 5
      a.strokeStyle = `rgba(244,255,252,${Math.max(0.22, 0.92 - k * 0.065)})`
      a.beginPath()
      a.ellipse(512, 280, k * 46, k * 26, 0, 0, tau)
      a.stroke()
      a.lineWidth = 4
      a.strokeStyle = `rgba(16,118,114,${Math.max(0.15, 0.52 - k * 0.035)})`
      a.beginPath()
      a.ellipse(512, 280, k * 46 + 11, k * 26 + 6, 0, 0, tau)
      a.stroke()
    }
    // Subtle corner shimmer rings
    a.lineWidth = 5
    for (const [cx, cy, n] of [[190, 150, 4], [835, 410, 4]]) {
      for (let k = 1; k <= n; k++) {
        a.strokeStyle = `rgba(232,255,250,${0.55 - k * 0.1})`
        a.beginPath()
        a.ellipse(cx, cy, k * 30, k * 17, 0, 0, tau)
        a.stroke()
      }
    }
    const t = new T.CanvasTexture(cv)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    return t
  })()
  const hexGeo = (() => {
    const sh = new T.Shape(HEX.map(([u, v]) => new T.Vector2(u, v)))
    const gg = new T.ShapeGeometry(sh),
      uv = gg.attributes.uv,
      ps = gg.attributes.position
    for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / PW + 0.5, ps.getY(i) / PD + 0.5)
    return gg
  })()
  const panel = new T.Mesh(
    hexGeo,
    new T.MeshBasicMaterial({map: rip, transparent: true, opacity: 0.96, depthWrite: false, side: T.DoubleSide}),
  )
  panel.position.copy(V(CX, PCY, PCZ))
  panel.rotation.x = -PI / 2 + tilt
  panel.name = 'ripplePanel'
  g.add(panel)
  // plaque hung under the south edge, readable from the Sluice exit
  sign('Little Lagoon', CX, yS - 0.34, zS - 0.01, 1.5, 0.3, '#124f55', 0, '#d8fbe9')
  for (const s of [-1, 1]) beam([CX + s * 0.6, yS - 0.17, zS], [CX + s * 0.6, yS + 0.2, zS], 0.008, '#d8f3ea')

  // =====================================================================================================================
  // Jade light thrown by the panel: floor pool, caustics on the water, a faint shaft
  // =====================================================================================================================
  const mkLight = rings => {
    const cv = document.createElement('canvas')
    cv.width = 512
    cv.height = 320
    const a = cv.getContext('2d')
    const rg = a.createRadialGradient(256, 160, 10, 256, 160, 250)
    rg.addColorStop(0, 'rgba(120,250,210,.62)')
    rg.addColorStop(0.55, 'rgba(70,210,175,.26)')
    rg.addColorStop(1, 'rgba(40,180,150,0)')
    a.save()
    a.translate(256, 160)
    a.scale(1, 0.62)
    a.translate(-256, -160)
    a.fillStyle = rg
    a.fillRect(0, -100, 512, 520)
    a.restore()
    if (rings) {
      a.globalCompositeOperation = 'lighter'
      a.strokeStyle = 'rgba(210,255,240,.6)'
      a.lineWidth = 3
      for (const [cx, cy, n] of [[170, 150, 6], [330, 190, 7], [250, 90, 4]])
        for (let k = 1; k <= n; k++) {
          a.beginPath()
          a.ellipse(cx, cy, k * 20, k * 12, 0, 0, tau)
          a.stroke()
        }
    } else {
      // floor: a few faint wobbling caustic bands instead of rings
      a.globalCompositeOperation = 'lighter'
      a.strokeStyle = 'rgba(190,255,235,.16)'
      a.lineWidth = 6
      for (let r = 0; r < 7; r++) {
        a.beginPath()
        for (let x = 60; x <= 452; x += 8) {
          const y = 70 + r * 30 + Math.sin(x * 0.05 + r * 1.7) * 10
          x === 60 ? a.moveTo(x, y) : a.lineTo(x, y)
        }
        a.stroke()
      }
    }
    const t = new T.CanvasTexture(cv)
    t.colorSpace = T.SRGBColorSpace
    return t
  }
  const light = mkLight(true),
    floorLight = mkLight(false)
  const lightMat = new T.MeshBasicMaterial({
    map: floorLight,
    transparent: true,
    opacity: 0.25,
    depthWrite: false,
    blending: T.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  })
  const floorPool = new T.Mesh(new T.PlaneGeometry(4.6, 3.3), lightMat)
  floorPool.rotation.x = -PI / 2
  floorPool.position.copy(V(CX, F + 0.012, 43.7))
  floorPool.name = 'lagoonLightPool'
  g.add(floorPool)
  const surf = new T.Mesh(
    new T.PlaneGeometry(W - 0.3, LZ1 - LZ0 - 0.25),
    new T.MeshBasicMaterial({
      map: light,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      blending: T.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    }),
  )
  surf.rotation.x = -PI / 2
  surf.position.copy(V(CX, WLO + 0.006, (LZ0 + LZ1) / 2 + 0.02))
  surf.name = 'lagoonCaustics'
  g.add(surf)
  const surf2 = new T.Mesh(new T.PlaneGeometry(W - 0.4, SZ1 - SZ0 - 0.25), surf.material)
  surf2.rotation.x = -PI / 2
  surf2.position.copy(V(CX, WHI + 0.006, (SZ0 + SZ1) / 2 + 0.04))
  surf2.name = 'shelfCaustics'
  g.add(surf2)
  const shaft = new T.Mesh(
    new T.CylinderGeometry(0.95, 1.28, PCY - WLO - 0.02, 4, 1, true),
    new T.MeshBasicMaterial({
      color: '#7fe8cf',
      transparent: true,
      opacity: 0.035,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
    }),
  )
  shaft.rotation.y = PI / 4
  shaft.scale.set(1.75, 1, 0.95)
  shaft.position.copy(V(CX, (PCY + WLO) / 2 - 0.04, PCZ))
  shaft.name = 'lagoonShaft'
  g.add(shaft)

  // =====================================================================================================================
  // Back-wall display (S7/W top, y 2.04): one hero silhouette (the Pearl Beacon) and eight collectible-scale characters,
  // plus a high glow ledge on the north wall. All presentation only: they stand on the shelf top (above 2 m) and the ledge (2.9 m).
  // =====================================================================================================================
  {
    const TOP = F + 2.04,
      BZ = 51.3
    const eyes = (x, y, z, r, c = PEARL, pc = '#2b1a4a') => {
      for (const s of [-1, 1]) {
        put('round', x + s * r * 0.55, y, z - r * 0.2, r * 0.7, r * 0.8, r * 0.32, c)
        put('seed', x + s * r * 0.55, y - r * 0.03, z - r * 0.38, r * 0.34, r * 0.42, r * 0.14, pc, 0, 0, 0, true)
      }
    }
    const eye1 = (x, y, z, r) => {
      put('round', x, y, z, r * 1.2, r * 1.3, r * 0.4, PEARL)
      put('seed', x, y - r * 0.05, z - r * 0.2, r * 0.6, r * 0.7, r * 0.18, '#2b1a4a', 0, 0, 0, true)
    }
    // HERO: Pearl Beacon. wide scalloped plinth, three telescoping tiers in coral, gold and teal, four swept fins, a big glowing pearl.
    {
      const bx = -31.9
      put('round', bx, TOP + 0.05, BZ, 0.95, 0.12, 0.95, '#ff6096')
      put('round', bx, TOP + 0.11, BZ, 0.75, 0.1, 0.75, '#ffc83d')
      for (const [r, h, y, c] of [
        [0.5, 0.5, 0.2, '#2fc7cf'],
        [0.38, 0.5, 0.62, '#ff7f8f'],
        [0.27, 0.45, 1.04, '#ffc83d'],
        [0.17, 0.4, 1.4, '#8cf0e0'],
      ]) {
        put('flute', bx, TOP + y, BZ, r * 2, h, r * 2, c)
        put('post', bx, TOP + y + h, BZ, r * 2.3, 0.04, r * 2.3, PEARL)
      }
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2 + 0.6
        put('tri', bx + 0.34 * cos(a), TOP + 0.6, BZ + 0.34 * sin(a), 0.28, 1.05, 0.04, i % 2 ? '#c36bff' : '#ff9dbb', 0, -a + PI / 2, 0)
      }
      put('seed', bx, TOP + 1.95, BZ, 0.5, 0.56, 0.5, '#ffffff', 0, 0, 0, true)
      put('seed', bx, TOP + 1.95, BZ, 0.62, 0.7, 0.62, '#bff6ff', 0, 0, 0, true)
      for (let i = 0; i < 5; i++) {
        const a = (i * tau) / 5
        put(
          'seed',
          bx + 0.38 * cos(a),
          TOP + 1.95 + 0.1 * sin(a * 2),
          BZ + 0.38 * sin(a),
          0.07,
          0.07,
          0.07,
          [AMBER, CORAL, MINT, PINK, GOLD][i],
          0,
          0,
          0,
          true,
        )
      }
    }
    // eight collectible characters, each a different silhouette and palette
    const row = [-34.2, -33.3, -32.3, -29.6, -28.6, -27.8, -27.1]
    // 1 Bloop: teardrop of stacked cones with antenna bulb
    {
      const x = -34.45
      put('round', x, TOP + 0.16, BZ, 0.34, 0.3, 0.3, '#ff2f8e')
      put('round', x, TOP + 0.38, BZ, 0.24, 0.22, 0.22, '#ff5fae')
      put('flute', x, TOP + 0.5, BZ, 0.12, 0.2, 0.12, '#ff9ad0')
      eye1(x, TOP + 0.22, BZ - 0.12, 0.09)
      beam([x, TOP + 0.7, BZ], [x + 0.05, TOP + 0.82, BZ], 0.012, '#7c9434')
      put('seed', x + 0.05, TOP + 0.85, BZ, 0.07, 0.07, 0.07, GOLD, 0, 0, 0, true)
    }
    // 2 Tri-pod: three stacked spheres, arms
    {
      const x = -33.75
      put('round', x, TOP + 0.11, BZ, 0.26, 0.22, 0.26, '#ff9a4d')
      put('round', x, TOP + 0.3, BZ, 0.2, 0.18, 0.2, '#ffe278')
      put('round', x, TOP + 0.46, BZ, 0.14, 0.14, 0.14, PEARL)
      eyes(x, TOP + 0.31, BZ - 0.08, 0.07)
      for (const s of [-1, 1]) beam([x + s * 0.09, TOP + 0.3, BZ], [x + s * 0.22, TOP + 0.45, BZ], 0.012, '#c26b2a')
    }
    // 3 Fan-head: round indigo body, big fan tail of tris
    {
      const x = -33.05
      put('round', x, TOP + 0.14, BZ, 0.3, 0.26, 0.28, INDIGO)
      eyes(x, TOP + 0.18, BZ - 0.1, 0.08, '#bff6ff')
      for (let i = -3; i <= 3; i++)
        put(
          'tri',
          x + i * 0.075,
          TOP + 0.36 + 0.06 * (3 - Math.abs(i)) * 0.4,
          BZ + 0.05,
          0.07,
          0.28 - Math.abs(i) * 0.02,
          0.015,
          ['#ff5266', '#ff9a4d', '#ffe278', '#8cf0a0', '#7ce9cf', '#7aa0ff', '#c8b3ff'][i + 3],
          0,
          0,
          i * 0.1,
        )
    }
    // 4 Tower: four cubes in rainbow, one eye each
    {
      const x = -29.6
      for (let i = 0; i < 4; i++) {
        const w = 0.26 - i * 0.03
        box(x + (i % 2 ? 0.02 : -0.02), TOP + 0.05 + i * 0.2 + 0.08, BZ, w, 0.2, w, ['#ff5266', '#ffc83d', '#3fd4b4', '#7aa0ff'][i])
        eye1(x + (i % 2 ? 0.02 : -0.02), TOP + 0.13 + i * 0.2, BZ - w / 2 - 0.002, 0.05)
      }
    }
    // 5 Crescent: arc of seven beads, gold with pink studs
    {
      const x = -28.6
      for (let i = 0; i < 7; i++) {
        const a = -1.25 + i * 0.42
        put(
          'round',
          x + 0.2 * sin(a),
          TOP + 0.12 + 0.2 * (1 - cos(a)) * 1.6,
          BZ,
          0.1 + 0.04 * Math.sin(i * 0.45 * 3),
          0.1,
          0.1,
          i % 2 ? '#ffc83d' : '#ff9dbb',
        )
      }
      put('round', x, TOP + 0.07, BZ, 0.34, 0.06, 0.2, '#2b3aa0')
      eye1(x, TOP + 0.2, BZ - 0.05, 0.05)
    }
    // 6 Mushroom-dome: lilac cap with spots, thin stalk
    {
      const x = -27.8
      put('flute', x, TOP, BZ, 0.07, 0.3, 0.07, '#f4e5bc')
      put('dome', x, TOP + 0.3, BZ, 0.38, 0.2, 0.38, '#a956cf')
      for (const [dx, dz] of [[-0.1, -0.05], [0.08, -0.08], [0.0, 0.08]])
        put('seed', x + dx, TOP + 0.46, BZ + dz, 0.06, 0.04, 0.06, PEARL, 0, 0, 0, true)
      eyes(x, TOP + 0.2, BZ - 0.04, 0.04, PEARL)
    }
    // 7 Lantern-tripod: three legs and a glowing glass body
    {
      const x = -27.1
      for (const a of [0, 2.1, 4.2]) beam([x + 0.13 * cos(a), TOP, BZ + 0.13 * sin(a)], [x, TOP + 0.3, BZ], 0.012, '#5e3b5c')
      put('seed', x, TOP + 0.42, BZ, 0.26, 0.28, 0.26, '#8cf0e0', 0, 0, 0, true)
      put('seed', x, TOP + 0.42, BZ, 0.12, 0.14, 0.12, AMBER, 0, 0, 0, true)
      put('round', x, TOP + 0.58, BZ, 0.16, 0.04, 0.16, CORAL)
    }
    // 8 Star-flower: five petals around a face (fills the gap west of the beacon)
    {
      const x = -32.95 - 0.0
      /* placed east of the beacon at -31.7 */ const fx = -30.75
      for (let i = 0; i < 5; i++) {
        const a = (i * tau) / 5 + PI / 2
        put('seed', fx + 0.17 * cos(a), TOP + 0.26 + 0.17 * sin(a), BZ, 0.15, 0.15, 0.06, [CORAL, PEACH, PINK, '#ffd9e6', CORAL][i])
      }
      put('round', fx, TOP + 0.26, BZ - 0.02, 0.2, 0.2, 0.1, GOLD)
      eyes(fx, TOP + 0.28, BZ - 0.07, 0.04)
      put('flute', fx, TOP, BZ + 0.02, 0.05, 0.1, 0.05, '#3c9e74')
    }
    // north-wall glow ledge at 2.9 m (over the shelf run, clear of the Splash target) with seven beads and gems
    const LY = F + 2.95
    box(-30.95, LY, 51.88, 7.2, 0.05, 0.2, '#2c1e52')
    box(-30.95, LY + 0.03, 51.86, 7.2, 0.02, 0.22, '#ffc83d')
    for (let i = 0; i < 9; i++) {
      const x = -34.1 + i * 0.82
      put('seed', x, LY + 0.15, 51.86, 0.2, 0.26, 0.2, [AMBER, '#ff5fae', '#3fd4b4', '#a956cf'][i % 4], 0, 0, 0, true)
      put('post', x, LY + 0.04, 51.86, 0.26, 0.03, 0.26, PEARL)
    }
  }

  // =====================================================================================================================
  // Night layer (cool and dim; the viewer shows every group named night* only at night)
  // =====================================================================================================================
  const n = group('night0')
  const glow = new T.Mesh(
    new T.PlaneGeometry(W - 0.28, LZ1 - LZ0 - 0.24),
    new T.MeshBasicMaterial({
      color: '#2fb89f',
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: T.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    }),
  )
  glow.rotation.x = -PI / 2
  glow.position.copy(V(CX, WLO + 0.01, (LZ0 + LZ1) / 2 + 0.02))
  glow.name = 'lagoonWaterGlow'
  n.add(glow)
  const glow2 = new T.Mesh(new T.PlaneGeometry(W - 0.38, SZ1 - SZ0 - 0.24), glow.material)
  glow2.rotation.x = -PI / 2
  glow2.position.copy(V(CX, WHI + 0.01, (SZ0 + SZ1) / 2 + 0.04))
  glow2.name = 'shelfWaterGlow'
  n.add(glow2)
  const pg = new T.Mesh(
    hexGeo,
    new T.MeshBasicMaterial({
      map: rip,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
    }),
  )
  pg.position.copy(V(CX, PCY - 0.005, PCZ))
  pg.rotation.x = -PI / 2 + tilt
  pg.name = 'ripplePanelGlow'
  n.add(pg)
  const nPool = new T.Mesh(
    new T.PlaneGeometry(3.8, 2.7),
    new T.MeshBasicMaterial({
      map: floorLight,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: T.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    }),
  )
  nPool.rotation.x = -PI / 2
  nPool.position.copy(V(CX, F + 0.018, 43.7))
  n.add(nPool)
  const sp = new T.SpotLight('#7fe8d0', 60, 8, 0.75, 0.6, 2)
  sp.position.copy(V(CX, PCY - 0.1, PCZ))
  sp.target.position.copy(V(CX, WLO, PCZ + 0.2))
  n.add(sp, sp.target)
  const fill = new T.PointLight('#6fa8ff', 6, 5, 2)
  fill.position.copy(V(CX, 1.5, 42.6))
  n.add(fill)
  for (const [x, z] of [[-31.45, 44.38], [-30.72, 44.86], [-30.38, 44.58], [-29.32, 44.7]])
    put('seed', x, WLO + 0.05, z, 0.06, 0.06, 0.06, '#d8fff2', 0, 0, 0, true)
}
