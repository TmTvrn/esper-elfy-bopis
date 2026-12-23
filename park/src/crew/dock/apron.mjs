// The apron outside the dock: landing pad, pallet road with scan arch and the four numbered berths.
import {disc, outline} from './dock-kit.mjs'
import {cos, sin, V, ctx} from '../../core/scene-context.mjs'
import * as T from 'three'
import {tau} from '../../core/math.mjs'
import {plant} from '../../core/planting.mjs'

// ======================================================================================================
// THE APRON. Left to right on the plan: quay and tote return, the pallet landing pad under the Tanglefin,
// the pallet road with its scan arch, then four numbered berths on the dock face.
// ======================================================================================================
export function buildApron(e) {
  const {
    put,
    box,
    pad,
    beam,
    sign,
    K,
    TOP,
    slab,
    frame,
    flat,
    arrow,
    chevron,
    hazard,
    bollard,
    rail,
    lamp,
    tote,
    pallet,
    crew,
    cart,
    tugger,
    rollCage,
    flatLabel,
    to,
    H,
    rnd,
  } = e
  const G = to('Site')
  const [PX, , PZ] = H
  // ---- Ground: one slate work surface, expansion joints, then colour zones laid on top (guide section 11).
  slab([-112, 56, 27.8, 28], TOP.A, '#5a5f82', 0.04)
  slab([-86, 84, 16, 6.6], TOP.A, '#5a5f82', 0.04)
  for (let x = -105; x < -84; x += 7) slab([x, 56, 0.1, 28], TOP.Z1, '#444868')
  for (let z = 63; z < 84; z += 7) slab([-112, z, 27.8, 0.1], TOP.Z1, '#444868')
  // ---- Landing pad, centred on ANCHOR.hover. Target rings, a hazard collar, four pallet slots, eight beacons.
  disc(e, PX, PZ, 6.7, TOP.Z1, K.ink2)
  for (let i = 0; i < 30; i++) {
    const t = (tau * i) / 30,
      r = 5.65
    box(PX + r * cos(t), TOP.Z2 - 0.0125, PZ + r * sin(t), 1.2, 0.025, 1.1, i % 2 ? K.ink : K.amber, 0, t + Math.PI / 2, 0)
  }
  disc(e, PX, PZ, 5.0, TOP.Z2, '#25a9a5')
  disc(e, PX, PZ, 4.15, TOP.Z3, K.cream, 0.025)
  disc(e, PX, PZ, 4.0, TOP.Z3 + 0.02, '#1d5f86', 0.02)
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const cx = PX + sx * 1.45,
        cz = PZ + sz * 1.4
      slab([cx - 1.2, cz - 1.05, 2.4, 2.1], TOP.Z3 + 0.04, '#2a3f70', 0.02)
      outline(e, cx - 1.2, cz - 1.05, 2.4, 2.1, TOP.Z3 + 0.06, K.amber, 0.07)
    }
  for (let i = 0; i < 4; i++) {
    const t = (i * Math.PI) / 2 + Math.PI / 4
    flat('tri', PX + 3.3 * cos(t), TOP.Z3 + 0.08, PZ + 3.3 * sin(t), 0.7, 0.9, K.cream, t + Math.PI)
  }
  for (let i = 0; i < 8; i++) {
    const t = (tau * i) / 8 + Math.PI / 8,
      x = PX + 7.15 * cos(t),
      z = PZ + 7.15 * sin(t)
    put('post', x, 0.5, z, 0.14, 1.0, 0.14, K.cream)
    put('post', x, 0.72, z, 0.15, 0.12, 0.15, K.ink)
    put('seed', x, 1.07, z, 0.17, 0.13, 0.17, i % 2 ? K.amber : K.teal, 0, 0, 0, true)
  }
  flatLabel('Pallet drop', PX, TOP.Z1, PZ - 8.25, 6.2, 1.0, K.tealX, K.cream)
  // Contact shadow of the hovering hull: a soft dark ellipse, so the height reads from every angle.
  {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 128
    const a = cv.getContext('2d'),
      g = a.createRadialGradient(64, 64, 6, 64, 64, 64)
    g.addColorStop(0, 'rgba(12,8,30,.5)')
    g.addColorStop(0.55, 'rgba(12,8,30,.3)')
    g.addColorStop(1, 'rgba(12,8,30,0)')
    a.fillStyle = g
    a.fillRect(0, 0, 128, 128)
    const t = new T.CanvasTexture(cv),
      m = new T.Mesh(
        new T.PlaneGeometry(1, 1),
        new T.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3}),
      )
    m.rotation.x = -Math.PI / 2
    m.scale.set(e.H ? 30 : 30, 17, 1)
    m.position.copy(V(PX - 3, TOP.Z3 + 0.1, PZ + 2))
    m.name = 'hullShadow'
    G.add(m)
  }
  // ---- Pallets just landed, one hanging on its straps, a crew of three guiding it down.
  {
    const py = TOP.Z3 + 0.04
    pallet(PX - 1.45, PZ - 1.4, 0, {y: py, cls: K.amber, h: 1.5, seed: 1})
    pallet(PX + 1.45, PZ - 1.4, 0.1, {y: py, cls: K.ice, h: 1.8, seed: 2})
    pallet(PX + 1.45, PZ + 1.4, -0.08, {y: py, cls: K.frost, h: 1.2, seed: 3})
  }
  {
    const x = PX - 1.45,
      z = PZ + 1.4,
      y = 2.6
    pallet(x, z, 0.2, {y, cls: K.amber, h: 1.3, seed: 4})
    for (const [sx, sz] of [[-0.55, -0.45], [0.55, -0.45], [-0.55, 0.45], [0.55, 0.45]])
      beam([x + sx, y + 1.8, z + sz], [x + sx * 0.2, y + 5.4, z + sz * 0.2], 0.03, K.coral)
    box(x, y + 2.1, z, 1.1, 0.07, 0.9, K.coral)
  }
  crew(PX - 3.4, PZ + 0.4, 0, K.amber, {skin: 0, tool: 1})
  crew(PX + 0.2, PZ + 3.7, -1.8, K.amber, {skin: 2, tool: 1})
  crew(PX + 3.7, PZ - 0.6, Math.PI, K.lime, {skin: 1, tool: 2})
  // ---- Pallet road: a teal stripe from the pad ring through berth 3 to door 3, with the scan arch across it.
  const road = (x0, x1, z, top = TOP.Z2) => {
    slab([x0, z - 0.55, x1 - x0, 1.1], top, K.teal)
    slab([x0, z - 0.78, x1 - x0, 0.1], top, K.ink)
    slab([x0, z + 0.68, x1 - x0, 0.1], top, K.ink)
  }
  road(-86, -71, 73.5, TOP.B2 + 0.012)
  slab([-86.9, 72.6, 0.95, 1.8], TOP.Z2, K.teal)
  for (let x = -84; x < -67; x += 3) chevron(x, TOP.B2 + 0.026, 73.5, 0, K.cream, 0.9)
  // Quay path from the basin, ANCHOR.basinQuay at x -112, z 80-84: sandy pavers, two lanes, rails on the water side.
  slab([-112, 80, 26, 4], TOP.Z1, '#d6a283')
  for (let x = -110; x < -86; x += 2.4) slab([x, 80, 0.07, 4], TOP.Z2, '#b7826a', 0.02)
  slab([-112, 81.92, 26, 0.16], TOP.Z2, K.ink2)
  slab([-112, 80.45, 25.6, 0.95], TOP.Z2, K.teal)
  slab([-112, 82.6, 25.6, 0.95], TOP.Z2, K.sky)
  for (let x = -110; x < -87; x += 3.6) {
    chevron(x, TOP.Z2 + 0.012, 81, 0, K.cream, 0.75)
    chevron(x + 1.8, TOP.Z2 + 0.012, 83.1, Math.PI, K.cream, 0.75)
  }
  slab([-86.4, 77.4, 1.0, 4.1], TOP.Z2, K.teal)
  rail(-111.9, 84.15, -86.5, 84.15, {c: K.orange})
  for (let x = -110.5; x < -88; x += 6) {
    bollard(x, 80.15, K.amber, 0.75)
  }
  flatLabel('Basin quay', -106, TOP.Z2, 81.0, 4.6, 0.85, K.tealX, K.cream)
  flatLabel('Totes home', -106, TOP.Z2, 83.1, 4.6, 0.85, K.skyD, K.cream)
  // Tote return: rolling cages and tote towers by the quay head, ready for the skiff.
  for (let i = 0; i < 5; i++) rollCage(-109.3 + i * 1.15, 78.8, 0, {cls: [K.sky, K.teal, K.amber, K.sky, K.lime][i], n: 2 + (i % 2)})
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 5; j++) tote(-103.6 + i * 0.75, j * 0.3, 78.2, [K.sky, K.teal, K.skyD, K.lime][(i + j) % 4], 0, 0.66, 0.46)
  slab([-110.4, 77.1, 14, 2.9], TOP.Z1, '#4d4a7a')
  for (const [x, z] of [[-110.4, 77.1], [-96.4, 77.1]])
    bollard(x, z, K.sky, 0.9)
  sign('Tote return', -103, 3.3, 78.0, 3.4, 0.62, K.skyD, Math.PI, K.cream)
  beam([-104.7, 0, 78], [-104.7, 3.4, 78], 0.05, K.ink)
  beam([-101.3, 0, 78], [-101.3, 3.4, 78], 0.05, K.ink)
  crew(-106.5, 79.7, 0, K.sky, {skin: 4, tool: 2})
  crew(-100.8, 79.6, Math.PI, K.sky, {skin: 3})
  // Pedestrian route: green, separate from the tug road, crossing it at one marked point.
  slab([-112, 56.2, 41.8, 1.5], TOP.Z1, '#3da476')
  slab([-112, 56.2, 41.8, 0.12], TOP.Z2, K.cream)
  slab([-112, 57.58, 41.8, 0.12], TOP.Z2, K.cream)
  slab([-101.5, 57.7, 1.5, 22.2], TOP.Z1, '#3da476')
  slab([-101.5, 57.7, 0.12, 22.2], TOP.Z2, K.cream)
  slab([-100.12, 57.7, 0.12, 22.2], TOP.Z2, K.cream)
  for (let z = 60; z < 79; z += 4) arrow(-100.8, TOP.Z2 + 0.01, z, Math.PI / 2, K.cream, 0.6)
  // ---- Cargo pods: round freight capsules stacked in the south-west corner for colour and rhythm.
  const pods = [
    [-108.7, 58.9, 0, K.teal],
    [-103.6, 58.9, 0, K.coral],
    [-108.7, 62.3, 0, K.amber],
    [-103.6, 62.3, 0, K.sky],
    [-108.7, 58.9, 2.6, K.lime],
    [-103.6, 62.3, 2.6, K.frost],
  ]
  pods.forEach(([x, z, y, c], i) => {
    const ang = i % 2 ? 0.04 : -0.03
    box(x, y + 1.4, z, 4.5, 1.9, 2.4, c, 0, ang, 0)
    put('seed', x - 2.25, y + 1.4, z, 0.95, 0.95, 1.2, c)
    put('seed', x + 2.25, y + 1.4, z, 0.95, 0.95, 1.2, c)
    for (let r = -1.8; r <= 1.8; r += 0.9) box(x + r, y + 1.4, z, 0.12, 2.0, 2.5, K.ink2, 0, ang, 0)
    box(x, y + 2.37, z, 4.4, 0.12, 2.1, K.ink2, 0, ang, 0)
    box(x + 0.2, y + 1.0, z + 1.22, 1.1, 1.4, 0.06, K.cream, 0, ang, 0)
    box(x + 0.2, y + 1.0, z + 1.26, 0.9, 1.2, 0.04, K.ink, 0, ang, 0)
    put('seed', x - 1.4, y + 1.9, z + 1.25, 0.16, 0.16, 0.1, K.amber, 0, 0, 0, true)
  })
  for (let i = 0; i < 3; i++) beam([-107 + i * 0.5, 0, 60.6], [-107 + i * 0.5, 2.6, 60.6], 0.025, K.steel)
  sign('Pods', -106.1, 0.55, 57.62, 1.6, 0.45, K.ink2, 0, K.cream)
  // Freight road gate at x -112: posts, boom, guard booth.
  for (const z of [64.4, 75.6]) {
    box(-111.6, 1.7, z, 0.5, 3.4, 0.5, K.slateD)
    slab([-111.85, z - 0.25, 0.5, 0.5], TOP.Z3, K.amber)
  }
  for (let i = 0; i < 8; i++) {
    const t0 = i / 8,
      t1 = (i + 1) / 8,
      p = t => [-111.6, 1.3 + t * 2.4, 64.4 + t * 6]
    beam(p(t0), p(t1), 0.07, i % 2 ? K.ink : K.amber)
  }
  box(-111.6, 1.1, 64.4, 0.3, 0.5, 0.3, K.ink2)
  box(-109.7, 1.2, 66.9, 2.2, 2.4, 2.0, K.tealD)
  box(-109.7, 2.5, 66.9, 2.5, 0.18, 2.3, K.ink2)
  box(-109.7, 1.7, 65.88, 1.3, 0.7, 0.04, '#ffd9a0', 0, 0, 0, true)
  sign('Freight', -111.55, 4.4, 70, 2.6, 0.55, K.ink2, Math.PI / 2, K.cream)
  hazard(-112, 64.8, 0.9, 10.4, TOP.Z2, K.amber, K.ink, 1)
  // ---- Berths: each is a colour of its own, a number, bumpers, door lights and a pylon.
  const berths = [
    [62.5, 67.5, '1', 'Returns out', K.mag, '#6e1040'],
    [84.7, 89.9, '4', 'Waste', K.brown, '#5a3d25'],
    [71, 76, '2', 'Inbound', K.teal, '#16626d'],
    [78, 83, '3', 'Inbound', K.teal, '#16626d'],
  ]
  for (const [z0, z1, n, role, col, deep] of berths) {
    const zm = (z0 + z1) / 2,
      openDoor = n !== '4'
    slab([-83.85, z0 + 0.15, 13.7, z1 - z0 - 0.3], TOP.B1, deep)
    for (const z of [z0 + 0.08, z1 - 0.28]) slab([-83.9, z, 13.8, 0.2], TOP.B2, K.cream)
    slab([-84, z0, 0.5, z1 - z0], TOP.B2, col)
    hazard(-71.6, z0 + 0.15, 1.2, z1 - z0 - 0.3, TOP.B2, K.amber, K.ink, 1)
    if (openDoor) {
      // Open loader doors: mount jamb bumpers outside the 4.50 m clear opening and clear of door chevrons.
      for (const z of [z0 - 0.16, z1 + 0.16]) {
        box(-71.2, 0.7, z, 0.24, 0.9, 0.26, K.ink)
        box(-71.33, 0.7, z, 0.04, 0.82, 0.2, K.amber)
      }
      // Illuminated exterior berth/door plate on the west dock header (clear of y 4.80 lintel, y 5.68 trim, and SWV z<=72).
      box(-71.29, 5.24, zm, 0.08, 0.66, 2.66, K.ink2)
      box(-71.3, 5.59, zm, 0.1, 0.04, 2.7, K.teal, 0, 0, 0, true)
      box(-71.3, 4.89, zm, 0.1, 0.04, 2.7, K.teal, 0, 0, 0, true)
      sign(`Berth ${n}  ·  Door ${n}`, -71.345, 5.24, zm, 2.48, 0.54, '#103e47', -Math.PI / 2, K.cream)
    } else {
      for (const dz of [-1.6, 1.6]) {
        box(-70.35, TOP.B1 + 0.18, zm + dz, 0.5, 0.36, 0.9, K.ink)
        box(-70.35, TOP.B1 + 0.38, zm + dz, 0.5, 0.04, 0.9, K.amber)
      }
    }
    flatLabel(n, -79.5, TOP.B2, zm, 2.8, 2.8, deep, K.cream)
    flatLabel(role, -76, TOP.B2, zm - 1.6, 4.2, 0.8, deep, K.cream)
    // Raised berth head pylon (clear headroom 3.74 m above berth slab, 3.38 m span) with outward & inward plates proud of bezel.
    if (!ctx.P.streets) {
      // the hung boards are in park/crew-yard.mjs
      for (const dz of [-1.75, 1.75]) beam([-84.45, 0, zm + dz], [-84.45, 4.35, zm + dz], 0.06, K.ink)
      box(-84.45, 4.25, zm, 0.08, 0.78, 3.6, K.ink2)
      box(-84.45, 4.65, zm, 0.1, 0.05, 3.64, col, 0, 0, 0, true)
      box(-84.45, 3.85, zm, 0.1, 0.05, 3.64, col, 0, 0, 0, true)
      sign(`Berth ${n}  ·  ${role}`, -84.505, 4.25, zm, 3.3, 0.62, deep, -Math.PI / 2, K.cream)
      sign(`Berth ${n}  ·  ${role}`, -84.395, 4.25, zm, 3.3, 0.62, deep, Math.PI / 2, K.cream)
    }
    // Door light pole placed clear of the z=77 pallet road & Door 4 turning pocket (Berth 4 pole sits north at z1+0.35).
    const lx = -71.2,
      lz = n === '4' ? z1 + 0.35 : z0 - 0.32
    if (!ctx.P.streets) beam([lx, 0, lz], [lx, 3.65, lz], 0.055, K.ink)
    box(lx, 3.75, lz, 0.3, 0.5, 0.3, K.ink2)
    put('seed', lx - 0.17, 3.87, lz, 0.04, 0.09, 0.09, K.green, 0, 0, 0, true)
    put('seed', lx - 0.17, 3.65, lz, 0.04, 0.09, 0.09, K.red, 0, 0, 0, true)
    box(lx, 4.1, lz, 0.9, 0.12, 0.2, K.cream, 0, 0, 0, true)
  }
  // Berth 1: a hover-van, rear to the dock. Berth 2: waste skip on the berth (see waste()).
  {
    const f = frame(-77.4, 65, 0)
    f.B(0, 1.55, 0, 7.2, 2.3, 2.4, K.paper)
    f.B(0, 0.62, 0, 7.2, 0.5, 2.45, K.magD)
    f.B(0, 1.62, 1.23, 6.6, 0.5, 0.04, K.mag)
    f.K('seed', -3.5, 1.55, 0, 1.3, 1.15, 1.15, K.paper)
    f.B(-4.2, 1.2, 0, 1.5, 0.8, 2.0, K.ink2)
    f.K('seed', -4.55, 1.1, 0, 0.9, 0.55, 0.9, K.sky, true)
    f.B(3.62, 1.5, 0, 0.12, 2.1, 2.0, K.ink)
    for (const z of [-0.6, 0.6]) f.K('seed', -4.9, 1.0, z, 0.12, 0.12, 0.12, K.cream, true)
    f.B(0, 0.28, 0, 7.0, 0.14, 2.25, K.ink)
    for (let i = 0; i < 4; i++) f.B(-2.4 + i * 1.6, 0.13, 0, 0.5, 0.22, 2.6, K.teal, true)
  }
  crew(-72.6, 63.6, Math.PI, K.mag, {skin: 1, tool: 2})
  pallet(-72.4, 66.4, 0, {y: TOP.B1, cls: K.mag, h: 1.2, seed: 7})
  // ---- Scan arch over the pallet road, sized for Stack Shift forklift clearance (3.61 m clear headroom, 2.56 m between posts).
  if (!ctx.P.streets) {
    const x = -77.2
    for (const z of [72.05, 74.95]) {
      box(x, 2.025, z, 0.34, 4.05, 0.34, K.tealD)
      slab([x - 0.32, z - 0.32, 0.64, 0.64], TOP.Z3, K.amber)
    }
    box(x, 4.05, 73.5, 0.45, 0.4, 3.3, K.tealD)
    box(x, 3.82, 73.5, 0.2, 0.06, 2.9, K.cream, 0, 0, 0, true)
    box(x, 4.46, 73.5, 0.44, 0.54, 2.48, K.ink2)
    sign('Scan', x - 0.24, 4.46, 73.5, 2.4, 0.5, K.tealX, -Math.PI / 2, K.cream)
    sign('Scan', x + 0.24, 4.46, 73.5, 2.4, 0.5, K.tealX, Math.PI / 2, K.cream)
    put('seed', x, 3.76, 73.5, 0.14, 0.06, 0.14, K.cream, 0, 0, 0, true)
  }
  // Station signs along the line, one family: 1 Unload at the pad, 2 Scan, then 3 Unpack, 4 Inspect inside.
  if (!ctx.P.streets) {
    beam([-85.2, 0, 70.3], [-85.2, 3.9, 70.3], 0.05, K.ink)
    sign('Unload', -85.2, 4.2, 70.3, 2.3, 0.52, K.tealX, -Math.PI / 2, K.cream)
    sign('Unload', -85.15, 4.2, 70.3, 2.3, 0.52, K.tealX, Math.PI / 2, K.cream)
  }
  // Tuggers waiting at the pad, one hauling a train east on the road.
  tugger(-86.6, 68.2, Math.PI / 2, {carts: 0, body: K.teal})
  tugger(-81.2, 73.5, 0, {carts: 3, body: K.amber})
  crew(-86.2, 75.4, 0, K.lime, {skin: 0, tool: 1})
  // ---- Lights: eight masts, kept under 8 m so the rail envelope stays clear, and floor pools by night.
  for (const [x, z, d] of [
    [-84.3, 61.2, 0],
    [-84.3, 69.6, 0],
    [-84.3, 77, 0],
    [-97.5, 60.4, Math.PI / 2],
    [-98.8, 70, Math.PI],
    [-91, 79.2, -Math.PI / 2],
    [-108, 79.3, -Math.PI / 2],
    [-104.5, 60, Math.PI / 2],
  ].filter(q => !ctx.P.streets || q[0] !== -84.3))
    lamp(x, z, 7, {dir: d, arms: 2})
  // Safety rails and bollards at the south edge, dock face and the pad's south margin.
  rail(-111.9, 55.9, -86, 55.9, {c: K.orange})
  for (let x = -83; x < -70.5; x += 4.2) bollard(x, 55.8, K.amber, 0.9)
  // Screening and planting along the road edge (guide section 15): alien shrubs hide the car park behind the rail.
  for (let i = 0; i < 9; i++) plant(-110 + i * 3.3, 0, 54.8, 1.0 + 0.35 * rnd(i), i % 2 ? 1 : 0)
  for (let i = 0; i < 7; i++) plant(-110 + i * 3.2, 0, 85.4, 1.4 + 0.4 * rnd(i + 9), i % 3)
  // Props that tell stories: a spill kit, a safety eyewash, a shift board, wheel chocks and a squashed tote.
  box(-83.4, 0.6, 59.6, 0.5, 1.2, 0.4, K.red)
  box(-83.4, 1.35, 59.6, 0.56, 0.12, 0.46, K.cream)
  box(-86.6, 0.7, 60.5, 0.1, 1.4, 0.9, K.teal)
  sign('Shift board', -86.6, 1.5, 60.5, 0.9, 0.3, K.ink, -Math.PI / 2, K.amber)
  for (let i = 0; i < 3; i++) put('tri', -74.6, TOP.B1, 62.9 + 0.4 * i, 0.3, 0.2, 0.3, K.amberD)
  tote(-92.5, 0.0, 79.2, K.coral, 0.4)
}
