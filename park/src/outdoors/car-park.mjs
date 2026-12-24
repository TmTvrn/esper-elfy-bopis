// The car park and the road west of it: kerbs, hedges, the covered walk to the arch, row posts, planting and parked pods.
// Lamps, shelters, cart returns and the signs' lettering are in plan_out.py.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {onWay} from './garden-paths.mjs'
import {define, place, PI, sin, cos} from '../core/prop-kit.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
import {lawn} from './shore.mjs'
import {totems} from './hour-show.mjs'
import {randomAt2} from '../core/random.mjs'
import {outQuad, loftZ, carSection, hoverPad, insetLamp} from './car-parts.mjs'

const CORAL = '#ff7a70',
  LAGOON = '#39d8e6'

// a small hover pod for the bays the showpiece cars leave free; white body so each takes its own tint
define('pod_out', b => {
  const W = '#ffffff',
    W2 = '#e4e7f0',
    W3 = '#c5cad6',
    DARK = '#242038',
    SLATE = '#3b3656',
    TRIM = '#585374',
    GLASS = '#6fa2cc',
    SEAT = '#e6e0d6'

  // 1. Sculpted multi-panel body with non-flat V-keel belly, flared fenders & beltline crease
  const S = [
    carSection({z: -1.27, keelY: 0.44, rockerY: 0.48, fenderY: 0.56, beltY: 0.62, deckY: 0.64, wKeel: 0.24, wRocker: 0.44, wFender: 0.5, wBelt: 0.44, wDeck: 0.34}),
    carSection({z: -0.92, keelY: 0.34, rockerY: 0.41, fenderY: 0.58, beltY: 0.72, deckY: 0.76, wKeel: 0.42, wRocker: 0.72, wFender: 0.81, wBelt: 0.75, wDeck: 0.56}),
    carSection({z: -0.35, keelY: 0.3, rockerY: 0.38, fenderY: 0.58, beltY: 0.76, deckY: 0.78, wKeel: 0.46, wRocker: 0.76, wFender: 0.85, wBelt: 0.78, wDeck: 0.62}),
    carSection({z: 0.42, keelY: 0.3, rockerY: 0.38, fenderY: 0.58, beltY: 0.77, deckY: 0.79, wKeel: 0.46, wRocker: 0.76, wFender: 0.85, wBelt: 0.78, wDeck: 0.62}),
    carSection({z: 0.96, keelY: 0.36, rockerY: 0.43, fenderY: 0.6, beltY: 0.75, deckY: 0.78, wKeel: 0.4, wRocker: 0.68, wFender: 0.78, wBelt: 0.72, wDeck: 0.54}),
    carSection({z: 1.26, keelY: 0.46, rockerY: 0.5, fenderY: 0.6, beltY: 0.69, deckY: 0.71, wKeel: 0.26, wRocker: 0.48, wFender: 0.56, wBelt: 0.5, wDeck: 0.38}),
  ]
  loftZ(
    b,
    S,
    (seg, j) => {
      // j=0,10 belly keel; j=1,9 lower rocker; j=2,8 lower fender flank; j=3,7 beltline shoulder; j=4,6 upper deck lip; j=5 center deck
      if (j === 0 || j === 10) return DARK
      if (j === 1 || j === 9) return SLATE
      if (j === 2 || j === 8) return seg === 2 ? W3 : W2
      if (j === 3 || j === 7) return W
      if (j === 5 && seg === 2) return DARK // dark cockpit floor recess
      return W2
    },
    {
      capFront: {p: [0, 0.54, -1.3], c: SLATE},
      capRear: {p: [0, 0.6, 1.29], c: SLATE},
    },
  )

  // Front nose intake grille & chin splitter + rear fascia diffuser
  b.box(0.62, 0.11, 0.08, 0, 0.52, -1.26, {c: DARK})
  b.box(0.5, 0.03, 0.09, 0, 0.52, -1.27, {c: TRIM})
  b.box(0.76, 0.14, 0.06, 0, 0.63, 1.25, {c: DARK})

  // 2. Cabin: visible interior seats + dash + A/B/C pillars + translucent tinted glass + sculpted roof cap
  // Two sculpted seats inside the cabin (read clearly through the glass canopy!)
  for (const s of [-1, 1]) {
    b.box(0.32, 0.08, 0.34, s * 0.24, 0.76, 0.04, {c: SLATE})
    b.box(0.3, 0.28, 0.08, s * 0.24, 0.9, 0.19, {c: SEAT, rx: 0.2})
    b.box(0.18, 0.09, 0.06, s * 0.24, 1.07, 0.23, {c: W3, rx: 0.1})
  }
  b.box(0.92, 0.11, 0.24, 0, 0.81, -0.36, {c: DARK}) // dashboard cowl

  // Cabin window geometry (glass: true) + matching crisp A, B, C pillars
  const wb = [
    [-0.56, 0.77, -0.52],
    [0.56, 0.77, -0.52],
    [0.62, 0.78, 0.04],
    [0.54, 0.78, 0.6],
    [-0.54, 0.78, 0.6],
    [-0.62, 0.78, 0.04],
  ]
  const wt = [
    [-0.4, 1.13, -0.18],
    [0.4, 1.13, -0.18],
    [0.44, 1.15, 0.08],
    [0.39, 1.13, 0.44],
    [-0.39, 1.13, 0.44],
    [-0.44, 1.15, 0.08],
  ]
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6
    const mx = (wb[i][0] + wb[j][0] + wt[i][0] + wt[j][0]) * 0.25
    const mz = (wb[i][2] + wb[j][2] + wt[i][2] + wt[j][2]) * 0.25
    outQuad(b, wb[i], wb[j], wt[j], wt[i], [mx, 0.35, mz], GLASS, {glass: true})
    // Crisp dark A, B, C pillars along every corner
    b.bar([wb[i], wt[i]], 0.022, {c: DARK, n: 4, smooth: false})
  }
  // Sculpted painted roof cap with neat dorsal fin (no overhang over glass)
  b.box(0.84, 0.055, 0.66, 0, 1.16, 0.13, {c: W})
  b.box(0.72, 0.028, 0.56, 0, 1.195, 0.13, {c: W2})
  b.box(0.07, 0.038, 0.58, 0, 1.215, 0.15, {c: W})

  // 3. Recessed set-in front headlamps, rear taillamps, and swept rear aero fins
  for (const s of [-1, 1]) {
    insetLamp(b, s * 0.43, 0.6, -1.21, 0.25, 0.105, 0.1, DARK, OUT.glow, {ry: s * -0.34, dir: -1})
    insetLamp(b, s * 0.34, 0.64, 1.26, 0.24, 0.085, 0.06, DARK, OUT.coral, {dir: 1})
    // Sleek sculpted side rear fins
    b.slab([[-0.22, 0], [0.22, 0], [0.26, 0.24], [0.06, 0.22]], 0.045, s * 0.66, 0.76, 0.94, {c: W, ry: -PI / 2})
  }

  // 4. Four real hover pads with sculpted skirts, cyan thruster emitters & angled suspension struts
  for (const s of [-1, 1])
    for (const z of [-0.68, 0.66])
      hoverPad(b, s * 0.66, z, 0.255, {
        yBase: 0.18,
        dark: DARK,
        skirt: SLATE,
        shroud: TRIM,
        trim: W2,
        glow: OUT.cyan,
        attachX: s * 0.38,
        attachY: 0.44,
        n: 7,
        detail: false,
      })
})

// A comet painted across the drive lane, its orbit lines running on towards the arch; the wheel tracks have worn it.
function comet() {
  const X0 = -57,
    X1 = -13,
    Z0 = -28.95,
    Z1 = -23,
    K = 46,
    c = document.createElement('canvas')
  c.width = (X1 - X0) * K
  c.height = Math.round((Z1 - Z0) * K)
  const g = c.getContext('2d'),
    P = (x, z) => [(x - X0) * K, (Z1 - z) * K],
    HX = -21.5,
    HZ = -26
  const dot = (x, z, r, f) => {
    g.beginPath()
    g.arc(...P(x, z), r * K, 0, 7)
    g.fillStyle = f
    g.fill()
  }
  // the tail: ribbons widening towards the head
  for (const [dz, w, f, x0, bend] of [
    [1.25, 0.85, '#ff7a70', -52, 0.5],
    [0, 1.25, '#ffd257', -56, -0.4],
    [-1.3, 0.8, '#39d8e6', -50, -0.5],
    [0.62, 0.22, '#fff3d6', -46, 0.3],
    [-0.66, 0.22, '#fff3d6', -43, -0.2],
  ]) {
    g.beginPath()
    g.moveTo(...P(x0, HZ + dz * 1.5))
    g.bezierCurveTo(...P(x0 + 12, HZ + dz * 1.5 + bend), ...P(HX - 12, HZ + dz + w / 2), ...P(HX, HZ + dz + w / 2))
    g.lineTo(...P(HX, HZ + dz - w / 2))
    g.bezierCurveTo(...P(HX - 12, HZ + dz - w / 2), ...P(x0 + 12, HZ + dz * 1.5 + bend - 0.1), ...P(x0, HZ + dz * 1.5))
    g.fillStyle = f
    g.fill()
  }
  // orbit lines that sweep round the head and lead the eye on, up and east
  g.lineCap = 'round'
  for (const [rx, rz, tilt, a0, a1, f, w] of [
    [5.4, 2.3, 0.2, 0.5, 5.9, '#fff3d6', 0.14],
    [7.6, 2.7, 0.12, 1.1, 5.2, '#b48aff', 0.11],
    [3.7, 1.9, -0.25, 0, 6.29, '#fff3d6', 0.07],
  ]) {
    g.beginPath()
    g.ellipse(...P(HX, HZ), rx * K, rz * K, -tilt, a0, a1)
    g.strokeStyle = f
    g.lineWidth = w * K
    g.stroke()
  }
  for (const [z0, z1, x1] of [[-25, -23.35, -13.2], [-26.9, -25.2, -13.6]]) {
    g.beginPath()
    g.moveTo(...P(HX + 2.4, z0))
    g.quadraticCurveTo(...P(-16.5, z0), ...P(x1, z1))
    g.strokeStyle = '#ffd257'
    g.lineWidth = 0.16 * K
    g.stroke()
    g.beginPath()
    const [ex, ey] = P(x1, z1)
    g.moveTo(ex + 0.35 * K, ey - 0.3 * K)
    g.lineTo(ex - 0.4 * K, ey - 0.12 * K)
    g.lineTo(ex - 0.05 * K, ey + 0.4 * K)
    g.fillStyle = '#ffd257'
    g.fill()
  }
  {
    const [u, v] = P(HX, HZ),
      [fu, fv] = P(HX + 0.9, HZ + 0.3),
      gl = g.createRadialGradient(fu, fv, 0, u, v, 2.05 * K)
    gl.addColorStop(0, '#ffffff')
    gl.addColorStop(0.3, '#fff3d6')
    gl.addColorStop(0.62, '#ffd257')
    gl.addColorStop(1, '#ff7a70')
    dot(HX, HZ, 2.05, gl)
  }
  for (let i = 0; i < 70; i++) {
    const x = X0 + 1 + randomAt2(i, 1) * 42,
      z = Z0 + 0.3 + randomAt2(i, 2) * 5.3,
      r = 0.05 + randomAt2(i, 3) * 0.12,
      [u, v] = P(x, z)
    g.fillStyle = i % 3 ? '#fff3d6' : '#8ff6fa'
    g.beginPath()
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4,
        q = (k % 2 ? 0.35 : 1.6) * r * K
      g.lineTo(u + cos(a) * q, v + sin(a) * q)
    }
    g.fill()
  }
  // wear: two wheel tracks and a scatter of grit
  g.globalCompositeOperation = 'destination-out'
  for (const z of [-24.35, -27.45]) {
    const [, v] = P(0, z),
      gr = g.createLinearGradient(0, v - 0.55 * K, 0, v + 0.55 * K)
    gr.addColorStop(0, 'rgba(0,0,0,0)')
    gr.addColorStop(0.5, 'rgba(0,0,0,.62)')
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr
    g.fillRect(0, v - 0.55 * K, c.width, 1.1 * K)
  }
  for (let i = 0; i < 6000; i++) {
    g.fillStyle = `rgba(0,0,0,${0.2 + randomAt2(i, 9) * 0.6})`
    const s = 0.6 + randomAt2(i, 7) * 1.8
    g.fillRect(randomAt2(i, 4) * c.width, randomAt2(i, 5) * c.height, s * 1.6, s)
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const m = new T.Mesh(
    new T.PlaneGeometry(X1 - X0, Z1 - Z0).rotateX(-PI / 2),
    new T.MeshStandardMaterial({
      map,
      roughness: 0.8,
      metalness: 0,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  )
  m.position.set((X0 + X1) / 2, 0.004, -(Z0 + Z1) / 2)
  m.name = 'Comet paint'
  m.userData.plan = m.userData.settled = true
  ctx.group('Site').add(m)
}

export function buildCarPark() {
  const {box, beam, put, group} = ctx
  group('Site')
  const slab = (x0, x1, z0, z1, y0, y1, c, lit = false) =>
    box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, c, 0, 0, 0, lit)

  // ---- parked pods (stalls the other cars leave free) ----
  const paints = ['#ff8f7a', '#7fd8d0', '#ffd27a', '#b9a0f0', '#f6ead6', '#8fc4ff', '#ff9ac4', '#a8dc7a']
  for (const n of [2, 3, 5, 11, 12, 14, 15, 20, 21, 23, 24, 26, 27, 29, 30]) {
    const [x, X, z, Z] = ctx.D.stalls['G' + String(n).padStart(2, '0')]
    place(
      'pod_out',
      'out',
      (x + X) / 2 + (randomAt2(n) - 0.5) * 0.2,
      0,
      (z + Z) / 2 + (randomAt2(n, 2) - 0.5) * 0.3,
      randomAt2(n, 3) > 0.5 ? 0 : PI,
      1,
      paints[Math.floor(randomAt2(n, 4) * paints.length)],
    )
  }

  // ---- kerbs and hedges behind the two rows, each row with its colour ----
  const row = (z, hz, c, east) => {
    for (let x = -57; x < east; x += 2.02)
      if (!onWay(x, z, null, 2.1)) {
        place('kerb', 'out', x, 0, z, 0, 1)
        slab(x - 0.98, x + 0.98, z - 0.17, z + 0.17, 0.165, 0.19, c)
      }
    for (let x = -56, i = 0; x < east - 1; x += 2.04, i++)
      if (onWay(x, hz, null, 2.1)) continue
      else if (i % 5 !== 4) place('hedge', 'out', x, 0, hz, 0, 1, i % 2 ? '#ffffff' : '#e8ffe8')
      else {
        place('shrub_a', 'out', x, 0, hz, i, 0.8)
        place('tuft', 'out', x + 0.7, 0, hz, i, 1.5)
      }
  }
  row(-14.8, -14.15, LAGOON, -19.5)
  row(-35.2, -35.85, CORAL, -18) // the north row stops short of the paved way in
  const tops = [],
    ties = []
  // row posts at both ends and at the crossing: the name stands on them (plan signs), the colour is seen from afar
  for (const [z, c, xs] of [[-35.05, CORAL, [-57.2, -37.9, -17.6]], [-14.95, LAGOON, [-57.2, -37.9, -20.2]]])
    for (const x of xs) {
      beam([x, 0, z], [x, 3.5, z], 0.13, '#343253')
      box(x, 0.12, z, 0.44, 0.24, 0.44, c)
      for (const y of [2.02, 2.16]) box(x, y, z, 0.3, 0.07, 0.3, c)
      tops.push([x, 3.68, z])
      ties.push(c)
      beam([x, 3.66, z], [x + 0.45, 4.5, z], 0.012, '#f6ead6')
    }

  totems(tops, ties)
  comet()

  // ---- the covered walk: along the guest walk, past the bend, to the arch ----
  const teal = '#1a9196',
    gold = '#f0bd55'
  const canopy = (ax, az, bx, bz, out) => {
    const len = Math.hypot(bx - ax, bz - az),
      u = (bx - ax) / len,
      v = (bz - az) / len,
      n = Math.max(1, Math.round(len / 3.4)),
      a = Math.atan2(v, u),
      nx = -v,
      nz = u
    const at = (t, o) => [ax + u * t + nx * o, az + v * t + nz * o]
    for (let i = 0; i <= n; i++) {
      const [x, z] = at((i * len) / n, out)
      beam([x, 0, z], [x, 2.95, z], 0.13, teal)
      box(x, 0.1, z, 0.34, 0.2, 0.34, '#6d4a7a')
      box(x, 2.9, z, 0.22, 0.1, 0.22, gold)
      const q = at((i * len) / n, -0.55)
      beam([x, 2.35, z], [(x + q[0]) / 2, 2.93, (z + q[1]) / 2], 0.08, gold)
      beam([x, 3.02, z], [q[0], 2.9, q[1]], 0.09, gold)
      put('stone', x, 3.14, z, 0.2, 0.28, 0.2, '#ffe39a', 0, 0, 0, true)
    }
    for (let i = 0; i < n; i++) {
      const L = len / n,
        [x, z] = at((i + 0.5) * L, 0)
      // a shallow folded roof in alternating sea and cream
      for (const s of [-1, 1]) {
        const [px, pz] = at((i + 0.5) * L, s * 0.52)
        box(px, 3.04, pz, L + 0.04, 0.07, 1.08, i % 2 ? '#f3d9a4' : teal, 0, a, 0)
        const [ex, ez] = at((i + 0.5) * L, s * 1.05)
        box(ex, 3.0, ez, L + 0.04, 0.12, 0.08, gold, 0, a, 0)
      }
      box(x, 3.1, z, L + 0.05, 0.08, 0.16, gold, 0, a, 0)
      box(x, 2.97, z, L * 0.55, 0.03, 0.14, '#fff1c4', 0, a, 0, true)
      for (let k = 0; k < 6; k++) {
        const [px, pz] = at(i * L + ((k + 0.5) * L) / 6, -1.07)
        box(px, 2.86, pz, 0.3, 0.18, 0.03, k % 2 ? '#ff7a70' : '#f3d9a4', 0, a, 0)
      }
    }
  }
  canopy(-30, -22.15, -16, -22.15, 0.95)
  canopy(-16, -22.15, -13.4, -19.55, 0.9)
  canopy(-13.4, -19.55, -8.4, -19.55, 0.95)

  // ---- the verge south of the lot: the old planter line, in living greens ----
  for (let j = 0; j < 13; j++) {
    const x = -27 - j * 2.5,
      z = -38.3 - 0.51 * cos(j * 3),
      y = Math.max(0, lawn(x, z))
    if (onWay(x, z, null, 2.7)) continue
    place(['shrub_b', 'shrub_a', 'shrub_a'][j % 3], 'out', x, y - 0.05, z, j * 2.1, 1.05 + randomAt2(j) * 0.35)
    for (let k = 0; k < 3; k++)
      place('tuft', 'out', x + cos(k * 2.1 + j) * 1.05, y, z + sin(k * 2.1 + j) * 0.75, j + k, 1.3 + randomAt2(j, k) * 0.5)
    for (const k of [0, 1]) {
      const px = x + (k ? 0.45 : -0.35),
        pz = z + (k ? -0.2 : 0.35),
        top = y + 1.05 + randomAt2(j, k + 5) * 0.4
      beam([px, y, pz], [px, top, pz], 0.025, OUT.moss)
      put('stone', px, top + 0.06, pz, 0.1, 0.15, 0.1, '#ff8f6e', 0, 0, 0, true)
    }
    if (j % 4 === 3) place('otree_e', 'out', x, y - 0.05, z - 1.3, j, 0.8 + randomAt2(j, 7) * 0.15)
  }
  for (const [x, z, s, n] of [[-61.5, -39.2, 0.8, 'otree_c'], [-68.5, -39.6, 0.7, 'otree_e']])
    place(n, 'out', x, Math.max(0, lawn(x, z)) - 0.05, z, x, s)

  // ---- the road west: kerbs both sides, and trees behind them ----
  for (const z of [-29.15, -20.85]) for (let x = -149; x < -61; x += 2.02) box(x, 0.09, z, 1.96, 0.18, 0.32, '#a89ac0') // plain stones: the road is seen in passing
  for (let x = -146, i = 0; x < -64; x += 13, i++)
    for (const [z, d] of [[-31.6, 0], [-18.2, 4.5]]) {
      const px = x + d,
        y = Math.max(0, lawn(px, z))
      place(i % 2 ? 'otree_e' : 'otree_c', 'out', px, y - 0.05, z, i * 1.7 + d, 0.55 + randomAt2(px, z) * 0.25)
      place('tuft', 'out', px + 0.9, y, z + 0.5, i, 1.6)
    }
}
