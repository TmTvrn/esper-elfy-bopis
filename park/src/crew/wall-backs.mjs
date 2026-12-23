// The backs of things. Walls and cupboard ends that a crew member passes every day and that used to be blank: what gets pinned
// up, hung up and grown there. Also the big order board in Underway and the kitchen's roof terrace.
import * as T from 'three'
import {ctx, V} from '../core/scene-context.mjs'
import {fit} from '../style/walls.mjs'
import {mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {board} from '../style/signage.mjs'
import {every} from '../core/clock.mjs'
import {randomAt} from '../core/random.mjs'
import {drawDisc, drawText} from '../core/canvas.mjs'
import {emblem} from '../style/signs/pictograms.mjs'
const NAVY = '#2c4560',
  INK = '#1c1826',
  ORANGE = '#ff9a52',
  POP = '#ffd54a',
  WARM = '#ffe4a6',
  CREAM = '#fff4da',
  STEEL = '#aeb8c4',
  WOOD = '#c4935c',
  WOOD2 = '#8a5b3a',
  PLUM = '#4a2a58',
  TEAL = '#1f6a6f',
  TEAL2 = '#4cb6b0'
const LEAF = ['#2f7565', '#4f9f6a', '#7fc58a', '#3b8a78', '#9ad07a'],
  BLOOM = ['#ff7f9f', '#ffd08a', '#8b6fd6', '#ff9a52', '#7ef3ff'],
  SKIN = ['#5fb88c', '#8b6fd6', '#ff9a7a', '#4cb6b0', '#ffb845', '#ff7f9f', '#7fc58a', '#6fa8ff']

// a crew portrait on canvas: antennae, one to four eyes, a collar in the shift colour
function face(g, x, y, s, k, bg) {
  g.save()
  g.translate(x, y)
  g.fillStyle = bg
  g.fillRect(-s, -s, 2 * s, 2 * s)
  g.beginPath()
  g.rect(-s, -s, 2 * s, 2 * s)
  g.clip()
  const c = SKIN[k % 8],
    n = 1 + ((k * 3) % 4),
    l = mix(c, '#ffffff', 0.35)
  g.strokeStyle = l
  g.lineWidth = s * 0.09
  for (const q of [-1, 1]) {
    g.beginPath()
    g.moveTo(q * s * 0.22, -s * 0.3)
    g.quadraticCurveTo(q * s * 0.3, -s * 0.7, q * s * (0.38 + 0.1 * (k % 3)), -s * 0.74)
    g.stroke()
    drawDisc(g, q * s * (0.4 + 0.1 * (k % 3)), -s * 0.74, s * 0.1, POP)
  }
  g.fillStyle = [ORANGE, TEAL2, '#b4f53a'][k % 3]
  g.beginPath()
  g.ellipse(0, s * 1.05, s * 0.72, s * 0.5, 0, 0, tau)
  g.fill()
  g.fillStyle = c
  g.beginPath()
  g.ellipse(0, s * 0.08, s * (0.52 + 0.06 * (k % 2)), s * 0.5, 0, 0, tau)
  g.fill()
  for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) / 2) * s * 0.27,
      h = -s * 0.02 - (n > 2 && i % 2 ? s * 0.12 : 0)
    if ((k + i) % 7 === 3) {
      g.strokeStyle = INK
      g.lineWidth = s * 0.05
      g.beginPath()
      g.arc(u, h - s * 0.04, s * 0.1, 0.3, PI - 0.3)
      g.stroke()
    } else {
      drawDisc(g, u, h, s * (n === 1 ? 0.2 : 0.13), CREAM)
      drawDisc(g, u + s * 0.02, h + s * 0.01, s * (n === 1 ? 0.1 : 0.065), INK)
    }
  }
  g.strokeStyle = INK
  g.lineWidth = s * 0.05
  g.lineCap = 'round'
  g.beginPath()
  g.arc(0, s * 0.2, s * (0.14 + 0.05 * (k % 3)), 0.25, PI - 0.25)
  g.stroke()
  g.restore()
}

/** Level 0: the power room side of the pack room, and the back of the finished order shelves. */
// The long cold bench at Drive Up turns its back on stock control: four glass freezer doors, frost low down, and what is inside.
function freezers(level, y) {
  fit(
    'bk|freezers',
    b => {
      b.box(5.1, 2.2, 0.06, 0, 1.1, 0.05, {c: ['#1b3f5c', '#2d6f93']})
      b.box(5.24, 0.12, 0.3, 0, 2.2, -0.08, {c: ORANGE})
      b.box(5.2, 0.2, 0.14, 0, 0.1, -0.04, {c: INK})
      for (let i = 0; i < 4; i++)
        b.at(-1.89 + i * 1.26, 0, 0, 0, () => {
          b.box(1.12, 1.84, 0.05, 0, 1.16, 0, {c: '#0f3247'})
          b.box(1.0, 1.66, 0.02, 0, 1.16, -0.035, {c: ['#4fb3cf', '#bfeefa'], glow: true})
          for (let k = 0; k < 3; k++) {
            b.box(0.98, 0.035, 0.05, 0, 0.72 + k * 0.5, -0.05, {c: '#dff5fa'})
            for (let j = 0; j < 4; j++) {
              const h = 0.16 + 0.12 * randomAt(i * 13 + k * 5 + j)
              if (randomAt(i + k * 7 + j * 3) > 0.14)
                b.box(0.17, h, 0.04, -0.36 + j * 0.24, 0.74 + k * 0.5 + h / 2, -0.06, {
                  c: ['#ff7f9f', POP, '#8b6fd6', '#7fc58a', ORANGE, CREAM][(i * 2 + k + j) % 6],
                })
            }
          }
          for (let k = 0; k < 3; k++)
            b.ball(0.17 + 0.05 * randomAt(k + i), -0.32 + k * 0.32, 0.36, -0.06, {c: '#f2fbff', detail: 0, s: [1, 0.6, 0.3]})
          b.box(0.05, 0.6, 0.06, 0.46, 1.15, -0.1, {c: STEEL})
          b.ball(0.045, -0.42, 1.94, -0.07, {c: '#7dff9a', glow: true, gem: 1})
        })
    },
    'crew',
    level,
    -52.55,
    y,
    24.14,
    PI,
    false,
  )
  board({
    key: 'bkfreezers',
    level,
    x: -52.55,
    y,
    z: 24.14,
    ang: PI,
    p: {x: 0, y: 2.52, w: 3.0, h: 0.42, z: -0.06},
    bg: '#123a55',
    px: 200,
    draw: (g, W, H) => {
      drawText(g, 'Frozen: last in, first out the door', W * 0.5, H * 0.54, H * 0.42, '#dff5fa', 'center')
    },
  })
}

// The first thing a shift sees: the crew's notice wall on the back of the returns bench, beside the clock.
function noticeWall(level, y) {
  const X = -51.1,
    Z = 30.33
  fit(
    'bk|notice',
    b => {
      b.box(2.62, 2.32, 0.05, 0, 1.2, 0, {c: ['#17545a', '#2d7f80']})
      b.box(2.74, 0.1, 0.16, 0, 2.37, -0.03, {c: ORANGE})
      b.box(2.74, 0.1, 0.12, 0, 0.1, -0.02, {c: INK})
      for (const s of [-1, 1]) b.box(0.1, 2.3, 0.12, s * 1.32, 1.2, -0.02, {c: [WOOD2, WOOD]})
      for (const u of [-0.75, 0.75]) {
        b.box(0.8, 0.06, 0.12, u, 2.44, -0.3, {c: INK})
        b.box(0.7, 0.03, 0.08, u, 2.4, -0.3, {c: WARM, glow: true})
        b.bar([[u, 2.44, -0.28], [u, 2.42, -0.02]], 0.018, {c: INK, n: 4})
      }
      // a peg rail: one glove nobody has claimed, a radio, a whistle on a cord, a cap, a spare badge, a mug
      b.box(2.5, 0.13, 0.05, 0, 0.76, -0.04, {c: [WOOD2, WOOD]})
      for (let k = 0; k < 7; k++) b.cyl(0.02, 0.14, -1.08 + k * 0.36, 0.78, -0.1, {c: '#e2b45c', rx: PI / 2, n: 6})
      b.slab(
        [[-0.075, 0], [0.075, 0], [0.1, -0.2], [0.13, -0.36], [0.07, -0.34], [0.03, -0.44], [-0.02, -0.35], [-0.08, -0.41], [-0.1, -0.2]],
        0.06,
        -1.08,
        0.75,
        -0.12,
        {c: ['#c43f6a', '#ff7f9f']},
      )
      b.box(0.17, 0.05, 0.07, -1.08, 0.73, -0.12, {c: CREAM})
      b.slab([[-0.06, -0.07], [0.06, -0.07], [0.06, 0.05], [0, 0.1], [-0.06, 0.05]], 0.012, -0.95, 0.62, -0.17, {c: POP, rz: 0.25})
      b.box(0.13, 0.24, 0.08, -0.72, 0.6, -0.12, {c: [INK, NAVY]})
      b.box(0.09, 0.05, 0.02, -0.72, 0.66, -0.165, {c: '#7dff9a', glow: true})
      b.cyl(0.012, 0.16, -0.68, 0.8, -0.12, {c: INK, n: 4})
      b.bar(
        [[-0.42, 0.78, -0.13], [-0.3, 0.5, -0.12], [-0.36, 0.4, -0.12], [-0.42, 0.5, -0.12], [-0.34, 0.78, -0.13]],
        0.01,
        {c: '#7ef3ff', n: 3},
      )
      b.cyl(0.04, 0.07, -0.36, 0.38, -0.13, {c: '#ffb845', rx: PI / 2, n: 7})
      b.ball(0.17, 0, 0.68, -0.14, {c: [ORANGE, POP], detail: 1, s: [1, 0.7, 0.8]})
      b.box(0.26, 0.025, 0.16, 0, 0.6, -0.26, {c: ORANGE})
      for (const [u, c] of [[0.36, '#86c95d'], [0.72, '#8b6fd6']]) {
        b.bar([[u - 0.05, 0.78, -0.12], [u, 0.52, -0.11], [u + 0.05, 0.78, -0.12]], 0.008, {c, n: 3})
        b.box(0.13, 0.17, 0.015, u, 0.44, -0.12, {c: CREAM})
        b.box(0.13, 0.05, 0.018, u, 0.5, -0.122, {c})
      }
      b.lathe([[0.05, 0], [0.055, 0.13]], 1.08, 0.62, -0.13, {c: TEAL2, n: 8})
      b.ring(0.04, 0.012, 1.15, 0.68, -0.13, {c: TEAL2, n: 8, m: 4})
      // the tray below: lost and found small enough to fit in it, and a pair of boots drying
      b.box(1.1, 0.2, 0.26, -0.6, 0.26, -0.17, {c: [INK, NAVY]})
      b.box(1.14, 0.04, 0.3, -0.6, 0.37, -0.17, {c: POP})
      for (const [u, c] of [[-0.95, '#ff7f9f'], [-0.62, '#7fc58a'], [-0.3, '#6fa8ff']])
        b.ball(0.1, u, 0.4, -0.17, {c, detail: 0})
      for (const u of [0.62, 0.84]) {
        b.box(0.14, 0.09, 0.27, u, 0.17, -0.2, {c: ['#a8261c', '#e8432f']})
        b.lathe([[0.065, 0], [0.075, 0.24]], u, 0.2, -0.12, {c: '#e8432f', n: 7})
        b.lathe([[0.08, 0], [0.08, 0.04]], u, 0.42, -0.12, {c: CREAM, n: 7})
      }
    },
    'crew',
    level,
    X,
    y,
    Z,
    0,
    false,
  )
  board({
    key: 'bknotice',
    level,
    x: X,
    y,
    z: Z,
    ang: 0,
    p: {x: 0, y: 1.57, w: 2.46, h: 1.46, z: -0.04},
    bg: '#1c5f63',
    px: 330,
    draw: (g, W, H) => {
      // the twelve lands in crew colours along the top
      const K = ['star', 'tide', 'pipe', 'dig', 'yard', 'orchard', 'market', 'clock', 'collect', 'midway', 'paper', 'cloud']
      K.forEach((k, i) => {
        const x = W * (0.052 + i * 0.0815),
          h = H * 0.105,
          r = H * 0.075
        drawDisc(g, x, h, r * 1.12, i % 2 ? '#ffb845' : '#ff9a52')
        drawDisc(g, x, h, r * 0.94, '#14343f')
        emblem(g, k, x - r * 0.66, h - r * 0.66, r * 1.32, CREAM, '#14343f')
      })
      // who is on
      g.fillStyle = '#c98f55'
      g.fillRect(W * 0.02, H * 0.215, W * 0.6, H * 0.765)
      g.fillStyle = '#d9a468'
      g.fillRect(W * 0.03, H * 0.23, W * 0.58, H * 0.735)
      drawText(g, 'On today', W * 0.045, H * 0.295, H * 0.09, INK)
      drawText(g, 'swap with a friend', W * 0.595, H * 0.3, H * 0.036, INK, 'right', '700')
      // the crew of a day at work (src/shift/crew-life/people.mjs); Gutter is missing on purpose and minds
      const J = [
        ['Ottaline', 'Leads', '#7c5cc9'],
        ['Pim', 'Runs', '#ff8a32'],
        ['Pell-Pell', 'Runs', '#ff6fa3'],
        ['Mib', 'Cold', '#4cb6b0'],
        ['The Desk', 'Packs', '#c98a4b'],
        ['Tuk', 'Dock', '#5fb88c'],
        ['Quill', 'Fixes', '#6fa8ff'],
        ['You', 'Carts', '#fff4da'],
      ]
      J.forEach(([n, j, c], i) => {
        const x = W * (0.105 + (i % 4) * 0.145),
          h = H * (0.5 + ((i / 4) | 0) * 0.31),
          w = W * 0.128,
          t = H * 0.275
        g.save()
        g.translate(x, h)
        g.rotate((randomAt(i * 5) - 0.5) * 0.07)
        g.fillStyle = 'rgba(60,30,20,.3)'
        g.fillRect(-w / 2 + 3, -t / 2 + 5, w, t)
        g.fillStyle = i === 7 ? POP : CREAM
        g.fillRect(-w / 2, -t / 2, w, t)
        if (i < 7) face(g, 0, -t * 0.17, t * 0.235, i * 3 + 1, c)
        else {
          g.strokeStyle = INK
          g.setLineDash([6, 5])
          g.lineWidth = 3
          g.beginPath()
          g.arc(0, -t * 0.17, t * 0.2, 0, 7)
          g.stroke()
          g.setLineDash([])
          drawText(g, '?', 0, -t * 0.15, t * 0.26, INK, 'center')
        }
        drawText(g, n, 0, t * 0.18, t * 0.13, INK, 'center')
        drawText(g, j, 0, t * 0.36, t * 0.12, i === 7 ? '#a8261c' : '#1f6a6f', 'center', '700')
        drawDisc(g, 0, -t * 0.47, t * 0.04, ['#e8432f', '#6fa8ff', '#5fb88c'][i % 3])
        g.restore()
      })
      // the slate
      g.save()
      g.translate(W * 0.81, H * 0.59)
      g.rotate(0.025)
      const a = W * 0.33,
        q = H * 0.72
      g.fillStyle = '#8a5b3a'
      g.fillRect(-a / 2 - 8, -q / 2 - 8, a + 16, q + 16)
      g.fillStyle = '#22332f'
      g.fillRect(-a / 2, -q / 2, a, q)
      const D = [
        ['Today', 0.1, 0.15, '#ffd54a'],
        ['160 orders today', 0.27, 0.08, CREAM],
        ['Ice goes last', 0.41, 0.085, '#9fe8ff'],
        ['Train at ten past', 0.55, 0.085, CREAM],
        ['Cake at four', 0.69, 0.085, '#ffb0c4'],
        ['Whose glove?', 0.86, 0.09, '#ffd54a'],
      ]
      for (const [t, v, s, c] of D) drawText(g, t, -a * 0.44, -q / 2 + q * v, q * s * 1.05, c, 'left', '700')
      g.strokeStyle = '#ffd54a'
      g.lineWidth = 4
      g.beginPath()
      g.moveTo(-a * 0.44, -q / 2 + q * 0.185)
      g.quadraticCurveTo(-a * 0.2, -q / 2 + q * 0.21, a * 0.02, -q / 2 + q * 0.18)
      g.stroke()
      g.restore()
    },
  })
}

export function buildGroundWallBacks({level = '0', y = 0}) {
  noticeWall(level, y)
  freezers(level, y)
  // How an order moves, painted by whoever explains it most often: over the breakers
  fit(
    'bk|flow',
    b => {
      b.chamfer(3.5, 1.5, 0.1, 0, 0, 0, {c: [INK, NAVY], r: 0.04})
      b.box(3.56, 0.08, 0.16, 0, 0.77, -0.02, {c: ORANGE})
      for (const s of [-1, 1])
        b.bar([[s * 1.2, 0.75, -0.03], [s * 1.2, 0.98, -0.12], [s * 1.2, 1.0, -0.34]], 0.025, {c: INK, n: 5})
      b.box(2.8, 0.05, 0.09, 0, 0.98, -0.34, {c: WARM, glow: true})
    },
    'crew',
    level,
    -62.6,
    y + 3.08,
    25.34,
    0,
    false,
  )
  board({
    key: 'bkflow',
    level,
    x: -62.6,
    y: y + 3.06,
    z: 25.34,
    ang: 0,
    p: {x: 0, y: 0, w: 3.3, h: 1.3, z: -0.06},
    bg: '#10353f',
    px: 230,
    draw: (g, W, H) => {
      drawText(g, 'What happens to an order', W * 0.03, H * 0.12, H * 0.12, CREAM)
      const S = [
        ['Ordered', '#6fa8ff'],
        ['Picked', '#ffb845'],
        ['Packed', '#ff7f9f'],
        ['Checked', '#7ef3ff'],
        ['On its shelf', '#7dff9a'],
        ['Home', '#ffd54a'],
      ]
      S.forEach(([t, c], i) => {
        const x = W * (0.09 + i * 0.164),
          h = H * (0.5 + (i % 2 ? 0.05 : -0.05))
        if (i < 5) {
          g.strokeStyle = '#e0a868'
          g.lineWidth = H * 0.03
          g.setLineDash([H * 0.05, H * 0.04])
          g.beginPath()
          g.moveTo(x + H * 0.13, h)
          g.lineTo(x + W * 0.164 - H * 0.13, H * (0.5 + (i % 2 ? -0.05 : 0.05)))
          g.stroke()
          g.setLineDash([])
        }
        drawDisc(g, x, h, H * 0.135, c)
        g.fillStyle = INK
        g.strokeStyle = INK
        g.lineWidth = H * 0.025
        const q = H * 0.06
        if (i === 0) {
          g.fillRect(x - q * 0.6, h - q, q * 1.2, q * 2)
          g.fillStyle = c
          g.fillRect(x - q * 0.4, h - q * 0.7, q * 0.8, q * 1.1)
        } else if (i === 1) {
          g.strokeRect(x - q, h - q * 0.3, q * 2, q)
          g.beginPath()
          g.arc(x, h - q * 0.3, q * 0.7, PI, 0)
          g.stroke()
        } else if (i === 2) {
          g.fillRect(x - q, h - q * 0.8, q * 2, q * 1.7)
          g.fillStyle = c
          g.fillRect(x - q * 0.15, h - q * 0.8, q * 0.3, q * 1.7)
        } else if (i === 3) {
          g.beginPath()
          g.moveTo(x - q, h)
          g.lineTo(x - q * 0.2, h + q * 0.8)
          g.lineTo(x + q, h - q * 0.8)
          g.stroke()
        } else if (i === 4) {
          for (const u of [-1, 0, 1]) {
            g.fillRect(x - q, h + u * q * 0.8, q * 2, q * 0.2)
            g.fillRect(x - q * 0.7 + (u + 1) * q * 0.4, h + u * q * 0.8 - q * 0.5, q * 0.5, q * 0.5)
          }
        } else {
          g.beginPath()
          g.moveTo(x - q * 1.1, h)
          g.lineTo(x, h - q)
          g.lineTo(x + q * 1.1, h)
          g.fill()
          g.fillRect(x - q * 0.75, h, q * 1.5, q * 0.9)
        }
        drawText(g, t, x, H * 0.76, H * 0.075, CREAM, 'center')
      })
      drawText(g, 'About nine minutes. Ice goes last.', W * 0.5, H * 0.91, H * 0.075, POP, 'center', '700')
    },
  })
  // cable ladder, permit board, meters: left of the breakers
  fit(
    'bk|permit',
    b => {
      b.box(0.92, 1.25, 0.05, -0.1, 1.62, 0, {c: ['#c79a1e', POP], bevel: 0.02})
      b.box(0.8, 0.2, 0.03, -0.1, 2.1, -0.03, {c: INK})
      for (const s of [-1, 1]) {
        b.box(0.34, 0.46, 0.02, -0.1 + s * 0.2, 1.7, -0.035, {c: CREAM, rz: s * 0.03})
        for (let k = 0; k < 4; k++) b.box(0.24, 0.02, 0.01, -0.1 + s * 0.2, 1.83 - k * 0.08, -0.05, {c: k ? '#8a94a4' : '#e8432f'})
        b.box(0.1, 0.05, 0.03, -0.1 + s * 0.2, 1.93, -0.05, {c: STEEL})
      }
      for (let k = 0; k < 4; k++) {
        b.cyl(0.012, 0.06, -0.42 + k * 0.21, 1.3, -0.05, {c: STEEL, rx: PI / 2, n: 5})
        if (k !== 2) {
          b.box(0.1, 0.13, 0.05, -0.42 + k * 0.21, 1.21, -0.06, {c: ['#e8432f', '#6fa8ff', '', '#7dd87d'][k], bevel: 0.01})
          b.ring(0.035, 0.01, -0.42 + k * 0.21, 1.3, -0.06, {c: STEEL, n: 8, m: 3})
        }
      }
      for (const s of [-1, 1]) b.box(0.05, 4.7, 0.07, 0.62 + s * 0.17, 2.5, 0, {c: STEEL})
      for (let k = 0; k < 15; k++) b.box(0.34, 0.03, 0.04, 0.62, 0.3 + k * 0.32, 0, {c: STEEL})
      for (let k = 0; k < 4; k++) b.cyl(0.03, 4.7, 0.51 + k * 0.075, 2.5, -0.05, {c: [ORANGE, '#6fa8ff', INK, '#7dd87d'][k], n: 5})
    },
    'crew',
    level,
    -64.75,
    y,
    25.72,
    0,
    false,
  )
  // the back of the order shelves: peg board, tool shadows with one tool out on loan, tape, a roster of rubber stamps
  fit(
    'bk|tools',
    b => {
      b.box(5.4, 2.0, 0.05, 0, 1.22, 0.0, {c: ['#d8a868', '#e6c08a']})
      b.box(5.5, 0.08, 0.12, 0, 2.24, -0.02, {c: ORANGE})
      b.box(5.5, 0.1, 0.1, 0, 0.2, -0.01, {c: NAVY})
      for (let i = 0; i < 9; i++)
        for (let k = 0; k < 4; k++) b.box(0.03, 0.03, 0.01, -2.5 + i * 0.62, 0.6 + k * 0.42, -0.03, {c: '#8a5b3a'})
      const S = '#7a4c30' // shadow colour: where each tool goes back
      for (const [u, on] of [[-2.35, 1], [-1.95, 0]]) {
        b.slab(
          [[-0.05, -0.3], [0.05, -0.3], [0.05, 0.1], [0.17, 0.14], [0.17, 0.26], [-0.17, 0.26], [-0.17, 0.14], [-0.05, 0.1]],
          0.012,
          u,
          1.6,
          -0.03,
          {c: S},
        )
        if (on) {
          b.box(0.06, 0.42, 0.05, u, 1.5, -0.07, {c: WOOD})
          b.box(0.3, 0.11, 0.09, u, 1.79, -0.07, {c: STEEL, bevel: 0.02})
        }
      }
      for (let k = 0; k < 3; k++) {
        const u = -1.45 + k * 0.36
        b.ring(0.13, 0.05, u, 1.62, -0.08, {c: ['#c98f55', '#ff7f9f', TEAL2][k], n: 14, m: 5})
        b.cyl(0.02, 0.12, u, 1.74, -0.06, {c: STEEL, rx: PI / 2, n: 5})
      }
      for (let k = 0; k < 4; k++) {
        const u = -2.4 + k * 0.34
        b.box(0.03, 0.3, 0.02, u, 0.95, -0.05, {c: STEEL})
        b.ring(0.05, 0.018, u - 0.04, 0.78, -0.06, {c: ORANGE, n: 8, m: 4})
        b.ring(0.05, 0.018, u + 0.05, 0.78, -0.06, {c: ORANGE, n: 8, m: 4})
      }
      // roll of brown paper with a cutter, and the bag hook
      b.cyl(0.15, 1.2, -0.35, 1.0, -0.2, {c: ['#b07c48', '#e0b070'], rz: PI / 2, n: 12})
      b.box(1.2, 0.5, 0.01, -0.35, 0.73, -0.33, {c: '#e0b070', rx: 0.08})
      for (const s of [-1, 1]) b.box(0.05, 0.3, 0.3, -0.35 + s * 0.66, 1.02, -0.13, {c: NAVY, bevel: 0.02})
      b.box(1.2, 0.03, 0.04, -0.35, 0.95, -0.36, {c: STEEL})
      for (let k = 0; k < 5; k++) {
        const u = 0.62 + k * 0.22
        b.cyl(0.012, 0.14, u, 1.0, -0.08, {c: STEEL, rx: PI / 2, n: 4})
        b.slab(
          [[-0.09, -0.36], [0.09, -0.36], [0.08, 0], [-0.08, 0]],
          0.03,
          u,
          0.98,
          -0.08,
          {c: [CREAM, '#ffb845', TEAL2, '#ff7f9f', '#8b6fd6'][k], rz: ((k % 3) - 1) * 0.06},
        )
      }
    },
    'crew',
    level,
    -65.47,
    y,
    17.1,
    PI / 2 + PI,
    false,
  )
  // the end of the shelves: broom, dustpan, a first aid tin
  fit(
    'bk|end',
    b => {
      b.box(0.56, 0.1, 0.04, 0, 1.92, 0, {c: [WOOD2, WOOD]})
      b.cyl(0.017, 1.35, -0.16, 1.2, -0.06, {c: WOOD, n: 6})
      b.box(0.24, 0.06, 0.06, -0.16, 0.55, -0.06, {c: ORANGE})
      b.slab([[-0.13, 0], [0.13, 0], [0.16, -0.2], [-0.16, -0.2]], 0.05, -0.16, 0.53, -0.06, {c: POP})
      b.box(0.02, 0.4, 0.02, 0.08, 1.65, -0.05, {c: INK})
      b.slab([[-0.1, 0], [0.1, 0], [0.13, -0.24], [-0.13, -0.24]], 0.05, 0.08, 1.46, -0.05, {c: TEAL2})
      b.box(0.26, 0.2, 0.1, 0.16, 0.98, -0.05, {c: ['#c9d2da', CREAM], bevel: 0.02})
      b.box(0.12, 0.035, 0.02, 0.16, 0.98, -0.105, {c: '#7dd87d'})
      b.box(0.035, 0.12, 0.02, 0.16, 0.98, -0.105, {c: '#7dd87d'})
    },
    'crew',
    level,
    -65.08,
    y,
    19.96,
    PI,
    false,
  )
  board({
    key: 'bkteam',
    level,
    x: -65.47,
    y,
    z: 17.1,
    ang: -PI / 2,
    p: {x: 1.55, y: 1.66, w: 1.9, h: 0.86, z: -0.05},
    bg: '#251e40',
    px: 230,
    draw: (g, W, H) => {
      drawText(g, 'Packers of the week', W / 2, H * 0.13, H * 0.15, POP, 'center')
      for (let i = 0; i < 4; i++) {
        face(g, W * (0.14 + i * 0.24), H * 0.52, H * 0.23, i * 3 + 2, ['#5a3f86', '#1f6a6f', '#8d3f5c', '#2f4a7a'][i])
        drawText(g, ['Ollo', 'Mip', 'Brae', 'Tuk'][i], W * (0.14 + i * 0.24), H * 0.87, H * 0.12, CREAM, 'center', '700')
      }
    },
  })
}

/** Level 1: the north wall of the sleep garden, the ends of the costume cupboards. */
export function buildUpperWallBacks({level = '1', y = 0}) {
  fit(
    'bk|sleep',
    b => {
      const W = 5.95 // slats in a slow wave, a moss picture of three moons, a shelf of borrowed pillows
      b.box(W, 4.7, 0.05, 0, 2.38, 0.02, {c: ['#241a3a', '#3f2a56']})
      for (let i = 0; i < 30; i++) {
        const u = -W / 2 + 0.1 + (i * (W - 0.2)) / 29,
          h = 4.0 + 0.45 * sin(i * 0.42),
          lo = 0.5 + 0.16 * sin(i * 0.6 + 1)
        if (Math.abs(u + 1.35) < 1.25 && 0) continue
        b.box(0.075, h - lo, 0.07, u, (h + lo) / 2, -0.05, {c: [i % 2 ? WOOD2 : '#9c6a44', i % 2 ? WOOD : '#d8a868']})
      }
      b.box(W, 0.34, 0.4, 0, 0.17, -0.14, {c: [WOOD2, WOOD], bevel: 0.03})
      b.box(W - 0.12, 0.04, 0.3, 0, 0.36, -0.14, {c: '#4b3340'})
      for (let i = 0; i < 14; i++) {
        const u = -W / 2 + 0.25 + i * 0.42
        b.ball(0.17 + 0.08 * randomAt(i), u, 0.44, -0.16, {c: LEAF[i % 5], detail: 0, s: [1.1, 0.9, 0.8]})
        if (i % 3 === 1) b.ball(0.05, u + 0.1, 0.62, -0.24, {c: BLOOM[i % 5], gem: 1})
      }
      b.box(2.5, 2.0, 0.1, -1.45, 2.45, -0.12, {c: [WOOD2, WOOD], bevel: 0.03})
      b.box(2.3, 1.8, 0.05, -1.45, 2.45, -0.17, {c: '#2f5a4a'})
      for (let i = 0; i < 40; i++) {
        const u = -2.5 + 2.1 * randomAt(i * 3),
          h = 1.65 + 1.6 * randomAt(i * 7 + 2)
        b.ball(0.16 + 0.07 * randomAt(i), u, h, -0.18, {c: LEAF[(i * 3) % 5], detail: 0, s: [1, 1, 0.45]})
      }
      for (const [u, h, r, c] of [[-1.9, 2.85, 0.3, '#ffe3a0'], [-1.05, 2.35, 0.2, '#c8a4ff'], [-1.6, 1.95, 0.13, '#7ef3ff']]) {
        b.cyl(r, 0.06, u, h, -0.29, {c, rx: PI / 2, n: 16})
        b.ball(r * 0.2, u + r * 0.3, h + r * 0.2, -0.32, {c: mix(c, INK, 0.25), detail: 0, s: [1, 1, 0.3]})
      }
      b.box(2.7, 2.0, 0.08, 1.5, 2.45, -0.12, {c: ['#8d5a2b', '#e0a040'], bevel: 0.02})
      for (const u of [-1.45, 1.5]) {
        b.box(1.0, 0.07, 0.12, u, 3.72, -0.24, {c: INK})
        b.box(0.9, 0.03, 0.08, u, 3.67, -0.24, {c: WARM, glow: true})
        b.bar([[u, 3.72, -0.2], [u, 3.8, -0.05]], 0.02, {c: INK, n: 4})
      }
    },
    'crew',
    level,
    -62.55,
    y,
    17.99,
    PI,
    false,
  )
  board({
    key: 'bksleep',
    level,
    x: -62.55,
    y,
    z: 17.99,
    ang: PI,
    p: {x: 1.5, y: 2.45, w: 2.5, h: 1.8, z: -0.17},
    bg: '#2c4560',
    px: 190,
    draw: (g, W, H) => {
      drawText(g, 'Night crew', W / 2, H * 0.08, H * 0.1, POP, 'center')
      for (let i = 0; i < 8; i++) {
        const x = W * (0.14 + (i % 4) * 0.24),
          h = H * (0.33 + (i >> 2) * 0.42)
        g.save()
        g.translate(x, h)
        g.rotate((randomAt(i) - 0.5) * 0.1)
        g.fillStyle = CREAM
        g.fillRect(-H * 0.17, -H * 0.17, H * 0.34, H * 0.39)
        face(g, 0, -H * 0.02, H * 0.14, i, ['#5a3f86', '#1f6a6f', '#8d3f5c', '#2f4a7a', '#7a4a2a'][i % 5])
        drawText(g, ['Ollo', 'Zib', 'Mip', 'Oona', 'Brae', 'Pell', 'Tuk', 'Wim'][i], 0, H * 0.175, H * 0.055, INK, 'center', '700')
        g.restore()
      }
    },
  })
  // the back of the costume lockers: a wall of sketches, two bolts of cloth, a curtain that hides nothing
  fit(
    'bk|sketch',
    b => {
      const W = 6.1
      b.box(W, 1.95, 0.05, 0, 1.1, 0, {c: ['#5a2f5c', '#8d5577']})
      b.box(W + 0.06, 0.08, 0.12, 0, 2.1, -0.02, {c: '#e2b45c'})
      b.box(W, 0.1, 0.1, 0, 0.18, -0.02, {c: '#3a1f48'})
      for (let i = 0; i < 9; i++)
        b.bar(
          [[2.05 + i * 0.11, 2.06, -0.07], [2.05 + i * 0.12, 1.1, -0.1], [2.03 + i * 0.125, 0.12, -0.08]],
          0.055,
          {c: ['#a8446a', '#c8567f'][i % 2], n: 5, seg: 4},
        )
      b.box(1.2, 0.03, 0.03, 2.5, 2.05, -0.08, {c: '#e2b45c'})
      for (let k = 0; k < 3; k++) b.cyl(0.09, 0.85, -2.75 + k * 0.24, 0.65, -0.13, {c: [TEAL2, POP, '#8b6fd6'][k], n: 10})
      b.box(0.85, 0.05, 0.3, -2.5, 0.2, -0.14, {c: [WOOD2, WOOD]})
    },
    'crew',
    level,
    -48.55,
    y,
    39.2,
    -PI / 2,
    false,
  )
  board({
    key: 'bksketch',
    level,
    x: -48.55,
    y,
    z: 39.2,
    ang: -PI / 2,
    p: {x: -0.25, y: 1.2, w: 4.1, h: 1.5, z: -0.04},
    bg: '#6f3f66',
    px: 170,
    draw: (g, W, H) => {
      for (let i = 0; i < 7; i++) {
        const x = W * (0.075 + i * 0.142),
          h = H * (0.5 + 0.05 * (i % 2 ? 1 : -1)),
          c = ['#5fb88c', '#ff9a52', '#8b6fd6', '#4cb6b0', '#ffb845', '#ff7f9f', '#6fa8ff'][i],
          w = W * 0.057
        g.save()
        g.translate(x, h)
        g.rotate((randomAt(i) - 0.5) * 0.12)
        g.fillStyle = CREAM
        g.fillRect(-w, -H * 0.4, 2 * w, H * 0.8)
        g.fillStyle = '#e8432f'
        g.beginPath()
        g.arc(0, -H * 0.37, H * 0.02, 0, tau)
        g.fill()
        g.strokeStyle = INK
        g.lineWidth = H * 0.012
        g.lineJoin = 'round'
        const wd = w * (0.5 + 0.2 * (i % 3))
        g.fillStyle = c
        g.beginPath()
        g.moveTo(-w * 0.3, -H * 0.12)
        g.lineTo(w * 0.3, -H * 0.12)
        g.lineTo(wd, H * 0.26)
        g.lineTo(-wd, H * 0.26)
        g.closePath()
        g.fill()
        g.stroke()
        g.fillStyle = mix(c, '#ffffff', 0.55)
        g.fillRect(-w * 0.32, H * 0.02, w * 0.64, H * 0.03)
        for (let k = 0; k < 3; k++) {
          g.beginPath()
          g.arc(0, H * (0.08 + k * 0.055), H * 0.012, 0, tau)
          g.fill()
        }
        g.fillStyle = '#fff'
        g.beginPath()
        g.ellipse(0, -H * 0.21, w * 0.3, H * 0.075, 0, 0, tau)
        g.fill()
        g.stroke()
        for (const q of [-1, 1]) {
          g.beginPath()
          g.moveTo(q * w * 0.12, -H * 0.28)
          g.lineTo(q * w * 0.3, -H * 0.34)
          g.stroke()
          g.beginPath()
          g.moveTo(q * w * 0.3, -H * 0.08)
          g.lineTo(q * w * (0.6 + 0.2 * (i % 2)), H * (i % 3 ? 0.08 : -0.18))
          g.stroke()
          g.beginPath()
          g.arc(q * w * 0.1, -H * 0.21, H * 0.012, 0, tau)
          g.fillStyle = INK
          g.fill()
        }
        g.restore()
      }
    },
  })
  // the wardrobe door: what you check about yourself before you walk through it
  fit(
    'bk|jamb',
    b => {
      b.box(0.6, 1.5, 0.03, 0, 1.65, 0, {c: ['#8d5a2b', '#e0a040'], bevel: 0.01})
      b.box(0.46, 0.72, 0.02, 0, 1.92, -0.02, {c: ['#6f62a0', '#dcecff']})
      for (let k = 0; k < 3; k++) {
        b.box(0.4, 0.16, 0.015, 0, 1.4 - k * 0.2, -0.02, {c: [CREAM, '#ffd9a0', '#bfe9ff'][k]})
        b.box(0.09, 0.09, 0.01, -0.12, 1.4 - k * 0.2, -0.035, {c: [ORANGE, TEAL2, PLUM][k]})
        b.box(0.16, 0.02, 0.01, 0.06, 1.4 - k * 0.2, -0.035, {c: INK})
      }
    },
    'crew',
    level,
    -40.15,
    y,
    35.58,
    0,
    false,
  )
  // cupboard ends: a dressing mirror with bulbs on one, hooks with a hat, a scarf and a bag on the other
  fit(
    'bk|mirror',
    b => {
      b.box(0.78, 2.1, 0.05, 0, 1.1, 0, {c: ['#8d5a2b', '#e0a040'], bevel: 0.02})
      b.box(0.6, 1.86, 0.03, 0, 1.12, -0.03, {c: ['#6f62a0', '#dcecff']})
      b.slab([[-0.26, -0.7], [-0.12, -0.7], [0.26, 0.5], [0.12, 0.5]], 0.01, 0, 1.2, -0.05, {c: '#f4f8ff'})
      for (const s of [-1, 1]) for (let k = 0; k < 6; k++) b.ball(0.04, s * 0.34, 0.45 + k * 0.28, -0.05, {c: WARM, glow: true, detail: 0})
      b.slab([[-0.3, 0], [0.3, 0], [0.2, 0.16], [0, 0.24], [-0.2, 0.16]], 0.05, 0, 2.12, -0.02, {c: '#ff7f9f'})
      b.ball(0.05, 0, 2.24, -0.06, {c: POP, gem: 1})
    },
    'crew',
    level,
    -52.6,
    y,
    35.96,
    0,
    false,
  )
  fit(
    'bk|hooks',
    b => {
      b.box(0.76, 2.0, 0.04, 0, 1.1, 0, {c: ['#5a2f5c', '#8d5577']})
      b.box(0.7, 0.12, 0.05, 0, 1.86, -0.03, {c: [WOOD2, WOOD]})
      for (const u of [-0.24, 0, 0.24])
        b.bar([[u, 1.86, -0.04], [u, 1.82, -0.14], [u, 1.9, -0.17]], 0.014, {c: '#e2b45c', n: 5})
      b.lathe([[0.17, 0], [0.17, 0.03], [0.1, 0.05], [0.09, 0.18], [0.001, 0.2]], -0.24, 1.82, -0.17, {c: ['#8d3f5c', '#ff7f9f'], n: 10})
      b.box(0.13, 0.95, 0.05, 0, 1.36, -0.13, {c: TEAL2, rz: 0.05})
      for (let k = 0; k < 4; k++) b.box(0.14, 0.06, 0.055, -0.01, 1.02 + k * 0.2, -0.132, {c: CREAM, rz: 0.05})
      b.slab([[-0.13, -0.3], [0.13, -0.3], [0.1, 0], [-0.1, 0]], 0.09, 0.25, 1.62, -0.13, {c: ['#c79a1e', POP]})
      b.ring(0.08, 0.012, 0.25, 1.7, -0.13, {c: WOOD2, n: 9, m: 3})
      b.box(0.62, 0.3, 0.3, 0, 0.2, -0.14, {c: ['#8d3f5c', '#c8567f'], bevel: 0.04})
    },
    'crew',
    level,
    -48.1,
    y,
    35.96,
    0,
    false,
  )
}

// ---- Underway: today's orders by dock door, on the corner everybody passes
const DOORS = [
  [
    'Door 1',
    'Drive Up',
    '#2fd6c4',
    [['4471', 'Packed', 0.8], ['4468', 'Checking', 0.6], ['4470', 'Gift wrap', 0.5], ['4475', 'Picking', 0.3]],
  ],
  ['Door 2', 'Counter', '#ffb845', [['4466', 'Ready', 1], ['4472', 'Packed', 0.8], ['4474', 'Picking', 0.35], ['4479', 'New', 0.1]]],
  [
    'Door 3',
    'Home run',
    '#ff7f9f',
    [['4459', 'On the train', 1], ['4463', 'Checking', 0.6], ['4476', 'Picking', 0.4], ['4480', 'New', 0.1]],
  ],
]

export function buildOrderBoard({level = 'B', y = 0}) {
  const X = -38.09,
    Z = 23.2,
    W = 9.0
  fit(
    'bk|orders',
    b => {
      b.box(W, 3.05, 0.06, 0, 1.58, 0, {c: ['#16243a', '#24405a']})
      b.box(W, 0.5, 0.1, 0, 0.27, -0.01, {c: [INK, NAVY]})
      b.box(W, 0.07, 0.14, 0, 0.55, -0.02, {c: ORANGE})
      b.box(W, 0.09, 0.16, 0, 3.1, -0.02, {c: ORANGE})
      b.box(W - 0.4, 0.04, 0.08, 0, 2.98, -0.08, {c: WARM, glow: true})
      b.chamfer(6.1, 2.06, 0.12, 0, 1.78, -0.07, {c: [INK, NAVY], r: 0.05})
      // crew in relief: on the left one leans into a cart, on the right one waves the next tug in
      const body = (u, h, c, coat, l, n) => {
        b.slab([[-0.32, 0], [0.32, 0], [0.2, 0.95], [-0.2, 0.95]], 0.1, u, h, -0.07, {c: [mix(coat, INK, 0.35), coat], rz: l})
        b.ball(0.33, u - l * 1.15, h + 1.2, -0.08, {c: [c, mix(c, '#ffffff', 0.3)], detail: 1, s: [1.05, 0.92, 0.4]})
        for (let i = 0; i < n; i++) {
          const e = u - l * 1.15 + (i - (n - 1) / 2) * 0.22
          b.ball(0.095, e, h + 1.25, -0.2, {c: CREAM, detail: 1, s: [1, 1, 0.5]})
          b.ball(0.046, e - 0.02, h + 1.25, -0.245, {c: INK, detail: 0})
        }
        for (const s of [-1, 1]) {
          b.bar([[u - l * 1.15 + s * 0.12, h + 1.45, -0.08], [u - l * 1.15 + s * 0.26, h + 1.72, -0.08]], 0.025, {c, n: 4})
          b.ball(0.06, u - l * 1.15 + s * 0.27, h + 1.75, -0.08, {c: POP, gem: 1})
        }
        b.box(0.44, 0.07, 0.13, u - l * 0.5, h + 0.48, -0.08, {c: CREAM, rz: l})
      }
      body(-4.0, 0.62, '#5fb88c', '#ff9a52', -0.16, 3)
      b.bar([[-3.8, 1.3, -0.12], [-3.5, 1.2, -0.14], [-3.3, 1.12, -0.14]], 0.05, {c: '#8fd6b0', n: 5})
      b.box(0.5, 0.45, 0.12, -3.38, 0.88, -0.1, {c: ['#1f6a6f', TEAL2], bevel: 0.03})
      for (const u of [-3.52, -3.24]) b.cyl(0.08, 0.06, u, 0.64, -0.12, {c: INK, rx: PI / 2, n: 9})
      body(3.95, 0.62, '#8b6fd6', '#b4f53a', 0.06, 2)
      for (const s of [-1, 1]) {
        b.bar([[3.92 + s * 0.22, 1.42, -0.12], [3.92 + s * 0.42, 1.75, -0.14], [3.9 + s * 0.4, 2.35, -0.14]], 0.05, {c: '#b9a4f0', n: 5})
        b.cyl(0.045, 0.42, 3.9 + s * 0.4, 2.52, -0.15, {c: POP, glow: true, n: 7})
      }
      for (const u of [-4.1, 0, 4.1]) {
        b.box(0.7, 0.06, 0.1, u, 2.84, -0.12, {c: INK})
        b.box(0.6, 0.03, 0.07, u, 2.8, -0.12, {c: WARM, glow: true})
      }
      b.box(W - 0.2, 0.09, 0.24, 0, 0.62, -0.1, {c: [WOOD2, WOOD]})
      for (let i = 0; i < 6; i++)
        b.box(0.24, 0.16, 0.18, -2.6 + i * 1.03, 0.74, -0.1, {
          c: ['#c98f55', '#e0b070', TEAL2, '#ff7f9f'][i % 4],
          bevel: 0.02,
          ry: ((i % 3) - 1) * 0.2,
        })
    },
    'under',
    level,
    X,
    y,
    Z,
    -PI / 2,
    false,
  )
  board({
    key: 'bkorders',
    level,
    x: X,
    y,
    z: Z,
    ang: -PI / 2,
    p: {x: 0, y: 1.78, w: 5.9, h: 1.86, z: -0.14},
    bg: '#0f1a2c',
    px: 170,
    draw: (g, W, H) => {
      drawText(g, 'Going out today', W * 0.02, H * 0.09, H * 0.115, CREAM)
      drawText(g, '148 packed  ·  12 to go', W * 0.98, H * 0.09, H * 0.075, POP, 'right', '700')
      DOORS.forEach(([d, n, c, R], i) => {
        const x = W * (0.02 + i * 0.327),
          w = W * 0.307
        g.fillStyle = c
        g.fillRect(x, H * 0.18, w, H * 0.15)
        drawText(g, d, x + w * 0.04, H * 0.257, H * 0.1, INK)
        drawText(g, n, x + w * 0.96, H * 0.257, H * 0.075, INK, 'right', '700')
        R.forEach(([o, s, v], k) => {
          const h = H * (0.35 + k * 0.158)
          g.fillStyle = k % 2 ? '#16243a' : '#1c2e48'
          g.fillRect(x, h, w, H * 0.146)
          drawText(g, o, x + w * 0.04, h + H * 0.06, H * 0.095, CREAM)
          drawText(g, s, x + w * 0.96, h + H * 0.055, H * 0.065, v === 1 ? '#7dff9a' : CREAM, 'right', '700')
          g.fillStyle = '#33476a'
          g.fillRect(x + w * 0.04, h + H * 0.118, w * 0.92, H * 0.014)
          g.fillStyle = c
          g.fillRect(x + w * 0.04, h + H * 0.118, w * 0.92 * v, H * 0.014)
        })
      })
    },
  })
  // the call light walks down the rows, one door at a time
  const m = new T.Mesh(new T.BoxGeometry(0.03, 0.2, 0.05), new T.MeshBasicMaterial({color: POP}))
  m.name = 'call light'
  m.userData.plan = m.userData.moving = true
  ctx.group('walls' + level).add(m)
  every(t => {
    const k = Math.floor(t / 2.4) % 12,
      i = k % 3,
      r = (k / 3) | 0,
      u = 5.9 * (0.02 + i * 0.327 - 0.5) - 0.035,
      h = 1.78 + 1.86 * (0.5 - (0.35 + r * 0.158 + 0.073))
    m.position.copy(V(X - 0.17, y + h, Z - u))
    m.scale.y = 0.7 + 0.5 * Math.abs(sin(t * 3))
  })(0)
}

/** The north end of the roof: a terrace where the crew grows supper for the Free Kitchen and dries its aprons. */
export function buildRoofSupperTerrace({level = '2', y = 0}) {
  fit(
    'bk|terrace',
    b => {
      for (const [z0, z1] of [[47.0, 49.45], [52.75, 55.2]])
        for (let i = 0; i < Math.round((z1 - z0) / 0.27); i++)
          b.box(9.1, 0.05, 0.25, -60.05, 0.03, z0 + 0.13 + i * 0.27, {
            c: ['#9c6f4c', '#b98a62', '#a87a54'][(i * 2 + (z0 > 50 ? 1 : 0)) % 3],
          })
      const crop = (x, z, k, s = 1) => {
        if (k === 0) {
          b.ball(0.17 * s, x, 0.62, z, {c: ['#4f9f6a', '#c9f08a'], detail: 1, s: [1, 0.85, 1]})
          for (let i = 0; i < 4; i++)
            b.ball(0.11 * s, x + 0.15 * cos(i * 1.57), 0.56, z + 0.15 * sin(i * 1.57), {c: LEAF[1], detail: 0, s: [1, 0.5, 1]})
        } else if (k === 1) {
          for (const f of [0, PI / 2]) b.box(0.02, 0.42 * s, 0.2, x, 0.72, z, {c: LEAF[2], ry: f})
          b.ball(0.1 * s, x, 0.52, z, {c: '#ff9a52', detail: 0, s: [1, 0.7, 1]})
        } else if (k === 2) {
          b.bar([[x, 0.48, z], [x + 0.05, 0.95, z], [x - 0.02, 1.4 * s, z]], 0.022, {c: LEAF[0], n: 4})
          for (let i = 0; i < 4; i++) {
            b.ball(0.09, x + 0.12 * cos(i * 2.4), 0.74 + i * 0.17, z + 0.12 * sin(i * 2.4), {c: ['#ff5f7e', '#ffd54a'][i % 2], detail: 0})
            b.ball(0.1, x - 0.1 * cos(i * 2.4), 0.78 + i * 0.17, z - 0.1 * sin(i * 2.4), {c: LEAF[i % 5], detail: 0, s: [1, 0.5, 1]})
          }
        } else {
          for (let i = 0; i < 4; i++)
            b.lathe(
              [[0.001, 0.0], [0.06, 0.05], [0.05, 0.2], [0.001, 0.3]],
              x + 0.1 * cos(i * 1.6),
              0.48,
              z + 0.1 * sin(i * 1.6),
              {c: ['#8b6fd6', '#d8c4ff'], n: 6},
            )
        }
      }
      const bed = (x, z, w, k) => {
        b.chamfer(w, 0.44, 0.95, x, 0.24, z, {c: [WOOD2, WOOD], r: 0.05})
        b.box(w + 0.06, 0.06, 1.01, x, 0.45, z, {c: ORANGE})
        b.box(w - 0.14, 0.04, 0.81, x, 0.48, z, {c: '#4b3340'})
        const n = Math.round(w / 0.56)
        for (let i = 0; i < n; i++)
          for (const r of [-1, 1])
            crop(x - w / 2 + 0.26 + (i * (w - 0.4)) / (n - 0.5), z + r * 0.2, (k + (i >> 1)) % 4, 0.9 + 0.2 * randomAt(i + k))
        b.box(0.03, 0.4, 0.03, x - w / 2 + 0.12, 0.66, z - 0.42, {c: WOOD})
        b.slab([[-0.16, -0.09], [0.16, -0.09], [0.2, 0], [0.16, 0.09], [-0.16, 0.09]], 0.03, x - w / 2 + 0.16, 0.86, z - 0.44, {c: CREAM})
      }
      bed(-62.6, 47.7, 2.7, 0)
      bed(-59.4, 47.7, 2.7, 2)
      bed(-56.7, 47.7, 1.6, 1)
      // aprons and tea towels on two lines along the parapet
      for (const x of [-64.0, -59.9, -55.9]) {
        b.lathe(
          [[0.22, 0], [0.18, 0.1], [0.055, 0.16], [0.05, 2.3], [0.09, 2.34], [0.001, 2.46]],
          x,
          0.05,
          54.6,
          {c: [NAVY, '#3f6a86'], n: 8},
        )
        b.box(0.07, 0.07, 0.7, x, 2.25, 54.6, {c: ORANGE})
      }
      for (const [z, q] of [[54.35, 0], [54.85, 5]])
        for (const x0 of [-64, -59.9]) {
          const L = x0 < -60 ? 4.1 : 4
          b.bar([[x0, 2.26, z], [x0 + L / 2, 2.12, z], [x0 + L, 2.26, z]], 0.012, {c: CREAM, n: 4})
          for (let i = 0; i < 5; i++) {
            const x = x0 + 0.55 + i * 0.74,
              k = i + q + (x0 < -60 ? 0 : 3),
              c = SKIN[(k * 3) % 8]
            if (k % 3 === 2) {
              b.box(0.42, 0.52, 0.025, x, 1.9, z, {c: [CREAM, c], rz: 0.03})
              continue
            }
            b.slab(
              [[-0.12, 0.0], [0.12, 0], [0.16, -0.22], [0.3, -0.3], [0.27, -0.86], [-0.27, -0.86], [-0.3, -0.3], [-0.16, -0.22]],
              0.03,
              x,
              2.16,
              z,
              {c: [mix(c, INK, 0.25), c], rz: ((k % 3) - 1) * 0.05},
            )
            b.box(0.26, 0.18, 0.02, x, 1.62, z - 0.03, {c: CREAM})
            for (const s of [-1, 1]) b.box(0.03, 0.12, 0.05, x + s * 0.09, 2.17, z, {c: WOOD})
          }
        }
      // potting bench under a small striped awning
      b.at(-57.0, 0.05, 53.6, 0, () => {
        b.box(1.9, 0.07, 0.6, 0, 0.9, 0, {c: [WOOD2, WOOD]})
        b.box(1.8, 0.05, 0.5, 0, 0.3, 0, {c: WOOD2})
        for (const s of [-1, 1]) for (const v of [-1, 1]) b.box(0.07, 0.88, 0.07, s * 0.88, 0.44, v * 0.23, {c: WOOD2})
        for (let k = 0; k < 4; k++) {
          b.lathe(
            [[0.08, 0], [0.11, 0.16], [0.12, 0.18]],
            -0.7 + k * 0.32,
            0.94,
            0.08,
            {c: k % 2 ? [TEAL, TEAL2] : ['#c4633f', '#ee8a55'], n: 8},
          )
          if (k !== 1) b.ball(0.1, -0.7 + k * 0.32, 1.18, 0.08, {c: LEAF[k], detail: 0})
        }
        b.chamfer(0.5, 0.3, 0.34, 0.55, 1.08, 0, {c: ['#c98f55', '#e6c08a'], r: 0.04})
        b.ball(0.14, 0.48, 1.24, 0, {c: '#8b6fd6', detail: 0})
        b.ball(0.12, 0.66, 1.24, 0.04, {c: '#ff5f7e', detail: 0})
        b.lathe([[0.17, 0], [0.22, 0.3]], -0.45, 0.33, 0, {c: [NAVY, '#3f6a86'], n: 9})
      })
      // crates packed for the lift, a hose on a reel
      b.at(-61.7, 0.05, 53.5, 0.1, () => {
        for (const [u, h, c] of [[0, 0, '#4f9f6a'], [0.02, 0.32, '#ff9a52']]) {
          for (const s of [-1, 1]) {
            b.box(0.7, 0.26, 0.04, u, h + 0.15, s * 0.23, {c: [WOOD2, WOOD]})
            b.box(0.04, 0.26, 0.46, u + s * 0.34, h + 0.15, 0, {c: WOOD})
          }
          for (let k = 0; k < 6; k++) b.ball(0.1, u - 0.24 + (k % 3) * 0.24, h + 0.27, -0.1 + (k > 2 ? 0.2 : 0), {c, detail: 0})
        }
      })
      b.at(-55.6, 0.05, 49.0, 0, () => {
        b.cyl(0.05, 0.9, 0, 0.45, 0, {c: NAVY, n: 6})
        b.ring(0.2, 0.07, 0, 0.72, -0.08, {c: '#4cb6b0', n: 12, m: 5})
        b.bar([[0.18, 0.6, -0.08], [0.3, 0.1, -0.1], [-0.1, 0.04, -0.3], [-0.5, 0.04, -0.15]], 0.03, {c: TEAL2, n: 5})
      })
    },
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  fit(
    'bk|tsign',
    b => {
      for (const s of [-1, 1]) b.box(0.06, 1.1, 0.06, s * 0.6, 0.55, 0.03, {c: WOOD2})
      b.chamfer(1.7, 0.42, 0.06, 0, 1.0, 0, {c: [WOOD2, WOOD], r: 0.04})
    },
    'crew',
    level,
    -60.95,
    y,
    48.5,
    PI,
    false,
  )
  board({
    key: 'bksupper',
    level,
    x: -60.95,
    y,
    z: 48.5,
    ang: PI,
    p: {x: 0, y: 1.0, w: 1.55, h: 0.3, z: -0.035},
    bg: '#2f5a4a',
    px: 220,
    draw: (g, W, H, L) => L(g, 'Supper grows here', W / 2, H / 2, H * 0.56, W * 0.92, CREAM, '#2f5a4a', '#2f5a4a'),
  })
}

export {face as crewFace}
