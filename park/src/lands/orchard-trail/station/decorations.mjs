// Orchard station: car skin panels, luggage, sparkles and lantern swags.
import {sin} from '../../../core/scene-context.mjs'
import * as T from 'three'

export function decorateStation({quad, gem, box, rod, brass, postX, line, orb, pos, rgb, site, tpos, trgb}) {
  // ---- PLUM ENAMEL CAR SKIN, LUGGAGE, SPARKLES & LANTERN SWAGS ----
  // Glossy plum enamel panels laid just proud of the buttercream wall between the doors, with a gold pinstripe and a teal glint.
  {
    const zf = 58.322
    const pan = (x0, x1, y0, y1, lo, hi, hi2 = hi) => quad([x0, y0, zf], [x1, y0, zf], [x1, y1, zf], [x0, y1, zf], lo, lo, hi, hi2)
    for (const x of [-7, 0, 7]) {
      pan(x - 1.02, x + 1.02, 12.27, 13.2, '#2a1245', '#6a2f94', '#8a49b8')
      pan(x - 1.02, x + 1.02, 14.16, 14.4, '#7a3aa6', '#a860d0')
      for (const e of [-1, 1]) pan(x + e * 2.66, x + e * 3.07, 12.27, 14.42, '#2a1245', '#7a3aa6', '#a860d0')
      pan(x - 1.02, x + 1.02, 13.1, 13.16, '#d98a22', '#ffd24a')
      pan(x - 1.02, x + 1.02, 12.3, 12.33, '#d98a22', '#ffd24a')
      quad(
        [x - 0.9, 12.34, zf - 0.004],
        [x - 0.62, 12.34, zf - 0.004],
        [x - 0.4, 13.08, zf - 0.004],
        [x - 0.68, 13.08, zf - 0.004],
        '#58e7da',
        '#58e7da',
        '#c8ffff',
        '#c8ffff',
      )
      quad(
        [x + 0.62, 12.34, zf - 0.004],
        [x + 0.74, 12.34, zf - 0.004],
        [x + 0.96, 13.08, zf - 0.004],
        [x + 0.84, 13.08, zf - 0.004],
        '#58e7da',
        '#58e7da',
        '#c8ffff',
        '#c8ffff',
      )
      for (const a of [-0.86, 0.86]) gem(x + a, 12.9, zf - 0.01, 0.07, 0.07, 0.02, '#fff1a8')
      pan(x - 3.07, x + 3.07, 14.4, 14.45, '#c76c1d', '#ffd24a')
    }
  }
  // Travellers' luggage between the doors and columns: boxes only, outside every door ramp and clear of the track edge.
  function suitcase(x, z, w, h, d, c, lid) {
    const y = 12.04
    box(x, y + h / 2, z, w, h, d, c)
    box(x, y + h * 0.5, z, w + 0.012, 0.03, d + 0.012, lid)
    box(x, y + h * 0.5 + 0.04, z, w * 0.7, 0.025, d * 0.7, '#ffd24a')
    rod([x - w * 0.2, y + h, z], [x + w * 0.2, y + h, z], 0.012, brass, 4)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) gem(x + sx * w * 0.48, y + 0.02, z + sz * d * 0.48, 0.04, 0.04, 0.04, '#ffb82d')
  }
  suitcase(-3.35, 56.55, 0.5, 0.42, 0.26, '#1e7c8c', '#ffcf56')
  suitcase(-3.1, 56.85, 0.38, 0.3, 0.2, '#c8305e', '#fff0a0')
  suitcase(0.2, 56.4, 0.46, 0.36, 0.28, '#7a3aa6', '#ffd24a')
  suitcase(0.6, 56.72, 0.34, 0.26, 0.2, '#ff8a33', '#fff0a0')
  box(3.1, 12.12, 56.55, 0.62, 0.05, 0.36, '#2a1245')
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) gem(3.1 + sx * 0.24, 12.07, 56.55 + sz * 0.14, 0.09, 0.09, 0.04, '#ffb82d')
  rod([2.82, 12.14, 56.55], [2.78, 12.62, 56.55], 0.016, brass, 4)
  box(3.15, 12.32, 56.55, 0.4, 0.32, 0.3, '#e8445d')
  box(3.15, 12.51, 56.55, 0.42, 0.05, 0.32, '#ffd24a')
  box(3.2, 12.64, 56.55, 0.26, 0.2, 0.24, '#58e7da')
  suitcase(6.95, 56.5, 0.52, 0.4, 0.28, '#d9532a', '#ffd24a')
  suitcase(7.25, 56.8, 0.36, 0.28, 0.2, '#2f6fb5', '#fff0a0')
  // Sunlit sparkle stars scattered over the golden walkway.
  for (let i = 0; i < 34; i++) {
    const x = -12.6 + i * 0.76 + 0.3 * sin(i * 3.1),
      z = 52.45 + ((i * 37) % 25) * 0.1,
      r = 0.07 + (0.05 * ((i * 7) % 3)) / 2,
      y = 12.14
    quad([x - r, y, z], [x, y, z - r * 0.3], [x + r, y, z], [x, y, z + r * 0.3], '#fff7c2', '#ffffff', '#fff7c2', '#ffe27a')
    quad(
      [x - r * 0.22, y, z - r * 1.5],
      [x + r * 0.22, y, z - r * 1.5],
      [x + r * 0.22, y, z + r * 1.5],
      [x - r * 0.22, y, z + r * 1.5],
      '#ffe27a',
      '#ffe27a',
      '#fffbe0',
      '#fffbe0',
    )
  }
  // Swags of glowing fruit lanterns between the columns, high above head height and off the track side.
  for (let i = 0; i < postX.length - 1; i++) {
    const x0 = postX[i],
      x1 = postX[i + 1],
      n = 9,
      pts = []
    for (let k = 0; k <= n; k++) {
      const t = k / n
      pts.push([x0 + (x1 - x0) * t, 16.1 - 0.78 * sin(Math.PI * t), 55.72])
    }
    line(pts, 0.012, '#ffd275', 4)
    for (let k = 1; k < n; k++) {
      const p = pts[k],
        c = ['#ff4a82', '#ffb83d', '#69ffe1'][(k + i) % 3]
      orb(p[0], p[1] - 0.1, p[2], 0.075, 0.09, 0.075, c, '#7a1f4e', '#fff6b0', 6)
    }
  }

  // One opaque vertex-coloured batch + one translucent batch for glass cloches, headlamp halos & sunlit shafts.
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}))
  mesh.name = 'TREE / canopy, signaling, passenger cars and dispatch'
  site.add(mesh)

  const tgeo = new T.BufferGeometry()
  tgeo.setAttribute('position', new T.Float32BufferAttribute(tpos, 3))
  tgeo.setAttribute('color', new T.Float32BufferAttribute(trgb, 3))
  const tmesh = new T.Mesh(
    tgeo,
    new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide}),
  )
  return {tmesh}
}
