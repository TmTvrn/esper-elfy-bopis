// Your room behind the crew side, built: warm, small, a bit messy, two walls of shelf places.
import * as T from 'three'
import {paint, solid} from './stage-set.mjs'

export const COLS = 6,
  ROWS = 4,
  SLOTS = COLS * ROWS * 2
const CELL = {w: 0.36, h: 0.45},
  BOARD = [1.66, 1.21, 0.76, 0.31], // the top of each shelf, highest first
  WALL = -1.9

/** Where slot n stands: rows count from the top, six places to a unit, two units side by side. */
export function slotAt(n, out = new T.Vector3()) {
  const row = Math.floor(n / (COLS * 2)),
    col = n % (COLS * 2),
    unit = col < COLS ? 0 : 1
  return out.set((unit ? 0.14 : -0.14 - COLS * CELL.w) + ((col % COLS) + 0.5) * CELL.w, BOARD[row], WALL + 0.2)
}
export const slotSize = CELL

const wallPaper = () =>
  paint(256, 256, (x, w) => {
    x.fillStyle = '#c4705c'
    x.fillRect(0, 0, w, w)
    x.fillStyle = 'rgba(255,226,190,.16)'
    for (let i = 0; i < 4; i++) x.fillRect(i * 64 + 20, 0, 14, w)
    x.fillStyle = 'rgba(255,232,200,.35)'
    for (let i = 0; i < 16; i++) {
      x.beginPath()
      x.arc((i % 4) * 64 + 52, Math.floor(i / 4) * 64 + 32 + (i % 2) * 22, 3, 0, 7)
      x.fill()
    }
  })
const boards = () =>
  paint(512, 512, (x, w) => {
    for (let i = 0; i < 8; i++) {
      x.fillStyle = ['#8a5637', '#96603e', '#7f4e33', '#9b6743'][(i * 3) % 4]
      x.fillRect(0, i * 64, w, 64)
      x.fillStyle = 'rgba(40,20,10,.45)'
      x.fillRect(0, i * 64, w, 3)
      x.fillRect((i * 187) % w, i * 64, 3, 64)
    }
  })
/** The park at night through your window: the wheel, the hills, a lot of stars. */
const night = () =>
  paint(512, 384, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#141a4d')
    g.addColorStop(1, '#6a3f86')
    x.fillStyle = g
    x.fillRect(0, 0, w, h)
    x.fillStyle = '#fff3d8'
    for (let i = 0; i < 90; i++) x.fillRect((i * 197) % w, (i * 89) % (h * 0.7), 2, 2)
    x.strokeStyle = '#ffd166'
    x.lineWidth = 6
    x.beginPath()
    x.arc(330, 250, 120, 0, 7)
    x.stroke()
    x.lineWidth = 2
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      x.beginPath()
      x.moveTo(330, 250)
      x.lineTo(330 + Math.cos(a) * 120, 250 + Math.sin(a) * 120)
      x.stroke()
      x.fillStyle = ['#5ee6c8', '#ff7a8a', '#fff6dc'][i % 3]
      x.beginPath()
      x.arc(330 + Math.cos(a) * 120, 250 + Math.sin(a) * 120, 9, 0, 7)
      x.fill()
    }
    x.fillStyle = '#1d1a46'
    x.beginPath()
    x.moveTo(0, h)
    for (let i = 0; i <= w; i += 32) x.lineTo(i, h - 60 - Math.sin(i * 0.017) * 34 - Math.sin(i * 0.05) * 10)
    x.lineTo(w, h)
    x.fill()
  })
const poster = (title, small, bg, ink) =>
  paint(256, 340, (x, w, h) => {
    x.fillStyle = bg
    x.fillRect(0, 0, w, h)
    x.fillStyle = ink
    x.beginPath()
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2,
        r = i % 2 ? 42 : 86
      x.lineTo(w / 2 + Math.sin(a) * r, 128 - Math.cos(a) * r)
    }
    x.fill()
    x.textAlign = 'center'
    x.font = '900 40px system-ui'
    x.fillText(title, w / 2, 260)
    x.font = '600 21px system-ui'
    x.fillText(small, w / 2, 296)
  })

export function buildRoom(set, {best = 0} = {}) {
  const {scene, mesh, sprites} = set,
    box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z)
  scene.add(new T.HemisphereLight('#ffe9d2', '#3a2448', 1.25))
  const lamp = new T.PointLight('#ffb469', 7, 9, 1.6),
    moon = new T.DirectionalLight('#a9c4ff', 0.6),
    front = new T.DirectionalLight('#ffe6c6', 0.9)
  lamp.position.set(2.45, 1.75, -0.7)
  moon.position.set(-3, 2.5, 1)
  front.position.set(0.5, 2, 3)
  scene.add(lamp, moon, front)

  const floor = boards(),
    paper = wallPaper()
  floor.wrapS = floor.wrapT = paper.wrapS = paper.wrapT = T.RepeatWrapping
  floor.repeat.set(3, 3)
  paper.repeat.set(7, 3.4)
  mesh(new T.PlaneGeometry(9, 7).rotateX(-Math.PI / 2), solid('#fff', {map: floor}), 0, 0, 0.6)
  mesh(new T.PlaneGeometry(9, 4), solid('#fff', {map: paper}), 0, 2, WALL)
  box(9, 0.14, 0.05, solid('#5a3550'), 0, 0.07, WALL + 0.02)

  // The two shelf units.
  const wood = solid('#e8c795'),
    back = solid('#5b3a5e'),
    wide = COLS * CELL.w
  for (const x of [-0.14 - wide / 2, 0.14 + wide / 2]) {
    box(wide + 0.04, 1.86, 0.03, back, x, 1.13, WALL + 0.03)
    for (const y of [...BOARD, 2.08]) box(wide + 0.1, 0.035, 0.34, wood, x, y - 0.018, WALL + 0.18)
    for (const s of [-1, 1]) box(0.05, 2.1, 0.34, wood, x + s * (wide / 2 + 0.03), 1.05, WALL + 0.18)
  }
  // A string of little lights along the top of the shelves.
  for (let i = 0; i < 30; i++) {
    const x = -2.35 + (i / 29) * 4.7,
      y = 2.19 - Math.abs(Math.sin((i / 29) * Math.PI * 4)) * 0.09,
      color = ['#ffd166', '#ff9ab0', '#8ff0d8'][i % 3]
    mesh(new T.SphereGeometry(0.018, 8, 6), new T.MeshBasicMaterial({color, toneMapped: false}), x, y, WALL + 0.36)
    const g = sprites.make('gold', 0.16)
    g.position.set(x, y, WALL + 0.38)
    g.material.opacity = 0.45
    scene.add(g)
  }

  // The window, with its frame.
  const pane = mesh(new T.PlaneGeometry(1.15, 0.86), new T.MeshBasicMaterial({map: night(), toneMapped: false}), -3.25, 1.55, WALL + 0.02)
  const frame = solid('#f4e2c4')
  for (const [w, h, x, y] of [
    [1.27, 0.07, 0, 0.46],
    [1.27, 0.09, 0, -0.47],
    [0.07, 0.9, -0.6, 0],
    [0.07, 0.9, 0.6, 0],
    [0.035, 0.86, 0, 0],
  ])
    box(w, h, 0.06, frame, pane.position.x + x, pane.position.y + y, WALL + 0.05)
  for (const [x, map] of [
    [3.0, poster('SPREE', 'Friday, after closing', '#f6e4bd', '#c8456a')],
    [3.62, poster(best ? String(best) : 'GO', best ? 'my best run' : 'your first run', '#23406e', '#ffd166')],
  ]) {
    const p = mesh(new T.PlaneGeometry(0.5, 0.66), solid('#fff', {map}), x, 1.6 + (x > 3.2 ? 0.14 : 0), WALL + 0.025)
    p.rotation.z = x > 3.2 ? -0.05 : 0.04
  }

  // The mess: a rug, a bed corner, a beanbag, a lamp, a mug, paper balls, a sock or two.
  const rug = mesh(new T.CircleGeometry(1.35, 48).rotateX(-Math.PI / 2), solid('#2f8f8a'), -0.1, 0.006, -0.35)
  rug.scale.z = 0.62
  const ring = mesh(new T.RingGeometry(0.8, 1, 48).rotateX(-Math.PI / 2), solid('#ffd68a'), -0.1, 0.009, -0.35)
  ring.scale.z = 0.62
  box(1.3, 0.3, 1.5, solid('#6a4a80'), -3.3, 0.15, -1.0)
  box(1.25, 0.16, 1.4, solid('#f3e3d0'), -3.3, 0.38, -1.0)
  const blanket = box(1.34, 0.12, 0.85, solid('#e8735a'), -3.27, 0.46, -0.72)
  blanket.rotation.y = 0.07
  const pillow = mesh(new T.SphereGeometry(0.28, 18, 12), solid('#9fd9d0'), -3.45, 0.56, -1.55)
  pillow.scale.set(1.4, 0.5, 0.85)
  const bag = mesh(new T.SphereGeometry(0.42, 22, 16), solid('#d9567a', {roughness: 0.95}), 3.05, 0.26, -0.85)
  bag.scale.set(1.15, 0.66, 1.05)
  const dent = mesh(new T.SphereGeometry(0.24, 18, 12), solid('#c04468', {roughness: 0.95}), 3.02, 0.47, -0.8)
  dent.scale.set(1.2, 0.35, 1)
  mesh(new T.CylinderGeometry(0.03, 0.03, 1.5, 10), solid('#3a3560'), 2.55, 0.75, -1.5)
  mesh(
    new T.CylinderGeometry(0.14, 0.26, 0.28, 24, 1, true),
    solid('#ffd9a0', {emissive: '#ffab55', emissiveIntensity: 0.8, side: T.DoubleSide}),
    2.55,
    1.6,
    -1.5,
  )
  const halo = sprites.make('gold', 1.5)
  halo.position.set(2.55, 1.55, -1.45)
  halo.material.opacity = 0.55
  scene.add(halo)
  mesh(new T.CylinderGeometry(0.055, 0.045, 0.11, 18), solid('#5ee6c8'), 1.35, 0.065, -0.45)
  mesh(new T.TorusGeometry(0.035, 0.009, 8, 16), solid('#5ee6c8'), 1.41, 0.07, -0.45)
  for (const [x, z, s] of [[-1.75, -0.4, 0.06], [-1.6, -0.75, 0.045], [1.9, -0.2, 0.055], [2.2, -0.55, 0.035]])
    mesh(new T.IcosahedronGeometry(s, 0), solid('#f7f0e2', {flatShading: true}), x, s, z).rotation.set(x * 5, z * 7, 1)
  for (const [x, z, turn, c] of [[-2.3, -0.1, 0.6, '#ffd166'], [-2.05, 0.15, -1.1, '#8a78d8']]) {
    const sock = mesh(new T.CapsuleGeometry(0.045, 0.2, 4, 10).rotateZ(Math.PI / 2), solid(c), x, 0.035, z)
    sock.rotation.y = turn
    sock.scale.y = 0.55
  }
  // A crew parcel you have not opened, or have, and kept the box.
  const carton = box(0.46, 0.32, 0.38, solid('#c99a63'), 2.0, 0.16, -1.35)
  carton.rotation.y = 0.35
  box(0.47, 0.01, 0.07, solid('#ffd166'), 2.0, 0.322, -1.35).rotation.y = 0.35
}
