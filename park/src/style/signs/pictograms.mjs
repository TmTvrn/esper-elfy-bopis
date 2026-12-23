// Pictograms and land emblems, drawn on a canvas in a square of 100 units.
import {tau, PI, cos, sin} from '../../core/prop-kit.mjs'

export const poly = (g, pts) => {
  g.beginPath()
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.closePath()
  g.fill()
}
export const circ = (g, x, y, r, stroke) => {
  g.beginPath()
  g.arc(x, y, r, 0, tau)
  stroke ? g.stroke() : g.fill()
}
const oval = (g, x, y, rx, ry, a = 0) => {
  g.beginPath()
  g.ellipse(x, y, rx, ry, a, 0, tau)
  g.fill()
}
export const rr = (g, x, y, w, h, r) => {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
const line = (g, pts, w) => {
  g.lineWidth = w
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.beginPath()
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.stroke()
}

// arrow centred at x,y, size s, turned a
export function arrowAt(g, x, y, s, a, c) {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.fillStyle = c
  poly(g, [
    [0, -s * 0.5],
    [s * 0.45, -s * 0.04],
    [s * 0.33, s * 0.08],
    [s * 0.11, -s * 0.13],
    [s * 0.11, s * 0.46],
    [-s * 0.11, s * 0.46],
    [-s * 0.11, -s * 0.13],
    [-s * 0.33, s * 0.08],
    [-s * 0.45, -s * 0.04],
  ])
  g.restore()
}

// ---------- pictograms, drawn in a 100 x 100 box
// The park's guest: a wide head with two ear fins and one feeler, a bell-shaped cloak and short legs. x,y is the crown.
function being(g, x, y, h, {legs = true, arm, slim} = {}) {
  const s = h / 100
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  line(g, [[0, 12], [3, 3]], 4)
  circ(g, 4, 3, 4)
  oval(g, 0, 22, 18, 13)
  poly(g, [[-15, 18], [-29, 8], [-16, 29]])
  poly(g, [[15, 18], [29, 8], [16, 29]])
  const k = slim ? 0.65 : 1
  poly(g, [[-9 * k, 36], [9 * k, 36], [23 * k, 74], [0, 79], [-23 * k, 74]])
  if (legs) {
    line(g, [[-8, 76], [-10, 96]], 9)
    line(g, [[8, 76], [10, 96]], 9)
  }
  if (arm) line(g, arm, 8)
  g.restore()
}
const bag = (g, x, y, s) => {
  rr(g, x - s / 2, y, s, s * 0.85, s * 0.12)
  g.lineWidth = s * 0.11
  g.beginPath()
  g.arc(x, y, s * 0.25, PI, tau)
  g.stroke()
}
const drop = (g, x, y, r) => {
  g.beginPath()
  g.moveTo(x, y - r * 1.9)
  g.quadraticCurveTo(x + r * 1.3, y - r * 0.2, x + r * 0.87, y + r * 0.5)
  g.arc(x, y, r, PI / 6, (PI * 5) / 6)
  g.quadraticCurveTo(x - r * 1.3, y - r * 0.2, x, y - r * 1.9)
  g.fill()
}
const hand = (g, x, y, f) => {
  g.save()
  g.translate(x, y)
  g.scale(f, 1)
  rr(g, -4, 0, 26, 13, 6)
  line(g, [[18, 4], [34, -1]], 6)
  line(g, [[20, 8], [37, 8]], 6)
  line(g, [[18, 12], [32, 18]], 6)
  g.restore()
}
const PICT = {
  meet(g) {
    g.beginPath()
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        r = i & 1 ? 20 : 46
      g[i ? 'lineTo' : 'moveTo'](50 + r * Math.sin(a), 52 - r * Math.cos(a))
    }
    g.closePath()
    g.fill()
  },
  seat(g) {
    g.fillRect(12, 22, 76, 12)
    g.fillRect(12, 48, 76, 14)
    g.fillRect(18, 62, 10, 26)
    g.fillRect(72, 62, 10, 26)
    g.fillRect(18, 30, 8, 20)
    g.fillRect(74, 30, 8, 20)
  },
  pram(g) {
    g.beginPath()
    g.moveTo(16, 44)
    g.arc(48, 44, 32, Math.PI, 0, true)
    g.closePath()
    g.fill()
    g.fillRect(48, 12, 8, 32)
    g.lineWidth = 8
    g.beginPath()
    g.moveTo(78, 44)
    g.lineTo(92, 16)
    g.stroke()
    for (const x of [30, 66]) {
      g.beginPath()
      g.arc(x, 86, 9, 0, Math.PI * 2)
      g.fill()
    }
  },
  help(g) {
    g.lineWidth = 13
    g.lineCap = 'round'
    g.beginPath()
    g.arc(50, 32, 21, Math.PI, Math.PI * 2.35)
    g.quadraticCurveTo(50, 54, 50, 66)
    g.stroke()
    g.beginPath()
    g.arc(50, 86, 8, 0, Math.PI * 2)
    g.fill()
  },
  wc(g) {
    being(g, 27, 12, 76)
    being(g, 73, 12, 76, {slim: true})
    g.fillRect(48, 14, 4, 74)
  },
  access(g) {
    being(g, 44, 6, 62, {legs: false})
    line(g, [[50, 52], [72, 52], [80, 66]], 8)
    oval(g, 52, 78, 34, 8)
    line(g, [[30, 90], [40, 90]], 4)
    line(g, [[60, 90], [74, 90]], 4)
  },
  lift(g) {
    line(g, [[12, 26], [12, 92], [88, 92], [88, 26], [12, 26]], 6)
    being(g, 50, 32, 58)
    poly(g, [[26, 18], [36, 4], [46, 18]])
    poly(g, [[54, 6], [74, 6], [64, 20]])
  },
  stairs(g) {
    poly(g, [[8, 92], [8, 74], [28, 74], [28, 58], [48, 58], [48, 42], [68, 42], [68, 26], [92, 26], [92, 92]])
    being(g, 24, 6, 56)
  },
  up(g) {
    arrowAt(g, 50, 50, 84, 0, g.fillStyle)
  },
  down(g) {
    arrowAt(g, 50, 50, 84, PI, g.fillStyle)
  },
  firstaid(g) {
    for (let i = 0; i < 4; i++) {
      g.save()
      g.translate(50, 50)
      g.rotate((i * PI) / 2)
      poly(g, [[0, -9], [17, -26], [0, -46], [-17, -26]])
      g.restore()
    }
    circ(g, 50, 50, 6)
  },
  aed(g) {
    poly(g, [[50, 92], [8, 48], [10, 24], [28, 10], [50, 28], [72, 10], [90, 24], [92, 48]])
    g.save()
    g.globalCompositeOperation = 'destination-out'
    poly(g, [[56, 22], [34, 56], [49, 56], [42, 82], [68, 44], [52, 44]])
    g.restore()
  },
  quiet(g) {
    g.beginPath()
    g.arc(42, 54, 34, 0.35 * PI, 1.72 * PI)
    g.quadraticCurveTo(40, 50, 57, 84)
    g.fill()
    for (const [x, y, s] of [[62, 34, 16], [78, 14, 11]])
      line(g, [[x, y], [x + s, y], [x, y + s], [x + s, y + s]], 5)
  },
  sleep(g) {
    line(g, [[8, 30], [8, 86]], 8)
    line(g, [[8, 72], [92, 72], [92, 86]], 8)
    oval(g, 27, 56, 13, 11)
    rr(g, 42, 46, 50, 22, 11)
    line(g, [[60, 14], [74, 14], [60, 30], [74, 30]], 5)
  },
  lost(g) {
    being(g, 34, 6, 86)
    being(g, 74, 44, 50)
    line(g, [[42, 44], [58, 66], [68, 66]], 6)
  },
  water(g) {
    drop(g, 50, 28, 13)
    line(g, [[24, 52], [32, 92], [68, 92], [76, 52]], 7)
    poly(g, [[30, 70], [70, 70], [66, 88], [34, 88]])
  },
  wash(g) {
    drop(g, 38, 30, 8)
    drop(g, 62, 30, 8)
    drop(g, 50, 18, 8)
    hand(g, 8, 62, 1)
    hand(g, 92, 62, -1)
  },
  baby(g) {
    being(g, 50, 16, 44, {legs: false})
    g.beginPath()
    g.arc(50, 54, 36, 0, PI)
    g.fill()
    line(g, [[24, 88], [40, 96], [60, 96], [76, 88]], 6)
  },
  exit(g) {
    line(g, [[72, 6], [94, 6], [94, 94], [72, 94]], 6)
    being(g, 36, 6, 60, {legs: false})
    line(g, [[32, 50], [20, 70], [4, 72]], 9)
    line(g, [[40, 50], [52, 66], [48, 90]], 9)
    line(g, [[30, 30], [12, 40]], 7)
    line(g, [[44, 30], [62, 40]], 7)
  },
  pickup(g) {
    bag(g, 50, 32, 62)
    g.save()
    g.globalCompositeOperation = 'destination-out'
    line(g, [[34, 60], [46, 72], [68, 48]], 9)
    g.restore()
  },
  drive(g) {
    poly(g, [[6, 62], [18, 44], [34, 28], [68, 28], [82, 46], [96, 52], [96, 68], [6, 68]])
    oval(g, 26, 80, 14, 6)
    oval(g, 76, 80, 14, 6)
    g.save()
    g.globalCompositeOperation = 'destination-out'
    poly(g, [[36, 34], [50, 34], [50, 47], [28, 47]])
    poly(g, [[56, 34], [66, 34], [75, 47], [56, 47]])
    g.restore()
  },
  cart(g) {
    line(g, [[4, 16], [18, 18], [30, 62], [80, 62]], 7)
    poly(g, [[22, 28], [94, 28], [82, 54], [30, 54]])
    oval(g, 36, 80, 11, 7)
    oval(g, 74, 80, 11, 7)
  },
  returns(g) {
    rr(g, 10, 72, 80, 10, 5)
    rr(g, 20, 56, 26, 12, 3)
    circ(g, 66, 60, 9)
    g.lineWidth = 8
    g.beginPath()
    g.arc(52, 36, 20, PI * 0.95, PI * 2.05)
    g.stroke()
    poly(g, [[60, 34], [86, 34], [73, 52]])
  },
  recycle(g) {
    poly(g, [[24, 30], [76, 30], [68, 94], [32, 94]])
    rr(g, 16, 18, 68, 8, 4)
    rr(g, 38, 8, 24, 8, 3)
  },
  food(g) {
    g.beginPath()
    g.arc(50, 52, 40, 0, PI)
    g.fill()
    rr(g, 8, 48, 84, 8, 4)
    rr(g, 32, 90, 36, 7, 3)
    for (const x of [32, 50, 68])
      line(g, [[x, 38], [x - 6, 28], [x + 4, 18], [x - 2, 8]], 5)
  },
  cafe(g) {
    poly(g, [[18, 42], [70, 42], [62, 88], [26, 88]])
    g.lineWidth = 7
    g.beginPath()
    g.arc(68, 58, 15, -PI / 2, PI / 2)
    g.stroke()
    rr(g, 10, 90, 68, 6, 3)
    for (const x of [32, 52])
      line(g, [[x, 32], [x + 6, 22], [x, 10]], 5)
  },
  train(g) {
    rr(g, 8, 26, 84, 48, 22)
    g.save()
    g.globalCompositeOperation = 'destination-out'
    for (const x of [20, 43, 66]) rr(g, x, 36, 16, 18, 6)
    g.restore()
    line(g, [[8, 86], [92, 86]], 6)
    line(g, [[24, 78], [36, 78]], 4)
    line(g, [[64, 78], [76, 78]], 4)
    line(g, [[50, 26], [50, 12], [64, 8]], 5)
  },
  info(g) {
    circ(g, 50, 20, 11)
    rr(g, 39, 38, 22, 56, 9)
    rr(g, 30, 38, 20, 10, 4)
    rr(g, 30, 84, 40, 10, 4)
  },
  tills(g) {
    rr(g, 8, 66, 84, 26, 6)
    rr(g, 54, 30, 32, 24, 5)
    line(g, [[70, 54], [70, 66]], 7)
    being(g, 28, 10, 58, {legs: false})
  },
  crew(g) {
    being(g, 50, 4, 92)
    g.save()
    g.globalCompositeOperation = 'destination-out'
    poly(g, star2(50, 56, 11, 5))
    g.restore()
  },
  noentry(g) {
    circ(g, 50, 50, 44)
    g.save()
    g.globalCompositeOperation = 'destination-out'
    rr(g, 22, 42, 56, 16, 4)
    g.restore()
  },
  lockers(g) {
    for (const x of [10, 38, 66]) {
      rr(g, x, 8, 24, 84, 4)
      g.save()
      g.globalCompositeOperation = 'destination-out'
      for (const y of [18, 26]) g.fillRect(x + 6, y, 12, 3)
      circ(g, x + 18, 52, 3)
      g.restore()
    }
  },
  shower(g) {
    line(g, [[14, 94], [14, 14], [40, 14], [48, 24]], 7)
    poly(g, [[34, 34], [66, 22], [62, 40]])
    for (const [x, y] of [[46, 48], [60, 46], [74, 42], [50, 64], [66, 62], [80, 58], [56, 80], [72, 78]])
      line(g, [[x, y], [x + 3, y + 8]], 5)
  },
  radio(g) {
    rr(g, 30, 30, 40, 64, 9)
    line(g, [[40, 30], [40, 6]], 8)
    g.save()
    g.globalCompositeOperation = 'destination-out'
    rr(g, 38, 40, 24, 16, 3)
    for (const y of [66, 74, 82]) g.fillRect(40, y, 20, 4)
    g.restore()
    line(g, [[76, 16], [84, 28], [76, 40]], 4)
  },
  extinguisher(g) {
    rr(g, 32, 30, 30, 64, 12)
    rr(g, 40, 18, 14, 14, 2)
    line(g, [[36, 16], [62, 10]], 6)
    line(g, [[54, 24], [70, 26], [76, 44], [76, 62]], 6)
    poly(g, [[70, 60], [82, 60], [86, 74], [66, 74]])
  },
  call(g) {
    g.beginPath()
    g.arc(50, 64, 36, PI, tau)
    g.fill()
    rr(g, 10, 64, 80, 10, 4)
    rr(g, 22, 78, 56, 10, 4)
    circ(g, 50, 24, 8)
    for (const s of [-1, 1])
      line(g, [[50 + s * 26, 22], [50 + s * 38, 10]], 5)
  },
  tickets(g) {
    poly(g, [[6, 28], [94, 28], [94, 42], [86, 50], [94, 58], [94, 72], [6, 72], [6, 58], [14, 50], [6, 42]])
    g.save()
    g.globalCompositeOperation = 'destination-out'
    poly(g, star2(40, 50, 14, 6))
    for (let y = 34; y < 70; y += 10) g.fillRect(68, y, 4, 5)
    g.restore()
  },
  games(g) {
    rr(g, 8, 32, 84, 42, 20)
    circ(g, 22, 68, 16)
    circ(g, 78, 68, 16)
    g.save()
    g.globalCompositeOperation = 'destination-out'
    g.fillRect(22, 46, 22, 7)
    g.fillRect(29.5, 38.5, 7, 22)
    circ(g, 66, 45, 5)
    circ(g, 76, 55, 5)
    g.restore()
  },
  music(g) {
    oval(g, 28, 76, 15, 11, -0.3)
    oval(g, 72, 66, 15, 11, -0.3)
    line(g, [[41, 74], [41, 20], [85, 10], [85, 64]], 7)
    line(g, [[41, 32], [85, 22]], 9)
  },
  show(g) {
    rr(g, 6, 8, 88, 10, 4)
    g.beginPath()
    g.moveTo(10, 16)
    g.quadraticCurveTo(46, 30, 16, 92)
    g.lineTo(10, 92)
    g.fill()
    g.beginPath()
    g.moveTo(90, 16)
    g.quadraticCurveTo(54, 30, 84, 92)
    g.lineTo(90, 92)
    g.fill()
    poly(g, star2(50, 56, 18, 8))
  },
  meet(g) {
    being(g, 50, 32, 40)
    for (const [x, y, a] of [[18, 18, 0.75 * PI], [82, 18, 1.25 * PI], [18, 82, 0.25 * PI], [82, 82, 1.75 * PI]])
      arrowAt(g, x, y, 30, a, g.fillStyle)
  },
  parking(g) {
    PICT.drive(g)
    line(g, [[20, 16], [80, 16]], 6)
  },
  check(g) {
    line(g, [[16, 54], [40, 78], [86, 26]], 16)
  },
  cross(g) {
    line(g, [[22, 22], [78, 78]], 16)
    line(g, [[78, 22], [22, 78]], 16)
  },
  phone(g) {
    rr(g, 28, 6, 44, 88, 10)
    g.save()
    g.globalCompositeOperation = 'destination-out'
    rr(g, 34, 16, 32, 60, 3)
    circ(g, 50, 85, 4)
    g.restore()
  },
}

export function star2(x, y, R, r, n = 5) {
  return Array.from({length: n * 2}, (_, i) => {
    const a = -PI / 2 + (i * PI) / n,
      q = i & 1 ? r : R
    return [x + q * cos(a), y + q * sin(a)]
  })
}
// pictogram in a square of side s with its top left at x,y. Drawn on a spare canvas so cut-outs show the ground.
let spare

export function icon(g, name, x, y, s, c) {
  spare ??= document.createElement('canvas')
  const n = Math.ceil(s)
  spare.width = spare.height = n
  const h = spare.getContext('2d')
  h.scale(n / 100, n / 100)
  h.fillStyle = h.strokeStyle = c
  ;(PICT[name] || PICT.info)(h)
  g.drawImage(spare, x, y, s, s)
}
// ---------- land emblems, in a 100 x 100 box (blade icons and banners)
const EMBLEM = {
  tide(g, a, b) {
    drop(g, 50, 48, 22)
    g.strokeStyle = b
    g.lineWidth = 6
    for (const r of [18, 32]) {
      g.beginPath()
      g.ellipse(50, 82, r + 8, r * 0.3, 0, 0, tau)
      g.stroke()
    }
  },
  star(g, a, b) {
    poly(g, star2(50, 48, 42, 17, 8))
    g.fillStyle = b
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) rr(g, 50 + s * (30 + i * 4) - 9, 70 + i * 9, 18, 6, 3)
    circ(g, 50, 48, 9)
  },
  pipe(g, a, b) {
    g.lineWidth = 11
    circ(g, 50, 50, 34, true)
    for (let i = 0; i < 4; i++) {
      const t = (i * PI) / 4
      line(g, [[50 - 34 * cos(t), 50 - 34 * sin(t)], [50 + 34 * cos(t), 50 + 34 * sin(t)]], 6)
    }
    g.fillStyle = b
    circ(g, 50, 50, 11)
  },
  dig(g, a, b) {
    poly(g, [[40, 86], [34, 30], [48, 8], [62, 30], [58, 86]])
    g.fillStyle = b
    poly(g, [[36, 86], [14, 48], [18, 34], [32, 42], [44, 86]])
    poly(g, [[60, 86], [76, 46], [90, 40], [90, 56], [68, 86]])
    g.fillStyle = a
    rr(g, 10, 84, 80, 9, 3)
  },
  yard(g, a, b) {
    g.lineWidth = 12
    g.beginPath()
    g.arc(50, 58, 38, PI, tau)
    g.stroke()
    line(g, [[12, 58], [12, 90]], 12)
    line(g, [[88, 58], [88, 90]], 12)
    g.fillStyle = b
    circ(g, 50, 60, 16)
    line(g, [[20, 90], [80, 90]], 6)
  },
  market(g, a, b) {
    for (let i = 0; i < 5; i++) {
      g.fillStyle = i & 1 ? b : a
      poly(g, [[50, 14], [10 + i * 16, 52], [26 + i * 16, 52]])
      g.beginPath()
      g.arc(18 + i * 16, 52, 8, 0, PI)
      g.fill()
    }
    g.fillStyle = a
    line(g, [[50, 52], [50, 90]], 7)
    circ(g, 50, 12, 7)
  },
  clock(g, a, b) {
    for (let i = 0; i < 10; i++) {
      g.save()
      g.translate(50, 50)
      g.rotate((i * tau) / 10)
      rr(g, -7, -44, 14, 16, 3)
      g.restore()
    }
    circ(g, 50, 50, 32)
    g.fillStyle = b
    g.beginPath()
    g.arc(50, 50, 20, 0.35 * PI, 1.65 * PI)
    g.quadraticCurveTo(44, 50, 59, 68)
    g.fill()
  },
  collect(g, a, b) {
    oval(g, 50, 52, 24, 32)
    rr(g, 32, 14, 36, 8, 3)
    rr(g, 32, 82, 36, 8, 3)
    circ(g, 50, 9, 6)
    g.strokeStyle = b
    g.lineWidth = 5
    for (const w of [10, 23]) {
      g.beginPath()
      g.ellipse(50, 52, w, 32, 0, 0, tau)
      g.stroke()
    }
  },
  midway(g, a, b) {
    for (let i = 0; i < 6; i++) {
      g.fillStyle = i & 1 ? b : a
      poly(g, [[50, 14], [10 + i * 13.4, 46], [23.4 + i * 13.4, 46]])
    }
    g.fillStyle = a
    rr(g, 18, 50, 64, 40, 4)
    g.fillStyle = b
    poly(g, [[38, 90], [50, 56], [62, 90]])
    circ(g, 50, 10, 6)
  },
  paper(g, a, b) {
    const P = star2(50, 52, 44, 19)
    for (let i = 0; i < 10; i++) {
      g.fillStyle = i & 1 ? b : a
      poly(g, [[50, 52], P[i], P[(i + 1) % 10]])
    }
  },
  cloud(g, a, b) {
    for (const [x, y, r] of [[30, 72, 15], [50, 64, 22], [72, 72, 15]])
      circ(g, x, y, r)
    rr(g, 20, 70, 62, 17, 8)
    g.fillStyle = b
    g.beginPath()
    g.arc(52, 30, 24, 0.15 * PI, 1.35 * PI)
    g.quadraticCurveTo(44, 40, 73, 41)
    g.fill()
  },
  orchard(g, a, b) {
    g.beginPath()
    g.moveTo(50, 10)
    g.bezierCurveTo(86, 40, 80, 82, 50, 84)
    g.bezierCurveTo(20, 82, 14, 40, 50, 10)
    g.fill()
    g.fillStyle = b
    oval(g, 22, 82, 22, 9, 0.5)
    oval(g, 78, 82, 22, 9, -0.5)
    line(g, [[50, 84], [50, 96]], 6)
  },
  crew(g, a, b) {
    rr(g, 14, 24, 72, 52, 20)
    g.fillStyle = b
    circ(g, 50, 50, 14)
    rr(g, 36, 10, 28, 10, 5)
    rr(g, 22, 80, 56, 10, 5)
  },
  under(g, a, b) {
    g.lineWidth = 10
    for (const r of [42, 26]) {
      g.beginPath()
      g.arc(50, 68, r, PI, tau)
      g.stroke()
    }
    rr(g, 6, 68, 88, 9, 3)
    g.strokeStyle = b
    line(g, [[14, 88], [86, 88]], 8)
    g.fillStyle = b
    circ(g, 50, 58, 8)
  },
}

export function emblem(g, k, x, y, s, a, b) {
  g.save()
  g.translate(x, y)
  g.scale(s / 100, s / 100)
  g.fillStyle = g.strokeStyle = a
  EMBLEM[k](g, a, b)
  g.restore()
}
