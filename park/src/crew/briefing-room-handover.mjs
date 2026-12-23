// The morning handover in the team briefing room: ceiling, briefing board and dawn map, crew, benches,
// radio wall and lectern. The base shell and fittings come from the working rooms. Plan metres.
import * as T from 'three'
import {ctx, cos, sin} from '../core/scene-context.mjs'
import {addScaled} from '../core/points.mjs'
import {tau} from '../core/math.mjs'

export function buildBriefingRoomHandover() {
  const ink = '#19132f',
    navy = '#292554',
    indigo = '#37326e',
    violet = '#554b98',
    periwinkle = '#8e85c4',
    gold = '#ffac25',
    saffron = '#ffb833',
    honey = '#ffe576',
    white = '#fffae3',
    copper = '#ae4a28',
    apricot = '#ff9d57',
    peach = '#ffc898',
    aqua = '#54fbff',
    cyan = '#1ed9e8',
    sea = '#12667d',
    petrol = '#1a4355',
    petrolHi = '#275d6e',
    plum = '#64264e',
    orchid = '#f55e9d',
    sides = [-1, 1]
  const batch = () => ({p: [], c: []}),
    room = batch(),
    crew = batch(),
    cache = new Map()
  let out = room
  const lerp = (a, b, t) => a.map((v, i) => v + t * (b[i] - v))
  function point([x, y, z], c, k) {
    if (!cache.has(c)) cache.set(c, new T.Color(c))
    const C = cache.get(c)
    out.p.push(x, y, -z)
    out.c.push(C.r * k, C.g * k, C.b * k)
  }
  function tri(a, b, c, A, B = A, C = B, k = 1) {
    point(a, A, k)
    point(b, B, k)
    point(c, C, k)
  }
  function quad(a, b, c, d, A, B = A, C = B, D = A, k = 1) {
    tri(a, b, c, A, B, C, k)
    tri(c, d, a, C, D, A, k)
  }
  const box = (x, y, z, w, h, d, c, lit = false) => ctx.box(x, y, z, w, h, d, c, 0, 0, 0, lit)
  const front = (x, y, z, w, h, A, B = A) =>
    quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], A, A, B, B)
  const wall = (x, y, z, w, h, A, B = A) =>
    quad([x, y - h / 2, z - w / 2], [x, y - h / 2, z + w / 2], [x, y + h / 2, z + w / 2], [x, y + h / 2, z - w / 2], A, A, B, B)
  const floorQ = (x0, x1, z0, z1, y, A, B = A, C = B, D = A) => quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], A, B, C, D)
  // Directional-shaded low-poly box pushed directly into the active vertex-color batch (0 extra draw calls).
  function vBox(x, y, z, w, h, d, topC, sideC = topC, botC = sideC, frontC = sideC) {
    const x0 = x - w / 2,
      x1 = x + w / 2,
      y0 = y - h / 2,
      y1 = y + h / 2,
      z0 = z - d / 2,
      z1 = z + d / 2
    quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], topC, topC, topC, topC, 1.02)
    quad([x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], botC, botC, botC, botC, 0.78)
    quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], frontC, frontC, topC, topC, 0.95)
    quad([x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1], botC, botC, sideC, sideC, 0.84)
    quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], sideC, sideC, topC, topC, 0.92)
    quad([x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], botC, botC, sideC, sideC, 0.86)
  }
  // Profiles of revolution with an optional skew, e.g. caps, helmets and cheeks.
  function turn(x, y, z, rows, n = 8, f = 1, skew = 0) {
    let prev
    for (const [dy, r, col, dx = 0, dz = 0] of rows) {
      const ring = Array.from({length: n}, (_, i) => [
        x + dx + r * cos((i * tau) / n),
        y + dy + skew * r * cos((i * tau) / n),
        z + dz + f * r * sin((i * tau) / n),
      ])
      if (prev)
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n,
            k = 0.83 + 0.22 * cos(((i + 0.5) * tau) / n + 0.78)
          if (prev.r) tri(prev.ring[i], prev.ring[j], ring[i], prev.col, prev.col, col, k)
          if (r) tri(ring[j], ring[i], prev.ring[j], col, col, prev.col, k)
        }
      prev = {ring, r, col}
    }
  }
  function gem(x, y, z, w, h, d, A, B = A, C = B, n = 7) {
    turn(x, y, z, [[-h, 0, A], [-0.35 * h, w * 0.92, A], [h * 0.29, w, B], [h * 0.8, w * 0.64, C], [h, 0, C]], n, d / w)
  }
  function rod(a, b, r, A, B = A, R = r, n = 5) {
    const e = new T.Vector3(...b).sub(new T.Vector3(...a))
    if (e.lengthSq() < 1e-8) return
    e.normalize()
    const u = e.clone().cross(Math.abs(e.y) > 0.94 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)).normalize(),
      v = e.clone().cross(u)
    const axis = i =>
      u.clone().multiplyScalar(cos((i * tau) / n)).addScaledVector(v, sin((i * tau) / n)).toArray()
    let p = axis(0)
    for (let i = 1; i <= n; i++) {
      const q = axis(i)
      quad(
        addScaled(a, p, r),
        addScaled(a, q, r),
        addScaled(b, q, R),
        addScaled(b, p, R),
        A,
        A,
        B,
        B,
        0.79 + 0.17 * p[0] + 0.2 * p[1] - 0.14 * p[2],
      )
      p = q
    }
  }
  function line(pts, r, A, B = A, n = 4) {
    for (let j = 1; j < pts.length; j++) rod(pts[j - 1], pts[j], r, A, B, r, n)
  }
  // Folded blade, pinched at the ends, with a light-catching ridge.
  function leaf(a, b, w, bulge, A, B, C) {
    const p = addScaled(lerp(a, b, 0.48), bulge, 0.46),
      l = addScaled(p, w),
      r = addScaled(p, w, -1),
      m = addScaled(p, bulge)
    tri(a, l, m, A, B, C)
    tri(a, m, r, A, C, A)
    tri(b, l, m, C, B, C)
    tri(b, m, r, C, C, B)
    tri(a, l, r, A, B, A)
    tri(l, r, b, B, A, C)
  }
  const fan = (p, edge, n, A, B = A) => {
    for (let i = 0; i < n; i++) tri(p, edge((tau * i) / n), edge((tau * (i + 1)) / n), A, B, B)
  }
  const oval = (x, y, z, w, h, A, B = A, n = 10) => fan([x, y, z], t => [x + w * cos(t), y + h * sin(t), z], n, A, B)
  const foot = (x, y, z, w, d, c = ink) => fan([x, y, z], t => [x + w * cos(t), y, z + d * sin(t)], 8, c)
  function star(x, y, z, r, A = gold, B = honey, axis = 'z') {
    if (axis === 'x') {
      const edge = i => [x, y + r * sin((i * tau) / 8) * (i % 2 ? 0.32 : 1), z + r * cos((i * tau) / 8) * (i % 2 ? 0.32 : 1)]
      for (let i = 0; i < 8; i++) tri([x + 0.23 * r, y, z], edge(i), edge(i + 1), white, i % 2 ? A : B, i % 2 ? A : B)
      return
    }
    const edge = i => [x + r * cos((i * tau) / 8) * (i % 2 ? 0.32 : 1), y + r * sin((i * tau) / 8) * (i % 2 ? 0.32 : 1), z]
    for (let i = 0; i < 8; i++) tri([x, y, z - 0.23 * r], edge(i), edge(i + 1), white, i % 2 ? A : B, i % 2 ? A : B)
  }
  function arc(x, y, z, w, h, r, A, B = A, start = 0, end = tau, n = 20) {
    const p = (t, d) => [x + (w + d) * cos(t), y + (h + d) * sin(t), z]
    for (let i = 0; i < n; i++) {
      const t = start + ((end - start) * i) / n,
        u = t + (end - start) / n
      quad(p(t, -r), p(u, -r), p(u, r), p(t, r), A, A, B, B)
    }
  }

  // ==========================================================================
  // 1. ARCHITECTURAL SHELL, CEILING SEAMS, SUNBURST RAFTERS & FAR WINDOW VISTA
  // ==========================================================================
  ctx.group('shiftBriefing0')

  // Continuous twilight-indigo ceiling liner (y=5.19) sealing the ceiling datum
  // cleanly over BRIEF (x -65.48..-57.02, z 44.3..55.52) with subtle bay ribs.
  floorQ(-65.48, -57.02, 44.3, 55.52, 5.192, ink, navy, indigo, ink)
  // Seal the 0.312 m north-wall top gap (model.mjs partial north wall stops at y=4.888)
  // and back the entire Briefing Board behind z=55.28 so zero raw Rota/sky leaks through.
  front(-61.9, 2.64, 55.28, 7.16, 5.12, ink, '#24214d')
  // Continuous north ceiling lintel fascia spanning across both wall & far-right window header.
  vBox(-61.25, 5.02, 55.44, 8.46, 0.36, 0.24, navy, indigo, ink, ink)
  // Left upper petrol-teal architectural wall (x=-64.69 over the radio bay z=44.3..52.05,
  // stepping cleanly back to x=-65.44 behind the left planter for z=52.05..55.30).
  // Completely conceals the orange-striped ST-CN stair wall and seals the left ceiling seam.
  wall(-64.69, 3.34, 48.175, 7.75, 2.24, petrol, petrolHi)
  wall(-64.68, 2.255, 48.175, 7.75, 0.11, copper, honey)
  wall(-64.685, 4.82, 48.175, 7.75, 0.76, ink, navy)
  // Stepped return cheek at z=52.05 into the dark indigo left-rear planter alcove.
  front(-65.065, 2.64, 52.05, 0.76, 5.12, ink, petrol)
  wall(-65.44, 2.64, 53.68, 3.26, 5.12, ink, navy)
  // Small magenta-lit service doorway trim niche at extreme near-left (echoing 02.png).
  wall(-64.68, 1.15, 44.85, 0.62, 2.14, ink, plum)
  wall(-64.66, 1.15, 44.85, 0.44, 1.94, '#3c1846', '#7d2968')
  tri([-64.64, 1.42, 44.94], [-64.64, 1.5, 44.8], [-64.64, 1.34, 44.8], orchid, white, orchid)

  // Right upper wall spandrel above the yellow bulk lockers (x=-57.015, y=2.70..5.195, z=44.3..53.45)
  // staying strictly on the BRIEF side (x < -57.0) so Stock Control (OPS) is untouched.
  wall(-57.015, 3.95, 48.875, 9.15, 2.5, navy, indigo)
  vBox(-57.1, 2.74, 48.875, 0.18, 0.12, 9.15, honey, gold, copper, gold)
  // Stout indigo-slate corner pier framing the transition from right storage into the far stairwell.
  vBox(-57.12, 2.64, 53.5, 0.22, 5.12, 0.22, indigo, navy, ink, indigo)

  // Far-right twilight stairwell & mullioned alien skyline window (x=-58.35..-57.02, z=54.65..55.88).
  // Side reveal wall (east cheek) and tidy dark exterior backplate at z=55.90 so adjacent views stay clean.
  wall(-57.02, 2.64, 54.68, 2.44, 5.12, indigo, '#5e4f8c')
  front(-57.685, 2.64, 55.9, 1.32, 5.12, ink, navy)
  // Ascending flight of 8 twilight-lit steps rising toward the window sill (y=0.14..2.14).
  for (let i = 0; i < 8; i++) {
    const y0 = 0.08 + i * 0.255,
      z0 = 54.66 + i * 0.128
    vBox(-57.685, y0 + 0.125, z0 + 0.065, 1.24, 0.25, 0.13, '#e7b4c8', '#7a66a6', navy, '#544782')
    floorQ(-58.3, -57.07, z0, z0 + 0.13, y0 + 0.252, '#c7a2d1', peach, honey, '#d4a6cb')
  }
  // Slim stair cheek wall & brass handrail posts on left of stair flight.
  vBox(-58.31, 1.38, 55.18, 0.08, 2.6, 1.08, indigo, navy, ink, indigo)
  rod([-58.26, 0.85, 54.66], [-58.26, 2.52, 55.66], 0.028, gold, honey, 0.028, 5)
  for (const t of [0.15, 0.5, 0.85])
    rod([-58.26, 0.2 + t * 1.9, 54.66 + t], [-58.26, 0.85 + t * 1.67, 54.66 + t], 0.018, copper, gold, 0.018, 4)
  // Luminous dawn sky gradient backdrop behind the window mullions (z=55.84, y=2.14..5.16).
  front(-57.685, 2.66, 55.84, 1.31, 1.05, honey, '#ffb976')
  front(-57.685, 3.58, 55.84, 1.31, 0.84, '#ffb976', '#f28ca8')
  front(-57.685, 4.58, 55.84, 1.31, 1.2, '#f28ca8', '#473f82')
  // Layered faceted violet alien mountain skyline seen through the tall window (z=55.76..55.81).
  for (const [px, py, w, h, z, sh, lit, rim] of [
    [-57.96, 2.16, 0.37, 1.18, 55.81, '#846bb5', '#b998de', '#ffd19c'],
    [-57.44, 2.16, 0.4, 1.34, 55.8, '#7b62ad', '#b493db', '#ffd49f'],
    [-57.74, 2.16, 0.44, 0.92, 55.78, '#5c478f', '#9174bf', '#ffb984'],
    [-57.34, 2.16, 0.3, 0.82, 55.77, '#4d3a7d', '#7f63b0', '#ffae7a'],
    [-58.04, 2.16, 0.28, 0.68, 55.76, '#443370', '#6c539e', '#e396a6'],
  ]) {
    const l = [px - w, py, z],
      r = [px + w, py, z],
      tip = [px, py + h, z],
      ridge = [px - 0.06 * w, py + h * 0.42, z - 0.015]
    tri(l, ridge, tip, sh, sh, lit)
    tri(ridge, r, tip, lit, lit, rim)
    tri(tip, lerp(tip, r, 0.32), lerp(tip, ridge, 0.36), white, rim, lit)
  }
  // Crisp dark-indigo window mullions, sill, header & transoms (z=55.69).
  for (const x of [-58.31, -57.9, -57.47, -57.06]) vBox(x, 3.66, 55.69, 0.072, 3.06, 0.11, indigo, navy, ink, ink)
  for (const y of [2.16, 3.26, 4.28, 5.12]) vBox(-57.685, y, 55.69, 1.32, 0.085, 0.12, gold, navy, ink, indigo)
  // Two delicate warm-amber stairwell drop lanterns hanging inside the window opening.
  for (const [lx, ly, lz] of [[-57.7, 4.52, 55.44], [-57.34, 4.28, 55.52]]) {
    rod([lx, 5.18, lz], [lx, ly + 0.12, lz], 0.014, gold, copper, 0.014, 4)
    gem(lx, ly, lz, 0.065, 0.115, 0.065, gold, honey, white, 6)
    vBox(lx, ly + 0.11, lz, 0.08, 0.04, 0.08, copper, gold, ink, gold)
  }

  // Perspective sunrise across all 8 acoustic ceiling fins (i=0..7) with ALL 5 visible sides
  // wrapped cleanly up to y=5.195 so zero raw crewfit yellow/white undersides or ceiling gaps show.
  for (let i = 0; i < 8; i++) {
    const x = -64.234 + 0.9 * i,
      xW = x - 0.072,
      xC = (x + xW) / 2
    // Bottom soffit cap (y=3.972) + south/north end caps sealing crewfit's raw colored boxes.
    floorQ(xW, x, 46.39, 53.21, 3.972, ink, navy, '#433978', ink)
    front(xC, 4.584, 46.392, 0.074, 1.224, ink, violet)
    front(xC, 4.584, 53.208, 0.074, 1.224, ink, indigo)
    for (const s of [0, -0.072]) {
      const xs = x + s,
        off = s ? -0.004 : 0.004
      const p = (t, r) => [xs + off, 3.98 + r * sin(t), 49.77 + 2.67 * r * cos(t)]
      wall(xs, 4.584, 49.8, 6.816, 1.224, i % 2 ? navy : indigo, ink)
      for (let j = 0; j < 16; j++) {
        const t = (Math.PI * j) / 16,
          b = t + Math.PI / 16
        // Rising golden sun hemisphere with crisp butter-cream outer rim.
        tri(p(t, 0), p(t, 0.52), p(b, 0.52), gold, saffron, gold)
        quad(p(t, 0.52), p(b, 0.52), p(b, 0.575), p(t, 0.575), honey, white, white, honey)
        if (j % 2) quad(p(t, 0.58), p(b, 0.58), p(b - 0.022, 1.2), p(t + 0.022, 1.2), saffron, honey, apricot, gold)
      }
    }
  }
  // Transverse dark-indigo acoustic header beam tying the south ends of the fins into the left cornice.
  vBox(-61.1, 4.16, 46.46, 7.1, 0.34, 0.22, indigo, navy, ink, violet)

  // Four sculpted hanging violet-and-amber faceted seed drop lanterns with full brass stems up to y=5.19.
  for (const x of [-62.8, -58.6])
    for (const z of [46.2, 52.9]) {
      rod([x, 3.84, z], [x, 5.19, z], 0.032, gold, copper, 0.032, 6)
      vBox(x, 5.16, z, 0.18, 0.06, 0.18, copper, gold, ink, gold)
      vBox(x, 3.86, z, 0.14, 0.07, 0.14, honey, gold, copper, gold)
      // Radiant faceted golden diamond crystal core (engulfs crewfit's plain yellow sphere at y=3.58).
      gem(x, 3.55, z, 0.175, 0.285, 0.175, gold, honey, white, 6)
      // Four cupped deep-violet/indigo calyx petals cradling the glowing amber crystal.
      for (let k = 0; k < 4; k++) {
        const a = (k * tau) / 4 + 0.42,
          ca = cos(a),
          sa = sin(a)
        const base = [x, 3.26, z],
          tip = [x + 0.285 * ca, 3.84, z + 0.285 * sa]
        const side = [-sa * 0.135, 0.02, ca * 0.135],
          bulge = [ca * 0.11, -0.04, sa * 0.11]
        leaf(base, tip, side, bulge, ink, violet, '#a77ad4')
        rod([x + 0.11 * ca, 3.44, z + 0.11 * sa], [x + 0.255 * ca, 3.82, z + 0.255 * sa], 0.014, gold, honey, 0.009, 4)
      }
    }

  // Sculptural jewel-leaf planters: faceted honey-gold pots on plinths + luminous leaf sprays
  // flanking the rear rail and upper right stair landing (clamped cleanly inside BRIEF x bounds).
  for (const [px, py, pz, sc] of [[-57.7, 0.08, 54.7, 0.92], [-64.96, 0.08, 54.3, 0.88], [-57.44, 0.64, 55.14, 0.64]]) {
    turn(
      px,
      py,
      pz,
      [
        [0, 0.34 * sc, ink],
        [0.12 * sc, 0.38 * sc, navy],
        [0.48 * sc, 0.46 * sc, copper],
        [0.58 * sc, 0.5 * sc, gold],
        [0.63 * sc, 0.44 * sc, honey],
        [0.63 * sc, 0, ink],
      ],
      6,
      1,
    )
    for (let i = -2; i <= 2; i++) {
      const h = (1.42 - 0.24 * Math.abs(i)) * sc,
        dx = 0.2 * i * sc,
        dz = (-0.19 + 0.04 * Math.abs(i)) * sc
      leaf(
        [px, py + 0.6 * sc, pz],
        [px + dx, py + 0.6 * sc + h, pz + dz],
        [0.1 * sc, 0, 0.08 * sc],
        [0.05 * sc, 0.04 * sc, -0.14 * sc],
        sea,
        i === 0 ? orchid : i % 2 ? '#8ed659' : aqua,
        honey,
      )
    }
  }

  // ==========================================================================
  // 2. REAR HERO WALL: BRIEFING BOARD, ROTATING DAWN PARK MAP & ROTA PANEL
  // ==========================================================================
  const X = -61.73
  // Main board housing backing the relief map & ROTA (keeps fittings.mjs's BRIEFING BOARD sign face clear).
  box(-60.9, 3.08, 54.55, 5.4, 2.24, 0.45, navy)
  front(-60.9, 3.06, 54.31, 5.36, 2.22, '#161837', '#423a73')
  // Stepped gold/copper frame aligned tightly around the BRIEFING BOARD sign (y=1.085..1.755, x=-62.6..-59.2).
  box(-60.9, 1.06, 54.335, 5.38, 0.065, 0.065, gold, true)
  box(-60.9, 1.8, 54.335, 5.38, 0.072, 0.072, gold, true)
  // Iconic central 4-point brass star emblem perched right above BRIEFING BOARD (matches 02.png).
  star(-60.9, 1.89, 54.24, 0.23, gold, honey)
  for (const s of sides) {
    box(-60.9 + 1.74 * s, 1.43, 54.34, 0.08, 0.74, 0.06, copper)
    front(-60.9 + 2.18 * s, 1.43, 54.32, 0.74, 0.68, ink, navy)
    star(-60.9 + 2.18 * s, 1.43, 54.28, 0.22, gold, honey)
    for (const h of [2.24, 3.62]) box(X + 1.78 * s, h, 54.23, 0.14, 0.32, 0.22, gold)
  }
  // Scalloped rotating mechanical dawn clock dial behind the relief map.
  // cy=3.46 keeps max outer ray radius (3.46+1.62=5.08) cleanly below the y=5.19 ceiling!
  const cy = 3.46
  oval(X, cy, 54.29, 1.56, 1.52, navy, ink, 32)
  oval(X, cy, 54.27, 1.44, 1.42, honey, '#ff8a34', 32)
  arc(X, cy, 54.25, 1.44, 1.42, 0.058, white, gold, 0, Math.PI, 24)
  for (let i = 0; i <= 24; i++) {
    const a = (Math.PI * i) / 24
    const p = (r, t = 0) => [X + r * cos(a + t), cy + r * sin(a + t), 54.22]
    quad(p(i % 3 ? 1.28 : 1.14, -0.014), p(1.37, -0.014), p(1.37, 0.014), p(i % 3 ? 1.28 : 1.14, 0.014), i % 3 ? copper : ink)
    if (i % 3 === 0) {
      // Blunt scalloped gear-sun teeth & captive jewel orbs.
      quad(p(1.48, -0.056), p(1.62, -0.042), p(1.62, 0.042), p(1.48, 0.056), copper, gold, honey, gold)
      oval(...p(1.31), 0.048, 0.048, white, orchid, 6)
    }
  }
  // Rotating copper-and-gold shift pointer with gleaming star tip.
  leaf([X, cy, 54.19], [X + 0.74, cy + 1.44, 54.19], [0.12, -0.055, 0], [0, 0, -0.08], copper, gold, white)
  star(X + 0.6, cy + 1.16, 54.11, 0.2, copper, honey)

  // Illuminated 3D relief park map: turquoise backlit base, terraced emerald hills,
  // cascading waterfall, glowing cyan railway loop & Crossing's landmarks.
  oval(X, 2.92, 54.21, 1.92, 1.12, sea, aqua, 24)
  const bank = (x, y, w, h, z) => {
    oval(x, y, z, w, h, sea, '#163b5a', 14)
    oval(x, y + 0.06, z - 0.03, w * 0.97, h * 0.97, '#9fe67d', '#1aa4a8', 14)
  }
  bank(X, 2.96, 1.8, 1.02, 54.18)
  for (const [u, h, w] of [[-0.56, 3.44, 0.57], [0.02, 3.66, 0.74], [0.64, 3.42, 0.63]]) {
    const a = [X + u - w, h - 0.22, 54.14],
      b = [X + u + w, h - 0.22, 54.14],
      p = [X + u, h + 0.52, 54.15],
      m = [X + u - 0.15, h - 0.15, 53.97]
    tri(a, m, p, navy, sea, '#77c6ce')
    tri(m, b, p, sea, '#128577', honey)
    tri(p, lerp(p, a, 0.28), lerp(p, m, 0.36), white, aqua, white)
  }
  for (const s of sides) {
    bank(X + 1.03 * s, 2.38, 0.79, 0.4, 54.1)
    bank(X + 1.19 * s, 3.12, 0.6, 0.29, 54.13)
  }
  // Cascading turquoise waterfall & winding brook from upper mountain into lower lagoon.
  const stream = [[0.06, 3.66, 0.12], [-0.14, 3.1, 0.14], [0.11, 2.78, 0.17], [-0.06, 2.58, 0.14], [0.12, 2.28, 0.21], [-0.07, 1.96, 0.36]]
  for (let i = 1; i < stream.length; i++) {
    const p = (j, s) => [X + stream[j][0] + s * stream[j][2], stream[j][1], 54.02]
    quad(p(i - 1, -1), p(i - 1, 1), p(i, 1), p(i, -1), white, aqua, '#0099d6', aqua)
    if (i % 2) oval(X + stream[i][0], stream[i][1], 54.0, stream[i][2] * 1.05, 0.046, white, aqua)
  }
  // Continuous luminous electric-cyan railway loop rising toward the 3-car golden train.
  const rail = (a, r = 0) => [X + (1.65 + r) * cos(a), 2.93 + (0.7 + r) * sin(a) + 0.21 * cos(a), 53.96]
  for (let i = 0; i < 32; i++) {
    const a = (tau * i) / 32,
      b = (tau * (i + 1)) / 32
    quad(rail(a, -0.075), rail(b, -0.075), rail(b, 0.075), rail(a, 0.075), '#04a5dd', aqua, '#38f5ff', sea)
    rod(rail(a), rail(b), 0.026, white, aqua, 0.026, 4)
  }
  function tram(x, y, z, w, col) {
    front(x, y, z, w, w * 0.48, gold, honey)
    for (let i = -1; i <= 1; i++) front(x + i * w * 0.29, y + 0.035 * w, z - 0.009, w * 0.21, w * 0.24, navy, aqua)
    for (const s of sides) oval(x + s * 0.3 * w, y - 0.24 * w, z - 0.011, w * 0.095, w * 0.095, gold, ink, 6)
    gem(x, y + w * 0.24, z, w * 0.5, w * 0.19, w * 0.24, copper, col, white, 6)
  }
  for (let j = 0; j < 3; j++) {
    const [x, y] = rail(1.58 - j * 0.28)
    tram(x, y + 0.14, 53.855, 0.42, [orchid, gold, aqua][j])
  }
  // Crossing's rainbow-striped 3-eyed Robot Arch (lower left), Carousel Pavilion (upper left),
  // Amber Tunnel + two miniature park buggies (lower right), and golden lattice footbridge (center).
  const rx = X - 1.22
  for (let i = 0; i < 10; i++)
    arc(rx, 2.16, 53.84, 0.39, 0.52, 0.112, [gold, orchid, violet][i % 3], navy, (i * Math.PI) / 10, ((i + 1) * Math.PI) / 10, 1)
  oval(rx, 2.24, 53.89, 0.26, 0.34, '#ff82d6', aqua, 10)
  gem(rx, 2.74, 53.79, 0.27, 0.165, 0.11, copper, gold, honey)
  for (let j = -1; j <= 1; j++) oval(rx + 0.14 * j, 2.77 - 0.04 * Math.abs(j), 53.67, 0.056, 0.056, white, '#ba12c2', 7)
  for (const u of [-1.15, 1.14]) {
    const x = X + u,
      y = u < 0 ? 3.3 : 2.32
    gem(x, y + 0.08, 53.88, 0.4, 0.22, 0.15, copper, u < 0 ? orchid : gold, honey)
    for (let i = -2; i <= 2; i++) {
      front(x + i * 0.14, y - 0.077, 53.75, 0.115, 0.196, navy, '#189eb0')
      oval(x + i * 0.14, y - 0.12, 53.735, 0.026, 0.026, white)
    }
    box(x, y - 0.19, 53.82, 0.82, 0.046, 0.22, gold, true)
  }
  // Two tiny cobalt & tangerine park buggies emerging from the lower-right amber tunnel (02.png).
  for (const [bx, bc] of [[X + 0.92, '#2d74d6'], [X + 1.34, '#ff7a2e']]) {
    vBox(bx, 2.06, 53.76, 0.26, 0.13, 0.14, bc, navy, ink, bc)
    front(bx, 2.11, 53.685, 0.17, 0.065, aqua, white)
    for (const s of sides) oval(bx + s * 0.09, 1.98, 53.68, 0.042, 0.042, ink, gold, 6)
  }
  // Golden lattice footbridge arching across the waterfall.
  for (const h of [2.6, 2.78]) arc(X, h, 53.785, 0.67, 0.235, 0.04, copper, honey, 0.14, 3, 10)
  for (let j = 0; j < 10; j++) {
    const t = 0.14 + j * 0.286
    rod(
      [X + 0.67 * cos(t), 2.6 + 0.235 * sin(t), 53.785],
      [X + 0.67 * cos(t + 0.286), 2.78 + 0.235 * sin(t + 0.286), 53.785],
      0.024,
      gold,
      honey,
      0.018,
      3,
    )
  }
  // Sculpted micro jewel-leaf trees & glowing pink crystal tufts on the relief hills.
  for (const [u, y] of [[-1.65, 2.22], [-0.67, 2.25], [-0.76, 3.09], [0.57, 2.15], [1.56, 2.24], [1.28, 3.04]]) {
    for (const s of [-1, 0, 1])
      leaf(
        [X + u, y, 53.94],
        [X + u + 0.13 * s, y + 0.27 - 0.1 * Math.abs(s), 53.93],
        [0.048, 0, 0],
        [0, 0, -0.044],
        sea,
        s ? orchid : gold,
        white,
      )
  }

  // ROTA board: dark indigo cabinet, bright gold ROTA header, 5 vivid crew->destination pairs,
  // and 1 empty glowing-gold bottom socket waiting for the shift lead's hand.
  vBox(-59.03, 3.09, 54.22, 1.52, 2.42, 0.24, indigo, navy, ink, ink)
  box(-59.03, 4.287, 54.17, 1.16, 0.42, 0.15, copper)
  ctx.sign('Rota', -59.03, 4.287, 54.079, 1.1, 0.38, gold, 0, ink)
  const tokens = [orchid, '#69c5ff', '#fc8244', '#b0ef5f', '#c886ff', aqua]
  for (const [i, col] of tokens.entries()) {
    const y = 3.925 - i * 0.36,
      x = -59.54
    front(-59.04, y, 54.09, 1.38, 0.316, navy, i % 2 ? sea : plum)
    front(x, y, 54.074, 0.36, 0.32, i === 5 ? honey : col)
    if (i === 5) {
      // Glowing vacant receiving socket at hand height.
      front(x, y, 54.058, 0.29, 0.25, ink, gold)
      front(x, y, 54.052, 0.22, 0.18, gold, white)
    } else {
      oval(x, y, 54.055, 0.135, 0.132, white, col, 8)
      for (const s of i === 4 ? [0] : sides) oval(x + s * 0.056, y + 0.009, 54.04, 0.043, 0.061, ink, ink, 6)
    }
    tri([-59.24, y - 0.086, 54.06], [-59.24, y + 0.086, 54.06], [-59.09, y, 54.06], gold, honey, gold)
    if (i === 0) arc(-58.743, y - 0.056, 54.04, 0.22, 0.126, 0.042, orchid, honey, 0, Math.PI, 7)
    else if (i === 1) tram(-58.75, y, 54.04, 0.44, gold)
    else if (i === 2) {
      arc(-58.75, y - 0.04, 54.04, 0.21, 0.1, 0.032, gold, honey, 0.2, 2.94, 6)
      front(-58.75, y - 0.03, 54.045, 0.12, 0.22, aqua, white)
    } else if (i === 3) {
      front(-58.75, y, 54.048, 0.42, 0.22, sea, '#70d99e')
      front(-58.75, y, 54.042, 0.14, 0.22, aqua, white)
    } else if (i === 4) tram(-58.75, y, 54.04, 0.42, gold)
    else star(-58.74, y, 54.04, 0.14, gold, honey)
  }

  // ==========================================================================
  // 3. CREW HANDOVER & FOREGROUND PIN EXCHANGE (peopleBriefing0, 1 draw call!)
  // ==========================================================================
  ctx.group('peopleBriefing0')
  out = crew
  const pink = ['#b52968', '#f55598', '#ffbbd0'],
    blue = ['#3167c4', '#68c6ff', '#c5fcff'],
    mint = ['#1e8a8a', '#62ebb9', '#eaffcf'],
    lilac = ['#893c9c', '#c072ed', '#ffb9e8'],
    apricotSkin = ['#d96430', '#ffa242', '#fff4a9']

  function handset(x, y, z) {
    vBox(x, y, z, 0.108, 0.194, 0.068, navy, ink, ink, indigo)
    front(x, y + 0.036, z - 0.036, 0.082, 0.034, sea, aqua)
    front(x, y - 0.03, z - 0.036, 0.064, 0.054, copper, gold)
    oval(x - 0.028, y + 0.068, z - 0.037, 0.014, 0.014, honey, white, 6)
    rod([x + 0.032, y + 0.08, z], [x + 0.062, y + 0.195, z], 0.012, navy, ink, 0.009, 4)
    gem(x + 0.062, y + 0.198, z, 0.016, 0.016, 0.016, gold, honey, white, 5)
  }

  function head(x, y, z, r, angle, skin, style) {
    const [low, mid, high] = skin,
      c = cos(angle),
      s = sin(angle)
    const P = (u, v, d) => [x + r * (u * c - d * s), y + r * v, z + r * (u * s + d * c)]
    const post = style === 'post',
      pilot = style === 'pilot',
      bud = style === 'bud',
      lead = style === 'lead'
    // Sculpted faceted alien head silhouette (tapered chin, expressive broad cheeks, bright brow).
    turn(
      x,
      y,
      z,
      [
        [-0.82 * r, 0, low],
        [-0.58 * r, 0.63 * r, low, 0.11 * s * r, -0.11 * c * r],
        [-0.14 * r, post ? 1.02 * r : 0.98 * r, mid],
        [0.34 * r, 0.94 * r, mid],
        [0.69 * r, 0.63 * r, high],
        [0.82 * r, 0, high],
      ],
      10,
      0.94,
    )
    // Subtle cool cyan bounce under chin for hero close-up pair.
    if (post || bud) tri(P(-0.32, -0.64, -0.52), P(0.32, -0.64, -0.52), P(0, -0.81, -0.12), low, low, aqua, 0.72)
    // Raised expressive oval eyes, winged ink upper lids, offset pupils & twin pixel catchlights.
    for (const t of pilot ? [0] : sides) {
      const u = 0.515 * t,
        d = t ? -0.785 : -0.975,
        scale = pilot ? 1.39 : 1
      const eye = (du, dv, w, h, depth, A, B = A, n = 10) => {
        const Q = (a, b) => P(u + a * scale, 0.06 + b * scale, d + a * t * 0.53 * scale + depth)
        fan(Q(du, dv), a => Q(du + w * cos(a), dv + h * sin(a)), n, A, B)
      }
      eye(0, 0.042, 0.26, 0.338, -0.032, ink)
      eye(0, 0, 0.248, 0.296, -0.054, white, '#ffe4ca')
      const gaze = post ? -0.054 : bud ? 0.068 : 0
      eye(gaze, 0.011, 0.176, 0.264, -0.077, ink, '#241129')
      eye(gaze - 0.056, 0.138, 0.066, 0.076, -0.092, white, white, 6)
      eye(gaze + 0.08, -0.062, 0.03, 0.034, -0.1, aqua, white, 5)
      if (post) tri(P(u + 0.18 * t, 0.16, d + 0.054), P(u + 0.195 * t, 0.31, d + 0.05), P(u + 0.42 * t, 0.42, d + 0.13), ink)
      // Translucent-look crystalline cheek fins (veteran), swept pointed crests (recruit & radio worker).
      if (post) {
        for (let j = -1; j <= 1; j++) {
          const a = P(t * 0.7, -0.18 + j * 0.18, 0.09),
            b = P(t * 1.52, -0.08 + j * 0.5, 0.66)
          const finCol = j === 0 ? '#8deaff' : j > 0 ? '#ff9cd4' : '#c8d8ff'
          leaf(a, b, [0, 0.23 * r, 0], [t * c * 0.19 * r, 0, t * s * 0.19 * r], low, finCol, white)
          rod(P(t * 0.82, -0.02 + j * 0.17, 0.11), b, 0.009, white, aqua, 0.004, 3)
        }
      } else if (bud) {
        // Crisp dual pointed sky-blue cheek fins sweeping back behind the jaw (02.png).
        for (const [vy, ey, ed] of [[-0.08, 0.04, 0.64], [-0.36, -0.34, 0.52]]) {
          leaf(P(t * 0.68, vy, 0.12), P(t * 1.32, ey, ed), [0, 0.17 * r, 0], [t * c * 0.16 * r, 0, t * s * 0.16 * r], low, mid, high)
        }
      } else if (style === 'radio') {
        for (let j = -1; j <= 1; j++) {
          leaf(
            P(t * 0.69, -0.19 + j * 0.16, 0.095),
            P(t * 1.22, -0.095 + j * 0.49, 0.67),
            [0, 0.2 * r, 0],
            [t * c * 0.16 * r, 0, t * s * 0.16 * r],
            low,
            mid,
            high,
          )
        }
      }
    }
    // Joyful open smile & rosy tongue.
    const l = P(-0.228, -0.225, -0.979),
      m = P(0, -0.318, -0.96),
      right = P(0.228, -0.218, -0.979),
      b = P(0, -0.548, -0.81)
    tri(l, m, b, ink, ink, plum)
    tri(m, right, b, ink, ink, plum)
    tri(P(-0.105, -0.435, -0.895), b, P(0.105, -0.435, -0.895), orchid)
    if (bud || lead) {
      for (const t of sides) {
        const a = P(0.34 * t, 0.59, 0)
        if (bud) {
          // Swept gracefully outward & gently up, keeping tips cleanly BELOW the BRIEFING BOARD sign!
          const p = P(1.18 * t, 0.68 + 0.035 * t, 0.26)
          line([a, P(0.76 * t, 0.44, 0.16), p], 0.017, navy, mid)
          gem(...p, 0.056, 0.052, 0.054, blue[1], aqua, white, 6)
        } else {
          // Translucent mint forked head plumes for the tall shift lead.
          leaf(a, P(1.34 * t, 1.59 + t * 0.1, 0.63), [0.048, -0.029 * t, 0.044], [0, 0.035, -0.086], low, mid, high)
          leaf(a, P(0.74 * t, 1.82, 0.58), [0.062, 0, 0], [0, 0.06, -0.056], low, aqua, high)
        }
      }
      if (bud) {
        // Tucked little recruit garrison cap between the antennae (02.png).
        const cp = P(0, 0.62, 0.24)
        turn(...cp, [[0, r * 0.58, navy], [r * 0.08, r * 0.61, gold], [r * 0.22, r * 0.55, indigo], [r * 0.26, 0, navy]], 8, 0.85, -0.18)
      }
    }
    if (post || style === 'radio') {
      // Tilted Star Post peaked officer cap with stepped gold band, brass buttons, curved brim & star crest.
      const p = P(0, 0.58, 0.13),
        tilt = post ? -0.26 : 0.23
      turn(
        ...p,
        [
          [0, r * 0.9, navy],
          [r * 0.1, r * 0.94, gold],
          [r * 0.16, r * 0.93, honey],
          [0.5 * r, r * 1.06, navy],
          [0.58 * r, r * 0.93, violet],
          [0.59 * r, 0, navy],
        ],
        10,
        0.86,
        tilt,
      )
      gem(...P(0, 0.52, -0.73), r * 0.66, r * 0.086, r * 0.47, ink, violet, orchid, 9)
      // Gold piping along front brim edge & tiny brass side-buttons.
      for (const t of sides) gem(...P(t * 0.78, 0.63, -0.18), 0.022, 0.022, 0.022, copper, gold, honey, 5)
      star(...P(0, 0.94, -0.83), 0.245 * r, gold, honey)
    } else if (pilot) {
      // Brass & aqua goggles parked up on the purple tram pilot's brow.
      for (const t of sides) {
        gem(...P(t * 0.38, 0.685, -0.462), 0.108, 0.086, 0.094, copper, gold, honey)
        gem(...P(t * 0.38, 0.704, -0.684), 0.081, 0.065, 0.065, navy, sea, aqua)
      }
      rod(P(-0.22, 0.69, -0.54), P(0.22, 0.69, -0.54), 0.022, copper, gold, 0.022, 4)
    } else if (style === 'spore') {
      // Spotted tangerine spore cap with twin fresh sprout leaves.
      turn(
        x,
        y,
        z,
        [[0.084, 0, honey], [0.06, 0.408, copper], [0.11, 0.395, '#ff7444'], [0.26, 0.22, mid], [0.32, 0, high]],
        10,
        0.88,
        0.22,
      )
      for (let i = 0; i < 7; i++)
        gem(
          x + 0.26 * sin((i * tau) / 7),
          y + 0.22 + 0.056 * sin((i * tau) / 7),
          z + 0.238 * cos((i * tau) / 7),
          0.046,
          0.028,
          0.042,
          honey,
          white,
          white,
          5,
        )
      for (const t of sides)
        leaf([x, y + 0.246, z], [x + t * 0.145, y + 0.55, z + 0.131], [0.074, 0, 0], [0, 0.01, -0.04], sea, '#85bb2a', honey)
    }
    if (lead) {
      // Chunky black-and-gold comms headset + boom mic.
      gem(...P(0.864, 0.046, 0), 0.085, 0.12, 0.085, ink, navy, gold)
      gem(...P(0.92, 0.046, 0), 0.042, 0.068, 0.042, gold, honey, white, 6)
      line([P(0.95, 0, -0.14), P(0.82, -0.49, -0.66), P(0.53, -0.51, -0.91)], 0.015, gold, copper)
    }
  }

  function uniform(x, y, z, w, h, skin, hero = false) {
    // Crisp flared indigo work tunic with gold hem trim, sculpted V-lapels, tie tab, belt & star patch.
    turn(
      x,
      y,
      z,
      [
        [0, w * 1.16, ink],
        [0.075 * h, w * 1.14, gold],
        [h * 0.42, w * 0.8, navy],
        [h * 0.82, w * 1.06, violet],
        [h, w * 0.59, navy],
        [h, 0, gold],
      ],
      8,
      0.8,
    )
    turn(x, y + h, z, [[-0.018, 0.073, skin[0]], [0.136, 0.084, skin[1]]], 6)
    for (const s of sides) {
      const p = [x + s * w * 0.76, y + h * 0.94, z - w * 0.46],
        b = [x, y + h * 0.48, z - w * 0.79]
      leaf(p, b, [hero ? 0.048 : 0.039, 0, 0], [0, 0.012, -0.052], copper, gold, honey)
    }
    if (hero) {
      // Crisp bright saffron necktie/collar insert & brass utility belt pouches.
      tri(
        [x - 0.038, y + h * 0.88, z - w * 0.76],
        [x + 0.038, y + h * 0.88, z - w * 0.76],
        [x, y + h * 0.56, z - w * 0.82],
        honey,
        gold,
        copper,
      )
      for (const s of sides) vBox(x + s * w * 0.62, y + h * 0.28, z - w * 0.68, 0.062, 0.078, 0.048, honey, gold, copper, gold)
    }
    turn(x, y + h * 0.27, z, [[0, w * 0.98, ink], [0.058, w * 0.92, '#493448']], 8, 0.82)
    front(x, y + h * 0.27 + 0.028, z - w * 0.82, 0.088, 0.062, copper, honey)
    star(x + w * 0.52, y + h * 0.67, z - w * 0.78, 0.052, gold, honey)
  }
  function arm(a, b, c, skin, w = 0.071) {
    rod(a, b, w, navy, violet, w * 0.87, 6)
    rod(lerp(a, b, 0.77), b, w * 0.97, copper, honey, w * 0.94, 6)
    rod(b, c, w * 0.78, skin[0], skin[1], w * 0.45, 6)
    gem(...c, w * 0.82, w * 0.83, w * 0.72, skin[0], skin[1], skin[2], 6)
  }
  function boot(x, z, y, h, w) {
    rod([x, y, z], [x, h, z], w * 0.78, ink, violet, w)
    turn(
      x,
      y,
      z,
      [
        [0, w * 1.32, ink, 0, -w * 0.38],
        [0.076, w * 1.3, navy, 0, -w * 0.38],
        [0.139, w * 0.99, ink],
        [0.187, w * 1.1, gold],
        [0.212, w * 1.0, honey],
      ],
      6,
      1.43,
    )
  }

  // ---- Foreground Pin Exchange Pair on Right Bench (recruit & veteran) ----
  const recruit = -58.685,
    veteran = -57.63
  for (const [x, s, skin] of [[recruit, 1, blue], [veteran, -1, pink]]) {
    const w = s === 1 ? 0.152 : 0.192
    foot(x, 0.724, 47.627, 0.3, 0.2, '#473552')
    for (const j of sides) {
      const k = x + j * 0.104 + s * 0.124
      rod([x + j * 0.087, 0.809, 47.63], [k, 0.746, 47.276], 0.102, navy, violet, 0.092, 6)
      boot(k, 47.273, 0.085, 0.77, 0.097)
      foot(k, 0.086, 47.222, 0.148, 0.178)
    }
    uniform(x, 0.79, 47.63, w, s === 1 ? 0.352 : 0.454, skin, true)
  }
  head(recruit + 0.027, 1.318, 47.579, 0.258, 1.02, blue, 'bud')
  head(veteran - 0.039, 1.456, 47.597, 0.294, -0.793, pink, 'post')
  for (const j of sides) {
    // Recruit's joyful clasped hands & separated fingers.
    arm(
      [recruit + 0.144 * j, 1.074, 47.606],
      [recruit + 0.126 * j, 0.902, 47.406],
      [recruit + 0.196 + 0.04 * j, 1.103 + 0.015 * j, 47.365 + 0.024 * j],
      blue,
      0.063,
    )
    for (let k = 0; k < 3; k++)
      rod(
        [recruit + 0.192 + 0.04 * j, 1.1 + 0.014 * j, 47.363 + 0.024 * j + k * 0.015],
        [recruit + 0.226 + 0.04 * j, 1.165 - k * 0.008 + 0.014 * j, 47.394 + 0.024 * j + k * 0.015],
        0.012,
        blue[1],
        blue[2],
        0.009,
        4,
      )
    // Veteran's presenting palms cradling the Calyx Orbit pin.
    const hand = [-58.059 + j * 0.062, 1.035 + j * 0.017, 47.29 - 0.041 * j]
    arm([veteran + 0.165 * j, 1.17, 47.602], [veteran + 0.117 * j, 0.937, 47.37 - 0.08 * j], hand, pink, 0.076)
    for (let k = 0; k < 3; k++)
      rod(
        addScaled(hand, [0, 0.007, 0.024 * k]),
        addScaled(hand, [-0.104, 0.022 + k * 0.009, 0.024 * k]),
        0.017,
        pink[1],
        pink[2],
        0.011,
        4,
      )
    rod(addScaled(hand, [-0.022, 0.018, 0.04]), addScaled(hand, [-0.047, 0.07, 0.08]), 0.021, pink[1], pink[2], 0.013, 4)
  }

  // Gleaming Calyx Orbit pin: 3 sculpted white-cream lotus petals with rolled copper-gold rims,
  // 2 lower golden flare sepals, luminous cyan-opal teardrop gem & subtle radiant sparkle.
  const pin = [-58.121, 1.073, 47.278]
  for (const j of [-1, 0, 1]) {
    const end = addScaled(pin, [0.142 * j, j ? 0.044 : 0.168, 0.021])
    const w = j ? [0.012, -0.041 * j, 0] : [0.044, 0, 0]
    leaf(pin, end, w, [0, 0.008, -0.038], copper, gold, honey)
    leaf(
      addScaled(pin, [0, 0.003, -0.01]),
      addScaled(lerp(pin, end, 0.93), [0, 0, -0.01]),
      w.map(v => v * 0.86),
      [0, 0.01, -0.042],
      '#ffd0c4',
      white,
      '#ffffff',
    )
  }
  // Two golden-copper calyx flare sepals framing the lower rim of the flower pin.
  for (const s of sides) {
    leaf(
      addScaled(pin, [0, -0.006, 0.004]),
      addScaled(pin, [0.092 * s, -0.018, 0.014]),
      [0.008, 0.022 * s, 0],
      [0, 0.006, -0.026],
      copper,
      gold,
      honey,
    )
  }
  // Brass calyx cup, glowing cyan-opal center gem & crisp bright specular star glint.
  gem(pin[0], pin[1] + 0.052, pin[2] - 0.044, 0.046, 0.048, 0.024, copper, gold, honey, 8)
  gem(pin[0], pin[1] + 0.056, pin[2] - 0.056, 0.038, 0.045, 0.028, '#4f44b8', '#3cd6ff', white, 8)
  star(pin[0] - 0.018, pin[1] + 0.084, pin[2] - 0.07, 0.028, white, aqua)

  // Open plum velvet pin box resting on the foreground bench between them,
  // complete with molded 3-petal velvet recess, golden clasp, hinged satin lid & warm bounce.
  const cx = -58.17
  foot(cx, 0.724, 47.611, 0.235, 0.168, plum)
  turn(
    cx,
    0.727,
    47.6,
    [[0, 0.156, ink], [0.056, 0.168, plum], [0.068, 0.172, gold], [0.072, 0.156, '#e36da5'], [0.058, 0, plum]],
    12,
    0.76,
  )
  // Recessed velvet interior & carved 3-petal pin silhouette indent inside the open case!
  foot(cx, 0.796, 47.6, 0.144, 0.11, '#6d275d')
  foot(cx, 0.798, 47.6, 0.122, 0.092, '#4e1b46')
  for (const [dx, dz] of [[0, 0.032], [-0.042, -0.018], [0.042, -0.018]])
    foot(cx + dx, 0.801, 47.6 + dz, 0.032, 0.024, ink)
  // Open domed hinged lid lined with bright satin plum-magenta & golden bezel rim.
  gem(cx, 0.892, 47.716, 0.165, 0.118, 0.036, ink, plum, violet, 12)
  oval(cx, 0.892, 47.678, 0.16, 0.11, plum, gold, 12)
  oval(cx, 0.892, 47.674, 0.148, 0.099, '#6a2359', '#c86096', 12)
  rod([cx - 0.076, 0.794, 47.712], [cx + 0.076, 0.794, 47.712], 0.014, gold, honey, 0.014, 5)
  star(cx, 0.783, 47.472, 0.028, gold, honey)
  handset(veteran + 0.195, 0.978, 47.54)

  // ---- Four Standing Crew Members (Radio Wall, Route Huddle & Shift Lead at ROTA) ----
  for (const [x, z, h, w, a, skin, style] of [
    [-64.18, 46.57, 1.68, 0.156, 1.19, blue, 'radio'],
    [-62.98, 51.046, 1.48, 0.182, 1.31, apricotSkin, 'spore'],
    [-62.021, 50.997, 1.311, 0.233, 1.417, lilac, 'pilot'],
    [-58.007, 53.77, 1.921, 0.178, -0.98, mint, 'lead'],
  ]) {
    const hip = h * 0.447
    foot(x, 0.085, z, 0.38, 0.224, '#453555')
    for (const s of sides) boot(x + s * w * 0.62, z + 0.041 * s, 0.083, hip + 0.09, 0.096)
    uniform(x, hip, z, w, h - hip - 0.226, skin)
    head(x, h, z, style === 'pilot' ? 0.304 : 0.237, a, skin, style)
    if (style === 'lead') {
      // Reaching toward the empty bottom ROTA socket holding the glowing sky-blue portrait magnet tile.
      arm([x - w, h - 0.31, z], [x - 0.45, h - 0.24, z + 0.052], [x - 0.73, 2.08, z + 0.165], skin)
      rod([x - 0.73, 2.08, z + 0.166], [x - 0.86, 2.13, z + 0.205], 0.039, mint[0], mint[2], 0.031)
      vBox(x - 0.88, 2.13, z + 0.185, 0.25, 0.26, 0.028, honey, gold, copper, gold)
      oval(x - 0.88, 2.13, z + 0.168, 0.098, 0.102, white, aqua, 8)
      for (const s of sides) oval(x - 0.88 + s * 0.038, 2.148, z + 0.162, 0.022, 0.034, ink, ink, 6)
      arm([x + w, h - 0.314, z], [x + 0.241, 1.326, z], [x + 0.12, 1.031, z - 0.11], skin)
      handset(x + 0.151, 1.007, z - 0.132)
      // Bold diagonal saffron duty sash across her indigo tunic.
      leaf([x - 0.181, 1.626, z - 0.126], [x + 0.17, 1.074, z - 0.163], [0.092, 0.042, 0], [0, 0.016, -0.095], copper, gold, honey)
    } else if (style === 'radio') {
      arm([x - 0.11, h - 0.3, z], [x - 0.03, h - 0.49, z - 0.188], [x + 0.218, h - 0.148, z - 0.131], skin)
      handset(x + 0.234, h - 0.114, z - 0.163)
      // Two crisp golden radio chirp / transmission ticks beside the tested handset (02.png).
      rod([x + 0.33, h + 0.08, z - 0.18], [x + 0.43, h + 0.14, z - 0.18], 0.014, gold, honey, 0.008, 4)
      rod([x + 0.35, h + 0.01, z - 0.18], [x + 0.46, h + 0.02, z - 0.18], 0.014, gold, honey, 0.008, 4)
      arm([x + 0.104, h - 0.292, z], [x + 0.154, h - 0.5, z + 0.05], [x + 0.249, h - 0.267, z - 0.081], skin)
    } else if (style === 'pilot') {
      for (const s of sides)
        arm([x + w * s, h - 0.317, z], [x + 0.383 * s, h - 0.47, z], [x + 0.228 * s, h - 0.517, z - 0.119], skin, 0.089)
      // Crisp golden tram emblem on the back of the tram pilot's jacket & belt pouches.
      tram(x, h - 0.406, z - 0.182, 0.22, honey)
      for (const s of sides) vBox(x + s * 0.19, hip + 0.14, z - 0.16, 0.07, 0.085, 0.06, honey, gold, copper, gold)
    } else {
      // Spore-crowned groundskeeper pointing at the map with olive-green leaf satchel & flower sprigs.
      arm([x + 0.14, h - 0.294, z], [x + 0.23, h - 0.427, z], [x + 0.42, h - 0.153, z], skin)
      arm([x - 0.14, h - 0.294, z], [x - 0.201, h - 0.536, z], [x - 0.22, h - 0.703, z - 0.099], skin)
      vBox(x - 0.161, 0.822, z - 0.177, 0.356, 0.32, 0.146, '#73a83b', '#527d29', '#325219', '#5e9130')
      leaf([x - 0.162, 0.741, z - 0.255], [x - 0.051, 0.919, z - 0.255], [0.064, -0.025, 0], [0, 0, -0.042], sea, gold, honey)
      // Tiny violet & orchid botanical sprigs peeking out the top of the green satchel!
      for (const [dx, col] of [[-0.09, orchid], [0, '#a966ff'], [0.08, '#85dd52']]) {
        leaf([x - 0.16 + dx, 0.97, z - 0.18], [x - 0.18 + dx * 1.6, 1.18, z - 0.2], [0.032, 0, 0], [0, 0.01, -0.03], sea, col, white)
      }
    }
  }

  // ==========================================================================
  // 4. FLOOR, SIX TWO-TONE BENCHES, RADIOS CHARGING WALL, LECTERN & CUBBIES
  // ==========================================================================
  out = room
  ctx.group('shiftBriefing0')

  // Cool periwinkle floor with slanting warm peach-apricot dawn bands (leaving amber stripe clear).
  for (const [left, right] of [[-65.42, -61.3], [-60.2, -57.02]]) {
    const p = (x, z) => [x, 0.082, z]
    quad(p(left, 46.34), p(right, 46.34), p(right, 53.13), p(left, 53.13), '#867ca8', '#b5aacc', '#ffcbad', '#b8aedc')
    for (let i = 0; i < 7; i++) {
      const z = 46.43 + 0.942 * i,
        a = (x, h) => [x, 0.083, z + (x - left) * 0.2 + h]
      quad(a(left, 0), a(right, 0), a(right, 0.2), a(left, 0.2), '#afa0c2', '#ffd1b5', '#ffe1c2', '#d2accb')
    }
  }

  // Six chunky two-tone benches: quilted indigo/saffron cushions with stitched starbursts,
  // sunburst backrest inlays, glowing hex bench-end lamps, and cyan under-seat LED bars.
  for (const z of [47.4, 49.6, 51.8])
    for (const x of [-64.2, -59.7]) {
      quad(
        [x - 0.12, 0.086, z - 0.116],
        [x + 2.33, 0.086, z - 0.116],
        [x + 2.422, 0.086, z + 0.636],
        [x - 0.099, 0.086, z + 0.636],
        '#6e5890',
        '#504279',
        navy,
        navy,
      )
      box(x + 1.2, 0.302, z + 0.31, 2.31, 0.126, 0.51, navy)
      // Electric-cyan underseat LED bounce bar.
      front(x + 1.2, 0.315, z + 0.046, 2.28, 0.052, cyan, aqua)
      front(x + 1.2, 0.529, z - 0.003, 2.366, 0.294, navy, '#475383')
      front(x + 1.2, 0.899, z + 0.476, 2.36, 0.41, '#b75c24', '#ffb63a')
      // Crisp beveled honey-gold top rail along each backrest.
      vBox(x + 1.2, 1.115, z + 0.525, 2.38, 0.055, 0.13, honey, saffron, copper, gold)
      // Radiating rising-sun backrest relief on the center of each bench back (02.png).
      for (let k = 0; k < 7; k++) {
        const a = 0.22 + (k * (Math.PI - 0.44)) / 6,
          r0 = 0.06,
          r1 = k % 2 ? 0.36 : 0.26
        quad(
          [x + 1.2 + r0 * cos(a), 0.728 + r0 * sin(a), z + 0.471],
          [x + 1.2 + r0 * cos(a + 0.14), 0.728 + r0 * sin(a + 0.14), z + 0.471],
          [x + 1.2 + r1 * cos(a + 0.14), 0.728 + r1 * sin(a + 0.14), z + 0.471],
          [x + 1.2 + r1 * cos(a), 0.728 + r1 * sin(a), z + 0.471],
          honey,
          white,
          gold,
          saffron,
        )
      }
      for (let i = 0; i < 3; i++) {
        const u = x + 0.29 + i * 0.714
        quad(
          [u, 0.723, z + 0.061],
          [u + 0.126, 0.723, z + 0.061],
          [u + 0.307, 0.723, z + 0.471],
          [u + 0.186, 0.723, z + 0.471],
          i === 0 && z === 47.4 ? '#7e79b8' : '#ffbd5b',
          i === 0 && z === 47.4 ? '#8d81b3' : honey,
          gold,
          gold,
        )
        quad(
          [u + 0.185, 0.722, z + 0.473],
          [u + 0.305, 0.722, z + 0.473],
          [u + 0.506, 1.104, z + 0.473],
          [u + 0.376, 1.104, z + 0.473],
          '#be691f',
          '#ce7423',
          '#ffc15b',
          '#f8a642',
        )
      }
      for (const s of sides) {
        const a = x + 1.2 + 1.129 * s
        box(a, 0.222, z + 0.31, 0.133, 0.276, 0.45, ink)
        box(a, 0.746, z + 0.504, 0.135, 0.698, 0.228, copper)
        // Gold-stitched 4-point starburst emblem on the bench cushions.
        const b = x + 1.2 + s * 0.867
        for (let i = 0; i < 8; i++) {
          const edge = j => [
            b + 0.12 * cos((tau * j) / 8) * (j % 2 ? 0.22 : 1),
            0.726,
            z + 0.25 + 0.118 * sin((tau * j) / 8) * (j % 2 ? 0.22 : 1),
          ]
          tri([b, 0.726, z + 0.25], edge(i), edge(i + 1), white, honey, copper)
        }
        // Softened hexagonal glowing bench-end lamps inset in brass bezels.
        for (const [r, c, col] of [[0.124, 0.384, gold], [0.098, 0.38, ink], [0.082, 0.375, white]]) {
          oval(a, 0.949, z + c, r * 0.68, r, col, col, 6)
          fan(
            [a + s * (0.452 - c), 0.947, z + 0.505],
            t => [a + s * (0.452 - c), 0.947 + r * sin(t), z + 0.505 + r * 0.83 * cos(t)],
            6,
            col,
          )
        }
        wall(a + s * 0.072, 0.514, z + 0.5, 0.191, 0.065, sea, aqua)
        star(a, 0.668, z + 0.385, 0.062, gold, honey)
      }
    }

  // ---- Left RADIOS Charging Wall (2 tiers of 13 docks, under-shelf LEDs, brass headset hooks) ----
  // Stepped brass/copper enamel frame around crewfit.mjs's RADIOS plaque (x=-64.64, y=2.50, z=48.8).
  vBox(-64.66, 2.5, 48.8, 0.035, 0.49, 1.72, honey, gold, copper, copper)
  for (let j = 0; j < 2; j++) {
    const y = 1.03 + 0.7 * j
    // Chamfered navy shelf rail + warm glowing under-shelf LED strip!
    box(-64.596, y - 0.223, 48.65, 0.176, 0.078, 6.4, navy)
    wall(-64.506, y - 0.224, 48.65, 6.36, 0.068, '#85658c', '#d9b6b4')
    // Warm amber under-shelf LED glow bar tucked beneath each charging shelf.
    box(-64.54, y - 0.268, 48.65, 0.05, 0.022, 6.34, honey, true)
    for (let i = 0; i < 13; i++) {
      const z = 45.7 + 0.49 * i
      // Tactile pale-cream dock number plate on the shelf lip.
      wall(-64.502, y - 0.224, z, 0.14, 0.044, white, honey)
      wall(-64.499, y - 0.224, z, 0.07, 0.022, ink, navy)
      if (j ? i === 4 || i === 11 : i === 2 || i === 8) {
        // Conspicuously empty glowing-cyan U-shaped charging cradle!
        wall(-64.602, y - 0.053, z, 0.24, 0.26, sea, ink)
        vBox(-64.59, y - 0.15, z, 0.11, 0.05, 0.24, aqua, cyan, sea, aqua)
        for (const ds of sides) vBox(-64.57, y - 0.07, z + ds * 0.11, 0.09, 0.14, 0.025, cyan, sea, ink, aqua)
        continue
      }
      const tab = [gold, '#ff633a', orchid, '#ff9222'][i % 4]
      box(-64.588, y - 0.024, z, 0.088, 0.348, 0.206, navy)
      wall(-64.542, y - 0.01, z, 0.166, 0.292, ink, violet)
      // Glowing amber/cyan LCD readout screen.
      wall(-64.537, y + 0.074, z, 0.13, 0.056, i % 2 ? cyan : gold, i % 2 ? aqua : honey)
      // Chunky colored push-to-talk button & brass dial knob.
      wall(-64.537, y - 0.022, z, 0.086, 0.076, copper, tab)
      for (let k = 0; k < 3; k++) wall(-64.537, y - 0.09 - 0.026 * k, z, 0.11, 0.013, ink)
      // Angled whip antenna with tiny brass tip & glowing charge indicator LED.
      rod([-64.592, y + 0.138, z - 0.063], [-64.558, y + 0.316, z - 0.095], 0.018, navy, ink, 0.013, 4)
      gem(-64.558, y + 0.32, z - 0.095, 0.018, 0.018, 0.018, gold, honey, white, 4)
      oval(-64.534, y + 0.126, z + 0.058, 0.016, 0.016, i % 3 ? honey : '#6dff9b', white, 6)
    }
  }
  // Crisp brass headset hook rail & hooks at the far end of the radio wall (z=51.85..52.05) + 2 hung headsets.
  rod([-64.64, 1.98, 45.5], [-64.64, 1.98, 52.02], 0.016, gold, honey, 0.016, 5)
  for (const hz of [46.0, 47.5, 49.0, 50.5, 51.72, 51.96]) {
    line([[-64.64, 1.98, hz], [-64.56, 1.95, hz], [-64.54, 2.02, hz]], 0.012, gold, honey, 4)
  }
  for (const hz of [51.72, 51.96]) {
    line(
      Array.from({length: 7}, (_, k) => [-64.55, 1.89 + 0.09 * sin((k * Math.PI) / 6), hz + 0.075 * cos((k * Math.PI) / 6)]),
      0.014,
      gold,
      copper,
      4,
    )
    for (const ds of sides) gem(-64.55, 1.85, hz + ds * 0.075, 0.028, 0.052, 0.042, copper, gold, honey, 6)
  }

  // Smiling 3-eyed radio mascot & jagged golden lightning bolts above the RADIOS plaque.
  vBox(-64.645, 2.978, 48.803, 0.055, 0.43, 0.9, honey, gold, copper, copper)
  wall(-64.614, 2.978, 48.803, 0.8, 0.34, ink, copper)
  for (const i of [-1, 0, 1]) {
    const z = 48.803 + i * 0.23,
      y = 3.03 - 0.035 * Math.abs(i)
    for (const [x, r, c] of [[-64.608, 0.098, honey], [-64.603, 0.07, ink], [-64.597, 0.025, white]])
      fan([x, y, z], t => [x, y + sin(t) * r, z + cos(t) * r], 8, c)
  }
  line([[-64.598, 2.918, 48.68], [-64.598, 2.86, 48.803], [-64.598, 2.918, 48.926]], 0.014, honey, white)
  rod([-64.645, 3.18, 48.803], [-64.626, 3.36, 48.69], 0.022, gold, honey)
  gem(-64.626, 3.36, 48.69, 0.06, 0.06, 0.06, copper, gold, honey, 6)
  for (const s of sides) {
    const p = (u, y) => [-64.616, y, 48.803 + s * u]
    tri(p(0.53, 2.94), p(0.8, 3.31), p(0.72, 2.98), gold, honey, copper)
    tri(p(0.66, 3.02), p(0.9, 3.08), p(0.6, 2.74), copper, honey, gold)
  }

  // ---- Foreground Lectern: Enamel Tea Tumbler, Steam, Clipped Pass, Coiled Cord & Gold Star ----
  // Beveled honey-gold rim collar & bold 4-point gold star emblem on the lectern side/front (02.png).
  vBox(-60.7, 1.315, 45.6, 0.7, 0.055, 0.7, honey, saffron, copper, gold)
  star(-60.388, 0.94, 45.74, 0.145, gold, honey, 'x')
  // Lidded plum-and-gold tea tumbler with painted 4-point gold star & twin angular steam ribbons.
  turn(
    -60.612,
    1.34,
    45.826,
    [[0, 0.07, navy], [0.022, 0.071, gold], [0.206, 0.082, plum], [0.218, 0.086, gold], [0.252, 0.082, honey], [0.262, 0, gold]],
    8,
  )
  star(-60.53, 1.46, 45.826, 0.042, gold, honey, 'x')
  for (const j of sides) {
    const a = (x, h) => [-60.612 + x, 1.6 + h, 45.828 + 0.019 * j]
    quad(a(0, 0), a(0.033, 0), a(-0.012, 0.083), a(-0.034, 0.088), '#efbf86', white, white, honey)
    tri(a(-0.012, 0.083), a(-0.034, 0.088), a(0.07 * j, 0.175), white, white, '#a1bdd6')
  }
  // Clipped route pass with tram icon & brass binder clip.
  wall(-60.391, 1.132, 45.744, 0.215, 0.252, '#ffc677', white)
  wall(-60.387, 1.14, 45.744, 0.178, 0.09, navy, violet)
  for (const s of [-1, 0, 1]) wall(-60.382, 1.146, 45.744 + s * 0.049, 0.036, 0.044, gold)
  wall(-60.386, 1.052, 45.744, 0.168, 0.024, orchid, gold)
  vBox(-60.37, 1.268, 45.744, 0.036, 0.116, 0.044, honey, gold, ink, gold)
  // Chunky coiled microphone cord feeding into the silver boom mic.
  const cord = Array.from({length: 36}, (_, i) => {
    const t = (tau * i) / 15
    return [-60.49 + 0.08 * cos(t), 1.348 + (0.014 * i) / 12, 45.562 + 0.083 * sin(t)]
  })
  line([...cord, [-60.498, 1.36, 45.686], [-60.495, 1.416, 45.701]], 0.012, ink, violet)

  // ---- Right-Edge Framed Storage Cubbies: Safety Tabard, Star Messenger Bag & Ear Protectors ----
  const locker = -57.009,
    lz = 48.9
  // Bold honey-saffron cabinet frame rails & horizontal shelf lips surrounding the 3 dark cubbies.
  for (const sz of [lz - 0.51, lz + 0.51]) vBox(locker - 0.046, 1.39, sz, 0.072, 2.6, 0.08, honey, saffron, copper, gold)
  for (const sy of [0.12, 0.95, 1.82, 2.66]) vBox(locker - 0.046, sy, lz, 0.072, 0.07, 1.06, honey, saffron, copper, gold)
  for (const y of [0.516, 1.386, 2.256]) wall(locker, y, lz, 0.946, 0.72, ink, navy)
  // Brass hanging rail & bright orange high-vis safety tabard with double reflective stripes + star badge.
  rod([locker - 0.05, 2.58, lz - 0.38], [locker - 0.05, 2.58, lz + 0.38], 0.016, gold, honey, 0.016, 5)
  for (const s of sides) {
    const p = (u, y) => [locker - 0.031, y, lz + s * u]
    quad(p(0.03, 1.99), p(0.318, 1.99), p(0.206, 2.58), p(0.132, 2.58), copper, '#ff822e', saffron, honey)
    for (const ry of [2.14, 2.25])
      quad(
        [locker - 0.039, ry, lz + s * 0.029],
        [locker - 0.039, ry, lz + s * 0.285],
        [locker - 0.039, ry + 0.052, lz + s * 0.274],
        [locker - 0.039, ry + 0.052, lz + s * 0.038],
        white,
      )
    // Yellow ear protectors resting on the bottom shelf.
    gem(locker - 0.062, 0.392, lz + 0.192 * s, 0.064, 0.162, 0.102, copper, gold, honey)
    gem(locker - 0.055, 0.392, lz + 0.142 * s, 0.038, 0.12, 0.068, ink, navy, indigo, 6)
  }
  line(
    Array.from({length: 11}, (_, i) => [locker - 0.064, 0.43 + 0.292 * sin((i * Math.PI) / 10), lz + 0.19 * cos((i * Math.PI) / 10)]),
    0.028,
    gold,
    ink,
  )
  // Middle cubby: indigo-violet dispatch bag with gold star clasp & dangling mini golden tram charm.
  vBox(locker - 0.038, 1.312, lz, 0.1, 0.39, 0.54, violet, plum, ink, indigo)
  wall(locker - 0.09, 1.434, lz, 0.54, 0.166, gold, violet)
  star(locker - 0.095, 1.39, lz + 0.05, 0.075, gold, honey, 'x')
  line([[locker - 0.042, 1.468, lz - 0.212], [locker - 0.04, 1.692, lz], [locker - 0.042, 1.468, lz + 0.212]], 0.028, copper, gold)
  rod([locker - 0.086, 1.366, lz - 0.221], [locker - 0.092, 1.092, lz - 0.248], 0.011, gold, honey)
  wall(locker - 0.094, 1.086, lz - 0.252, 0.17, 0.08, gold, honey)
  for (const j of [-1, 0, 1]) wall(locker - 0.102, 1.096, lz - 0.252 + 0.044 * j, 0.03, 0.032, navy)

  // Two double-sided, unlit vertex-color batches (room + crew) so the viewer culls
  // and toggles people cleanly with zero extra draw calls.
  const mat = new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide})
  for (const [name, data] of [['shiftBriefing0', room], ['peopleBriefing0', crew]]) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(data.p, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(data.c, 3))
    ctx.group(name).add(new T.Mesh(g, mat))
  }
  ctx.group('shiftBriefing0')
}
