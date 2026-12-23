// Shared drawing helpers of the Listening Room sound garden: painted plates, lathed shapes, baked colour batches, shells and headphones.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import {turnY, turnX} from '../../core/quaternions.mjs'
import {turnedFrame} from '../../props/turned-frame.mjs'
import {colorTexture} from '../../core/textures.mjs'
const PI = Math.PI
const imgLoader = new T.TextureLoader(),
  imgTexs = new Map(),
  imgMats = new Map()

function imgMat(url, side = T.FrontSide) {
  const k = url + side
  if (!imgMats.has(k)) imgMats.set(k, new T.MeshBasicMaterial({map: colorTexture(url), transparent: true, alphaTest: 0.02, side}))
  return imgMats.get(k)
}

export function listeningRoomKit() {
  const {put, sign, group, tube, beam} = ctx
  const frame = turnedFrame(put)

  // =====================================================================================================
  // LISTENING ROOM (L2, level 1): a small alien SOUND GARDEN in a warm, rebuilt room.
  // Floor finish y 6.08. Room x -19..-7, z 60..80, ceiling y 9.2. The front (open) side is south, z 60; the west screen (x -19) is the Grin Theatre wall.
  // Aisles of at least 1.2 m kept round every solid. All sound is local: headphones in the shells, a felt wall on the Grin side, no speaker faces west.
  //   Front   : three ribbed listening shells with headphones (z 61.6 to 62.95), a walnut soffit with a string of warm bulbs over the threshold.
  //   Path    : seven flush bloom pads (the old Noise Parade keys) wind from the front glass up the west side to the Taffy Circuit pod.
  //   Centre  : Pulse Garden room landmark at (-14.0, 66.4), 2.75 m tall, on a round rug under a warm medallion.
  //   Stations: Rift Echo Drums (-10.5, 65.0), Echo Mix (-9.7, 70.0), Taffy Circuit Pixel Pod (-16.4, 76.8), each beside its shelf run.
  //   Walls   : felt fins on the Grin wall, a small Glowcurl wheel echo on the north wall.
  // =====================================================================================================
  const G1 = group('sound1')
  const Y1 = 6,
    FL = Y1 + 0.08
  const tau = PI * 2

  const LIME = '#b6ff1f',
    AMETH = '#b050ff',
    COB = '#2a6bff',
    TAN = '#ff8a1f',
    PINK = '#ff5fb8',
    YEL = '#ffd43a',
    AQUA = '#47e4ff',
    VIO = '#b88aff',
    CORAL = '#ff6a52'
  // A flat painted plane in this room (canvas texture, cached by key). ang 0 faces south, like sign().
  const mats = new Map()
  function plate(x, y, z, w, h, ang, key, paint) {
    if (!mats.has(key)) {
      const cw = 512,
        ch = Math.max(64, Math.round((512 * h) / w))
      const cv = document.createElement('canvas')
      cv.width = cw
      cv.height = ch
      paint(cv.getContext('2d'), cw, ch)
      const t = new T.CanvasTexture(cv)
      t.colorSpace = T.SRGBColorSpace
      t.anisotropy = 4
      mats.set(key, new T.MeshBasicMaterial({map: t, side: T.DoubleSide, transparent: true, alphaTest: 0.04}))
    }
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mats.get(key))
    m.position.copy(V(x, y, z))
    m.rotation.y = ang
    G1.add(m)
  }
  // Letters pressed into stone: dark ink with a thin line of light spilling from the lower edge.
  const carved = (str, bg, ink, glow) => (a, cw, ch) => {
    if (bg) {
      a.fillStyle = bg
      a.fillRect(0, 0, cw, ch)
    }
    a.font = `900 ${Math.round(ch * 0.78)}px sans-serif`
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    a.fillStyle = glow
    a.fillText(str, cw / 2 + 5, ch / 2 + 9, cw * 0.9)
    a.fillStyle = ink
    a.fillText(str, cw / 2, ch / 2 + 2, cw * 0.9)
  }
  // An orbiting spiral drawn on canvas (Echo Mix badge): cobalt on the outside, tangerine at the heart, three ping rings.
  function spiralInk(a, cx, cy, R, lw) {
    const g = a.createLinearGradient(cx - R, cy - R, cx + R, cy + R)
    g.addColorStop(0, '#2a6bff')
    g.addColorStop(1, '#ff8a1f')
    a.strokeStyle = g
    a.lineCap = 'round'
    a.lineJoin = 'round'
    a.lineWidth = lw
    a.beginPath()
    for (let t = 0; t <= 4.2 * PI; t += 0.12) {
      const r = R * Math.exp(-0.17 * t),
        x = cx + r * Math.cos(t),
        y = cy + r * Math.sin(t)
      t ? a.lineTo(x, y) : a.moveTo(x, y)
    }
    a.stroke()
    a.lineWidth = lw * 0.35
    a.strokeStyle = '#2ce6ff'
    for (const k of [1.25, 1.5, 1.75]) {
      a.globalAlpha = 1.45 - k * 0.6
      a.beginPath()
      a.arc(cx, cy, R * k, -0.9, 0.5)
      a.stroke()
    }
    a.globalAlpha = 1
  }
  // A palm-sized spiral shell (Echo Mix device, the snap-on echo add-on) in a face plane pl, centre (a0,b0), out at c0, size S (1 = 0.40 m across).
  // Pearl chambers wind into one silver dial; a light pipe follows the whorl, cobalt outside and tangerine inside.
  function spiralShell(pl, a0, b0, c0, S) {
    const pt = th => {
      const r = 0.2 * S * Math.exp(-0.19 * th)
      return [a0 + r * cos(th), b0 + r * sin(th), 0.3 * r + 0.012 * S]
    }
    for (let i = 0; i < 12; i++) {
      const [x, y, s] = pt(0.2 + i * 0.72)
      pl.p('seed', x, y, c0, s, s, s * 0.8, i % 3 === 2 ? '#ead3b2' : i % 3 === 1 ? '#e3d0f0' : '#f8eee0')
    }
    const run = (t0, t1, col) => {
      const P = []
      for (let th = t0; th <= t1; th += 0.3) {
        const [x, y, s] = pt(th)
        P.push(pl.P(x, y, c0 + s * 0.8))
      }
      tube(P, 0.011 * S + 0.004, col, true, true)
    }
    run(0.2, 4.3, COB)
    run(4.2, 8.2, TAN)
    pl.p('post', a0, b0, c0 + 0.045 * S, 0.06 * S, 0.035 * S, 0.06 * S, '#c6ccd4', 0, false, PI / 2)
    pl.p('post', a0, b0, c0 + 0.07 * S, 0.04 * S, 0.012 * S, 0.04 * S, '#8a929c', 0, false, PI / 2)
    pl.p('band', a0, b0, c0 + 0.02 * S, 0.085 * S, 0.085 * S, 0.4 * S, COB, 0, true)
  }

  // All of the felt, brass, inlaid lights and wood share one baked colour batch.
  // Positions stay in plan coordinates until emission, like the other room fittings.
  const GX = -14,
    GZ = 66.4
  const baked = [],
    lightWash = [],
    dyes = new Map()
  const tint = (hex, gain = 1, alpha = 1) => {
    if (!dyes.has(hex)) dyes.set(hex, new T.Color(hex))
    const c = dyes.get(hex)
    return [c.r * gain, c.g * gain, c.b * gain, alpha]
  }
  const pt = (p, c, k = 1, a = 1) => [...p, ...tint(c, k, a)]
  function face(a, b, c, d) {
    const batch = a[6] * b[6] * c[6] * (d ? d[6] : 1) < 1 ? lightWash : baked
    batch.push(a, b, c)
    if (d) batch.push(a, c, d)
  }
  function join(A, B, wrap = true) {
    for (let i = 0; i < A.length - (wrap ? 0 : 1); i++) {
      const j = (i + 1) % A.length
      face(A[i], A[j], B[j], B[i])
    }
  }
  const radial = (x, y, z, r, a) => [x + r * cos(a), y, z + r * sin(a)]
  // Turn a profile about Y. A fourth column adds alternating flutes.
  function turned(x, y, z, n, profile, angle = 0) {
    for (let i = 0; i < n; i++) {
      const a = angle + (i * tau) / n,
        b = a + tau / n
      const k = 0.78 + 0.19 * cos(a + 2) + 0.12 * cos(3 * a + 0.5) + (i % 2 ? 0.06 : -0.04)
      const row = ([r, h, c, e = 0], t, s) => pt(radial(x, y + h, z, r + e * s, t), c, k)
      for (let j = 1; j < profile.length; j++) {
        const p = profile[j - 1],
          q = profile[j]
        const A = row(p, a, i % 2),
          B = row(p, b, 1 - (i % 2)),
          C = row(q, b, 1 - (i % 2)),
          D = row(q, a, i % 2)
        if (!p[0]) face(A, C, D)
        else if (!q[0]) face(A, B, C)
        else face(A, B, C, D)
      }
    }
  }
  // A thin faceted sweep with metallic highlight on one side. Parallel transport
  // keeps the edge continuous as the wire bends past horizontal.
  function wire(path, r, colors) {
    let side = new T.Vector3(0, 0, 1),
      prev
    const pts = path.map(p => new T.Vector3(...p))
    for (let i = 0; i < pts.length; i++) {
      const axis = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize()
      if (Math.abs(side.dot(axis)) > 0.99) side.set(1, 0, 0)
      const up = new T.Vector3().crossVectors(axis, side).normalize()
      side.crossVectors(up, axis).normalize()
      const ring = colors.map((c, j) => {
        const a = (tau * j) / colors.length
        return pt(pts[i].clone().addScaledVector(side, r * cos(a)).addScaledVector(up, r * sin(a)).toArray(), c)
      })
      if (prev) join(prev, ring)
      prev = ring
    }
  }
  const gold = ['#ac5425', '#ffb533', '#fff3a9', '#ffbc47', '#753323']
  const silver = ['#745161', '#cebfc7', '#fffbe2', '#dca684', '#67495c']
  function pool(x, y, z, rx, rz, col, alpha, n = 14) {
    const edge = i => pt([x + rx * cos((i * tau) / n), y, z + rz * sin((i * tau) / n)], col, 1, 0)
    for (let i = 0; i < n; i++) face(pt([x, y, z], col, 1, alpha), edge(i), edge(i + 1))
  }
  // Staggered plank ends, narrow bevels and low contrast grain. The aisle's
  // rosette light pools are flat alpha fades, with no extra lamps or textures.
  const WOOD = ['#b97450', '#b76546', '#d78b57', '#be7450', '#ca8054']
  // Echo Pulse. Cut profiles in the local face plane, including countersunk
  // speaker cones and radial highlights. All use the room's two colour batches.
  const inkPulse = '#211132',
    brassPulse = '#ffad47',
    ivoryPulse = '#fff3cf'
  const sequence = (n, fn) => Array.from({length: n}, (_, i) => fn(i, (tau * i) / n))
  function press(P, x, y, N, rows) {
    let prev
    for (const [r, z, c] of rows) {
      const ring = sequence(N, (i, a) =>
        pt(P(x + r * cos(a), y + r * sin(a), z), typeof c === 'string' ? c : c[i % c.length], 0.83 + 0.17 * sin(a + 0.5)),
      )
      if (prev)
        for (let i = 0; i < N; i++) {
          const j = (i + 1) % N
          if (r) face(prev[i], prev[j], ring[j], ring[i])
          else face(prev[i], prev[j], ring[i])
        }
      prev = ring
    }
  }
  function enamel(P, poly, back, front, c, edge) {
    const a = poly.map(([x, y]) => pt(P(x, y, back), inkPulse))
    const b = poly.map(([x, y]) => pt(P(x, y, front - 0.013), edge))
    const d = poly.map(([x, y]) => pt(P(0.95 * x, 0.95 * y, front), c, 0.84 + 0.58 * y))
    join(a, b)
    join(b, d)
    for (let i = 1; i < a.length - 1; i++) {
      face(a[0], a[i], a[i + 1])
      face(d[0], d[i], d[i + 1])
    }
  }
  // A great ribbed shell seen from below, a little bell at its lip. The approved drum
  // share the same headband silhouette and cup profile at different scales.
  const phones = [
    ['#65fed3', '#ff4a39', '#ffbf72', '#714951'],
    ['#3844a4', '#263db2', '#ffe95b', '#23365c'],
    ['#ffa668', '#ff6c9d', '#fff6d9', '#ab315e'],
    ['#ccfc43', '#c7eb27', '#faffb4', '#443655'],
    ['#ff9122', '#f65519', '#ffe258', '#29182c'],
    ['#f0f6ff', '#3855ed', '#fffbee', '#292255'],
  ]
  function headSet(origin, id, k, relief = false) {
    const [band, cup, glint, pad] = phones[id]
    const P = (x, y, z) => origin(x * k, y * k * (id === 3 ? 0.71 : 1), z * k * (relief ? 0.21 : 1))
    const arch = (v, r) =>
      sequence(relief ? 7 : 11, i => {
        const a = (PI * i) / (relief ? 6 : 10)
        return P(0.128 * cos(a), 0.045 + r * sin(a), v)
      })
    wire(arch(0, 0.266), k * 0.017, [pad, band, ivoryPulse, band])
    if (id === 0 && !relief) wire(arch(-0.048, 0.251), 0.011 * k, [band, '#e7fff7', band, '#249d8b'])
    for (const side of [-1, 1]) {
      const x = side * 0.112
      wire([P(x, 0.011, 0), P(side * 0.129, 0.066, 0), P(side * 0.119, 0.132, 0)], k * 0.014, [cup, glint, band, pad])
      if (id === 2 && !relief)
        for (let j = 0; j < 3; j++) wire([P(x - 0.013, 0.083 + j * 0.022, 0.01), P(x + 0.025, 0.083 + j * 0.022, 0.01)], k * 0.007, gold)
      const shell = relief
        ? [[0.078, -0.012, pad], [0.068, 0.052, cup], [0, 0.07, glint]]
        : [
            [0.055, -0.064, pad],
            [0.079, -0.022, pad],
            [0.082, 0.016, cup],
            [0.073, 0.06, glint],
            [0.07, 0.064, cup],
            [0.044, 0.073, cup],
            [0, 0.078, pad],
          ]
      press(P, x, 0, relief ? 7 : 10, shell)
      if (!relief)
        press(P, x, 0, 8, [[0.055, -0.064, pad], [0.041, -0.071, '#312442'], [0, -0.047, inkPulse]])
      if (!relief && id < 2) {
        for (let i = 0; i < 10; i++) {
          const a = (tau * i) / 10,
            r = id === 1 && i % 2 === 0 ? 0.091 : 0.064
          const v = (a, r, c) => pt(P(x + r * cos(a), r * sin(a), 0.087 - 0.18 * r), c)
          face(v(a, 0.008, glint), v(a + 0.16, r, glint), v(a + 0.53, r, id ? COB : '#c81f30'))
        }
      } else if (!relief && id === 2) {
        wire(
          sequence(15, i => P(x + 0.004 * i * cos(i * 0.74), 0.004 * i * sin(i * 0.74), 0.082)),
          0.005 * k,
          [glint, ivoryPulse, glint],
        )
      } else if (!relief)
        press(P, x, 0, 8, [[0.042, 0.078, glint], [0.03, 0.082, cup], [0, 0.086, band]])
    }
  }
  // Recessed cubbies under the display tops, with a short run of
  // staggered cartons and a folded two-colour groove wrapping the front and west side cheek.
  function sampleShelf(f, W, H, D) {
    pool(...f.at(0, 0.102, D * 0.52), W * 0.76, 0.45, '#ff7c2a', 0.53)
    for (const side of [-1, 1]) {
      f.part('box', 0, H - 0.017, side * D * 0.502, W + 0.014, 0.029, 0.019, '#ffe6b9')
      f.part('box', 0, 0.146, side * D * 0.52, W + 0.024, 0.014, 0.012, '#ffac82', 0, 0, true)
      f.part('box', side * 0.5 * W, 0.149, 0, 0.03, 0.026, D + 0.04, '#ffa169')
    }
    const v = D / 2
    f.part('box', 0, H / 2, -0.138, W, H, D - 0.276, '#ded3e5')
    f.part('box', 0, 0.055, 0, W + 0.046, 0.11, D + 0.032, '#6c557e')
    f.part('box', 0, 0.128, 0, W + 0.028, 0.12, D + 0.017, '#9d8ea9')
    f.part('box', 0, 0.196, 0, W + 0.012, 0.042, D, '#ffe1c5')
    f.part('box', 0, H - 0.094, 0, W, 0.188, D, '#eee1ed')
    f.part('box', 0, H - 0.184, v - 0.14, W - 0.26, 0.014, 0.024, '#ffe4a2', 0, 0, true)
    for (const s of [-1, 1]) f.part('box', s * (W * 0.5 - 0.063), H / 2, v - 0.141, 0.126, H - 0.01, 0.282, '#f5dfd1')
    f.part('box', 0, H * 0.5, v - 0.269, W - 0.178, H - 0.255, 0.012, '#3c264c')
    for (let i = 0; i < 3; i++) {
      const u = (i - 1) * W * 0.209,
        w = W * 0.192,
        h = (H - 0.42) * [0.66, 0.87, 0.74][i],
        depth = v - 0.104 - 0.017 * i
      f.part('box', u, 0.219 + h / 2, depth, w, h, 0.143, ['#f59939', '#485598', '#8a4185'][i])
      f.part('box', u, 0.217 + h, depth, w + 0.006, 0.024, 0.148, ['#ffcf78', '#7cb2ff', '#f292cf'][i])
      for (let j = -1; j <= 1; j++)
        f.part('box', u + j * w * 0.185, 0.224 + h / 2, depth + 0.074, w * 0.075, h * (j ? 0.24 : 0.49), 0.007, '#ffd472', 0, 0, true)
    }
    for (const [i, c] of [TAN, COB].entries()) {
      const path = [[-0.5, 0.41], [-0.39, 0.32], [-0.34, 0.32], [-0.26, 0.12], [-0.15, 0.076], [0.48, 0.074]]
      const line = shift => path.map(([u, d]) => pt(f.at(u * W, H - d * H - shift, v + 0.004 + i * 0.001), c))
      join(line(i * 0.051), line(i * 0.051 + 0.047), false)
      // Wrap the bold tangerine & cobalt acoustic wave groove seamlessly onto the camera-facing west cheek
      const spath = [[1, 0.41], [0.62, 0.48], [0.3, 0.28], [-0.1, 0.28], [-0.55, 0.46], [-0.95, 0.36]]
      const sline = shift => spath.map(([sv, d]) => pt(f.at(-W * 0.5 - 0.005 - i * 0.001, H - d * H - shift, sv * v), c))
      join(sline(i * 0.051), sline(i * 0.051 + 0.047), false)
    }
  }
  // ECHO MIX (Studio #65, redrawn): keep the charcoal hanging card, the blister and the sound-wave shoulder. The device is now a palm-sized spiral
  // shell with one dial that snaps onto RIFT and the Pixel Pod. The old dial badge, three bars, meter and lead are gone.
  // ribbons with waveform pulses and three touch centres. Shown in its TAP state: rings of light lift off the teal touch centre (static).
  //   Station at (-10.9, 76.8), facing south, mirrored from the Taffy pod. Plinth 1.8 x 1.0 m (x -11.8..-10.0, z 76.3..77.3), top y 6.37.
  //   Head 0.94 m across (about 2.3x), tilted back 29 degrees to face a cart. 1.25 m to the run L2/W (z 79.05); open on the other three sides.
  // Effects dial: #283's slim device (knurled dial, bars, power ring, cable, hanging blister card) kept whole in its own small display beside Echo Mix.
  //   The Fix & Flow wordmark and scene are gone; the card carries the Echo Mix spiral badge and "Effects Dial". Plinth (-8.2, 70.0), 0.53 m east of Echo Mix, 0.55 m from the east wall.
  // =====================================================================================================
  const PAL8 = ['#ff5a4a', '#ff9a2a', '#ffd43a', '#9be82a', '#2ee6c8', '#2a8bff', '#7a4dff', '#ff4fb8']
  // A tilted painted plane on a frame plane pl (tilt as in frame.plane), centre (a,b) at c, size w x h, optionally ignoring depth writes for overlays.
  function tplate(f, pl, tilt, a, b, c, w, h, key, paint) {
    if (!mats.has(key)) {
      const cw = 512,
        ch = Math.max(64, Math.round((512 * h) / w))
      const cv = document.createElement('canvas')
      cv.width = cw
      cv.height = ch
      paint(cv.getContext('2d'), cw, ch)
      const t = new T.CanvasTexture(cv)
      t.colorSpace = T.SRGBColorSpace
      t.anisotropy = 4
      mats.set(key, new T.MeshBasicMaterial({map: t, side: T.DoubleSide, transparent: true, alphaTest: 0.04}))
    }
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mats.get(key))
    m.position.copy(V(...pl.P(a, b, c)))
    m.quaternion.copy(turnY(f.ry).multiply(turnX(tilt)))
    G1.add(m)
  }
  // The far side of a display card, seen from Cast Parade: a framed felt board with ringed discs, hooks and coiled leads. P takes across, up, out.
  function cardBack(put3, P, at, w, h0, h1, kind) {
    const h = h1 - h0,
      m = (h0 + h1) / 2,
      felt = kind ? '#12666c' : '#7a1f63',
      edge = kind ? '#ff8a3c' : '#ffb533'
    put3('box', 0, m, 0.006, w - 0.03, h - 0.02, 0.012, felt)
    for (const s of [-1, 1]) {
      put3('box', s * (w / 2 - 0.02), m, 0.018, 0.05, h + 0.03, 0.034, edge)
      put3('box', 0, s > 0 ? h1 : h0, 0.018, w + 0.02, 0.05, 0.034, edge)
      for (const q of [0, 1]) put3('seed', s * (w / 2 - 0.02), q ? h1 : h0, 0.03, 0.042, 0.042, 0.04, '#c9862f')
    }
    for (let i = 0; i < 11; i++) {
      const q = w / 11,
        t = [0.04, 0.1, 0.05, 0.14, 0.08, 0.03, 0.09, 0.15, 0.06, 0.11, 0.04][10 - i]
      put3('box', -w / 2 + q * (i + 0.5), h1 + 0.02 + t / 2, 0.012, q - 0.012, t, 0.02, [felt, edge][i % 2])
    }
    for (let i = 1; i < 5; i++) put3('box', -w / 2 + (w * i) / 5, m, 0.014, 0.008, h - 0.06, 0.006, kind ? '#0c4a55' : '#5a1450')
    // small hand drums seen from above: a colored rim, a pale skin, a dab of paint and five pegs
    const disc = (x, y, r, c) => {
      press(P, x, y, 16, [
        [r, 0.014, c],
        [r, 0.04, c],
        [r * 0.88, 0.044, '#fff0c0'],
        [r * 0.86, 0.036, '#ffe9c4'],
        [r * 0.5, 0.037, '#fff6e0'],
        [r * 0.3, 0.038, c],
        [0, 0.04, '#fff0c0'],
      ])
      for (let i = 0; i < 5; i++)
        put3('seed', x + r * 0.97 * cos(i * 1.257), y + r * 0.97 * sin(i * 1.257), 0.036, 0.018, 0.018, 0.018, '#fff0c0')
    }
    const coil = (x, y, c) => {
      put3('post', x, y + 0.075, 0.035, 0.022, 0.07, 0.022, '#e2a23c', PI / 2)
      wire(
        sequence(22, i =>
          P(x + (0.055 + 0.004 * (i % 3)) * sin(i * 0.86), y + 0.02 + (0.07 + 0.002 * i) * cos(i * 0.86), 0.024 + 0.0016 * i),
        ),
        0.009,
        c,
      )
    }
    if (kind) {
      disc(-0.19, m + 0.16, 0.13, '#ff4f9a')
      coil(0.02, m + 0.2, ['#d6ff38', '#ffffc2', '#5fae2a'])
      coil(0.22, m + 0.2, ['#ff8a3c', '#ffe0a0', '#c4501c'])
      coil(-0.24, m - 0.17, ['#29d6ff', '#c4ffff', '#1548ce'])
    } else {
      disc(-0.33, m + 0.2, 0.15, '#28d6c8')
      disc(0, m + 0.24, 0.17, '#ff9a2a')
      disc(0.33, m + 0.2, 0.15, '#b06cff')
      coil(-0.38, m - 0.2, ['#29d6ff', '#c4ffff', '#1548ce'])
      coil(0.38, m - 0.2, ['#d6ff38', '#ffffc2', '#5fae2a'])
    }
    put3('post', kind ? 0.12 : 0, m - 0.02, 0.045, 0.026, 0.09, 0.026, '#e2a23c', PI / 2)
    headSet((x, y, z) => at((kind ? 0.12 : 0) + x, m - 0.2 + y, 0.07 + z), kind ? 5 : 4, 0.92)
    for (let i = 0; i < (kind ? 7 : 10); i++) {
      const n = kind ? 7 : 10,
        x = ((i + 0.5 - n / 2) * (w - 0.12)) / n,
        b = 0.05 + 0.045 * (1 + sin(i * 1.9))
      put3('box', x, h0 + 0.06 + b / 2, 0.022, 0.034, b, 0.012, [PINK, YEL, AQUA, LIME][i % 4], 0, true)
    }
  }
  // Translucent ring of light on a frame plane: torus in the plane's XY, lifted by c.
  function lightRing(f, pl, tilt, a, b, c, rad, tube, col, op) {
    const m = new T.Mesh(
      new T.TorusGeometry(rad, tube, 6, 72),
      new T.MeshBasicMaterial({color: col, transparent: true, opacity: op, depthWrite: false}),
    )
    m.position.copy(V(...pl.P(a, b, c)))
    m.quaternion.copy(turnY(f.ry).multiply(turnX(tilt)))
    G1.add(m)
  }
  // An image plane on a frame plane pl (same placement as tplate): the runtime copy of an approved master, natural aspect, no stretching.
  function iplate(f, pl, tilt, a, b, c, w, h, url) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), imgMat(url, T.DoubleSide))
    m.position.copy(V(...pl.P(a, b, c)))
    m.quaternion.copy(turnY(f.ry).multiply(turnX(tilt)))
    G1.add(m)
  }
  // ECHO PULSE as redrawn from Local Astra's B4 master (imgB45): a carved copper-wood rim with the ECHO PULSE lettering and cream rope lashings,
  return {
    put,
    sign,
    group,
    tube,
    beam,
    frame,
    G1,
    Y1,
    FL,
    tau,
    LIME,
    AMETH,
    COB,
    TAN,
    PINK,
    YEL,
    AQUA,
    VIO,
    CORAL,
    mats,
    plate,
    carved,
    spiralInk,
    spiralShell,
    GX,
    GZ,
    baked,
    lightWash,
    dyes,
    tint,
    pt,
    face,
    join,
    radial,
    turned,
    wire,
    gold,
    silver,
    pool,
    WOOD,
    inkPulse,
    brassPulse,
    ivoryPulse,
    sequence,
    press,
    enamel,
    phones,
    headSet,
    sampleShelf,
    PAL8,
    tplate,
    cardBack,
    lightRing,
    iplate,
    PI,
    imgLoader,
    imgTexs,
    imgMats,
    imgTex: colorTexture,
    imgMat,
  }
}
