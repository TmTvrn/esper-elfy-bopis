// Mr. Brightly's office after closing: a room of its own, drawn by itself. A desk, a lamp, a window onto the park at night,
// a chart of the day's smiles, a planet in neon and a doughnut box with one doughnut.
import * as T from 'three'
import {builder, solid, lit} from '../../../core/prop-kit.mjs'
import {createFigure} from '../figures/index.mjs'
import {fittings} from './fittings.mjs'
import {polish} from '../figures/polish.mjs'

function picture(w, h, paint) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d'))
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  return t
}

const night = x => {
  const g = x.createLinearGradient(0, 0, 0, 384)
  g.addColorStop(0, '#170d4a')
  g.addColorStop(0.42, '#3c1d86')
  g.addColorStop(0.72, '#8a32a6')
  g.addColorStop(1, '#d1559a')
  x.fillStyle = g
  x.fillRect(0, 0, 512, 384)
  x.fillStyle = '#fff6cf'
  x.beginPath()
  x.arc(400, 70, 30, 0, 7)
  x.shadowColor = '#ffe9a8'
  x.shadowBlur = 40
  x.fill()
  x.shadowBlur = 0
  // strings of lamps over the park, slack between their masts
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < 17; i++) {
      x.globalAlpha = 0.6 + (i % 3) * 0.2
      x.beginPath()
      x.arc(112 + k * 128 - i * 6.6, 8 + i * 13, i % 4 ? 2.1 : 3, 0, 7)
      x.fill()
    }
  x.globalAlpha = 1
  // the mountain, the wheel and its lights
  x.fillStyle = '#1f0f45'
  x.beginPath()
  x.moveTo(0, 384)
  x.lineTo(0, 290)
  x.lineTo(90, 220)
  x.lineTo(170, 300)
  x.lineTo(280, 250)
  x.lineTo(512, 330)
  x.lineTo(512, 384)
  x.fill()
  x.strokeStyle = '#ffd86a'
  x.lineWidth = 4
  x.beginPath()
  x.arc(356, 248, 76, 0, 7)
  for (let i = 0; i < 8; i++) {
    x.moveTo(356, 248)
    x.lineTo(356 + 76 * Math.cos(i * 0.785), 248 + 76 * Math.sin(i * 0.785))
  }
  x.shadowColor = '#ff7a3a'
  x.shadowBlur = 22
  x.stroke()
  x.stroke()
  x.fillStyle = '#fff3c4'
  for (let i = 0; i < 24; i++) {
    x.beginPath()
    x.arc(356 + 76 * Math.cos(i * 0.2618), 248 + 76 * Math.sin(i * 0.2618), i % 2 ? 3 : 4.4, 0, 7)
    x.fill()
  }
  x.shadowBlur = 0
  // the town at its foot: lit windows, and lamps between them
  for (let i = 0; i < 34; i++) {
    const px = (i * 83) % 512,
      py = 306 + ((i * 29) % 66)
    x.fillStyle = ['#ffc65a', '#ffe08a', '#7fe6ff', '#ff9a6a'][i % 4]
    x.shadowColor = x.fillStyle
    x.shadowBlur = 8
    for (let j = 0; j < 1 + (i % 3); j++) x.fillRect(px + 4 + j * 7, py + 6 + (j % 2) * 7, 4.4, 5)
  }
  for (let i = 0; i < 60; i++) {
    x.fillStyle = ['#ffd86a', '#ff8a4a', '#ff8fb4', '#fff0c0'][i % 4]
    x.shadowColor = x.fillStyle
    x.globalAlpha = 0.9
    x.beginPath()
    x.arc((i * 61) % 512, 300 + ((i * 37) % 80), i % 5 ? 1.7 : 3, 0, 7)
    x.fill()
  }
  x.shadowBlur = 0
  x.globalAlpha = 1
}

/** The planet that grins, as a sign of neon. */
const planet = x => {
  x.fillStyle = '#120a34'
  x.fillRect(0, 0, 256, 256)
  x.lineCap = 'round'
  const line = (color, wide, draw) => {
    x.strokeStyle = x.shadowColor = color
    x.lineWidth = wide
    x.shadowBlur = 16
    x.beginPath()
    draw()
    x.stroke()
    x.stroke()
  }
  line('#ff5a3c', 6, () => x.arc(128, 120, 66, 0, 7))
  line('#ff8a4a', 3.5, () => {
    for (const w of [22, 46]) x.ellipse(128, 120, w, 66, 0, Math.PI, 0)
    for (const y of [84, 104]) x.moveTo(128 - 58, y), x.lineTo(128 + 58, y)
  })
  line('#ffc04a', 7, () => x.ellipse(128, 136, 108, 24, -0.12, 0, 7))
  line('#ffe9c0', 5, () => x.arc(128, 142, 34, 0.3, 2.84))
}

/** The graph on the wall goes where today's score went: up off the paper, or down off it. */
const chart = score => x => {
  const up = score >= 60,
    end = Math.min(1, Math.max(0, score / 100)),
    ink = up ? '#2faa72' : '#ff5f8a',
    at = [0, 0.12, 0.06, 0.45, 0.36, 1].map((k, i) => [36 + i * 63, 200 - (end - 0.5) * 290 * k + (i === 0 ? 0 : i % 2 ? -8 : 8)])
  x.fillStyle = '#ffeccd'
  x.fillRect(0, 0, 384, 288)
  x.fillStyle = '#2a1650'
  x.font = '600 40px "Elfy Name",system-ui'
  x.textAlign = 'center'
  x.fillText('SMILES PER MINUTE', 192, 50, 356)
  x.strokeStyle = '#c9b9e8'
  x.lineWidth = 2
  for (let y = 88; y < 270; y += 36) x.strokeRect(30, y, 324, 0)
  x.strokeStyle = x.fillStyle = ink
  x.lineWidth = 10
  x.lineJoin = 'round'
  x.beginPath()
  for (const [i, p] of at.entries()) x[i ? 'lineTo' : 'moveTo'](...p)
  x.stroke()
  const [a, b] = at.slice(-2),
    way = Math.atan2(b[1] - a[1], b[0] - a[0])
  x.translate(...b)
  x.rotate(way)
  x.beginPath()
  x.moveTo(26, 0)
  x.lineTo(-10, -20)
  x.lineTo(-10, 20)
  x.fill()
}

export function createOffice({still, score}) {
  const scene = new T.Scene()
  scene.background = new T.Color('#1d1238')
  const cam = new T.PerspectiveCamera(40, 16 / 9, 0.1, 30),
    made = []
  scene.add(new T.HemisphereLight('#d6c4ff', '#c07a60', 1.5))
  const lamp = new T.PointLight('#ffd08a', 1.7, 6, 1.3)
  lamp.position.set(-0.7, 1.36, 0.36)
  const fill = new T.DirectionalLight('#fff0dc', 2.3),
    edge = new T.DirectionalLight('#ffb39a', 1.1)
  fill.position.set(-1.6, 3.4, 4)
  edge.position.set(3.5, 2.6, -1.2) // a warm edge on whatever is round
  scene.add(lamp, fill, edge)

  const b = builder()
  // floor boards and the wall with its wainscot
  for (let i = -14; i < 14; i++) b.chamfer(0.492, 0.04, 6, i * 0.5 + 0.25, -0.02, 0, {c: i % 2 ? '#553062' : '#5e376e', r: 0.008})
  b.box(14, 4, 0.1, 0, 2, 1.55, {c: ['#4a2b8a', '#35206a']})
  b.box(14, 0.95, 0.06, 0, 0.475, 1.48, {c: '#4b2a90'})
  b.chamfer(14, 0.14, 0.05, 0, 0.07, 1.43, {c: '#5a34a6', r: 0.02})
  for (let i = -9; i <= 9; i++) {
    b.chamfer(0.54, 0.62, 0.03, i * 0.66, 0.52, 1.45, {c: '#3d2078', r: 0.012})
    b.chamfer(0.48, 0.56, 0.03, i * 0.66, 0.52, 1.436, {c: '#5631a0', r: 0.015})
  }
  // rug
  b.cyl(1.7, 0.012, 0, 0.008, -0.2, {c: '#137f86', n: 72, s: [1.25, 1, 0.8]})
  b.ring(1.55, 0.04, 0, 0.018, -0.2, {c: '#e6b44a', rx: Math.PI / 2, n: 80, s: [1.25, 0.8, 1]})
  // on the desk: forms, stamp and pad, the doughnut box. The desk itself, the lamp and all gold are in fittings.mjs
  for (let i = 0; i < 4; i++)
    b.chamfer(0.36 - (i % 2) * 0.015, 0.027, 0.4, -0.66 + Math.sin(i * 5) * 0.012, 1.0 + i * 0.032, -0.22, {c: '#fffaf0', ry: Math.sin(i * 7) * 0.07, r: 0.006})
  b.box(0.2, 0.035, 0.14, 0.62, 1.0, -0.42, {c: '#3b2560', bevel: 0.008})
  b.box(0.16, 0.006, 0.1, 0.62, 1.02, -0.42, {c: '#d0245c'})
  b.chamfer(0.4, 0.11, 0.3, 0.86, 1.035, -0.08, {c: '#ff72ac', r: 0.022, ry: -0.12})
  b.ring(0.07, 0.035, 0.86, 1.115, -0.08, {c: '#d9964b', rx: Math.PI / 2, n: 28})
  b.ring(0.07, 0.024, 0.86, 1.137, -0.08, {c: '#ff5f8a', rx: Math.PI / 2, n: 28})
  // a plant in the corner
  b.lathe([[0.17, 0], [0.235, 0.3], [0.265, 0.3], [0.27, 0.38], [0.235, 0.385], [0.225, 0.34]], 2.06, 0, 0.85, {c: '#f0702c', n: 36, s: [0.9, 1, 0.9]})
  b.cyl(0.232, 0.02, 2.06, 0.345, 0.85, {c: '#4a2433', n: 36})
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7
    b.bar(
      [
        [2.06, 0.35, 0.85],
        [2.06 + Math.cos(a) * 0.18, 0.8 + (i % 3) * 0.14, 0.85 + Math.sin(a) * 0.15],
        [2.06 + Math.cos(a) * 0.4, 0.85 + (i % 3) * 0.2, 0.85 + Math.sin(a) * 0.3],
      ],
      t => 0.062 * (1 - t * 0.8),
      {c: i % 2 ? '#3fa04a' : '#6cc65a', n: 6},
    )
  }
  const geo = b.done(false)
  for (const [k, m] of [['solid', solid], ['glow', lit]])
    if (geo[k]) {
      scene.add(new T.Mesh(geo[k], m))
      made.push(geo[k])
    }

  const hang = (tex, w, h, x, y, z) => {
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: tex, toneMapped: false}))
    mesh.position.set(x, y, z)
    scene.add(mesh)
    made.push(mesh.geometry, mesh.material, tex)
  }
  // the kit's z runs the other way, so the wall is at negative z here
  hang(picture(512, 384, night), 1.46, 1.06, -1.6, 1.94, -1.435)
  hang(picture(384, 288, chart(score)), 1.02, 0.76, 1.08, 2.0, -1.44)
  hang(picture(256, 256, planet), 0.5, 0.54, 2.2, 1.96, -1.435)
  const mirror = fittings(
    scene,
    made,
    picture(512, 98, x => {
      x.fillStyle = '#2a1650'
      x.font = '600 74px "Elfy Name",system-ui'
      x.textAlign = 'center'
      x.textBaseline = 'middle'
      x.fillText('MR. BRIGHTLY', 256, 52, 490)
    }),
  )
  // Light that is painted: what the small lamps in the ceiling throw on the wall, the shine of the desk lamp, the polish of the edges.
  const halo = picture(128, 128, x => {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [at, a] of [[0, 1], [0.25, 0.55], [0.55, 0.16], [1, 0]]) g.addColorStop(at, `rgba(255,255,255,${a})`)
    x.fillStyle = g
    x.fillRect(0, 0, 128, 128)
  })
  made.push(halo)
  const glow = (w, h, x, y, z, color, strength) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({map: halo, color, opacity: strength, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false}),
    )
    m.position.set(x, y, z)
    scene.add(m)
    made.push(m.geometry, m.material)
  }
  // Shade is painted too: under the desk, behind the frames, under what lies on the wood.
  const gloom = picture(64, 64, x => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32)
    for (const [at, a] of [[0, 1], [0.45, 0.72], [0.75, 0.24], [1, 0]]) g.addColorStop(at, `rgba(18,6,46,${a})`)
    x.fillStyle = g
    x.fillRect(0, 0, 64, 64)
  })
  made.push(gloom)
  const dark = (w, h, x, y, z, strength, flat) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({map: gloom, opacity: strength, transparent: true, depthWrite: false, toneMapped: false}),
    )
    m.position.set(x, y, z)
    if (flat) m.rotation.x = -Math.PI / 2
    scene.add(m)
    made.push(m.geometry, m.material)
  }
  dark(3.4, 1.9, 0, 0.034, 0.5, 0.95, true)
  dark(0.9, 0.6, 2.09, 0.012, -0.8, 0.8, true)
  for (const [x, y, w, h] of [[-1.55, 1.81, 2.2, 1.75], [1.13, 1.88, 1.6, 1.3], [2.3, 1.92, 0.95, 0.95]]) dark(w, h, x, y, -1.488, 0.85)
  for (const [x, z, w, d] of [[-0.64, 0.24, 0.62, 0.6], [0.88, 0.1, 0.62, 0.5], [0.62, 0.44, 0.34, 0.28], [-0.02, 0.55, 0.9, 0.24], [-1, -0.02, 0.44, 0.4]]) dark(w, d, x, 0.993, z, 0.7, true)
  // the lamps of the ceiling lie on the boards, and the desk lamp on the wood
  const pool = (w, d, x, y, z, color, strength) => {
    glow(w, d, x, y, z, color, strength)
    scene.children.at(-1).rotation.x = -Math.PI / 2
  }
  pool(1.1, 0.5, 2.75, 0.014, 0.25, '#ffb26a', 0.85)
  pool(0.8, 0.34, 1.7, 0.014, 0.5, '#ffb26a', 0.6)
  pool(0.7, 1.6, 3, 0.014, -0.3, '#d98cff', 0.22)
  pool(0.8, 0.5, 1.75, 0.014, -0.7, '#ffb26a', 0.3)
  pool(1, 0.6, -0.72, 0.996, 0.34, '#ffc870', 0.4)
  pool(1.3, 0.14, 0.25, 0.996, 0.52, '#ffd2a0', 0.75)
  pool(0.5, 0.5, 0.35, 0.996, 0.25, '#ffb48a', 0.35)
  for (const x of [-0.75, 0.55, 2.35]) glow(1.2, 2, x, 3.05, -1.46, '#ff8f9a', 0.3)
  glow(4.2, 3, -0.9, 1.6, -1.45, '#8a2ac0', 0.3)
  glow(0.8, 0.62, -0.74, 1.3, 0.3, '#ffb04e', 0.3)
  glow(0.26, 0.16, -0.73, 1.42, 0.36, '#fff0c0', 0.75)
  for (const [x, w] of [[-0.75, 0.9], [0.35, 0.5]]) glow(w, 0.035, x, 0.968, 0.72, '#ffe0b0', 1)
  for (const x of [-0.52, 0.52]) glow(0.62, 0.03, x, 0.772, 0.66, '#ffd29a', 0.95)
  glow(1.1, 0.5, -0.52, 0.72, 0.65, '#ff9a4e', 0.2)
  for (const x of [-2.2, -0.85, 0.72, 1.7, 2.9]) glow(0.6, 0.1, x, 1.0, -1.4, '#ffd48a', 0.8)
  for (const [x, y] of [[-2.05, 2.51], [-1.05, 1.37], [0.75, 2.43], [1.4, 1.58], [2.12, 2.27]]) glow(0.5, 0.07, x, y, -1.4, '#fff0c4', 1)

  const boss = createFigure('brightly', {still})
  boss.place(0, 0.32, Math.PI, 0.14)
  scene.add(boss.group)
  const smooth = polish(boss.group, {env: mirror, shine: 0.36, crease: 1.15}) // his small round parts have few sides
  const bare = polish(scene, {env: mirror, shine: 0.36, crease: 0.6})

  let t = 0
  return {
    scene,
    cam,
    boss,
    frame(dt, {mood, act, aside}) {
      t += dt
      boss.set({mood, act})
      boss.frame(dt)
      // the panel takes the right of the screen, so the lens looks right of him
      const narrow = innerWidth < innerHeight,
        k = still ? 1 : Math.min(1, t / 2),
        e = 1 - (1 - k) ** 3
      cam.aspect = innerWidth / innerHeight
      cam.fov = narrow ? 58 : 37.8
      cam.position.set(aside + (still ? 0 : Math.sin(t * 0.2) * 0.05), 1.72 + (1 - e) * 0.25, 3.7 + (1 - e) * 0.9)
      // the lens looks straight at the wall and is only shifted down, so frames and desk stand upright
      const down = narrow ? 1.02 : 0.395
      cam.lookAt(aside, cam.position.y, 0)
      cam.setViewOffset(cam.aspect, 1, 0, down / (2 * cam.position.z * Math.tan((cam.fov * Math.PI) / 360)), cam.aspect, 1)
      cam.updateProjectionMatrix()
    },
    dispose() {
      bare()
      smooth()
      boss.dispose()
      for (const o of made) o.dispose()
    },
  }
}
