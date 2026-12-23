import {lightShafts} from './light-shafts.mjs'
// Night version, guide §12. Six layers per area: base, path, feature, windows, accent, landmark.
// Groups are named night<level> so floor cutaways keep them, and nightSite for the outside.
// Lights stay hidden by day; viewer.mjs turns every night* group on with the Night button.
import * as T from 'three'
import {V, ctx} from '../core/scene-context.mjs'
const D = ctx.D
const WARM = '#ffb35c',
  LAMP = '#ffd9a0',
  TIDE = '#8fe3cf'

// One radial texture for every warm pool. Additive, so it reads in grey as a lighter disc.
let pool

function poolMaterial() {
  if (pool) return pool
  const cv = document.createElement('canvas')
  cv.width = cv.height = 128
  const a = cv.getContext('2d'),
    g = a.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,190,110,0.75)')
  g.addColorStop(0.45, 'rgba(255,160,80,0.32)')
  g.addColorStop(1, 'rgba(255,140,60,0)')
  a.fillStyle = g
  a.fillRect(0, 0, 128, 128)
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  pool = new T.MeshBasicMaterial({
    map: t,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  })
  return pool
}

// The same glow for a lamp seen against the sky: it fades out so slowly that no edge shows.
function haloMaterial() {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 256
  const a = cv.getContext('2d'),
    g = a.createRadialGradient(128, 128, 0, 128, 128, 128)
  for (let i = 0; i <= 16; i++)
    g.addColorStop(
      i / 16,
      `rgba(255,${Math.round(196 - (50 * i) / 16)},${Math.round(120 - (50 * i) / 16)},${(0.72 * (1 - i / 16) ** 3).toFixed(4)})`,
    )
  a.fillStyle = g
  a.fillRect(0, 0, 256, 256)
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  return new T.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, blending: T.AdditiveBlending})
}
const disc = new T.CircleGeometry(1, 24)

// Path layer: a soft pool on the floor, plus an optional small warm lamp above it.
function path(g, x, y, z, r = 2.2, lamp = 0) {
  const m = new T.Mesh(disc, poolMaterial())
  m.rotation.x = -Math.PI / 2
  m.position.copy(V(x, y + 0.06, z))
  m.scale.setScalar(r)
  m.name = 'pool'
  g.add(m)
  if (lamp) {
    const p = new T.PointLight(WARM, lamp, r * 4.5, 2)
    p.position.copy(V(x, y + 3.2, z))
    g.add(p)
  }
}

// Feature layer: low side light. Spots sit near the ground and rake across the surface.
function rake(g, from, to, power, color = WARM, angle = 0.5, range = 0) {
  const s = new T.SpotLight(color, power, range || V(...from).distanceTo(V(...to)) * 2.2, angle, 0.55, 2)
  s.position.copy(V(...from))
  s.target.position.copy(V(...to))
  g.add(s, s.target)
  return s
}
// Windows layer: warm glazing that suggests someone inside. Leave some panes dark.
const pane = new T.MeshBasicMaterial({color: '#f2b56c', side: T.DoubleSide})
const dimPane = new T.MeshBasicMaterial({color: '#8a573a', side: T.DoubleSide})

function window_(g, x, y, z, w, h, ry, dim) {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), dim ? dimPane : pane)
  m.position.copy(V(x, y, z))
  m.rotation.y = ry
  m.name = 'window'
  g.add(m)
}

export function buildNightLights() {
  lightShafts()
  const grp = k => ctx.group('night' + k)
  // ---- Outside ------------------------------------------------------------------------
  let g = grp('Site')
  // Path: the dock walk to the arrival brow, pools spaced so each is in sight of the next.
  for (let z = -34; z <= -6; z += 5.6) path(g, 0, 0, z, 2, z === -34 || z === -12.4 ? 14 : 0)
  // Feature: rake the three big rock masses from their south-west foot, never from the front.
  const peaks = [...D.terrain].sort((a, b) => b[4] - a[4]).slice(0, 4)
  for (const [x, z, w, d, h] of peaks) rake(g, [x - w * 1.2, 1.5, z - d * 1.4], [x, h * 0.45, z], h * h * 1.1, WARM, 0.42)
  // Feature: the basalt plinths either side of the arch, raked from the walk edges.
  for (const side of [-1, 1]) rake(g, [side * 14, 0.4, -7], [side * 5.5, 2.4, 0], 90, WARM, 0.45, 18)
  // Windows: irregular warm panes on the south and side elevations; every third bay stays dark.
  if (!ctx.P?.streets)
    for (const side of [-1, 1])
      for (let j = 0; j < 7; j++)
        for (let a = 0; a < 3; a++) {
          // the present building has real lamps there (park/palace.mjs)
          const x = side * (6 + 4.5 * j + 2.25),
            k = (j * 3 + a + (side > 0 ? 1 : 0)) % 5
          if (k !== 3 && !(a === 0 && x > 24)) window_(g, x, 4.4 + a * 6, -0.32, 3.6, 1.3, 0, k === 1)
        }
  if (!ctx.P?.streets)
    for (const side of [-1, 1])
      for (let j = 0; j < 9; j++)
        for (let a = 0; a < 3; a++) {
          const k = (j + a * 2 + (side > 0 ? 2 : 0)) % 4
          if (k !== 0) window_(g, side * 40.55, 4.96 + a * 6, 3 + j * 6, 5, 1.2, Math.PI / 2, k === 2)
        }
  // Landmark: a seed lantern crowning the tallest peak. The 20 m building hides it from the
  // dock walk and the arrival road; it shows over the roof from the train, the ridge and the shelf.
  const [px, pz, , , ph] = peaks[0]
  const crown = new T.Mesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial({color: '#fff1c8'}))
  crown.scale.set(2.4, 4.2, 2.4)
  crown.position.copy(V(px, ph + 3.2, pz))
  crown.name = 'landmark'
  if (!ctx.P?.streets) g.add(crown) // park/palace.mjs models the lantern
  const glow = new T.Mesh(disc, haloMaterial())
  glow.scale.setScalar(13)
  glow.position.copy(V(px, ph + 3.2, pz))
  glow.name = 'halo'
  g.add(glow)
  glow.onBeforeRender = (r, s, cam) => glow.quaternion.copy(cam.quaternion)
  const halo = new T.PointLight(LAMP, 900, 70, 2)
  halo.position.copy(V(px, ph + 3, pz))
  g.add(halo)

  // ---- Station: arrival seam, hub, courts, Sluice -----------------------------------------
  g = grp('0')
  // Feature: the rock seam under the brow, lit from floor level on its outer face.
  for (const x of [-4.25, 4.25]) rake(g, [x * 2.1, 0.25, 3.5], [x, 2.2, 7], 60, WARM, 0.6, 14)
  // Path: courts get a pool and a lamp; the main axis gets pools only.
  // The present plan has its own lamps, and park/light.mjs draws the pools under them.
  const old = !ctx.P?.streets
  if (old) {
    for (const [l, x, z] of D.clearings) if (l === '0') path(g, x, 0, z, 2.6, 10)
    for (const z of [3, 8.5]) path(g, 0, 0, z, 1.8)
  }
  // Paid exit: a warm pool at the lane mouth and one at the door, so the way out reads at night.
  if (old) {
    path(g, -17, 0, 3.2, 2.2, 8)
    path(g, -21, 0, 8.5, 1.6)
  }
  // Sluice: keep it the darkest public street. A green-gold side light on the hand,
  // pools along the dry grating every 5 m and nothing else.
  for (let z = 20; z <= 40; z += 5) path(g, -34, 0, z, 1.5)
  rake(g, [-38.5, 0.6, 24], [-33, 4.5, 27], 90, '#cdf26a', 0.55, 16)
  // Landmark: the spring, the brightest thing in the hall. Warm from below the boats,
  // tide-green from the village above, so the hull edges separate from the ring.
  const hub = new T.PointLight(LAMP, 70, 26, 2)
  hub.position.copy(V(0, 3.2, 28))
  g.add(hub)
  const vill = new T.PointLight(TIDE, 50, 22, 2)
  vill.position.copy(V(0, 15.5, 28))
  g.add(vill)

  // Work light, not show light: receiving, the cage and the drive-up bays stay evenly lit in
  // cool white for safe handling. Guests never see these rooms (guide §15).
  for (const [x, y, z, r] of [[-54, 7.2, 64, 24], [-50, 7.2, 75, 20], [-57, 4.6, 8, 16], [-57, 4.6, 19, 16], [-51, 4.6, 42, 18]]) {
    const w = new T.PointLight('#e4f2ff', r * r * 0.22, r * 1.6, 2)
    w.position.copy(V(x, y, z))
    g.add(w)
  }

  // Side light on the raised skull, the climb-in buggy and the rider.
  rake(g, [-10.2, 2.78, 61.3], [-7.4, 4.43, 63.9], 23, '#ffca88', 0.55, 7)
  rake(g, [33.54, 4.85, 76.1], [35.15, 1.1, 78.3], 42, '#95dfff', 0.54, 8)
  rake(g, [19.1, 4.65, 75.7], [17.3, 1.27, 74], 20, '#ffcda9', 0.45, 7)

  // ---- Grin theatre ------------------------------------------------------------------------
  g = grp('G')
  // Path: dim aisle pools, so the house reads as seats in the dark.
  for (let z = 61; z <= 72; z += 3.6) path(g, -21.9, 1.5, z, 1.1)
  // Feature for the show: a low front-of-house light from the footlight line onto
  // Mab's cheek and feet (colour review note), and a raking side light on Devoura's folds.
  rake(g, [-27.2, 5.96, 71.5], [-28.55, 4.96, 75.8], 47, '#ffd2ae', 0.33, 10)
  rake(g, [-29.6, 1.9, 72.6], [-28.6, 2.6, 75.9], 14, '#ffc8a8', 0.22, 7)
  rake(g, [-38.5, 1.9, 73.5], [-33.5, 3.4, 75.6], 24, '#ff9a6a', 0.34, 9)

  // ---- Loop and Attic --------------------------------------------------------------------
  g = grp('1')
  rake(g, [-15.78, 10.24, 7.14], [-17.8, 7.08, 7.8], 25, '#ffc994', 0.63, 6)
  rake(g, [-15.34, 10, 9.1], [-16.97, 8.8, 10.92], 12, '#ffde98', 0.55, 5)
  rake(g, [9, 10.72, 51.3], [10, 8.42, 54], 23, '#9fffd6', 0.61, 7)
  if (old) for (const [l, x, z] of D.clearings) if (l === '1') path(g, x, 6, z, 2.4, 8)
  // Windows: the canteen and dining edge glow toward the spring from across the void.
  if (old) for (let x = -12; x <= 18; x += 6) path(g, x, 6, 4.2, 1.6)
  g = grp('2')
  if (old) for (const [l, x, z] of D.clearings) if (l === '2') path(g, x, 12, z, 2.2, 8)
  // Landmark: moonlight through the orchard skylight, cool and from above, onto the boughs.
  rake(g, [29.5, 26, 38], [29.5, 12, 42], 220, TIDE, 0.36, 24)
}
