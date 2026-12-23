// A-frame boards in chalk, the chalk map drawn from the real lines, and the painted arrow.
import * as T from 'three'
import './fittings.mjs'
import {piece, free, onFloor} from '../../stage/stage-kit.mjs'
import {randomAt2Offset} from '../../../core/random.mjs'
import {DOORS} from '../doors.mjs'

const SLATE = '#1d2b36',
  CHALK = '#eef7ee',
  HAND = '"Comic Sans MS", "Chalkboard SE", system-ui'

function canvas(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
/** Chalk is never solid: rub little holes in what was drawn. */
function dust(x, w, h, n) {
  x.fillStyle = SLATE
  for (let i = 0; i < n; i++) x.fillRect(randomAt2Offset(i, 3) * w, randomAt2Offset(i, 4) * h, 1 + randomAt2Offset(i, 5) * 2, 1.5)
}
const words = text => (x, w, h) => {
  x.fillStyle = SLATE
  x.fillRect(0, 0, w, h)
  const rows = text.split('\n')
  x.fillStyle = CHALK
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  rows.forEach((row, i) => {
    let size = i ? 46 : 54
    x.font = `700 ${size}px ${HAND}`
    size = Math.min(size, (size * w * 0.88) / x.measureText(row).width)
    x.font = `700 ${size}px ${HAND}`
    x.fillStyle = i ? CHALK : '#ffe08a'
    x.fillText(row, w / 2, h / 2 + (i - (rows.length - 1) / 2) * 68)
  })
  dust(x, w, h, 900)
}
const chalkMap = lines => (x, w, h) => {
  x.fillStyle = SLATE
  x.fillRect(0, 0, w, h)
  // the park from the air: west on the left, north up
  const P = ([a, b]) => [24 + ((a + 76) / 118) * (w - 48), h - 40 - (b / 82) * (h - 110)]
  x.lineCap = x.lineJoin = 'round'
  for (const q of lines.filter(q => q.l === '0')) {
    x.strokeStyle = q.kind === 'lane' ? '#8fe8da' : '#ffe08a'
    x.lineWidth = 4
    x.beginPath()
    q.path.forEach((p, i) => {
      const [a, b] = P(p),
        j = (randomAt2Offset(i, q.path.length) - 0.5) * 3.2
      i ? x.lineTo(a + j, b + j) : x.moveTo(a, b)
    })
    if (q.closed) x.closePath()
    x.stroke()
  }
  x.strokeStyle = '#ff9a86'
  x.lineWidth = 6
  for (const d of DOORS.filter(d => d.l === '0')) {
    const [a, b] = P([d.x, d.z])
    x.beginPath()
    x.moveTo(a - 11, b - 11)
    x.lineTo(a + 11, b + 11)
    x.moveTo(a + 11, b - 11)
    x.lineTo(a - 11, b + 11)
    x.stroke()
  }
  x.fillStyle = CHALK
  x.textAlign = 'left'
  x.font = `700 34px ${HAND}`
  x.fillText('QUICK WAYS', 26, 44)
  x.font = `24px ${HAND}`
  x.fillText('(do not show management)', 250, 44)
  dust(x, w, h, 1400)
}

export function createBoardView(kit, world, found, lines) {
  const root = new T.Group()
  root.name = 'ways | boards'
  const levels = []
  for (const b of found.boards) {
    const big = b.id === 'map',
      W = big ? 1.05 : 0.66,
      H = big ? 0.72 : 0.5,
      g = new T.Group(),
      face = new T.Mesh(
        new T.PlaneGeometry(W, H),
        new T.MeshStandardMaterial({map: canvas(big ? 700 : 512, big ? 480 : 388, big ? chalkMap(lines) : words(b.title)), roughness: 0.9}),
      )
    face.material.emissive.set('#ffffff')
    face.material.emissiveMap = face.material.map
    face.material.emissiveIntensity = 0.28
    face.position.set(0, big ? 1.12 : 0.62, big ? -0.05 : -0.1)
    face.rotation.set(0.14, Math.PI, 0, 'YXZ')
    const easel = piece(big ? 'ways_easel_wide' : 'ways_easel')
    g.add(easel, face)
    g.position.set(b.x, world.levels[b.l] + 0.06, -b.z)
    g.rotation.y = -b.yaw
    root.add(g)
    levels.push([g, b.l])
  }
  if (found.arrow) {
    const a = found.arrow,
      mesh = new T.Mesh(
        new T.PlaneGeometry(1.5, 0.75),
        onFloor('#ffffff', {
          transparent: true,
          depthWrite: false,
          map: canvas(512, 256, (x, w) => {
            x.fillStyle = '#ffd54a'
            x.beginPath()
            ;[[20, 92], [330, 92], [330, 36], [492, 128], [330, 220], [330, 164], [20, 164]].forEach(([u, v], i) => (i ? x.lineTo(u, v) : x.moveTo(u, v)))
            x.fill()
            x.fillStyle = '#2a2035'
            x.font = '800 54px system-ui'
            x.fillText('SHORTCUT', 46, 147)
            x.globalCompositeOperation = 'destination-out'
            for (let i = 0; i < 1100; i++)
              x.fillRect(randomAt2Offset(i, 8) * w, randomAt2Offset(i, 9) * 256, 1 + randomAt2Offset(i, 7) * 7, 2)
          }),
        }),
      )
    mesh.rotation.set(-Math.PI / 2, 0, Math.PI / 2 - a.yaw)
    mesh.position.set(a.x, world.levels[a.l] + 0.11, -a.z)
    root.add(mesh)
    levels.push([mesh, a.l])
  }
  kit.scene.add(root)
  return {
    frame(day) {
      for (const [g, l] of levels) g.visible = l === day.me.l
    },
    dispose() {
      free(root)
      root.removeFromParent()
    },
  }
}
