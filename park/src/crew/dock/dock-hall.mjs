// The dock hall: floor zones, quarantine cage, receiving doors, intake tables, tugger rank and overhead runs.
import {buildReceivingBay} from './receiving/index.mjs'
import {ctx} from '../../core/scene-context.mjs'

// ======================================================================================================
// THE DOCK, x -65..-44, z 60..84 (the freight lift tower holds z 56-60). West doors to the apron, the magenta quarantine cage in the south-west,
// the carton line along the south tables (Reject, Unpack, Inspect), clean-stock lanes in the east cage
// that run on to OPS through BACK, and a tugger rank on the north wall.
// ======================================================================================================
export function buildDockHall(e) {
  const {
    put,
    box,
    pad,
    beam,
    tube,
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
  const G = to('shell0')
  const {I1, I2, I3} = TOP
  // The room now starts at z 60; z 56-60 belongs to the freight lift tower, so nothing of mine stands there.
  // ---- Floor zoning: zones answer "where does this carton go next". Colour = state of the carton.
  slab([-64.6, 60.3, 20.2, 23.4], TOP.B1, '#566d86') // dock field, a notch darker than the building field
  slab([-64.6, 71.1, 5.2, 12.5], I1, '#1b6a74') // unload pads at the doors: teal
  slab([-59.3, 64.6, 1.9, 19.2], I1, '#2d3a5e') // inbound aisle
  slab([-59.3, 64.6, 0.1, 19.2], I2, K.teal)
  slab([-57.5, 64.6, 0.1, 19.2], I2, K.teal)
  slab([-59.3, 65.05, 8.0, 1.45], I1, '#2d3a5e') // carton lane: teal to the Unpack table
  slab([-51.3, 65.05, 5.6, 1.45], I1, '#2a4c7c') // inspect lane: sky
  slab([-45.7, 64.6, 1.5, 2.3], I1, '#3e6d3a') // release into clean stock: lime
  slab([-59.3, 66.42, 14.8, 0.08], I2, K.cream)
  for (let x = -58.4; x < -45; x += 2.6) chevron(x, I2 + 0.012, 65.78, 0, x < -51.3 ? K.teal : x < -45.7 ? K.sky : K.lime, 0.8)
  // Reject stripe: the carton that fails Inspect rides west along the table fronts to Quarantine.
  slab([-62.2, 64.5, 16.2, 0.5], I2, K.mag)
  for (let x = -47.5; x > -62; x -= 3) chevron(x, I2 + 0.012, 64.75, Math.PI, K.cream, 0.45)
  // Clean lanes in the east cage: one per temperature class, ready lamps at the heads.
  const lanes = [
    [-55.9, 'C1', 'Ambient', K.amber],
    [-52.9, 'C2', 'Chilled', K.ice],
    [-49.9, 'C3', 'Frozen', K.frost],
    [-46.9, 'C4', 'Free', K.lime],
  ]
  // A single crossbar leaves the four lane centres open for pallet traffic (3.47 m clear headroom above I1).
  for (const x of [-57, -54.4, -51.4, -48.4, -45.4]) beam([x, I1, 66.85], [x, 4.18, 66.85], 0.045, K.steelD)
  box(-51.2, 4.2, 66.85, 11.7, 0.13, 0.16, K.ink2)
  for (const [x, id, name, c] of lanes) {
    slab([x - 1.1, 66.9, 2.2, 12.8], I1, '#195f43')
    slab([x - 1.1, 66.9, 0.1, 12.8], I2, '#c3f343')
    slab([x + 1, 66.9, 0.1, 12.8], I2, '#c3f343')
    slab([x - 1.1, 66.9, 2.2, 0.4], I2, c)
    for (let z = 68.6; z < 79; z += 3.1) arrow(x, I2 + 0.01, z, Math.PI / 2, '#c3f343', 0.58)
    box(x, 3.85, 66.85, 2.15, 0.55, 0.14, K.ink2)
    put('round', x + 0.9, 3.85, 66.77, 0.09, 0.09, 0.04, id === 'C4' ? K.green : K.amber, 0, 0, 0, true)
    sign(`${id} · ${name}`, x - 0.14, 3.85, 66.77, 1.78, 0.4, '#1f3a28', 0, c)
  }
  // Bolted steel panel seam strips across the slate dividers between green lanes (I1 sits 25 mm above TOP.B1).
  for (const x of [-54.4, -51.4, -48.4]) for (let z = 68.0; z < 79.5; z += 2.75) slab([x - 0.36, z, 0.72, 0.08], I1, '#3a4663', 0.02)
  buildReceivingBay(e, G)
  // release aisle to BACK and the OPS lifts
  slab([-57, 80, 12.5, 2], I1, '#35603a')
  slab([-57, 80, 12.5, 0.1], I2, K.lime)
  slab([-57, 81.9, 12.5, 0.1], I2, K.lime)
  for (let x = -55; x < -45; x += 2.8) chevron(x, I2 + 0.012, 81, 0, K.cream, 0.9)
  sign('Clean stock  ▶  OPS lifts', -44.44, 3.6, 81, 3.6, 0.62, '#1f3a28', -Math.PI / 2, K.lime)
  hazard(-45, 79.9, 0.7, 2.2, I2, K.amber, K.ink, 1)
  rail(-57, 66.9, -57, 79.7, {c: K.teal, step: 2.3, h: 1.1})
  // The freight lift tower sits on the south wall: a sign and a hazard apron on its north face.
  sign('Freight lifts  ▼  Underway', -48.2, 3.6, 60.15, 3.8, 0.5, K.tealX, Math.PI, K.cream)
  hazard(-51.8, 60.0, 7.2, 0.35, I2, K.amber, K.ink, 0)
  // ---- Quarantine cage: the one magenta thing in the building. Set apart, mesh on four sides, beacon, lit sign.
  {
    const x0 = -64.4,
      z0 = 65.5,
      w = 4.8,
      d = 5.0,
      hh = 2.6
    slab([x0, z0, w, d], I1, K.magX)
    hazard(x0, z0 - 0.3, w, 0.3, I2, K.mag, K.ink)
    for (const [ax, az, bx, bz] of [
      [x0, z0, x0 + w, z0],
      [x0, z0 + d, x0 + w, z0 + d],
      [x0, z0, x0, z0 + d],
      [x0 + w, z0, x0 + w, z0 + d],
    ]) {
      const L = Math.hypot(bx - ax, bz - az),
        n = Math.round(L / 0.3)
      for (let i = 0; i <= n; i++) {
        const x = ax + ((bx - ax) * i) / n,
          z = az + ((bz - az) * i) / n
        if (az === z0 && bz === z0 && x > -63.4 && x < -61.9) continue // gate opening on the south face
        box(x, hh / 2 + 0.04, z, 0.028, hh - 0.08, 0.028, '#f32982')
      }
      for (const y of [0.35, 1.3, hh]) {
        if (ctx.P.streets && y < 2 && az === z0 && bz === z0) {
          beam([ax, y, az], [-63.4, y, az], 0.04, K.mag)
          beam([-61.9, y, az], [bx, y, az], 0.04, K.mag)
        } else beam([ax, y, az], [bx, y, bz], 0.04, K.mag)
      } // the gate stands open
    }
    for (const [x, z] of [[x0, z0], [x0 + w, z0], [x0, z0 + d], [x0 + w, z0 + d], [x0 + w / 2, z0 + d]])
      beam([x, 0, z], [x, hh + 0.15, z], 0.07, K.mag)
    for (const x of [-63.4, -61.9]) beam([x, 0, z0], [x, hh + 0.1, z0], 0.08, K.mag)
    for (let i = 0; i <= 4; i++) beam([x0 + (i * w) / 4, hh, z0], [x0 + (i * w) / 4, hh, z0 + d], 0.03, K.mag)
    beam([-63.4, 0.1, z0], [-64.1, 0.1, z0 - 0.95], 0.05, K.mag)
    beam([-63.4, hh, z0], [-64.1, hh, z0 - 0.95], 0.05, K.mag)
    beam([-64.1, 0.1, z0 - 0.95], [-64.1, hh, z0 - 0.95], 0.05, K.mag)
    put('post', x0 + w / 2, hh + 0.3, z0 + d / 2, 0.2, 0.3, 0.2, K.ink)
    put('round', x0 + w / 2, hh + 0.58, z0 + d / 2, 0.26, 0.3, 0.26, K.mag, 0, 0, 0, true)
    box(x0 + w / 2, hh + 0.62, z0 + d / 2, 1.0, 0.05, 0.05, K.amber, 0, 0, 0, true)
    sign('Quarantine', -62.65, 3.35, z0 - 0.2, 3.6, 0.75, K.magD, Math.PI, K.cream)
    sign('Damaged  ·  returns  ·  hold', -62.65, 2.88, z0 - 0.19, 3.6, 0.3, K.ink, Math.PI, K.mag)
    pallet(-63.3, 68.2, 0.3, {y: I1, cls: K.mag, h: 1.2, seed: 9, wrap: false})
    box(-61.0, 0.3, 67.0, 0.9, 0.6, 0.8, '#c98f55', 0.2, 0.5, 0.15)
    box(-61.9, 0.25, 68.6, 0.8, 0.5, 0.7, '#d9a468', -0.2, 1.1, 0.1)
    box(-60.5, 0.2, 68.9, 0.7, 0.4, 0.7, '#e6c08a', 0.1, 0.2, -0.3)
    box(-63.7, 0.12, 66.4, 1.2, 0.05, 0.2, K.wood, 0, 0.5, 0.08)
    box(-62.9, 0.1, 66.0, 1.0, 0.04, 0.2, K.wood, 0, -0.4, 0)
    put('post', -62.2, I2 + 0.01, 66.9, 0.9, 0.02, 0.7, '#9cf26e', 0, 0, 0, true)
    tote(-61.4, I1, 66.2, K.coral, 0.6, 0.6, 0.4)
    box(-64.1, 1.1, 68.9, 0.04, 0.6, 0.8, K.cream)
    box(-64.05, 1.15, 68.9, 0.04, 0.3, 0.5, K.red)
  }
  // ---- Receiving at the west doors (berths 3 and 4): levellers, flush lintel headers & plates above y 4.80 m, clear loader throats.
  for (const [z0, z1, n] of [[71.2, 75.8, '2'], [78.2, 82.8, '3']]) {
    const zm = (z0 + z1) / 2
    slab([-64.7, z0, 1.9, z1 - z0], I2, K.steel)
    hazard(-64.7, z0, 0.5, z1 - z0, I3, K.amber, K.ink, 1)
    box(-64.94, 4.92, zm, 0.12, 0.24, 4.8, K.ink2)
    box(-64.875, 4.83, zm, 0.02, 0.06, 4.6, K.amber, 0, 0, 0, true)
    box(-64.94, 5.42, zm, 0.1, 0.6, 2.3, K.ink2)
    box(-64.92, 5.74, zm, 0.1, 0.04, 2.34, K.teal, 0, 0, 0, true)
    box(-64.92, 5.1, zm, 0.1, 0.04, 2.34, K.teal, 0, 0, 0, true)
    sign(`Door ${n}`, -64.875, 5.45, zm, 1.5, 0.5, '#103e47', Math.PI / 2, K.cream)
    sign(`Berth ${n}`, -64.875, 4.99, zm, 1.1, 0.17, '#145a66', Math.PI / 2, K.cream)
    box(-64.9, 6.04, zm, 0.2, 0.38, 0.86, K.ink2)
    put('round', -64.79, 6.04, zm - 0.18, 0.04, 0.09, 0.09, K.green, 0, 0, 0, true)
    put('round', -64.79, 6.04, zm + 0.18, 0.04, 0.09, 0.09, K.red, 0, 0, 0, true)
  }
  {
    const f = frame(-60.6, 76.95, 0)
    f.B(0, I1 + 0.05, 0, 1.1, 0.06, 0.5, K.red)
    f.B(-0.5, I1 + 0.3, 0, 0.06, 0.5, 0.4, K.red)
    f.M([-0.5, I1 + 0.45, 0], [-0.95, I1 + 0.95, 0], 0.03, K.ink)
  } // hand pallet jack
  for (const [x, z, a, s] of [[-60.3, 71.55, Math.PI / 2, 1], [-60.2, 77.95, Math.PI / 2, 0]])
    crew(x, z, a, K.lime, {y: I1, skin: s, tool: s ? 1 : 2})
  // ---- South intake tables. The three prep footprints end at z 64.4.
  // Keep the work at the staffed edge, with the hood supported from the rear.
  const top = 1.05
  for (const [x, col, lab, hood, sc] of [
    [-64, K.mag, 'Reject', K.mag, K.magD],
    [-57.4, K.teal, 'Unpack', K.amber, K.tealX],
    [-52.5, K.sky, 'Inspect', '#cfeeff', K.skyD],
  ]) {
    const w = lab === 'Inspect' ? 4 : 4.6,
      mid = x + w / 2
    box(mid, (I1 + 0.97) / 2, 62.6, w - 0.25, 0.97 - I1, 3.02, K.slateD)
    box(mid, top - 0.04, 62.7, w, 0.08, 3.4, K.steel)
    box(mid, 0.88, 64.13, w - 0.25, 0.12, 0.05, col)
    for (const dx of [0.1, w - 0.1]) {
      beam([x + dx, top, 61.2], [x + dx, 3.24, 61.2], 0.035, K.steelD)
      beam([x + dx, 2.46, 61.2], [x + dx, 3.24, 62.7], 0.035, K.steelD)
    }
    box(mid, 3.3, 62.7, w + 0.4, 0.12, 3, K.ink2)
    box(mid, 3.22, 62.7, w + 0.1, 0.04, 2.7, hood, 0, 0, 0, true)
    box(mid, 3.68, 64.12, w - 0.32, 0.64, 0.1, sc)
    sign(lab, mid, 3.68, 64.18, w - 0.4, 0.6, sc, Math.PI, K.cream)
  }
  // A held carton on the reject stripe, an open carton at Unpack and a small
  // parcel under the inspection lens. Keep the unused work surface clear.
  box(-62.25, top + 0.27, 63.7, 1.05, 0.54, 0.78, K.card)
  box(-62.25, top + 0.27, 63.7, 0.14, 0.55, 0.8, K.mag)
  tote(-60.6, top, 63.7, K.mag)
  for (const side of [-1, 1]) {
    box(-54.4 + side * 0.54, top + 0.21, 63.6, 0.04, 0.42, 0.8, K.card)
    box(-54.4, top + 0.21, 63.6 + side * 0.38, 1.04, 0.42, 0.04, K.card)
    put('box', -54.4 + side * 0.71, top + 0.495, 63.6, 0.36, 0.025, 0.8, K.card, 0, 0, side * 0.45)
  }
  box(-54.4, top + 0.06, 63.6, 1.04, 0.12, 0.72, K.brown)
  tote(-54.4, top + 0.12, 63.6, K.teal)
  tote(-56.2, top, 63.7, K.amber)
  box(-50.5, top + 0.025, 63.4, 2.7, 0.05, 1.5, K.skyD)
  box(-50.5, top + 0.065, 63.4, 2.6, 0.03, 1.4, '#e7f6ff', 0, 0, 0, true)
  box(-50.5, top + 0.23, 63.4, 0.84, 0.3, 0.6, K.card)
  box(-50.5, top + 0.385, 63.4, 0.32, 0.01, 0.22, K.paper)
  beam([-50.5, 3.2, 63.4], [-50.5, 2.6, 63.4], 0.035, K.steelD)
  box(-50.5, 2.5, 63.4, 0.3, 0.2, 0.3, K.ink2)
  put('round', -50.5, 2.38, 63.4, 0.08, 0.04, 0.08, K.red, 0, 0, 0, true)
  // Scan gate across the inbound aisle: sized for Stack Shift clearance (3.515 m clear headroom above I1, 2.24 m clear width).
  {
    const z = 70.2
    for (const x of [-59.65, -57.15]) {
      box(x, 1.975, z, 0.26, 3.95, 0.26, K.tealD)
      slab([x - 0.28, z - 0.28, 0.56, 0.56], I3, K.amber)
    }
    box(-58.4, 3.95, z, 2.86, 0.34, 0.4, K.tealD)
    box(-58.4, 3.75, z, 2.4, 0.06, 0.16, K.cream, 0, 0, 0, true)
    box(-58.4, 4.35, z, 2.28, 0.54, 0.4, K.ink2)
    sign('Scan', -58.4, 4.35, z - 0.22, 2.2, 0.5, K.tealX, 0, K.cream)
    sign('Scan', -58.4, 4.35, z + 0.22, 2.2, 0.5, K.tealX, Math.PI, K.cream)
    for (const x of [-59.0, -57.8]) put('round', x, 3.68, z, 0.1, 0.06, 0.1, K.cream, 0, 0, 0, true)
  }
  // Totes that go home: roll cages at the east end beside the lift, cardboard going to the baler chute at the west wall.
  if (!ctx.P.streets) for (let i = 0; i < 3; i++) rollCage(-45.1, 61.6 + i * 1.05, Math.PI / 2, {cls: [K.sky, K.teal, K.lime][i], n: 2})
  {
    const f = frame(-62.8, 70.4, 0)
    slab([-64.5, 69.85, 3.4, 1.1], I2, K.brownD)
    for (let i = 0; i < 7; i++) f.K('post', -1.5 + i * 0.5, 0.28, 0, 0.09, 1.0, 0.09, K.steel, false, Math.PI / 2, 0)
    f.B(0, 0.18, 0, 3.4, 0.1, 1.0, K.brownD)
    f.B(-1.55, 0.5, 0, 0.5, 0.7, 1.0, K.brown)
    for (let i = 0; i < 4; i++) f.B(-0.5 + i * 0.42, 0.3 + 0.03 * i, 0, 0.9, 0.06, 0.7, '#c18a54')
    sign('Cardboard  ▶  baler', -62.8, 2.4, 70.95, 3.4, 0.4, K.brownD, Math.PI, K.cream)
  }
  // ---- Tugger rank on the north wall, charging, plus a train on the inbound aisle.
  if (!ctx.P.streets) tugger(-54.8, 83.0, Math.PI, {carts: 2, body: K.amber}) // the park plan has the waste yard door there
  tugger(-47.6, 83.0, Math.PI, {carts: 1, body: K.teal})
  for (const x of [-56, -52.5, -49, -45.4]) {
    box(x, 0.55, 83.75, 0.16, 1.1, 0.16, K.ink2)
    box(x, 0.9, 83.66, 0.1, 0.34, 0.04, K.sky, 0, 0, 0, true)
  }
  tugger(-58.3, 76, -Math.PI / 2, {carts: 2, body: K.teal})
  crew(-62.6, 64.95, -Math.PI / 2, K.mag, {skin: 1, tool: 2})
  crew(-46.6, 65.9, 0, K.lime, {skin: 4, tool: 1})
  crew(-50.4, 79.2, -Math.PI / 2, K.lime, {skin: 0})
  cart(-45.3, 68.2, 0, {cls: K.lime})
  cart(-45.1, 69.5, 0.2, {cls: K.amber})
  // ---- Overhead service: three colour-coded runs on the west wall, a cable tray over the carton lane.
  for (const [y, o, c] of [[7.15, 0, K.orange], [6.85, 0.4, K.teal], [6.55, 0.8, K.lime]]) {
    box(-64.7 + o, y, 72.3, 0.14, 0.14, 22.6, c)
    for (let z = 62; z < 83; z += 4) beam([-64.7 + o, y, z], [-64.7 + o, y + 0.5, z], 0.02, K.steelD)
  }
  box(-52, 6.1, 65.8, 16, 0.12, 0.7, K.ink2)
  box(-52, 6.18, 65.8, 16, 0.02, 0.5, K.steel)
  for (let x = -59; x < -45; x += 4) beam([x, 6.1, 65.8], [x, 7.9, 65.8], 0.02, K.steelD)
  for (const [x, z] of [[-52, 76], [-47, 76]]) {
    beam([x, 7.9, z], [x, 7.0, z], 0.03, K.ink)
    put('half', x, 6.6, z, 1.7, 0.55, 1.7, K.ink2)
    put('post', x, 6.58, z, 0.8, 0.04, 0.8, '#e8f6ff', 0, 0, 0, true)
  }
}
