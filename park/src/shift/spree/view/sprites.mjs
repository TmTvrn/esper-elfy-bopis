// The soft lights and little shapes of the spree, painted once: a glow, a star, a ring.
import * as T from 'three'

function painted(draw, size = 128) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  draw(c.getContext('2d'), size)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  return t
}
const glow = (rgb, size) =>
  painted((x, s) => {
    const g = x.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2)
    g.addColorStop(0, `rgba(${rgb},.9)`)
    g.addColorStop(0.45, `rgba(${rgb},.35)`)
    g.addColorStop(1, `rgba(${rgb},0)`)
    x.fillStyle = g
    x.fillRect(0, 0, s, s)
  }, size)
const star = () =>
  painted((x, s) => {
    x.translate(s / 2, s / 2)
    x.fillStyle = '#fff6c8'
    x.strokeStyle = '#d98a10'
    x.lineWidth = s / 24
    x.beginPath()
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2,
        r = i % 2 ? s * 0.17 : s * (i % 4 ? 0.34 : 0.46)
      x.lineTo(Math.sin(a) * r, -Math.cos(a) * r)
    }
    x.closePath()
    x.fill()
    x.stroke()
  })

export function createSprites() {
  const maps = {gold: glow('255,206,90'), mint: glow('120,255,214'), star: star()},
    made = []
  return {
    /** A sprite of one of the maps, `size` meters across. */
    make(name, size, {glowing = true, top = false} = {}) {
      const m = new T.SpriteMaterial({
        map: maps[name],
        transparent: true,
        depthWrite: false,
        depthTest: !top,
        blending: glowing ? T.AdditiveBlending : T.NormalBlending,
        fog: false,
        toneMapped: false,
      })
      const s = new T.Sprite(m)
      s.scale.setScalar(size)
      made.push(m)
      return s
    },
    dispose() {
      for (const m of made) m.dispose()
      for (const k in maps) maps[k].dispose()
    },
  }
}
