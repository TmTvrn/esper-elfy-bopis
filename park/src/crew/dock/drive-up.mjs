// The Drive Up yard with its parking bays and the team's room where orders are staged and handed over.
import {ctx} from '../../core/scene-context.mjs'
import {plant} from '../../core/planting.mjs'

// ======================================================================================================
// DRIVE UP & GO. The yard (x -94..-70, z 0..32) and the team's room (x -65.5..-49.5, z 0..26).
// Follow an order: stage by temperature, pack, verify the bay number, hand off, bring the cart back under cover.
// ======================================================================================================
export function buildDriveUp(e) {
  const {
    put,
    box,
    pad,
    beam,
    tube,
    sign,
    K,
    CLS,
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
    rnd,
  } = e
  to('Site')
  const bayCol = [K.teal, K.amber, K.coral, K.sky]
  // One chilled order follows the runner to bay 3. Its bay number carries through
  // on a dark ticket, independent of both the stall colour and the tote colour.
  const bay = 3,
    ticket = 'Bay ' + bay,
    bayZ = 4 * bay - 2
  // ---- Yard ground. A darker drive lane, bays in four paired colours, hold stalls in amber.
  slab([-94, 0, 24, 32], TOP.A, '#575c82', 0.04)
  slab([-88, 0, 7.4, 32], TOP.Z1, '#3d4164')
  slab([-88, 0, 0.12, 32], TOP.Z2, K.cream)
  slab([-80.72, 0, 0.12, 32], TOP.Z2, K.cream)
  for (let z = 1; z < 31; z += 3) slab([-84.4, z, 0.18, 1.6], TOP.Z2, K.cream)
  for (let z = 29; z > 3; z -= 4.5) chevron(z > 20 || z < 20 ? -86.3 : -86.3, TOP.Z2 + 0.012, z, -Math.PI / 2, K.amber, 1.1)
  for (let z = 27; z > 3; z -= 4.5) chevron(-82.5, TOP.Z2 + 0.012, z, -Math.PI / 2, K.amber, 1.1)
  // entry from the Pickup road (z 23-30) and exit to the Return road (z 1-8)
  slab([-94, 23.4, 6, 6.2], TOP.Z1, '#3d4164')
  slab([-94, 1.4, 6, 6.2], TOP.Z1, '#3d4164')
  for (let x = -93; x < -88; x += 2.2) {
    chevron(x, TOP.Z2 + 0.012, 26.5, 0, K.cream, 1)
    chevron(x + 0.8, TOP.Z2 + 0.012, 4.5, Math.PI, K.teal, 1)
  }
  flatLabel('Enter', -91.2, TOP.Z2, 24.4, 2.6, 0.6, K.ink, K.cream)
  flatLabel('Exit', -91.2, TOP.Z2, 2.4, 2.6, 0.6, K.ink, K.teal)
  // Bays: numbers, stall lines, hand-off posts, wheel stops. Bay pads are plan fixtures (top .055).
  for (let i = 0; i < 8; i++) {
    const z0 = i * 4,
      zm = z0 + 2,
      c = bayCol[Math.floor(i / 2)]
    slab([-80.5, z0, 6, 0.2], TOP.B2, K.cream)
    flatLabel(String(i + 1), -78.6, TOP.B2, zm, 2.2, 2.2, '#2b2a47', c)
    slab([-76.9, z0 + 0.25, 1.7, 3.5], TOP.B1, c)
    box(-74.9, 0.14, zm, 0.3, 0.28, 2.2, K.ink)
    box(-74.9, 0.29, zm, 0.3, 0.04, 2.2, K.amber)
    // hand-off post: lit number, ready lamp
    box(-74, 0.75, zm, 0.28, 1.5, 0.5, c)
    box(-73.84, 1.1, zm, 0.04, 0.5, 0.4, K.ink)
    put('seed', -73.81, 1.1, zm, 0.04, 0.14, 0.14, i % 3 ? K.green : K.amber, 0, 0, 0, true)
    for (const side of [-1, 1]) sign(String(i + 1), -74 + side * 0.147, 0.64, zm, 0.42, 0.46, K.ink, (side * Math.PI) / 2, K.cream)
    put('seed', -74, 1.62, zm, 0.17, 0.13, 0.17, K.cream, 0, 0, 0, true)
  }
  slab([-80.5, 32 - 0.2, 6, 0.2], TOP.B2, K.cream)
  // Canopies: four paired lean-to roofs in stepped heights (the works land is square and stepped).
  for (let k = 0; k < 4; k++) {
    const z0 = k * 8 + 0.1,
      y = 3.7 - (k % 2) * 0.35,
      c = bayCol[k]
    box(-76.65, y, z0 + 3.9, 12.1, 0.24, 7.8, K.ink2)
    put('saw', -76.65, y + 0.12, z0 + 3.9, 12.1, 0.7, 7.8, '#6b7096')
    box(-82.78, y, z0 + 3.9, 0.1, 0.5, 7.8, c)
    box(-82.8, y, z0 + 3.9, 0.06, 0.3, 7.5, c, 0, 0, 0, true)
    for (const j of [0, 1]) {
      const zm = z0 + 1.9 + j * 4,
        sy = y - 0.54
      for (const dz of [-0.92, 0.92]) beam([-82.8, sy + 0.3, zm + dz], [-82.8, y - 0.24, zm + dz], 0.022, K.steelD)
      box(-82.8, sy, zm, 0.08, 0.6, 2.24, K.ink2)
      box(-82.8, sy + 0.31, zm, 0.1, 0.04, 2.28, c, 0, 0, 0, true)
      box(-82.8, sy - 0.31, zm, 0.1, 0.04, 2.28, c, 0, 0, 0, true)
      sign(`Bay ${k * 2 + j + 1}`, -82.855, sy, zm, 2.1, 0.5, '#1a1533', -Math.PI / 2, c)
      sign(`Bay ${k * 2 + j + 1}`, -82.745, sy, zm, 2.1, 0.5, '#1a1533', Math.PI / 2, c)
    }
    for (const z of [z0 - 0.1, z0 + 7.9]) for (const x of [-70.9, -74.25, -82.1]) beam([x, 0, z], [x, y - 0.12, z], 0.09, K.steelD)
    if (!ctx.P.streets) for (let x = -80.9; x < -71; x += 2.6) box(x, y - 0.14, z0 + 3.9, 0.5, 0.05, 7.0, '#ffe9bb', 0, 0, 0, true) // now lamps in park/crew-yard.mjs
  }
  // Bays 9 to 12 stand across the lane. Runners cross on two raised tables, so a cart never drops a kerb.
  for (let i = 0; i < 4; i++) {
    const z0 = 8.5 + i * 3.5,
      zm = z0 + 1.75,
      c = bayCol[(i + 1) % 4]
    slab([-94, z0, 6, 0.16], TOP.B2, K.cream)
    slab([-93.9, z0 + 0.2, 5.7, 3.1], TOP.B1, '#6c6488')
    flatLabel(String(i + 9), -90.6, TOP.B2, zm, 2.0, 2.0, '#2b2a47', c, Math.PI)
    slab([-93.7, z0 + 0.3, 1.3, 2.9], TOP.B1 + 0.01, c)
    box(-93.3, 0.14, zm, 0.3, 0.28, 2.0, K.ink)
    box(-93.3, 0.29, zm, 0.3, 0.04, 2.0, K.amber)
    box(-94.5, 0.75, zm, 0.28, 1.5, 0.5, c)
    box(-94.34, 1.1, zm, 0.04, 0.5, 0.4, K.ink)
    put('seed', -94.31, 1.1, zm, 0.04, 0.14, 0.14, i % 2 ? K.green : K.amber, 0, 0, 0, true)
    put('seed', -94.5, 1.62, zm, 0.17, 0.13, 0.17, K.cream, 0, 0, 0, true)
    sign(`Bay ${i + 9}`, -94.62, 2.62, zm, 1.9, 0.46, '#1a1533', Math.PI / 2, c)
    box(-94.68, 2.62, zm, 0.08, 0.56, 2.05, K.ink2)
  }
  slab([-94, 22.34, 6, 0.16], TOP.B2, K.cream)
  for (const [x, z] of [[-94.9, 8.5], [-94.9, 15.5], [-94.9, 22.5]])
    beam([x, 0, z], [x, 3.5, z], 0.08, K.steelD)
  box(-92.6, 3.55, 15.5, 5.4, 0.2, 14.6, K.ink2)
  put('saw', -92.6, 3.65, 15.5, 5.4, 0.55, 14.6, '#6b7096')
  box(-89.86, 3.55, 15.5, 0.08, 0.42, 14.6, K.teal)
  box(-89.8, 3.55, 15.5, 0.05, 0.24, 14.2, K.teal, 0, 0, 0, true)
  if (!ctx.P.streets) for (const z of [10.2, 13.8, 17.2, 20.7]) box(-92.6, 3.42, z, 3.6, 0.05, 0.4, '#ffe9bb', 0, 0, 0, true)
  for (const z of [11.75, 22.9]) {
    slab([-88, z - 1.6, 7.4, 3.2], 0.1, '#e9d9b4', 0.09)
    for (let x = -87.6; x < -81; x += 1.2) slab([x, z - 1.5, 0.6, 3.0], 0.112, '#3d4164')
    for (const x of [-88.35, -80.2]) {
      box(x, 0.75, z + 1.9, 0.16, 1.5, 0.16, K.ink2)
      put('seed', x, 1.6, z + 1.9, 0.16, 0.2, 0.16, K.amber, 0, 0, 0, true)
    }
  }
  // Swaps and returns booth: out of the dispatch lane, with its own shelf window and sign.
  {
    box(-91.2, 1.25, 32.3, 3.2, 2.5, 2.4, K.tealD)
    box(-91.2, 2.6, 32.3, 3.5, 0.16, 2.7, K.ink2)
    box(-91.2, 1.55, 31.08, 2.0, 0.8, 0.04, '#ffd9a0', 0, 0, 0, true)
    box(-91.2, 1.1, 30.9, 2.2, 0.1, 0.5, K.cream)
    for (let i = 0; i < 3; i++) tote(-92 + i * 0.8, 1.15, 30.85, [K.coral, K.teal, K.sky][i], 0, 0.5, 0.34)
    sign('Swaps · returns', -91.2, 3.1, 30.96, 3.0, 0.5, K.tealX, Math.PI, K.cream)
  }
  // Entry gantry over the drive lane
  for (const x of [-88.4, -81]) {
    box(x, 2.3, 29.2, 0.34, 4.6, 0.34, K.tealD)
    slab([x - 0.4, 28.8, 0.8, 0.8], TOP.Z3, K.amber)
  }
  box(-84.7, 4.5, 29.2, 7.8, 0.5, 0.4, K.tealD)
  box(-84.7, 4.27, 29.2, 7.5, 0.06, 0.3, K.cream, 0, 0, 0, true)
  sign('Drive up  ·  take the lane to your bay', -84.7, 4.75, 29.0, 6.6, 0.7, K.tealX, 0, K.cream)
  sign('Order ready  ▶  your bay number', -84.7, 4.75, 29.4, 6.6, 0.7, K.tealX, Math.PI, K.cream)
  // Cart return: one rank along the power-room wall, inside the covered walk.
  slab([-71.7, 15.2, 1.5, 8.6], 0.03, '#4d4a7a')
  for (const z of [15.2, 23.8]) rail(-71.7, z, -70.3, z, {c: K.teal, h: 0.9, step: 1.3})
  for (let i = 0; i < 7; i++) cart(-71, 16.1 + i * 1.0, Math.PI / 2, {y: 0.01, cls: [CLS.amb, CLS.chill, CLS.froz][i % 3], load: 0})
  sign('Cart return', -70.52, 2.5, 19.5, 2.6, 0.45, K.tealX, -Math.PI / 2, K.cream)
  // A runner pushes a cart to bay 3; a pod-car waits in bay 5, a guest beside it.
  cart(-75.8, bayZ + 0.2, Math.PI / 2, {cls: CLS.chill, load: 1, y: TOP.B1 - 0.02})
  for (const side of [-1, 1]) sign(ticket, -75.8 + side * 0.28, 1.45, bayZ + 0.2, 0.62, 0.18, K.ink, (side * Math.PI) / 2, CLS.chill)
  if (!ctx.P.streets) {
    // the present cars and people are in park/front-drive.mjs and plan_front.py
    crew(-75.9, bayZ - 1, Math.PI / 2, K.coral, {skin: 2, tool: 2})
    for (const [bz, c, s] of [[10, K.coral, 1], [18, K.sky, 2], [30, K.lime, 3]]) {
      const f = frame(-77.7, bz, 0)
      f.K('seed', 0, 0.8, 0, 1.15, 0.36, 0.62, c)
      f.K('seed', 0.1, 1.05, 0, 0.65, 0.32, 0.52, '#223856')
      f.K('seed', 1.0, 0.65, -0.35, 0.1, 0.1, 0.1, K.cream, true)
      f.K('seed', 1.0, 0.65, 0.35, 0.1, 0.1, 0.1, K.cream, true)
      f.B(0, 0.46, 0, 1.9, 0.16, 1.1, K.ink)
    }
    crew(-75.9, 18.0, Math.PI, K.coral, {skin: 3})
  }
  // ---- Lights and edges: posts on the lane, bollards on the building, rails on the exit.
  for (const [x, z] of [[-88.6, 4], [-88.6, 25.2], [-82.4, 0.2]])
    lamp(x, z, 6.6, {dir: Math.PI, arms: 1})
  for (let z = 0; z <= 32; z += 4) bollard(-74.75, z, K.amber, 0.9)
  for (let i = 0; i < 6; i++) plant(-93.2 + i * 2.6, 0, 33.2, 1.0 + 0.3 * rnd(i + 3), i % 2)
  // ---- The team's room (shell0): flow 1 stage, 2 pack, 3 verify, 4 hand off.
  to('shell0')
  const {I1, I2, I3} = TOP
  slab([-65.1, 0.6, 15.4, 24.8], TOP.B1, '#586f86')
  slab([-64.8, 1.2, 8.2, 7.0], I1, '#1d6a73') // pick cart park
  slab([-64.8, 9.6, 7.6, 9.2], I1, ctx.P.streets ? '#5b8cb0' : '#2a4c7c') // packing
  slab([-64.8, 20.4, 6.8, 5.0], I1, '#4a3f78') // team base
  for (const [z, c, d] of [[1, CLS.amb, 7], [9, CLS.chill, 7], [17, CLS.froz, 7]]) {
    slab([-57.7, z, 2.3, d], I1, c)
    slab([-57.7, z, 2.3, 0.1], I2, K.ink)
    flatLabel(c === CLS.amb ? 'Ambient' : c === CLS.chill ? 'Chilled' : 'Frozen', -56.5, I2, z + d / 2, 5.2, 0.8, K.ink, c, Math.PI / 2)
  }
  slab([-65, 12.0, 15, 1.1], I1, ctx.P.streets ? '#3f6489' : '#33406b')
  for (let x = -57; x > -64.5; x -= 2.4) chevron(x, I1 + 0.012, 12.55, Math.PI, K.cream, 0.9)
  // Pick carts on the plan's 12 cart slots, colour by temperature class; the last two are loaded.
  for (let r = 0; r < 2; r++)
    for (let i = 0; i < 6; i++) {
      const x = -64.8 + 1.3 * i + 0.6,
        z = (r ? 5 : 2) + 0.9,
        cl = [K.amber, K.ice, K.frost][(i + r) % 3]
      cart(x, z, Math.PI / 2, {cls: cl, load: (i * 3 + r) % 4 !== 0})
    }
  sign('Pick carts', -61.7, 2.7, 0.45, 3.0, 0.48, K.tealX, 0, K.cream)
  if (!ctx.P.streets) {
    // the new pack room is in park/crew-pack.mjs
    // Packing benches: three runs of bench, bagging rack above, lit task light, tote queue.
    for (const z of [10.2, 15.0, 17.2]) {
      box(-61, 0.9, z, 5.6, 0.07, 1.1, K.steel)
      box(-61, 0.45, z, 5.4, 0.86, 0.9, K.skyD)
      for (let i = 0; i < 4; i++) {
        tote(-63.2 + i * 1.3, 0.94, z, [CLS.amb, CLS.chill, CLS.froz, K.teal][i], 0, 0.6, 0.4)
        box(-63.2 + i * 1.3, 1.55, z - 0.5, 0.5, 0.4, 0.04, K.cream)
      }
      beam([-63.7, 1.76, z - 0.5], [-58.4, 1.76, z - 0.5], 0.022, K.steelD)
      box(-61, 2.35, z - 0.4, 5.6, 0.12, 0.3, K.ink2)
      box(-61, 2.27, z - 0.4, 5.4, 0.04, 0.22, '#f4fbff', 0, 0, 0, true)
      for (const x of [-63.7, -58.4]) beam([x, 0.9, z - 0.5], [x, 2.3, z - 0.5], 0.03, K.steelD)
    }
    sign(ticket, -61.9, 1.09, 10.405, 0.48, 0.135, K.ink, Math.PI, CLS.chill)
  }
  if (!ctx.P.streets) {
    // the four station boards are in park/crew-pack.mjs
    sign('2 · Pack', -58.1, 3.4, 12.56, 1.9, 0.55, K.skyD, 0, K.cream)
    sign('3 · Verify bay', -58.1, 3.4, 12.64, 1.9, 0.55, K.skyD, Math.PI, K.cream)
    // Suspend the two-sided sign clear of the cart route.
    box(-58.1, 3.4, 12.6, 1.96, 0.59, 0.06, K.ink)
    for (const x of [-58.8, -57.4]) beam([x, 3.69, 12.6], [x, 5.2, 12.6], 0.025, K.ink)
  }
  // Verify: scan stand on the aisle with a lit bay-number screen.
  if (!ctx.P.streets) {
    box(-59.0, 1.0, 12.55, 0.5, 2.0, 0.5, K.ink2)
    box(-59.0, 1.5, 12.28, 0.4, 0.5, 0.04, '#cfeeff', 0, 0, 0, true)
    box(-59.0, 2.05, 12.55, 0.6, 0.1, 0.6, K.amber)
    sign(ticket, -59, 1.57, 12.25, 0.37, 0.15, K.ink, 0, CLS.chill)
    box(-59, 1.37, 12.245, 0.26, 0.025, 0.018, K.green, 0, 0, 0, true)
  }
  // Staging at the temperature blocks: cubby racks on their west faces, class-colour totes, strip curtains and icicles.
  for (const [z, cl, label, deep, t] of [
    [1, CLS.amb, 'Ambient', '#6b4a1a', null],
    [9, CLS.chill, 'Chilled', '#2d63b8', '4°'],
    [17, CLS.froz, 'Frozen', '#4a3fb8', '-18°'],
  ]) {
    box(-55.45, 1.0, z + 3.5, 0.5, 2.0, 6.6, '#3a3e5e')
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 6; i++) {
        box(-55.7, 0.4 + j * 0.6, z + 0.55 + i * 1.1, 0.18, 0.4, 0.9, i % 2 ? cl : deep)
      }
    for (let i = 0; i < 6; i++) put('seed', -55.76, 2.05, z + 0.55 + i * 1.1, 0.05, 0.05, 0.12, K.cream, 0, 0, 0, true)
    // Read the class and setpoint from the west aisle, above the cubbies.
    box(-55.45, 2.4, z + 3.5, 0.5, 0.45, 2.6, K.ink)
    sign(t ? label + '  ' + t : label, -55.712, 2.4, z + 3.5, 2.48, 0.4, K.ink, -Math.PI / 2, cl)
    box(-55.45, 2.1, z + 3.5, 0.18, 0.2, 2.4, cl)
    if (t) {
      for (let i = 0; i < 14; i++) box(-55.1, 1.0, z + 0.6 + i * 0.45, 0.04, 1.9, 0.38, i % 2 ? '#cdeeff' : '#a9dcff')
      box(-55.45, 2.14, z + 3.5, 0.5, 0.12, 6.4, cl)
      for (let i = 0; i < 9; i++)
        put('spire', -55.35, 2.28 - (i % 3) * 0.08, z + 0.7 + i * 0.7, 0.07, 0.28 + 0.1 * (i % 3), 0.07, '#dff6ff', Math.PI)
    }
  }
  if (!ctx.P.streets) sign('1 · Stage by temperature', -56.2, 3.3, 12.6, 4.2, 0.5, K.ink2, -Math.PI / 2, K.cream)
  // Team base: briefing board, desk run, radio charging rack, exception shelves (substitutions, cancellations, returns).
  box(-61.5, 0.45, 23.6, 5.4, 0.9, 0.95, K.frostD)
  box(-61.5, 0.93, 23.6, 5.5, 0.07, 1.0, K.steel)
  if (!ctx.P.streets)
    for (let i = 0; i < 3; i++) {
      box(-63.2 + i * 1.7, 1.3, 23.8, 0.7, 0.45, 0.05, '#d6efff', 0, 0, 0, true)
      box(-63.2 + i * 1.7, 1.05, 23.7, 0.8, 0.04, 0.4, K.ink)
    }
  box(-61.4, 3.0, 25.5, 6.2, 1.2, 0.1, K.ink2)
  sign('Team base', -61.4, 3.25, 25.43, 5.0, 0.8, K.frostD, Math.PI, K.cream)
  for (let i = 0; i < 10; i++) {
    box(-64.3 + i * 0.36, 1.9, 25.48, 0.22, 0.5, 0.08, K.steelD)
    put('seed', -64.3 + i * 0.36, 2.12, 25.42, 0.04, 0.04, 0.03, i % 4 ? K.green : K.amber, 0, 0, 0, true)
  }
  sign('Radio charge', -62.6, 2.45, 25.4, 1.6, 0.3, K.ink, Math.PI, K.green)
  slab([-58.6, 22.8, 7.2, 2.6], I1, '#58406e')
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++) {
      box(-58 + i * 1.7, 0.35 + j * 0.6, 25.3, 1.5, 0.5, 0.5, [K.coral, K.teal, K.amber, K.sky][(i + j) % 4])
      box(-58 + i * 1.7, 0.35 + j * 0.6, 25.04, 0.5, 0.14, 0.02, K.cream)
    }
  if (!ctx.P.streets) sign('Subs · cancels · returns', -56.6, 2.4, 25.45, 3.6, 0.4, K.coral, Math.PI, K.ink)
  // Handoff gate to the yard: a lit arch, numbered, with floor hazard edges. Orders leave here and the cart returns under the canopy.
  for (const z of [9.7, 13.8]) {
    box(-65.1, 1.8, z, 0.3, 3.6, 0.3, K.tealD)
    slab([-65.4, z - 0.4, 0.8, 0.8], I3, K.amber)
  }
  box(-65.1, 3.6, 11.75, 0.4, 0.36, 4.4, K.tealD)
  box(-65.0, 3.38, 11.75, 0.16, 0.06, 4.1, K.cream, 0, 0, 0, true)
  if (!ctx.P.streets) sign('4 · Hand off  ▶  your bay', -64.88, 4.2, 11.75, 3.8, 0.55, K.tealX, Math.PI / 2, K.cream)
  hazard(-65.2, 9.9, 0.6, 3.8, I2, K.amber, K.ink, 1)
  // Crew
  if (!ctx.P.streets) {
    crew(-60.9, 11.6, 0, K.sky, {skin: 1, tool: 2})
    crew(-62.5, 16.0, Math.PI, K.sky, {skin: 0})
    crew(-62.0, 22.3, 0, K.frost, {skin: 2, tool: 2})
    crew(-52.0, 12.0, Math.PI, K.ice, {skin: 4})
    crew(-60, 5.8, -Math.PI / 2, K.teal, {skin: 3, tool: 1})
    crew(-64.0, 11.9, 0, K.coral, {skin: 1, tool: 1})
  }
  // Overhead service: chilled air duct, a cable tray, task lights already on the room fascia.
  tube([[-56, 4.6, 1], [-56, 4.6, 24]], 0.16, '#8fdcff')
  tube([[-56, 4.2, 4], [-56, 4.6, 4]], 0.04, K.steelD)
  for (let z = 3; z < 24; z += 5) beam([-56, 4.6, z], [-56, 5.1, z], 0.02, K.steelD)
  box(-60, 4.7, 13, 9, 0.1, 0.6, K.ink2)
}
