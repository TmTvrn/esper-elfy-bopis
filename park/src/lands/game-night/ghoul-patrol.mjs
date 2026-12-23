// Ghoul Patrol, Night Sweep (product 304): the display at the open east end of Relay Works that looks through to Game Night.
// All projecting sculpture lives high above the clear aisle.
import {thin} from '../../core/thin-mesh.mjs'
import * as T from 'three'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import gpHead from '../../../assets/logos/ghoulpatrol-header.jpg?inline' // Neon study, O ring recentred to 65%/72%
import {F0, W, canvasMat, texture, BLACK} from '../../props/wall-display-kit.mjs'
import {tau} from '../../core/math.mjs'

const PI = Math.PI

export function buildGhoulPatrol(kit) {
  const {box, beam} = ctx
  const GHOUL = {x: -4.55, z: 75.2, face: 'W'}
  {
    const G = kit.group
    const ink = '#100b24',
      black = '#080619',
      plum = '#361249',
      grape = '#7536a0',
      violet = '#542492',
      orchid = '#d668fb',
      pink = '#ff3981',
      lime = '#c4ff1c',
      mint = '#83ffbd',
      aqua = '#38f2ff',
      cyan = '#1fd5ff',
      ice = '#efffff',
      lemon = '#ffe24d',
      gold = '#ffb833',
      tangerine = '#ff721d',
      blue = '#3953ae',
      cobalt = '#2452d6',
      navy = '#182450'
    const two = [-1, 1],
      loop = (n, f) => Array.from({length: n}, (_, i) => f(cos((tau * i) / n), sin((tau * i) / n), i))
    // Metres right, up, out. Small turns and tilts are folded directly into
    // five static passes (0 extra draw calls). The cabinet angles slightly toward
    // a player arriving from the main aisle while protecting the open door & route.
    const bin = () => ({p: [], c: [], i: [], uv: []}),
      shell = bin(),
      glass = bin(),
      flare = bin(),
      art = bin(),
      logos = bin()
    const shades = new Map()
    let transform = p => p
    function place(x, y, z, spin, tilt, yaw, size, fn) {
      const base = transform
      transform = ([u, v, w]) => {
        const X = u * cos(spin) - v * sin(spin),
          Y = u * sin(spin) + v * cos(spin),
          Z = Y * sin(tilt) + w * cos(tilt)
        return base([
          x + size * (X * cos(yaw) + Z * sin(yaw)),
          y + size * (Y * cos(tilt) - w * sin(tilt)),
          z + size * (Z * cos(yaw) - X * sin(yaw)),
        ])
      }
      fn()
      transform = base
    }
    function vert(b, p, c, k = 1, a = 1) {
      if (!shades.has(c)) shades.set(c, new T.Color(c))
      const s = shades.get(c)
      b.c.push(s.r * k, s.g * k, s.b * k)
      if (b === glass || b === flare) b.c.push(a)
      return b.p.push(...transform(p)) / 3 - 1
    }
    function face(ps, c, b = shell, k = 1, a = 1) {
      const v = ps.map((p, i) => vert(b, p, Array.isArray(c) ? c[i] : c, Array.isArray(k) ? k[i] : k, Array.isArray(a) ? a[i] : a))
      for (let i = 2; i < v.length; i++) b.i.push(v[0], v[i - 1], v[i])
    }
    function strip(b, a, r) {
      for (let i = 0; i < a.length; i++) {
        const j = (i + 1) % a.length
        b.i.push(a[i], a[j], r[j], a[i], r[j], r[i])
      }
    }
    const cut = (w, h, r) =>
      r
        ? [[-w + r, -h], [w - r, -h], [w, -h + r], [w, h - r], [w - r, h], [-w + r, h], [-w, h - r], [-w, -h + r]]
        : [[-w, -h], [w, -h], [w, h], [-w, h]]
    function slab(x, y, z, w, h, d, c, r = 0, b = shell, a = 1) {
      const q = cut(w / 2, h / 2, r),
        f = q.map(([u, v]) => [x + u, y + v, z + d / 2]),
        back = f.map(([x, y, z]) => [x, y, z - d])
      face(
        f,
        c,
        b,
        f.map(p => 1 + ((p[1] - y) * 0.56) / h),
        a,
      )
      face(back, c, b, 0.47, a)
      f.forEach((p, i) => {
        const j = (i + 1) % q.length
        face([p, f[j], back[j], back[i]], c, b, 0.53 + (0.41 * (p[1] + f[j][1] - 2 * y)) / h, a)
      })
    }
    const label = (x, y, z, w, h, c, r = 0, b = shell, a = 1) =>
      face(
        cut(w / 2, h / 2, r).map(([u, v]) => [x + u, y + v, z]),
        c,
        b,
        1,
        a,
      )
    const disc = (x, y, z, w, h, c, n = 8, b = shell, a = 1) =>
      face(
        loop(n, (u, v) => [x + w * u, y + h * v, z]),
        c,
        b,
        1,
        a,
      )
    function glowAt(x, y, z, w, h, c, a = 0.38, floor = false, b = flare) {
      const m = vert(b, [x, y, z], c, 1, a)
      const r = loop(12, (u, v) => vert(b, [x + w * u, y + (floor ? 0 : h * v), z + (floor ? h * v : 0)], c, 1, 0))
      r.forEach((k, i) => b.i.push(m, k, r[(i + 1) % 12]))
    }
    // A loft follows a bent centreline. Each knot can pinch, flare, or flatten
    // the profile, and its paint graduates into the next knot.
    function loft(path, c, n = 8, b = shell, a = 1) {
      let last, normal
      const pts = path.map(p => new T.Vector3(...p.slice(0, 3)))
      path.forEach(([, , , r, tint = c, h = r], i) => {
        const tangent = pts[Math.min(i + 1, path.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize()
        normal ??= Math.abs(tangent.y) > 0.9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)
        const cross = new T.Vector3().crossVectors(tangent, normal).normalize()
        normal = new T.Vector3().crossVectors(cross, tangent)
        const ring = loop(n, (u, v, j) => {
          const dir = normal.clone().multiplyScalar(u).addScaledVector(cross, v)
          const pos = pts[i].clone().addScaledVector(normal, u * r).addScaledVector(cross, v * h)
          return vert(b, pos.toArray(), tint, 0.81 + 0.42 * dir.y + 0.22 * dir.z - 0.12 * dir.x + (j === 1 ? 0.15 : 0), a)
        })
        if (last) strip(b, last, ring)
        if ((i === 0 || i === path.length - 1) && r > 0) for (let j = 2; j < n; j++) b.i.push(ring[0], ring[j - 1], ring[j])
        last = ring
      })
    }
    function jewel(x, y, z, w, h, d, c, n = 8, b = shell, a = 1) {
      loft(
        [
          [x, y, z - d * 0.87, h * 0.48, c, w * 0.48],
          [x, y, z, h, c, w],
          [x, y, z + d * 0.76, h * 0.7, c, w * 0.7],
          [x, y, z + d, h * 0.27, c, w * 0.27],
        ],
        c,
        n,
        b,
        a,
      )
    }
    const wire = (pts, r, c, n = 6, b = shell, a = 1) =>
      loft(
        pts.map(p => [...p, r]),
        c,
        n,
        b,
        a,
      )
    function rivet(x, y, z, r = 0.018, c = gold) {
      disc(x, y, z, r * 1.28, r * 1.28, ink, 6)
      jewel(x, y, z + 0.003, r, r, r * 0.55, c, 6)
      disc(x - r * 0.28, y + r * 0.28, z + r * 0.62, r * 0.28, r * 0.28, ice, 5)
    }
    function gear3d(x, y, z, rOut, rIn, teeth, d, col, rimCol = gold) {
      const n = teeth * 2
      const ring = Array.from({length: n * 2}, (_, i) => {
        const k = i >> 1,
          rad = k % 2 ? rOut : rIn
        const an = (tau * (k + (i % 2 ? 0.72 : 0.14))) / n
        return [x + rad * cos(an), y + rad * sin(an)]
      })
      const f = ring.map(([u, v]) => [u, v, z + d / 2]),
        bk = ring.map(([u, v]) => [u, v, z - d / 2])
      f.forEach((p, i) => {
        const j = (i + 1) % f.length
        face([p, f[j], bk[j], bk[i]], i % 4 < 2 ? rimCol : col, shell, 0.85)
        face([[x, y, z + d / 2], p, f[j]], [rimCol, col, col])
        face([[x, y, z - d / 2], bk[j], bk[i]], col, shell, 0.58)
      })
      disc(x, y, z + d / 2 + 0.003, rIn * 0.66, rIn * 0.66, rimCol, 12)
      disc(x, y, z + d / 2 + 0.006, rIn * 0.42, rIn * 0.42, navy, 10)
      disc(x, y, z + d / 2 + 0.008, rIn * 0.28, rIn * 0.28, ink, 10)
      disc(x, y, z - d / 2 - 0.003, rIn * 0.42, rIn * 0.42, navy, 10)
    }
    // Crop the supplied header to the lobes of the original mould. A real
    // wheel in its open O catches the light independently of the print.
    const mould = [
      [0.03, 0.4],
      [0.06, 0.25],
      [0.14, 0.21],
      [0.18, 0.14],
      [0.28, 0.012],
      [0.34, 0.02],
      [0.38, 0.12],
      [0.49, 0.11],
      [0.56, 0.085],
      [0.66, 0.15],
      [0.72, 0.15],
      [0.78, 0.065],
      [0.855, 0.09],
      [0.9, 0.235],
      [0.96, 0.25],
      [1, 0.45],
      [0.927, 0.565],
      [0.92, 0.72],
      [0.96, 0.845],
      [0.92, 0.95],
      [0.76, 0.945],
      [0.69, 0.97],
      [0.54, 0.92],
      [0.42, 0.96],
      [0.31, 0.92],
      [0.19, 0.98],
      [0.11, 0.92],
      [0.065, 0.75],
      [0.083, 0.57],
    ]
    function print(x, y, z, w, h, rect = null, r = 0.04) {
      const b = rect ? art : logos
      const v = vert(b, [x, y, z], ice)
      const uv = (u, v) => (rect ? b.uv.push((rect[0] + rect[2] * u) / 512, 1 - (rect[1] + rect[3] * v) / 256) : b.uv.push(u, 1 - v))
      uv(0.5, 0.5)
      const contour = rect ? cut(0.5, 0.5, r).map(([u, v]) => [u + 0.5, v + 0.5]) : mould
      const ring = contour.map(([u, v]) => {
        uv(u, v)
        return vert(b, [x + (u - 0.5) * w, y + (0.5 - v) * h, z], ice)
      })
      ring.forEach((k, i) => b.i.push(v, k, ring[(i + 1) % ring.length]))
    }
    // Three crisp handheld pixel worlds share a single 512 x 256 print with the main CRT.
    const monitor = [2, 2, 300, 190],
      title = [2, 198, 300, 54],
      levels = [[308, 2, 201, 79], [308, 87, 201, 79], [308, 172, 201, 79]]
    const pixel = canvasMat(
      'gpTransit',
      512,
      256,
      a => {
        const rect = (x, y, w, h, c) => {
          a.fillStyle = c
          a.fillRect(x, y, w, h)
        }
        const oval = (x, y, w, h, c) => {
          a.fillStyle = c
          a.beginPath()
          a.ellipse(x, y, w, h, 0, 0, tau)
          a.fill()
        }
        const line = (p, c, w) => {
          a.beginPath()
          p.forEach(([x, y]) => a.lineTo(x, y))
          a.strokeStyle = c
          a.lineWidth = w
          a.stroke()
        }
        const stars = (x, y, w, h) => {
          for (let j = 0; j < 54; j++)
            rect(x + ((j * 73) % w), y + ((j * 39) % h), j % 3 ? 2 : 3, 2, j % 7 === 0 ? aqua : j % 5 ? '#7658cd' : '#fac9ff')
        }
        rect(0, 0, 512, 256, black)
        const sky = a.createLinearGradient(0, 0, 0, 194)
        sky.addColorStop(0, '#0e0c42')
        sky.addColorStop(0.45, '#070426')
        sky.addColorStop(1, '#3a1968')
        rect(0, 0, 304, 194, sky)
        stars(2, 2, 295, 180)
        // Subtle retro scanlines & recessed indigo framing glow
        for (let y = 4; y < 192; y += 6) rect(2, y, 300, 1, 'rgba(56,242,255,.06)')
        // Stacked luminous oval monorail platforms & glowing cyan signal pylons
        for (const [x, y, w] of [[104, 42, 78], [30, 80, 92], [229, 78, 79], [140, 112, 91], [228, 157, 72], [64, 163, 81]]) {
          rect(x - 5, y, 10, 195 - y, '#3c1b75')
          rect(x - 4, y, 2, 195 - y, '#9d5be0')
          rect(x + 2, y, 2, 195 - y, '#21104a')
          oval(x, y + 6, w, 14, '#5c25ba')
          oval(x, y + 2, w, 14, '#e43dfc')
          oval(x, y, w, 14, '#42249b')
          oval(x, y - 2, w * 0.84, 10, '#1e0c56')
          oval(x, y - 1, w * 0.68, 7, '#2c1670')
          oval(x, y + 14, 4, 4, '#fff2ff')
          rect(x - 1, y - 24, 3, 22, '#48abff')
          rect(x - 5, y - 27, 11, 6, aqua)
          rect(x - 2, y - 31, 5, 11, ice)
        }
        // Highlighted green target platform reticle where the searchlight catches the ribbon ghost
        oval(72, 159, 42, 8, 'rgba(196,255,28,.35)')
        oval(72, 159, 28, 5, lime)
        oval(72, 159, 18, 3, '#eaffb8')
        // Stepped neon-purple & cyan transit tracks
        for (const p of [
          [[0, 60], [57, 60], [83, 69], [112, 69], [132, 78], [310, 78]],
          [[305, 99], [275, 111], [235, 111], [211, 119], [111, 119], [65, 128], [0, 128]],
          [[301, 145], [245, 145], [206, 154], [177, 154], [122, 171], [0, 171]],
        ]) {
          line(p, '#a35fff', 7)
          line(p, '#2e114b', 4)
          line(p, aqua, 1.5)
        }
        // Two-car orange monorail capsule with glowing cyan windows & motion streak
        rect(277, 58, 24, 4, 'rgba(255,184,51,.55)')
        rect(281, 64, 18, 3, 'rgba(56,242,255,.5)')
        for (const x of [192, 237]) {
          rect(x, 52, 40, 20, '#ff5421')
          rect(x + 5, 47, 30, 27, tangerine)
          rect(x + 4, 51, 32, 12, lemon)
          for (const j of [7, 21]) {
            rect(x + j, 52, 12, 9, '#2c0b46')
            rect(x + j + 2, 54, 8, 5, aqua)
          }
          rect(x + 3, 66, 34, 3, ice)
          rect(x + 6, 47, 29, 3, '#ffe970')
        }
        rect(188, 57, 5, 6, ice)
        // Three hanging capture specimen canisters at upper right (with tiny glowing ghost silhouettes!)
        for (let i = 0; i < 3; i++) {
          const x = 215 + 24 * i
          rect(x + 2, 8, 12, 6, blue)
          rect(x, 14, 16, 19, [mint, pink, lemon][i])
          rect(x + 3, 17, 10, 13, '#160b36')
          rect(x + 5, 20, 6, 7, ice)
          rect(x + 6, 22, 1, 2, ink)
          rect(x + 9, 22, 1, 2, ink)
        }
        // Cute 3-eyed yellow stock robot sprite with antenna & handheld scanner pad
        rect(240, 108, 4, 10, aqua)
        rect(239, 105, 6, 5, lemon)
        for (const x of [228, 252]) {
          rect(x, 141, 6, 10, lemon)
          rect(x - 4, 149, 13, 5, tangerine)
        }
        rect(221, 121, 43, 20, tangerine)
        rect(225, 118, 35, 26, lemon)
        rect(225, 124, 35, 14, navy)
        for (const x of [229, 240, 251]) rect(x, 128, 5, 6, '#55ffff')
        rect(210, 129, 11, 9, aqua)
        rect(212, 131, 7, 5, lime)
        line([[7, 36], [28, 15], [83, 15]], aqua, 3)
        line([[267, 180], [282, 166], [292, 144]], '#f1b2ff', 3)
        // Crisp backlit NIGHT SWEEP stencil plate
        rect(0, 197, 305, 58, lime)
        a.strokeStyle = ink
        a.lineWidth = 4
        a.strokeRect(5, 202, 295, 48)
        for (const [rx, ry] of [[12, 209], [293, 209], [12, 243], [293, 243]])
          rect(rx - 2, ry - 2, 4, 4, ink)
        a.fillStyle = ink
        a.font = 'italic 900 42px ' + BLACK
        a.textAlign = 'center'
        a.textBaseline = 'middle'
        a.fillText('NIGHT SWEEP', 152, 226, 266)
        // Three distinct handheld pixel worlds matching 07.png
        levels.forEach(([x, y, w, h], i) => {
          a.save()
          a.translate(x, y)
          rect(0, 0, w, h, ['#1b145c', '#161f5e', '#380e62'][i])
          stars(0, 0, w - 5, h - 5)
          if (i === 0) {
            // Stage 0: Golden haunted clocktower citadel + cyan crescent moon
            oval(34, 20, 10, 10, aqua)
            oval(38, 18, 8, 8, '#1b145c')
            for (let k = 0; k < 4; k++) {
              rect(34 + 17 * k, 66 - 14 * k, 132 - 34 * k, 6, gold)
              rect(44 + 17 * k, 54 - 14 * k, 112 - 34 * k, 12, k % 2 ? '#6b38b5' : '#4b2490')
              for (const wx of [68, 96, 124]) if (wx > 44 + 17 * k && wx < 146 - 17 * k) rect(wx, 57 - 14 * k, 7, 7, lemon)
            }
            rect(95, 8, 10, 16, lemon)
            rect(92, 16, 16, 5, gold)
          }
          if (i === 1) {
            // Stage 1: Neon cyan/magenta ghost corridor & skyline arches
            for (let k = 0; k < 11; k++) {
              const hh = 16 + ((k * 13) % 44)
              rect(12 + k * 16, 72 - hh, 12, hh, k % 3 ? aqua : pink)
              rect(15 + k * 16, 75 - hh, 6, hh - 4, '#3e1b85')
            }
            oval(100, 44, 32, 22, 'rgba(56,242,255,.35)')
            oval(100, 44, 18, 12, mint)
            rect(95, 41, 3, 5, ink)
            rect(103, 41, 3, 5, ink)
          }
          if (i === 2) {
            // Stage 2: Cosmic saucer transit rings + vertical lime tractor beam & floating ghost
            for (let k = 0; k < 3; k++) {
              oval(99, 62 - 18 * k, 84 - k * 18, 10, k === 1 ? aqua : '#ff64de')
              oval(99, 62 - 18 * k, 75 - k * 18, 7, '#26094d')
            }
            a.fillStyle = 'rgba(196,255,28,.45)'
            a.beginPath()
            a.moveTo(99, 14)
            a.lineTo(66, 74)
            a.lineTo(132, 74)
            a.closePath()
            a.fill()
            rect(95, 8, 10, 10, lemon)
            oval(99, 50, 14, 10, ice)
            rect(94, 47, 3, 4, ink)
            rect(102, 47, 3, 4, ink)
          }
          a.restore()
        })
      },
      false,
    )
    pixel.map.magFilter = T.NearestFilter
    function eye(x, y, z, r, teeth = 18) {
      disc(x, y, z, r * 1.16, r * 1.16, '#8f2811', teeth)
      loft([[x, y, z, r, tangerine], [x, y, z + r * 0.32, r, '#ff8e21'], [x, y, z + r * 0.42, r * 0.76, gold]], tangerine, teeth)
      for (let j = 0; j < teeth; j++) {
        const t = (tau * j) / teeth
        face(
          [[0.8, -0.1, 0.42], [1.11, -0.1, 0.26], [1.11, 0.1, 0.26], [0.8, 0.1, 0.42]].map(([u, v, d]) => [x + r * (u * cos(t) - v * sin(t)), y + r * (u * sin(t) + v * cos(t)), z + r * d]),
          j % 2 ? tangerine : '#ffcf4d',
        )
      }
      jewel(x, y, z + r * 0.4, 0.74 * r, 0.74 * r, 0.44 * r, '#fff6de', 10)
      disc(x - r * 0.14, y - r * 0.12, z + r * 0.85, r * 0.49, r * 0.49, '#75ec18', 12)
      disc(x - r * 0.18, y - r * 0.16, z + r * 0.87, r * 0.3, r * 0.3, black, 10)
      disc(x - r * 0.31, y + r * 0.04, z + r * 0.89, r * 0.13, r * 0.13, ice, 6)
      disc(x - r * 0.05, y - r * 0.26, z + r * 0.89, r * 0.06, r * 0.06, mint, 5)
      if (teeth >= 20) glowAt(x - r * 0.14, y - r * 0.12, z + r * 0.9, r * 0.92, r * 0.92, lime, 0.28)
    }
    function sprite(x, y, z, s) {
      place(x, y, z, 0, 0, 0, s, () => {
        loft(
          [
            [-0.22, -0.1, 0, 0.005],
            [-0.13, -0.052, 0, 0.032],
            [-0.065, -0.062, 0, 0.048],
            [0, 0, 0, 0.072],
            [0.03, 0.056, 0, 0.056],
            [0.039, 0.074, 0, 0.025],
          ],
          '#f4ffde',
          8,
        )
        loft([[-0.2, -0.09, 0, 0.012], [-0.06, -0.06, 0, 0.06], [0, 0, 0, 0.088], [0.035, 0.066, 0, 0.042]], mint, 8, glass, 0.26)
        for (const u of [-0.011, 0.036]) disc(u, 0.022 + u * 0.2, 0.072, 0.011, 0.022, plum, 6)
        glowAt(-0.025, 0, 0.08, 0.24, 0.18, lime, 0.48)
      })
    }
    function hunt(x, y, z, size, large) {
      place(x, y, z, 0, 0, 0, size, () => {
        print(0, 0, 0, 1.15, 0.795, monitor, 0.1)
        // Convex smoked-glass CRT highlight bands on the main playfield
        if (large) {
          face([[-0.52, 0.36, 0.018], [-0.34, 0.36, 0.018], [-0.52, 0.1, 0.018]], [ice, aqua, aqua], glass, 1, [0.18, 0.08, 0.05])
          face([[0.38, -0.34, 0.018], [0.52, -0.34, 0.018], [0.52, -0.12, 0.018]], [orchid, ice, orchid], glass, 1, [0.07, 0.16, 0.07])
        }
        print(0, 0.732, 0.045, 1.43, 0.757)
        print(0, large ? -0.404 : -0.462, 0.055, 0.78, 0.134, title, 0.13)
        const ex = 0.226,
          ey = 0.567
        eye(ex, ey, 0.052, 0.114, large ? 24 : 10)
        // Crisp multi-layered volumetric lime targeting beam sweeping down-left onto the ghost
        face(
          [[ex - 0.024, ey - 0.022, 0.154], [-0.56, -0.31, 0.028], [-0.1, -0.31, 0.028]],
          ['#a6ff12', '#ceff09', '#d8ff24'],
          glass,
          1,
          [0.36, 0.44, 0.42],
        )
        face([[ex - 0.024, ey - 0.022, 0.156], [-0.44, -0.308, 0.03], [-0.16, -0.308, 0.03]], lime, flare, 0.86, 0.44)
        if (large) {
          // Crisp bright lime beam rim rays & elliptical platform spotlight pool
          face([[ex - 0.024, ey - 0.022, 0.157], [-0.555, -0.31, 0.031], [-0.51, -0.31, 0.031]], [ice, lime, lime], flare, 1, 0.52)
          face([[ex - 0.024, ey - 0.022, 0.157], [-0.14, -0.31, 0.031], [-0.1, -0.31, 0.031]], [ice, lime, lime], flare, 1, 0.46)
          disc(-0.29, -0.24, 0.031, 0.23, 0.065, lime, 12, glass, 0.44)
          disc(-0.29, -0.24, 0.033, 0.15, 0.04, ice, 10, flare, 0.5)
          glowAt(-0.29, -0.19, 0.036, 0.34, 0.25, lime, 0.48)
        } else {
          glowAt(-0.305, -0.178, 0.033, 0.29, 0.235, lime, 0.4)
        }
        sprite(-0.26, -0.164, 0.044, 1.08)
      })
    }
    // ===================================================================================
    // HERO GHOUL PATROL ARCADE DEMO KIOSK
    // Deeply stepped violet/indigo cabinet with beveled neon-aqua side trim, backlit
    // marquee, volumetric targeting beam, twin joysticks + rotary dial & glowing buttons.
    // ===================================================================================
    place(0.015, 0, 0.17, 0, 0, 0.18, 1, () => {
      for (const side of two) {
        slab(side * 0.49, 0.088, 0.048, 0.264, 0.176, 0.785, ink, 0.025)
        slab(side * 0.49, 0.107, 0.439, 0.256, 0.116, 0.028, '#514065', 0.016)
        // Beveled neon-aqua outer foot corner trim
        slab(side * 0.626, 0.095, 0.18, 0.024, 0.12, 0.48, aqua, 0.008)
        label(side * 0.49, 0.168, 0.455, 0.19, 0.018, aqua)
      }
      slab(0, 0.437, 0, 1.39, 0.608, 0.686, plum, 0.065)
      slab(0, 0.4, 0.345, 1.26, 0.49, 0.065, ink, 0.059)
      for (const side of two) {
        slab(side * 0.647, 0.4, 0.345, 0.086, 0.504, 0.14, grape, 0.031)
        // Vertical beveled neon-aqua side trim rails flanking the lower waist
        slab(side * 0.698, 0.405, 0.355, 0.026, 0.47, 0.075, aqua, 0.008)
        glowAt(side * 0.705, 0.405, 0.4, 0.06, 0.24, aqua, 0.22)
        label(side * 0.459, 0.429, 0.385, 0.18, 0.395, black, 0.04)
        for (let i = 0; i < 4; i++) {
          slab(side * 0.459, 0.302 + 0.087 * i, 0.401, 0.135, 0.047, 0.046, grape, 0.012)
          label(side * 0.459, 0.302 + 0.087 * i, 0.426, 0.11, 0.012, orchid)
        }
      }
      // Lit cartridge/return pocket with parted purple rubber flaps & 3-eyed lilac imp stowaway
      slab(0, 0.44, 0.395, 0.67, 0.353, 0.05, grape, 0.05)
      label(0, 0.44, 0.422, 0.611, 0.291, black, 0.03)
      glowAt(0, 0.43, 0.43, 0.34, 0.2, pink, 0.3)
      jewel(0, 0.41, 0.447, 0.175, 0.14, 0.076, '#9c62e8')
      // Imp forehead ridge & tiny peeking fingers on lower rubber flap
      jewel(0, 0.495, 0.46, 0.078, 0.038, 0.034, orchid, 6)
      for (const s of two) for (let f = 0; f < 2; f++) jewel(s * (0.125 + f * 0.032), 0.345, 0.538, 0.018, 0.022, 0.02, orchid, 6)
      for (const u of [-1, 0, 1]) {
        const y = 0.425 - 0.019 * Math.abs(u)
        disc(u * 0.094, y, 0.535, 0.044, 0.052, plum)
        disc(u * 0.094, y, 0.538, 0.033, 0.041, '#ff7b58')
        disc(u * 0.094, y, 0.54, 0.015, 0.023, lemon)
        disc(u * 0.094 - 0.009, y + 0.012, 0.542, 0.007, 0.009, ice, 5)
        glowAt(u * 0.094, y, 0.543, 0.11, 0.118, pink, 0.48)
      }
      for (const s of two)
        face(
          [
            [-0.3, 0.44 + s * 0.137, 0.43],
            [0.3, 0.44 + s * 0.137, 0.43],
            [0.24, 0.44 + s * 0.091, 0.536],
            [0, 0.44 + s * 0.073, 0.536],
            [-0.245, 0.44 + s * 0.087, 0.536],
          ],
          ['#4a2157', grape, '#572174', orchid, plum],
        )
      // Sculpted upper hood with stepped violet/indigo cheeks & beveled neon-aqua trim
      slab(0, 1.415, -0.037, 1.43, 1.45, 0.678, ink, 0.176)
      slab(0, 1.411, 0.303, 1.42, 1.193, 0.081, grape, 0.153)
      slab(0, 1.422, 0.342, 1.29, 0.953, 0.063, '#9954bd', 0.146)
      slab(0, 1.422, 0.367, 1.225, 0.883, 0.068, black, 0.126)
      // Glowing neon-aqua inner screen rim & beveled upper cheek accent rails
      for (const s of two) {
        slab(s * 0.605, 1.422, 0.404, 0.022, 0.74, 0.018, aqua, 0.006)
        slab(s * 0.716, 1.41, 0.298, 0.034, 1.02, 0.072, aqua, 0.012)
        slab(s * 0.726, 1.41, 0.325, 0.018, 0.94, 0.026, ice, 0.005)
        glowAt(s * 0.735, 1.41, 0.345, 0.075, 0.52, aqua, 0.24)
        // Stepped shoulder armor gussets & corner hex bolts
        slab(s * 0.685, 1.89, 0.24, 0.095, 0.16, 0.18, violet, 0.025)
        rivet(s * 0.66, 1.92, 0.335, 0.018, gold)
      }
      // Backlit NIGHT SWEEP stencil housing with aqua corner pips
      slab(0, 1.018, 0.401, 0.855, 0.186, 0.1, plum, 0.064)
      slab(0, 1.018, 0.446, 0.825, 0.156, 0.024, ink, 0.052)
      for (const s of two) rivet(s * 0.402, 1.018, 0.46, 0.014, aqua)
      glowAt(0, 1.018, 0.468, 0.46, 0.13, lime, 0.26)
      // Twin shoulder speaker grilles with neon-aqua & lime outer rings + corner bolts
      for (const s of two) {
        for (const [r, c, z] of [
          [0.182, aqua, 0.338],
          [0.17, lime, 0.346],
          [0.156, grape, 0.365],
          [0.13, plum, 0.368],
          [0.112, '#674c85', 0.37],
        ])
          disc(0.573 * s, 1.84, z, r, r, c, 8)
        for (let j = -2; j <= 2; j++)
          for (let i = -2; i <= 2; i++) if (i * i + j * j < 6) disc(0.573 * s + 0.033 * i, 1.84 + 0.032 * j, 0.375, 0.011, 0.012, black, 5)
        for (const y of [0.967, 1.65]) {
          disc(0.566 * s, y, 0.407, 0.036, 0.036, plum)
          disc(0.566 * s, y, 0.409, 0.022, 0.022, '#d694ea', 6)
          rivet(0.566 * s, y, 0.41, 0.011, aqua)
        }
        place(0.72 * s, 1.375, -0.01, 0, 0, (s * PI) / 2, 1, () => {
          label(0, 0, 0, 0.53, 0.902, plum, 0.094)
          // Side vertical neon-aqua framing strips flanking the angled violet gills
          for (const sx of [-0.275, 0.275]) slab(sx, 0, 0.012, 0.028, 0.86, 0.028, aqua, 0.008)
          for (let i = 0; i < 6; i++) {
            const y = 0.32 - i * 0.116
            face([[-0.22, y, 0], [0.22, y, 0], [0.2, y - 0.077, 0.052], [-0.2, y - 0.077, 0.052]], ['#d756ef', grape, plum, grape])
            label(0, y - 0.068, 0.053, 0.36, 0.012, orchid)
          }
          for (const h of [-0.56, -1.04]) label(0, h, -0.003, 0.61, 0.042, lime)
        })
      }
      place(0, 1.44, -0.383, 0, 0, PI, 1, () => {
        label(0, 0, 0, 1.21, 1.14, plum, 0.12)
        print(0, 0.225, 0.003, 1.08, 0.59)
        eye(0.17, 0.096, 0.006, 0.083, 12)
        for (let i = 0; i < 5; i++) label(0, -0.19 - 0.065 * i, 0.01, 0.87, 0.029, ink)
      })
      // Scalloped backlit GHOUL PATROL marquee header with stepped 3D purple/aqua rim & aura
      const rim = mould.map(([u, v]) => [(u - 0.5) * 1.51, 2.154 + (0.5 - v) * 0.808, 0.442])
      const back = rim.map(([x, y]) => [x, y, 0.148])
      rim.forEach((p, i) => {
        const j = (i + 1) % rim.length
        face([[0, 2.154, 0.442], p, rim[j]], '#b538c8')
        face([[0, 2.154, 0.148], back[i], back[j]], plum)
        face([p, rim[j], back[j], back[i]], [orchid, grape, ink, plum])
      })
      wire([...rim, rim[0]], 0.016, aqua, 5)
      glowAt(0, 2.16, 0.43, 0.92, 0.54, orchid, 0.36)
      glowAt(0, 2.16, 0.13, 0.88, 0.48, grape, 0.28)
      hunt(0, 1.422, 0.405, 1, true)
      // Tilted cantilevered control deck: rotary eyeball scanner + TWIN chunky joysticks + 3 glowing buttons
      place(0, 0.718, 0.457, 0, -1.31, 0, 1, () => {
        slab(0, 0, 0, 1.52, 0.539, 0.173, ink, 0.062)
        slab(0, 0, 0.094, 1.427, 0.486, 0.043, '#534479', 0.045)
        for (const s of two) {
          slab(0.708 * s, 0, 0.078, 0.093, 0.545, 0.14, grape, 0.034)
          slab(0.756 * s, 0, 0.084, 0.022, 0.5, 0.055, aqua, 0.008)
          label(0.537 * s, -0.254, 0.095, 0.19, 0.024, lime)
          glowAt(0.537 * s, -0.254, 0.1, 0.13, 0.04, lime, 0.26)
        }
        // Glowing neon-aqua front trim bar along the deck nose
        label(0, -0.262, 0.092, 0.64, 0.022, aqua)
        glowAt(0, -0.262, 0.098, 0.36, 0.04, aqua, 0.28)
        // Broad glowing orange rotary scanner eyeball dial on the left
        disc(-0.41, -0.02, 0.121, 0.22, 0.218, aqua, 18)
        disc(-0.41, -0.02, 0.123, 0.202, 0.2, black, 16)
        eye(-0.41, -0.02, 0.131, 0.152, 24)
        // TWIN chunky arcade joysticks (primary orchid ball-top + companion neon-aqua ball-top)
        for (const [jx, jy, ballC, shaftC, bootC, tiers] of [
          [-0.04, -0.052, orchid, '#b294dc', grape, 4],
          [0.165, 0.058, aqua, '#96ecff', violet, 3],
        ]) {
          disc(jx, jy, 0.12, 0.112, 0.112, black, 12)
          for (let k = 0; k < tiers; k++)
            loft([[jx, jy, 0.122 + k * 0.021, 0.098 - 0.015 * k], [jx, jy, 0.145 + k * 0.021, 0.068 - 0.013 * k]], k % 2 ? bootC : ink, 10)
          wire([[jx, jy, 0.122 + tiers * 0.021], [jx, jy, 0.195 + tiers * 0.014]], 0.023, shaftC, 8)
          jewel(jx, jy, 0.21 + tiers * 0.014, 0.068, 0.068, 0.068, ballC, 10)
          disc(jx - 0.022, jy + 0.022, 0.272 + tiers * 0.014, 0.02, 0.02, ice, 6)
          glowAt(jx, jy, 0.22 + tiers * 0.014, 0.13, 0.13, ballC, 0.28)
        }
        // Three glowing convex arcade action buttons (hot pink, lemon, electric lime)
        for (const [u, v, c] of [[0.345, -0.052, pink], [0.508, -0.018, lemon], [0.43, 0.105, lime]]) {
          disc(u, v, 0.121, 0.09, 0.089, ink, 12)
          disc(u, v, 0.124, 0.078, 0.078, navy, 10)
          jewel(u, v, 0.146, 0.07, 0.07, 0.048, c, 10)
          disc(u - 0.02, v + 0.02, 0.194, 0.018, 0.018, ice, 6)
          glowAt(u, v, 0.182, 0.14, 0.14, c, 0.34)
        }
        glowAt(-0.38, 0.037, 0.24, 0.44, 0.24, lime, 0.28)
      })
    })

    // ===================================================================================
    // PLAYFUL GLOWING TRANSLUCENT-MINT/LIME HOLOGRAPHIC GHOST
    // Leaping dynamically out of the upper-left suction collar (strictly y >= 1.94m, clear of floor & door!)
    // ===================================================================================
    // Flanged metallic-violet suction collar with neon-aqua ring, golden rivets & glowing plasma lip
    loft(
      [
        [-0.49, 1.939, 0.46, 0.192, plum],
        [-0.634, 2.02, 0.532, 0.25, grape],
        [-0.674, 2.061, 0.546, 0.264, orchid],
        [-0.688, 2.075, 0.556, 0.22, aqua],
        [-0.694, 2.082, 0.56, 0.195, ink],
      ],
      grape,
      12,
    )
    glowAt(-0.685, 2.07, 0.565, 0.3, 0.3, lime, 0.36)
    for (let k = 0; k < 6; k++) {
      const an = (tau * k) / 6
      rivet(-0.645 + 0.235 * cos(an) * 0.35, 2.03 + 0.235 * sin(an), 0.545 + 0.235 * cos(an) * 0.85, 0.014, gold)
    }
    // Sweeping S-curve comet tail: solid mint core + inflated translucent mint/lime holographic outer shell!
    const tailPts = [
      [-0.669, 2.05, 0.56, 0.118, '#00bf9a'],
      [-0.79, 2.24, 0.657, 0.152, mint],
      [-0.988, 2.367, 0.827, 0.126, '#45f0bf'],
      [-1.14, 2.375, 0.949, 0.164, '#25d4a8'],
      [-1.32, 2.403, 1.178, 0.244, mint],
      [-1.469, 2.585, 1.29, 0.322, '#b8ffd4'],
    ]
    loft(tailPts, mint, 10)
    loft(
      tailPts.map(([x, y, z, r], i) => [x, y, z, r * 1.26, i % 2 ? lime : mint]),
      mint,
      10,
      glass,
      0.26,
    )
    for (const [gx, gy, gz, gr] of [[-0.84, 2.28, 0.72, 0.28], [-1.12, 2.39, 0.96, 0.34], [-1.36, 2.47, 1.2, 0.42]])
      glowAt(gx, gy, gz, gr, gr, lime, 0.22)
    // Coiled hot-pink energy tether + sparkling holographic voxel crumbs spilling into the collar
    const tether = Array.from({length: 27}, (_, j) => [
      -0.718 - j * 0.015 + 0.052 * cos(j * 1.07),
      2.008 + j * 0.01 + 0.056 * sin(j * 1.07),
      0.625 + j * 0.012,
    ])
    wire(tether, 0.015, pink, 5)
    for (let i = 0; i < 16; i++) {
      const vx = -0.56 - 0.5 * Math.abs(sin(i * 1.92)),
        vy = 2.06 + 0.52 * Math.abs(sin(i * 0.61)),
        vz = 0.46 + 0.28 * cos(i),
        vs = 0.03 + (i % 3) * 0.017
      const vc = [mint, lime, aqua, orchid][i % 4]
      slab(vx, vy, vz, vs, vs * 1.15, vs, vc)
      if (i % 3 === 0) glowAt(vx, vy, vz + 0.025, vs * 2.4, vs * 2.4, vc, 0.28)
    }
    // Faceted GameCube-era holographic ghost head, 3 glowing eye sockets, scooped mouth & forked reaching arms
    place(-1.53, 2.736, 1.395, 0.54, 0.28, 1.025, 1, () => {
      const headPts = [
        [0, -0.56, -0.34, 0.188, '#26c8a2', 0.212],
        [0, -0.42, -0.147, 0.312, mint, 0.31],
        [0, -0.23, -0.063, 0.462, '#88ffb8', 0.386],
        [0, 0.064, -0.043, 0.498, '#c2ffe0', 0.406],
        [0, 0.3, -0.025, 0.428, '#e8fff4', 0.356],
        [0, 0.47, -0.015, 0.272, ice, 0.224],
        [0, 0.53, 0, 0.11, ice, 0.108],
      ]
      loft(headPts, ice, 10)
      // Translucent glowing mint-to-lime holographic aura shell enveloping the head
      loft(
        headPts.map(([x, y, z, r, c, h], i) => [x, y, z, r * 1.17, i < 3 ? lime : mint, h * 1.17]),
        mint,
        10,
        glass,
        0.24,
      )
      // Three staggered plum eye wells with turquoise bevels, glowing hot-apricot pupils & pink glints
      for (const [x, y, w, h] of [[-0.201, 0.151, 0.102, 0.184], [0.181, 0.16, 0.116, 0.172], [-0.014, -0.026, 0.08, 0.142]]) {
        jewel(x, y, 0.324, w * 1.23, h * 1.16, 0.054, '#5ed4b0')
        jewel(x, y, 0.352, w, h, 0.062, '#300d38')
        disc(x + 0.012, y - 0.045, 0.418, 0.036, 0.046, '#ff8437')
        disc(x + 0.019, y - 0.039, 0.421, 0.018, 0.028, '#fff8a8')
        disc(x - 0.018, y + 0.035, 0.422, 0.011, 0.014, ice, 5)
        glowAt(x + 0.012, y - 0.045, 0.425, 0.135, 0.15, pink, 0.34)
      }
      // Expressive scooped mouth cavern with glowing lime inner rim & ice-mint lower lip
      jewel(0.013, -0.301, 0.262, 0.31, 0.178, 0.089, '#3dd496')
      jewel(0.015, -0.291, 0.288, 0.258, 0.14, 0.085, '#05573c')
      glowAt(0.015, -0.291, 0.36, 0.22, 0.11, lime, 0.26)
      wire([[-0.224, -0.34, 0.323], [-0.114, -0.408, 0.348], [0.058, -0.428, 0.338], [0.218, -0.368, 0.32]], 0.031, '#d4ffd2')
      // Dynamic 3-pronged forked ghostly arms reaching playfully outward & toward the cabinet hood
      for (const s of two) {
        const armPts = [
          [s * 0.263, -0.325, -0.061, 0.13],
          [s * 0.491, -0.341, 0.018, 0.08],
          [s * 0.64, -0.17, 0.126, 0.12],
          [s * 0.792, -0.224, 0.225, 0.084],
          [s * 0.805, -0.435, 0.29, 0.018],
        ]
        loft(armPts, '#b5ffbe', 7)
        loft(
          armPts.map(([x, y, z, r]) => [x, y, z, r * 1.22]),
          lime,
          7,
          glass,
          0.22,
        )
        loft([[s * 0.667, -0.23, 0.155, 0.058], [s * 0.63, -0.322, 0.222, 0.048], [s * 0.668, -0.398, 0.268, 0.012]], mint, 6)
        loft([[s * 0.735, -0.2, 0.195, 0.046], [s * 0.845, -0.27, 0.248, 0.038], [s * 0.915, -0.35, 0.282, 0.01]], lime, 6)
      }
      glowAt(0, 0, -0.37, 1.24, 1.06, mint, 0.38)
      glowAt(0, 0.08, 0.12, 0.85, 0.72, lime, 0.18)
    })

    // ===================================================================================
    // RIGHT-HAND 3-TIER RETAIL CONTROLLER & FIGURE RACK (G1/E)
    // Backlit royal-blue/violet frame with warm golden edge trim, 3 chunky handhelds,
    // boxed Ghoul Patrol blister packs + glowing transparent dome pods, & starter kits!
    // ===================================================================================
    // Top-row colorways: 0 Yellow/Teal, 1 Cobalt/Orange-Berry, 2 Translucent Lime/Violet
    const padColors = [['#ffc928', '#10b8a8', '#ff5e3a'], ['#2569fc', '#ff5e34', lime], ['#14c27a', grape, lemon]]
    function controller(x, y, z, i, full) {
      const [left, right, button] = padColors[i]
      place(x, y, z, full ? 0 : 0.255, full ? -0.192 : 0, 0, full ? 1 : 0.843, () => {
        if (i === 1) {
          // Split snap-together Cobalt + Orange/Raspberry pad with golden center locking clasp
          slab(-0.134, 0, 0, 0.258, 0.256, 0.104, left, 0.05)
          slab(0.134, 0, 0, 0.258, 0.256, 0.104, right, 0.05)
          slab(0.134, -0.086, 0.012, 0.22, 0.072, 0.088, pink, 0.024)
          slab(0, 0, 0.008, 0.044, 0.26, 0.096, gold, 0.012)
          for (let k = 0; k < 3; k++) slab(0, 0.083 - 0.077 * k, 0.056, 0.048, 0.035, 0.018, lemon, 0.006)
          // Top shoulder triggers
          slab(-0.17, 0.132, -0.005, 0.12, 0.028, 0.062, aqua, 0.01)
          slab(0.17, 0.132, -0.005, 0.12, 0.028, 0.062, lemon, 0.01)
        } else if (i === 0) {
          // Chunky Yellow/Teal octagonal tactile handheld with contoured teal grips & bumpers
          slab(0, 0, 0, 0.538, 0.27, 0.096, left, 0.082)
          for (const s of two) {
            slab(s * 0.215, -0.006, 0.008, 0.138, 0.224, 0.098, right, 0.054)
            slab(s * 0.185, 0.134, -0.005, 0.118, 0.026, 0.06, right, 0.01)
          }
          label(0, 0.128, 0.048, 0.16, 0.018, gold)
        } else {
          // Translucent Lime/Violet ghost-eared handheld with outer holographic glaze shell!
          slab(0, 0, 0, 0.538, 0.27, 0.094, left, 0.06)
          slab(0, 0, 0, 0.564, 0.292, 0.11, lime, 0.068, glass, 0.26)
          for (const s of two) {
            slab(s * 0.208, -0.024, 0.008, 0.154, 0.244, 0.096, right, 0.062)
            slab(s * 0.185, 0.136, -0.005, 0.11, 0.026, 0.058, orchid, 0.01)
          }
        }
        // Recessed screen bezel with crisp pixel stage & inner aqua/gold highlight
        slab(0, 0.025, 0.056, 0.286, 0.188, 0.044, i === 2 ? '#24104d' : navy, 0.028)
        label(0, 0.025, 0.079, 0.256, 0.158, i === 0 ? aqua : i === 1 ? gold : lime, 0.02)
        print(0, 0.023, 0.081, 0.236, 0.14, levels[i], 0.073)
        // Tactile raised + D-pad on left grip
        const cross = i === 1 ? lemon : i === 2 ? orchid : '#1e1446'
        disc(-0.204, -0.003, 0.061, 0.064, 0.064, ink, 10)
        for (const [w, h] of [[0.1, 0.034], [0.034, 0.1]])
          slab(-0.204, -0.003, 0.07, w, h, 0.032, cross, 0.005)
        disc(-0.204, -0.003, 0.088, 0.014, 0.014, ink, 6)
        // 4 glossy domed action buttons on right grip
        const btnAlts = [['#ff5e3a', '#10b8a8', lemon, '#ff5e3a'], [lime, lemon, pink, aqua], [lemon, pink, aqua, lime]][i]
        loop(4, (u, v, k) => {
          const bx = 0.204 + 0.039 * u,
            by = 0.004 + 0.038 * v
          disc(bx, by, 0.062, 0.026, 0.026, ink)
          if (full) {
            jewel(bx, by, 0.076, 0.022, 0.022, 0.02, btnAlts[k], 6)
            disc(bx - 0.006, by + 0.006, 0.096, 0.006, 0.006, ice, 4)
          } else disc(bx, by, 0.077, 0.021, 0.021, btnAlts[k])
        })
        // Ribbed center thumb roller wheel + dual speaker dot grids
        slab(0, -0.102, 0.064, 0.16, 0.054, 0.032, ink, 0.014)
        for (let k = -3; k <= 3; k++) label(k * 0.016, -0.101, 0.083, 0.013, 0.04, i === 1 ? orchid : k % 2 ? lemon : tangerine)
        if (full)
          for (const s of two)
            for (let k = 0; k < 4; k++) disc(s * (0.124 + 0.014 * (k % 2)), -0.076 - 0.014 * (k >> 1), 0.061, 0.0055, 0.0055, ink, 5)
        // Pad 2 signature sculpted glowing mint-white mini-ghost lobes gripping the shoulders
        if (i === 2)
          for (const s of two) {
            place(0.196 * s, 0.116, 0.062, s * -0.34, 0, 0, 0.54, () => {
              loft(
                [
                  [0.12 * s, -0.185, 0, 0.006],
                  [s * 0.103, -0.105, 0, 0.045],
                  [s * 0.03, -0.099, 0, 0.044],
                  [0, 0, 0, 0.116],
                  [0, 0.068, 0, 0.086],
                  [0, 0.102, 0, 0.036],
                ],
                '#d2ffde',
                7,
              )
              loft([[s * 0.103, -0.105, 0, 0.056], [0, 0, 0, 0.134], [0, 0.095, 0, 0.046]], lime, 7, glass, 0.22)
              for (const t of two) disc(0.039 * t, 0.008, 0.124, 0.02, 0.04, plum)
              glowAt(0, 0.02, 0.11, 0.16, 0.16, mint, 0.24)
            })
          }
      })
    }
    function capsule(x, y, z, r, h) {
      loft(
        [
          [x, y, z, r],
          [x, y + h - r, z, r],
          [x, y + h - 0.42 * r, z, 0.84 * r],
          [x, y + h - 0.11 * r, z, 0.49 * r],
          [x, y + h, z, 0.14 * r],
        ],
        '#c4d0ff',
        12,
        glass,
        0.22,
      )
      // Crisp curved glass highlight streak + golden dome top finial cap
      wire(
        [
          [x - r * 0.78, y + 0.048, z + r * 0.6],
          [x - r * 0.78, y + h - r, z + r * 0.6],
          [x - r * 0.6, y + h - r * 0.48, z + r * 0.58],
          [x - r * 0.4, y + h - r * 0.25, z + r * 0.44],
        ],
        r * 0.042,
        ice,
        5,
      )
      wire([[x + r * 0.66, y + 0.07, z + r * 0.68], [x + r * 0.66, y + h - r * 1.1, z + r * 0.68]], r * 0.022, aqua, 4, glass, 0.45)
      jewel(x, y + h + 0.004, z, r * 0.18, r * 0.1, r * 0.18, gold, 8)
      glowAt(x, y + h - 0.01, z + 0.062, r * 0.88, r * 0.42, '#ffb84d', 0.62)
    }
    place(2.2, 0, 0.65, 0, 0, 0, 1, () => {
      // Bold backlit royal-blue/violet rear casework panels with luminous vertical gradient!
      slab(0, 0.955, -0.254, 1.91, 1.789, 0.048, '#1d2466')
      slab(0, 0.928, -0.059, 1.92, 1.55, 0.131, '#291e56')
      for (const [y0, y1, cBot, cTop] of [
        [0.28, 0.88, '#1c2a7d', '#4b229a'],
        [0.9, 1.34, '#223594', '#632bb8'],
        [1.36, 1.82, '#2640ad', '#7a38cc'],
      ]) {
        face([[-0.9, y0, 0.01], [0.9, y0, 0.01], [0.9, y1, 0.01], [-0.9, y1, 0.01]], [cBot, cBot, cTop, cTop])
        glowAt(0, (y0 + y1) / 2, 0.024, 0.92, (y1 - y0) * 0.62, '#5e46ff', 0.18)
      }
      slab(0, 0.189, -0.179, 2.031, 0.27, 0.506, navy, 0.034)
      label(0, 0.28, 0.078, 1.92, 0.018, gold)
      // Stepped electric royal-blue cheeks with sky-cyan inner bevels, hazard stripes & bolts
      for (const s of two) {
        slab(s * 0.956, 0.974, -0.214, 0.106, 1.836, 0.68, cobalt, 0.043)
        slab(s * 0.968, 0.66, 0.079, 0.094, 1.206, 0.252, blue, 0.041)
        slab(s * 0.918, 0.974, 0.115, 0.018, 1.76, 0.024, '#60b4ff', 0.006)
        for (const h of [0.179, 0.867, 1.345, 1.824]) rivet(s * 0.969, h, h > 1.3 ? 0.134 : 0.21, 0.022, gold)
        // Crisp diagonal yellow/black hazard chevrons on lower cheek fronts
        for (let k = 0; k < 3; k++) {
          const x = s * 0.966,
            y = 0.96 + k * 0.088
          face(
            [[x - 0.042, y, 0.208], [x + 0.042, y + 0.046, 0.208], [x + 0.042, y + 0.09, 0.208], [x - 0.042, y + 0.044, 0.208]],
            k % 2 ? gold : lemon,
          )
        }
        place(1.015 * s, 1, -0.285, 0, 0, (s * PI) / 2, 1, () => {
          label(0, 0, 0.001, 0.556, 1.48, navy, 0.082)
          print(0, 0.25, 0.004, 0.501, 0.33)
          eye(0.078, 0.178, 0.009, 0.045, 10)
          for (let i = 0; i < 3; i++) label(0, -0.43 + i * 0.083, 0.004, 0.398, 0.038, blue)
        })
      }
      // Top cornice header beam with warm golden-amber front molding strip
      slab(0, 1.851, -0.184, 2.012, 0.096, 0.606, cobalt, 0.038)
      slab(0, 1.856, 0.116, 1.96, 0.024, 0.024, gold, 0.008)
      // Three bold coral-red shelves trimmed with warm golden edge piping
      for (const h of [0.283, 0.905, 1.358]) {
        const edge = 0.203 - h * 0.051
        slab(0, h - 0.028, edge - 0.265, 1.918, 0.056, 0.533, '#c83245')
        slab(0, h - 0.024, edge, 1.874, 0.054, 0.032, '#ff6953')
        slab(0, h + 0.002, edge + 0.016, 1.86, 0.016, 0.014, gold, 0.004)
        label(0, h - 0.036, edge + 0.018, 1.85, 0.01, lemon)
      }
      // Top row (3 chunky controllers on glowing cradles) + Bottom row (3 angled starter kits)
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 0.595,
          [a, b] = padColors[i]
        // Recessed warm amber overhead task lamps under top canopy & shelf 2
        for (const h of [1.788, 1.292]) {
          slab(x, h, 0.049, 0.138, 0.036, 0.132, ink, 0.016)
          label(x, h - 0.014, 0.118, 0.104, 0.018, '#fff4b8')
          glowAt(x, h - 0.028, 0.134, 0.18, 0.12, '#ff9b30', 0.64)
        }
        // Glowing charging cradle with lime/aqua status bar & golden charging contacts
        slab(x, 1.397, 0.065, 0.415, 0.072, 0.202, ink, 0.027)
        slab(x, 1.434, 0.04, 0.34, 0.014, 0.09, navy, 0.005)
        for (const px of [-0.04, 0.04]) label(x + px, 1.442, 0.085, 0.02, 0.014, gold)
        label(x, 1.396, 0.168, 0.096, 0.014, i === 1 ? aqua : lime)
        glowAt(x, 1.397, 0.172, 0.12, 0.036, i === 1 ? aqua : lime, 0.42)
        controller(x, 1.572, 0.072, i, true)
        // Bottom row: subtly angled/stepped boxed controller starter kits with clear window glaze
        place(x, 0.538, 0.018, 0, 0, (i - 1) * -0.065, 1, () => {
          const boxSide = [grape, cobalt, '#128c64'][i]
          const boxFace = [violet, navy, '#184a54'][i]
          slab(0, 0, 0, 0.562, 0.504, 0.212, boxSide, 0.012)
          slab(0, 0.264, -0.003, 0.214, 0.076, 0.046, cobalt, 0.023)
          label(0, 0.27, 0.022, 0.124, 0.026, ink, 0.009)
          label(0, -0.004, 0.108, 0.514, 0.476, boxFace, 0.04)
          for (const s of two)
            for (let k = 0; k < 3; k++) {
              const u = s * 0.254,
                y = -0.008 + s * (0.026 + k * 0.067)
              face(
                [[u, y, 0.11], [u - s * 0.14, y + s * 0.114, 0.11], [u - s * 0.086, y + s * 0.114, 0.11], [u, y + s * 0.046, 0.11]],
                k === 1 ? a : b,
              )
            }
          controller(0, -0.017, 0.138, i, false)
          // Translucent die-cut box window glaze with diagonal gloss glint
          label(0, -0.022, 0.162, 0.42, 0.29, '#c8e2ff', 0.032, glass, 0.14)
          face([[-0.18, 0.11, 0.165], [-0.08, 0.11, 0.165], [-0.18, -0.06, 0.165]], [ice, aqua, aqua], glass, 1, [0.22, 0.08, 0.06])
          print(-0.149, 0.174, 0.168, 0.268, 0.15)
          eye(-0.107, 0.142, 0.17, 0.022, 8)
          sprite(0.214, -0.172, 0.138, 0.365)
          label(0, -0.233, 0.122, 0.32, 0.015, gold)
        })
        if (i !== 2) slab(x + 0.299, 0.363, 0.111, 0.015, 0.156, 0.176, '#ff5f55')
      }
      // Middle row left: 3 boxed Ghoul Patrol Night Sweep blister packs with clear faceted blister domes!
      for (let i = 0; i < 3; i++) {
        const x = -0.744 + 0.328 * i
        slab(x, 1.093, 0.055, 0.305, 0.38, 0.086, '#9935ac', 0.019)
        slab(x, 1.278, 0.046, 0.128, 0.056, 0.025, grape, 0.016)
        label(x, 1.287, 0.063, 0.086, 0.018, ink, 0.006)
        label(x, 1.093, 0.102, 0.287, 0.363, black, 0.014)
        label(x, 1.038, 0.105, 0.248, 0.176, grape, 0.028)
        hunt(x, 1.039, 0.107, 0.197, false)
        // Clear protective blister dome over the mini game unit + specular streak
        slab(x, 1.04, 0.122, 0.238, 0.205, 0.038, '#d4e4ff', 0.032, glass, 0.16)
        face([[x - 0.1, 1.13, 0.144], [x - 0.04, 1.13, 0.144], [x - 0.1, 1.01, 0.144]], [ice, aqua, aqua], glass, 1, [0.24, 0.1, 0.05])
        slab(x + 0.158, 0.941, 0.099, 0.015, 0.08, 0.146, '#ff6056')
      }
      // Middle row right: 2 glowing transparent dome pods housing cute orange & periwinkle mini-ghouls!
      for (const i of [0, 1]) {
        const x = 0.335 + i * 0.372
        loft([[x, 0.908, 0.04, 0.168, navy], [x, 0.956, 0.04, 0.156, grape], [x, 0.968, 0.04, 0.136, ink]], navy, 12)
        // Hazard-striped gold & black pedestal band + glowing aqua/lime underlight ring inside pod!
        for (let k = -2; k <= 2; k++) label(x + k * 0.056, 0.934, 0.206, 0.028, 0.034, k % 2 ? ink : gold)
        disc(x, 0.97, 0.046, 0.124, 0.124, i ? aqua : lime, 12, glass, 0.42)
        glowAt(x, 0.974, 0.056, 0.14, 0.14, i ? aqua : lime, 0.42, true)
        capsule(x, 0.96, 0.046, 0.157, 0.334)
        if (!i) {
          // Cute orange trumpet-snout mini-ghoul figurine
          loft([[x, 0.965, 0.05, 0.092], [x, 1.029, 0.05, 0.036], [x, 1.103, 0.05, 0.048], [x, 1.152, 0.05, 0.08]], '#ff8335', 10)
          jewel(x, 1.152, 0.055, 0.093, 0.086, 0.09, '#ff6335', 10)
          loft([[x - 0.022, 1.121, 0.107, 0.04], [x - 0.064, 1.108, 0.16, 0.024], [x - 0.089, 1.112, 0.19, 0.058]], '#ff9134', 8)
          disc(x - 0.094, 1.111, 0.202, 0.03, 0.046, '#8c1a16', 8)
          for (const s of two) {
            disc(x + s * 0.034, 1.162, 0.145, 0.018, 0.026, plum)
            disc(x + s * 0.034 - 0.005, 1.168, 0.148, 0.006, 0.008, ice, 5)
            label(x + s * 0.034, 1.179, 0.146, 0.045, 0.018, lemon)
          }
        } else {
          // Cute periwinkle hollow figure-8 loop mini-ghoul figurine
          const c = '#a894ff'
          loft(
            [
              [x - 0.084, 0.965, 0.063, 0.024],
              [x + 0.042, 0.993, 0.106, 0.042],
              [x + 0.07, 1.039, 0.086, 0.038],
              [x + 0.048, 1.078, 0.063, 0.032],
              [x - 0.056, 1.095, 0.086, 0.042],
              [x - 0.08, 1.132, 0.122, 0.032],
              [x - 0.036, 1.168, 0.098, 0.028],
              [x + 0.028, 1.16, 0.074, 0.074],
              [x + 0.04, 1.204, 0.071, 0.036],
            ],
            c,
            9,
          )
          for (const s of two) {
            disc(x + 0.028 + 0.026 * s, 1.16, 0.156, 0.015, 0.03, plum)
            disc(x + 0.023 + 0.026 * s, 1.168, 0.159, 0.005, 0.008, ice, 5)
          }
        }
      }
      // Glowing sculpted Gear Icon Panel above the rack (framing existing badge at local (0, 2.52, -.30) cleanly!)
      slab(0, 2.14, -0.3, 0.14, 0.54, 0.08, navy, 0.018)
      for (const s of two) {
        slab(s * 0.185, 2.94, -0.3, 0.038, 0.48, 0.046, plum, 0.008)
        // Chamfered glowing orange/gold outer perimeter rails clearing the existing 0.50 m badge
        slab(s * 0.276, 2.52, -0.3, 0.048, 0.585, 0.118, tangerine, 0.014)
        slab(0, 2.52 + s * 0.276, -0.3, 0.585, 0.048, 0.118, tangerine, 0.014)
        slab(s * 0.276, 2.52, -0.238, 0.02, 0.54, 0.014, gold, 0.006)
        slab(0, 2.52 + s * 0.276, -0.238, 0.54, 0.02, 0.014, gold, 0.006)
        for (const t of two) rivet(s * 0.232, 2.52 + t * 0.232, -0.236, 0.018, lemon)
      }
      // Sculpted 3D 8-tooth glowing orange gear standing proud on both front & rear faces + warm halo
      gear3d(0, 2.52, -0.236, 0.205, 0.142, 8, 0.028, tangerine, gold)
      gear3d(0, 2.52, -0.364, 0.205, 0.142, 8, 0.028, tangerine, gold)
      glowAt(0, 2.52, -0.218, 0.34, 0.34, '#ff9422', 0.36)
    })

    // ===================================================================================
    // OVERHEAD INDUSTRIAL PIPING, WARM AMBER SOFFITS & CORRIDOR ATMOSPHERE
    // Chunky riveted violet/lime ceiling conduits with glowing green slime-energy cuffs.
    // ===================================================================================
    slab(1.19, 3.204, -0.037, 5.11, 0.198, 1.561, '#812a65', 0.063)
    for (let k = 0; k < 7; k++) {
      const x = -0.976 + k * 0.722
      slab(x, 3.126, 0.731, 0.694, 0.129, 0.084, '#9f3065', 0.031)
      slab(x, 3.104, -0.032, 0.044, 0.04, 1.372, plum)
      rivet(x, 3.126, 0.778, 0.015, gold)
    }
    // Warm amber & buttery-peach glowing ceiling strip soffits
    for (const z of [-0.672, 0.02, 0.591]) {
      slab(1.21, 3.087, z, 4.983, 0.046, 0.144, '#f78449')
      slab(1.21, 3.064, z, 4.92, 0.026, 0.106, '#fff79a')
      glowAt(1.21, 3.04, z, 3.45, 0.38, '#ff9438', 0.52, true)
    }
    const pipes = [
      [
        [0.996, 3.075, 0.415],
        [0.996, 2.874, 0.415],
        [1.089, 2.803, 0.415],
        [1.529, 2.803, 0.415],
        [1.64, 2.709, 0.415],
        [1.739, 2.623, 0.415],
        [2.54, 2.623, 0.415],
        [2.628, 2.729, 0.415],
        [2.628, 2.857, 0.415],
        [2.729, 2.946, 0.415],
        [3.308, 2.946, 0.415],
        [3.411, 3.042, 0.415],
        [3.411, 3.177, 0.415],
      ],
      [
        [-0.218, 3.084, 0.762],
        [-0.218, 2.901, 0.762],
        [-0.311, 2.807, 0.762],
        [-0.726, 2.807, 0.762],
        [-0.821, 2.712, 0.762],
        [-0.821, 2.461, 0.762],
      ],
    ]
    pipes.forEach((path, j) => {
      // Clear faceted ectoplasm glass conduit + churning acid-lime inner flow + dual glass highlights
      wire(path, 0.106, '#a488ff', 8, glass, 0.38)
      wire(
        path.map(([x, y, z], i) => [x, y - 0.016 + 0.026 * cos(i * 1.64), z]),
        0.036,
        lime,
        7,
      )
      wire(
        path.map(([x, y, z]) => [x, y + 0.052, z + 0.084]),
        0.01,
        '#b8ffff',
        5,
      )
      wire(
        path.map(([x, y, z]) => [x, y - 0.072, z + 0.068]),
        0.01,
        orchid,
        5,
      )
      // Chunky riveted violet/grape mechanical collar cuffs with glowing neon-lime energy rings & slime drips!
      for (const i of j ? [0, 2, 3, 5] : [0, 2, 3, 6, 8, 10]) {
        const [x, y, z] = path[i]
        const dx = i === 0 || i === 5 || i === 8 ? 0 : 0.052,
          dy = dx ? 0 : 0.05
        wire([[x - dx, y - dy, z], [x + dx, y + dy, z]], 0.132, grape, 10)
        wire([[x - dx * 1.12, y - dy * 1.12, z], [x - dx * 0.62, y - dy * 0.62, z]], 0.138, lime, 10)
        wire([[x + dx * 0.62, y + dy * 0.62, z], [x + dx * 1.12, y + dy * 1.12, z]], 0.138, '#d995ff', 10)
        glowAt(x, y, z + 0.11, 0.18, 0.18, lime, 0.28)
        for (const rs of two) rivet(x + rs * (dx ? 0.02 : 0.09), y + rs * (dy ? 0.02 : 0.09), z + 0.13, 0.011, gold)
        if (i === 3 || i === 6 || i === 10 || i === 5)
          loft(
            [
              [x + 0.067, y - 0.035, z + 0.025, 0.034],
              [x + 0.062, y - 0.172, z + 0.024, 0.01],
              [x + 0.062, y - 0.2, z + 0.024, 0.02],
              [x + 0.062, y - 0.222, z + 0.024, 0.003],
            ],
            lime,
            6,
          )
      }
    })
    // Cute surprised mini-ghost squished inside the upper right glass pipe elbow!
    sprite(2.98, 2.947, 0.457, 1.02)
    // Hanging sealed ghost specimen lantern between kiosk & gear panel
    wire([[0.969, 2.806, 0.415], [0.829, 2.767, 0.415], [0.829, 2.584, 0.415]], 0.028, ink)
    for (const y of [2.163, 2.563]) {
      wire([[0.829, y - 0.03, 0.415], [0.829, y + 0.03, 0.415]], 0.186, grape, 10)
      wire([[0.829, y + (y < 2.3 ? 0.024 : -0.034), 0.415], [0.829, y + (y < 2.3 ? 0.036 : -0.022), 0.415]], 0.192, lime, 10)
      for (const rs of [-1, 0, 1]) rivet(0.829 + rs * 0.11, y, 0.6, 0.011, gold)
    }
    capsule(0.829, 2.176, 0.415, 0.156, 0.388)
    sprite(0.854, 2.313, 0.398, 0.88)
    wire([[0.874, 2.328, 0.429], [0.909, 2.413, 0.429], [0.833, 2.488, 0.431], [0.86, 2.535, 0.436]], 0.02, mint)
    glowAt(0.829, 2.337, 0.574, 0.31, 0.36, lime, 0.46)

    // ===================================================================================
    // CLEAN WALKABLE CONTROLLER AISLE FLOOR & SUBTLE PURPLE/AQUA FLOOR REFLECTIONS
    // 100% flat flush inlay (y <= 0.018m) — zero obstacles, door & passage wide open!
    // ===================================================================================
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++) {
        const x = -3.628 + 1.548 * i,
          z = 0.086 + 0.954 * j
        const [c0, c1, c2, c3] = (i + j) % 2 ? ['#5d679a', '#605497', '#734881', '#545590'] : ['#545984', '#55519b', '#475ca3', '#566bb7']
        face(
          cut(0.771, 0.474, 0.031).map(([u, v]) => [x + u, 0.002, z + v]),
          [c0, c1, c1, c2, c2, c3, c3, c0],
        )
      }
    for (let i = 0; i < 25; i++) {
      const t = 0.38 + i * 0.105
      face(
        cut(0.066, 0.025, 0).map(([u, v]) => [0.21 + (1.81 + v) * cos(t) + u * sin(t), 0.007, (1.673 + v) * sin(t) - u * cos(t)]),
        i % 4 ? '#fb9bab' : lemon,
      )
    }
    for (const [x, z, w, h] of [[0, 0.206, 1.53, 0.962], [2.2, 0.45, 1.58, 0.815]]) {
      glowAt(x, 0.011, z, w, h, black, 0.95, true, glass)
      glowAt(x, 0.012, z, w * 0.83, h * 0.72, black, 0.91, true, glass)
    }
    // Subtle purple, neon-aqua, lime, pink & warm-amber floor reflections along the clear controller aisle
    for (const [x, z, w, h, c, op] of [
      [-0.373, 1.12, 0.56, 1.26, lime, 0.44],
      [0.629, 0.72, 0.38, 1.02, orchid, 0.38],
      [1.15, 1.35, 0.72, 0.92, aqua, 0.3],
      [1.771, 0.98, 0.74, 0.82, pink, 0.4],
      [2.986, 0.858, 0.54, 0.76, tangerine, 0.38],
      [-0.85, 1.65, 0.78, 0.86, violet, 0.34],
      [-2.36, 1.22, 1.28, 0.58, '#39cfe0', 0.42],
    ]) {
      glowAt(x, 0.016, z, w, h, c, op, true)
      glowAt(x, 0.017, z, w * 0.38, h * 0.82, c, op * 0.66, true)
    }
    function finish(b, name, material) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3))
      if (b.uv.length) g.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2))
      else g.setAttribute('color', new T.Float32BufferAttribute(b.c, b === shell ? 3 : 4))
      g.setIndex(b.i)
      const obj = new T.Mesh(g, material)
      obj.name = 'Night Sweep · ' + name
      if (b === shell) thin(obj)
      obj.position.copy(V(GHOUL.x, F0, GHOUL.z))
      obj.rotation.y = W
      G.add(obj)
    }
    const surface = {vertexColors: true, side: T.DoubleSide}
    finish(shell, 'casework and moulded vinyl', new T.MeshBasicMaterial(surface))
    finish(
      glass,
      'glass, scanner and contact shade',
      new T.MeshBasicMaterial({...surface, transparent: true, depthWrite: false, forceSinglePass: true}),
    )
    finish(
      flare,
      'reflections',
      new T.MeshBasicMaterial({...surface, transparent: true, depthWrite: false, forceSinglePass: true, blending: T.AdditiveBlending}),
    )
    finish(art, 'pixel worlds', pixel)
    finish(logos, 'printed marquees', new T.MeshBasicMaterial({map: texture(gpHead), side: T.DoubleSide}))
  }
}
