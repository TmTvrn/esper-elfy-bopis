// A pressed stamp: the land's crest in its own colours, a little crooked, the ink not quite even.
import {mix} from '../map/map-drawings.mjs'
import {voice} from '../../style/land-letters.mjs'

const INK = '#241242'
export const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

/** Returns stamp(land): the picture's address. Each is drawn once. */
export function createStampPress({lands, painter}) {
  const pressed = new Map()
  return function press(land) {
    if (pressed.has(land)) return pressed.get(land)
    const c = lands[land],
      S = 240,
      cv = document.createElement('canvas')
    cv.width = cv.height = S
    const g = cv.getContext('2d'),
      dark = mix(c.wall[1], INK, 0.3),
      second = mix(c.floor[1], INK, 0.15)
    g.translate(S / 2, S / 2)
    g.rotate((((hash(land) % 17) - 8) * Math.PI) / 180)
    g.strokeStyle = dark
    for (const [r, w] of [[108, 7], [99, 2], [70, 3]]) {
      g.lineWidth = w
      g.beginPath()
      g.arc(0, 0, r, 0, Math.PI * 2)
      g.stroke()
    }
    g.fillStyle = dark
    const v = voice(land, c.name)
    g.font = v ? `${Math.round(16 / v.cap)}px '${v.family}',Fredoka,sans-serif` : '800 21px Fredoka,system-ui,sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const text = v ? v.say(c.name) : c.name.toUpperCase(),
      widths = [...text].map(ch => g.measureText(ch).width + 2),
      turn = widths.reduce((a, w) => a + w, 0) / 84
    let a = -turn / 2
    ;[...text].forEach((ch, i) => {
      const half = widths[i] / 168
      a += half
      g.save()
      g.rotate(a)
      g.fillText(ch, 0, -85)
      g.restore()
      a += half
    })
    for (const s of [-1, 0, 1]) {
      g.save()
      g.rotate(Math.PI + s * 0.34)
      g.translate(0, -85)
      g.rotate(Math.PI / 4)
      g.fillRect(-5, -5, 10, 10)
      g.restore()
    }
    g.save()
    if (painter?.emblem) painter.emblem(g, land, -54, -54, 108, dark, second)
    else {
      g.beginPath()
      g.arc(0, 0, 36, 0, Math.PI * 2)
      g.fill()
    }
    g.restore()
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.globalCompositeOperation = 'destination-out'
    let seed = hash(land)
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647
    for (let i = 0; i < 900; i++) {
      g.globalAlpha = 0.25 + rnd() * 0.6
      g.beginPath()
      g.arc(rnd() * S, rnd() * S, 0.5 + rnd() * 1.7, 0, Math.PI * 2)
      g.fill()
    }
    const url = cv.toDataURL()
    pressed.set(land, url)
    return url
  }
}
