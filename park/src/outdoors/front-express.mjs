// The inbound train crests the south portal on the surveyed alignment.
// Local coordinates below use metres east, up and north. The display is static.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {SPECIES} from '../people/traveller-figures.mjs'

export function buildFrontExpress() {
  const {D, group} = ctx,
    front = group('Facade'),
    P = [],
    C = [],
    colors = new Map()
  const berry = '#4a214a',
    ink = '#241432',
    gilt = '#ed8b32',
    sun = '#ffd770',
    lit = '#fff2b0',
    bronze = '#97364a',
    teal = '#17dcca'
  function vertex(v, c) {
    if (!colors.has(c)) colors.set(c, new T.Color(c))
    const rgb = colors.get(c)
    P.push(v[0], v[1], -v[2])
    C.push(rgb.r, rgb.g, rgb.b)
  }
  function tri(a, b, c, u, v = u, w = u) {
    vertex(a, u)
    vertex(b, v)
    vertex(c, w)
  }
  function quad(a, b, c, d, u, v = u, w = u, t = v) {
    tri(a, b, c, u, u, v)
    tri(a, c, d, u, w, t)
  }
  function panel(x, y, z, w, h, lo, hi = lo) {
    quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], lo, hi, hi)
  }
  function band(x, y, z, rx, ry, rw, lo, hi = lo, n = 16, start = 0, end = Math.PI * 2) {
    const p = (t, s) => [x + (rx - s) * Math.cos(t), y + (ry - s) * Math.sin(t), z]
    for (let i = 0; i < n; i++) {
      const a = start + ((end - start) * i) / n,
        b = start + ((end - start) * (i + 1)) / n
      if (rw >= Math.min(rx, ry)) tri([x, y, z], p(a, 0), p(b, 0), hi, lo, lo)
      else quad(p(a, 0), p(b, 0), p(b, rw), p(a, rw), lo, hi, hi)
    }
  }
  function gem(x, y, z, r, lo, hi) {
    const b = [x, y + r, z],
      e = [x + r, y, z],
      s = [x, y - r, z],
      w = [x - r, y, z],
      o = [x, y, -0.28 * r + z]
    tri(b, e, o, hi, hi, lo)
    tri(e, s, o, lo, lo, hi)
    tri(s, w, o, lo, hi, lo)
    tri(w, b, o, hi, lit, hi)
  }
  // Busts of our own travellers for the windows: one flat face each, known by crest, hood or cap.
  // They face south, towards smaller z; `r` is the half width of the head.
  function poly(pts, z, c) {
    const P = pts.map(([x, y]) => [x, y, z])
    let a = 0
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i],
        [X, Y] = pts[(i + 1) % pts.length]
      a += x * Y - X * y
    }
    if (a < 0) P.reverse()
    for (let i = 1; i < P.length - 1; i++) tri(P[0], P[i], P[i + 1], c)
  }
  const oval = (x, y, rx, ry, z, c, n = 10, turn = 0) =>
    poly(
      Array.from({length: n}, (_, i) => {
        const a = turn + (i * Math.PI * 2) / n
        return [x + rx * Math.cos(a), y + ry * Math.sin(a)]
      }),
      z,
      c,
    )
  function look(x, y, e, z, iris, bar) {
    oval(x, y, e * 1.3, e * 1.36, z - 0.02, ink, 8)
    oval(x, y, e, e * 1.06, z - 0.026, iris, 8)
    oval(x, y, bar ? e * 0.86 : e * 0.52, bar ? e * 0.34 : e * 0.68, z - 0.032, ink, 6)
    oval(x + e * 0.24, y + e * 0.34, e * 0.22, e * 0.22, z - 0.038, '#fffdf4', 5)
  }
  function bust(kind, cx, cy, z, r) {
    const d = SPECIES.find(s => s.key === kind),
      q = (x, y) => [cx + x * r, cy + y * r]
    const grin = (y, w = 0.3) => band(cx, cy + y * r, z - 0.045, w * r, w * r * 0.8, w * r * 0.34, ink, ink, 6, Math.PI, 2 * Math.PI)
    const head = (w = 1, h = 0.94) => {
      oval(cx, cy, r * w, r * h, z, d.skin)
      oval(cx, cy - r * h * 0.46, r * w * 0.68, r * h * 0.42, z - 0.006, d.belly)
    }
    const pair = (y = 0.14, x = 0.42, e = 0.23) => {
      for (const s of [-1, 1]) look(cx + s * x * r, cy + y * r, e * r, z, d.iris, d.bar)
    }
    if (kind === 'finn') {
      const fan = [[-0.62, 0.72], [-0.42, 1.5], [0, 1.86], [0.42, 1.5], [0.62, 0.72]]
      for (let i = 0; i < 4; i++) poly([q(0, 0.5), q(...fan[i]), q(...fan[i + 1])], z + 0.012, i % 2 ? '#a9ddf7' : '#d8f5ff')
      for (const p of fan) poly([q(-0.05, 0.5), q(...p), q(0.05, 0.5)], z + 0.006, d.crest)
      for (const s of [-1, 1])
        for (const [a, b] of [[0.3, -0.1], [-0.1, -0.5]])
          poly([q(s * 0.8, a - 0.16), q(s * 1.55, a), q(s * 0.8, b - 0.02)], z + 0.008, a > 0 ? '#ff9ec4' : '#e4679a')
      head()
      pair()
      grin(-0.42)
    } else if (kind === 'frill') {
      for (const s of [-1, 1]) {
        const tips = [[1.0, 1.0], [1.9, 0.95], [1.55, 0.45], [2.15, 0.1], [1.5, -0.15], [1.7, -0.62], [0.9, -0.4]]
        for (let i = 0; i < tips.length - 1; i++)
          poly([q(s * 0.7, 0), q(s * tips[i][0], tips[i][1]), q(s * tips[i + 1][0], tips[i + 1][1])], z + 0.01, i % 2 ? d.crest : d.skin)
      }
      head(1.08, 0.9)
      pair(0.06, 0.48, 0.22)
      look(cx, cy + r * 0.55, r * 0.13, z, d.iris)
      grin(-0.42)
    } else if (kind === 'plume') {
      poly([q(-0.3, -1.6), q(0.3, -1.6), q(0.24, -0.5), q(-0.24, -0.5)], z + 0.008, d.skin)
      poly([q(-0.06, 0.7), q(0.06, 0.7), q(0.3, 1.6), q(0.18, 1.64)], z + 0.004, d.crest)
      poly([q(0.18, 1.64), q(0.3, 1.6), q(1.0, 1.5), q(0.96, 1.38)], z + 0.004, d.crest)
      oval(...q(1.0, 1.3), r * 0.17, r * 0.2, z, d.scarf, 6)
      head(0.74, 0.82)
      pair(0.12, 0.34, 0.22)
      oval(...q(0, -0.42), r * 0.3, r * 0.22, z - 0.012, d.skin, 8)
      grin(-0.46, 0.2)
    } else if (kind === 'pod') {
      poly([q(-0.05, 0.8), q(0.05, 0.8), q(0.05, 1.5), q(-0.05, 1.5)], z + 0.004, d.crest)
      for (const s of [-1, 1])
        poly([q(0, 1.4), q(s * 0.5, 1.75), q(s * 1.1, 1.6), q(s * 0.55, 1.42)], z + 0.002, s < 0 ? d.crest : '#4fb46a')
      oval(...q(0, 1.6), r * 0.14, r * 0.22, z - 0.004, '#ff86b0', 6)
      head(1.2, 0.96)
      pair(0.14, 0.44, 0.3)
      grin(-0.38, 0.24)
    } else if (kind === 'trine') {
      head(0.96, 0.94)
      for (const s of [-1, 0, 1]) look(cx + s * r * 0.54, cy + (s ? 0.0 : 0.14) * r, r * (s ? 0.17 : 0.2), z - 0.004, d.iris)
      grin(-0.46, 0.24)
      poly([q(-1.75, 0.5), q(-0.9, 0.78), q(0.9, 0.78), q(1.75, 0.5), q(0, 0.34)], z - 0.05, '#f2bb4c')
      poly([q(-0.95, 0.72), q(0.95, 0.72), q(0.5, 1.2), q(0, 1.36), q(-0.5, 1.2)], z - 0.052, d.crest)
      oval(...q(0, 1.42), r * 0.13, r * 0.14, z - 0.056, '#f2bb4c', 6)
    } else if (kind === 'shell') {
      for (const [y, w, c] of [[-0.7, 1.7, '#e58f6c'], [-1.12, 1.95, '#b25570'], [-1.54, 1.6, '#8d3a58']])
        poly([q(-w, y), q(-w * 0.6, y + 0.62), q(w * 0.6, y + 0.62), q(w, y), q(0, y - 0.3)], z + 0.02 - y * 0.004, c)
      for (const s of [-1, 1]) {
        poly([q(s * 0.3, 0.62), q(s * 0.62, 0.6), q(s * 0.82, 1.28), q(s * 0.58, 1.34)], z + 0.006, '#fff1cc')
        poly([q(s * 0.58, 1.34), q(s * 0.82, 1.28), q(s * 1.2, 1.36), q(s * 1.14, 1.52)], z + 0.006, '#fff1cc')
        oval(...q(s * 1.22, 1.34), r * 0.14, r * 0.14, z + 0.002, '#b4ffe2', 7)
      }
      head()
      pair(0.16, 0.46, 0.22)
      oval(...q(0, -0.44), r * 0.56, r * 0.34, z - 0.014, d.belly)
      grin(-0.46, 0.26)
    } else {
      // peak: a dark face in a pointed hood
      poly(
        [q(-1.3, -0.6), q(-1.32, 0.4), q(-0.7, 1.2), q(0.2, 1.36), q(1.05, 2.05), q(0.9, 1.0), q(1.32, 0.3), q(1.25, -0.6), q(0, -1.2)],
        z + 0.012,
        '#f2f2f2',
      )
      oval(cx, cy, r * 1.08, r * 1.04, z + 0.006, d.crest)
      oval(cx, cy - r * 0.04, r * 0.9, r * 0.88, z, d.skin)
      oval(...q(1.05, 2.05), r * 0.16, r * 0.16, z, d.crest, 7)
      pair(0.08, 0.38, 0.22)
      band(cx, cy - r * 0.42, z - 0.045, r * 0.22, r * 0.18, r * 0.08, '#ffd9b0', '#ffd9b0', 6, Math.PI, 2 * Math.PI)
    }
  }
  // Inset shapes share an enamel rim and a shadow step. A painted gradient
  // in the title is the only new texture on this elevation.
  function lozenge(w, h, depth, lo, hi) {
    const edge = h * 0.48,
      y = 15.28
    panel(0, y, depth, w - edge * 2, h, lo, hi)
    for (const side of [-1, 1]) {
      const x = (w / 2 - edge) * side
      tri([x, y - h / 2, depth], [(w * side) / 2, y, depth], [x, y + h / 2, depth], lo, gilt === lo ? sun : lo, hi)
    }
  }
  function marquee() {
    const cy = 15.28
    band(0, cy, -1.01, 5.84, 5.84, 5.84, '#3d1d40', '#132a48', 32)
    for (let n = 0; n < 16; n++) {
      const a = (n * Math.PI) / 8
      const p = (r, t) => [r * Math.cos(t), cy + r * Math.sin(t), -1.09]
      quad(p(1.6, a - 0.068), p(1.6, a + 0.068), p(5.48, a + 0.028), p(5.48, a - 0.028), teal, n % 2 ? '#4982d8' : '#128c9f', teal)
      // Highlight spine on each radial sun-wheel spoke + protruding glowing turquoise spoke-end orb finial!
      quad(p(1.8, a - 0.02), p(1.8, a + 0.02), p(6.05, a + 0.018), p(6.05, a - 0.018), lit, gilt, teal)
      gem(5.35 * Math.cos(a), cy + 5.35 * Math.sin(a), -1.24, 0.24, '#ff9d27', lit)
      gem(6.22 * Math.cos(a), cy + 6.22 * Math.sin(a), -1.22, 0.3, '#0e8d92', '#72fff0')
      // Warm radial jewel pip nested between spokes.
      const b = a + Math.PI / 16
      gem(4.35 * Math.cos(b), cy + 4.35 * Math.sin(b), -1.16, 0.15, '#ff8c38', lit)
    }
    for (const [r, c, t] of [[5.92, gilt, 0.34], [5.64, lit, 0.1], [5.02, gilt, 0.18], [2.9, '#e55737', 0.5], [2.5, sun, 0.15]])
      band(0, cy, -1.18, r, r, t, c, lit, 32)
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const a = 10 * s,
          b = (14.95 - i * 1.3) * s,
          y = cy + 0.72 - i * 0.63
        quad([a, y, -1.66], [b, y, -1.66], [b - s * 0.86, y - 0.54, -1.66], [a, y - 0.54, -1.66], lit, gilt, gilt)
        panel((a + b) / 2, y + 0.05, -1.66, Math.abs(b - a), 0.1, sun)
        gem(b - s * 0.35, y - 0.24, -1.74, 0.16, gilt, lit)
      }
    }
    lozenge(23.5, 4.28, -1.77, ink, berry)
    lozenge(23.2, 4.0, -1.85, gilt, lit)
    lozenge(22.66, 3.62, -1.92, ink, berry)
    for (const s of [-1, 1]) {
      band(s * 10.25, cy, -2.04, 1.14, 1.14, 1.15, bronze, sun)
      band(s * 10.25, cy, -2.1, 1.0, 1.0, 0.18, gilt, lit)
      band(s * 10.25, cy, -2.13, 0.83, 0.83, 0.84, '#08223b', '#08938e')
      gem(s * 10.25, cy, -2.22, 0.82, '#006281', '#5cfff0')
      gem(s * 10.25, cy, -2.32, 0.34, '#7afff5', lit)
    }
    const cv = document.createElement('canvas')
    cv.width = 1536
    cv.height = 224
    const a = cv.getContext('2d')
    a.font = '1000 172px sans-serif'
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    a.lineJoin = 'round'
    const wording = 'WONDER WHEEL'
    a.fillStyle = '#1b0e2d'
    a.fillText(wording, 770, 124, 1500)
    a.fillStyle = '#c95027'
    a.fillText(wording, 768, 116, 1500)
    const l = a.createLinearGradient(0, 32, 0, 176)
    l.addColorStop(0, '#ffffed')
    l.addColorStop(0.5, '#fff6b6')
    l.addColorStop(1, '#ffbd48')
    a.fillStyle = l
    a.fillText(wording, 768, 107, 1500)
    const t = new T.CanvasTexture(cv)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    const label = new T.Mesh(new T.PlaneGeometry(18.2, 3.32), new T.MeshBasicMaterial({map: t, alphaTest: 0.36}))
    label.position.set(0, cy, 2.03)
    label.name = 'Wonder Wheel • ticket emboss'
    front.add(label)
  }
  // Recessed upper windows, hanging honey pendant lamps, 3D teal colonnades and rooftop mountain cliff crowns.
  function galleries() {
    for (const side of [-1, 1])
      for (let j = 0; j < 7; j++) {
        const x = side * (8.25 + 4.5 * j)
        for (let row = 0; row < 2; row++) {
          const y = 7 + row * 5.86
          panel(x, y - 0.03, -0.45, 4.02, 3.55, berry, '#321c44')
          // Warm glowing tangerine-to-amber interior backdrop behind glazed gallery windows.
          panel(x, y + 0.11, -0.49, 3.68, 2.92, '#3c225a', '#e88044')
          // Lit glazing: warm sky-to-honey upper panes, bronze mullions and a little silhouette in some bays.
          panel(x, y + 0.62, -0.53, 3.64, 1.62, '#ff9a48', '#ffe49a')
          for (let m = -2; m <= 2; m++) panel(x + m * 0.91, y + 0.6, -0.56, 0.07, 1.62, bronze, gilt)
          panel(x, y + 0.78, -0.57, 3.66, 0.07, bronze, gilt)
          if ((j + row) % 2 === 0) {
            const hx = x + (((j * 3 + row) % 3) - 1) * 1.2
            // Guests at the window, in the same shapes and colours as the crowd inside.
            const n = (((j * 5 + row * 3 + (side > 0 ? 2 : 0)) % 7) + 7) % 7,
              coat = ['#e8485f', '#2a7f9a', '#f0b53a', '#5a3a9a'][n % 4]
            quad(
              [hx - 0.36, y - 0.1, -0.6],
              [hx + 0.36, y - 0.1, -0.6],
              [hx + 0.2, y + 0.46, -0.6],
              [hx - 0.2, y + 0.46, -0.6],
              coat,
              coat,
              SPECIES[n].skin,
            )
            bust(SPECIES[n].key, hx, y + 0.62, -0.61, 0.25)
          }
          panel(x, y + 1.6, -0.59, 4.22, 0.28, gilt, sun)
          // Sculpted glowing honey teardrop pendant lantern suspended from each bay arch center!
          panel(x, y + 1.3, -0.68, 0.06, 0.48, bronze, gilt)
          gem(x, y + 0.94, -0.72, 0.28, '#ff9a2e', lit)
          gem(x, y + 0.94, -0.76, 0.14, lit, '#fffff2')
          for (let k = -1; k <= 1; k++) {
            const xx = x + k * 1.14,
              v = y - 0.97
            const col = ['#45e2c7', '#fb5593', '#bca1ff', '#fe8d42'][(row + k + 2 + j) % 4]
            panel(xx, v + 0.18, -0.63, 0.86, 0.34, bronze, gilt)
            const h = 0.5 + 0.32 * ((j + row + k + 2) % 3)
            // Sculpted miniature toy rocket / turntable exhibit silhouette inside each display window.
            tri([xx - 0.36, v + 0.32, -0.66], [xx + 0.36, v + 0.32, -0.66], [xx, v + h + 0.62, -0.66], col, '#3f2452', lit)
            gem(xx, v + h + 0.18, -0.7, 0.3, col, lit)
            if (k === 0 && j % 2 === row) {
              // Tiny joyful alien guest peeking over the sunlit gallery balustrade.
              band(xx + 0.48, v + 0.36, -0.85, 0.2, 0.22, 0.22, ['#70ffe4', '#f79de2', '#ffc970'][(j + row) % 3], lit, 7)
            }
          }
          panel(x, y - 1.21, -0.82, 4.58, 0.46, '#352448', '#79385b')
          panel(x, y - 1, -0.84, 4.56, 0.08, gilt, lit)
          for (let i = -1; i <= 1; i++) gem(x + i * 1.58, y + 1.26, -0.72, 0.18, gilt, lit)
        }
        for (const y of [5.58, 11.46, 17.1]) {
          panel(x, y, -0.87, 4.56, 0.42, ink, '#6c3957')
          panel(x, y + 0.22, -0.89, 4.64, 0.1, gilt, sun)
          for (const u of [-1, 1]) gem(x + u * 1.6, y, -0.91, 0.11, gilt, lit)
        }
        for (const y of [6.2, 11.16, 12.08, 16.82]) {
          panel(x - side * 2.25, y, -0.8, 1.02, 0.4, '#b84539', sun)
          panel(x - side * 2.25, y + 0.22, -0.84, 1.12, 0.09, sun, lit)
        }
        // 3D chamfered teal colonnade shaft (front face + angled dark/lit side cheeks).
        const b = x - side * 2.25
        for (const y of [8.7, 14.46]) {
          panel(b, y, -0.78, 0.56, 4.66, '#0e4a66', '#029492')
          panel(b - 0.15, y, -0.83, 0.11, 4.66, '#18868f', teal)
          quad(
            [b - 0.28, y - 2.33, -0.78],
            [b - 0.4, y - 2.33, -0.52],
            [b - 0.4, y + 2.33, -0.52],
            [b - 0.28, y + 2.33, -0.78],
            '#092d46',
            '#0b5263',
            '#0e6b77',
          )
          quad(
            [b + 0.28, y - 2.33, -0.78],
            [b + 0.4, y - 2.33, -0.52],
            [b + 0.4, y + 2.33, -0.52],
            [b + 0.28, y + 2.33, -0.78],
            '#126d78',
            '#29b5b2',
            '#4ae3d4',
          )
        }
        // Pendulous lime vine sprays & glowing pink rooftop cliff blossoms over the cornice (clear of marquee!).
        if (j === 0) continue
        for (let i = 0; i < 6; i++) {
          const ax = x + 1.6 * Math.sin(i * 11 + j),
            h = 1.35 + 2.05 * (0.5 + 0.5 * Math.cos(i * 5 + j))
          const y = 19.95
          for (let k = 0; k < 5; k++) {
            const cx = ax + 0.2 * Math.cos(k * 5 + i),
              cy = y - (k * h) / 5,
              s = k % 2 ? 1 : -1
            tri([cx, cy, -0.9], [cx + 0.5 * s, cy - 0.05, -1.02], [cx + 0.2 * s, cy - 0.84, -1], '#d6f244', '#8ed842', '#0f6a5e')
          }
        }
        // Swallowtail festival banners hung from the cornice on gold rods, one colour pair per bay, with medallions.
        {
          const [c1, c2] = [
            ['#e8325c', '#ffb29a'],
            ['#12b8b0', '#9bfff0'],
            ['#f3a321', '#fff0a0'],
            ['#8a45e8', '#e1c2ff'],
          ][(j + (side > 0 ? 2 : 0)) % 4]
          for (const o of [-1.3, 1.3]) {
            const bx = x + o,
              top = 19.55,
              bot = 16.75
            panel(bx, top + 0.06, -1.02, 1.3, 0.1, gilt, sun)
            quad([bx - 0.5, top, -1.03], [bx + 0.5, top, -1.03], [bx + 0.5, bot, -1.03], [bx - 0.5, bot, -1.03], c2, c2, c1, c1)
            tri([bx - 0.5, bot, -1.03], [bx + 0.5, bot, -1.03], [bx, bot + 0.6, -1.03], c1, c1, '#3a1b3f')
            panel(bx, top - 0.35, -1.05, 1, 0.14, sun, lit)
            gem(bx, top - 1.35, -1.1, 0.26, sun, lit)
            gem(bx, top - 1.35, -1.16, 0.11, teal, '#bffff4')
          }
        }
        // Bright pink & golden mountain cliff flowers crowning the upper ledge.
        for (let f = 0; f < 3; f++) {
          const fx = x + (f - 1) * 1.35,
            fy = 20.15 + 0.25 * (f % 2)
          gem(fx, fy, -0.98, 0.34, '#e83882', '#ffb8e8')
          gem(fx, fy + 0.06, -1.08, 0.14, sun, lit)
        }
      }
    // Angular purple-basalt cliff crowns, golden lookout gazebos & coral pennants breaking up the top roofline.
    for (const [cx, w, h, skew] of [
      [-31, 8.5, 4.2, -0.8],
      [-21, 7.8, 3.6, 0.7],
      [-9.5, 9.5, 4.6, -0.6],
      [11, 8.6, 4.2, 0.9],
      [20.5, 8.2, 3.8, -0.5],
      [33, 9.2, 4.9, 1.1],
    ]) {
      const base = 19.65,
        peak = [cx + skew, base + h, -0.55],
        ridge = [cx - skew * 0.6, base + h * 0.72, -1.18]
      tri([cx - w / 2, base, -0.9], [cx + w / 2, base, -0.9], ridge, '#432458', '#6e3f82', '#9465a6')
      tri([cx - w / 2, base, -0.9], ridge, peak, '#56306c', '#b97bb8', '#ffc194')
      tri(ridge, [cx + w / 2, base, -0.9], peak, '#774a8c', '#49275e', '#ffad80')
      // Glowing rooftop amethyst/pink crystal cluster tucked on the sunlit cliff shoulder.
      gem(cx + skew * 0.3, base + h * 0.62, -1.08, 0.48, '#d45aff', '#ffe6ff')
    }
    // Two charming golden rooftop lookout gazebos + fluttering coral triangular pennants.
    for (const gx of [-15.8, 24.8]) {
      const y0 = 19.95
      panel(gx, y0 + 0.32, -0.78, 3.6, 0.56, '#4d2856', gilt)
      panel(gx, y0 + 0.62, -0.82, 3.72, 0.1, sun, lit)
      for (const px of [-1.45, -0.5, 0.5, 1.45]) panel(gx + px, y0 + 1.55, -0.76, 0.16, 1.95, bronze, sun)
      tri([gx - 2.1, y0 + 2.52, -0.84], [gx + 2.1, y0 + 2.52, -0.84], [gx, y0 + 3.85, -0.76], gilt, sun, lit)
      tri([gx - 1.15, y0 + 2.52, -0.88], [gx + 1.15, y0 + 2.52, -0.88], [gx, y0 + 3.9, -0.82], bronze, lit, lit)
      gem(gx, y0 + 4.05, -0.82, 0.26, sun, lit)
      // Slim brass flagstaff & fluttering coral triangular pennant beside each gazebo.
      const fx = gx + (gx < 0 ? -3.2 : 3.2)
      panel(fx, y0 + 1.7, -0.8, 0.08, 3.3, bronze, lit)
      tri([fx, y0 + 3.3, -0.82], [fx, y0 + 2.55, -0.82], [fx + 1.45, y0 + 2.98, -0.88], '#e8325c', '#ff7d6b', lit)
    }
  }
  // The route runs east/west at -22 on a falling grade. Interpolate the
  // sampled rail heights instead of giving the cars a flat decorative rail.
  const rail = D.track.filter(([x, z]) => z === -22 && x > -36 && x < 49).sort((a, b) => a[0] - b[0])
  function railY(x) {
    let k = rail.findIndex(p => p[0] >= x)
    if (k <= 0) return rail[0][2]
    if (k >= rail.length) return rail[rail.length - 1][2]
    const [xa, , ya] = rail[k - 1],
      [xb, , yb] = rail[k]
    return ya + ((yb - ya) * (x - xa)) / (xb - xa)
  }
  function viaduct() {
    // Sculptural tapered 9-sided plum stone pier casings cleanly wrapping the structural piers,
    // with riveted dark-plum feet, burnished gold waist collars and flared saddles cradling the beam.
    // The two piers under the beam are reed columns with a lit crystal, drawn in park/line.mjs.
    // Extend girder, mint collars and warm amber pin lights continuously across the entire viewport width.
    for (let i = 0; i < 28; i++) {
      const x = -32.5 + i * 2.5
      function edge(u, y, z) {
        return [x + u, railY(x + u) + y, z - 22]
      }
      for (const side of [-1, 1]) {
        for (const [a, b, lo, hi] of [
          [-0.96, -0.83, berry, bronze],
          [-0.83, -0.38, '#2b1b3e', '#713d72'],
          [-0.38, -0.28, '#623467', '#9f5974'],
        ]) {
          quad(edge(0, a, side * 0.49), edge(2.5, a, side * 0.49), edge(2.5, b, side * 0.49), edge(0, b, side * 0.49), lo, hi, hi)
        }
        quad(edge(0, -0.28, side * 0.49), edge(2.5, -0.28, side * 0.49), edge(2.5, -0.29, 0), edge(0, -0.29, 0), '#a16b79', ink, ink)
        if (i % 2 === 0) {
          quad(
            edge(-0.18, -1.02, side * 0.55),
            edge(0.18, -1.02, side * 0.55),
            edge(0.18, -0.26, side * 0.55),
            edge(-0.18, -0.26, side * 0.55),
            '#0b9f9d',
            '#9effe0',
            teal,
          )
          quad(
            edge(-0.18, -1.02, 0),
            edge(0.18, -1.02, 0),
            edge(0.18, -1.02, side * 0.55),
            edge(-0.18, -1.02, side * 0.55),
            '#106574',
            teal,
            teal,
          )
        }
      }
      quad(edge(0, -0.96, -0.49), edge(2.5, -0.96, -0.49), edge(2.5, -0.96, 0.49), edge(0, -0.96, 0.49), ink, berry, berry)
      for (let j = 0; j < 3; j++) {
        const X = x + 0.4 + 0.83 * j
        band(X, railY(X) - 0.73, -22.51, 0.092, 0.092, 0.1, '#ff833e', lit, 8)
      }
    }
  }
  // Articulated accordion bellows and twin brass drawbars linking consecutive express carriages.
  function coupling(x) {
    const h = railY(x),
      g = (railY(x + 2) - railY(x - 2)) / 4
    const at = (u, v, w) => [x + u, h + v + g * u, w - 22]
    for (let b = 0; b < 3; b++) {
      const u0 = -0.52 + b * 0.35,
        u1 = u0 + 0.3,
        r = b === 1 ? 0.86 : 0.74
      for (let j = 0; j < 10; j++) {
        const a0 = (j * Math.PI) / 5,
          a1 = ((j + 1) * Math.PI) / 5
        const p = (u, a) => at(u, 1.25 + r * Math.sin(a), r * 1.05 * Math.cos(a))
        quad(p(u0, a0), p(u1, a0), p(u1, a1), p(u0, a1), b === 1 ? bronze : ink, b === 1 ? gilt : berry, b === 1 ? sun : berry)
      }
    }
    for (const side of [-1, 1]) {
      quad(
        at(-0.65, 0.58, side * 0.78),
        at(0.65, 0.58, side * 0.78),
        at(0.65, 0.72, side * 0.78),
        at(-0.65, 0.72, side * 0.78),
        bronze,
        sun,
        lit,
      )
      gem(...at(0, 1.22, side * 0.92), 0.14, '#0d9e9a', '#85ffeb')
    }
  }
  // Each coach has a swept, fluted shell, three open arched light wells,
  // warm amber interior glow and a different little family waving inside.
  function coach(c, index) {
    const h = railY(c),
      g = (railY(c + 3) - railY(c - 3)) / 6
    const at = (u, v, w) => [c + u, h + v + g * u, w - 22]
    const coat = ['#087d8d', '#da5a2b', '#c12168'][index]
    const top = ['#1de2d7', '#ffbb36', '#ff6ca6'][index]
    const ends =
      index === 0
        ? [[-3.38, 0.26], [-3, 0.7], [-2.08, 1], [-1, 1.02], [1, 1.02], [2.24, 0.98], [2.91, 0.65], [3.06, 0.38]]
        : [[-3, 0.39], [-2.57, 0.87], [-1.6, 1], [1.6, 1], [2.57, 0.87], [3, 0.39]]
    const sweep = (u, f, a) => at(u, 1.39 + f * 1.43 * Math.sin(a), f * 1.61 * Math.cos(a))
    for (let i = 0; i < ends.length - 1; i++)
      for (let j = 0; j < 16; j++) {
        const p = (k, n) => sweep(...ends[k], (n * Math.PI) / 8)
        const c1 = j < 2 || j === 6 || j === 7 ? '#34375e' : j < 6 ? coat : ink,
          c2 = j < 6 ? top : j < 8 ? '#152944' : coat
        const trim = j === 1 || j === 6 || j === 8 || j === 15
        quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), trim ? gilt : c1, trim ? sun : c2, trim ? sun : c2)
      }
    // Geodesic golden glass-dome ribs across the amber & raspberry jewel passenger carriages!
    if (index > 0) {
      for (let i = 1; i < ends.length - 1; i++) {
        const [u, f] = ends[i]
        for (let j = 1; j < 7; j++) {
          const a0 = (j * Math.PI) / 8,
            a1 = ((j + 1) * Math.PI) / 8
          const p = (du, a) => at(u + du, 1.39 + f * 1.46 * Math.sin(a), f * 1.64 * Math.cos(a))
          quad(p(-0.06, a0), p(0.06, a0), p(0.06, a1), p(-0.06, a1), gilt, lit, sun)
        }
      }
      for (const j of [2, 4, 6]) {
        const a = (j * Math.PI) / 8
        for (let i = 0; i < ends.length - 1; i++) {
          const [u0, f0] = ends[i],
            [u1, f1] = ends[i + 1]
          quad(
            at(u0, 1.39 + f0 * 1.45 * Math.sin(a - 0.03), f0 * 1.63 * Math.cos(a - 0.03)),
            at(u1, 1.39 + f1 * 1.45 * Math.sin(a - 0.03), f1 * 1.63 * Math.cos(a - 0.03)),
            at(u1, 1.39 + f1 * 1.45 * Math.sin(a + 0.03), f1 * 1.63 * Math.cos(a + 0.03)),
            at(u0, 1.39 + f0 * 1.45 * Math.sin(a + 0.03), f0 * 1.63 * Math.cos(a + 0.03)),
            gilt,
            sun,
            lit,
          )
        }
      }
    }
    for (const k of [0, ends.length - 1])
      for (let j = 0; j < 16; j++) {
        tri(at(ends[k][0], 1.39, 0), sweep(...ends[k], (j * Math.PI) / 8), sweep(...ends[k], ((j + 1) * Math.PI) / 8), ink, bronze, coat)
      }
    for (const side of [-1, 1]) {
      for (const u of [-1.64, 0, 1.64]) {
        const X = c + u,
          Y = h + u * g,
          Z = -22 + side * 1.672
        const path = (t, k) => at(u + Math.cos(t) * (0.755 - k), 1.29 + Math.sin(t) * (0.85 - k), side * 1.655)
        for (let j = 0; j < 7; j++) {
          const a = (j * Math.PI) / 7,
            b = ((j + 1) * Math.PI) / 7
          // Warm glowing cabin back-light inside each arched window so alien silhouettes pop crisply.
          tri(at(u, 1.28, side * 1.655), path(a, 0.04), path(b, 0.04), '#b8634e', '#25355a', '#1a294a')
          quad(path(a, 0), path(b, 0), path(b, 0.075), path(a, 0.075), lit, gilt, gilt)
        }
        for (let k = 0; k < 3; k++) {
          const [l, r] = [[-0.755, -0.685], [-0.685, 0.685], [0.685, 0.755]][k]
          quad(
            at(u + l, 0.73, side * 1.655),
            at(u + r, 0.73, side * 1.655),
            at(u + r, 1.3, side * 1.655),
            at(u + l, 1.3, side * 1.655),
            k === 1 ? '#7a3e5e' : gilt,
            k === 1 ? '#c97654' : lit,
            k === 1 ? '#c97654' : lit,
          )
        }
        if (side === 1) continue
        // Passengers, three distinct silhouettes per car with joyful waving hands.
        const m = Math.round(u / 1.64) + 1
        const dye = ['#70ffe4', '#f494de', '#ffc66d', '#92aaff', '#e7f862'][(index * 2 + m) % 5]
        const cy = Y + 1.39
        tri([X - 0.34, Y + 0.77, Z], [X + 0.31, Y + 0.77, Z], [X, cy + 0.1, Z], top, coat, lit)
        // two travellers to a car, at the outer windows; the middle arch is the door
        if (m !== 1)
          bust(['frill', 'finn', 'trine', 'shell', 'pod', 'peak', 'plume'][(index * 2 + m / 2) % 7], X, cy - 0.02, Z - 0.015, 0.22)
        if (m === 0 || m === 2) {
          const dir = m === 0 ? 1 : -1
          tri([X + dir * 0.18, cy - 0.27, Z], [X + dir * 0.26, cy - 0.31, Z], [X + dir * 0.43, cy + 0.16, Z], top, top, lit)
          gem(X + dir * 0.41, cy + 0.135, Z - 0.015, 0.094, dye, lit)
        }
        panel(X, Y + 0.69, Z, 1.56, 0.11, bronze, sun)
        gem(X, Y + 0.41, Z, 0.138, gilt, lit)
      }
      if (index === 0) {
        // Swept turquoise-to-mint dorsal fins with gleaming gold leading spines.
        for (const [a, b] of [[-1.75, 0.6], [-0.36, 0.38]]) {
          const pt = (u, v, w) => at(u, v, w * side)
          const A = pt(a - 1.15, 1.85, 0.28),
            B = pt(a + 0.52, 2.65, 0.86),
            D = pt(a + 1.96, 2.88 + b, 0.8),
            E = pt(a + 0.8, 2.5, 0.63)
          tri(A, B, D, ink, teal, lit)
          tri(A, D, E, coat, top, gilt)
          tri(pt(a + 0.01, 2.65, 0.82), B, D, sun, lit, gilt)
        }
        // Inset dark navy wraparound cockpit windshield & gleaming gold cheek strake behind the nose lens.
        quad(
          at(-2.78, 1.55, side * 1.25),
          at(-1.82, 1.98, side * 1.42),
          at(-1.76, 1.38, side * 1.58),
          at(-2.65, 1.18, side * 1.38),
          '#0b1a36',
          '#1d4f7a',
          '#35a4c2',
        )
        quad(
          at(-2.82, 1.12, side * 1.36),
          at(-1.7, 1.28, side * 1.6),
          at(-1.7, 1.15, side * 1.62),
          at(-2.82, 1.0, side * 1.38),
          bronze,
          gilt,
          lit,
        )
      }
    }
    // Brass belt, candy running lamps and radial vanes carry the beat of the
    // wheel down to the track. Keep the brow on the outer side of the shell.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 12; i++) {
        const u = -2.36 + 0.4 * i
        const z = (1.61 - 0.03 * u * u) * side
        quad(at(u, 0.43, z), at(u + 0.41, 0.43, z), at(u + 0.41, 0.53, z), at(u, 0.53, z), bronze, lit, sun)
        const a = at(u, 0.47, (Math.abs(z) + 0.02) * side)
        if (side < 0) band(...a, 0.048, 0.048, 0.055, gilt, lit, 6)
      }
      for (const u of [-1.66, 0, 1.66]) {
        for (let j = 0; j < 4; j++) {
          const a = (Math.PI * (j + 0.33)) / 4
          const point = at(u + 0.78 * Math.cos(a), 1.29 + 0.9 * Math.sin(a), side * 1.684)
          gem(...point, 0.055, sun, lit)
        }
      }
    }
    if (!index) {
      // A slightly turned sunburst lens reads both along the track and from
      // the path beneath it. Its facets are lit in the paint, not by a light.
      const lens = (j, r, d) => {
        const phi = (j * Math.PI) / 12,
          x = r * Math.cos(phi)
        return at(-2.86 + 0.75 * x - 0.66 * d, 1.19 + r * Math.sin(phi), -0.89 - 0.66 * x - 0.75 * d)
      }
      for (let j = 0; j < 24; j++) {
        for (const [r, depth, r1, d1, low, high] of [
          [0.86, -0.32, 0.83, 0.04, ink, coat],
          [0.83, 0.04, 0.78, 0.19, bronze, gilt],
          [0.78, 0.19, 0.69, 0.21, gilt, lit],
          [0.69, 0.21, 0.63, 0.17, bronze, gilt],
          [0.63, 0.17, 0.54, 0.21, j % 2 ? sun : gilt, lit],
        ]) {
          quad(lens(j, r, depth), lens(j + 1, r, depth), lens(j + 1, r1, d1), lens(j, r1, d1), low, high, high)
        }
        tri(lens(j, 0.54, 0.21), lens(j + 1, 0.54, 0.21), lens(0, 0, 0.39), j % 2 ? '#ffae13' : '#fff55b', '#fff984', '#fffffc')
        quad(lens(j, 0.86, -0.32), lens(j + 1, 0.86, -0.32), at(-1.9, 1.1, 0), at(-2, 1.1, 0), coat, ink, ink)
      }
    }
    // Dark maglev bogie shoes hugging the rail with glowing cyan hover-pads and brass side trim.
    for (const u of [-1.9, 1.9])
      for (const side of [-1, 1]) {
        const a = at(u - 0.64, 0.21, side * 1.08),
          b = at(u + 0.64, 0.21, side * 1.08)
        quad(a, b, at(u + 0.44, -0.15, side * 0.8), at(u - 0.44, -0.15, side * 0.8), gilt, ink, ink)
        quad(
          at(u - 0.42, -0.14, side * 0.78),
          at(u + 0.42, -0.14, side * 0.78),
          at(u + 0.32, -0.22, side * 0.72),
          at(u - 0.32, -0.22, side * 0.72),
          teal,
          lit,
          teal,
        )
        gem(...at(u, 0.05, side * 0.96), 0.085, gilt, lit)
      }
  }
  galleries()
  marquee()
  viaduct()
  // Vertex ranges, so park/moves.mjs can lift these coaches onto the line as the trains.
  const cars = [],
    joins = []
  for (let i = 0; i < 3; i++) {
    const a = P.length / 3,
      c = 9.81 + i * 6.78
    coach(c, i)
    cars.push({a, b: P.length / 3, c})
  }
  for (const c of [13.2, 19.98]) {
    const a = P.length / 3
    coupling(c)
    joins.push({a, b: P.length / 3, c})
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(C, 3))
  const obj = new T.Mesh(geometry, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}))
  obj.name = 'Westbound • amber dawn express'
  obj.userData.train = {cars, joins, railY}
  front.add(obj)
}
