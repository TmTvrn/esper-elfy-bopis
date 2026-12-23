// Mr. Brightly's office after closing: a room of its own, drawn by itself. A desk, a lamp, a window onto the park at night,
// a chart that only goes up, a portrait of himself and a doughnut box with one doughnut.
import * as T from 'three'
import {builder, solid, lit} from '../../../core/prop-kit.mjs'
import {createFigure} from '../figures/index.mjs'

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
  g.addColorStop(0, '#1b1250')
  g.addColorStop(0.75, '#7a3b8f')
  g.addColorStop(1, '#ff8a7a')
  x.fillStyle = g
  x.fillRect(0, 0, 512, 384)
  x.fillStyle = '#fff6cf'
  x.beginPath()
  x.arc(400, 70, 30, 0, 7)
  x.fill()
  for (let i = 0; i < 70; i++) x.fillRect((i * 97) % 512, (i * 53) % 220, 2, 2)
  // the mountain, the wheel and its lights
  x.fillStyle = '#2a1650'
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
  x.arc(360, 270, 66, 0, 7)
  for (let i = 0; i < 8; i++) {
    x.moveTo(360, 270)
    x.lineTo(360 + 66 * Math.cos(i * 0.785), 270 + 66 * Math.sin(i * 0.785))
  }
  x.stroke()
  for (let i = 0; i < 90; i++) {
    x.fillStyle = ['#ffd86a', '#8ff7ff', '#ff8fb4'][i % 3]
    x.fillRect((i * 61) % 512, 300 + ((i * 37) % 80), 3, 3)
  }
}

/** The graph on the wall goes where today's score went: up off the paper, or down off it. */
const chart = score => x => {
  const up = score >= 60,
    end = Math.min(1, Math.max(0, score / 100)),
    ink = up ? '#2faa72' : '#ff5f8a',
    at = [0, 0.12, 0.06, 0.45, 0.36, 1].map((k, i) => [36 + i * 63, 200 - (end - 0.5) * 290 * k + (i === 0 ? 0 : i % 2 ? -8 : 8)])
  x.fillStyle = '#fff6dc'
  x.fillRect(0, 0, 384, 288)
  x.fillStyle = '#2a1650'
  x.font = '900 34px system-ui'
  x.textAlign = 'center'
  x.fillText('SMILES PER MINUTE', 192, 44, 360)
  x.strokeStyle = '#c9b9e8'
  x.lineWidth = 2
  for (let y = 80; y < 270; y += 38) x.strokeRect(30, y, 324, 0)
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

export function createOffice({still, portrait, score}) {
  const scene = new T.Scene()
  scene.background = new T.Color('#1d1238')
  const cam = new T.PerspectiveCamera(40, 16 / 9, 0.1, 30),
    made = []
  scene.add(new T.HemisphereLight('#aab4ff', '#4a2a50', 1.5))
  const lamp = new T.PointLight('#ffc978', 7, 7, 1.6)
  lamp.position.set(-1.05, 1.9, 0.45)
  const fill = new T.DirectionalLight('#ffe9d0', 1.3)
  fill.position.set(1.5, 3, 4)
  scene.add(lamp, fill)

  const b = builder()
  // floor boards and the wall with its wainscot
  for (let i = -8; i < 8; i++) b.box(0.48, 0.04, 6, i * 0.5 + 0.25, -0.02, 0, {c: i % 2 ? '#6b3f5e' : '#744466'})
  b.box(9, 4, 0.1, 0, 2, 1.55, {c: ['#4a2f78', '#3a245e']})
  b.box(9, 0.95, 0.06, 0, 0.475, 1.48, {c: '#5b3a86'})
  b.box(9, 0.07, 0.1, 0, 0.98, 1.46, {c: '#e6b44a'})
  for (let i = -5; i <= 5; i++) b.chamfer(0.5, 0.6, 0.03, i * 0.66, 0.48, 1.44, {c: '#6a47a0', r: 0.015})
  // rug
  b.cyl(1.7, 0.012, 0, 0.008, -0.2, {c: '#2f8f86', n: 40, s: [1.25, 1, 0.8]})
  b.ring(1.55, 0.04, 0, 0.018, -0.2, {c: '#e6b44a', rx: Math.PI / 2, n: 48, s: [1.25, 0.8, 1]})
  // the desk
  b.chamfer(2.3, 0.1, 0.95, 0, 0.93, -0.2, {c: ['#8a4f2e', '#b9713f'], r: 0.035})
  b.chamfer(2.1, 0.78, 0.08, 0, 0.49, -0.6, {c: ['#6b3a26', '#9a5c34'], r: 0.03})
  for (const s of [-1, 1]) {
    b.chamfer(0.14, 0.88, 0.8, s * 1.02, 0.44, -0.2, {c: '#7a452a', r: 0.04})
    b.chamfer(0.62, 0.5, 0.02, s * 0.5, 0.5, -0.65, {c: '#a86a3e', r: 0.008})
  }
  // name plate, forms, stamp and pad, the doughnut box
  b.chamfer(0.5, 0.11, 0.07, -0.02, 1.04, -0.57, {c: '#e6b44a', r: 0.015})
  for (let i = 0; i < 9; i++)
    b.box(0.3, 0.012, 0.4, -0.64, 0.99 + i * 0.013, -0.22, {c: i % 3 ? '#fffdf2' : '#ffe08a', ry: Math.sin(i * 7) * 0.12})
  b.box(0.2, 0.035, 0.14, 0.62, 1.0, -0.42, {c: '#3b2560', bevel: 0.008})
  b.box(0.16, 0.006, 0.1, 0.62, 1.02, -0.42, {c: '#d0245c'})
  b.box(0.36, 0.07, 0.3, 0.84, 1.015, -0.08, {c: '#ff8fb4', bevel: 0.012, ry: -0.2})
  b.ring(0.07, 0.035, 0.84, 1.07, -0.08, {c: '#c98a4b', rx: Math.PI / 2, n: 20})
  b.ring(0.07, 0.022, 0.84, 1.092, -0.08, {c: '#ff5f8a', rx: Math.PI / 2, n: 20})
  // the lamp
  b.lathe([[0.14, 0], [0.12, 0.03], [0.02, 0.05]], -1, 0.98, 0.05, {c: '#e6b44a', n: 16})
  b.bar([[-1, 1.0, 0.05], [-1.06, 1.38, 0.12], [-0.92, 1.62, 0.02], [-0.8, 1.56, -0.08]], 0.022, {c: '#e6b44a', n: 8})
  b.lathe([[0.2, -0.04], [0.15, 0.09], [0.04, 0.15]], -0.78, 1.45, -0.09, {c: '#2f8f86', n: 18, rz: 0.25})
  b.ball(0.07, -0.78, 1.45, -0.09, {c: '#fff2c0', glow: true})
  // his chair, a plant in the corner, frames for what hangs
  b.chamfer(0.75, 1.15, 0.14, 0, 1.15, 0.85, {c: '#2f8f86', r: 0.06, top: [0.82, 1]})
  b.lathe([[0.16, 0], [0.24, 0.34], [0.2, 0.38]], 2.15, 0, 0.85, {c: '#d9632f', n: 14})
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7
    b.bar(
      [
        [2.15, 0.35, 0.85],
        [2.15 + Math.cos(a) * 0.18, 0.8 + (i % 3) * 0.14, 0.85 + Math.sin(a) * 0.15],
        [2.15 + Math.cos(a) * 0.4, 0.85 + (i % 3) * 0.2, 0.85 + Math.sin(a) * 0.3],
      ],
      t => 0.05 * (1 - t * 0.8),
      {c: i % 2 ? '#3f9a63' : '#58b886', n: 6},
    )
  }
  b.chamfer(1.5, 1.14, 0.06, -1.55, 1.95, 1.47, {c: '#e6b44a', r: 0.02})
  b.chamfer(1.04, 0.8, 0.05, 1.2, 2.05, 1.47, {c: '#e6b44a', r: 0.02})
  b.chamfer(0.56, 0.62, 0.05, 2.3, 2.0, 1.47, {c: '#e6b44a', r: 0.02})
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
  hang(picture(512, 384, night), 1.4, 1.04, -1.55, 1.95, -1.435)
  hang(picture(384, 288, chart(score)), 0.94, 0.7, 1.2, 2.05, -1.44)
  const self = new T.TextureLoader().load(portrait)
  self.colorSpace = T.SRGBColorSpace
  hang(
    picture(8, 8, x => ((x.fillStyle = '#ffd9a8'), x.fillRect(0, 0, 8, 8))),
    0.48,
    0.54,
    2.3,
    2,
    -1.44,
  )
  hang(self, 0.5, 0.5, 2.3, 2, -1.435)
  hang(
    picture(256, 56, x => {
      x.fillStyle = '#e6b44a'
      x.fillRect(0, 0, 256, 56)
      x.fillStyle = '#2a1650'
      x.font = '900 30px system-ui'
      x.textAlign = 'center'
      x.textBaseline = 'middle'
      x.fillText('MR. BRIGHTLY', 128, 30, 240)
    }),
    0.46,
    0.1,
    -0.02,
    1.04,
    0.61,
  )

  const boss = createFigure('brightly', {still})
  boss.place(0, 0.32, Math.PI, 0.14)
  scene.add(boss.group)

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
      cam.fov = narrow ? 58 : 36
      cam.position.set(aside + (still ? 0 : Math.sin(t * 0.2) * 0.05), 1.72 + (1 - e) * 0.25, 4.3 + (1 - e) * 0.9)
      cam.lookAt(aside, narrow ? 0.7 : 1.38, 0)
      cam.updateProjectionMatrix()
    },
    dispose() {
      boss.dispose()
      for (const o of made) o.dispose()
    },
  }
}
