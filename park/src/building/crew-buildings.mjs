// The crew's side as seen from outside: the west wing, the freight lift tower, the dock hall and the yard.
import * as T from 'three'
import {brow, STRATA, glass} from './roofline.mjs'
import {plant} from '../core/planting.mjs'
import {cutRects} from '../core/rectangles.mjs'
import {GAG, NAVY, MIST, ORANGE, SAFE} from './service-colors.mjs'
import {V, ctx} from '../core/scene-context.mjs'
const {sin, cos} = Math

// A box whose long axis runs a to b (plan coordinates), `w` wide across and `t` thick. Used for tilted panels and gantry beams.
function plank(a, b, w, t, c, lit = false) {
  const A = V(...a),
    B = V(...b),
    z = B.clone().sub(A),
    len = z.length()
  z.normalize()
  const x = new T.Vector3(0, 1, 0).cross(z)
  if (x.lengthSq() < 1e-6) x.set(1, 0, 0)
  x.normalize()
  const y = z.clone().cross(x)
  const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z))
  ctx.put('box', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, w, t, len, c, q, 0, 0, lit)
}

// The west crew wing, seen from the DUG yard and the crew approach: a campus pavilion (guide §9, square and stepped for the west works).
// Rock podium at the stair cores (§3), a Station colonnade, a cantilevered planted terrace at Loop level, a glazed curtain wall with
// sun fins, stepped pylons on the roofline and a crew garden roof with terraces, clerestory monitors and a pergola lawn.
function crewWing() {
  const {put, box, pad, beam, group, sign} = ctx
  const X = -70
  const hue = i => {
    i = Math.abs(Math.round(i))
    return i % 3 === 2 ? 2 : i % 2
  }
  // ---- Station: rock at the cores, a colonnade and the entrance court
  group('shell0')
  brow([-70.6, 46], [-70.6, 55.6], [-1, 0], 0, 0, 2.4, 3.4, 83)
  for (const z of [0.4, 9.2, 14.2, 22.5, 28.5, 34.5, 40.5, 45.5]) {
    box(X - 0.25, 0.7, z, 0.9, 1.4, 0.9, STRATA[1]) // strata foot, a basalt stub under each column
    box(X - 0.25, 3.4, z, 0.44, 4.0, 0.44, MIST)
    box(X - 0.25, 5.4, z, 0.7, 0.25, 0.7, NAVY) // capital
  }
  box(X - 0.3, 5.3, 28, 0.7, 0.62, 54, NAVY) // continuous fascia beam, the datum under the terrace
  box(X - 0.62, 4.98, 28, 0.1, 0.06, 54, ORANGE, 0, 0, 0, true) // warm soffit line (the 10 %)
  for (const z of [9.2, 22.5, 34.5, 45.5]) beam([X, 3.7, z], [X - 2.9, 5.55, z], 0.1, NAVY) // raking brackets carry the terrace
  // Power room (MEP) is screened in Go Away Green louvres so nobody reads it as a front door.
  box(X + 0.1, 2.6, 20, 0.12, 5.2, 12, GAG[1])
  for (let y = 0.7; y < 4.9; y += 0.36) box(X - 0.06, y, 20, 0.1, 0.16, 11.4, GAG[(y * 3) % 2 < 1 ? 0 : 2])
  // Clock-in: a glazed shopfront under a pavilion hood, flanked by rock piers; the way in is warm and obvious.
  glass([X - 0.1, 28.5, 0.1, 12], 0.1, 4.3, 'shell0')
  group('shell0')
  for (let z = 28.5; z <= 40.6; z += 3) box(X - 0.1, 2.2, z, 0.14, 4.4, 0.14, NAVY)
  box(X - 0.1, 4.38, 34.5, 0.2, 0.14, 12, NAVY)
  box(X - 0.1, 0.9, 32.5, 0.14, 1.8, 0.14, ORANGE)
  box(X - 0.1, 0.9, 36.5, 0.14, 1.8, 0.14, ORANGE)
  box(X - 0.1, 1.85, 34.5, 0.16, 0.14, 4.2, ORANGE)
  for (const z of [27.4, 41.6]) {
    for (let j = 0, y = 0; j < 4; j++) {
      const th = [1.5, 0.7, 1.1, 0.6][j]
      box(X - 1.0 - 0.15 * j, y + th / 2, z, 2.4 - 0.3 * j, th, 1.6 - 0.2 * j, STRATA[j + 1])
      y += th
    }
    plant(X - 1.1, 3.9, z, 0.5, 2)
  }
  box(X - 1.7, 4.9, 34.5, 3.4, 0.32, 13, NAVY) // hood
  box(X - 3.35, 4.9, 34.5, 0.12, 0.34, 13, ORANGE, 0, 0, 0, true)
  for (const z of [28.8, 40.2]) box(X - 3.1, 2.45, z, 0.28, 4.9, 0.28, MIST)
  sign('Crew in', X - 3.45, 4.9, 34.5, 5, 0.9, '#251e40', -Math.PI / 2, '#ffdf94')
  // ---- Loop: terrace, curtain wall, fins
  group('shell1')
  box(X - 1.6, 5.82, 28, 3.2, 0.36, 54, '#d8ccc0') // cantilevered terrace slab
  box(X - 3.15, 5.9, 28, 0.2, 0.5, 54, NAVY)
  box(X - 2.65, 6.4, 28, 0.85, 0.8, 54, '#3b4a6b') // continuous planter bed
  box(X - 2.65, 6.83, 28, 0.7, 0.1, 53.6, '#4b3b55') // soil
  for (let i = 0; i < 18; i++) {
    const z = 2 + i * 3.0
    if (i % 6 === 3) continue
    plant(X - 2.65, 6.85, z + 0.5 * sin(i), 0.58 + 0.22 * cos(i * 1.7), hue(i))
  }
  for (let z = 1; z <= 55; z += 2.5) beam([X - 3.25, 6.0, z], [X - 3.25, 7.15, z], 0.045, MIST)
  beam([X - 3.25, 7.15, 1], [X - 3.25, 7.15, 55], 0.06, MIST)
  // Glazed curtain wall with a knee wall; the changing rooms (LOCK, z 19.6 to 31) are solid and warm.
  for (const [z0, z1] of [[9, 19.6], [31, 46]]) {
    glass([X - 0.12, z0, 0.12, z1 - z0], 7.0, 4.4, 'shell1')
    group('shell1')
    box(X - 0.06, 6.5, (z0 + z1) / 2, 0.18, 1.0, z1 - z0, MIST)
    for (let z = z0; z <= z1 + 0.01; z += 2.1) box(X - 0.1, 9.2, z, 0.14, 4.4, 0.16, NAVY)
    box(X - 0.1, 9.0, (z0 + z1) / 2, 0.18, 0.12, z1 - z0, NAVY)
    box(X - 0.1, 11.3, (z0 + z1) / 2, 0.18, 0.14, z1 - z0, NAVY)
    for (let z = z0 + 1; z < z1; z += 2.1) {
      const dp = 0.6 + 0.3 * (Math.round(z) % 2)
      box(X - 0.1 - dp / 2, 9.25, z, dp, 4.1, 0.07, ORANGE)
    } // sun fins
  }
  box(X - 0.06, 8.6, 25.3, 0.2, 5.2, 11.4, '#d9ba9a')
  for (let y = 7.2; y < 11; y += 0.9) box(X - 0.18, y, 25.3, 0.06, 0.1, 11.0, ORANGE)
  // Eave: a deep navy fascia with a lit underline.
  box(X - 0.5, 11.78, 28, 1.9, 0.5, 56, NAVY)
  box(X - 1.4, 11.5, 28, 0.08, 0.06, 56, ORANGE, 0, 0, 0, true)
  // ---- Roofline: stepped pylons (square language), rooftop pavilions at the two stair cores
  group('roof')
  for (const [z, h] of [[14, 3.2], [24, 4.2], [34.5, 6.4], [44, 3.6]]) {
    box(X - 0.2, 12 + h * 0.25, z, 1.5, h * 0.5, 1.5, NAVY)
    box(X - 0.2, 12 + h * 0.5 + h * 0.2, z, 1.0, h * 0.4, 1.0, MIST)
    box(X - 0.2, 12 + h * 0.7 + h * 0.15, z, 0.6, h * 0.3, 0.6, ORANGE)
    put('seed', X - 0.2, 12 + h + 0.3, z, 0.45, 0.45, 0.45, SAFE, 0, 0, 0, true)
  }
  sign('Crew campus', X - 1.05, 16.0, 34.5, 5.2, 1.0, '#251e40', -Math.PI / 2, '#ffdf94')
  for (const [z0, z1, h] of [[1.2, 8.3, 3.6], [46.6, 54.6, 4.6]]) {
    const zc = (z0 + z1) / 2,
      d = z1 - z0
    box(-67.8, 12 + h / 2, zc, 3.9, h, d, MIST)
    box(-67.8, 12 + h - 0.2, zc, 4.6, 0.4, d + 0.7, NAVY)
    box(-67.8, 12 + h * 0.62, zc, 4.0, 0.7, d - 0.8, '#9eeee4', 0, 0, 0, true) // lit clerestory band: the shift never really ends
    box(-67.8, 12 + 0.12, zc, 4.1, 0.24, d + 0.1, GAG[1])
    put('tri', -67.8, 12 + h + 0.3, zc, 4.6, 1.2, d + 0.5, ORANGE)
  }
  // ---- Crew garden roof: parapet, terraces, clerestory monitors, goo-tank screen and a pergola lawn
  box(-69.7, 12.55, 28, 0.5, 1.1, 55, NAVY) // parapet west
  box(-55, 12.5, 55.7, 29, 1.0, 0.5, NAVY) // north
  for (let z = 1.5; z < 54; z += 3) box(-69.7, 12.62, z, 0.6, 1.3, 0.9, MIST)
  for (const [z0, z1] of [[12.4, 27.6], [31.4, 45.4]]) {
    const zc = (z0 + z1) / 2,
      d = z1 - z0
    for (let t = 0; t < 3; t++) {
      const y = 12.5 + 0.5 * t,
        x0 = -69.2 + t * 2.1
      box(x0 + 1.05, 12 + (t + 1) * 0.25, zc, 2.1, (t + 1) * 0.5, d, ['#4f8f61', '#5ea56a', '#74b878'][t])
      box(x0 + 0.05, y - 0.2, zc, 0.14, 0.6, d, STRATA[1 + t]) // strata riser
      for (let z = z0 + 1.5; z < z1; z += 3.2) plant(x0 + 1.1, y, z + 0.4 * sin(z + t), 0.5 + 0.14 * (2 - t), hue(Math.round(z) + t))
    }
    // monitor: glazed clerestory under a flat deep-eaved roof
    glass([-62.4, z0, 6.2, d], 12.5, 2.2, 'roof')
    group('roof')
    box(-59.3, 12.2, zc, 6.4, 0.4, d, GAG[1])
    for (let z = z0; z <= z1 + 0.01; z += 3.2) box(-59.3, 13.6, z, 6.4, 2.4, 0.2, NAVY)
    box(-59.3, 14.9, zc, 7.8, 0.34, d + 1.2, NAVY)
    box(-59.3, 14.72, zc, 7.7, 0.07, d + 1.1, ORANGE, 0, 0, 0, true)
    for (const x of [-62.5, -56.1]) box(x, 13.7, zc, 0.2, 2.2, d, MIST)
  }
  // Goo tanks wear Go Away Green louvres (§15) with a planted collar.
  for (const x of [-60, -64]) {
    for (let y = 12.4, k = 0; y < 15.6; y += 0.45, k++) box(x, y, 10, 2.7, 0.2, 2.7, GAG[k % 2 ? 0 : 1])
    for (const [dx, dz] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]])
      box(x + dx, 14, 10 + dz, 0.2, 3.6, 0.2, NAVY)
  }
  // Pergola lawn east of the monitors.
  pad([-54, 2, 12.4, 52], 12.0, 0.08, '#6fb07a')
  for (const z of [8, 14, 20, 26, 32, 38, 44, 50])
    for (const x of [-53.2, -48.2]) {
      box(x, 13.7, z, 0.24, 3.4, 0.24, NAVY)
    }
  for (let z = 8; z <= 50; z += 2) {
    box(-50.7, 15.5, z, 6.2, 0.14, 0.2, MIST)
    if (z % 4 === 0) box(-50.7, 15.6, z, 6.2, 0.1, 0.3, GAG[3])
  }
  box(-53.2, 15.4, 29, 0.28, 0.2, 43, NAVY)
  box(-48.2, 15.4, 29, 0.28, 0.2, 43, NAVY)
  for (let z = 9; z < 50; z += 5) put('seed', -50.7, 15.2, z, 0.18, 0.12, 0.18, SAFE, 0, 0, 0, true)

  group('shell0')
}

// FL-DK0 and FL-DK1: the freight lift head on the dock's south face. A Go Away Green tower with ribs, a lit hazard-striped shaft band and a
// down chevron, tall enough to be a landmark from the crew yard and held under the train's envelope (top 9.9 m; the rail runs along z 60 at y 12).
function liftTower() {
  const {put, box, pad, beam, group, sign} = ctx
  group('shell0')
  const x0 = -52.3,
    x1 = -44.3,
    z0 = 56,
    z1 = 60.1,
    top = 9.55
  box((x0 + x1) / 2, (3.2 + top) / 2, z1 - 0.2, x1 - x0, top - 3.2, 0.4, GAG[1]) // back wall onto the hall
  for (const x of [x0, x1]) box(x, (3.2 + top) / 2, (z0 + z1) / 2, 0.4, top - 3.2, z1 - z0, GAG[1])
  for (const x of [x0 + 0.2, -48.2, x1 - 0.2]) box(x, (3.2 + top) / 2, z0 + 0.1, 0.5, top - 3.2, 0.5, GAG[0]) // deep piers
  for (const y of [5.4, 7.6]) box((x0 + x1) / 2, y, z0 + 0.05, x1 - x0, 0.3, 0.45, GAG[3]) // courses
  for (let k = 0; k < 8; k++) box(x0 + 0.7 + k * 1.0, 8.55, z0 + 0.12, 0.7, 0.7, 0.14, k % 2 ? '#2b3558' : SAFE) // hazard chevrons under the roof
  box((x0 + x1) / 2, 6.5, z0 + 0.08, x1 - x0 - 1.4, 0.8, 0.1, '#9eeee4', 0, 0, 0, true) // lit shaft window
  box((x0 + x1) / 2, top + 0.18, (z0 + z1) / 2, x1 - x0 + 1.0, 0.36, z1 - z0 + 0.8, NAVY) // flat hood, held below 10.1 m
  box((x0 + x1) / 2, top - 0.12, z0 - 0.38, x1 - x0 + 1.0, 0.1, 0.1, ORANGE, 0, 0, 0, true)
  sign('Freight lift', (x0 + x1) / 2, 5.0, z0 - 0.45, 5.6, 0.8, '#251e40', 0, '#ffdf94')
}

// DOCK air freight: a hangar hall with ribbed walls and roof, a big roof hatch whose two leaves stand open for the Tanglefin's
// tentacles, and a gantry that catches the pallet. The hall skin is Go Away Green (§15); only the hatch, the door and the hazard
// stripes are warm. The low inspection zone to the south stays under the train's envelope (the track runs along z 60 at y 12).
function dockHall() {
  const {put, box, pad, beam, group, sign} = ctx
  const x0 = -70,
    x1 = -44,
    z0 = 63.5,
    z1 = 84,
    H = 12.6
  group('shell0')
  liftTower()
  // Low inspection zone: closed ends under the train's envelope, open to the crew side to the south.
  box(-70.2, 4.8, 61.2, 0.4, 9.6, 2.4, GAG[1])
  box(-44.2, 4.8, 61.75, 0.4, 9.6, 3.5, GAG[1])
  // Walls: west with a cargo mouth (z 72.5 to 82.5, 6.4 tall), north solid, east with a service opening to BACK.
  const wall = (x, za, zb, ya, yb, c = GAG[1], t = 0.4) => box(x, (ya + yb) / 2, (za + zb) / 2, t, yb - ya, zb - za, c)
  // West wall: three roll-up doors for inbound berths 1 (returns, z 62 to 67), 3 (z 71 to 76) and 4 (z 78 to 83), each 4.8 m tall.
  for (const [a, b] of [[67.5, 71], [76, 78], [83, z1]])
    wall(-70.2, a, b, 0, H)
  for (const [a, b] of [[z0, 67.5], [71, 76], [78, 83]])
    wall(-70.2, a, b, 4.8, H)
  wall(-70.2, 62.4, z0, 4.8, 9.6)
  wall(-44.2, z0, z1, 0, H)
  // North wall with the way out to the waste yard at x -60.4 to -57.6.
  for (const [a, b, y] of [[x0 - 0.6, -60.4, 0], [-57.6, x1 + 0.2, 0], [-60.4, -57.6, 3]])
    box((a + b) / 2, (H + y) / 2, z1 + 0.2, b - a, H - y, 0.4, GAG[1])
  // High south wall of the hall above the low zone: glazed band under the eave, so the train sees light and not a blank wall.
  glass([x0, z0 - 0.1, x1 - x0, 0.2], 10.1, 2.5, 'shell0')
  group('shell0')
  for (let x = x0; x <= x1 + 0.01; x += 3.5) box(x, 11.35, z0, 0.26, 2.7, 0.3, GAG[0])
  // Pilasters and bands give the ribbed rhythm (§9): deep piers, three horizontal courses, a lit clerestory.
  for (let z = z0 + 1.2; z < z1; z += 3.5) {
    if ((z > 62 && z < 68) || (z > 71 && z < 76) || (z > 78 && z < 83)) continue
    box(-70.7, 6.3, z, 0.7, 12.6, 0.6, GAG[0])
  }
  for (let x = x0 + 2.6; x < x1 - 1; x += 4.2) if (Math.abs(x + 59) > 2 && !(x < -56)) box(x, 6.3, z1 + 0.65, 0.6, 12.6, 0.7, GAG[0])
  for (const y of [4.2, 8.4]) {
    box(-70.55, y, 73, 0.3, 0.34, 21, GAG[3])
    box((x0 + x1) / 2, y, z1 + 0.5, x1 - x0 + 0.8, 0.34, 0.3, GAG[3])
  }
  box(-70.45, 11.2, 73.5, 0.14, 0.5, 20, '#9eeee4', 0, 0, 0, true)
  box((x0 + x1) / 2, 11.2, z1 + 0.4, x1 - x0, 0.5, 0.14, '#9eeee4', 0, 0, 0, true)
  // Rock where the hangar meets the landform, east of the waste yard (§3).
  brow([-55.6, z1 + 0.8], [x1 + 0.6, z1 + 0.8], [0, 1], 0, 0, 2.0, 2.8, 41)
  // Door fittings: a deep header, hazard-chevron jambs, a half-raised roll-up curtain and a lit lane number over each berth.
  for (const [a, b, n] of [[62.5, 67.5, 1], [71, 76, 3], [78, 83, 4]]) {
    const zc = (a + b) / 2,
      w = b - a
    box(-70.8, 5.25, zc, 0.9, 0.9, w + 1.0, NAVY)
    box(-71.3, 5.75, zc, 0.14, 0.14, w + 1.0, ORANGE, 0, 0, 0, true)
    for (const z of [a, b]) box(-70.8, 2.4, z, 0.6, 4.8, 0.5, NAVY)
    for (const z of [a + 0.15, b - 0.15])
      for (let k = 0; k < 9; k++) box(-71.18, 0.3 + k * 0.5, z, 0.06, 0.25, 0.25, k % 2 ? '#2b3558' : SAFE)
    put('post', -70.7, 4.7, zc, 0.5, w, 0.5, '#4d5068', Math.PI / 2)
    box(-70.6, 4.0, zc, 0.08, 1.5, w - 0.2, '#6a6f86')
    for (let k = 0; k < 4; k++) box(-70.67, 3.4 + k * 0.3, zc, 0.05, 0.06, w - 0.2, GAG[0])
    put('seed', -71.2, 6.35, zc, 0.35, 0.35, 0.35, SAFE, 0, 0, 0, true)
  }
  sign('Air freight', -71.4, 9.35, 77.5, 6.2, 1.1, '#251e40', -Math.PI / 2, '#ffdf94')
  // ---- Roof (group roof hides in the plan cutaways)
  group('roof')
  const hx0 = -65.5,
    hx1 = -53.5,
    hz0 = 67,
    hz1 = 81,
    cz = (hz0 + hz1) / 2
  for (const [x, z, w, d] of cutRects([[x0 - 0.4, z0, x1 - x0 + 0.8, z1 - z0 + 0.4]], [[hx0, hz0, hx1 - hx0, hz1 - hz0]]))
    pad([x, z, w, d], H, 0.3, GAG[2])
  // Low zone under the track: a thin green slab held below 10.1 m, a clerestory step up to the hall.
  pad([x0 - 0.4, 56, x1 - x0 + 0.8, z0 - 56], 9.62, 0.36, GAG[2])
  for (const x of [-68, -63, -58, -53, -48]) box(x, 9.55, 59.5, 0.4, 0.9, 6.5, GAG[0]) // green frames below the roof deck, never above 10.1 near the rail
  // Roof ribs: short deep ribs around the hatch and long ribs along the eaves.
  for (let z = z0 + 0.8; z < z1; z += 1.6) {
    for (const [xa, xb] of [[x0, hx0 - 0.4], [hx1 + 0.4, x1]]) {
      if (z > hz0 - 0.3 && z < hz1 + 0.3) box((xa + xb) / 2, H + 0.4, z, xb - xa, 0.36, 0.34, GAG[0])
    }
  }
  for (let x = hx0; x < hx1; x += 1.5) {
    box(x + 0.75, H + 0.4, (z0 + hz0) / 2, 0.34, 0.36, hz0 - z0 - 0.4, GAG[0])
    box(x + 0.75, H + 0.4, (hz1 + z1) / 2, 0.34, 0.36, z1 - hz1 - 0.4, GAG[0])
  }
  // Parapet with a lit cap and square, stepped corner towers.
  box((x0 + x1) / 2, H + 0.7, z1 + 0.2, x1 - x0 + 0.8, 0.8, 0.3, NAVY)
  box(x0 - 0.2, H + 0.7, (z0 + z1) / 2, 0.3, 0.8, z1 - z0, NAVY)
  box(x1 + 0.2, H + 0.7, (z0 + z1) / 2, 0.3, 0.8, z1 - z0, NAVY)
  box((x0 + x1) / 2, H + 1.12, z1 + 0.2, x1 - x0 + 0.8, 0.06, 0.34, ORANGE, 0, 0, 0, true)
  for (const [x, z, k] of [[x0 - 0.1, z0 + 0.4, 0], [x1 + 0.1, z0 + 0.4, 1], [x0 - 0.1, z1 - 0.1, 2], [x1 + 0.1, z1 - 0.1, 3]]) {
    const h = [4.2, 3.0, 3.6, 5.2][k]
    box(x, H + h * 0.25, z, 1.6, h * 0.5, 1.6, NAVY)
    box(x, H + h * 0.5 + h * 0.18, z, 1.1, h * 0.36, 1.1, MIST)
    box(x, H + h * 0.75 + h * 0.12, z, 0.7, h * 0.24, 0.7, GAG[1])
    put('seed', x, H + h + 0.35, z, 0.5, 0.5, 0.5, SAFE, 0, 0, 0, true)
  }
  // Vent stacks painted away.
  for (const z of [66, 75, 82])
    for (const x of [-68.2, -45.8]) {
      put('post', x, H + 1.9, z, 1.3, 3.2, 1.3, GAG[0])
      put('post', x, H + 3.65, z, 1.7, 0.3, 1.7, GAG[3])
    }
  // Hatch coaming with a hazard top, and the two leaves lifted open (65 degrees) on hydraulic struts.
  const cw = 0.7
  for (const [x, z, w, d] of [
    [hx0 - 0.3, hz0 - 0.3, hx1 - hx0 + 0.6, 0.6],
    [hx0 - 0.3, hz1 - 0.3, hx1 - hx0 + 0.6, 0.6],
    [hx0 - 0.3, hz0, 0.6, hz1 - hz0],
    [hx1 - 0.3, hz0, 0.6, hz1 - hz0],
  ])
    pad([x, z, w, d], H + 0.3, cw, NAVY)
  for (let x = hx0; x < hx1; x += 1.2) {
    if (Math.round((x - hx0) / 1.2) % 2 === 0) {
      pad([x, hz0 - 0.31, 0.6, 0.62], H + 0.3 + cw, 0.06, SAFE)
      pad([x, hz1 - 0.31, 0.6, 0.62], H + 0.3 + cw, 0.06, SAFE)
    }
  }
  for (let z = hz0; z < hz1; z += 1.2) {
    if (Math.round((z - hz0) / 1.2) % 2 === 0) {
      pad([hx0 - 0.31, z, 0.62, 0.6], H + 0.3 + cw, 0.06, SAFE)
      pad([hx1 - 0.31, z, 0.62, 0.6], H + 0.3 + cw, 0.06, SAFE)
    }
  }
  const th = (65 * Math.PI) / 180,
    L = 6.2
  for (const side of [-1, 1]) {
    const hx = side < 0 ? hx0 - 0.3 : hx1 + 0.3,
      hy = H + 0.3 + cw
    const tip = [hx + side * L * cos(th), hy + L * sin(th), cz]
    plank([hx, hy, cz], tip, hz1 - hz0, 0.4, GAG[3])
    for (const f of [0.2, 0.5, 0.8])
      plank(
        [hx + side * L * f * cos(th), hy + L * f * sin(th), hz0 - 0.1],
        [hx + side * L * f * cos(th), hy + L * f * sin(th), hz1 + 0.1],
        0.34,
        0.7,
        GAG[0],
      ) // transverse ribs under the leaf
    for (const dz of [-4.8, 4.8])
      beam([hx + side * 3.6, H + 0.3, cz + dz], [hx + side * L * 0.55 * cos(th), hy + L * 0.55 * sin(th) - 0.2, cz + dz], 0.12, SAFE) // hydraulic struts
    plank(
      [hx + side * L * 0.97 * cos(th), hy + L * 0.97 * sin(th), hz0],
      [hx + side * L * 0.97 * cos(th), hy + L * 0.97 * sin(th), hz1],
      0.2,
      0.5,
      ORANGE,
      true,
    ) // lit leaf lip: a landing beacon
  }
  // Gantry beams on four legs: two runway girders, a travelling bridge and a trolley holding a pallet over the hatch.
  const gy = H + 7.4,
    gx0 = hx0 - 3.6,
    gx1 = hx1 + 3.6
  for (const x of [gx0, gx1])
    for (const z of [hz0 - 0.5, hz1 + 0.5]) {
      beam([x, H + 0.3, z], [x, gy, z], 0.22, NAVY)
    }
  for (const x of [gx0, gx1]) {
    plank([x, gy, hz0 - 1.2], [x, gy, hz1 + 1.2], 0.55, 0.7, SAFE)
    plank([x, gy - 1.6, hz0 - 0.5], [x, gy - 0.1, hz0 - 1.4], 0.14, 0.14, NAVY)
    plank([x, gy - 1.6, hz1 + 0.5], [x, gy - 0.1, hz1 + 1.4], 0.14, 0.14, NAVY)
  }
  plank([gx0 - 0.2, gy + 0.55, cz - 1.5], [gx1 + 0.2, gy + 0.55, cz - 1.5], 0.7, 0.8, ORANGE)
  plank([gx0 - 0.2, gy + 0.55, cz + 1.5], [gx1 + 0.2, gy + 0.55, cz + 1.5], 0.7, 0.8, ORANGE)
  box(-59.5, gy + 1.15, cz, 2.4, 0.9, 3.8, NAVY) // trolley
  box(-59.5, gy + 1.65, cz, 0.9, 0.5, 0.9, ORANGE, 0, 0, 0, true)
  for (const dx of [-1.1, 1.1])
    for (const dz of [-1.5, 1.5]) beam([-59.5 + dx * 0.4, gy + 0.7, cz + dz * 0.4], [-59.5 + dx, H + 3.3, cz + dz], 0.045, '#2b3558')
  box(-59.5, H + 3.1, cz, 3.0, 0.18, 2.6, '#8b6a4a') // the pallet, mid-lift, with a carton tower
  for (const [dx, dz, h, c] of [
    [-0.8, -0.6, 1.1, '#e8b07c'],
    [0.7, -0.5, 1.5, '#7fb6a0'],
    [-0.5, 0.6, 0.9, '#c9a0d4'],
    [0.8, 0.7, 1.2, '#e8b07c'],
  ])
    box(-59.5 + dx, H + 3.2 + h / 2, cz + dz, 1.15, h, 1.1, c)
  // Tentacle catch cradle on the west leaf: a landing pad ring the tips can find.
  put('band', -59.5, H + 0.45, cz, 4.6, 4.6, 0.5, SAFE, Math.PI / 2, 0, 0, true)
  group('shell0')
  // ---- Interior portal frames, the ribbed hall from inside; clear of the hatch so the lift line stays open.
  for (const z of [z0 + 1, z0 + 2.8, z1 - 1.5, z1 - 3.3]) {
    for (const x of [x0 + 0.5, x1 - 0.5]) {
      box(x, 5.6, z, 0.34, 11.2, 0.34, GAG[0])
      plank([x, 11.2, z], [x + (x < -50 ? 2.2 : -2.2), 12.35, z], 0.3, 0.3, GAG[0])
    }
    box((x0 + x1) / 2, 12.4, z, x1 - x0 - 1, 0.34, 0.3, GAG[0])
  }
  for (const x of [hx0 - 0.9, hx1 + 0.9]) box(x, 12.2, cz, 0.5, 0.5, hz1 - hz0 + 3, NAVY)
}

// Receiving yard (the apron) and the loading canopy along the dock face, with a gate house at the freight road.
function yard() {
  const {put, box, pad, beam, group, sign} = ctx
  group('Site')
  // Paint: a hover berth under the carrier's pose, bay lines at the loading face, hazard edge at the canopy, a gate lane.
  const hov = [-91, 70]
  for (const [r, c] of [[10.2, '#2b3558'], [9.6, SAFE], [7.2, '#2b3558'], [6.7, '#e9e0c9']])
    put('band', hov[0], 0.025, hov[1], r, r, 1.2, c, Math.PI / 2, 0, 0)
  for (const [w, d] of [[20, 0.3], [0.3, 20]])
    pad([hov[0] - w / 2, hov[1] - d / 2, w, d], 0.0, 0.03, SAFE)
  pad([-78.5, 62.6, 0.3, 21.4], 0.0, 0.03, SAFE)
  for (let z = 63; z < 83.5; z += 1.6) put('tri', -71.4, 0.04, z + 0.5, 0.8, 0.8, 0.04, z % 3.2 < 1.6 ? SAFE : '#2b3558', -Math.PI / 2)
  // Rock edge, planted screen between the crew yard and the apron, a gap for the gate.
  group('shell0')
  for (const [xa, xb] of [[-111, -90], [-81, -72]]) {
    box((xa + xb) / 2, 1.3, 55.9, xb - xa, 2.6, 0.5, GAG[1])
    box((xa + xb) / 2, 2.7, 55.9, xb - xa, 0.2, 0.7, GAG[3])
    for (let x = xa + 1; x < xb; x += 3.2) plant(x, 2.8, 55.9 + 0.3 * sin(x), 0.8 + 0.25 * sin(x * 2), Math.abs(Math.round(x)) % 2)
    for (let x = xa + 1.2; x < xb; x += 2.4) box(x, 1.3, 56.25, 0.14, 2.4, 0.1, GAG[0])
  }
  // Loading canopy: butterfly plates over four bays with navy columns, lit soffit stripes and orange eaves.
  group('shell0')
  const cx = -78.6
  // Columns stand between the berths, never in one.
  for (const z of [61, 84]) box(cx, 3.6, z, 0.4, 7.2, 0.4, NAVY) // two columns and a deep beam: the doors stay in view
  box(cx, 6.75, 72.5, 0.42, 0.9, 23.6, NAVY)
  for (let k = 0; k < 4; k++) {
    const za = 61 + k * 5.8,
      zc = za + 2.9
    for (const [xe, ye] of [[-70.6, 8.2], [-85.2, 7.9]]) {
      plank([cx, 7.1, zc], [xe, ye, zc], 5.6, 0.26, '#4d5068')
      const xm = (cx + xe) / 2,
        ym = (7.1 + ye) / 2 - 0.28
      box(xm, ym - 0.02, zc, Math.abs(xe - cx) * 0.9, 0.06, 0.14, '#ffe4a6', 0, 0, 0, true)
      box(xe, ye, zc, 0.14, 0.34, 5.6, ORANGE)
      beam([cx, 5.8, zc], [(cx + xe) / 2, ym - 0.1, zc], 0.09, NAVY)
    }
  }
  // Light masts and bollards in the yard; the old yard goo tanks are on the roof above (§15).
  for (const [x, z] of [[-106, 62], [-106, 80], [-83.5, 57.2], [-83.5, 83]]) {
    if (z === 83) continue
    beam([x, 0, z], [x, 9, z], 0.16, NAVY)
    box(x, 9.1, z, 1.6, 0.2, 0.5, '#2b3558')
    put('seed', x, 8.8, z, 0.6, 0.18, 0.3, '#ffe4a6', 0, 0, 0, true)
  }
  for (const z of [61.7, 68.3, 70.2, 76.8, 77.3, 83.8]) put('post', -71.3, 0.5, z, 0.3, 1, 0.3, SAFE)
  // Gate house at the freight road: a booth, two piers and a raised boom.
  box(-110.6, 1.6, 62.6, 3.2, 3.2, 3.2, GAG[1])
  box(-110.6, 3.45, 62.6, 4.4, 0.3, 4.4, NAVY)
  box(-110.6, 2.0, 64.25, 2.4, 1.1, 0.1, '#9eeee4', 0, 0, 0, true)
  for (const z of [64.6, 75.4]) {
    box(-112.2, 1.0, z, 0.6, 2.0, 0.6, GAG[0])
    box(-112.2, 2.05, z, 0.7, 0.12, 0.7, SAFE)
  }
  beam([-112.2, 1.5, 64.8], [-112.2, 4.2, 72.6], 0.08, '#e9e0c9')
  beam([-112.2, 1.5, 64.8], [-112.2, 2.9, 68.9], 0.1, SAFE)
  group('shell0')
}

export function bohShell() {
  crewWing()
  const was = ctx.plan
  ctx.plan = true
  dockHall()
  yard()
  ctx.plan = was
}
