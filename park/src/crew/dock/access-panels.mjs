// The one service access panel design (louvred air handler with brass lever and RH badge), hung along
// the Underway walls, the dock hall and the crew rooms.
import {ctx} from '../../core/scene-context.mjs'
import {P, Y0B, Y1} from './floor-care-kit.mjs'

export function buildAccessPanels({wf, rhBadge, use}) {
  // =======================================================================================================
  // 1. RH ACCESS PANEL (Studio #88): the one HVAC access design. A shallow powder-coated enclosure on the wall: left a recessed
  //    return grille of six deep louvres with a ribbed brass thumb lever riding a round-ended slot; right a flush filter door with a
  //    shadow reveal, two barrel hinges, two slotted quarter-turn fasteners (one with a worn crescent) and the small RH enamel
  //    badge at the lower corner by the hinge. Galvanised duct drops into the top left; two angle brackets carry it.
  //    1.1 x 0.58 m, 0.2 m deep. yb = height of the bottom edge above the level 0 datum of the wall it hangs on.
  // =======================================================================================================
  function accessPanel(x, z, face, yb, {duct = 0.34, s = 1} = {}) {
    const f0 = wf(x, z, face)
    // s scales the whole panel about its back-bottom-centre (used where the wall gives less than 0.58 m)
    const f = {
      b: (u, h, v, w, hh, d, col, lit) => f0.b(u * s, yb + (h - yb) * s, v * s, w * s, hh * s, d * s, col, lit),
      d: (u, h, v, r, dp, col, lit) => f0.d(u * s, yb + (h - yb) * s, v * s, r * s, dp * s, col, lit),
      plane: (mat, u, h, v, w, hh) => f0.plane(mat, u * s, yb + (h - yb) * s, v * s, w * s, hh * s),
    }
    const W = 1.1,
      H = 0.58,
      Dp = 0.2,
      yc = yb + H / 2,
      ud = -0.28
    f.b(0, yc, Dp / 2, W, H, Dp, P.body) // enclosure
    f.b(0, yb + H - 0.012, Dp / 2, W + 0.02, 0.025, Dp + 0.02, P.rim) // lighter top lip
    f.b(0, yb + 0.012, Dp / 2, W + 0.02, 0.025, Dp + 0.02, P.rim) // and bottom lip
    // return grille: recessed frame, dark cavity, six deep louvres
    const gu = -0.285,
      gw = 0.5,
      gh = 0.44
    f.b(gu, yc, Dp + 0.006, gw + 0.04, gh + 0.04, 0.016, P.rim)
    f.b(gu, yc, Dp + 0.012, gw, gh, 0.012, P.dark)
    for (let i = 0; i < 6; i++) {
      const hy = yc - gh / 2 + 0.04 + (i * (gh - 0.07)) / 5
      f.b(gu, hy, Dp + 0.026, gw - 0.02, 0.036, 0.044, P.slat)
      f.b(gu, hy + 0.018, Dp + 0.052, gw - 0.02, 0.008, 0.008, P.rim)
    }
    f.b(gu, yc - gh / 2 + 0.012, Dp + 0.03, gw - 0.02, 0.014, 0.03, '#9d9482') // dust in the bottom lip
    // round-ended slot and ribbed brass thumb lever beside the louvres
    f.b(0, yc, Dp + 0.014, 0.026, 0.34, 0.012, P.dark)
    for (const end of [-1, 1]) f.d(0, yc + end * 0.17, Dp + 0.014, 0.013, 0.012, P.dark)
    f.d(0.005, yc - 0.02, Dp + 0.04, 0.036, 0.05, P.brass)
    f.d(0.005, yc - 0.02, Dp + 0.068, 0.026, 0.014, '#e4c068')
    for (const dh of [-0.011, 0, 0.011]) f.b(0.005, yc - 0.02 + dh, Dp + 0.074, 0.036, 0.004, 0.004, P.brass)
    // filter door: flush, one narrow shadow reveal, two hinges, two slotted quarter-turn fasteners
    const du = 0.265,
      dw = 0.5,
      dh = 0.46
    f.b(du, yc, Dp + 0.001, dw + 0.03, dh + 0.03, 0.004, P.dark)
    f.b(du, yc, Dp + 0.008, dw, dh, 0.014, P.door)
    for (const hy of [yc + 0.14, yc - 0.14]) {
      f.b(du + dw / 2 + 0.01, hy, Dp + 0.02, 0.028, 0.075, 0.028, P.hinge)
      f.d(du + dw / 2 + 0.01, hy, Dp + 0.034, 0.014, 0.01, P.bolt)
    }
    for (const fy of [yc + 0.12, yc - 0.12]) {
      f.d(-0.0 + du - 0.17, fy, Dp + 0.02, 0.034, 0.014, P.bolt)
      f.b(du - 0.17, fy, Dp + 0.029, 0.04, 0.008, 0.006, P.dark)
    }
    f.d(du - 0.17, yc + 0.12, Dp + 0.018, 0.05, 0.006, '#6d6d5c') // worn crescent in the paint round one fastener
    // RH enamel badge, lower corner of the door beside the hinge (the brief asked one tenth of the door; the reference shows one fifth)
    f.plane(rhBadge(), du + dw / 2 - 0.075, yc - dh / 2 + 0.085, Dp + 0.018, 0.1, 0.11)
    // brackets under the enclosure
    for (const s of [-1, 1]) {
      f.b(s * 0.36, yb - 0.055, 0.07, 0.07, 0.11, 0.1, P.brk)
      f.b(s * 0.36, yb - 0.01, 0.1, 0.07, 0.025, 0.16, P.brk)
    }
    // galvanised duct down into the top left: square run, collar and a short elbow back to the wall
    if (duct > 0) {
      f.b(ud, yb + H + duct / 2, 0.07, 0.2, duct, 0.16, P.zinc)
      f.b(ud, yb + H + duct - 0.012, 0.07, 0.22, 0.03, 0.18, P.zincD)
      f.b(ud, yb + H + duct + 0.07, 0.07, 0.2, 0.14, 0.16, P.zinc)
      f.b(ud, yb + H + duct + 0.07, 0.015, 0.2, 0.14, 0.03, P.zincD)
      f.b(ud, yb + H + 0.015, 0.1, 0.26, 0.03, 0.2, P.zincD)
    }
  }

  // ---- Underway (level B, group shellB): panels in mid-bay on the straight walls ---------------------------------------
  // The wall geometry is underway.mjs: boundary edges of floors B, two-tone dado, pilasters every 6 m (z walls every 6 m offset 3),
  // niches, portals and "You are here" boards. The lists below repeat what that module hangs on the walls, so the panels keep clear.
  const FL = ctx.D.floors.B
  const inFl = (x, z) => FL.some(([a, b, w, d]) => x >= a - 1e-6 && x <= a + w + 1e-6 && z >= b - 1e-6 && z <= b + d + 1e-6)
  function edges() {
    const raw = []
    for (const [a, b, w, d] of FL)
      for (const [n, fx, s, e] of [['S', b, a, a + w], ['N', b + d, a, a + w], ['W', a, b, b + d], ['E', a + w, b, b + d]]) {
        const nx = n === 'E' ? 1 : n === 'W' ? -1 : 0,
          nz = n === 'N' ? 1 : n === 'S' ? -1 : 0
        let run = null
        for (let t = s; t < e - 1e-9; t += 0.25) {
          const m = Math.min(t + 0.25, e),
            mid = (t + m) / 2
          if (!inFl(nx ? fx + nx * 0.05 : mid, nz ? fx + nz * 0.05 : mid)) {
            if (run && Math.abs(run[3] - t) < 1e-9) run[3] = m
            else raw.push((run = [n, fx, t, m]))
          }
        }
      }
    raw.sort((p, q) => (p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : p[1] - q[1] || p[2] - q[2]))
    const out = []
    for (const r of raw) {
      const l = out[out.length - 1]
      if (l && l[0] === r[0] && l[1] === r[1] && r[2] <= l[3] + 1e-9) l[3] = Math.max(l[3], r[3])
      else out.push(r.slice())
    }
    return out
  }
  const NICHES = [
    ['S', 9, -31, -26],
    ['S', 9, -21, -14],
    ['S', 9, -9, -4],
    ['S', 9, 7, 14],
    ['S', 9, 20, 25],
    ['N', 18, 12, 17],
    ['N', 18, 26, 33],
    ['S', 47, -30, -23],
    ['S', 47, -4, 1],
    ['S', 47, 26.5, 33],
    ['N', 57, -33, -27],
    ['N', 57, -23, -16],
    ['N', 57, -5, 2],
    ['N', 57, 16, 21],
    ['N', 57, 32.5, 39],
    ['W', -48, 12, 16],
    ['W', -48, 42.5, 48.5],
    ['E', -28, 30, 37],
    ['E', 14, 57.8, 62.2],
  ]
  const PORTALS = [
    [-37.75, 9, 3.1],
    [37.75, 9, 3.1],
    [-37.75, 52, 3.1],
    [37.75, 52, 3.1],
    [10.25, 71, 3.0],
    [-46.4, 16.5, 2.5],
    [-42.25, 40.3, 2.9],
    [-44.15, 47.2, 2.9],
    [-36.6, 13, 2.4],
    [-33.4, 13, 2.7],
    [33.4, 12, 2.7],
    [-12.1, 48, 2.7],
    [18.1, 48, 2.7],
    [10.1, 63, 2.7],
    [-50.1, 56.2, 2.7],
    [-46.3, 56.2, 2.7],
    [-61.3, 31, 2.7],
  ]
  const BOARDS = [
    [-47.85, 14.5, 2.2],
    [-69.85, 21, 2.2],
    [-28.1, 34, 3.3],
    [-52.85, 60, 2.2],
    [2.5, 9.1, 2.2],
    [1, 56.85, 2.2],
    [39.85, 14.5, 2.2],
    [39.85, 51, 2.2],
    [13.85, 67.5, 2.2],
  ]
  const MIRRORS = [
    [-37.7, 18.15],
    [-31.8, 47.2],
    [8.2, 57.2],
    [13.8, 57.2],
    [-38.2, 40.6],
    [-47.6, 42.4],
    [-47.7, 24.1],
    [-31, 14.2],
    [31, 14.2],
  ]
  const GATEPOSTS = [
    [0, 9.1],
    [0, 17.9],
    [0, 47.2],
    [0, 56.8],
    [-38.6, 11.35],
    [-38.6, 17.65],
    [-38.2, 52.9],
    [-38.2, 56.9],
    [-48.5, 17.7],
    [-48.5, 29.5],
    [-48.5, 35.5],
    [-48.5, 41.7],
    [8.4, 57.7],
    [13.6, 57.7],
  ]
  const CORES = ctx.D.items.filter(i => i.l === 'B' && i.solid).map(i => i.b)
  const underwayCandidates = () => {
    const out = []
    for (const [n, fx, s, e] of edges()) {
      const ax = n === 'S' || n === 'N'
      if (e - s < 5) continue
      const keep = []
      for (let t = Math.ceil((s - (ax ? 3 : 0)) / 6) * 6 + (ax ? 3 : 0); t < e - 1.2; t += 6) {
        // mid-bay: pilasters sit on 6k (x walls) or 6k+3 (z walls)
        if (t < s + 1.2) continue
        const px = ax ? t : fx,
          pz = ax ? fx : t
        if (NICHES.some(([nn, ff, a, b]) => nn === n && ff === fx && t > a - 0.9 && t < b + 0.9)) continue
        if (PORTALS.some(([x, z, w]) => Math.hypot(x - px, z - pz) < w / 2 + 1.9)) continue
        if (BOARDS.some(([x, z, w]) => Math.hypot(x - px, z - pz) < w / 2 + 1.5)) continue
        if (MIRRORS.some(([x, z]) => Math.hypot(x - px, z - pz) < 1.6)) continue
        if (GATEPOSTS.some(([x, z]) => Math.hypot(x - px, z - pz) < 1.6)) continue
        if (CORES.some(([x, z, w, d]) => px > x - 2.5 && px < x + w + 2.5 && pz > z - 2.5 && pz < z + d + 2.5)) continue
        if (px > -49.5 && px < -36.5 && pz > 56 && pz < 65) continue // the SweepVolt pocket keeps its own wall dressing
        keep.push(t)
      }
      let last = -99 // thin to one panel every ~12 m along each run
      for (const t of keep) {
        if (t - last >= 11.5) {
          out.push([n, fx, t])
          last = t
        }
      }
    }
    return out
  }
  const FACE = {S: 'N', N: 'S', W: 'E', E: 'W'}
  const placed = {underway: [], dock: [], crew: []}
  use('shellB')
  for (const [n, fx, t] of underwayCandidates()) {
    if (ctx.P.streets && n === 'S' && fx === 47 && t > -24 && t < 12) continue // the lost property wall and the crew's own wall hang here
    const sg = n === 'S' || n === 'W' ? 1 : -1,
      ax = n === 'S' || n === 'N',
      inset = 0.17
    const [x, z] = ax ? [t, fx + sg * inset] : [fx + sg * inset, t]
    accessPanel(x, z, FACE[n], Y0B + 2.15, {duct: 0.2})
    placed.underway.push([+x.toFixed(2), +z.toFixed(2), FACE[n]])
  }

  // ---- Dock hall (level 0, group shell0). Walls: west x -65.0 (inner face), east x -44.4, north z 84.0. Doors 3 and 4 and the BACK
  //      service opening leave the wall solid only where listed. Panels hang at 2.25 m so tuggers, pallets and cages pass under.
  use('shell0')
  for (const [x, z, face] of [
    [-57.7, 84.0, 'S'],
    [-51.4, 84.0, 'S'],
    [-46.1, 84.0, 'S'], // north wall, above the tugger rank
    [-65.0, 68.0, 'E'],
    [-65.0, 77.0, 'E'], // west wall, between the doors and the cage
    [-44.4, 62.2, 'W'],
    [-44.4, 66.0, 'W'],
    [-44.4, 68.9, 'W'],
  ]) {
    // east wall, above the roll cages
    if (ctx.P.streets && face !== 'S') continue // those two walls are open or full in the park plan
    accessPanel(x, z, face, 2.25, {duct: 0.3})
    placed.dock.push([x, z, face])
  }

  // ---- Crew campus (level 1, group crew1): the solid end returns of HUSH and PLAY, high on the wall above the dressing ---------
  use('crew1')
  for (const [x, z, face, yb, duct, s] of [[-62.6, 17.82, 'S', Y1 + 3.75, 0.22, 1], [-63.0, 55.8, 'S', Y1 + 4.34, 0, 0.8]]) {
    accessPanel(x, z, face, yb, {duct, s})
    placed.crew.push([x, z, face])
  }

  // ---- Crew working rooms and the kitchen / locker hall (second pass, crew2 seat): the same panel, on the solid wall faces that
  //      crewfit.mjs and layout.json leave. Each y is the bottom edge, absolute. Every spot is above the dressing on that face and
  //      clear of doors, lifts, equipment and the crew tea annex (art-crew.mjs, x -52.4..-51.5, z 14.1..16.27).
  placed.crewfit = []
  const Yc1 = ctx.D.levels['1']
  for (const [grp, x, z, face, yb, duct] of [
    // MEP power (L0): west wall inner face x -69.84, above the switchgear tops (2.38) and below the cable tray (4.2)
    ['crewfit0', -69.84, 17.05, 'E', 2.7, 0.3],
    ['crewfit0', -69.84, 21.85, 'E', 2.7, 0.3],
    // OPS stock control (L0): west face of the OPS1 cart lift core, above its light rings, door is on the south face
    ['crewfit0', -44.15, 47.2, 'W', 3.45, 0.3],
    // FIRE pumps (L0): east partition, west face x -40.15, above the pump skids and controllers
    ['crewfit0', -40.15, 2.0, 'W', 2.5, 0.3],
    ['crewfit0', -40.15, 7.8, 'W', 2.5, 0.3],
    // LOCK changing hall (L1): west wall inner face x -69.96, above the drying cupboards (2.3) and their sign (to 2.75)
    ['crewfit1', -69.96, 22.3, 'E', Yc1 + 2.95, 0.3],
    ['crewfit1', -69.96, 28.4, 'E', Yc1 + 2.95, 0.3],
    // CAFE free kitchen (L1): east partition, west face x -40.15; booth backs top out at 1.55, lanterns hang 1 m off the wall
    ['crew1', -40.15, 1.9, 'W', Yc1 + 2.45, 0.3],
    ['crew1', -40.15, 7.75, 'W', Yc1 + 2.45, 0.3],
    // CTRL show control (L1): the service back of the monitor wall, x -57.5, facing west
    ['crewfit1', -57.5, 32.5, 'W', Yc1 + 2.1, 0],
    ['crewfit1', -57.5, 35.4, 'W', Yc1 + 2.1, 0],
    // LAUN laundry (B): west wall, mid-bay between pilasters (z 30 and 36 and 42), under the frieze like the Underway runs
    ['crewfitB', -69.83, 33.1, 'E', Y0B + 2.15, 0.2],
    ['crewfitB', -69.83, 38.9, 'E', Y0B + 2.15, 0.2],
    // MAINT maintenance (B): north wall inner face z 40.83, mid-bay between pilasters, above the red tool chests
    ['crewfitB', -57, 40.83, 'S', Y0B + 2.15, 0.2],
    ['crewfitB', -51, 40.83, 'S', Y0B + 2.15, 0.2],
  ]) {
    if (x === -57.5 && ctx.P.streets) continue // a painted flat stands there now, park/crew-show.mjs
    use(grp)
    accessPanel(x, z, face, yb, {duct})
    placed.crewfit.push([x, z, face])
  }
  return {placed}
}
