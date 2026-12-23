// The blind arcade along the Bright Bypass: sunny relief scenery, its plaque, marble wings, paving and balustrades.
import {
  brass,
  lemon,
  ivory,
  copper,
  gold,
  pi,
  both,
  cream,
  plum,
  sea,
  jade,
  stone,
  lilac,
  iris,
  hot,
  navy,
  velvet,
  berry,
} from './stair-front-palette.mjs'
import {cos, sin, ctx} from '../../core/scene-context.mjs'
import {addScaled} from '../../core/points.mjs'
import * as T from 'three'
import m12IvoryWingUrl from '../../../assets/materials/bright-bypass/m12-ivory-wing-base-512.webp?inline'
import {requestRedraw} from '../../core/redraw.mjs'
import m12PlasterFieldUrl from '../../../assets/materials/bright-bypass/m12-plaster-field-256.webp?inline'
import {tau} from '../../core/math.mjs'

export function buildBrightArcade({local, blend, tri, quad, turned, wire, jewel, shade, box, star, flush, shell, fit}) {
  // The blind arcade along the bright bypass. Sunny pastel scenery built in relief over the solid wall.
  function lantern(x, y, z, r, c) {
    local([x, y, z], 0, r, () => {
      // Pleated luminous polygonal glass skirt with alternating bright ridges & jewel valleys.
      const n = 10
      const rows = [[-1.12, 0, brass], [-0.84, 0.36, lemon], [-0.56, 0.82, ivory], [0.08, 0.72, c], [0.54, 0.48, c], [0.62, 0, brass]]
      for (let j = 1; j < rows.length; j++) {
        const [h0, r0, c0] = rows[j - 1],
          [h1, r1, c1] = rows[j]
        for (let i = 0; i < n; i++) {
          const a0 = (i * tau) / n,
            a1 = ((i + 1) * tau) / n
          const pleat = k => (k % 2 ? 1.08 : 0.93)
          const v = (h, rad, a, k) => [rad * pleat(k) * cos(a), h, rad * pleat(k) * sin(a)]
          const hi = i % 2 ? blend(c1, ivory, 0.45) : c1,
            lo = i % 2 ? blend(c0, lemon, 0.35) : c0
          if (r0 === 0) tri([0, h0, 0], v(h1, r1, a0, i), v(h1, r1, a1, i + 1), c0, hi, c1)
          else if (r1 === 0) tri(v(h0, r0, a0, i), v(h0, r0, a1, i + 1), [0, h1, 0], lo, c0, c1)
          else quad(v(h0, r0, a0, i), v(h0, r0, a1, i + 1), v(h1, r1, a1, i + 1), v(h1, r1, a0, i), lo, c0, c1, hi)
        }
      }
      // Flared golden bell canopy crown with stepped collar rings.
      turned(
        [0, 0, 0],
        [
          [0.06, 0.92, copper],
          [0.14, 0.94, lemon],
          [0.19, 0.86, gold],
          [0.54, 0.58, brass],
          [0.69, 0.44, copper],
          [0.75, 0.37, lemon],
          [0.87, 0.29, gold],
          [0.94, 0, ivory],
        ],
        10,
      )
      for (let k = 0; k < 5; k++) {
        const u = (k * tau) / 5
        wire([[0.72 * cos(u), 0.22, 0.72 * sin(u)], [0.88 * cos(u), -0.56, 0.88 * sin(u)], [0, -1.04, 0]], 0.044, gold, 3)
      }
      jewel([0, -1.2, 0], 0.185, 0.26, gold, ivory, 6)
    })
  }
  function flight(x, y, r, i) {
    local([x, y, 59.67], 0, r, () => {
      const line = t => [cos(t), 0.19 * cos(t) + 0.26 * sin(t), 0.4 * sin(t)]
      const shape = (t, k) => [cos(t), 0.19 * cos(t) + 0.425 * sin(t) * cos(k), 0.24 * sin(t) * sin(k)]
      for (let j = 0; j < 10; j++) {
        const a = (pi * j) / 10,
          b = (pi * (j + 1)) / 10
        for (let k = 0; k < 4; k++) {
          const c = [ivory, lemon, gold, brass, copper]
          const p = (t, n) => shape(t, (-n * pi) / 4)
          const f = 0.74 + 0.3 * sin(2 * j + i)
          quad(p(a, k), p(b, k), p(b, k + 1), p(a, k + 1), c[k], shade(c[k], f), shade(c[k + 1], f), c[k + 1])
        }
      }
      // Sculpted Saturn-like golden planetary halo ring & stern fin.
      wire(
        Array.from({length: 17}, (_, j) => addScaled(line((j * tau) / 16), [0.24 * cos((j * tau) / 16), 0, 0])),
        0.044,
        gold,
        5,
      )
      tri([-0.92, 0.02, 0], [-1.32, 0.36, 0.03], [-1.18, -0.18, 0.03], gold, lemon, copper)
      for (const s of both)
        wire([[0.49 * s, -0.22, 0.01], [0.22 * s, -0.585, 0.01]], 0.024, copper)
      box([0, -0.61, 0.013], 0.66, 0.138, 0.195, copper, gold)
      for (const j of [-1, 0, 1]) box([j * 0.18, -0.594, -0.095], 0.09, 0.07, 0.016, ivory)
    })
  }
  for (let i = 0; i < 3; i++) {
    const x = 3.576 + i * 2.48
    // Luminous warm butter-cream architectural colonnade surround (solid & opaque).
    box([x, 3.54, 59.97], 2.529, 4.04, 0.052, cream, '#f0c492')
    const sky = '#624e9a',
      mid = '#8d68b8',
      low = '#ffca94',
      lit = '#ffda96'
    // Warm sunny apricot-to-lavender mural sky panel.
    quad([x - 1, 1.69, 59.91], [x + 1, 1.69, 59.91], [x + 1, 3.03, 59.91], [x - 1, 3.03, 59.91], low, low, mid, mid)
    const at = (j, r, z) => [x + r * cos((pi * j) / 16), 3.03 + r * sin((pi * j) / 16), z]
    for (let j = 0; j < 16; j++) {
      tri(at(j, 1, 59.91), at(j + 1, 1, 59.91), [x, 3.03, 59.91], sky, sky, mid)
      const trim = (r, z, t, w, c, d) => quad(at(j, r, z), at(j + 1, r, z), at(j + 1, t, w), at(j, t, w), c, c, d, d)
      trim(0.97, 59.91, 0.98, 59.77, plum, copper)
      trim(0.98, 59.77, 1.058, 59.725, '#e0584b', lit)
      trim(1.058, 59.725, 1.138, 59.795, gold, sea)
      trim(1.138, 59.795, 1.196, 59.745, sea, jade)
      trim(1.196, 59.745, 1.252, 59.775, brass, lemon)
      trim(1.252, 59.775, 1.252, 59.96, copper, plum)
    }
    for (const s of both) {
      box([x + s * 1.108, 2.35, 59.846], 0.274, 1.363, 0.207, stone, cream)
      box([x + s * 1.159, 2.35, 59.726], 0.076, 1.369, 0.038, sea, jade)
      box([x + s * 0.995, 2.35, 59.724], 0.058, 1.369, 0.038, brass, gold)
    }
    // Layered faceted lavender & sunlit rose-peach mountain ridges.
    for (let j = 0; j < 7; j++) {
      const a = 2.22 + 0.36 * sin(3.7 * j + i),
        u = x - 0.977 + j * 0.28
      tri([u, 1.69, 59.855], [u + 0.15, a, 59.816], [u + 0.28, 1.69, 59.855], '#553c7c', lilac, plum)
      tri([u + 0.15, a, 59.816], [u + 0.28, 1.69, 59.855], [u + 0.363, 1.98, 59.84], cream, '#986aa8', iris)
    }
    // Plump sunlit peach-and-ivory clouds & twinkling 4-point stars.
    for (const s of both) {
      const a = x + s * 0.56,
        b = 2.25 + 0.18 * cos(i + s)
      for (let j = 0; j < 3; j++) {
        const u = a + 0.21 * (j - 1),
          r = j === 1 ? 0.205 : 0.138
        for (let k = 0; k < 7; k++) {
          const p = t => [u + r * cos((pi * t) / 7), b + r * sin((pi * t) / 7), 59.78 - 0.005 * j]
          tri(p(k), p(k + 1), [u, b, 59.77], ivory, lit, '#ff9a6e')
        }
      }
      star([x + 0.714 * s, 3.04 + 0.22 * cos(i + s), 59.81], 0.048, 0.094, gold, ivory)
      star([x + 0.423 * s, 3.53 + 0.11 * s, 59.81], 0.032, 0.064, lemon, ivory)
    }
    flight(x + 0.08 * sin(2 * i), 2.91 + 0.11 * cos(2 * i), [0.52, 0.69, 0.44][i], i)
    // Wall sconce medallion, curved gooseneck bracket, lantern & warm painted pier halo.
    const a = x + 1.263
    quad(
      [a - 0.36, 2.45, 59.93],
      [Math.min(a + 0.36, 9.96), 2.45, 59.93],
      [Math.min(a + 0.36, 9.96), 3.26, 59.93],
      [a - 0.36, 3.26, 59.93],
      cream,
      cream,
      lemon,
      lemon,
    )
    box([a, 2.97, 59.696], 0.16, 0.42, 0.16, copper, gold)
    turned([a, 2.97, 59.61], [[-0.06, 0, lemon], [-0.02, 0.095, gold], [0.04, 0.075, copper]], 8, 2)
    wire([[a, 3.04, 59.66], [a, 3.16, 59.42], [a, 3.02, 59.39]], 0.044, gold, 5)
    lantern(a, 2.82, 59.39, 0.23, i === 1 ? jade : hot)
  }
  for (const [y, h, c] of [
    [1.593, 0.135, sea],
    [1.668, 0.036, lemon],
    [1.724, 0.076, gold],
    [5.38, 0.239, sea],
    [5.21, 0.076, gold],
    [5.074, 0.074, copper],
  ]) {
    box([6.165, y, 59.805], 7.6, h, 0.365, c, gold)
  }
  // Framed glowing cream-and-gold BRIGHT BYPASS plaque with wall-mounted scrolled brass bracket.
  box([4.82, 4.03, 59.405], 3.86, 0.69, 0.238, copper, gold)
  box([4.82, 4.03, 59.272], 3.76, 0.6, 0.052, navy, sea)
  wire([[2.64, 4.722, 59.46], [6.98, 4.722, 59.46]], 0.062, gold, 7)
  for (const s of both) {
    const x = 4.82 + 1.48 * s,
      endX = 4.82 + 2.17 * s
    turned([endX, 4.722, 59.46], [[-0.06, 0, copper], [-0.04, 0.095, gold], [0.06, 0.07, lemon], [0.14, 0, ivory]], 8, 0)
    box([x, 4.59, 59.773], 0.18, 0.54, 0.355, copper, gold)
    wire([[x, 4.35, 59.36], [x, 4.78, 59.41], [x, 4.78, 59.86]], 0.04, gold, 6)
    wire([[x, 4.52, 59.72], [x, 4.45, 59.56], [x, 4.72, 59.46]], 0.026, brass, 5)
    star([4.82 + 1.81 * s, 4.03, 59.22], 0.06, 0.122, gold, ivory)
    wire([[2.93, 4.03 + 0.27 * s, 59.234], [6.71, 4.03 + 0.27 * s, 59.234]], 0.018, gold)
  }
  flush(shell, 'Bright Bypass · silk cloud regatta and enamel blade')

  // Fitted blush-ivory marble & gilded Art Deco wing wainscot panels (+1 draw, static shellG only).
  // Built directly in world space (X = x - 30, Y = y, Z = -z) at positive unit scale so CCW winding
  // produces verified outward normal (0, 0, +1) toward roomBypass. Strictly off doorsG & Reveal flat.
  {
    const mPos = [],
      mNorm = [],
      mCol = [],
      mUv = [],
      mIdx = []
    function wingPanel(x0, x1, y0, y1, z, botShade, topShade) {
      const base = mPos.length / 3
      const X0 = x0 - 30,
        X1 = x1 - 30,
        Z = -z
      mPos.push(X0, y0, Z, X1, y0, Z, X1, y1, Z, X0, y1, Z)
      mNorm.push(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1)
      mUv.push(0, 0, 1, 0, 1, 1, 0, 1)
      mCol.push(...botShade, ...botShade, ...topShade, ...topShade)
      mIdx.push(base, base + 1, base + 2, base, base + 2, base + 3)
    }
    // 3 upper Bright Bypass colonnade surround bays behind the 3D relief arches (z=59.940; 4 mm in front of surround box, 10-30 mm behind sconces/arches).
    for (let i = 0; i < 3; i++) {
      const x = 3.576 + i * 2.48
      wingPanel(x - 1.236, x + 1.236, 1.762, 5.037, 59.94, [0.93, 0.91, 0.9], [1, 1, 1])
    }
    // 6 lower Bright Bypass undercroft dado wainscot bays under Slab G (z=59.905; subtle soffit-overhang AO gradient).
    for (let k = 0; k < 6; k++) {
      const x0 = 2.02 + k * 1.32 + 0.01,
        x1 = 2.02 + (k + 1) * 1.32 - 0.01
      wingPanel(x0, x1, 0.155, 1.13, 59.905, [0.95, 0.93, 0.91], [0.87, 0.85, 0.84])
    }
    const wg = new T.BufferGeometry()
    wg.setAttribute('position', new T.Float32BufferAttribute(mPos, 3))
    wg.setAttribute('normal', new T.Float32BufferAttribute(mNorm, 3))
    wg.setAttribute('color', new T.Float32BufferAttribute(mCol, 3))
    wg.setAttribute('uv', new T.Float32BufferAttribute(mUv, 2))
    wg.setIndex(mIdx)
    const wMap = new T.TextureLoader().load(m12IvoryWingUrl, requestRedraw)
    wMap.colorSpace = T.SRGBColorSpace
    wMap.wrapS = T.ClampToEdgeWrapping
    wMap.wrapT = T.ClampToEdgeWrapping
    wMap.anisotropy = 4
    const wMat = new T.MeshStandardMaterial({
      color: '#ebe6e0',
      map: wMap,
      vertexColors: true,
      roughness: 0.46,
      metalness: 0.06,
      emissive: '#ffeedc',
      emissiveIntensity: 0.54,
      side: T.FrontSide,
    })
    wMat.customProgramCacheKey = () => 'diffuse-emissive-v1'
    wMat.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;',
      )
    }
    const wMesh = new T.Mesh(wg, wMat)
    wMesh.name = 'Bright Bypass · ivory wing wainscot panels'
    shell.add(wMesh)
  }

  // Seamless 256px ivory shell plaster companion field framing M12 wing panels (+1 draw, static shellG only).
  // World-space continuous 1.6 m RepeatWrapping UV with positive unit scale; strictly off doorsG & Reveal flat.
  {
    const pPos = [],
      pNorm = [],
      pCol = [],
      pUv = [],
      pIdx = [],
      S = 1.6
    function plasterWall(x0, x1, y0, y1, z, botShade, topShade) {
      const base = pPos.length / 3
      const X0 = x0 - 30,
        X1 = x1 - 30,
        Z = -z
      pPos.push(X0, y0, Z, X1, y0, Z, X1, y1, Z, X0, y1, Z)
      pNorm.push(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1)
      pUv.push(X0 / S, y0 / S, X1 / S, y0 / S, X1 / S, y1 / S, X0 / S, y1 / S)
      pCol.push(...botShade, ...botShade, ...topShade, ...topShade)
      pIdx.push(base, base + 1, base + 2, base, base + 2, base + 3)
    }
    function plasterSoffit(x0, x1, z0, z1, y, frontShade, backShade) {
      const base = pPos.length / 3
      const X0 = x0 - 30,
        X1 = x1 - 30,
        Z0 = -z0,
        Z1 = -z1
      pPos.push(X0, y, Z0, X0, y, Z1, X1, y, Z1, X1, y, Z0)
      pNorm.push(0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0)
      pUv.push(X0 / S, z0 / S, X0 / S, z1 / S, X1 / S, z1 / S, X1 / S, z0 / S)
      pCol.push(...frontShade, ...backShade, ...backShade, ...frontShade)
      pIdx.push(base, base + 1, base + 2, base, base + 2, base + 3)
    }
    // Broad upper colonnade plaster surround wall behind M12 wing bays, west/east stiles & upper attic frieze.
    plasterWall(2.02, 9.98, 1.52, 5.62, 59.942, [0.92, 0.9, 0.88], [0.99, 0.98, 0.97])
    // Six blind-arcade architectural pilasters (2.5 mm in front of stone pilaster face, 33 mm behind protruding teal/gold strips).
    for (let i = 0; i < 3; i++)
      for (const s of both) {
        const px = 3.576 + i * 2.48 + s * 1.108
        plasterWall(px - 0.137, px + 0.137, 1.6685, 3.0315, 59.74, [0.91, 0.89, 0.87], [0.99, 0.98, 0.97])
      }
    // Foreground Slab G plaster fascia band (3 mm in front of stone fascia, 6 mm behind 16 gold stars).
    plasterWall(2.005, 9.995, 1.199, 1.458, 55.988, [0.36, 0.15, 0.3], [0.46, 0.2, 0.36])
    // Slab G underside plaster soffit overhanging the M12 undercroft dado wing bays (normal -Y).
    plasterSoffit(2.02, 9.99, 56.01, 59.904, 1.132, [0.9, 0.88, 0.85], [0.82, 0.8, 0.78])
    // Undercroft dado plaster backing & framing stiles behind the 6 M12 dado wing bays.
    plasterWall(2.02, 9.98, 0.15, 1.135, 59.908, [0.93, 0.91, 0.88], [0.85, 0.83, 0.81])
    const pg = new T.BufferGeometry()
    pg.setAttribute('position', new T.Float32BufferAttribute(pPos, 3))
    pg.setAttribute('normal', new T.Float32BufferAttribute(pNorm, 3))
    pg.setAttribute('color', new T.Float32BufferAttribute(pCol, 3))
    pg.setAttribute('uv', new T.Float32BufferAttribute(pUv, 2))
    pg.setIndex(pIdx)
    const pMap = new T.TextureLoader().load(m12PlasterFieldUrl, requestRedraw)
    pMap.colorSpace = T.SRGBColorSpace
    pMap.wrapS = T.RepeatWrapping
    pMap.wrapT = T.RepeatWrapping
    pMap.anisotropy = 4
    const pMat = new T.MeshStandardMaterial({
      color: '#ebe6e0',
      map: pMap,
      vertexColors: true,
      roughness: 0.78,
      metalness: 0,
      emissive: '#ffeedc',
      emissiveIntensity: 0.5,
      side: T.FrontSide,
    })
    pMat.customProgramCacheKey = () => 'diffuse-emissive-v1'
    pMat.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;',
      )
    }
    const pMesh = new T.Mesh(pg, pMat)
    pMesh.name = 'Bright Bypass · ivory shell plaster field'
    shell.add(pMesh)
  }

  // Follow the same ten pad extents as fittings, including the 80 mm datum.
  const stairs = ctx.D.items.find(q => q.k === 'stairs' && q.l === '0' && q.tag === 'Grin')
  const [, start, width, length] = stairs.b,
    step = length / 10,
    rise = stairs.h / 10
  for (let j = 0; j < 10; j++) {
    const z = start + step * j,
      y = 0.08 + rise * (j + 1)
    const band = (x, w, c, t, v) => {
      const a = x - w / 2,
        b = x + w / 2,
        front = z - 0.004 - v,
        top = y + 0.004 + v
      quad([a, y - rise, front], [b, y - rise, front], [b, top, front], [a, top, front], shade(c, 0.46), shade(c, 0.54), c, c)
      quad([a, top, front], [b, top, front], [b, top, z + step], [a, top, z + step], t, t, shade(t, 0.58), shade(t, 0.7))
    }
    // Warm cream-apricot marble treads with overhanging bullnose lip.
    band(0, width, '#b8715e', cream, 0)
    box([0, y - 0.006, z - 0.011], width + 0.02, 0.032, 0.028, stone, ivory)
    // Plush royal-crimson velvet carpet runner with deep riser occlusion & woven double-gold borders.
    band(0, 2.66, velvet, '#c81b44', 0.005)
    quad(
      [-1.08, y + 0.011, z + 0.04],
      [1.08, y + 0.011, z + 0.04],
      [1.08, y + 0.011, z + step - 0.04],
      [-1.08, y + 0.011, z + step - 0.04],
      '#dd2951',
      '#dd2951',
      berry,
      berry,
    )
    // Cylindrical golden brass stair nosing rod tucked in every riser-tread crease!
    wire([[-1.35, y - rise + 0.02, z + 0.015], [1.35, y - rise + 0.02, z + 0.015]], 0.017, gold, 6)
    for (const s of both) {
      jewel([s * 1.365, y - rise + 0.02, z + 0.015], 0.028, 0.026, gold, ivory, 5)
      for (const x of [1.195, 1.268]) band(s * x, 0.02, gold, lemon, 0.007)
      box([s * 1.655, y - 0.012, z - 0.014], 0.685, 0.04, 0.038, brass, lemon)
      // Clean painted balustrade shadow band along outer terrazzo margins.
      quad(
        [s * 1.96, y + 0.009, z],
        [s * 1.82, y + 0.009, z],
        [s * 1.79, y + 0.009, z + step],
        [s * 1.96, y + 0.009, z + step],
        '#995e60',
        '#cfa089',
        '#8c5258',
        '#a66d68',
      )
    }
  }
  // Flush royal-crimson carpet entry apron spilling smoothly onto the foreground paving.
  quad(
    [-1.33, 0.04, start - 0.78],
    [1.33, 0.04, start - 0.78],
    [1.33, 0.04, start + 0.01],
    [-1.33, 0.04, start + 0.01],
    berry,
    berry,
    '#d6224b',
    '#d6224b',
  )
  for (const s of both)
    for (const x of [1.195, 1.268]) {
      quad(
        [s * (x - 0.01), 0.042, start - 0.78],
        [s * (x + 0.01), 0.042, start - 0.78],
        [s * (x + 0.01), 0.042, start + 0.01],
        [s * (x - 0.01), 0.042, start + 0.01],
        gold,
        lemon,
        lemon,
        gold,
      )
    }
  // Ornate brass ball-finial balustrades with sloped peacock-teal & gold inlaid fascia panels.
  // Strictly stays at or below handrail height (y=1.03..2.47) so left ticket press & usher stay 100% clear!
  for (const s of both) {
    const x = s * 1.965,
      p = t => [x, 1.03 + t * rise, start + 0.083 + t * step]
    const top0 = p(0),
      top1 = p(9.65),
      bot0 = addScaled(top0, [0, -0.58, 0]),
      bot1 = addScaled(top1, [0, -0.58, 0])
    // Recessed peacock-teal sloped balustrade panel visible on both sides, framed in gold.
    for (const f of both) {
      const o = f * 0.032
      quad(
        addScaled(bot0, [o, 0, 0]),
        addScaled(bot1, [o, 0, 0]),
        addScaled(top1, [o, -0.05, 0]),
        addScaled(top0, [o, -0.05, 0]),
        navy,
        sea,
        jade,
        sea,
      )
      wire([addScaled(bot0, [o * 1.15, 0.06, 0]), addScaled(bot1, [o * 1.15, 0.06, 0])], 0.015, gold, 4)
      wire([addScaled(top0, [o * 1.15, -0.1, 0]), addScaled(top1, [o * 1.15, -0.1, 0])], 0.015, gold, 4)
    }
    // Chunky beveled golden handrail & bottom brass stringer molding.
    wire([top0, top1], 0.052, gold, 8)
    wire([addScaled(top0, [0, 0.028, 0]), addScaled(top1, [0, 0.028, 0])], 0.024, lemon, 5)
    wire([bot0, bot1], 0.042, brass, 6)
    // Four sculpted 4-point golden stars inlaid cleanly along the teal sloped balustrade panel.
    for (let i = 0; i < 4; i++) {
      const q = addScaled(p(i * 2.35 + 1.25), [0, -0.295, 0])
      for (const f of both) local([q[0] + f * 0.042, q[1], q[2]], (f * pi) / 2, 1, () => star([0, 0, 0], 0.062, 0.108, gold, ivory))
    }
    // Stout fluted brass newel posts (bottom & top) + intermediate vertical gold pilasters.
    for (const j of [0, 3.2, 6.4, 9.65]) {
      const q = p(j),
        foot = addScaled(q, [0, j === 0 ? -0.96 : -0.82, 0])
      const big = j === 0 || j === 9.65
      wire([q, foot], big ? 0.055 : 0.034, big ? gold : brass, 8)
      turned(foot, [[0, big ? 0.115 : 0.072, copper], [0.11, big ? 0.102 : 0.064, gold], [0.18, big ? 0.068 : 0.038, lemon]], 8)
      jewel(q, big ? 0.092 : 0.068, big ? 0.11 : 0.085, gold, ivory, 6)
    }
    // Hero faceted golden diamond-ball finial crowning the foreground bottom newel post.
    turned(
      addScaled(top0, [0, 0.095, 0]),
      [[-0.09, 0, copper], [-0.06, 0.085, brass], [0, 0.132, gold], [0.065, 0.118, lemon], [0.155, 0, ivory]],
      8,
    )
  }
  // Flush sunlit lavender & seafoam paving under the bypass. Zero curb, zero obstacles.
  function paving(x0, x1, z0, z1, y, c, d) {
    quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], c, c, d, d)
  }
  for (let j = 0; j < 8; j++) {
    const c0 = j % 2 ? '#a99ec8' : '#98b6c4',
      c1 = j >= 5 ? '#8a78ad' : '#b8b5d2'
    paving(-9, 2, 52 + j, 53 + j, 0.032, c0, c1)
    // Warmer sunlit lavender-cream paving across the right family bypass lane.
    paving(2, 10, 52 + j, 53 + j, 0.032, j % 2 ? '#b7a4d2' : '#a8b6cf', j >= 5 ? '#9b82bd' : '#cab8dc')
    for (let i = -8; i <= 9; i++) paving(i, i + 0.01, 52 + j, 53 + j, 0.034, '#7a6a98', '#74638c')
  }
  // Flush brass guidance ribbons (including z=57.95 & z=59.55 clearly visible in roomBypass).
  for (const z of [52.22, 55.38, 56.83, 57.95, 59.55]) {
    const x0 = z > 57 ? 2 : -9
    paving(x0, 10, z, z + 0.115, 0.036, brass, gold)
    paving(x0, 10, z + 0.082, z + 0.102, 0.037, lemon, ivory)
  }
  // Crisp sunlit ivory-and-gold right-pointing floor chevrons guiding families down the right bypass!
  function chevronRow(xStart, zMid, scale = 1) {
    for (let i = 0; i < 3; i++)
      for (const s of both) {
        const a = xStart + i * 0.34 * scale
        quad(
          [a, 0.042, zMid + s * 0.36 * scale],
          [a + 0.16 * scale, 0.042, zMid + s * 0.36 * scale],
          [a + 0.36 * scale, 0.042, zMid],
          [a + 0.2 * scale, 0.042, zMid],
          gold,
          ivory,
          ivory,
          lemon,
        )
      }
  }
  chevronRow(3.25, 58.68, 1.08)
  chevronRow(6.15, 58.68, 1.02)
  for (const x of [-6, -3, 0, 3, 6]) for (const z of [53.82, 55.99]) chevronRow(x, z, 0.88)
  // Right bypass warm cream-stone dado plinth, brass baseboard & Slab G fascia trim.
  box([6, 1.31, 56.006], 7.994, 0.29, 0.03, stone, cream)
  box([6, 1.165, 56.002], 7.994, 0.068, 0.038, copper, gold)
  box([6, 1.482, 56.009], 7.994, 0.048, 0.04, gold, lemon)
  for (let i = 0; i < 16; i++) star([2.25 + i * 0.5, 1.338, 55.982], 0.042, 0.072, gold, ivory)
  // Warm sunlit cream-sandstone dado wall under Slab G closing any dark undercroft void cleanly.
  quad([2.02, 0.03, 59.91], [10, 0.03, 59.91], [10, 1.16, 59.91], [2.02, 1.16, 59.91], stone, stone, cream, cream)
  quad([2.02, 0.03, 59.89], [10, 0.03, 59.89], [10, 0.15, 59.89], [2.02, 0.15, 59.89], copper, brass, lemon, gold)
  for (let i = 1; i < 6; i++) {
    const x = 2.02 + i * 1.32 - 0.01
    quad(
      [x, 0.15, 59.898],
      [x + 0.02, 0.15, 59.898],
      [x + 0.02, 1.14, 59.898],
      [x, 1.14, 59.898],
      '#bda089',
      '#bda089',
      '#caa98f',
      '#caa98f',
    )
  }
  // The landing before the Grin wears the hall's plum star carpet: a dark ground, a brass edge and two sizes of gold stars.
  {
    const y = 1.53,
      deep = '#35102f',
      lit = '#4c1742',
      flat = (x, z, r, c) => {
        for (let k = 0; k < 8; k++) {
          const q = n => {
            const R = n % 2 ? r * 0.36 : r
            return [x + R * cos((n * pi) / 4), y + 0.004, z + R * sin((n * pi) / 4)]
          }
          tri([x, y + 0.004, z], q(k), q(k + 1), c, c, c)
          tri([x, y + 0.004, z], q(k + 1), q(k), c, c, c)
        }
      }
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 4; j++)
        paving(2 + i, 3 + i, 56 + j * 0.985, 56 + (j + 1) * 0.985, y, (i + j) % 2 ? deep : lit, (i + j) % 2 ? '#3e1337' : '#551b49')
    for (const [z, w] of [[56.1, 0.07], [59.62, 0.07]])
      paving(2.1, 9.9, z, z + w, y + 0.003, '#a8762c', '#c08a36')
    for (let i = 0; i < 13; i++)
      for (let j = 0; j < 5; j++)
        flat(2.55 + i * 0.58 + (j % 2) * 0.29, 56.55 + j * 0.68, (i * 3 + j * 5) % 4 ? 0.07 : 0.15, (i + j) % 3 ? '#c08a36' : '#d9a7bd')
  }
  // Warm underside soffit beneath overhanging Slab G so no raw grey underside shows.
  quad([2.02, 1.135, 56.01], [10, 1.135, 56.01], [10, 1.135, 59.92], [2.02, 1.135, 59.92], '#cbb095', '#cbb095', stone, stone)
  flush(fit, 'Bright Bypass · amber paving, brocade treads and rails')
  return {lantern}
}
