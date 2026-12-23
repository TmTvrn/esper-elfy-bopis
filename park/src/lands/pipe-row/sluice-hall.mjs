// The Goo Sluice: the steel tank hall, drawn from its own corner and seen in a mirror.
import {workshop, acid, iron, teal, rust, gilt, loadTex, gold, pi, vec, ink, red, amber, bone} from '../../props/hall-workshop.mjs'
import * as THREE from 'three'
import m01SteelBaseUrl from '../../../assets/materials/goo-sluice/m01-sluice-steel-base-512.webp?inline'
import m01SteelRoughUrl from '../../../assets/materials/goo-sluice/m01-sluice-steel-roughness-512.webp?inline'
import m01SteelNormUrl from '../../../assets/materials/goo-sluice/m01-sluice-steel-normal-gl-512.png?inline'
import m01DecalsUrl from '../../../assets/materials/goo-sluice/m01-sluice-decals-1024.webp?inline'

export function buildSluiceHall(group) {
  const {add, bulb, box, rod, curve, ring, finish} = workshop(group)
  const sides = [-1, 1]
  const moss = 0x428e32,
    slime = 0x77dc2e,
    copper = 0x8d4436,
    steel = 0x426575
  const slate = 0x303444,
    shadow = 0x0e1620

  const berry = 0xab2659,
    algae = 0x197943,
    lime = 0x8de623
  // Flat facets catch cool light on Gloxnor's crust. Reuse the opaque workshop batch.
  const rock = (c, p, w, h, d, angle = 0) => add(new THREE.IcosahedronGeometry(1, 0).scale(w, h, d), c, p, angle)
  // Taper a thick root into a hanging strand with a luminous meniscus.
  function drip(x, y, z, length, r) {
    const end = y - length + r * 0.65
    rod(lime, [x, y, z], [x, y - length * 0.32, z], r, r * 0.34, 7)
    rod(slime, [x, y - length * 0.32, z], [x, end, z], r * 0.34, r * 0.18, 6)
    rod(acid, [x, end + r * 0.65, z], [x, end, z], r * 0.2, r * 0.48, 7)
    rod(acid, [x, end, z], [x, end - r * 0.56, z], r * 0.48, 0.004, 7)
  }

  // The 6 m slot sits above the walk. The shoulders are low enough for the Loop plate.
  for (const s of sides) {
    box(iron, [s * 4.5, 5.26, 10], 3, 0.24, 16)
    box(iron, [s * 2.91, 7.91, 10], 0.16, 5.68, 16)
    for (let i = 0; i < 3; i++) {
      const x = (3.45 + 0.98 * i) * s
      rod(i === 1 ? copper : teal, [x, 4.68, 2], [x, 4.68, 18], 0.39)
      for (const z of [2.5, 6.1, 10.1, 13.5, 16.6]) rod(iron, [x, 4.68, z], [x, 4.68, z + 0.14], 0.455)
    }
    rod(copper, [s * 2.55, 7.5, 2], [s * 2.55, 7.5, 18], 0.22)
    // Amber aisle guides and the dry side of the grating are true size throughout.
    box(rust, [s * 2.018, 0.017, 10], 0.115, 0.034, 16)
    box(iron, [s * 1.84, 0.018, 10], 0.19, 0.035, 16)
    for (let i = 0; i < 20; i++) box(gilt, [s * 1.84, 0.04, 2.45 + i * 0.79], 0.103, 0.02, 0.39)
    for (let z = s < 0 ? 8 : 3; z < 18; z += 2.5) {
      rod(iron, [s * 3.86, 4.69, z], [s * 3.86, 3.53, z], 0.054)
      rod(copper, [s * 3.86, 3.64, z], [s * 3.86, 3.53, z], 0.15, 0.42)
      bulb(gilt, [s * 3.86, 3.53, z], 0.34, 0.1, 0.34)
    }
  }
  box(teal, [0, 10.68, 10], 5.9, 0.21, 16)
  box(iron, [0, 0.012, 10], 3.55, 0.024, 16)
  // M01 weathered petrol-blue steel PBR grating slats & top ribs (+1 draw call, planar 2 m repeat).
  {
    const gPos = [],
      gNorm = [],
      gUv = [],
      gIdx = []
    const addSteelBox = (cx, cy, cz, sx, sy, sz) => {
      const g = new THREE.BoxGeometry(sx, sy, sz)
      g.translate(cx, cy, cz)
      const pos = g.attributes.position
      const norm = g.attributes.normal
      const offset = gPos.length / 3
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i),
          y = pos.getY(i),
          z = pos.getZ(i)
        const nx = norm.getX(i),
          ny = norm.getY(i)
        gPos.push(x, y, z)
        gNorm.push(nx, ny, norm.getZ(i))
        // Horizontal top/bottom faces: exact planar U = localX / 2.0, V = localZ / 2.0 (2 m repeat).
        // Vertical rib edges: non-degenerate planar projection along the rib's long axis + height.
        if (Math.abs(ny) > 0.5) gUv.push(x / 2.0, z / 2.0)
        else if (Math.abs(nx) > 0.5) gUv.push(z / 2.0, y / 2.0)
        else gUv.push(x / 2.0, y / 2.0)
      }
      for (const idx of g.index.array) gIdx.push(offset + idx)
      g.dispose()
    }
    for (let i = 0; i < 96; i++) addSteelBox(0, 0.029, 2.08 + i / 6, 3.5, 0.011, 0.092)
    for (let i = -7; i <= 7; i++) addSteelBox(i * 0.24, 0.035, 10, 0.042, 0.009, 16)
    const grateGeo = new THREE.BufferGeometry()
    grateGeo.setAttribute('position', new THREE.Float32BufferAttribute(gPos, 3))
    grateGeo.setAttribute('normal', new THREE.Float32BufferAttribute(gNorm, 3))
    grateGeo.setAttribute('uv', new THREE.Float32BufferAttribute(gUv, 2))
    grateGeo.setIndex(gIdx)
    const grateMesh = new THREE.Mesh(
      grateGeo,
      new THREE.MeshStandardMaterial({
        map: loadTex(m01SteelBaseUrl, {srgb: true, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping}),
        roughnessMap: loadTex(m01SteelRoughUrl, {srgb: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping}),
        normalMap: loadTex(m01SteelNormUrl, {srgb: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping}),
        normalScale: new THREE.Vector2(0.65, 0.65),
        roughness: 1.0,
        metalness: 0.18,
        side: THREE.DoubleSide,
      }),
    )
    grateMesh.name = 'Sluice • weathered steel grating'
    group.add(grateMesh)
  }

  // Pipe ribs tighten from 4.64 m pitch to 1.35 m. Their ends turn into the side mains.
  const ribs = [2.53, 7.17, 9.9, 12.65, 14.75, 16.25, 17.6]
  ribs.forEach((z, i) => {
    const r = 0.365 - 0.018 * i,
      y = 9.17 - i * 0.72
    const rib = [
      [-5.83, 3.95, z],
      [-3.28, 4.04, z],
      [-2.38, 4.67, z],
      [-2.06, Math.max(y - 1.67, 4.85), z],
      [-1.5, y - 0.52, z],
      [0, y, z],
      [1.5, y - 0.52, z],
      [2.06, Math.max(y - 1.67, 4.85), z],
      [2.38, 4.67, z],
      [3.28, 4.04, z],
      [5.83, 3.95, z],
    ]
    curve(i < 4 ? (i % 3 === 1 ? berry : steel) : i % 3 === 1 ? 0x5a1836 : 0x25374a, rib, r)
    for (const s of sides) {
      rod(iron, [3.87 * s, 4.04, z], [4.08 * s, 4.03, z], r + 0.076)
      rod(rust, [2.35 * s, 4.68, z], [2.25 * s, 4.85, z], r + 0.066)
      rod(iron, [1.38 * s, y - 0.45, z], [1.16 * s, y - 0.31, z], r + 0.075)
      rod(copper, [1.27 * s, y - 0.39, z], [1.21 * s, y - 0.35, z], r + 0.09)
    }
    // Riveted sleeve and a sagging sheet of green on the far tunnel arches.
    if (i >= 2) {
      for (const side of sides) {
        rod(berry, [side * 2.75, 4.3, z], [side * 2.58, 4.49, z], r + 0.061)
        bulb(gold, [side * 2.62, 4.37, z - r - 0.04], 0.06)
      }
      const h = Math.max(4.26, y - 0.83)
      curve(moss, [[-1.92, h - 0.43, z], [-1.33, h - 0.59, z], [-0.85, h - 0.48, z], [-0.36, h + 0.33, z]], 0.068)
      drip(-1.08, h - 0.51, z, 0.21 + 0.08 * (6 - i), 0.105)
    }
    rod(shadow, [0, y, z], [0, y - 0.62, z], 0.052)
    rod(iron, [0, y - 0.55, z], [0, y - 0.72, z], 0.14, 0.4 - i * 0.023)
    bulb(gilt, [0, y - 0.711, z], 0.3 - i * 0.02, 0.09, 0.29 - i * 0.02)
    for (const side of sides) {
      const x = side * (0.22 - i * 0.012)
      rod(iron, [x, y - 0.68, z], [x * 0.78, y - 0.83, z], 0.018)
      rod(iron, [x * 0.78, y - 0.83, z], [0, y - 0.85, z], 0.018)
    }
    if (i >= 2 && i <= 5) {
      const side = i % 2 ? 1 : -1
      curve(algae, [[side * 2.14, y - 1.33, z], [side * 1.35, y - 1.21, z - 0.14], [side * 0.58, y - 0.35, z]], 0.085)
      drip(side * 1.36, y - 1.19, z - 0.14, 0.37 + 0.14 * (5 - i), 0.114)
      drip(side * 1.04, y - 0.96, z - 0.13, 0.28, 0.068)
    }
  })

  // West tank. A faceted green core is enclosed by slanted hoops, low guide lamps and valves.
  box(iron, [-3.97, 0.32, 10], 3.74, 0.64, 16)
  box(moss, [-4, 0.87, 10], 3.53, 0.82, 15.84)
  box(slime, [-4, 1.22, 10], 3.49, 0.23, 15.79)
  for (let i = 0; i < 64; i++) {
    const z = 2.28 + i * 0.244,
      r = 0.085 + 0.13 * Math.sin(i * 5.21) ** 2
    bulb(i % 4 ? slime : acid, [-2.68 - 0.32 * Math.sin(i * 1.87), 1.25, z], r, r * 1.67, r)
    bulb(i % 5 ? slime : acid, [-2.24, 0.9 + 0.13 * Math.sin(i * 4.37), z], 0.07, r, r)
  }
  for (const [x, y, r, c] of [[-2.23, 0.61, 0.115, copper], [-2.47, 1.48, 0.11, iron], [-2.51, 1.6, 0.057, rust]]) {
    rod(c, [x, y, 2], [x, y, 18], r)
  }
  for (let i = 0; i <= 8; i++) {
    const z = 2.25 + 1.94 * i
    rod(rust, [-2.21, 0.54, z], [-2.46, 1.53, z], 0.105)
    rod(iron, [-2.46, 1.53, z], [-5.84, 1.53, z], 0.097)
    for (let j = 0; j < 3; j++) rod(gold, [-2.21 - 0.1 * j, 0.68 + 0.35 * j, z], [-2.106 - 0.1 * j, 0.68 + 0.35 * j, z], 0.046, 0.043, 6)
    if (i === 8) continue
    // Green foam curls behind the rim. Cage lamps face out of the tank skin.
    curve(slime, [[-2.195, 0.78, z], [-2.19, 1.12, z + 0.55], [-2.2, 0.91, z + 1.42], [-2.19, 1.03, z + 1.94]], 0.046)
    for (let j = 0; j < 3; j++) {
      const t = z + 0.56 + j * 0.51
      rod(gold, [-2.17, 0.61, t], [-2.093, 0.61, t], 0.046, 0.041, 6)
      box(j === 1 ? berry : rust, [-2.093, 0.33, t], 0.02, 0.42, 0.39)
    }
    bulb(copper, [-2.24, 0.34, z + 0.9], 0.129, 0.26, 0.44)
    bulb(gilt, [-2.09, 0.34, z + 0.9], 0.042, 0.151, 0.321)
    for (const dz of [0.82, 0.98]) box(iron, [-2.055, 0.34, z + dz], 0.047, 0.37, 0.033)
    rod(copper, [-2.73, 0.47, z + 0.22], [-2.15, 0.47, z + 0.22], 0.43)
    rod(iron, [-2.19, 0.47, z + 0.22], [-2.115, 0.47, z + 0.22], 0.31)
  }
  // M01 batched tank decals (+1 draw call): exact UV rects from m01-goo-sluice/manifest.json (flipY=true).
  {
    const DECAL_UV = {
      drip: {u0: 0.048828, v0: 0.655273, u1: 0.451172, v1: 0.844727},
      gauge: {u0: 0.550781, v0: 0.621094, u1: 0.948242, v1: 0.879883},
      flange: {u0: 0.048828, v0: 0.193359, u1: 0.450195, v1: 0.307617},
      splash: {u0: 0.583008, v0: 0.095703, u1: 0.916016, v1: 0.404297},
    }
    const dPos = [],
      dNorm = [],
      dUv = [],
      dIdx = []
    // East-facing quad (+x normal, optional slight tilt xTop -> xBot) with u0 south (-z) to u1 north (+z).
    const addEastDecal = (xTop, xBot, yTop, yBot, zMid, width, rect) => {
      const o = dPos.length / 3
      const z0 = zMid - width * 0.5,
        z1 = zMid + width * 0.5
      const dx = xTop - xBot,
        dy = yTop - yBot,
        len = Math.hypot(dx, dy) || 1
      const nx = dy / len,
        ny = -dx / len
      dPos.push(xBot, yBot, z0, xBot, yBot, z1, xTop, yTop, z1, xTop, yTop, z0)
      for (let k = 0; k < 4; k++) dNorm.push(nx, ny, 0)
      dUv.push(rect.u0, rect.v0, rect.u1, rect.v0, rect.u1, rect.v1, rect.u0, rect.v1)
      dIdx.push(o, o + 1, o + 2, o, o + 2, o + 3)
    }
    // Hammered copper flange rivet bands centered on all 9 tank hoops (1.94 m centres).
    for (let i = 0; i <= 8; i++) {
      const z = 2.25 + 1.94 * i
      addEastDecal(-2.35, -2.31, 1.59, 1.37, z, 0.78, DECAL_UV.flange)
    }
    // Chartreuse acid-goo drip skirts hanging below the rim rail in alternating inter-hoop bays.
    for (const i of [0, 2, 3, 6]) {
      const zMid = 2.25 + 1.94 * i + 0.97
      addEastDecal(-2.155, -2.135, 1.35, 0.83, zMid, 1.12, DECAL_UV.drip)
    }
    // Acid-goo splash splatters on alternate tank wall bays (skipping i=5 near Quiver Glop plinth).
    for (const i of [1, 4, 7]) {
      const zMid = 2.25 + 1.94 * i + 0.97
      addEastDecal(-2.135, -2.135, 1.173, 0.747, zMid, 0.46, DECAL_UV.splash)
    }
    // Pressure-valve dial & flow-arrow pictograms centered on selected lower iron valve drum faces.
    for (const i of [0, 2, 4, 6]) {
      const zVal = 2.25 + 1.94 * i + 0.235
      addEastDecal(-2.106, -2.106, 0.442, 0.278, zVal, 0.25, DECAL_UV.gauge)
    }
    const decalGeo = new THREE.BufferGeometry()
    decalGeo.setAttribute('position', new THREE.Float32BufferAttribute(dPos, 3))
    decalGeo.setAttribute('normal', new THREE.Float32BufferAttribute(dNorm, 3))
    decalGeo.setAttribute('uv', new THREE.Float32BufferAttribute(dUv, 2))
    decalGeo.setIndex(dIdx)
    const decalMesh = new THREE.Mesh(
      decalGeo,
      new THREE.MeshStandardMaterial({
        map: loadTex(m01DecalsUrl, {srgb: true, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping}),
        roughness: 0.62,
        metalness: 0.05,
        transparent: true,
        depthWrite: false,
        alphaTest: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        side: THREE.DoubleSide,
      }),
    )
    decalMesh.name = 'Sluice • tank decals'
    group.add(decalMesh)
  }

  // A cut pipe and a sealed high return across the aisle. The spill drains into the west tank.
  function flange(x, y, z, r) {
    ring(iron, [x, y, z], r, 0.139)
    ring(rust, [x, y, z - 0.075], r, 0.098)
    bulb(shadow, [x, y, z], r, 0.99 * r, 0.05)
    for (let i = 0; i < 10; i++) bulb(gold, [x + r * Math.cos((i * pi) / 5), y + r * Math.sin((i * pi) / 5), z - 0.17], 0.049)
  }
  // The mouth clears the silhouette of the hand from the entrance. A raised
  // funnel keeps all runoff above the carts and away from the black-water trough.
  curve(berry, [[-2.1, 8, 10], [0.8, 7, 10], [2.16, 6.26, 9.2], [2.54, 5.12, 7.4], [2.54, 5.12, 5.8]], 0.61)
  for (const z of [6.15, 6.94]) rod(iron, [2.54, 5.12, z], [2.54, 5.12, z + 0.12], 0.695)
  flange(2.54, 5.12, 5.79, 0.62)
  ring(copper, [2.54, 5.12, 5.68], 0.47, 0.045)
  for (let i = -2; i <= 2; i++) {
    const x = 2.54 + i * 0.133,
      edge = Math.abs(i)
    const fall = [[x, 4.96, 5.71], [x, 4.9, 5.15], [x, 4.66, 4.76], [x - i * 0.044, 4.21, 4.56], [x - i * 0.066, 3.78, 4.56]]
    curve([algae, lime, slime, acid, moss][i + 2], fall, 0.117)
    if (edge === 1)
      curve(
        acid,
        fall.map(([a, b, c]) => [a - 0.045, b + 0.01, c - 0.11]),
        0.023,
      )
  }
  // A short splash guard and ribbed underside read from below the catch basin.
  for (const s of sides) {
    rod(gold, [2.54, 3.52, 4.78], [2.54 + s * 0.56, 3.73, 4.78], 0.04)
    rod(gold, [2.54, 3.52, 4.78], [2.54, 3.73, 4.78 + s * 0.56], 0.04)
  }
  rod(iron, [2.54, 3.57, 4.78], [2.54, 3.76, 4.78], 0.29, 0.64)
  rod(rust, [2.54, 3.73, 4.78], [2.54, 3.8, 4.78], 0.67)
  rod(slime, [2.54, 3.8, 4.78], [2.54, 3.84, 4.78], 0.6)
  for (let i = 0; i < 7; i++) {
    const x = 2.54 + 0.34 * Math.cos(i * 1.9),
      z = 4.78 + 0.31 * Math.sin(i * 1.9)
    bulb(i % 2 ? acid : lime, [x, 3.86, z], 0.073, 0.095, 0.073)
  }
  curve(
    copper,
    [[2.54, 3.65, 4.78], [2.3, 3.79, 7.8], [1.91, 3.76, 8.91], [-1.31, 3.76, 9.42], [-3.34, 3.76, 9.42], [-3.64, 2.62, 9.42]],
    0.18,
  )
  rod(slime, [-3.64, 2.66, 9.42], [-3.64, 1.29, 9.42], 0.164)
  for (let i = 0; i < 3; i++) {
    const z = 11.5 + i * 2.4
    rod(rust, [-5.74, 3.13, z], [-3.47, 3.13, z], 0.52)
    rod(iron, [-3.66, 3.13, z], [-3.43, 3.13, z], 0.58)
    curve(slime, [[-3.52, 3.13, z], [-3, 2.79, z], [-2.88, 1.22, z]], 0.187)
    rod(acid, [-3.37, 2.85, z - 0.15], [-3.28, 1.29, z - 0.15], 0.052)
  }

  // Gloxnor in art-goo shares these corrugated pressure lines. Both dive
  // into the wet side of the shoulder, leaving the lane free below.
  for (const path of [
    [[-5.76, 2.01, 5.12], [-5.14, 2.36, 5.05], [-4.59, 2.93, 5.42], [-4.13, 3.24, 6.34], [-4.63, 3.48, 7.15]],
    [[-2.53, 4.04, 7.14], [-2.17, 4.56, 6.67], [-1.92, 5.22, 6.86], [-1.83, 5.63, 7.64], [-2, 5.48, 8.4]],
  ]) {
    curve(0x722b69, path, 0.142)
    const hose = new THREE.CatmullRomCurve3(path.map(vec))
    for (let j = 1; j < 19; j++) {
      rod(0x992e82, hose.getPointAt((j - 0.33) / 19).toArray(), hose.getPointAt((j + 0.33) / 19).toArray(), 0.159, 0.156, 8)
    }
  }
  curve(slime, [[-4.68, 3.93, 6.87], [-4.18, 3.41, 6.34], [-3.76, 2.78, 5.65], [-3.64, 2.46, 4.96]], 0.117)
  drip(-3.64, 2.46, 4.96, 1.12, 0.111)

  // Receding falls over the wet bank. Spacing tightens like the ribs so the run feels longer.
  for (const [i, z] of [9.9, 11.9, 13.6, 15.0, 16.15, 17.1].entries()) {
    const r = 0.13 - 0.012 * i
    rod(acid, [-2.95, 4.3, z], [-2.95, 1.32, z], r)
    bulb(slime, [-2.95, 1.3, z], r * 3.2, 0.07, r * 3.2)
    rod(rust, [-3.2, 4.42, z], [-2.85, 4.42, z], r + 0.12)
  }
  ribs.forEach((z, i) => {
    curve(slime, [[-2.45, 4.62, z], [-2.55, 4.0, z + 0.05], [-2.6, 3.1 + 0.1 * i, z + 0.08]], 0.06)
    bulb(acid, [-2.6, 3.05 + 0.1 * i, z + 0.08], 0.08, 0.15, 0.08)
  })

  // The last 6 m. A bulkhead closes the vault end, so no upper-floor sign breaks the story.
  // A riveted pipe mouth then squeezes the guest to 5.1 m before the quieter outfall room,
  // where the leak runs right along the ceiling and the floor chevrons turn to the exit.
  box(teal, [0, 8.05, 18.12], 6.0, 5.5, 0.2)
  ring(rust, [0, 8.0, 18.0], 1.7, 0.24)
  bulb(shadow, [0, 8.0, 18.02], 1.6, 1.6, 0.06)
  for (let i = 0; i < 12; i++) bulb(gold, [1.7 * Math.cos((i * pi) / 6), 8 + 1.7 * Math.sin((i * pi) / 6), 17.86], 0.07)
  // Straight jambs keep the barrel clear of the four-metre cart envelope.
  const arch = [[-2.65, 0.05, 18.05], [-2.65, 2.5, 18.05]]
  for (let i = 0; i <= 8; i++) {
    const a = (i * pi) / 8
    arch.push([-2.65 * Math.cos(a), 3.55 + 1.4 * Math.sin(a), 18.05])
  }
  arch.push([2.65, 2.5, 18.05], [2.65, 0.05, 18.05])
  curve(iron, arch, 0.3)
  curve(
    rust,
    arch.map(([x, y, z]) => [x * 0.93, y * 0.95, z - 0.2]),
    0.12,
  )
  // Casting bay. A return line carries glowing green resin from the pipe
  // bank to the outfall arch. All this trim joins the two workshop batches.
  // The fittings stay east of the dry lane or above the grating headroom.
  {
    const hub = [2.65, 2.68, 17.61]
    rod(iron, [2.65, 2.68, 18.06], hub, 0.31, 0.44, 12)
    rod(gold, hub, [2.65, 2.68, 17.54], 0.447, 0.423, 14)
    rod(ink, [2.65, 2.68, 17.54], [2.65, 2.68, 17.51], 0.401, 0.397, 14)
    rod(steel, [2.65, 2.68, 17.51], [2.65, 2.68, 17.496], 0.338, 0.338, 16)
    for (let j = 0; j < 13; j++) {
      const a = pi * (1.2 - (j * 1.4) / 12),
        p = r => [2.65 + r * Math.cos(a), 2.68 + r * Math.sin(a), 17.48]
      rod(j >= 10 ? red : teal, p(j % 3 ? 0.249 : 0.193), p(0.307), 0.022, 0.018, 4)
    }
    rod(red, [2.65, 2.68, 17.466], [2.836, 2.798, 17.466], 0.039, 0.014, 5)
    rock(ink, [2.65, 2.68, 17.46], 0.079, 0.079, 0.045)
    for (const h of [0.26, 0.83, 1.4, 2.04, 3.19]) {
      rod(slate, [2.65, h, 18.05], [2.65, h + 0.13, 18.05], 0.35, 0.35, 10)
      rod(h < 1 ? gilt : acid, [2.65, h + 0.048, 18.05], [2.65, h + 0.076, 18.05], 0.363, 0.363, 10)
    }
    curve(algae, [[2.66, 3.43, 17.96], [2.82, 3.82, 17.68], [3.73, 3.94, 17.5], [5.07, 3.85, 17.28], [5.38, 4.64, 17.22]], 0.141)
    curve(acid, [[2.69, 3.44, 17.828], [2.85, 3.755, 17.55], [3.73, 3.865, 17.38], [5.02, 3.78, 17.171]], 0.027)
    for (const [x, y, z, l] of [
      [2.88, 3.76, 17.68, 0.42],
      [3.48, 3.85, 17.53, 0.19],
      [4.58, 3.82, 17.36, 0.38],
      [4.81, 3.8, 17.33, 0.62],
    ]) {
      rock(lime, [x, y, z], 0.2, 0.12, 0.132)
      drip(x, y, z, l, 0.134)
    }
    for (let i = 0; i < 9; i++) {
      const z = 13.5 + 0.82 * i
      box(steel, [5.84, 3.05, z], 0.15, 0.14, 0.772)
      box(i % 3 === 0 ? acid : amber, [5.745, 3.04, z], 0.047, 0.046, 0.6)
      box(copper, [5.79, 2.93, z - 0.39], 0.24, 0.18, 0.15)
      rock(gold, [5.652, 2.925, z - 0.39], 0.041, 0.049, 0.047)
    }
    for (let j = 0; j < 3; j++) {
      const z = 14.95 + j * 0.79
      rod(copper, [3.48, 4.61, z], [3.48, 3.46, z], 0.05, 0.055, 6)
      rod(iron, [3.48, 3.64, z], [3.48, 3.412, z], 0.126, 0.29, 8)
      rod(gilt, [3.48, 3.411, z], [3.48, 3.381, z], 0.255, 0.235, 8)
      rock(bone, [3.48, 3.377, z], 0.169, 0.063, 0.169)
    }
  }
  for (let i = 1; i < 12; i++) bulb(gold, [arch[i][0] * 0.97, arch[i][1] * 0.97, 17.78], 0.075)
  // Copper main carries the leak over the outfall room and bends towards the lagoon door.
  curve(copper, [[-2.2, 4.7, 18.4], [0.2, 4.75, 19.2], [2.6, 4.7, 20.6], [3.4, 4.75, 21.6]], 0.42)
  flange(3.4, 4.75, 21.68, 0.42)
  for (let i = 0; i < 3; i++) bulb(gilt, [-1.2 + i * 1.7, 4.12, 18.9 + i * 0.8], 0.28, 0.08, 0.28)
  // Chevrons bend from the dry centreline towards the lagoon door.
  for (let i = 0; i < 4; i++) {
    const t = i / 3,
      x = 0.3 + t * 3.0,
      z = 18.7 + t * 2.5,
      a = 0.25 + t * 0.7,
      dx = Math.sin(a),
      dz = Math.cos(a)
    for (const s of sides)
      rod(0xe2903c, [x - dx * 0.45 + s * dz * 0.61, 0.067, z - dz * 0.45 - s * dx * 0.61], [x, 0.067, z], 0.063, 0.065, 6)
  }
  // Dressing on the blank north screen: valve wheel, gauge and one slow drip into a drain.
  ring(iron, [-2.6, 2.4, 21.72], 1.05, 0.09)
  for (let i = 0; i < 6; i++)
    rod(iron, [-2.6, 2.4, 21.72], [-2.6 + 1.0 * Math.cos((i * pi) / 3), 2.4 + 1.0 * Math.sin((i * pi) / 3), 21.72], 0.05)
  bulb(rust, [-2.6, 2.4, 21.68], 0.2, 0.2, 0.12)
  bulb(iron, [-0.8, 3.4, 21.76], 0.42, 0.42, 0.1)
  bulb(steel, [-0.8, 3.4, 21.69], 0.34, 0.34, 0.05)
  rod(acid, [-0.8, 3.4, 21.64], [-0.6, 3.62, 21.64], 0.025)
  rod(rust, [-4.4, 3.8, 21.6], [-4.4, 3.8, 21.1], 0.12)
  bulb(acid, [-4.4, 3.45, 21.1], 0.08, 0.16, 0.08)
  box(iron, [-4.4, 0.03, 21.1], 0.9, 0.03, 0.9)
  // Pipe-collar frame around the exit, the foreground edge of the next reveal.
  for (const x of [0.82, 5.95]) rod(steel, [x, 0, 21.75], [x, 4.3, 21.75], 0.16)
  rod(steel, [0.82, 4.3, 21.75], [5.95, 4.3, 21.75], 0.19)
  bulb(amber, [3.38, 4.05, 21.7], 0.32, 0.1, 0.24)
  finish()
}
