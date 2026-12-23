// The crew-side sign family, the painted ground markings and the whole back-of-house night lighting.
// Sector colours, names and shapes come from the Underway streets; hi-vis amber is only for what must not be missed.
// Coordinates are x, height, north (plan metres).
import * as T from 'three'
import {V, ctx, cos, sin} from '../core/scene-context.mjs'
import {ANCHOR} from '../core/anchors.mjs'
import {SECS, sec as uwSec} from './underway/sectors-and-lanes.mjs'

const D = ctx.D
const PLATE = '#e7efe8',
  INK = '#15262c',
  SLATE = '#2a3842',
  PLINTH = '#1d2830'
// Sector colours, shapes and names come straight from underway.mjs, so signs above ground always match the stripes below.
// Keys kept from the first pass: clock = crew side (CREW), spine/tide/works/seed as in the Underway, dock = freight side,
// orchard folds into Tide Way (the Underway has no separate Orchard sector). Coral is ours, for waste and returns.
const SHAPE = {square: 'square', round: 'disc', pointed: 'tri'}
const UW = Object.fromEntries(SECS.map(s => [s.name, s]))
const from = s => ({c: s.c, shape: SHAPE[s.shape], name: s.street})
const SECT = {
  clock: from(UW.CREW),
  spine: from(UW.SPINE),
  tide: from(UW.TIDE),
  orchard: from(UW.TIDE),
  works: from(UW.WORKS),
  dock: from(UW.DOCK),
  seed: from(UW.SEED),
  coral: {c: '#ff6f61', shape: 'cross', name: 'Waste and returns'},
}
const KEY = {CREW: 'clock', SPINE: 'spine', TIDE: 'tide', WORKS: 'works', DOCK: 'dock', SEED: 'seed'}
const sector = (x, z) => KEY[uwSec(x, z).name]
const WARM = '#ffb35c',
  COOL = '#d8ecff'
const hash = (a, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + 17.3) * 43758.5453
  return v - Math.floor(v)
}
const col = (c, k) => new T.Color(c).multiplyScalar(k)

// ---------------------------------------------------------------------------------------------
// Light material kit: three white alpha textures, tinted per instance, so one draw call per kind.
// ---------------------------------------------------------------------------------------------
function tex(w, h, fn) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const a = cv.getContext('2d'),
    im = a.createImageData(w, h)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const v = Math.max(0, Math.min(1, fn(i / (w - 1), 1 - j / (h - 1))))
      im.data.set([255, 255, 255, Math.round(v * 255)], (j * w + i) * 4)
    }
  a.putImageData(im, 0, 0)
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  return t
}
let kit_

function kit() {
  if (kit_) return kit_
  const additive = map =>
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      fog: false,
    })
  const poolT = tex(96, 96, (u, v) => {
    const r = Math.hypot(2 * u - 1, 2 * v - 1)
    return r >= 1 ? 0 : Math.pow(1 - r, 1.7)
  })
  // Wash: bright at the foot, fading up, soft at both ends. Flip the instance in y for a downlight.
  const washT = tex(64, 96, (u, v) => Math.pow(1 - v, 1.7) * Math.pow(Math.sin(Math.PI * u), 0.55))
  const flareT = tex(64, 64, (u, v) => {
    const r = Math.hypot(2 * u - 1, 2 * v - 1)
    return r >= 1 ? 0 : Math.pow(1 - r, 3) + 0.35 * Math.pow(1 - r, 9)
  })
  const plane = new T.PlaneGeometry(1, 1)
  plane.translate(0, 0.5, 0)
  kit_ = {
    poolM: additive(poolT),
    washM: additive(washT),
    flareT,
    flareM: additive(flareT),
    poolG: new T.PlaneGeometry(2, 2),
    washG: plane,
    beamG: new T.CylinderGeometry(0.45, 1, 1, 28, 1, true).translate(0, -0.5, 0),
    beamT: tex(4, 64, (u, v) => 0.05 + 0.95 * Math.pow(v, 1.7)),
  }
  return kit_
}
const dummy = new T.Object3D()
const acc = new Map() // group|kind -> rows

function row(g, kind, x, y, z, sx, sy, sz, color, rx = 0, ry = 0, rz = 0) {
  const key = g + '|' + kind
  if (!acc.has(key)) acc.set(key, {g, kind, rows: []})
  dummy.position.copy(V(x, y, z))
  dummy.rotation.set(rx, ry, rz)
  dummy.scale.set(sx, sy, sz)
  dummy.updateMatrix()
  acc.get(key).rows.push([dummy.matrix.clone(), color.isColor ? color : new T.Color(color)])
}
// Path layer: a soft pool on the floor.
const pool = (g, x, y, z, r, c, k = 0.6) => (ctx.P.streets ? null : row(g, 'pool', x, y + 0.07, z, r, r, r, col(c, k), -Math.PI / 2))
// Feature layer: a wash on a wall. face is the plate yaw (0 south-facing, PI/2 east, PI north, -PI/2 west).
const wash = (g, x, y, z, w, h, face, c, k = 0.5, down = false) => row(g, 'wash', x, y, z, w, down ? -h : h, 1, col(c, k), 0, face)
// Glow sprites: three size buckets, one draw call each per group.
const SIZES = [1.1, 2.6, 6]
const glows = new Map()

function glow(g, x, y, z, c, size = 1, k = 1) {
  const b = SIZES.reduce((m, s, i) => (Math.abs(s - size) < Math.abs(SIZES[m] - size) ? i : m), 0),
    key = g + '|' + b
  if (!glows.has(key)) glows.set(key, {g, b, p: [], c: []})
  const o = glows.get(key),
    v = V(x, y, z),
    cc = col(c, k)
  o.p.push(v.x, v.y, v.z)
  o.c.push(cc.r, cc.g, cc.b)
}

// A billboard flare for the few landmarks that must stay large when the camera is close.
function flare(g, x, y, z, size, c, k = 1) {
  const m = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: kit().flareT,
      color: col(c, k),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      fog: false,
    }),
  )
  m.scale.setScalar(size)
  m.position.copy(V(x, y, z))
  m.name = 'landmark'
  m.onBeforeRender = (r, s, cam) => m.quaternion.copy(cam.quaternion)
  ctx.groups[g].add(m)
}
let lightCount = 0

function lamp(g, x, y, z, color, power, range) {
  const p = new T.PointLight(color, power, range, 2)
  p.position.copy(V(x, y, z))
  ctx.groups[g].add(p)
  lightCount++
}

function flush() {
  const k = kit()
  for (const {g, kind, rows} of acc.values()) {
    const im = new T.InstancedMesh(kind === 'pool' ? k.poolG : k.washG, kind === 'pool' ? k.poolM : k.washM, rows.length)
    rows.forEach(([m, c], i) => {
      im.setMatrixAt(i, m)
      im.setColorAt(i, c)
    })
    im.name = kind
    im.frustumCulled = false
    ctx.groups[g].add(im)
  }
  for (const {g, b, p, c} of glows.values()) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(c, 3))
    const m = new T.PointsMaterial({
      map: k.flareT,
      size: SIZES[b],
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      fog: false,
    })
    const pts = new T.Points(geo, m)
    pts.name = 'glow'
    pts.frustumCulled = false
    ctx.groups[g].add(pts)
  }
}

// ---------------------------------------------------------------------------------------------
// Crew sign family (guest signs are dark purple with warm letters; crew signs are chalk with slate ink).
// A unit is [sector cap | plate], so the colour and the shape read before the word does.
// ---------------------------------------------------------------------------------------------
const quat = (rx, ry, rz) => new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))

// Arrow for someone reading the face whose outward normal is plan (sin th, -cos th).
function arrow(th, face, x, z, [dx, dz]) {
  const f = [-sin(th) * face, cos(th) * face],
    r = [cos(th) * face, sin(th) * face]
  const vx = dx - x,
    vz = dz - z,
    ah = vx * f[0] + vz * f[1],
    rt = vx * r[0] + vz * r[1]
  if (Math.abs(ah) >= Math.abs(rt) * 1.7) return ah > 0 ? '↑' : '↓'
  if (Math.abs(rt) >= Math.abs(ah) * 1.7) return rt > 0 ? '→' : '←'
  return ah > 0 ? (rt > 0 ? '↗' : '↖') : rt > 0 ? '↘' : '↙'
}

function marker(sec, x, y, z, th, s, n, face) {
  // Shape on the cap, a little proud of the plane, facing the reader.
  const {shape} = SECT[sec],
    nx = sin(th) * n * face,
    nz = -cos(th) * n * face
  const px = x + nx,
    pz = z + nz,
    ang = th + (face < 0 ? Math.PI : 0),
    {put, box} = ctx
  if (shape === 'disc') put('post', px, y, pz, s * 0.34, 0.04, s * 0.34, INK, quat(Math.PI / 2, ang, 0))
  else if (shape === 'square') box(px, y, pz, s * 0.56, s * 0.56, 0.04, INK, 0, ang, 0)
  else if (shape === 'tri') put('tri', px, y - s * 0.27, pz, s * 0.66, s * 0.6, 0.04, INK, 0, ang, 0)
  else {
    box(px, y, pz, s * 0.62, s * 0.18, 0.04, INK, 0, ang, 0)
    box(px, y, pz, s * 0.18, s * 0.62, 0.04, INK, 0, ang, 0)
  }
}

// text may be a string or a function(face)=>string. opts: only (1|-1), n (normal offset), rod (ceiling y), glowG (night group for a self-lit glow)
function plate(text, x, y, z, w, h, th, sec, opts = {}) {
  const {box, sign, beam} = ctx,
    S = SECT[sec],
    cap = h * 1.12,
    W = w + cap
  const n0 = opts.n || 0,
    faces = opts.only ? [opts.only] : [1, -1]
  const nx = sin(th),
    nz = -cos(th),
    rx = cos(th),
    rz = sin(th)
  const P = (a, b, n) => [x + rx * a + nx * n, y + b, z + rz * a + nz * n]
  // Slate body, a lit sector underline and the cap block.
  const side = opts.only ? opts.only : 0,
    bodyN = n0 * side
  box(...P(0, 0, bodyN), W, h + 0.08, 0.07, SLATE, 0, th, 0)
  box(...P(0, -h / 2 - 0.06, bodyN), W, 0.07, 0.1, S.c, 0, th, 0, true)
  for (const f of faces) {
    const nn = n0 * f
    box(...P(-W / 2 + cap / 2, 0, nn + f * 0.04), cap, h, 0.05, S.c, 0, th, 0, true)
    marker(sec, ...P(-W / 2 + cap / 2, 0, nn), th, h, 0.075, f)
    const label = typeof text === 'function' ? text(f) : text
    sign(label, ...P(cap / 2, 0, nn + f * 0.045), w, h, PLATE, th + (f < 0 ? Math.PI : 0), INK)
  }
  if (opts.rod != null) {
    for (const a of [-W * 0.4, W * 0.4]) {
      const top = P(a, h / 2, bodyN),
        bot = [top[0], opts.rod, top[2]]
      beam(top, bot, 0.022, SLATE)
    }
  }
}
// label with a computed arrow: dest is [x,z] in plan.
const go = (label, dest, x, z, th) => f => (dest ? `${label} ${arrow(th, f, x, z, dest)}` : label)

// A free-standing wayfinding pylon: slate post, lit sector beacon, plates both ways.
function pylon(g, x, z, th, front, back, sec = 'jade', height = 4.6, topGlow = 'nightSite') {
  const {box} = ctx
  ctx.group(g)
  box(x, 0.14, z, 0.7, 0.28, 0.7, PLINTH)
  box(x, height / 2, z, 0.3, height, 0.3, SLATE, 0, th, 0)
  box(x, height + 0.1, z, 0.46, 0.2, 0.46, SECT[sec].c, 0, th, 0, true)
  box(x, height + 0.28, z, 0.2, 0.16, 0.2, PLATE, 0, th, 0, true)
  for (const [list, f] of [[front, 1], [back, -1]]) {
    list.forEach(([label, s, dest], i) => {
      plate(go(label, dest, x, z, th), x, height - 0.62 - i * 0.66, z, 2.15, 0.52, th, s, {only: f, n: 0.2})
    })
  }
  glow(topGlow, x, height + 0.4, z, SECT[sec].c, 2.6, 0.85)
  pool(topGlow, x, 0, z, 2.6, SECT[sec].c, 0.35)
}

// ---------------------------------------------------------------------------------------------
// Ground markings (§11): thin painted layers just proud of the paving. Dock seat tops sit at y 0.
// ---------------------------------------------------------------------------------------------
function stripe(pts, w, c, y = 0.045, dash = 0) {
  const {box} = ctx
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0] = pts[i - 1],
      [x1, z1] = pts[i],
      dx = x1 - x0,
      dz = z1 - z0,
      len = Math.hypot(dx, dz),
      a = Math.atan2(dz, dx)
    if (!dash) {
      box((x0 + x1) / 2, y, (z0 + z1) / 2, len, 0.02, w, c, 0, a, 0)
      continue
    }
    for (let s = 0; s < len; s += dash * 2) {
      const l = Math.min(dash, len - s),
        m = s + l / 2
      box(x0 + (dx / len) * m, y, z0 + (dz / len) * m, l, 0.02, w, c, 0, a, 0)
    }
  }
}

function chevrons(pts, every, c, y = 0.05, size = 1) {
  const {box} = ctx
  let s = every / 2
  for (let i = 1; i < pts.length; i++) {
    const [x0, z0] = pts[i - 1],
      [x1, z1] = pts[i],
      dx = x1 - x0,
      dz = z1 - z0,
      len = Math.hypot(dx, dz),
      a = Math.atan2(dz, dx)
    for (; s < len; s += every) {
      const tx = x0 + (dx / len) * s,
        tz = z0 + (dz / len) * s
      for (const k of [-1, 1]) {
        const arm = a + k * (Math.PI - 0.7)
        box(tx + cos(arm) * 0.5 * size, y, tz + sin(arm) * 0.5 * size, 1 * size, 0.02, 0.2 * size, c, 0, arm, 0)
      }
    }
    s -= len
  }
}
// A flat painted ring: a torus laid on its side, squashed to paint thickness.

// ---------------------------------------------------------------------------------------------
// The Tanglefin's lit round windows, in world coordinates. Mirrors the hull ellipsoids and pose maths in
// tanglefin.mjs so a halo sits on every amber port; if that file's hull changes, change HE and the rows here.
const HE = [{c: [-3.5, 0.4, 0], r: [10.2, 5.3, 6.4]}, {c: [2.5, -0.4, 0], r: [8.2, 4.4, 5.2]}]

function hullZ(x, y) {
  let z = 0
  for (const {c, r} of HE) {
    const a = (x - c[0]) / r[0],
      b = (y - c[1]) / r[1],
      k = 1 - a * a - b * b
    if (k > 0) z = Math.max(z, r[2] * Math.sqrt(k))
  }
  return z
}

function portHalos(o, yaw, pitch, roll, kBig = 1) {
  const q = new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, 0, pitch)))
    .multiply(new T.Quaternion().setFromEuler(new T.Euler(roll, 0, 0)))
  const O = V(...o)
  const W = l => {
    const v = new T.Vector3(l[0], l[1], -l[2]).applyQuaternion(q).add(O)
    return [v.x, v.y, -v.z]
  }
  const ports = [[-5, 1.6, 6], [-0.6, 0.9, 7], [4, 0.3, 6]]
  for (let x = -11; x <= 8; x += 2.2) ports.push([x, -2, 2.4])
  for (let x = -10; x <= 7; x += 2.5) if (Math.abs(x + 0.6) > 3) ports.push([x, 3.3, 2])
  for (const [x, y, s] of ports) {
    const z = hullZ(x, y)
    if (!z) continue
    for (const side of [-1, 1]) {
      const w = W([x, y, side * (z + 0.5)])
      glow('nightSite', w[0], w[1], w[2], s > 3 ? '#ffbf5c' : '#ffa83c', s > 3 ? 6 : 2.6, s > 3 ? 0.8 * kBig : 0.55)
    }
  }
}

// ---------------------------------------------------------------------------------------------
export function buildCrewSignsAndNight() {
  const {box, put, beam, group} = ctx
  const lvl = D.levels
  // Hover hull centre is (-91, 23, 70) after the plan seat's change: 23 m keeps the keel clear of the viaduct.
  const hv = [ANCHOR.hover[0], Math.max(ANCHOR.hover[1], 23), ANCHOR.hover[2]],
    water = ANCHOR.water

  // ===== DAY: crew-side sign family, the Jade Way and crew-yard lamp posts ======================
  group('bohSite0')
  // The Jade Way: one painted crew route from the staff gate to the clock-in door (chevrons say which way).
  // It is the crew yard's equivalent of a guest ribbon walk (§11): colour in the ground, not only on the signs.
  const route = [[-143, 44], [-82, 44], [-82, 34.5], [-71, 34.5]]
  stripe(route, 0.6, SECT.clock.c)
  chevrons(route, 7, '#effff8', 0.056)
  // Lamp family: slate pole, hooded cool head, sector ring. Poles stay under 6.4 m so the train envelope is clear.
  const lampPost = (x, z, h = 5.4, sec = 'clock') => {
    box(x, h / 2, z, 0.16, h, 0.16, SLATE)
    box(x, 0.2, z, 0.5, 0.4, 0.5, PLINTH)
    box(x, h * 0.62, z, 0.22, 0.1, 0.22, SECT[sec].c, 0, 0, 0, true)
    box(x + 0.5, h + 0.06, z, 1.1, 0.14, 0.5, SLATE)
    box(x + 0.5, h - 0.04, z, 0.8, 0.06, 0.34, COOL, 0, 0, 0, true)
    glow('nightSite', x + 0.5, h - 0.15, z, COOL, 2.6, 0.8)
    pool('nightSite', x + 0.5, 0, z, 5.2, '#9cc4ff', 0.42)
  }
  for (const [x, z] of [[-138, 51], [-120, 51], [-102, 51], [-90, 51], [-124, 37], [-104, 37]])
    lampPost(x, z)

  // --- pylons: the crew-side wayfinding family ---
  const CL = [-70, 34.5],
    BAS = [-132, 96],
    APR = [-91, 70]
  pylon(
    'bohSite0',
    -146.5,
    44,
    Math.PI / 2,
    [['Clock in', 'clock', CL], ['Freight basin', 'dock', BAS], ['Drive up & go', 'tide', [-80, 12]]],
    [['Crew entrance', 'clock', null], ['Staff parking', 'tide', null]],
    'clock',
  )
  pylon(
    'bohSite0',
    -79,
    50,
    -Math.PI / 2,
    [['Clock in', 'clock', CL], ['Lockers · lifts', 'clock', [-62, 32]]],
    [['Gate', 'clock', [-143, 44]], ['Apron · dock', 'dock', APR]],
    'clock',
  )
  pylon(
    'bohSite0',
    -88,
    33.6,
    0,
    [['Crew entrance', 'clock', CL], ['Dock', 'dock', [-65, 72]]],
    [['Drive up & go', 'tide', [-65, 13]], ['Fire pumps', 'tide', [-49, 5]]],
    'tide',
  )
  pylon(
    'bohSite0',
    -114.5,
    59.5,
    Math.PI / 2,
    [['Apron · hi-vis', 'dock', APR], ['Freight basin', 'dock', BAS]],
    [['Clock in', 'clock', CL], ['Dock', 'dock', [-65, 72]]],
    'dock',
    5.2,
  )
  pylon(
    'bohSite0',
    -116.8,
    77.2,
    0,
    [['Freight basin', 'dock', BAS], ['Quay · vests on', 'coral', null]],
    [['Apron', 'dock', APR], ['Clock in', 'clock', CL]],
    'dock',
    4.2,
  )

  // --- headers on the buildings: wall plates, flush to the facade lines in the brief ---
  if (!ctx.P.streets) plate(() => 'Air freight', -65.38, 6.9, 72, 4.6, 0.95, -Math.PI / 2, 'dock', {only: 1})
  plate(() => 'Drive up & go', -65.88, 4.2, 13, 4.0, 0.84, -Math.PI / 2, 'tide', {only: 1})
  plate(() => 'Waste · returns', -70.38, 3.5, 67, 4.0, 0.8, -Math.PI / 2, 'coral', {only: 1})

  // ---- Underway directory boards at the decision points; repeaters on every street ----
  group('bohSignsB')
  {
    const y = lvl.B,
      hy = y + 3.0,
      rod = y + 3.85
    // South-west junction: readers walk down Spine Street (facing south) or along Tide Way (facing west).
    {
      const x = -43,
        z = 19.6,
        th = Math.PI
      plate(go('Tide Way · pumps', [-14, 23], x, z, th), x, hy, z, 4.6, 0.68, th, 'tide', {only: 1, rod})
      plate(go('Stair SW · exit', [-37, 5], x, z, th), x, hy - 0.8, z, 4.6, 0.68, th, 'tide', {only: 1, rod})
      plate(go('Spine · lifts', [-44, 45], x, z, 0), x, hy, z, 4.6, 0.68, 0, 'spine', {only: 1, rod})
      plate(go('Works Walk · show', [-30, 51], x, z, 0), x, hy - 0.8, z, 4.6, 0.68, 0, 'works', {only: 1, rod})
    }
    {
      const x = -39.6,
        z = 14.5,
        th = -Math.PI / 2
      plate(go('Spine · lifts', [-44, 18], x, z, th), x, hy, z, 4.2, 0.62, th, 'spine', {only: 1, rod})
      plate(go('Stair SW', [-37, 5], x, z, th), x, hy - 0.74, z, 4.2, 0.62, th, 'tide', {only: 1, rod})
    }
    // Repeaters: colour and shape first, then a number, so "Tide 3" means the same thing from either end.
    const marks = [
      [-28, 14.5],
      [-14, 14.5],
      [12, 14.5],
      [26, 14.5],
      [-26, 51],
      [-4, 51],
      [20, 51],
      [-43, 28],
      [-43, 48],
      [11, 60],
      [11, 76],
    ]
    const cnt = {}
    for (const [x, z] of marks) {
      const k = sector(x, z),
        n = (cnt[k] = (cnt[k] || 0) + 1)
      const alongX = z === 14.5 || z === 51
      for (const th of alongX ? [-Math.PI / 2, Math.PI / 2] : [0, Math.PI])
        plate(() => `${SECT[k].name.split(' ')[0]} ${n}`, x, hy + (alongX && z === 14.5 && x < 0 ? -0.085 : 0.25), z, 1.8, 0.42, th, k, {
          only: 1,
          rod,
        })
    }
  }

  // ===== NIGHT =====================================================================================
  group('nightSite')
  // Path: warm bollard glows along the Jade Way, so the way in reads from the gate.
  for (let x = -139; x <= -83; x += 8) {
    pool('nightSite', x, 0, 44, 1.7, WARM, 0.4)
    glow('nightSite', x, 0.5, 44.9, SECT.clock.c, 1.1, 0.9)
    box(x, 0.25, 44.9, 0.12, 0.5, 0.12, SLATE)
    box(x, 0.52, 44.9, 0.16, 0.1, 0.16, SECT.clock.c, 0, 0, 0, true)
  }
  pool('nightSite', -74.5, 0, 34.5, 3, WARM, 0.7)
  lamp('nightSite', -80, 4, 38, WARM, 110, 22)
  // Windows: warm panes down the west faces of the crew block; some dark, the sleep garden nearly all.
  const WIN = {LOCK: '#f2cf94', HUSH: '#3d6b78', PLAY: '#ff9fd8', DUG: '#cfe8ff', DOCK: '#cfe8ff'}
  for (const [k, r] of Object.entries(D.rooms)) {
    if (r.level === 'B' || !WIN[k]) continue
    const [x, z, w, d] = r.b
    if (x > -63.5) continue
    const y0 = lvl[r.level],
      n = Math.max(1, Math.floor((d - 1) / 3.4)),
      step = d / n,
      g = r.level === '0' ? 'night0' : 'night1'
    group(g)
    for (let i = 0; i < n; i++) {
      const hv2 = hash(k.charCodeAt(0) + i * 3, i)
      if (k === 'HUSH' && hv2 < 0.6) continue
      const dim = hv2 > 0.72 && k !== 'CRW0'
      const c = dim ? '#8a573a' : WIN[k],
        hy = k === 'DOCK' ? y0 + 6.4 : k === 'CRW0' ? y0 + 2.3 : y0 + 2.3,
        hh = k === 'DOCK' ? 0.8 : k === 'CRW0' ? 2.1 : 1.5
      const pw = step * (k === 'CRW0' ? 0.34 : 0.6)
      put('box', x - 0.1, hy, z + step * (i + 0.5) - (k === 'CRW0' ? step * 0.2 : 0), 0.06, hh, pw, c, 0, 0, 0, true)
      if (k === 'CRW0') put('box', x - 0.1, hy, z + step * (i + 0.5) + step * 0.2, 0.06, hh, pw, c, 0, 0, 0, true)
      if (!dim && k !== 'HUSH') glow(g, x - 0.7, hy, z + step * (i + 0.5), c, 2.6, 0.3)
    }
  }
  group('nightSite')
  // Landmark 1: the Tanglefin hovering. A halo on every amber port, one wide haze round the hull and a bigger one at the belly lamp.
  portHalos(hv, -0.3, -0.03, 0.025)
  flare('nightSite', hv[0] - 1, hv[1] + 0.5, hv[2], 46, '#ffb050', 0.3)
  flare('nightSite', hv[0] + 1.4, hv[1] - 4.9, hv[2] - 0.5, 14, '#ffc27a', 0.5)
  // Landmark 2: landed in the basin. Same ports, the same haze, doubled on the water by the basin's own pools.
  portHalos([water[0], water[1] + 2.7, water[2]], -Math.PI / 2, 0, 0.015)
  flare('nightSite', water[0], water[1] + 3.4, water[2], 40, '#ffb050', 0.3)
  // Landmark 3: the basin's buoy lanterns and the lighthouse lens, haloed from afar. Positions follow basin.mjs props() and breakwater().
  for (const [x, z, c] of [
    [-147.6, 85.2, '#ffb845'],
    [-147.8, 108.6, '#4cd6c5'],
    [-116, 106.6, '#ffb845'],
    [-116.2, 85.4, '#4cd6c5'],
    [-123.5, 117, '#ffb845'],
    [-118.5, 117, '#4cd6c5'],
    [-123.7, 131, '#ffb845'],
    [-117.6, 131, '#4cd6c5'],
  ])
    glow('nightSite', x, 2.3, z, c, 2.6, 0.95)
  flare('nightSite', -125.7, 14.2, 114, 20, '#ffd08a', 0.55)

  // ---- Crew rooms nobody else lights: clock-in, stock control, the changing hall, wardrobe, show control, plant and service ----
  // Work rooms stay even and cool, living rooms go warm. Sleep garden, kitchen and games room are lit in crew.mjs.
  const ROOM = {
    CRW0: {c: '#ffd9a0', pool: WARM, n: 2},
    OPS: {c: '#d8ecff', pool: '#9cc4ff', n: 3},
    BACK: {c: '#e8457f', pool: '#e8457f', n: 1, k: 0.4},
    FIRE: {c: '#2f78e6', pool: '#2f78e6', n: 2},
    MEP: {c: '#2f78e6', pool: '#2f78e6', n: 1},
    BRIEF: {c: '#fff0d0', pool: WARM, n: 2},
    LAUN: {c: '#d8ecff', pool: '#9cc4ff', n: 2},
    MAINT: {c: '#ffe9a0', pool: '#ffd23a', n: 2},
    PLAZ: {c: '#ffe2b0', pool: WARM, n: 3, k: 0.6},
    NICHE1: {c: '#ffd9a0', pool: WARM, n: 1, k: 0.7},
    NICHE2: {c: '#ffd9a0', pool: WARM, n: 1, k: 0.7},
    NICHE3: {c: '#ffd9a0', pool: WARM, n: 1, k: 0.7},
    LOCK: {c: '#f6e4c2', pool: '#ffd09a', n: 3},
    PERF: {c: '#ffc6a8', pool: '#ffa6a0', n: 2},
    CTRL: {c: '#7fb6ff', pool: '#7fb6ff', n: 1},
  }
  for (const [k, r] of Object.entries(D.rooms)) {
    const o = ROOM[k]
    if (!o) continue
    const g = r.level === '0' ? 'night0' : r.level === 'B' ? 'nightB' : 'night1',
      y0 = lvl[r.level],
      [x, z, w, d] = r.b
    group(g)
    const alongX = w >= d,
      long = alongX ? w : d,
      short = alongX ? d : w
    // Base: ceiling strip lights in two runs, so the ceiling is a pattern, not a sheet.
    for (let i = 0; i < o.n; i++) {
      const t = (i + 0.5) / o.n
      for (const [a, b] of [[0.08, 0.47], [0.53, 0.92]]) {
        const mid = ((a + b) / 2) * long,
          len = (b - a) * long
        if (alongX) put('box', x + mid, y0 + r.h - 0.13, z + short * t, len, 0.07, 0.14, o.c, 0, 0, 0, true)
        else put('box', x + short * t, y0 + r.h - 0.13, z + mid, 0.14, 0.07, len, o.c, 0, 0, 0, true)
      }
    }
    // Path: floor pools on a loose grid in the room's own colour.
    const sp = 4.4
    for (let a = 1.8; a < long - 1; a += sp)
      for (let b = 1.8; b < short - 1; b += sp)
        pool(g, alongX ? x + a : x + b, y0 + 0.06, alongX ? z + b : z + a, sp * 0.62, o.pool, o.k ?? 0.5)
  }
  // Feature: the locker faces get a warm low wash, so each row reads as a surface, not a silhouette.
  group('night1')
  for (const lx of [-68, -65.1, -62.2, -59.3, -56.4, -53.5]) wash('night1', lx + 0.9, 6.1, 25.4, 8, 1.8, Math.PI / 2, '#ffd09a', 0.3)

  // ---- Underway: path pools and sector edge lights, a landmark junction ----
  group('nightB')
  {
    const y = lvl.B,
      ceil = y + 3.7
    const legs = [['x', 14.5, -37, 39, 3.5], ['x', 51, -37, 39, 4], ['z', -43, 12, 54, 5], ['z', 11, 56, 80, 3], ['x', 24, -69, -49, 6]]
    for (const [ax, f, a, b, hw] of legs) {
      const at = (s, o) => (ax === 'x' ? [s, f + o] : [f + o, s])
      // Base: cool pendant strips, broken every 12 m like cable-tray brackets.
      for (let s = a + 1; s < b - 1; s += 12)
        for (const o of [-hw * 0.45, hw * 0.45]) {
          const [px, pz] = at(s + 5, o)
          put('box', px, ceil - 0.2, pz, ax === 'x' ? 9.4 : 0.12, 0.06, ax === 'x' ? 0.12 : 9.4, '#dff0ff', 0, 0, 0, true)
        }
      // Accent: a floor stud in the sector colour every 3 m along the walking lane, so the way reads in the dark.
      for (let s = a + 1.5; s < b - 1; s += 3) {
        const [px, pz] = at(s, hw * 0.52),
          c = SECT[sector(...at(s, 0))].c
        put('box', px, y + 0.05, pz, 0.18, 0.04, 0.18, c, 0, 0, 0, true)
      }
      // Path: warm pools every 6 m, alternating sides, wider where a break niche sits.
      let i = 0
      for (let s = a + 3; s < b - 2; s += 6, i++) {
        const [px, pz] = at(s, (i % 2 ? 1 : -1) * hw * 0.3),
          niche = i % 3 === 2
        pool('nightB', px, y, pz, niche ? 3.2 : 2.4, niche ? WARM : '#ffd9a0', niche ? 0.7 : 0.45)
      }
      // Feature: a low wash up both walls in the colour of whichever sector the wall belongs to.
      for (let s = a + 4; s < b - 3; s += 8)
        for (const side of [-1, 1]) {
          const [wx, wz] = at(s, side * (hw - 0.06)),
            c = SECT[sector(...at(s, 0))].c
          wash('nightB', wx, y + 0.05, wz, 8, 1.4, ax === 'x' ? (side < 0 ? Math.PI : 0) : side < 0 ? Math.PI / 2 : -Math.PI / 2, c, 0.4)
        }
    }
    // Landmark: the west junction, the Underway's brightest point. A ring of the sector colours over the crossing.
    const jx = -43,
      jz = 14.5
    for (const [i, sec] of ['spine', 'tide', 'works', 'clock'].entries()) {
      const t = (i * Math.PI) / 2
      put('box', jx + cos(t) * 1.5, ceil - 0.25, jz + sin(t) * 1.5, 1.5, 0.09, 0.28, SECT[sec].c, 0, -t, 0, true)
    }
    pool('nightB', jx, y, jz, 6.5, '#ffe2b0', 0.75)
    glow('nightB', jx, ceil - 0.3, jz, '#fff0cf', 6, 0.6)
    lamp('nightB', jx, ceil - 0.6, jz, '#ffe2b0', 70, 17)
    lamp('nightB', -43, ceil - 0.6, 36, '#ffe2b0', 46, 15)
    lamp('nightB', -2, ceil - 0.6, 14.5, '#dff0ff', 46, 16)
  }
  flush()
}
