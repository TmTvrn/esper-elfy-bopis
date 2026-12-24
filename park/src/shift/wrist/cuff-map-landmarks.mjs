// The landmarks on the cuff's map: small paintings of what really stands in the lands (docs/lands.md names them).
// Each is drawn in units that are pixels at 1280 x 720, its foot at 0,0 and up is negative.
// `lamp` is told of every light, because lights are painted last, over the color of the hour.
import {LANDS} from '../../core/lands.mjs'
import {mixHex} from './mix.mjs'

const INK = '#1d1446',
  GOLD = '#f2b84b',
  WARM = '#ffc04a',
  COPPER = '#c97a45',
  WOOD = '#a5683f',
  STONE = '#8b8fb8',
  CREAM = '#fff1d2',
  PAPER = '#ffffff'

/** A soft light. */
export function spill(g, x, y, r, color, strong = 1) {
  const c = g.createRadialGradient(x, y, 0, x, y, r)
  c.addColorStop(0, mixHex(color, PAPER, 0.75))
  c.addColorStop(0.12, mixHex(color, PAPER, 0.3) + 'e0')
  c.addColorStop(0.34, color + '70')
  c.addColorStop(0.66, color + '22')
  c.addColorStop(1, color + '00')
  g.globalAlpha = strong
  g.fillStyle = c
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fill()
  g.globalAlpha = 1
}
/**
 * The brushes: every body is a little solid thing in the light from the upper left. It is darker toward its foot and its right side,
 * a soft band of light runs along its lit edge and a cool one of shade along the other, and its outline is its own shade.
 */
function brushes(g) {
  const dress = (color, y0, y1, lift = 0.46) => {
    const c = g.createLinearGradient(0, y0, 5, y1)
    c.addColorStop(0, mixHex(color, '#fff6e0', lift))
    c.addColorStop(0.42, color)
    c.addColorStop(0.72, mixHex(color, '#3a2380', 0.14))
    c.addColorStop(1, mixHex(color, '#34207a', 0.38))
    return c
  }
  const paint = (p, color, y0, y1, edge = 0.75) => {
    g.fillStyle = dress(color, y0, y1)
    g.fill(p)
    if (!edge) return
    const t = Math.min(5, Math.abs(y1 - y0) * 0.2) // how far light and shade reach in
    if (t > 0.4) {
      g.save()
      g.clip(p)
      // What lies outside the same shape moved a little is a crescent: light at the upper left, shade at the lower right.
      for (const [tint, way, reach, a] of [
        [mixHex(color, '#2a1a78', 0.6), -1, 1.15, '30'],
        [mixHex(color, '#2a1a78', 0.66), -1, 0.5, '44'],
        [mixHex(color, '#ffe9b0', 0.62), 1, 0.85, '58'],
        [mixHex(color, '#fffbe6', 0.82), 1, 0.3, 'c8'],
      ]) {
        const out = new Path2D()
        out.rect(-400, -400, 800, 800)
        out.addPath(p, new DOMMatrix([1, 0, 0, 1, way * t * reach * 0.8, way * t * reach]))
        g.fillStyle = tint + a
        g.fill(out, 'evenodd')
      }
      g.restore()
    }
    g.strokeStyle = mixHex(color, INK, 0.58) + 'd0'
    g.lineWidth = edge
    g.stroke(p)
  }
  const b = {
    body: (color, d, y0, y1, edge) => paint(new Path2D(d), color, y0, y1, edge),
    ball(color, x, y, rx, ry = rx, edge) {
      const p = new Path2D()
      p.ellipse(x, y, rx, ry, 0, 0, 7)
      paint(p, color, y - ry, y + ry, edge)
    },
    box(color, x, y, w, h, r = 1.5, edge) {
      const p = new Path2D()
      p.roundRect(x, y, w, h, r)
      paint(p, color, y, y + h, edge)
    },
    line(color, width, d) {
      g.strokeStyle = color
      g.lineWidth = width
      g.stroke(new Path2D(d))
    },
    /** A bar with a dark edge and a light on its upper side. */
    bar(color, width, d) {
      const p = new Path2D(d)
      for (const [c, w, up] of [
        [mixHex(color, INK, 0.5), width + 1.5, 0],
        [color, width, 0],
        [mixHex(color, '#fffbe8', 0.6), width * 0.28, -width * 0.2],
      ]) {
        g.save()
        g.translate(up / 2, up)
        g.strokeStyle = c
        g.lineWidth = w
        g.stroke(p)
        g.restore()
      }
    },
    /** What stands somewhere darkens the ground around its foot. */
    foot(rx, ry = rx * 0.3, x = 0, y = 0) {
      g.save()
      g.translate(x + 3.5, y + 2)
      g.scale(1, ry / rx)
      const c = g.createRadialGradient(0, 0, rx * 0.3, 0, 0, rx * 1.15)
      c.addColorStop(0, '#1b1a5ca8')
      c.addColorStop(0.6, '#1b1a5c50')
      c.addColorStop(1, '#120c4000')
      g.fillStyle = c
      g.beginPath()
      g.arc(0, 0, rx * 1.15, 0, 7)
      g.fill()
      g.restore()
    },
    shine: (d, a = 0.55) => {
      g.fillStyle = `rgba(255,255,255,${a})`
      g.fill(new Path2D(d))
    },
    /** One flat face of a thing with edges. */
    face(color, d, a = 1) {
      g.globalAlpha = a
      g.fillStyle = color
      g.fill(new Path2D(d))
      g.globalAlpha = 1
    },
    /** A window with light behind it: hottest in the middle of its foot. */
    lit(d, x, y, r) {
      const c = g.createRadialGradient(x, y, 0, x, y, r)
      c.addColorStop(0, '#fffbd6')
      c.addColorStop(0.45, '#ffd25a')
      c.addColorStop(1, '#f08a1e')
      g.fillStyle = c
      g.fill(new Path2D(d))
      g.strokeStyle = '#7a3a24'
      g.lineWidth = 0.8
      g.stroke(new Path2D(d))
    },
    /** The same again somewhere else, and smaller or turned round. */
    at(x, y, s, draw) {
      g.save()
      g.translate(x, y)
      g.scale(s, Math.abs(s))
      draw(b)
      g.restore()
    },
  }
  return b
}
const thing = draw => (g, lamp) => {
  g.lineCap = g.lineJoin = 'round'
  draw(brushes(g), lamp, g)
}

// ---- things that stand in many places ----
const LEAF = ['#1f7043', '#4aa63f']
/** A clump of leaves: a round shape with a scalloped edge. */
function clump(b, color, x, y, rx, ry, turn = 0, edge = 0.4) {
  let d = ''
  const n = 7
  for (let i = 0; i <= n; i++) {
    const a = turn + (i / n) * Math.PI * 2,
      m = a - Math.PI / n,
      p = [x + rx * 0.9 * Math.cos(a), y + ry * 0.9 * Math.sin(a)].map(v => v.toFixed(2))
    d += i ? `Q${(x + rx * 1.24 * Math.cos(m)).toFixed(2)} ${(y + ry * 1.24 * Math.sin(m)).toFixed(2)} ${p}` : `M${p}`
  }
  b.body(color, d + 'Z', y - ry, y + ry, edge)
}
/** Clouds of leaves, dark ones behind and at the foot, bright ones toward the light. fruit: what hangs in it. */
function crown(b, y, r, [dark, light], fruit) {
  const deep = mixHex(dark, '#0f2f5c', 0.42),
    sun = mixHex(light, '#e8f56a', 0.34)
  clump(b, deep, r * 0.1, y + r * 0.5, r * 0.94, r * 0.46)
  clump(b, dark, -r * 0.64, y + r * 0.22, r * 0.6, r * 0.52, 0.4)
  clump(b, dark, r * 0.66, y + r * 0.24, r * 0.58, r * 0.52, 0.9)
  clump(b, mixHex(dark, light, 0.5), r * 0.3, y - r * 0.3, r * 0.6, r * 0.54, 0.2)
  clump(b, light, -r * 0.2, y - r * 0.38, r * 0.62, r * 0.56, 0.7)
  clump(b, light, r * 0.02, y + r * 0.2, r * 0.56, r * 0.42, 0.1)
  clump(b, sun, -r * 0.36, y - r * 0.56, r * 0.34, r * 0.28, 0, 0)
  clump(b, sun, -r * 0.72, y + r * 0.02, r * 0.26, r * 0.2, 0, 0)
  clump(b, sun, r * 0.36, y - r * 0.12, r * 0.24, r * 0.18, 0, 0)
  if (fruit)
    for (const [x, dy] of [
      [-0.6, 0.45],
      [-0.05, 0.25],
      [0.55, 0.5],
      [0.3, -0.5],
      [-0.4, -0.15],
      [0.78, 0.05],
    ])
      b.ball(fruit, x * r, y + dy * r, r * 0.17, r * 0.17, 0.5)
}
const tree = (leaf = LEAF, fruit) =>
  thing(b => {
    b.foot(10)
    b.body(WOOD, 'M-2 1C-1.5-3-1.5-6-2-10H2C1.5-6 1.5-3 3 1Z', -9, 2)
    crown(b, -15, 9, leaf, fruit)
  })
/** A bed of green with one side in bloom, where a corner is empty. */
const bed = (bloom = '#9560dc', leaf = LEAF) =>
  thing(b => {
    b.foot(17, 6)
    crown(b, -9, 9, leaf)
    b.at(-9, 2, 0.75, b => crown(b, -5, 9, leaf))
    b.at(10, 3, 0.82, b => crown(b, -6, 9, [mixHex(bloom, '#3a1f8c', 0.42), bloom], mixHex(bloom, PAPER, 0.5)))
  })
const bush = (leaf = LEAF, bloom) =>
  thing(b => {
    b.foot(10)
    crown(b, -4, 7, leaf, bloom)
  })
const lantern = (color = '#5a4a8c') =>
  thing((b, lamp) => {
    b.foot(8, 3)
    lamp(0, 0, 15, '#ffb84d', 0.42)
    b.box(color, -3, -2.5, 6, 3.5, 1.2)
    b.bar(color, 1.8, 'M0-2V-20')
    b.body(WARM, 'M-3.4-20.5L-4.4-28Q0-33 4.4-28L3.4-20.5Z', -31, -14)
    b.ball('#fffbe0', 0, -25, 2.2, 3, 0)
    b.line(mixHex(color, INK, 0.3), 1.3, 'M-4-28Q0-32.5 4-28M-3.2-21H3.2')
    lamp(0, -25, 24, '#ffb43a', 1)
  })
const crystal = (b, x, y, h, w, color) => {
  const top = [x + w * 0.12, y - h],
    left = [x - w * 0.86, y - h * 0.7],
    mid = [x - w * 0.14, y - h * 0.6],
    right = [x + w * 0.92, y - h * 0.74]
  b.body(color, `M${x - w * 0.8} ${y}L${left}L${top}L${right}L${x + w * 0.86} ${y}Q${x} ${y + 2} ${x - w * 0.8} ${y}Z`, y - h, y, 0.5)
  b.face(mixHex(color, PAPER, 0.62), `M${left}L${top}L${mid}Z`, 0.95)
  b.face(mixHex(color, PAPER, 0.34), `M${left}L${mid}L${x - w * 0.1} ${y + 1}L${x - w * 0.8} ${y}Z`, 0.8)
  b.face(mixHex(color, '#2c0f8a', 0.5), `M${top}L${right}L${x + w * 0.86} ${y}L${x + w * 0.34} ${y + 1}L${x + w * 0.4} ${y - h * 0.6}Z`, 0.55)
  b.face('#dff4ff', `M${x - w * 0.5} ${y - h * 0.42}L${x + w * 0.3} ${y - h * 0.5}L${x + w * 0.3} ${y}H${x - w * 0.5}Z`, 0.3)
  b.line('#ffffffe0', 0.7, `M${left}L${top}L${mid}V${y - h * 0.3}`)
}
const crystals = (color, other) =>
  thing((b, lamp) => {
    b.foot(17, 5)
    b.at(-9, 0, 1, b => crystal(b, 0, 0, 11, 3, other))
    crystal(b, 8, 1, 19, 4.5, other)
    crystal(b, -2, 2, 27, 5.5, color)
    crystal(b, 14, 2, 10, 2.6, color)
    crystal(b, -13, 2, 7, 2.2, color)
    lamp(0, -5, 17, '#a6e8ff', 0.75)
  })
const boxes = thing(b => {
  b.foot(20, 6)
  const box = (x, y, s, c) => {
    b.box(c, x, y - s, s, s, 1)
    b.body(mixHex(c, CREAM, 0.4), `M${x} ${y - s}L${x + 3} ${y - s - 3.5}H${x + s + 3}L${x + s} ${y - s}Z`, y - s - 5, y - s + 5)
    b.body(mixHex(c, INK, 0.2), `M${x + s} ${y - s}L${x + s + 3} ${y - s - 3.5}V${y - 3.5}L${x + s} ${y}Z`, y - s, y)
    b.box(CREAM, x + s * 0.36, y - s, s * 0.26, s * 0.42, 0.4, 0)
  }
  box(-17, 1, 13, '#c98a4e')
  box(0, 3, 14, '#d99a58')
  box(-8, -13, 12, '#c98a4e')
})
/** Water let into the floor, with its rings. */
const pond = (rx, ry, extra) =>
  thing((b, lamp, g) => {
    b.ball('#d3e4f4', 0, 0, rx + 2.5, ry + 2)
    b.ball('#36b6dd', 0, 0.6, rx, ry, 0)
    b.line(
      '#ffffffa0',
      1,
      `M${-rx * 0.6} ${-ry * 0.2}Q${-rx * 0.3} ${-ry * 0.6} ${rx * 0.1} ${-ry * 0.45}M${-rx * 0.1} ${ry * 0.55}Q${rx * 0.3} ${ry * 0.7} ${rx * 0.6} ${ry * 0.25}`,
    )
    extra?.(b, lamp, g)
  })
/** A striped awning over a counter, with what is on it. */
function stand(b, lamp, w, stripes, front, extra) {
  const h = w / 2
  b.foot(h + 3, 6)
  b.box(mixHex(front, INK, 0.45), -h + 2, -21, w - 4, 16, 1)
  b.box(WARM, -h + 4, -19, w - 8, 9, 1, 0)
  extra?.(b)
  b.box(front, -h, -9, w, 10, 1.5)
  const n = Math.round(w / 6),
    s = (w + 6) / n
  for (let i = 0; i < n; i++) {
    const x = -h - 3 + i * s,
      t = -h + 1 + (i * (w - 2)) / n
    b.body(stripes[i % 2], `M${t} -30H${t + (w - 2) / n}L${x + s} -20Q${x + s / 2} -15.5 ${x} -20Z`, -31, -14, 0.5)
  }
  lamp(0, -13, h * 0.9, WARM, 0.55)
}

// ---- one of a kind ----
/** The giant of the spring. It holds a boat up to every floor. */
const keeper = thing((b, lamp) => {
  const SEA = '#2f9fc4'
  b.ball('#e9fbff', 0, 9, 29, 9, 0)
  b.ball('#4fd0ee', 0, 9, 25, 7, 0)
  b.body(SEA, 'M-22 9C-27-8-21-22-16-30C-20-34-19-41-13-42C-7-50 8-50 13-42C19-41 20-34 16-30C21-22 27-8 22 9C12 16-12 16-22 9Z', -48, 14)
  b.body('#7a5bb8', 'M-4-46C-8-54-4-62 5-65C2-59 4-52 6-46Z', -64, -44)
  b.body('#7a5bb8', 'M-17-38C-25-41-29-47-28-54C-22-51-16-48-13-43Z', -54, -36)
  b.body('#8fe0ec', 'M-12 8C-15-6-11-16 0-17C11-16 15-6 12 8C6 11-6 11-12 8Z', -18, 14, 0)
  b.line('#ffffffa0', 1.2, 'M-8 2Q0 6 8 2M-9-4Q0 0 9-4M-7-10Q0-7 7-10')
  for (const x of [-7.5, 7.5]) {
    b.ball('#fff0c8', x, -33, 5.6, 6.2)
    b.ball('#ff9a2e', x + 0.5, -32.5, 3.9, 4.5, 0.5)
    b.ball(INK, x + 0.7, -32.2, 1.9, 2.6, 0)
    b.ball(PAPER, x - 0.5, -34.3, 1.1, 1.1, 0)
  }
  b.line(INK, 1.3, 'M-4-24Q0-21 4-24')
  b.bar(SEA, 6.5, 'M19-10C29-12 32-22 31-33')
  b.body('#ff6fae', 'M17-41C22-31 41-31 46-42C39-38 24-38 17-41Z', -42, -31)
  b.body(GOLD, 'M46-42C49-46 47-50 44-49C46-47 45-44 43-41ZM17-41C14-45 15-49 19-48C17-46 18-43 20-41Z', -50, -39)
  b.ball('#ffd24f', 31, -44, 4, 4.5)
  b.ball(INK, 29.8, -44.5, 0.8, 1, 0)
  b.ball(INK, 32.8, -44.5, 0.8, 1, 0)
  b.bar(SEA, 6, 'M-20-8C-26-6-28 2-24 7')
  lamp(31, -44, 13, WARM, 0.45)
})
/** The crew's front on the arrival road: steel windows with packing light, a round gate, a balcony of blossom trees. */
const crewFront = thing((b, lamp, g) => {
  b.foot(42, 9)
  // Light falls out of the gate onto the path.
  const way = g.createLinearGradient(0, 0, 0, 27)
  way.addColorStop(0, '#ffdf9a')
  way.addColorStop(0.5, '#f6d9c4d0')
  way.addColorStop(1, '#dfe4f800')
  g.fillStyle = way
  g.fill(new Path2D('M-11 1H12L19 27H-20Z'))
  b.line('#b9826a70', 0.8, 'M-13 8H14M-15 14.500H16M-17 21H17.500M-4 1L-5 8M5 1L6 8M-8 8L-10 14.500M1 8V14.500M9 8L11 14.500M-3 14.500L-4 21M8 14.500L10 21')
  for (const x of [-31, 29])
    b.at(x, -29, 0.7, b => {
      b.bar(WOOD, 2, 'M0 2V-6')
      crown(b, -10, 8, ['#c04a90', '#ff8cc4'])
    })
  b.body('#7d84c0', 'M-42 1V-20Q-42-29-33-29H33Q42-29 42-20V1Z', -29, 2)
  b.face('#3a3a86', 'M22-29H33Q42-29 42-20V1H22Z', 0.22)
  b.line('#565a9c70', 0.7, 'M-41-9H-14M-41-17H-14M14-9H41M14-17H41M-33-17V-9M-22-9V0M22-17V-9M33-9V0')
  b.body('#b9c0ea', 'M-45-27Q-45-33-38-33H38Q45-33 45-27L43-24H-43Z', -34, -23)
  b.line('#f3f5ff', 1, 'M-43-29Q-42-32-37-32H8')
  for (const x of [-38, -27, 18, 29]) {
    b.lit(`M${x} -8V-17Q${x + 4.5}-22 ${x + 9}-17V-8Z`, x + 4.5, -10, 10)
    b.line('#8a4426', 0.9, `M${x + 4.5}-19.500V-8M${x}-13.500H${x + 9}`)
  }
  b.body('#8d78d8', 'M-17 1V-26A17 17 0 0 1 17-26V1Z', -44, 6)
  // The stones of the arch.
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * (1 + i / 8)
    b.line('#4c3a9a90', 0.8, `M${(11.5 * Math.cos(a)).toFixed(1)} ${(-26 + 11.5 * Math.sin(a)).toFixed(1)}L${(16.6 * Math.cos(a)).toFixed(1)} ${(-26 + 16.6 * Math.sin(a)).toFixed(1)}`)
  }
  b.line('#efe6ff', 1.3, 'M-16 0V-26A16 16 0 0 1 6-40.800')
  b.body('#4a3796', 'M-11.500 1V-25A11.500 11.500 0 0 1 11.500-25V1Z', -37, 6)
  b.lit('M-9 1V-17H9V1Z', 0, -4, 15)
  b.line('#a85a24', 1, 'M0 1V-17M-9-8.500H9M-4.500-17V1M4.500-17V1')
  b.body(GOLD, 'M0-34L1.8-30L6-29.500L3-26.500L3.700-22.500L0-24.500L-3.700-22.500L-3-26.500L-6-29.500L-1.800-30Z', -34, -21)
  // The flag of the crew.
  b.bar('#4c3f78', 1.6, 'M-22-32V-57')
  b.body('#6a3fd0', 'M-21-56C-16-58-12-53-6-55V-41C-12-39-16-44-21-42Z', -57, -39)
  b.body('#ffd75e', 'M-13.500-53L-12.400-50.400L-9.800-50L-11.700-48.200L-11.200-45.600L-13.500-46.900L-15.800-45.600L-15.300-48.200L-17.200-50L-14.600-50.400Z', -53, -45, 0)
  lamp(0, -3, 24, WARM, 0.8)
  lamp(0, 9, 16, '#ffb84d', 0.4)
  for (const x of [-33.5, -22.5, 22.5, 33.5]) lamp(x, -12, 9, WARM, 0.5)
})
/** The sorting wheel of the dock: twelve baskets in the colors of the lands. */
const sortingWheel = thing((b, lamp) => {
  const R = 19,
    y = -29,
    lands = Object.values(LANDS)
  b.foot(16, 5)
  b.bar('#6f78b0', 3, `M-13 1L0 ${y}L13 1`)
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 6
    b.line(GOLD, 1.3, `M${R * Math.cos(a)} ${y + R * Math.sin(a)}L${-R * Math.cos(a)} ${y - R * Math.sin(a)}`)
  }
  b.bar(GOLD, 2.4, `M${R} ${y}A${R} ${R} 0 1 1 ${R}-29.01`)
  b.bar(GOLD, 1.2, `M${R * 0.55} ${y}A${R * 0.55} ${R * 0.55} 0 1 1 ${R * 0.55}-29.01`)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      x = R * Math.cos(a),
      v = y + R * Math.sin(a)
    b.box(lands[i % lands.length].wall[1], x - 3.2, v - 1.5, 6.4, 6, 1.6)
  }
  b.ball(GOLD, 0, y, 4)
  lamp(0, y, 9, WARM, 0.4)
})
/** A sleeping machine among crystals, found while digging. */
const fossil = thing((b, lamp) => {
  b.foot(27, 8)
  b.body('#6d5a94', 'M-28 3C-30-8-22-13-17-14C-14-24-3-27 5-23C14-25 21-17 21-11C28-9 30-2 27 3C14 8-14 8-28 3Z', -26, 10)
  b.body('#e9dcc0', 'M-15-1C-17-14-7-20 3-18C13-17 19-9 17-4L10-3L9 1L5-2L3 2L-1-2L-4 2L-7-2L-10 2Z', -20, 6)
  b.ball(INK, 2, -11, 3.4, 3.8, 0)
  b.ball(INK, 12, -8, 1.3, 1.6, 0)
  b.line('#a5957c', 1.1, 'M-10-9Q-7-14-2-15')
  crystal(b, -18, -6, 28, 5, '#9a5cf2')
  crystal(b, 21, -3, 23, 4.6, '#a56cf0')
  crystal(b, 26, 1, 13, 3.2, '#4fc3ff')
  crystal(b, -25, 1, 16, 3.8, '#4fc3ff')
  lamp(-20, -10, 13, '#c7a4ff', 0.6)
  lamp(21, -7, 12, '#a6e8ff', 0.6)
})
/** The robot arch of Relay Works. */
const relayArch = thing((b, lamp) => {
  b.foot(27, 7)
  for (const x of [-26, 13]) {
    b.box('#b9512f', x, -24, 13, 25, 3)
    b.box('#b4c2cf', x + 2.5, -15, 8, 5, 1.5)
    b.line('#6a2a1c90', 0.8, `M${x + 1}-7H${x + 12}M${x + 1}-18H${x + 12}`)
    b.box('#7a3324', x - 1.5, -2, 16, 4, 1.4)
  }
  b.lit('M-13 1V-22H13V1Z', 0, -5, 21)
  b.line('#a5562a', 1.1, 'M-13-7.500H13M-13-15H13M-6.500 1V-22M0 1V-22M6.500 1V-22')
  b.body('#e8804a', 'M-28-21C-25-38-11-43 0-43S25-38 28-21L14-19C9-27-9-27-14-19Z', -43, -15)
  b.face('#7a2418', 'M0-43C11-43 25-38 28-21L14-19C12-24 6-26 0-26Z', 0.16)
  b.line('#8a3a22a0', 0.8, 'M-22-33L-13-25M22-33L13-25M0-43V-39')
  b.line('#ffe3c0', 1.3, 'M-26-24C-23-37-12-41 0-41.500')
  for (const x of [-6.5, 6.5]) {
    b.ball('#7a3a2c', x, -33.500, 5.2)
    b.ball('#22344a', x, -33.500, 4.1, 4.1, 0)
    b.ball('#64ecff', x, -33.500, 2.900, 2.900, 0)
    b.ball(PAPER, x - 1, -34.700, 1, 1, 0)
    lamp(x, -33.5, 7, '#7df0ff', 0.6)
  }
  b.bar('#b4c2cf', 1.5, 'M0-43V-49')
  b.ball('#ff9238', 0, -50, 2.4)
  lamp(0, -7, 20, WARM, 0.75)
  lamp(0, -50, 7, '#ff9a4a', 0.8)
})
const dice = thing((b, lamp, g) => {
  const die = (x, y, s, c, spots) => {
    b.box(c, x, y - s, s, s, s * 0.22)
    g.fillStyle = PAPER
    for (const [u, v] of spots) {
      g.beginPath()
      g.arc(x + s * u, y - s + s * v, s * 0.1, 0, 7)
      g.fill()
    }
  }
  b.foot(16, 5)
  die(-15, 1, 15, '#6c1f7d', [
    [0.27, 0.27],
    [0.5, 0.5],
    [0.73, 0.73],
  ])
  die(2, 3, 13, '#d44bb0', [
    [0.28, 0.28],
    [0.72, 0.28],
    [0.28, 0.72],
    [0.72, 0.72],
  ])
})
/** The yard engine on its turntable. */
const engine = thing((b, lamp) => {
  b.ball('#6d7c8c', 0, 0, 20, 8)
  b.ball('#485564', 0, -1, 16, 6)
  b.box('#e37a3a', -14, -15, 19, 12, 3)
  b.box('#c4633f', 3, -22, 11, 19, 2)
  b.box(WARM, 5.5, -19, 6, 6, 1)
  b.body('#36434d', 'M-11-15V-22L-13-25H-6L-8-22V-15Z', -25, -12)
  for (const x of [-10, -2, 8]) b.ball('#36434d', x, -3, 3.4)
  b.ball(WARM, -14, -10, 2, 2, 0.5)
  lamp(-15, -10, 9, WARM, 0.8)
})
/** Crawler Canyon: a red arch, the ride's loop and a crawler on it. */
const canyon = thing((b, lamp) => {
  b.foot(39, 10)
  b.body('#b4502c', 'M-40 2C-41-10-36-19-33-27C-29-33-25-31-22-36C-16-41-10-34-4-37C4-42 9-37 14-37C22-38 25-32 29-28C36-24 40-12 38 2Z', -41, 8)
  b.face('#6a1f1c', 'M14-37C22-38 25-32 29-28C36-24 40-12 38 2H20C24-10 22-26 14-37Z', 0.26)
  // Layers of the rock.
  b.line('#ffb98a', 1.5, 'M-32-25C-26-31-24-29-21-33C-15-37-10-31-4-34C2-38 8-34 13-34')
  b.line('#7a2a1ec0', 1.1, 'M-36-17C-30-22-24-19-18-22M-38-8C-32-12-27-10-20-12M20-24C26-24 30-20 34-14M22-14C28-15 33-10 37-5M-12-32C-8-29-3-31 1-30')
  b.line('#f08a5a', 1, 'M-36-15.500C-30-20.500-24-17.500-18-20.500M-38-6.500C-32-10.500-27-8.500-20-10.500M20-22.500C26-22.500 30-18.500 34-12.500')
  // The cave, with light in it.
  b.body('#4a1426', 'M-15 3C-17-12-11-23 2-23S20-12 18 3Z', -23, 4)
  b.lit('M-10 3C-11-8-7-16 2-16S14-8 13 3Z', 2, -2, 15)
  b.bar('#dfe6f2', 2.4, 'M-26 5C-8 5 4 2 6-5C7-12-4-12-4-5C-3 3 10 5 28 5')
  b.box('#4fc46c', 15, -4, 14, 7, 2.5)
  b.box('#bff4ff', 19, -8.500, 7, 5.500, 1.8)
  b.ball('#2b3a48', 18.500, 4, 3.2)
  b.ball('#2b3a48', 26, 4, 3.2)
  b.ball('#8fa2b4', 18.500, 4, 1.300, 1.300, 0)
  b.ball('#8fa2b4', 26, 4, 1.300, 1.300, 0)
  b.at(-31, 3, 0.55, b => crown(b, -5, 8, LEAF))
  lamp(2, -4, 19, WARM, 0.8)
})
const bike = thing((b, lamp) => {
  b.foot(16, 4)
  for (const x of [-10, 10]) {
    b.ball('#2f3a55', x, -6, 6.5)
    b.ball('#cfe0ee', x, -6, 3.2, 3.2, 0.5)
  }
  b.bar('#ff7a4d', 4, 'M-10-6L-3-13H6L10-6')
  b.body('#e0452f', 'M-9-14C-5-19 4-19 8-15L5-10H-4Z', -19, -9)
  b.bar('#5b6b7c', 1.8, 'M8-14L11-21L7-22')
  lamp(12, -15, 7, WARM, 0.8)
})
const skiff = thing((b, lamp) => {
  b.foot(17, 4)
  b.body('#2fb8c4', 'M-18-13C-10-6 8-6 19-14C12-18 2-19-6-18Z', -19, -4)
  b.body('#e8fbff', 'M-7-18C-4-25 5-25 8-17Z', -25, -14)
  b.bar('#ffb845', 2, 'M-15-14L-19-21')
  lamp(-3, -3, 14, '#7df0ff', 0.75)
})
/** The signal over the lane, with its arms. */
const signal = thing((b, lamp) => {
  b.foot(9, 3)
  b.bar('#485564', 3, 'M0 1V-44')
  for (const [y, c, s] of [
    [-40, '#e0452f', 1],
    [-31, '#ffb845', -1],
    [-22, '#39cdb6', 1],
  ]) {
    b.box(c, s > 0 ? 1 : -17, y, 16, 5, 1.2)
    b.box(CREAM, s > 0 ? 11 : -13, y, 2.4, 5, 0, 0)
    b.ball(WARM, 0, y + 2.5, 2.6)
  }
  lamp(0, -38, 11, '#ff8a5c', 0.6)
})
/** The sleeping moon over the climbing hill. */
const climbingHill = thing((b, lamp) => {
  b.foot(26, 7)
  b.body('#5aa86a', 'M-27 2C-26-10-19-13-13-15C-9-25 6-26 11-16C19-15 26-9 27 2C12 7-12 7-27 2Z', -25, 8)
  b.body('#ff84b3', 'M9-14C16-13 15-2 23 1L17 4C9 0 11-9 5-11Z', -14, 5)
  for (const [x, y, c] of [
    [-16, -5, '#ffd24a'],
    [-9, -10, '#55e0d2'],
    [-12, 0, '#ff8a5c'],
    [-3, -15, '#ffd24a'],
    [0, -5, '#b48aff'],
  ])
    b.ball(c, x, y, 2, 2, 0.5)
  b.body('#ffe9a8', 'M-2-46C-14-45-18-30-8-24C2-19 13-25 14-33C9-28-1-29-3-36C-4-40-4-43-2-46Z', -46, -20)
  b.line('#a5753a', 1.2, 'M-11-34Q-9-32-7-34M-7-27Q-4-25-1-27')
  lamp(-5, -33, 15, '#fff0b4', 0.55)
})
/** The Skyway's circuit of little racers. */
const skyway = thing((b, lamp) => {
  b.foot(22, 6)
  for (const x of [-18, 18]) b.bar('#6f78b0', 2.6, `M${x} 1V-22`)
  b.bar('#475863', 5.5, 'M-20 0C-4 2 14-2 13-15C12-27-8-27-8-14C-8 0 10 2 22-3')
  b.bar('#ff9238', 1.7, 'M-19 0C-4 2 14-2 13-15C12-27-8-27-8-14C-8 0 10 2 21-3')
  b.bar('#ffd98a', 2.2, 'M-20-23Q0-34 20-23')
  b.box('#39cdb6', -20, -6, 11, 5, 2)
  b.ball(INK, -17, -1, 1.7)
  b.ball(INK, -12, -1, 1.7)
  lamp(0, -29, 11, WARM, 0.5)
})
/** The sorting drum of the Star Post with its glass tubes. */
const starDrum = thing((b, lamp) => {
  b.foot(28, 7)
  b.bar('#a9ecee', 4.5, 'M-28 0V-25Q-28-34-19-34H-8M28 0V-25Q28-34 19-34H8')
  b.ball('#ffd24a', -28, -13, 2.4)
  b.ball('#ff8a5c', 28, -20, 2.4)
  b.body('#157a80', 'M-17-3V-29C-17-35 17-35 17-29V-3C17 4-17 4-17-3Z', -34, 6)
  b.ball('#4db3b0', 0, -29, 17, 5.5)
  b.ball('#0d4a54', 0, -29, 11, 3.2, 0)
  b.box('#ccd5e8', -18, -23, 36, 3, 1)
  b.box('#ccd5e8', -18, -7, 36, 3, 1)
  for (const x of [-13, -4.5, 4]) b.box(WARM, x, -18, 7.5, 8, 1.5)
  b.bar('#ccd5e8', 1.7, 'M0-30V-38')
  b.body('#ffd24a', 'M0-50L2.3-44.3L8.5-42L2.3-39.7L0-34L-2.3-39.7L-8.5-42L-2.3-44.3Z', -50, -33)
  lamp(0, -14, 19, WARM, 0.55)
  lamp(0, -42, 11, WARM, 0.55)
})
/** The Keel: the prow of the boat that never sailed, with its lantern. */
const prow = thing((b, lamp) => {
  b.foot(20, 6)
  b.body('#7a4a86', 'M-20-20C-13-22-6-22 0-28C6-22 13-22 20-20C18-8 10 1 0 5C-10 1-18-8-20-20Z', -28, 6)
  b.line('#e2ac4f', 1.7, 'M-19-16C-10-17-5-18 0-22C5-18 10-17 19-16M-15-7C-8-8-4-9 0-12C4-9 8-8 15-7')
  b.bar(GOLD, 3, 'M0 4V-30C0-38 7-40 9-35')
  b.body(WARM, 'M5-34H13L11.5-26H6.5Z', -35, -20)
  lamp(9, -29, 14, WARM, 0.9)
})
const lagoon = pond(27, 13, (b, lamp) => {
  b.bar('#ff8fb0', 6, 'M-17 0C-17-24 11-24 11-1')
  b.bar('#ffd9b0', 2.2, 'M-13 0C-13-18 7-18 7-1')
  b.body('#ffc14d', 'M10 5C13 11 22 11 25 5Z', 3, 12)
  b.bar(WOOD, 1.4, 'M17 5V-9')
  b.body(CREAM, 'M18-9L25 2H18Z', -9, 5)
  lamp(-3, 2, 12, '#a6f4ff', 0.4)
})
const lilies = pond(18, 9, b => {
  for (const [x, y] of [
    [-8, -1],
    [5, 3],
    [7, -4],
  ])
    b.ball('#4fae72', x, y, 4.5, 2.2, 0.5)
  b.body('#ff8fc0', 'M-13-3C-13-7-10-6-8-9C-6-6-3-7-3-3C-6-1-10-1-13-3Z', -9, 0)
  b.body('#ffc4dc', 'M2 1C2-2 4-2 5-4C6-2 8-2 8 1C6 3 4 3 2 1Z', -4, 3)
})
const reeds = pond(22, 9, b => {
  b.line('#2f8574', 1.7, 'M-15 3C-15-6-17-12-19-17M-11 3V-20M-7 4C-7-6-4-10-3-14M11 3C11-8 9-13 8-18M15 3C16-7 18-12 20-15')
  for (const [x, y] of [
    [-11, -20],
    [8, -17],
    [-19, -16],
  ])
    b.box('#9a5a3a', x - 1.6, y - 4, 3.2, 8, 1.6, 0.5)
})
/** Big Gloop beside the tank he came from. */
const gloop = thing((b, lamp) => {
  b.foot(24, 7)
  b.box('#46534e', -25, -30, 19, 31, 5)
  b.box('#b4f53a', -21.5, -25, 12, 20, 4)
  b.ball(PAPER, -17, -11, 1.5, 1.5, 0)
  b.ball(PAPER, -13, -18, 1.1, 1.1, 0)
  b.bar(COPPER, 3.6, 'M-16-31V-37H4V-29')
  b.body('#8fdc4c', 'M-3 2C-7-4-3-9 1-11C0-22 6-27 13-26C21-25 23-16 21-10C27-7 26-1 23 2C15 5 4 5-3 2Z', -27, 7)
  b.ball(PAPER, 8, -17, 3.4, 3.8, 0.5)
  b.ball(PAPER, 15.5, -17, 3, 3.4, 0.5)
  b.ball(INK, 8.7, -16.5, 1.5, 1.9, 0)
  b.ball(INK, 15.7, -16.5, 1.4, 1.7, 0)
  b.line('#2b5a2a', 1.3, 'M7-9Q12-5 17-9')
  lamp(-15, -14, 13, '#c9ff5a', 0.55)
})
/** Copper pipes with a gauge and a red valve. */
const pipes = thing((b, lamp) => {
  b.foot(18, 5)
  b.bar(COPPER, 6, 'M-16 0V-19Q-16-26-9-26H9Q16-26 16-19V0')
  b.bar(COPPER, 4, 'M-6 0V-11Q-6-15-2-15H16')
  for (const [x, y] of [
    [-20, -4],
    [12, -4],
  ])
    b.box('#e39a62', x, y, 8, 4, 1)
  b.ball('#f4e8cc', 0, -27, 6)
  b.line('#d13f3f', 1.4, 'M0-27L3-30')
  b.ball('#e0452f', -16, -14, 4)
  b.ball(COPPER, -16, -14, 1.4, 1.4, 0)
})
const redPumps = thing(b => {
  b.foot(16, 5)
  for (const x of [-9, 8]) {
    b.body('#e0573f', `M${x - 6} 0V-13C${x - 6}-20 ${x + 6}-20 ${x + 6}-13V0Z`, -19, 4)
    b.box(CREAM, x - 6, -10, 12, 2.5, 0.5, 0)
    b.ball(GOLD, x, -19, 2)
  }
  b.bar('#8a94b8', 2.4, 'M-3-4H2')
})
/** The floating truck of the dock with a pallet. */
const liftTruck = thing((b, lamp) => {
  b.foot(19, 5)
  b.box('#ff9a52', -4, -16, 20, 12, 4)
  b.bar('#365876', 2, 'M0-15V-28H13V-15')
  b.box('#bfeaff', 2.5, -25, 8, 8, 1.5)
  b.bar('#8a94b8', 2.4, 'M-7 0V-27M-7-1H-21')
  b.box('#d99a58', -21, -14, 12, 11, 1)
  b.box(CREAM, -16.5, -14, 3.2, 5, 0.4, 0)
  for (const x of [0, 12]) b.ball('#7df0ff', x, -2, 4.5, 1.8, 0.5)
  lamp(6, -1, 13, '#7df0ff', 0.6)
})
const timeClock = thing((b, lamp) => {
  b.foot(12, 4)
  b.box('#ff9a52', -10, -34, 20, 35, 4)
  b.ball(PAPER, 0, -23, 7.5)
  b.line(INK, 1.5, 'M0-23V-28M0-23H3.5')
  b.box('#365876', -6, -11, 12, 3, 1)
  b.box(CREAM, -3.5, -10, 7, 8, 0.6)
  lamp(0, -36, 9, WARM, 0.6)
})
const shelves = thing(b => {
  b.foot(20, 5)
  b.box('#5d7f9a', -19, -28, 38, 29, 1.5)
  for (const y of [-25, -15.5, -6]) {
    b.box('#2f4a6b', -17, y - 1, 34, 7.5, 0.8, 0)
    for (let i = 0; i < 5; i++)
      b.box(
        ['#ff9a52', '#ffd54a', '#62d6b4', '#ff8fb0', '#8fb8ff'][((i * 2 - y * 2 + 100) % 5) | 0],
        -16 + i * 6.6,
        y + 0.5,
        5.4,
        6,
        0.8,
        0.4,
      )
  }
})
// ---- the Loop ----
const canteen = thing((b, lamp) =>
  stand(b, lamp, 56, ['#e4573f', CREAM], '#d98760', b => {
    for (const x of [-16, 0, 15]) b.ball(GOLD, x, -11, 5, 3.5)
    b.line('#ffffffc0', 1.4, 'M-16-17Q-19-21-16-25M0-17Q-3-21 0-25M15-17Q12-21 15-25')
  }),
)
const stall = thing((b, lamp) =>
  stand(b, lamp, 30, ['#1f8f86', CREAM], '#c9803f', b => {
    for (const [x, c] of [
      [-8, '#ff6b4d'],
      [-2, '#ffc14d'],
      [4, '#86c95d'],
      [9, '#ff6b4d'],
    ])
      b.ball(c, x, -10, 3.2)
  }),
)
const tideStall = thing((b, lamp) =>
  stand(b, lamp, 32, ['#ff8fb0', CREAM], '#59438c', b => {
    for (const [x, c] of [
      [-8, '#39d8e6'],
      [-1, '#ffc14d'],
      [6, '#ff8fb0'],
    ])
      b.body(c, `M${x}-9L${x + 1}-15H${x + 4}L${x + 5}-9Z`, -15, -7)
  }),
)
const parasol = thing(b => {
  b.foot(17, 5)
  b.ball('#e9b37a', 0, -6, 15, 5)
  b.box('#a86a45', -2, -5, 4, 6, 1)
  b.bar(WOOD, 1.8, 'M0-7V-27')
  b.body('#ff7f5c', 'M-17-21C-14-34 14-34 17-21Q11-24 6-21Q0-24-6-21Q-11-24-17-21Z', -33, -17)
  b.body(CREAM, 'M-6-21C-6-28-2-32 0-31C2-32 6-28 6-21Q0-24-6-21Z', -32, -17, 0)
})
/** The big clock with its crescent. */
const bigClock = thing((b, lamp) => {
  b.foot(20, 6)
  b.body('#327566', 'M-15 2L-12-20H12L15 2Z', -20, 6)
  b.box('#e39468', -16, -3, 32, 5, 1.5)
  b.ball('#e39468', 0, -31, 17)
  b.ball('#fff6da', 0, -31, 13, 13, 0.6)
  for (let i = 0; i < 12; i++) b.ball('#7d4429', 10.5 * Math.sin((i * Math.PI) / 6), -31 - 10.5 * Math.cos((i * Math.PI) / 6), 0.9, 0.9, 0)
  b.line(INK, 1.8, 'M0-31V-39M0-31L6-28')
  b.body('#ffdf9c', 'M2-61C-6-59-7-50 1-48C5-47 8-49 9-52C4-51 0-55 2-61Z', -61, -46)
  b.ball('#e39468', 0, -9, 5)
  b.ball('#1f4a40', 0, -9, 2)
  lamp(0, -31, 15, '#fff0b8', 0.4)
})
const pendulum = thing((b, lamp) => {
  b.foot(12, 4)
  b.bar('#4c9d88', 3, 'M-14 1L-9-42H9L14 1')
  b.bar(GOLD, 2, 'M0-41L7-15')
  b.ball(GOLD, 8, -11, 8.5)
  b.ball(PAPER, 5.5, -12.5, 2.3, 2.6, 0.5)
  b.ball(PAPER, 11, -12.5, 2.3, 2.6, 0.5)
  b.ball(INK, 6, -12, 1.1, 1.3, 0)
  b.ball(INK, 11, -12, 1.1, 1.3, 0)
})
const cove = thing((b, lamp) => {
  b.foot(16, 5)
  b.body('#4c9d88', 'M-17 2C-18-17-9-25 0-25S18-17 17 2Z', -25, 6)
  b.body('#1f4a40', 'M-9 2C-10-9-5-14 0-14S10-9 9 2Z', -14, 6)
  b.ball('#f2d6ff', 0, -1, 8, 3, 0.5)
  b.line('#9ad8bf', 1.3, 'M-12-9C-9-19-4-21 0-21')
  lamp(0, -5, 10, '#ffdf9c', 0.7)
})
/** The giant locket of the Listening Room, open, with sound coming out. */
const locket = thing((b, lamp) => {
  b.foot(20, 5)
  b.body('#3b7d57', 'M-3 0C-26 0-26-31-3-31Z', -31, 6)
  b.body('#9fce62', 'M3 0C26 0 26-31 3-31Z', -31, 6)
  b.body(CREAM, 'M-5-4C-18-5-18-26-5-27Z', -27, 0, 0.5)
  b.ball('#8f2742', 11, -15, 6, 8)
  b.ball(GOLD, 11, -15, 2.3, 3, 0)
  b.bar(GOLD, 2.6, 'M0 1V-32')
  b.ball(GOLD, 0, -36, 3.6)
  b.line('#e6ffa6', 1.8, 'M24-22Q28-15 24-8M29-26Q35-15 29-4')
})
const parade = thing((b, lamp) => {
  b.foot(28, 5)
  b.box('#1f4a3b', -28, -30, 56, 31, 4)
  b.box('#fff0b8', -24, -26, 48, 22, 2)
  for (const [x, c, h] of [
    [-15, '#ff8a5c', 13],
    [0, '#7a5cc8', 17],
    [15, '#2fb8a8', 12],
  ]) {
    b.body(c, `M${x - 5}-4V${-h}C${x - 5} ${-h - 6} ${x + 5} ${-h - 6} ${x + 5} ${-h}V-4Z`, -h - 6, 0)
    b.ball(PAPER, x - 1.9, -h, 1.7, 2, 0)
    b.ball(PAPER, x + 1.9, -h, 1.7, 2, 0)
    b.ball(INK, x - 1.6, -h, 0.9, 1, 0)
    b.ball(INK, x + 2.2, -h, 0.9, 1, 0)
  }
  b.body('#8f2742', 'M-28-27C-26-14-22-8-20-4H-28ZM28-27C26-14 22-8 20-4H28Z', -27, 0)
  b.box(GOLD, -30, -34, 60, 6, 3)
  lamp(0, -16, 22, '#fff0b8', 0.3)
})
/** The turning wheel over the Sky Gate, and the arch under it. */
const skyGate = thing((b, lamp) => {
  b.foot(26, 6)
  b.bar('#3b7d57', 5.5, 'M-21 0V-15C-21-24 21-24 21-15V0')
  for (let i = 0; i < 8; i++) b.line(CREAM, 1.3, `M0-36L${17 * Math.cos((i * Math.PI) / 4)} ${-36 + 17 * Math.sin((i * Math.PI) / 4)}`)
  b.bar(GOLD, 3.6, 'M17-36A17 17 0 1 1 17-36.01')
  for (let i = 0; i < 8; i++) b.ball('#6fe0d0', 17 * Math.cos((i * Math.PI) / 4), -36 + 17 * Math.sin((i * Math.PI) / 4), 2.1, 2.1, 0.5)
  b.ball(GOLD, 0, -36, 4.5)
  lamp(0, -36, 14, '#e6ffa6', 0.35)
})
const vitrine = thing((b, lamp) => {
  b.foot(16, 5)
  b.box('#3b7d57', -14, -7, 28, 9, 2)
  b.body('#dffbff', 'M-12-7V-20C-12-36 12-36 12-20V-7Z', -34, 2)
  b.body('#ff8fb0', 'M-6-8V-17C-6-25 6-25 6-17V-8Z', -25, -4)
  b.ball(INK, -2.3, -18, 1.1, 1.4, 0)
  b.ball(INK, 2.3, -18, 1.1, 1.4, 0)
  b.shine('M-9-10V-20C-9-26-6-30-3-31C-6-26-6-18-6-10Z', 0.7)
  b.ball(GOLD, 0, -34, 2.2)
})
/** The swing boats of the fair. */
const swingBoats = thing((b, lamp) => {
  b.foot(22, 6)
  b.bar(GOLD, 2.7, 'M-19 1L0-41L19 1')
  b.bar('#c4557f', 1.5, 'M0-40L-10-12M0-40L12-11')
  b.body('#e0458c', 'M-19-15C-13-1 11 1 20-14C10-9-9-10-19-15Z', -15, 0)
  b.body('#5ff0e0', 'M-16-11C-9-3 9-3 16-10C8-6-8-7-16-11Z', -11, 0, 0)
  b.ball('#ffb84a', -5, -14, 3.4)
  b.ball('#8fb8ff', 5, -13.5, 3.4)
  b.ball(WARM, 0, -42, 3.4)
  lamp(0, -42, 14, WARM, 0.7)
})
const arcade = thing((b, lamp) => {
  b.foot(30, 5)
  for (const [i, c] of ['#ff6fae', '#ffc14d', '#5ff0e0', '#a98bff'].entries())
    b.bar(c, 2.2, `M${-28 + i * 3.2}-16C${-26 + i * 3.2} ${-48 + i * 4} ${26 - i * 3.2} ${-48 + i * 4} ${28 - i * 3.2}-16`)
  for (const [x, c] of [
    [-21, '#6c1f7d'],
    [-6, '#d44bb0'],
    [9, '#6c1f7d'],
  ]) {
    b.box(c, x, -22, 12, 23, 2.5)
    b.box('#8ffcff', x + 2, -19, 8, 8, 1.2)
    b.ball('#ffd24a', x + 6, -7, 1.6, 1.6, 0)
  }
  lamp(0, -14, 21, '#8ffcff', 0.4)
})
const band = thing((b, lamp) => {
  b.foot(30, 7)
  b.body('#58308a', 'M-28-9C-28-40 28-40 28-9Z', -34, -4)
  b.line('#ffb84a', 1.7, 'M0-9V-32M0-9L-15-28M0-9L15-28M0-9L-25-18M0-9L25-18')
  b.ball('#6c1f7d', 0, -5, 30, 7)
  b.ball('#e0458c', 0, -14, 8.5)
  b.ball(CREAM, 0, -14, 6, 6, 0.5)
  b.ball('#39cdb6', -14, -9, 6, 5)
  b.ball('#39cdb6', 14, -9, 6, 5)
  for (const x of [-24, -12, 0, 12, 24]) {
    b.ball(WARM, x, 0.5 - Math.abs(x) * 0.09, 1.5, 1.5, 0)
    lamp(x, 0, 6, WARM, 0.8)
  }
})
const rack = thing(b => {
  b.foot(17, 4)
  b.bar('#b4c2cf', 2, 'M-17 0V-27H17V0')
  for (const [x, c] of [
    [-11, '#ff6fae'],
    [-4, '#ffc14d'],
    [3, '#39cdb6'],
    [10, '#a98bff'],
  ])
    b.body(c, `M${x - 2}-26C${x - 5}-20 ${x - 5}-10 ${x - 4}-5H${x + 5}C${x + 6}-10 ${x + 6}-20 ${x + 3}-26Z`, -26, 0)
})
/** The Grin Theatre, half a floor up: the smile round the stage. */
const grin = thing((b, lamp) => {
  b.foot(42, 10)
  b.body('#a01c50', 'M-41 4C-47-20-35-41 0-43C35-41 47-20 41 4C22 11-22 11-41 4Z', -43, 11)
  b.face('#4a0838', 'M16-41C40-36 46-18 41 4C35 6 28 8 22 8.500C36-6 34-28 16-41Z', 0.3)
  b.line('#ff9cbc', 1.6, 'M-39-8C-39-26-26-37-6-39.500')
  b.body('#1f0b36', 'M-33-14C-24-24-12-28 0-28S24-24 33-14C29 0 16 5 0 5S-29 0-33-14Z', -28, 6)
  // The stage behind the teeth is lit.
  b.lit('M-22-11C-14-17 14-17 22-11C16-3 8-1 0-1S-16-3-22-11Z', 0, -8, 21)
  b.face('#e8407a', 'M-13-3.500C-6-7 6-7 13-3.500C8-0.500 4 0 0 0S-8-0.500-13-3.500Z', 0.9)
  for (let i = -4; i <= 4; i++) {
    const x = i * 6.6,
      y = -26.5 + Math.abs(i) ** 1.5 * 1.25
    b.box('#fff3dc', x - 3.1, y, 6.2, 7.6 - Math.abs(i) * 0.4, 2.3, 0.5)
    if (Math.abs(i) < 4) b.box('#fff3dc', x - 3.1, -4.500 - Math.abs(i) ** 1.5 * 0.9, 6.2, 6.800, 2.3, 0.5)
  }
  b.body(GOLD, 'M-42-27C-36-48 36-48 42-27C30-40-30-40-42-27Z', -47, -26)
  b.line('#fff3c4', 1, 'M-37-32.500C-26-42.500-8-44 6-43.500')
  for (let i = -4; i <= 4; i++) {
    const [x, y] = [i * 8.4, -40.2 + i * i * 0.52]
    b.ball('#fffbe0', x, y, 1.5, 1.5, 0)
    lamp(x, y, 6, WARM, 0.75)
  }
  lamp(0, -8, 24, '#ffb46a', 0.6)
})
const nap = thing((b, lamp) => {
  b.foot(23, 5)
  b.box('#6a8fd0', -22, -13, 44, 14, 6)
  b.body('#dfe9ff', 'M-20-12C-8-20 10-20 21-11V-5H-20Z', -19, 0)
  b.ball(PAPER, -14, -13, 6.5, 4)
  b.body('#ffe9a8', 'M7-44C-1-41-2-31 6-29C10-28 14-30 15-33C10-32 5-37 7-44Z', -44, -26)
  b.line('#ffffffd0', 1.5, 'M-14-24H-8L-14-17H-8M-5-34H0.5L-5-28H0.5')
  lamp(8, -35, 13, '#fff0b4', 0.6)
})
const kitchen = thing((b, lamp) => {
  b.foot(20, 5)
  b.box('#8fa8c0', -19, -15, 38, 16, 2)
  b.box('#ff9a52', -15, -10, 12, 9, 1.5)
  b.ball(GOLD, 8, -6, 2.2)
  b.body('#e0573f', 'M-14-15V-24H2V-15C-2-12-10-12-14-15Z', -25, -11)
  b.ball('#fff1d2', -6, -24, 8, 2.5)
  b.line('#ffffffd0', 1.5, 'M-9-29Q-12-33-9-37M-3-29Q-6-33-3-37')
  b.box('#5fbf9d', 7, -23, 8, 8, 2)
})
const lockers = thing(b => {
  b.foot(23, 4)
  for (const [i, c] of ['#ff9a52', '#5d7f9a', '#ffd54a', '#5d7f9a', '#62b8a8'].entries()) {
    b.box(c, -23 + i * 9.3, -27, 8.8, 28, 1.5)
    b.line(mixHex(c, INK, 0.45), 1, `M${-21 + i * 9.3}-22H${-17 + i * 9.3}M${-21 + i * 9.3}-19H${-17 + i * 9.3}`)
  }
})
const pingpong = thing(b => {
  b.foot(22, 5)
  b.bar('#5b6b9c', 2, 'M-15-9V1M15-9V1')
  b.body('#2f8f7a', 'M-23-8L-15-19H23L15-8Z', -20, -4)
  b.line(PAPER, 1.2, 'M-19-13.5H19')
  b.body('#ffffffc0', 'M-2-8V-14L5-24V-18Z', -24, -4, 0.5)
  b.ball('#ff6450', -13, -23, 4)
  b.ball(PAPER, 13, -27, 1.7)
})
const mask = thing(b => {
  b.foot(17, 5)
  b.box('#9a8fc8', -9, -7, 18, 8, 2)
  b.body('#f3b49a', 'M-15-22C-17-40 17-40 15-22C14-9 6-5 0-5S-14-9-15-22Z', -38, -2)
  b.body('#7fc58a', 'M0-37C12-37 16-30 15-22C14-9 6-5 0-5Z', -38, -2, 0)
  b.ball(PAPER, -6, -23, 3.6, 4.2, 0.5)
  b.ball(PAPER, 6, -23, 3.6, 4.2, 0.5)
  b.ball(INK, -5.5, -22, 1.7, 2, 0)
  b.ball(INK, 6.5, -22, 1.7, 2, 0)
  b.line(INK, 1.4, 'M-6-13Q0-9 6-13')
})
// ---- the Attic ----
const dunes = thing((b, lamp) => {
  b.foot(29, 6)
  b.body('#d6aede', 'M-30 2C-22-14-10-14-2-5C6-16 20-15 30 2Z', -14, 5)
  b.body('#f2dfd0', 'M-18 3C-8-7 8-7 20 3Z', -6, 5, 0)
  b.at(-15, -9, 0.65, b => crown(b, -7, 8, ['#8f7fc4', '#c4b2ea']))
  b.at(17, -9, 0.6, b => crown(b, -7, 8, ['#8f7fc4', '#ffc4dc']))
  b.line('#a897d0', 1.2, 'M-23 0Q-14-6-6 0M5 0Q14-6 23 0')
})
/** The six-armed weaver of the Opal Atelier. */
const weaver = thing(b => {
  b.foot(17, 5)
  for (const s of [-1, 1])
    for (const [i, y] of [-28, -20, -12].entries()) {
      b.bar('#b48acb', 2.4, `M${s * 6} ${y}Q${s * 17} ${y - 8} ${s * 21} ${y + 3}`)
      b.ball(['#74d4e8', '#ffc4dc', '#ffe1a0'][i], s * 21, y + 4, 3)
    }
  b.body('#8f64a0', 'M-9 1C-11-18-8-30 0-30S11-18 9 1Z', -30, 6)
  b.ball('#d6aede', 0, -33, 7.5)
  b.ball(INK, -2.7, -33, 1.3, 1.7, 0)
  b.ball(INK, 2.7, -33, 1.3, 1.7, 0)
  b.box('#f3cdc6', -8, -14, 16, 4, 1.5, 0.5)
})
/** The cloud ceiling with its hanging crescent moons. */
const moons = thing((b, lamp) => {
  b.foot(26, 5, 0, 4)
  for (const [x, y] of [
    [-17, -8],
    [0, -3],
    [17, -9],
  ]) {
    b.line('#ffe1a0', 1.2, `M${x}-30V${y - 9}`)
    b.at(x - 2, y, 0.62, b => b.body('#ffe9a8', 'M5-15C-7-14-9 2 3 5C9 6 14 2 15-3C8 0-1-6 5-15Z', -15, 6))
    lamp(x + 2, y - 3, 10, '#fff0b4', 0.6)
  }
  b.ball('#e4d2f4', -16, -34, 13, 8)
  b.ball('#e4d2f4', 16, -34, 14, 8)
  b.ball('#f6ecff', 0, -38, 17, 10)
  b.ball('#fffaff', -5, -42, 9, 5, 0)
})
const chimes = thing((b, lamp) => {
  b.foot(20, 5)
  b.bar('#a3708a', 2.6, 'M-20 1V-32Q0-41 20-32V1')
  for (const [x, h, c] of [
    [-13, 24, '#a98bff'],
    [-6.5, 20, '#74d4e8'],
    [0, 17, '#ffc4dc'],
    [6.5, 14, '#74d4e8'],
    [13, 11, '#a98bff'],
  ]) {
    b.line('#ffe1a0', 1, `M${x}-34V-28`)
    b.box(c, x - 2.3, -29, 4.6, h, 1.6)
    b.shine(`M${x - 1.5}-27H${x - 0.3}V${-31 + h}H${x - 1.5}Z`, 0.7)
  }
  lamp(0, -16, 15, '#d9f2ff', 0.4)
})
/** The folded houses of Paper Lane. */
const paperHouses = thing((b, lamp) => {
  b.foot(28, 5)
  for (const [x, s, c] of [
    [-14, 1, '#434184'],
    [13, 0.86, '#ab4a4d'],
  ])
    b.at(x, 0, s, b => {
      b.box('#f3e2bd', -11, -18, 22, 19, 1)
      b.box(WARM, -7, -13, 6, 8, 0.8)
      b.body(c, 'M-1 1V-13H7V1Z', -13, 4)
      for (let i = 0; i < 6; i++)
        b.body(
          i & 1 ? mixHex(c, CREAM, 0.3) : c,
          `M${-15 + i * 5}-17L${-7 + i * 2.4}-31H${-4.6 + i * 2.4}L${-10 + i * 5}-17Z`,
          -31,
          -12,
          0.4,
        )
    })
  b.line('#e4593c', 1.2, 'M-26-32Q0-24 26-32')
  for (const x of [-18, -4, 10, 22]) {
    b.ball('#ff8a5c', x, -25 - Math.abs(x) * 0.14, 2.6, 3.2, 0.5)
    lamp(x, -25 - Math.abs(x) * 0.14, 8, WARM, 0.8)
  }
})
/** Ember Peak with its lava. */
const peak = thing((b, lamp) => {
  b.foot(28, 7)
  b.body('#7a5a86', 'M-29 3C-22-8-16-26-8-36H8C15-26 21-9 29 3C12 9-12 9-29 3Z', -38, 8)
  b.body('#5f8a5c', 'M-29 3C-25-5-20-10-15-9S-8-3-2-5S10-12 16-8S27-1 29 3C12 9-12 9-29 3Z', -10, 8, 0)
  b.body('#ff7a3c', 'M-7-36C-3-33 3-33 7-36C9-26 4-22 7-13C8-7 2-3 3 2H-3C-5-4 0-9-3-15C-6-23-8-27-7-36Z', -37, 0)
  b.line('#ffd24a', 1.5, 'M0-33C2-25-2-20 1-12C2-7-1-4 0 0')
  b.ball('#ffd24a', 0, -36, 7.5, 2.3, 0.5)
  b.ball('#e9dcf4', 6, -45, 5, 3.5, 0)
  b.ball('#f6ecff', 0, -48, 6, 4, 0)
  lamp(0, -34, 17, '#ff9a4a', 0.75)
})
const giant = thing(b => {
  b.foot(20, 6)
  b.body(STONE, 'M-17 3C-20-10-15-17-10-19C-10-31 10-31 10-19C16-17 20-10 17 3Z', -30, 8)
  b.ball('#4fa862', -6, -29, 7, 3.5)
  b.ball('#74c678', 4, -30, 7, 4)
  b.ball(INK, -4, -20, 1.4, 1.7, 0)
  b.ball(INK, 4, -20, 1.4, 1.7, 0)
  b.line(INK, 1.2, 'M-3-14Q0-12 3-14')
  b.ball(STONE, -17, -3, 5.5, 5)
  b.ball(STONE, 17, -3, 5.5, 5)
})
const orchard = thing(b => {
  b.foot(26, 6)
  for (const [x, y, s] of [
    [-15, -8, 0.8],
    [14, -10, 0.85],
    [0, 3, 1.05],
  ])
    b.at(x, y, s, b => {
      b.body(WOOD, 'M-2.5 1C-1.5-4-1.5-8-3-12H3C1.5-8 1.5-4 3.5 1Z', -10, 2)
      crown(b, -18, 11, ['#2f8a52', '#62b868'], '#ff8a3c')
    })
})
const rootStage = thing((b, lamp) => {
  b.foot(26, 5)
  b.body('#6b3f5c', 'M-20 0V-15C-20-30 20-30 20-15V0Z', -28, 4, 0)
  b.bar(WOOD, 5, 'M-24 1C-17-9-26-24-9-28C0-31 4-27 13-28C26-24 17-9 24 1')
  b.box('#c98a5c', -19, -4, 38, 6, 2)
  b.ball('#74c678', -14, -28, 7, 4)
  b.ball('#3f9b56', 12, -30, 8, 4.5)
  b.ball('#ff9ac0', -17, -29, 1.8, 1.8, 0)
  b.ball('#ff9ac0', 15, -32, 1.8, 1.8, 0)
  lamp(0, -11, 15, WARM, 0.6)
})
// ---- the Underway ----
const tank = color =>
  thing((b, lamp) => {
    b.foot(17, 5)
    b.body(color, 'M-15-2V-28C-15-34 15-34 15-28V-2C15 4-15 4-15-2Z', -33, 6)
    b.ball(mixHex(color, PAPER, 0.5), 0, -28, 15, 4.8)
    b.box('#6b7a96', -16, -4, 32, 5, 2)
    b.box('#6b7a96', -16, -31, 32, 3.5, 1.5)
    b.shine('M-11-25V-6C-9-5-8-5-7-4.5V-24C-8-24-10-24.5-11-25Z', 0.6)
    for (const [x, y, r] of [
      [3, -12, 2],
      [7, -19, 1.4],
      [0, -21, 1.2],
    ])
      b.ball(PAPER, x, y, r, r, 0)
    lamp(0, -15, 17, mixHex(color, PAPER, 0.3), 0.5)
  })
const washer = thing((b, lamp) => {
  b.foot(16, 4)
  for (const x of [-15, 1]) {
    b.box('#dfe9f4', x, -20, 14.5, 21, 2.5)
    b.ball('#5d7f9a', x + 7.2, -8.5, 5)
    b.ball('#74d4e8', x + 7.2, -8.5, 3.6, 3.6, 0)
    b.ball('#ff9a52', x + 3.5, -17, 1.1, 1.1, 0)
  }
  b.ball('#ff8fb0', -8, -22, 7, 3.5)
})
const workshop = thing((b, lamp) => {
  b.foot(22, 5)
  b.box('#8a6a52', -21, -12, 42, 5, 1.5)
  b.bar('#5b6b7c', 2.4, 'M-17-8V1M17-8V1')
  for (const [x, y, r, c] of [
    [-10, -21, 7.5, '#ffb845'],
    [2, -18, 5, '#5fbf9d'],
  ]) {
    for (let i = 0; i < 8; i++) b.ball(c, x + r * Math.cos((i * Math.PI) / 4), y + r * Math.sin((i * Math.PI) / 4), r * 0.26, r * 0.26, 0.5)
    b.ball(c, x, y, r)
    b.ball('#4b4650', x, y, r * 0.35)
  }
  b.bar('#e0573f', 3, 'M15-12V-27L7-33')
  b.ball(WARM, 6, -33, 3)
  lamp(6, -32, 12, WARM, 0.8)
})
/** The parade float that sleeps down here until the evening. */
const float = thing((b, lamp) => {
  b.foot(21, 5)
  b.box('#d44bb0', -21, -11, 42, 10, 4)
  for (const x of [-12, 12]) b.ball('#4b4650', x, -1, 4)
  b.body('#8f7fd0', 'M-15-11C-17-27-4-33 5-28C14-26 17-18 15-11Z', -31, -6)
  b.body('#ffc14d', 'M-9-28L-13-37L-4-32ZM4-29L7-38L11-27Z', -38, -24)
  b.line(INK, 1.3, 'M-7-20Q-4.5-18-2-20M4-20Q6.5-18 9-20')
  for (const x of [-15, -5, 5, 15]) b.ball(WARM, x, -6, 1.5, 1.5, 0)
})
const signpost = thing(b => {
  b.foot(9, 3)
  b.bar('#7a6a8c', 2.6, 'M0 1V-33')
  b.body('#ff7583', 'M-1-32H14L18-28.5L14-25H-1Z', -32, -22)
  b.body('#4cd6c5', 'M1-23H-13L-17-19.5L-13-16H1Z', -23, -13)
  b.body('#ffb845', 'M-1-14H11L15-10.5L11-7H-1Z', -14, -4)
})
const tugger = thing((b, lamp) => {
  b.foot(22, 4)
  b.box('#ffb845', -21, -12, 13, 11, 3)
  b.box('#bfeaff', -19, -10.5, 5, 5, 1)
  for (const [x, c] of [
    [-5, '#4cb6b0'],
    [9, '#ff7583'],
  ])
    b.box(c, x, -10, 11, 9, 2)
  b.line('#4b4650', 1.6, 'M-8-4H-5M6-4H9')
  for (const x of [-17, -11, -2, 3, 12, 17]) b.ball('#4b4650', x, -1, 2)
  lamp(-22, -6, 8, WARM, 0.8)
})
const bench = thing(b => {
  b.foot(14, 4)
  b.box('#4cb6b0', -13, -9, 26, 4, 2)
  b.box('#4cb6b0', -13, -15, 26, 4, 2)
  b.bar('#4b4650', 1.6, 'M-9-5V1M9-5V1')
  b.body(CREAM, 'M-3-9V-14H3V-9Z', -14, -7)
})

const CARE = {
  '0': [
    [31, 4.4, lilies],
    [-20, 45.5, reeds],
  ],
}
CARE[1] = CARE[2] = CARE['0']
/** [x, z, painting, size] by floor. The places are those of docs/lands.md, moved a little where a name needs the room. */
const PLACES = {
  0: [
    [0, 26, keeper, 1.12],
    [-57, 7, crewFront, 1.12],
    [-50.5, 38, shelves, 1.12],
    [-61.5, 63, boxes, 1.1],
    [-62, 76, liftTruck],
    [-66.4, 31.5, timeClock, 0.75],
    [-51.5, 69, sortingWheel, 1.12],
    [-45, 2.5, redPumps],
    [-11, 60, fossil],
    [-12, 75.3, relayArch, 1.1],
    [0.5, 83, dice, 0.6],
    [10.5, 64, engine, 0.72],
    [31.5, 76.5, canyon],
    [19, 77, bike],
    [35.5, 57.5, skiff, 0.8],
    [18, 69.8, signal, 0.72],
    [21.8, 40.5, tideStall, 0.72],
    [32.8, 34, climbingHill, 0.8],
    [30.7, 43, skyway],
    [-21, 2.8, starDrum],
    [-1.8, 2, prow, 0.95],
    [-30.7, 45.5, lagoon, 0.95],
    [-34, 23.5, gloop, 1.1],
    [-34.5, 34.5, pipes, 1.12],
    [-33, 53.2, crystals('#a870f5', '#5cc8ff'), 1],
    [-30, 65, grin, 0.9],
    [33.4, 17.6, tree(LEAF, '#ff8a3c'), 1.25],
    [27.6, 20.4, tree(LEAF, '#ff8a3c'), 1.05],
    [-13.6, 7.6, bush(LEAF, '#ffd0e4'), 1.1],
  ],
  1: [
    [0, 26, keeper, 1.12],
    [-24.5, 2.5, canteen],
    [-4, 1.2, parasol, 0.85],
    [12, 1.2, parasol, 0.85],
    [-33, 14.5, stall, 0.75],
    [-30.8, 41, bigClock, 0.85],
    [-27.8, 27.5, cove, 0.85],
    [-15.5, 37.5, pendulum, 0.8],
    [-13, 65, locket],
    [2.3, 66, parade, 0.85],
    [-4.7, 81, skyGate, 0.9],
    [10.5, 49.5, vitrine, 0.9],
    [22.6, 15, swingBoats, 0.85],
    [32.8, 24.5, arcade, 0.85],
    [31.4, 37.5, band, 0.85],
    [30.5, 44.5, rack],
    [-30, 65, grin],
    [-59, 6, nap],
    [-46.2, 5, kitchen],
    [-56, 22.5, lockers],
    [-60.3, 45, pingpong, 0.9],
    [-49, 42, mask],
  ],
  2: [
    [0, 26, keeper, 1.12],
    [-29.5, 3.5, dunes],
    [-16, 3, weaver],
    [-33, 21, moons],
    [-30.8, 40, chimes],
    [-4.5, 1.8, paperHouses, 0.9],
    [31, 15.5, peak],
    [29.5, 27, giant, 0.8],
    [30.7, 39, orchard],
    [9.5, 46, rootStage, 0.8],
  ],
  B: [
    [-33.4, 21, tank('#8fdc4c')],
    [-23.2, 21, tank('#2fc0d8')],
    [-13.4, 21, tank('#4f8fe0')],
    [-67, 33, washer],
    [-54, 33, workshop],
    [-31, 31, tree(['#2f7565', '#6fbf8f'])],
    [-35.5, 31.5, tree(['#2f7565', '#6fbf8f'], '#b17ad6')],
    [-43, 32, signpost],
    [37, 25, float, 0.8],
    [12, 9.5, tugger, 0.85],
    [-14, 52.5, tugger, 0.85],
    [3, 19, bench],
    [-11, 58, bench],
    [27, 58, bench],
  ],
}
/** Where an emblem would cover a landmark, or lie in the middle of the spring, it stands here instead: [x, z] by floor and land. */
export const EMBLEM = {
  1: {tide: [0, 15.5], crew: [-42.5, 24], midway: [21.5, 28.5]},
  2: {tide: [0, 15.5], cloud: [-19.5, 21], orchard: [24, 36], paper: [13, 7.5]},
}
/** Which land a room belongs to. The rooms of the crew and the washrooms belong to none. */
export const ROOM_OF = {
  S3: 'pipe', S7: 'tide', S2: 'paper', S5: 'dig', SD: 'dig', G1: 'yard', GX: 'midway', R1: 'yard', R2: 'yard', R3: 'yard', S6: 'orchard', S8: 'yard',
  A3S: 'paper', A3: 'cloud', A2: 'cloud', A1: 'cloud', A4: 'orchard', REST: 'cloud',
  L4: 'market', DIN: 'market', L2: 'collect', L3: 'clock', L6: 'collect', SHOW: 'midway', REST1: 'clock', PARADE: 'collect', NOOK: 'collect', STAGE: 'midway',
} // prettier-ignore

const PLANT = /^(tree|lamp|planter)_(\w+)$/
/** tight: places to keep free. What stands on a floor, from north to south: the landmarks, and the trees, beds and lamps of the plan that have room between them. */
export function landmarks({P, D}, level, tight = []) {
  const big = [...(PLACES[level] || []), ...(CARE[level] || [])].map(([x, z, draw, s = 1]) => ({x, z, draw, s, big: true})),
    out = [...big],
    floors = D.floors?.[level] || [],
    clear = (x, z, r) =>
      floors.some(([a, b, w, d]) => x > a && x < a + w && z > b && z < b + d) &&
      !tight.some(t => Math.abs(t.x - x) < 7 && z < t.z + 5 && z > t.z - 7) &&
      !out.some(o => Math.abs(o.x - x) < (o.big ? 5 : 4.5) + r && z - o.z < (o.big ? 6 : 5) + r && o.z - z < (o.big ? 2 : 5) + r)
  for (const [name, l, x, z] of P.props || D.props || []) {
    const [, kind, land] = PLANT.exec(name) || []
    if (!kind || String(l) !== level || !clear(x, z, 0.5)) continue
    const leaf = LANDS[land]?.leaf,
      s = kind === 'lamp' ? 0.85 : 1.05
    out.push({
      x,
      z,
      s,
      draw: kind === 'lamp' ? lantern(LANDS[land]?.wall[0]) : (kind === 'tree' ? tree : bush)(leaf && [leaf[0], leaf[1]], leaf?.[2]),
    })
  }
  // The upper corners of the larger rooms are green.
  let n = 0
  for (const r of P.rooms || []) {
    const [x, z, w, d] = r.b || []
    if (String(r.l ?? r.level) !== level || !(w * d > 60)) continue
    for (const [px, pz] of [[x + 3.6, z + d - 4.4], [x + w - 3.6, z + 2.4]])
      if (clear(px, pz, 2)) out.push({x: px, z: pz, s: 1.02, draw: bed(['#a06be8', '#a06be8', '#f07fc0'][n++ % 3])})
  }
  return out.sort((a, b) => b.z - a.z)
}
