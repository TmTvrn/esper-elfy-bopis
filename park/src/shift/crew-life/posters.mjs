// This week's poster: a silly target on an easel, by the carts and by the bench.
import * as T from 'three'
import {POSTERS} from './lines-manager.mjs'

const PLACES = [[-46.2, 36.2, Math.PI * 0.88], [-54.4, 7.2, Math.PI * 0.3]]

function paint(p) {
  const c = document.createElement('canvas')
  c.width = 384
  c.height = 512
  const x = c.getContext('2d')
  x.fillStyle = '#fff6dc'
  x.fillRect(0, 0, 384, 512)
  x.fillStyle = p.color
  x.fillRect(16, 16, 352, 330)
  // rays behind the number
  x.save()
  x.beginPath()
  x.rect(16, 16, 352, 330)
  x.clip()
  x.translate(192, 190)
  x.fillStyle = 'rgba(255,255,255,.22)'
  for (let i = 0; i < 16; i++) {
    x.rotate(Math.PI / 8)
    x.beginPath()
    x.moveTo(0, 0)
    x.lineTo(320, -34)
    x.lineTo(320, 34)
    x.fill()
  }
  x.restore()
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillStyle = '#2a1650'
  const fit = (text, size, y, width = 330) => {
    x.font = `900 ${size}px system-ui`
    const w = x.measureText(text).width
    if (w > width) x.font = `900 ${(size * width) / w}px system-ui`
    x.fillText(text, 192, y)
  }
  fit(p.big, 130, 150)
  fit(p.small, 56, 262)
  fit(p.foot, 30, 388)
  // the manager's own smile signs it
  x.strokeStyle = '#2a1650'
  x.lineWidth = 7
  x.lineCap = 'round'
  x.beginPath()
  x.arc(192, 418, 52, 0.25, Math.PI - 0.25)
  x.stroke()
  x.font = '700 24px system-ui'
  x.fillText('Mr. Brightly', 192, 496)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}

export function createPosters(scene, world) {
  const root = new T.Group(),
    wood = new T.MeshStandardMaterial({color: '#b9834e', roughness: 0.6}),
    face = new T.MeshBasicMaterial({toneMapped: false}),
    board = new T.BoxGeometry(0.74, 0.98, 0.04),
    sheet = new T.PlaneGeometry(0.66, 0.88),
    leg = new T.CylinderGeometry(0.022, 0.028, 1.5, 6)
  root.name = 'crew-posters'
  for (const [x, z, turn] of PLACES) {
    const g = new T.Group()
    const q = world.nav['0'].stand(x, z, 1.5) || [x, z]
    g.position.set(q[0], world.levels['0'] + 0.05, -q[1])
    g.rotation.y = turn
    const b = new T.Mesh(board, wood)
    b.position.set(0, 1.22, 0)
    const s = new T.Mesh(sheet, face)
    s.position.set(0, 1.22, 0.025)
    g.add(b, s)
    for (const [lx, lz, rx, rz] of [[-0.3, 0.06, -0.08, -0.07], [0.3, 0.06, -0.08, 0.07], [0, -0.28, 0.33, 0]]) {
      const l = new T.Mesh(leg, wood)
      l.position.set(lx, 0.72, lz)
      l.rotation.set(rx, 0, rz)
      g.add(l)
    }
    root.add(g)
  }
  scene.add(root)
  return {
    root,
    show(weekday) {
      face.map?.dispose()
      face.map = paint(POSTERS[weekday % POSTERS.length])
      face.needsUpdate = true
    },
    visible(on) {
      root.visible = on
    },
    end() {
      scene.remove(root)
      face.map?.dispose()
      for (const o of [wood, face, board, sheet, leg]) o.dispose()
    },
  }
}
