// The three toy-proportion forklifts on the apron, the floor scrubber stations at the dock and the
// Underway lobby, and the crew tea station in the cafe annex (Sapstone as reference, no branding).
// Coordinates are x, height, north (plan metres). Local frames: x forward, z left, a plan angle.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'

const PI = Math.PI,
  QY = new T.Vector3(0, 1, 0),
  QX = new T.Vector3(1, 0, 0),
  QZ = new T.Vector3(0, 0, 1)
const Y0B = ctx.D.levels.B
const N = {
  // shared colours
  yellow: '#f2c52b',
  yellowD: '#b98d12',
  steel: '#4a4f5c',
  steelD: '#2c2f3a',
  steelL: '#9aa1b0',
  chrome: '#c9d0da',
  ink: '#221d3a',
  blue: '#2f66d8',
  blueD: '#1f3f94',
  navy: '#27437a',
  navyL: '#34579c',
  silver: '#c4c9d4',
  silverD: '#9aa1b0',
  purple: '#7b4bc4',
  red: '#e03a30',
  orange: '#ff8a3d',
  amber: '#ffb845',
  glass: '#5f84ad',
  cream: '#fff1c4',
  tyre: '#1c1d23',
  char: '#2b2e36',
  charL: '#3a3e49',
  teal: '#2fc4b2',
  tealD: '#1b7f8a',
  green: '#44d08a',
}

export function buildForkliftsAndScrubbers() {
  const {put, box, pad, beam, tube, sign, group} = ctx
  let cur
  const use = k => {
    cur = group(k)
    return cur
  }
  // ---- local frame ---------------------------------------------------------------------------------------------
  function frame(cx, cz, a = 0, y0 = 0) {
    const c = cos(a),
      s = sin(a),
      qa = new T.Quaternion().setFromAxisAngle(QY, a)
    const P = (lx, lz) => [cx + lx * c - lz * s, cz + lx * s + lz * c]
    const f = {
      P,
      a,
      y0,
      b: (lx, y, lz, w, h, d, col, lit = false) => {
        const [x, z] = P(lx, lz)
        put('box', x, y0 + y, z, w, h, d, col, 0, a, 0, lit)
      },
      // kind with optional roll rz (in the local x/y plane), flip rx (cylinders only) and extra yaw
      k: (kind, lx, y, lz, w, h, d, col, lit = false, rz = 0, rx = 0, yaw = 0) => {
        const [x, z] = P(lx, lz)
        put(kind, x, y0 + y, z, w, h, d, col, rx, a + yaw, rz, lit)
      },
      // upright cylinder
      cy: (lx, y, lz, r, h, col, lit = false) => {
        const [x, z] = P(lx, lz)
        put('post', x, y0 + y, z, r, h, r, col, 0, a, 0, lit)
      },
      // cylinder whose axis runs along local z (wheels), or along local x
      wz: (lx, y, lz, r, len, col, lit = false) => {
        const [x, z] = P(lx, lz)
        put('post', x, y0 + y, z, r, len, r, col, qa.clone().multiply(new T.Quaternion().setFromAxisAngle(QX, PI / 2)), 0, 0, lit)
      },
      wx: (lx, y, lz, r, len, col, lit = false) => {
        const [x, z] = P(lx, lz)
        put('post', x, y0 + y, z, r, len, r, col, qa.clone().multiply(new T.Quaternion().setFromAxisAngle(QZ, PI / 2)), 0, 0, lit)
      },
      m: (p, q, r, col, lit = false) => {
        const [x1, z1] = P(p[0], p[2]),
          [x2, z2] = P(q[0], q[2])
        beam([x1, y0 + p[1], z1], [x2, y0 + q[1], z2], r, col, lit)
      },
      tube: (pts, r, col, lit = false, smooth = true) =>
        tube(
          pts.map(p => {
            const [x, z] = P(p[0], p[2])
            return [x, y0 + p[1], z]
          }),
          r,
          col,
          lit,
          smooth,
        ),
      // text plate on a vertical face; side +1 = left of travel, -1 = right, 0 = front, 2 = back
      plate: (str, lx, y, lz, w, h, bg, fg, side = 1, o) => {
        const [x, z] = P(lx, lz)
        labelPlane(str, x, y0 + y, z, w, h, bg, fg, side === 1 ? PI + a : side === -1 ? a : side === 0 ? a + PI / 2 : a - PI / 2, o)
      },
    }
    return f
  }
  // ---- canvas text plates, aspect true ----------------------------------------------------------------------------
  const tex = new Map()
  function labelPlane(str, x, y, z, w, h, bg, fg, theta, {font = 0.62, upper = true} = {}) {
    const key = [str, bg, fg, Math.round((w / h) * 10), font, upper].join('|')
    if (!tex.has(key)) {
      const cv = document.createElement('canvas'),
        cw = 512,
        ch = Math.max(48, Math.round((512 * h) / w))
      cv.width = cw
      cv.height = ch
      const a = cv.getContext('2d')
      a.fillStyle = bg
      a.fillRect(0, 0, cw, ch)
      a.fillStyle = fg
      a.font = `bold ${Math.round(ch * font)}px sans-serif`
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      a.fillText(upper ? str.toUpperCase() : str, cw / 2, ch / 2 + ch * 0.04, cw * 0.92)
      const t = new T.CanvasTexture(cv)
      t.colorSpace = T.SRGBColorSpace
      t.anisotropy = 4
      tex.set(key, new T.MeshBasicMaterial({map: t, side: T.DoubleSide}))
    }
    const m = new T.Mesh(new T.PlaneGeometry(w, h), tex.get(key))
    m.position.copy(V(x, y, z))
    m.rotation.y = theta
    cur.add(m)
    return m
  }
  // flat label lying on the floor, text readable when facing along yaw
  function floorLabel(str, x, top, z, w, h, bg, fg, yaw = 0) {
    const m = labelPlane(str, 0, 0, 0, w, h, bg, fg, 0)
    m.rotation.order = 'YXZ'
    m.rotation.x = -PI / 2
    m.rotation.y = yaw
    m.position.copy(V(x, top + 0.004, z))
    return m
  }
  // additive glow pool (floor or counter top)
  const pools = new Map(),
    disc = new T.CircleGeometry(1, 28)
  function pool(x, y, z, r, rgb = '120,220,255', sx = 1, sz = 1) {
    if (!pools.has(rgb)) {
      const cv = document.createElement('canvas')
      cv.width = cv.height = 128
      const a = cv.getContext('2d'),
        g = a.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, `rgba(${rgb},0.75)`)
      g.addColorStop(0.5, `rgba(${rgb},0.28)`)
      g.addColorStop(1, `rgba(${rgb},0)`)
      a.fillStyle = g
      a.fillRect(0, 0, 128, 128)
      const t = new T.CanvasTexture(cv)
      t.colorSpace = T.SRGBColorSpace
      pools.set(
        rgb,
        new T.MeshBasicMaterial({
          map: t,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
      )
    }
    const m = new T.Mesh(disc, pools.get(rgb))
    m.rotation.x = -PI / 2
    m.position.copy(V(x, y + 0.01, z))
    m.scale.set(r * sx, r * sz, 1)
    m.name = 'pool'
    cur.add(m)
  }
  const tape = (x, z, w, d, top, col = N.yellow, th = 0.09) => {
    // painted rectangle outline on the floor
    pad([x, z, w, th], top - 0.012, 0.012, col)
    pad([x, z + d - th, w, th], top - 0.012, 0.012, col)
    pad([x, z, th, d], top - 0.012, 0.012, col)
    pad([x + w - th, z, th, d], top - 0.012, 0.012, col)
  }

  // =======================================================================================================
  // 1. STACK SHIFT forklift (Vehicles #31). A working lift truck at dock scale in the toy's proportions:
  //    big grippy wheels with blue hubs, a yellow hood and fenders over a grey chassis, a rounded glass cab,
  //    a tall dark mast with a yellow edge and amber lamps, silver-slab load on a navy pallet with a red strap.
  // =======================================================================================================
  function forklift(x, z, a, {y = 0, fh = 0.2, load = 0, stripe = N.red, no = '1', kind = 'stack'} = {}) {
    const f = frame(x, z, a, y)
    // chassis, axles and wheels (front tyre r .46 at y .46, rear tyre r .36 at y .36 -> dead flush at y0)
    f.b(-0.3, 0.42, 0, 2.2, 0.3, 0.9, N.steel)
    f.b(-0.35, 0.3, 0, 1.9, 0.1, 1.0, N.steelD)
    f.wz(0.62, 0.46, 0, 0.09, 1.38, N.steelD)
    f.k('round', 0.62, 0.46, 0, 0.14, 0.14, 0.18, N.steelD) // front drive axle & diff
    f.wz(-0.82, 0.36, 0, 0.07, 1.18, N.steelD) // rear steer axle
    for (const s of [-1, 1]) {
      // front tyre r .46 (split shoulders + recessed center groove r .44 -> exact bottom y0 + 0.00), blue hub, five bolts
      f.wz(0.62, 0.46, s * 0.58, 0.46, 0.14, N.tyre)
      f.wz(0.62, 0.46, s * 0.78, 0.46, 0.14, N.tyre)
      f.wz(0.62, 0.46, s * 0.68, 0.44, 0.065, '#0b0c10')
      f.wz(0.62, 0.46, s * 0.69, 0.28, 0.37, N.blue)
      f.wz(0.62, 0.46, s * 0.875, 0.12, 0.03, N.chrome)
      for (let i = 0; i < 5; i++) {
        const t = (i * PI * 2) / 5
        f.k('seed', 0.62 + 0.2 * cos(t), 0.46 + 0.2 * sin(t), s * 0.875, 0.026, 0.026, 0.018, N.blueD)
      }
      // rear tyre r .36 -> exact bottom y0 + 0.00
      f.wz(-0.82, 0.36, s * 0.58, 0.36, 0.3, N.tyre)
      f.wz(-0.82, 0.36, s * 0.59, 0.2, 0.33, N.blue)
      f.wz(-0.82, 0.36, s * 0.76, 0.08, 0.03, N.chrome)
      // fenders and steps
      f.b(0.62, 1.0, s * 0.7, 1.15, 0.09, 0.4, N.yellow)
      f.b(1.17, 0.92, s * 0.7, 0.08, 0.22, 0.4, N.yellow)
      f.b(-0.02, 0.56, s * 0.67, 0.7, 0.06, 0.3, N.steelD)
    }
    // counterweight and hood (yellow), with vents and tail lamps
    f.b(-0.92, 0.9, 0, 1.15, 0.8, 1.3, N.yellow)
    f.b(-0.92, 1.33, 0, 1.17, 0.07, 1.32, N.yellowD)
    f.b(-1.5, 0.9, 0, 0.06, 0.5, 1.0, N.steelD)
    for (const i of [0, 1, 2]) f.b(-0.92, 1.375, -0.3 + 0.3 * i, 0.9, 0.012, 0.07, N.steelD)
    for (const s of [-1, 1]) f.k('seed', -1.54, 0.98, s * 0.45, 0.07, 0.06, 0.05, N.red, true)
    f.b(-0.03, 0.66, 0, 0.9, 0.34, 1.26, N.yellow) // mid body between the axles (top y .83)
    f.b(0.02, 0.845, 0, 0.72, 0.03, 1.04, N.steelD) // cab footplate mat (top y_foot = .86)
    f.b(0.62, 0.82, 0, 0.5, 0.62, 0.98, N.steel) // dark cowl at the mast
    f.b(0.28, 1.1, 0, 0.24, 0.48, 0.96, N.steel) // front dash/console grounded on footplate
    // open-sided ROPS cab: grounded pillars, front & rear glass, rounded roof, seat, tilted wheel & mast levers
    for (const s of [-1, 1]) {
      f.b(0.3, 1.57, s * 0.5, 0.09, 1.42, 0.09, N.steelD) // front ROPS pillars grounded to footplate y .86
      f.b(-0.62, 1.79, s * 0.5, 0.09, 0.98, 0.09, N.steelD) // rear ROPS pillars grounded on counterweight hood y 1.30
      f.b(-0.16, 2.24, s * 0.5, 1.0, 0.08, 0.09, N.steelD) // upper roof rails
    }
    f.b(0.29, 1.82, 0, 0.03, 0.88, 0.92, N.glass) // front windshield
    f.b(-0.6, 1.82, 0, 0.03, 0.86, 0.92, N.glass) // rear cab window
    f.k('half', -0.16, 2.27, 0, 1.12, 0.3, 1.2, N.steel)
    f.b(-0.34, 1.08, 0, 0.34, 0.44, 0.42, N.steelD) // seat pedestal grounded on footplate y .86
    f.b(-0.34, 1.36, 0, 0.48, 0.12, 0.54, '#25262e')
    f.b(-0.54, 1.68, 0, 0.1, 0.54, 0.52, '#25262e')
    // steering wheel at y 1.88 (1.02 m above footplate y .86) and right-hand mast control levers (1.01-1.04 m above footplate)
    f.m([0.24, 1.24, 0.06], [0.06, 1.86, 0.06], 0.032, N.steelD)
    f.k('post', 0.04, 1.88, 0.06, 0.18, 0.035, 0.18, N.steelD, false, 0.42)
    f.k('post', 0.04, 1.89, 0.06, 0.06, 0.045, 0.06, N.blue, false, 0.42)
    f.b(0.18, 1.38, -0.28, 0.18, 0.12, 0.22, N.steelD)
    f.m([0.18, 1.42, -0.24], [0.08, 1.88, -0.24], 0.014, N.chrome)
    f.k('seed', 0.08, 1.9, -0.24, 0.032, 0.045, 0.032, N.yellow)
    f.m([0.18, 1.42, -0.33], [0.1, 1.85, -0.33], 0.014, N.chrome)
    f.k('seed', 0.1, 1.87, -0.33, 0.032, 0.045, 0.032, N.orange)
    f.m([-0.3, 2.55, 0], [-0.3, 2.7, 0], 0.025, N.steelD)
    f.k('seed', -0.3, 2.74, 0, 0.1, 0.08, 0.1, N.orange, true)
    // blue fuel knob on the left, proud Stack Shift brand & number on both counterweight flanks + rear counterweight face
    f.wz(-0.4, 1.0, 0.66, 0.12, 0.12, N.blue)
    f.wz(-0.4, 1.0, 0.72, 0.14, 0.035, N.blueD)
    for (const s of [-1, 1]) {
      f.plate(kind === 'stack' ? 'Stack Shift' : 'Stack Shift', -1.1, 1.04, s * 0.668, 0.68, 0.22, N.navy, N.cream, s)
      f.plate(no, -0.65, 1.04, s * 0.668, 0.18, 0.22, N.yellow, N.ink, s, {upper: false})
    }
    f.plate('Stack Shift · ' + no, -1.548, 0.96, 0, 0.72, 0.2, N.navy, N.cream, 2, {upper: false, font: 0.54})
    // mast: two outer channels with a yellow edge, full-height inner rails, braces, amber lamps
    for (const s of [-1, 1]) {
      f.b(1.0, 1.5, s * 0.36, 0.22, 2.4, 0.14, '#454a57')
      f.b(1.116, 1.5, s * 0.36, 0.016, 2.4, 0.16, N.yellow)
      f.b(1.0, 1.5, s * 0.442, 0.2, 2.4, 0.012, N.yellow)
      f.b(1.14, 1.655, s * 0.3, 0.08, 2.75, 0.1, N.steelD)
      f.m([0.5, 0.7, s * 0.3], [0.92, 1.12, s * 0.3], 0.04, N.chrome)
    }
    f.b(1.0, 2.66, 0, 0.2, 0.12, 0.9, N.steel)
    f.b(1.0, 0.98, 0, 0.18, 0.1, 0.9, N.steel)
    f.b(1.0, 0.36, 0, 0.2, 0.14, 0.94, N.steel)
    f.b(1.06, 2.92, 0, 0.24, 0.2, 0.6, '#454a57')
    f.b(1.19, 2.92, 0, 0.015, 0.22, 0.62, N.yellow)
    for (const yy of [0.95, 1.45, 1.95]) for (const s of [-1, 1]) f.k('seed', 1.0, yy, s * 0.456, 0.055, 0.055, 0.035, N.amber, true)
    f.m([1.06, 0.4, 0], [1.06, fh + 0.9, 0], 0.035, N.chrome)
    // carriage on the rails (roller brackets + backplate + backrest + grounded forks with bottom at y0 + fh)
    for (const s of [-1, 1]) for (const dy of [0.18, 0.66]) f.b(1.2, fh + dy, s * 0.3, 0.1, 0.14, 0.09, N.steelD)
    f.b(1.26, fh + 0.44, 0, 0.07, 0.8, 1.0, N.steel)
    for (const zz of [-0.4, -0.2, 0, 0.2, 0.4]) f.b(1.31, fh + 0.6, zz, 0.04, 0.62, 0.05, N.steelD)
    f.b(1.31, fh + 0.93, 0, 0.05, 0.05, 1.0, N.steelD)
    for (const s of [-1, 1]) {
      f.b(1.33, fh + 0.22, s * 0.34, 0.08, 0.44, 0.16, '#555a66')
      f.b(1.9, fh + 0.03, s * 0.34, 1.34, 0.06, 0.16, '#555a66')
      f.b(2.6, fh + 0.02, s * 0.34, 0.18, 0.04, 0.12, '#555a66')
    }
    // load: navy pallet, four layers of silver slabs with purple corners, red strap and an orange pull loop
    if (load) {
      const px = 1.94,
        top = fh + 0.06
      for (const zz of [-0.4, 0, 0.4]) f.b(px, top + 0.05, zz, 1.1, 0.1, 0.12, N.navy)
      for (let i = 0; i < 6; i++) f.b(px - 0.45 + i * 0.18, top + 0.12, 0, 0.14, 0.04, 1.0, N.navyL)
      if (load === 'icespore') {
        // Frozen supply for Icespore. Four mushroom-shaped cartridges sit in a
        // slotted transit rack, with a violet retaining rim under the caps.
        const base = top + 0.14,
          ice = '#8fdcff',
          violet = '#4a3fb8'
        f.b(px, base + 0.11, 0, 1, 0.22, 0.96, violet)
        for (const i of [-1, 1]) {
          for (const j of [-1, 1]) {
            const x = px + i * 0.23,
              z = j * 0.22
            f.cy(x, base + 0.39, z, 0.155, 0.34, ice)
            f.cy(x, base + 0.56, z, 0.13, 0.1, N.cream)
            f.k('round', x, base + 0.68, z, 0.21, 0.16, 0.21, stripe)
            f.k('round', x, base + 0.78, z, 0.105, 0.09, 0.105, '#90faff', true)
            f.b(px + i * 0.46, base + 0.32, j * 0.44, 0.06, 0.4, 0.06, violet)
          }
          f.b(px, base + 0.47, i * 0.45, 1, 0.09, 0.06, stripe)
          f.b(px + i * 0.46, base + 0.47, 0, 0.06, 0.09, 0.84, stripe)
          f.plate('Icespore', px, base + 0.11, i * 0.483, 0.92, 0.18, violet, N.cream, i)
        }
        f.plate('Icespore', px + 0.503, base + 0.11, 0, 0.9, 0.18, violet, N.cream, 0)
        return f
      }
      const lay = Math.max(1, load)
      for (let l = 0; l < lay; l++) {
        const yy = top + 0.14 + 0.11 + l * 0.22
        for (const s of [-1, 1]) f.b(px, yy, s * 0.215, 0.92, 0.2, 0.4, l % 2 ? N.silverD : N.silver)
        if (l === 0 || l === lay - 1)
          for (const sx of [-1, 1]) for (const s of [-1, 1]) f.b(px + sx * 0.42, yy, s * 0.4, 0.1, 0.2, 0.1, N.purple)
      }
      const topY = top + 0.14 + lay * 0.22
      f.b(px - 0.05, topY + 0.012, 0, 0.12, 0.025, 1.0, stripe)
      for (const s of [-1, 1]) f.b(px - 0.05, topY - lay * 0.11, s * 0.41, 0.12, lay * 0.22, 0.025, stripe)
      f.tube(
        [
          [px - 0.05, topY, 0],
          [px - 0.05, topY + 0.07, 0.04],
          [px - 0.05, topY + 0.16, 0],
          [px - 0.05, topY + 0.07, -0.04],
          [px - 0.05, topY, 0],
        ],
        0.014,
        N.orange,
      )
    }
    return f
  }
  // charge post with a yellow cable that droops to a socket on the truck (end = world [x,y,z])
  function chargePost(x, z, a, end, y0 = 0) {
    const f = frame(x, z, a, y0)
    f.b(0, 0.62, 0, 0.3, 1.24, 0.24, N.tealD)
    f.b(0, 1.26, 0, 0.34, 0.08, 0.28, N.steelD)
    f.b(0.13, 1.0, 0, 0.02, 0.3, 0.18, N.ink)
    f.b(0.135, 1.05, 0, 0.01, 0.12, 0.14, N.green, true)
    f.b(0.13, 0.7, 0, 0.02, 0.1, 0.16, N.cream)
    f.k('seed', 0.12, 0.9, 0.0, 0.04, 0.04, 0.02, N.amber, true)
    f.b(0, 0.04, 0, 0.5, 0.08, 0.5, N.steelD)
    f.k('seed', 0, 1.34, 0, 0.1, 0.08, 0.1, N.green, true)
    const [px, pz] = f.P(0.16, 0)
    tube(
      [[px, y0 + 0.78, pz], [(px + end[0]) / 2, y0 + 0.16, (pz + end[2]) / 2], [end[0] + (px - end[0]) * 0.1, y0 + 0.32, end[2]], end],
      0.03,
      N.yellow,
      false,
      true,
    )
  }

  // ---- the three forklifts on the apron (group Site, like the rest of the apron)
  use('Site')
  // (a) just through the 2 · Scan arch on the pallet road (TOP.Z2 = .09), carrying a silver-slab pallet to berth door 3
  forklift(-74.1, 77.0, 0, {y: 0.09, fh: 0.82, load: 4, stripe: N.red, no: '21'})
  // (b) parked at a charge point at the south margin of the apron (TOP.A = .04), west of the dock face, forks grounded
  {
    const bx = -96.2,
      bz = 57.1,
      bw = 4.8,
      bd = 2.7,
      apronY = 0.04,
      top = 0.115
    pad([bx, bz, bw, bd], apronY, top - apronY, '#33385e')
    tape(bx + 0.06, bz + 0.06, bw - 0.12, bd - 0.12, top + 0.012, N.yellow, 0.1)
    for (let i = 0; i < 8; i++) pad([bx + 0.35 + i * 0.55, bz + bd - 0.08, 0.3, 0.05], top, 0.012, N.green, true) // charge-state strip along the north kerb
    pad([bx + bw - 0.35, bz + 0.12, 0.2, bd - 0.24], top, 0.07, N.yellow) // wheel stop at the east end
    floorLabel('Lift charge', bx + 1.65, top, bz + bd / 2, 2.2, 0.44, '#1b3a46', N.cream, PI)
    const cx = bx + bw / 2 + 0.35,
      cz = bz + bd / 2
    const f = forklift(cx, cz, PI, {y: top, fh: 0, load: 0, no: '22'})
    chargePost(bx + bw + 0.4, cz - 0.7, PI, [cx + 1.52, top + 0.68, cz - 0.42], apronY)
    // a tiny sign pole for the bay and a sleeping amber beacon
    beam([bx + 0.25, apronY, bz - 0.3], [bx + 0.25, 2.3, bz - 0.3], 0.05, N.ink)
    labelPlane('Charge · lifts', bx + 0.25, 2.5, bz - 0.3, 1.5, 0.36, N.tealD, N.cream, 0)
  }
  // (c) at berth 4 (TOP.B1 = .08), bringing a frost-class pallet toward door 4, forks raised
  forklift(-75.0, 80.6, 0.12, {y: 0.08, fh: 1.2, load: 'icespore', stripe: '#7b6cff', no: '23'})

  // =======================================================================================================
  // 2. SWEEPVOLT (Vehicles #35). Charcoal scrubber-dryer with a yellow swoosh and a big SV, parked in a
  //    yellow-taped bay beside a steel utility sink, a gooseneck hose, wall-hung mops and a yellow bucket.
  // =======================================================================================================
  function sweepvolt(x, z, a, y0, {plug = null} = {}) {
    const f = frame(x, z, a, y0)
    // rear axle & axle mounts + rear wheels (r .20 at y .20 -> dead flush at y0)
    f.wz(-0.42, 0.2, 0, 0.032, 0.76, N.steelD)
    for (const s of [-1, 1]) {
      f.b(-0.42, 0.24, s * 0.26, 0.08, 0.08, 0.06, N.steelD)
      f.wz(-0.42, 0.2, s * 0.37, 0.2, 0.12, '#26282d')
      f.wz(-0.42, 0.2, s * 0.38, 0.1, 0.13, '#6d7380')
      f.wz(-0.42, 0.2, s * 0.45, 0.04, 0.03, N.chrome)
      f.b(-0.14, 0.385, s * 0.334, 0.82, 0.024, 0.012, N.yellow) // lower trim stripe, below labels
      f.k('box', 0.12, 0.76, s * 0.334, 0.3, 0.035, 0.012, N.yellow, false, 0.55) // upper diagonal swoosh, clear of SV badge
    }
    f.b(-0.04, 0.3, 0, 1.08, 0.12, 0.62, '#1e2025')
    f.b(-0.14, 0.68, 0, 0.9, 0.64, 0.66, N.char)
    f.k('half', -0.16, 1.0, 0, 0.92, 0.22, 0.64, N.charL)
    f.b(0.3, 0.55, 0, 0.34, 0.42, 0.5, N.char)
    f.b(0.2, 1.07, 0, 0.3, 0.07, 0.42, N.charL)
    f.k('seed', 0.47, 0.5, 0, 0.045, 0.04, 0.09, '#ffb23a', true)
    f.k('seed', -0.62, 0.4, -0.18, 0.03, 0.03, 0.04, N.red, true)
    // proud side & front labels (16 mm off tank/cowl, completely clear of wheels & swoosh)
    for (const s of [-1, 1]) {
      f.plate('SV', -0.26, 0.8, s * 0.346, 0.36, 0.24, N.char, '#e6e9ef', s, {font: 0.8})
      f.plate('SweepVolt SV-42', 0.02, 0.48, s * 0.346, 0.48, 0.11, N.yellow, N.ink, s, {upper: false, font: 0.58})
    }
    f.plate('SweepVolt', 0.486, 0.66, 0, 0.38, 0.11, N.yellow, N.ink, 0, {upper: false, font: 0.6})
    // ergonomic operator push handle at y 1.00 m above local floor + dead-man bail, corrugated vacuum hose tucked to squeegee
    for (const s of [-1, 1]) {
      f.m([-0.54, 0.82, s * 0.25], [-0.82, 1.0, s * 0.26], 0.026, N.steelD)
      f.m([-0.82, 1.0, s * 0.2], [-0.78, 1.035, s * 0.2], 0.012, N.chrome)
    }
    f.m([-0.82, 1.0, -0.28], [-0.82, 1.0, 0.28], 0.028, N.yellow)
    f.m([-0.78, 1.035, -0.2], [-0.78, 1.035, 0.2], 0.012, N.chrome)
    f.tube(
      [[-0.52, 0.88, 0.14], [-0.64, 0.82, 0.16], [-0.68, 0.5, 0.14], [-0.66, 0.22, 0.06], [-0.66, 0.09, 0]],
      0.036,
      N.tyre,
      false,
      true,
    )
    // brush deck: yellow bristles grounded at y 0.00 (h .10 at y .05), housing, motor cap, bracketed wall-guard roller
    f.cy(0.64, 0.17, 0, 0.46, 0.16, '#16171b')
    f.cy(0.64, 0.05, 0, 0.48, 0.1, N.yellow)
    f.cy(0.64, 0.29, 0, 0.2, 0.08, N.steelD)
    f.b(0.38, 0.15, 0.36, 0.14, 0.04, 0.1, N.steelD)
    f.cy(0.36, 0.15, 0.43, 0.06, 0.05, N.steelL)
    // trailing rear squeegee blade (bottom y 0.00) & twin guide caster wheels (r .045 at y .045 -> bottom y 0.00)
    for (const s of [-1, 1]) {
      f.m([-0.52, 0.24, s * 0.18], [-0.66, 0.08, s * 0.18], 0.02, N.steelD)
      f.wz(-0.69, 0.045, s * 0.33, 0.045, 0.035, '#26282d')
      f.b(-0.68, 0.065, s * 0.33, 0.03, 0.04, 0.05, N.steelD)
    }
    f.b(-0.66, 0.08, 0, 0.06, 0.04, 0.74, N.steelL)
    f.b(-0.66, 0.03, 0, 0.025, 0.06, 0.72, N.tyre)
    if (plug) f.tube(plug, 0.018, N.orange, false, true)
  }
  // a floor-care wall: sink, mops, bucket and a wet-floor A-frame. u runs along the wall, wall face at zw, facing south.
  function sinkBench(x, zw, y0, o = {}) {
    const f = frame(x, zw, -PI / 2, y0) // local x leaves the wall, local z runs east
    f.b(0.03, 1.18, 0, 0.05, 0.5, 1.44, N.steelL) // splash back
    f.b(0.3, 0.9, 0, 0.6, 0.05, 1.44, N.chrome)
    f.b(0.3, 0.93, 0, 0.44, 0.02, 0.84, '#69727f') // top and basin
    for (const sx of [0.05, 0.55]) for (const s of [-1, 1]) f.m([sx, 0, s * 0.66], [sx, 0.88, s * 0.66], 0.022, N.steelL)
    f.b(0.3, 0.34, 0, 0.58, 0.03, 1.4, N.steelL)
    f.b(0.3, 0.42, -0.33, 0.34, 0.14, 0.44, '#b9c0ca')
    f.b(0.3, 0.4, 0.36, 0.34, 0.12, 0.4, N.yellow)
    f.m([0.3, 0.85, 0], [0.3, 0.45, 0], 0.03, N.steelL)
    f.m([0.3, 0.45, 0], [0.52, 0.45, 0], 0.03, N.steelL) // drain and trap
    // gooseneck with a spring coil, yellow sprayer
    const co = []
    for (let i = 0; i <= 32; i++) {
      const t = i / 32
      co.push([0.1 + 0.025 * cos(i * 1.57), 0.96 + 0.58 * t, 0.025 * sin(i * 1.57)])
    }
    f.tube(co, 0.012, '#8c95a3', false, true)
    f.tube([[0.1, 1.54, 0], [0.2, 1.66, 0], [0.34, 1.58, 0], [0.38, 1.42, 0]], 0.014, '#8c95a3', false, true)
    f.k('post', 0.38, 1.34, 0, 0.03, 0.14, 0.03, N.yellow)
    f.k('post', 0.35, 1.0, -0.5, 0.04, 0.16, 0.04, '#e9eef2')
    f.b(0.35, 1.1, -0.5, 0.05, 0.02, 0.02, N.steelD)
    f.b(0.22, 0.95, -0.3, 0.16, 0.04, 0.06, '#c7a56e')
    f.b(0.58, 0.8, 0.42, 0.02, 0.3, 0.3, '#e8e0cc')
    f.b(0.59, 0.84, 0.42, 0.02, 0.03, 0.3, N.yellow)
    f.b(0.59, 0.76, 0.42, 0.02, 0.03, 0.3, N.yellow) // towel on the rim
    return f
  }
  function mopRack(x, zw, y0, n = 3) {
    const f = frame(x, zw, -PI / 2, y0)
    f.b(0.04, 1.55, 0, 0.05, 0.12, 0.3 * n + 0.2, '#2c3446')
    for (let i = 0; i < n; i++) {
      const lz = (i - (n - 1) / 2) * 0.3
      f.m([0.09, 1.7, lz], [0.09, 0.32, lz], 0.017, i === 1 ? N.silverD : N.yellow)
      f.b(0.07, 1.55, lz, 0.05, 0.1, 0.05, N.ink)
      if (i === 0) {
        f.k('spire', 0.09, 0.18, lz, 0.12, 0.3, 0.12, '#f4efe0', false, 0, PI)
      } // string mop head
      else if (i === 1) {
        f.b(0.09, 0.25, lz, 0.08, 0.05, 0.3, N.yellow)
        f.b(0.09, 0.215, lz, 0.1, 0.025, 0.3, '#8f98a3')
      } // flat mop
      else {
        f.k('box', 0.09, 0.25, lz, 0.1, 0.18, 0.26, '#40444d', false, 0.15)
        f.b(0.09, 0.33, lz, 0.03, 0.02, 0.2, N.yellow)
      } // broom
    }
    return f
  }
  function bucket(x, z, y0, a = 0) {
    const f = frame(x, z, a, y0)
    f.k('flute', 0, 0.26, 0, 0.26, 0.46, 0.26, N.yellow, false, 0, PI)
    f.b(-0.3, 0.56, 0, 0.2, 0.18, 0.3, N.yellowD)
    f.b(-0.3, 0.68, 0, 0.22, 0.03, 0.34, '#40444d')
    f.m([-0.38, 0.56, 0], [-0.5, 0.92, 0], 0.025, N.ink)
    f.m([-0.5, 0.92, -0.1], [-0.5, 0.92, 0.1], 0.025, N.ink)
    for (const sx of [-0.2, 0.2]) for (const s of [-1, 1]) f.wz(sx, 0.06, s * 0.2, 0.06, 0.04, N.ink)
  }
  function wetFloor(x, z, y0, a) {
    const f = frame(x, z, a, y0)
    f.k('tri', 0, 0.0, 0, 0.38, 0.62, 0.28, N.yellow)
    f.b(0, 0.28, 0, 0.04, 0.12, 0.285, N.ink)
    f.b(0.0, 0.52, 0, 0.05, 0.05, 0.285, N.ink)
  }
  function striped(x, y, z, w, h, d, ang = 0) {
    // hazard-striped column guard
    box(x, y + h / 2, z, w, h, d, N.yellow)
    for (let i = 0; i < Math.floor(h / 0.3); i += 2) box(x, y + 0.15 + i * 0.3 + 0.0, z, w + 0.01, 0.15, d + 0.01, N.ink)
  }

  // ---- dock station: NW corner of the receiving hall (group shell0, level 0 cut). North wall inner face is z 84.0.
  //      Unload pad is TOP.I1 = .105 (z 71.1..83.6); Door 4 leveller ends at z 82.8. Bay mat bridges z 82.82..83.94 to I2 = .130.
  use('shell0')
  {
    const zw = 83.97,
      y0 = 0.105,
      matTop = 0.13,
      zc = 83.38
    pad([-64.2, 82.82, 2.2, 1.12], 0.055, matTop - 0.055, '#2b3342') // grounded floor-care bay mat (top .130)
    tape(-64.2, 82.82, 2.2, 1.12, matTop + 0.012, N.yellow, 0.07)
    sweepvolt(-63.22, zc, 0, matTop, {plug: [[-0.59, 0.38, 0.22], [-0.74, 0.1, 0.42], [-0.9, 0.04, 0.54], [-1.05, 0.85, 0.6]]})
    pad([-64.2, 82.82, 0.18, 1.12], matTop, 0.07, N.yellow) // wheel stop grounded on bay mat
    pad([-61.75, 83.32, 1.5, 0.65], 0.055, y0 - 0.055, '#3b4352') // sink leveling pad flush with I1 = .105
    sinkBench(-61.0, zw, y0)
    mopRack(-59.85, zw, y0, 2)
    bucket(-59.75, 82.85, y0, 0.3)
    wetFloor(-61.4, 82.25, y0, 0.5)
    // sign over the bay and two wall-mounted tube lights
    labelPlane('Floor care  ·  SV-42', -62.0, 3.3, 83.9, 2.6, 0.45, '#262042', N.yellow, 0, {font: 0.6})
    for (const x of [-63.0, -60.6]) box(x, 2.95, 83.88, 1.5, 0.08, 0.14, N.cream, 0, 0, 0, true)
    pool(-62.0, matTop + 0.005, 83.1, 1.9, '255,225,150', 1.6, 1)
    floorLabel('Floor care', -62.0, y0, 82.62, 1.5, 0.32, N.ink, N.yellow, 0)
  }

  // ---- Underway station: the dock lobby pocket (x -48..-38, z 57..64), north wall, clear of every lane.
  //      Floor surface is slabB top = Y0B (-4.50). Bay 1: machine & sink. Bay 2: mops, bucket, wet-floor sign.
  use('shellB')
  {
    const zw = 63.67,
      yb = Y0B
    tape(-47.5, 61.55, 2.55, 1.5, yb + 0.012, N.yellow, 0.08)
    pad([-47.5, 61.55, 0.2, 1.5], yb, 0.08, N.yellow)
    sweepvolt(-46.15, 62.3, 0, yb, {plug: [[-0.59, 0.38, 0.22], [-0.75, 0.1, 0.6], [-0.75, 0.04, 1.15], [-0.65, 0.85, 1.46]]})
    floorLabel('SweepVolt bay', -46.2, yb, 60.95, 2.1, 0.34, N.ink, N.yellow, 0)
    sinkBench(-43.5, zw, yb)
    // yellow column guards on both pilasters, a "Floor care" plate and a lit hazard stripe
    for (const px of [-48, -42]) striped(px, yb, 63.6, 0.66, 1.2, 0.2)
    labelPlane('Floor care  ·  SV-42', -45.0, yb + 2.95, 63.78, 2.4, 0.42, '#262042', N.yellow, 0, {font: 0.6})
    // bay 2
    mopRack(-40.4, zw, yb, 3)
    bucket(-39.4, 62.6, yb, -0.4)
    wetFloor(-40.9, 61.5, yb, 0.4)
    // supplies shelf: grey and yellow bins, spray bottles
    box(-38.75, Y0B + 1.1, 62.4, 0.5, 0.04, 1.8, N.steelL)
    box(-38.75, Y0B + 0.6, 62.4, 0.5, 0.04, 1.8, N.steelL)
    for (const z of [61.7, 62.5]) put('box', -38.75, Y0B + 0.76, z, 0.38, 0.28, 0.5, N.yellow)
    put('box', -38.75, Y0B + 1.26, 62.0, 0.34, 0.28, 0.5, '#b9c0ca')
    put('box', -38.75, Y0B + 1.26, 62.8, 0.34, 0.28, 0.5, '#b9c0ca')
    for (const s of [0, 1, 2]) put('post', -38.7, Y0B + 1.22 + 0, 63.0 + 0.14 * s, 0.035, 0.32, 0.035, [N.teal, N.yellow, N.red][s])
    // fire extinguisher by the pier
    put('post', -41.6, Y0B + 0.75, 63.52, 0.07, 0.4, 0.07, N.red)
    put('seed', -41.6, Y0B + 0.98, 63.52, 0.06, 0.05, 0.06, N.red)
    // lights: two tube lights in the ceiling group
    use('lidB')
    for (const x of [-45.5, -40.5]) {
      box(x, Y0B + 3.78, 62.8, 1.8, 0.06, 0.2, N.cream, 0, 0, 0, true)
      beam([x - 0.7, Y0B + 3.78, 62.8], [x - 0.7, Y0B + 4.0, 62.8], 0.012, N.steelD)
      beam([x + 0.7, Y0B + 3.78, 62.8], [x + 0.7, Y0B + 4.0, 62.8], 0.012, N.steelD)
    }
    use('shellB')
    pool(-44.5, yb + 0.01, 62.4, 2.4, '255,225,150', 1.4, 0.9)
  }

  // =======================================================================================================
  // 3. CREW TEA (Studio #74, Sapstone image as reference, no Sapstone branding). CAFE annex, west wall.
  //    A big amber tea jug on a rock cradle over a broad stone platform, brass tap with a leaf lever, a
  //    coaster with room beneath the spout for a cup, translucent yellow cups, a wisp over the cup.
  // 4. ICESPORE (Products #16): glowing slush machine beside the tea (customer machine: art-products.mjs).
  // =======================================================================================================
  function teaStation(x0, z0, yTop) {
    const f = frame(x0, z0, 0, yTop) // local x out of the west wall, local z north
    // teal base, speckled cream top, gold trim
    f.b(0.45, 0.05, 0.66, 0.88, 0.1, 1.32, '#1f5a52')
    f.b(0.45, 0.1, 0.66, 0.9, 0.012, 1.34, '#d9a93a')
    f.b(0.45, 0.125, 0.66, 0.9, 0.035, 1.34, '#e9d2ae')
    for (const s of [-1, 1]) for (const t of [0.12, 1.2]) f.k('seed', 0.45 + s * 0.36, 0.0, t, 0.035, 0.02, 0.035, '#d9a93a')
    const base = 0.14
    // rock cradle for the jug, a tall rock shoulder behind the tap, a low rock shelf under the cup, moss
    f.k('stone', 0.46, base + 0.1, 0.38, 0.36, 0.14, 0.32, '#7b7d80')
    f.k('stone', 0.34, base + 0.32, 0.46, 0.2, 0.3, 0.2, '#8a8d90', false, 0.2)
    f.k('stone', 0.5, base + 0.36, 0.76, 0.16, 0.4, 0.17, '#868a8e', false, -0.15)
    f.k('stone', 0.5, base + 0.08, 1.0, 0.34, 0.07, 0.4, '#74777b')
    f.k('stone', 0.2, base + 0.06, 0.12, 0.12, 0.06, 0.14, '#80838a')
    f.k('stone', 0.72, base + 0.07, 0.62, 0.1, 0.05, 0.12, '#6f7276')
    f.k('stone', 0.56, base + 0.2, 0.24, 0.1, 0.03, 0.1, '#6d8f2c')
    f.k('stone', 0.5, base + 0.72, 0.78, 0.09, 0.03, 0.1, '#6d8f2c')
    f.k('stone', 0.45, base + 0.19, 1.04, 0.12, 0.03, 0.12, '#6d8f2c')
    f.k('stone', 0.78, base + 0.13, 0.4, 0.08, 0.03, 0.08, '#6d8f2c')
    // the jug: amber glass, wood lid with rings, cream label with a leaf mark, bubbles
    const jy = base + 0.34
    f.cy(0.46, jy + 0.35, 0.36, 0.26, 0.7, '#e9942c')
    f.cy(0.46, jy + 0.22, 0.36, 0.272, 0.3, '#f3e6c4')
    f.k('seed', 0.72, jy + 0.24, 0.36, 0.04, 0.055, 0.012, '#e08a1e')
    f.k('seed', 0.725, jy + 0.18, 0.36, 0.045, 0.025, 0.012, '#4b7a2a')
    f.cy(0.46, jy + 0.76, 0.36, 0.29, 0.09, '#e8c48f')
    f.cy(0.46, jy + 0.812, 0.36, 0.2, 0.012, '#c99a5a')
    f.cy(0.46, jy + 0.82, 0.36, 0.12, 0.012, '#e8c48f')
    for (const [bx, bz, bys, r] of [[0.21, 0.2, 0.0, 0.1], [0.2, 0.42, 0.12, 0.07], [0.14, 0.5, -0.17, 0.085], [0.15, 0.28, -0.28, 0.06]])
      f.k('seed', 0.46 + bx, jy + 0.42 + bys + 0.15, 0.36 + bz - 0.1, r, r, r, '#f7b84b')
    // brass tap with a green leaf lever, pipe running over the cup
    f.k('seed', 0.5, jy + 0.3, 0.68, 0.05, 0.05, 0.05, '#c9962e')
    f.m([0.5, jy + 0.3, 0.68], [0.5, jy + 0.3, 1.0], 0.03, '#c9962e')
    f.m([0.5, jy + 0.3, 1.0], [0.5, jy + 0.18, 1.0], 0.032, '#c9962e')
    f.k('seed', 0.5, jy + 0.5, 0.7, 0.035, 0.15, 0.07, '#4f7f2c', false, 0.7)
    // cup spot: wooden coaster rings, translucent yellow cup with a handle, amber tea, a wisp, a sprout
    f.cy(0.5, base + 0.155, 1.0, 0.24, 0.03, '#e6c58f')
    f.cy(0.5, base + 0.175, 1.0, 0.17, 0.025, '#d4a86a')
    f.cy(0.5, base + 0.19, 1.0, 0.1, 0.02, '#e6c58f')
    f.k('flute', 0.5, base + 0.31, 1.0, 0.17, 0.2, 0.17, '#ffc83d', false, 0, PI)
    f.cy(0.5, base + 0.41, 1.0, 0.155, 0.01, '#e8931f')
    f.b(0.5, base + 0.34, 1.17, 0.05, 0.015, 0.1, '#ffc83d')
    f.b(0.5, base + 0.27, 1.2, 0.05, 0.1, 0.03, '#ffc83d')
    f.b(0.5, base + 0.2, 1.17, 0.05, 0.015, 0.1, '#ffc83d')
    for (const [dx, dy, r] of [[0.0, 0.52, 0.055], [0.02, 0.6, 0.048], [0.07, 0.67, 0.04]])
      f.k('seed', 0.5 + dx * 0.3, base + dy, 1.0 + dx, r, r, r, '#f6efe0', true)
    f.k('seed', 0.54, base + 0.545, 0.99, 0.012, 0.012, 0.012, N.ink)
    f.k('seed', 0.54, base + 0.545, 1.02, 0.012, 0.012, 0.012, N.ink)
    f.k('seed', 0.78, base + 0.21, 0.9, 0.06, 0.03, 0.04, '#4b7a2a')
    // brass lever on a slide at the far right of the platform
    f.b(0.28, base + 0.04, 1.13, 0.025, 0.02, 0.4, '#c9962e')
    f.cy(0.28, base + 0.07, 1.27, 0.07, 0.05, '#e0b244')
    // stack of cups and a lit amber under-shelf strip
    for (let i = 0; i < 4; i++) f.k('flute', 0.18, base + 0.07 + 0.06 * i, 1.22, 0.07, 0.08, 0.07, '#ffc83d', false, 0, PI)
    return f
  }
  function icespore(x, z, a, y0, {scale = 1} = {}) {
    const f = frame(x, z, a, y0)
    const I = '#2a1d62',
      I2 = '#3a2679',
      IC = '#4b2fa0',
      ST = '#c3cbd6',
      GL = '#58e0ff',
      GLW = '#d9f8ff'
    // lacquer base, steel drip tray with slots, feet
    f.b(0, 0.13, 0, 0.5, 0.26, 0.72, I)
    f.plate('Icespore', 0.255, 0.1, 0, 0.54, 0.11, I, '#e8f2ff', 0, {font: 0.6})
    f.b(0.13, 0.275, 0, 0.3, 0.03, 0.56, ST)
    for (let i = 0; i < 5; i++) f.b(0.15, 0.292, -0.2 + 0.1 * i, 0.2, 0.006, 0.035, '#2a2f3a')
    for (const sx of [-0.17, 0.17]) for (const s of [-1, 1]) f.cy(sx, 0.015, s * 0.3, 0.045, 0.03, ST)
    // torso and the fluted ice reservoir with a steel collar and a heap of ice
    f.b(-0.14, 0.64, -0.18, 0.2, 0.74, 0.36, I2)
    f.b(-0.1, 0.45, 0.2, 0.38, 0.38, 0.34, I)
    f.b(-0.2, 0.66, 0.0, 0.1, 0.76, 0.72, I)
    f.b(-0.05, 0.99, -0.17, 0.32, 0.06, 0.38, ST)
    f.cy(-0.06, 1.05, 0.2, 0.2, 0.62, '#bfe6ff')
    for (let i = 0; i < 8; i++) {
      const t = (i * PI) / 4
      f.b(-0.06 + 0.2 * cos(t), 1.05, 0.2 + 0.2 * sin(t), 0.025, 0.62, 0.025, '#7ea8ee')
    }
    f.cy(-0.06, 0.76, 0.2, 0.215, 0.04, ST)
    f.cy(-0.06, 1.37, 0.2, 0.215, 0.05, ST)
    for (const [dx, dz, r] of [[0, 0, 0.09], [-0.08, 0.08, 0.07], [0.07, -0.06, 0.07], [0.02, 0.1, 0.06]])
      f.k('stone', -0.06 + dx, 1.4, 0.2 + dz, r, r * 0.8, r, '#e6f6ff', true)
    // droplet pull-handle: violet rim, frosted face, glowing cutout with a split mushroom cap
    f.k('seed', 0.16, 0.86, -0.12, 0.07, 0.22, 0.18, IC)
    f.k('spire', 0.17, 1.1, -0.12, 0.05, 0.26, 0.1, IC)
    f.k('seed', 0.2, 0.86, -0.12, 0.045, 0.19, 0.15, '#78c8f5')
    f.k('spire', 0.2, 1.1, -0.12, 0.03, 0.24, 0.08, '#78c8f5')
    f.k('seed', 0.235, 0.84, -0.12, 0.02, 0.15, 0.12, '#10206a')
    f.k('seed', 0.245, 0.84, -0.12, 0.012, 0.145, 0.115, GL, true)
    f.k('half', 0.258, 0.9, -0.12, 0.2, 0.075, 0.02, GLW, true, 0, 0, PI / 2)
    f.b(0.262, 0.82, -0.12, 0.02, 0.17, 0.045, GLW, true)
    for (const s of [-1, 1]) {
      f.k('half', 0.262, 0.77, -0.12 + s * 0.075, 0.07, 0.03, 0.015, GLW, true, 0, 0, PI / 2)
      f.b(0.263, 0.73, -0.12 + s * 0.075, 0.015, 0.07, 0.015, GLW, true)
    }
    for (const s of [-1, 1]) f.k('seed', 0.215, 1.0, -0.12 + s * 0.06, 0.014, 0.014, 0.02, '#9fd8ff')
    // steel yoke, nozzle and the glowing cup of slush
    f.b(0.12, 0.62, -0.12, 0.12, 0.05, 0.3, ST)
    for (const s of [-1, 1]) f.b(0.1, 0.7, -0.12 + s * 0.16, 0.1, 0.14, 0.03, ST)
    f.cy(0.17, 0.52, -0.12, 0.04, 0.12, ST)
    f.cy(0.17, 0.45, -0.12, 0.02, 0.05, ST)
    f.k('flute', 0.17, 0.37, -0.12, 0.09, 0.16, 0.09, '#d7f0ff', false, 0, PI)
    f.k('spire', 0.17, 0.46, -0.12, 0.095, 0.14, 0.095, '#6a45e8', true)
    f.k('spire', 0.17, 0.54, -0.12, 0.06, 0.12, 0.06, '#3ee0ff', true)
    f.k('seed', 0.258, 0.37, -0.12, 0.012, 0.04, 0.035, '#7fefff', true)
    // frost fringe
    for (const [lx, y, lz] of [
      [0.22, 0.28, 0.3],
      [0.22, 0.28, -0.3],
      [0.0, 0.27, 0.36],
      [-0.12, 0.99, -0.3],
      [-0.12, 1.02, 0.1],
      [0.1, 0.9, 0.36],
      [0.14, 0.1, -0.36],
      [0.14, 0.1, 0.36],
    ])
      f.k('stone', lx, y, lz, 0.035, 0.025, 0.035, '#e6f6ff')
    {
      const [px, pz] = f.P(0.2, -0.1)
      pool(px, y0 + 0.29, pz, 0.5, '110,215,255', 1.1, 1.1)
    }
    return f
  }
  // ---- CAFE annex, west wall: a timber counter, tea at the south end, Icespore at the north end
  {
    const Y = 6.08
    use('crew1')
    box(-51.95, Y + 0.43, 15.185, 0.9, 0.86, 2.17, '#b9824f')
    box(-51.95, Y + 0.89, 15.185, 0.98, 0.06, 2.25, '#f1e6c8')
    for (const z of [14.4, 15.0, 15.6, 16.0]) box(-51.48, Y + 0.43, z, 0.02, 0.7, 0.5, '#9a6a41') // plank face joints
    box(-51.5, Y + 0.1, 15.15, 0.02, 0.08, 2.12, '#3a2c2c')
    teaStation(-52.4, 14.15, Y + 0.92)
    icespore(-52.0, 15.9, 0, Y + 0.92)
    // wall sign, a pendant lantern over the tea and an amber under-light
    const q = frame(-52.46, 15.15, 0, Y)
    q.plate('Crew tea  ·  slush', 0, 2.5, 0, 1.9, 0.38, '#2b5c5a', '#fff1c4', 0, {upper: false})
    beam([-51.7, Y + 2.9, 14.8], [-51.7, Y + 4.6, 14.8], 0.012, '#6e4630')
    put('seed', -51.7, Y + 2.85, 14.8, 0.17, 0.17, 0.17, '#ff964d', 0, 0, 0, true)
    box(-52.4, Y + 1.72, 15.15, 0.04, 0.03, 1.8, '#ffb15c', 0, 0, 0, true)
    box(-52.49, Y + 1.75, 15.15, 0.02, 0.9, 2.0, '#9a6a41')
  }

  // The customer Icespore (Sky Canteen) lives in art-products.mjs (products seat); this seat keeps only the employee one.
}
