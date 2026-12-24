// The body of the raised cuff: one sheet of wet glass that has run out of the lens on the wrist. It is painted once for the room there
// is and for the hour, and then only pictures move: the pool along the bottom drifts, and a light in the edge follows the focus.
import {svg} from './skin.mjs'
import {calm} from './motion.mjs'
import {make} from './kit.mjs'
import {mixHex} from './mix.mjs'
import {curve, ribbon, easel, fade, lamp, bubble} from './cuff-hand.mjs'

// All places are told in pixels of a window of 1280 x 720, in which the sheet with the words covers this box.
const BOX = {x: 218, y: 30, w: 1022, h: 656},
  // The outline, clockwise from the upper left. The last points hang on the hand instead of the sheet.
  SHORE = [
    [186, 145], [199, 97], [236, 58], [288, 33], [360, 20], [445, 14.5], [536, 16], [612, 20], [690, 25], [766, 26], [842, 22], [957, 16.5],
    [1072, 18], [1158, 31], [1215, 58], [1243, 99], [1250, 150], [1246, 214], [1236, 290], [1233, 345], [1242, 413], [1253, 490], [1255, 551],
    [1245, 607], [1222, 651], [1176, 679], [1072, 689], [919, 693], [766, 692], [689, 686], [574, 685], [475, 693], [394, 697], [328, 689],
    [284, 670],
  ],
  HAND = [[252, 646], [234, 622], [222, 598], [180, 590], [160, 556], [194, 512], [219, 470]],
  NECK = [[229, 420], [223, 362], [207, 291], [190, 215]],
  WAVE = 300, // length of a wave in the pool
  POOL = 612 // where its surface lies

// Light in the edge. The glass bends in long folds, so its light lies in lines that run beside each other, come close and part again.
const TINT = {W: '#ffffff', A: '#8ff6ff', V: '#a9b2ff', P: '#ffc3e8', G: '#ffe2ae', O: '#ffa56e'},
  // Lines all around: [distance from the edge, how far it wanders, its folds, where they begin, width, how much of the way it shows, strength].
  LINES = [
    [6.5, 2.4, 9, 0.4, 2, 0.55, 1], [11, 4.2, 7, 2.1, 1.5, 0.5, 0.8], [17, 4.6, 8, 4.4, 2.3, 0.45, 0.95], [23, 4, 6, 1.2, 1.1, 0.75, 0.75],
  ],
  // Where the glass is fullest it carries a thick light: [from, to along the outline, distance from the edge, width].
  GLEAMS = [
    [[190, 132], [246, 52], 9, 8], [[192, 118], [214, 84], 19, 9], [[262, 44], [420, 16], 6, 5], [[560, 18], [700, 25], 13, 5], [[840, 22], [1090, 20], 7, 5],
    [[1150, 30], [1246, 120], 7, 8], [[1244, 105], [1244, 240], 13, 5], [[1236, 290], [1238, 400], 6, 5], [[1238, 380], [1253, 490], 15, 8], [[1255, 551], [1190, 672], 9, 9],
    [[1176, 679], [960, 692], 7, 5], [[900, 693], [690, 686], 14, 5], [[640, 685], [430, 695], 7, 5], [[394, 697], [270, 655], 9, 6],
    [[219, 470], [226, 385], 9, 8], [[227, 385], [208, 290], 13, 6], [[205, 285], [188, 180], 7, 7],
  ],
  // Colors as on a soap bubble, wide and soft: [from, to, distance from the edge, width, color, strength].
  FILM = [
    [[186, 200], [226, 68], 13, 17, 'V', 0.6], [[192, 122], [250, 50], 23, 9, 'P', 0.5], [[262, 44], [470, 15], 12, 14, 'V', 0.6], [[440, 15], [660, 23], 15, 11, 'P', 0.55],
    [[640, 22], [900, 19], 9, 13, 'V', 0.55], [[880, 20], [1110, 22], 16, 11, 'P', 0.5], [[1100, 20], [1243, 100], 14, 16, 'V', 0.65], [[1180, 38], [1249, 150], 4, 5, 'O', 0.9],
    [[1236, 90], [1246, 230], 15, 12, 'P', 0.55], [[1248, 180], [1234, 330], 12, 12, 'V', 0.6], [[1234, 320], [1247, 450], 14, 10, 'A', 0.6], [[1243, 455], [1255, 545], 15, 7, 'O', 0.8],
    [[1254, 500], [1245, 607], 9, 10, 'P', 0.6], [[1250, 590], [1160, 682], 9, 7, 'G', 0.9], [[1080, 688], [860, 693], 3, 4, 'O', 0.6], [[900, 692], [700, 688], 4, 4, 'V', 0.5],
    [[560, 685], [350, 692], 3.5, 5, 'V', 0.6], [[370, 694], [290, 650], 4, 6, 'P', 0.5], [[229, 420], [205, 285], 16, 12, 'V', 0.5], [[214, 320], [196, 235], 8, 9, 'O', 0.6], [[200, 262], [186, 160], 15, 13, 'P', 0.6],
  ],
  // Warm light that spills over the edge: [x, y, along, across, strength, turn].
  SPILL = [[282, 30, 58, 13, 0.75, -0.42], [1214, 50, 62, 17, 0.85, 0.72], [1248, 150, 14, 60, 0.6, 0], [204, 268, 9, 52, 0.45, -0.18], [1214, 660, 70, 15, 0.7, -0.75], [1252, 500, 9, 54, 0.4, 0]],
  // Veils of brighter water, from the hand into the sheet: [points, width, strength].
  GAUZE = [
    [[[205, 560], [240, 520], [272, 474], [292, 420], [298, 350]], 44, 0.6], [[[220, 575], [270, 540], [320, 500], [366, 452]], 48, 0.55], [[[236, 592], [300, 566], [370, 536], [440, 480], [500, 420]], 56, 0.5],
    [[[240, 602], [310, 588], [390, 580], [480, 584]], 40, 0.55], [[[222, 480], [236, 420], [234, 350], [218, 280]], 22, 0.5],
  ],
  // Folds of the water from the hand: [points, how far the fold reaches to its side, strength].
  FOLDS = [
    [[[196, 556], [240, 520], [268, 462], [276, 390], [262, 300]], 34, 0.34], [[[206, 566], [262, 532], [312, 480], [340, 410], [342, 340]], -46, 0.3],
    [[[222, 585], [290, 552], [362, 500], [418, 430], [448, 350]], -58, 0.26], [[[236, 602], [310, 574], [372, 560], [408, 530], [412, 494]], -30, 0.4],
    [[[236, 604], [300, 588], [380, 592], [470, 600], [590, 596]], -26, 0.4], [[[200, 540], [228, 490], [240, 420], [234, 330], [214, 230]], 20, 0.36],
  ],
  // Threads of light in the water, from the hand into the sheet: [points, width, strength].
  THREADS = [
    [[[236, 602], [262, 580], [294, 552], [332, 527], [368, 506], [404, 470], [430, 430]], 2, 0.8], [[[238, 604], [270, 584], [306, 556], [350, 540], [396, 520], [440, 488]], 1.3, 0.6],
    [[[240, 604], [272, 590], [310, 576], [352, 556], [392, 540]], 1, 0.6], [[[236, 598], [256, 570], [284, 538], [322, 516], [350, 494]], 1, 0.5],
    [[[238, 607], [272, 590], [308, 584], [350, 596], [400, 606], [452, 607], [520, 601]], 2.3, 1], [[[262, 594], [300, 588], [345, 602], [372, 614], [398, 618]], 1.2, 0.6],
    [[[342, 595], [378, 580], [402, 558], [410, 534], [399, 508]], 2.6, 0.55], [[[350, 597], [386, 590], [410, 570]], 1.2, 0.4],
    [[[400, 578], [440, 584], [470, 594], [500, 604]], 1.6, 0.4], [[[380, 603], [440, 598], [500, 594], [580, 600], [640, 604]], 1.2, 0.6],
    [[[190, 556], [226, 526], [258, 500], [284, 464], [300, 420], [306, 360], [300, 310]], 2, 0.6], [[[190, 556], [226, 532], [262, 514], [296, 482], [326, 436], [340, 390]], 1.4, 0.5],
    [[[204, 520], [238, 482], [262, 434], [268, 372], [256, 310]], 1.6, 0.45], [[[196, 560], [238, 536], [276, 522], [312, 512], [350, 490]], 1.2, 0.6],
    [[[208, 505], [234, 464], [246, 410], [243, 350], [232, 290]], 1.6, 0.6], [[[214, 490], [236, 440], [240, 380], [232, 320], [218, 262]], 1.1, 0.55], [[[200, 530], [244, 500], [280, 450], [290, 400]], 1, 0.4],
    [[[198, 548], [222, 540], [246, 534], [262, 538]], 1.6, 0.6], [[[216, 556], [240, 548], [256, 552]], 1.2, 0.5],
    // the pool's floor
    [[[330, 660], [400, 676], [470, 679], [560, 670], [650, 674]], 2.2, 0.8], [[[405, 677], [424, 652], [452, 636]], 2, 0.5], [[[560, 671], [620, 664], [660, 652]], 1.6, 0.4],
    [[[640, 675], [740, 681], [850, 672], [940, 678]], 2, 0.6], [[[840, 673], [905, 668], [966, 650]], 1.6, 0.4],
    [[[930, 679], [1040, 670], [1120, 676], [1190, 661], [1226, 612]], 2, 0.55],
    [[[1200, 650], [1226, 592], [1233, 520], [1227, 450]], 2, 0.5],
  ],
  LAMPS = [[424, 672, 30, 5], [418, 677, 60, 3], [560, 669, 38, 4.5], [582, 672, 90, 2.6], [715, 677, 40, 5], [905, 670, 34, 5], [890, 674, 90, 2.6], [1108, 668, 40, 6], [1130, 674, 70, 3], [1222, 634, 6, 20], [1240, 468, 5, 34], [1238, 590, 5, 22], [203, 104, 7, 24], [226, 405, 5, 30], [211, 300, 4, 24], [197, 226, 4, 18], [256, 52, 24, 5], [1212, 58, 18, 6], [1240, 260, 5, 26]],
  AIR = [
    [225, 153, 5], [222, 131, 2], [224, 122, 1.4], [272, 401, 10.5], [258, 419, 3], [252, 459, 6.5], [243, 477, 2.4], [248, 523, 6.4], [243, 552, 6.8], [236, 535, 2.2], [262, 540, 1.3],
    [1214, 109, 7.2], [1205, 163, 7.2], [1204, 189, 1.8], [1231, 532, 6], [1215, 567, 9.6], [1201, 586, 2.4], [1222, 545, 1.8],
  ]

/** A color with its strength. */
const rgba = (hex, o) => hex + Math.round(Math.max(0, Math.min(1, o)) * 255).toString(16).padStart(2, '0')

export function createCuffBody(arm) {
  const glass = make('canvas'),
    pool = make('canvas', 'sea'),
    spot = make('i', 'spot'),
    wash = make('div', 'wash', pool),
    inside = make('div', 'inside', [wash, spot]),
    light = make('canvas'),
    air = svg('svg', {class: 'air'}),
    el = make('div', 'c-skin', [glass, inside, light, air])
  el.setAttribute('aria-hidden', 'true')
  let L = null, // the outline as close points
    unit = 1,
    box = null,
    hue = null,
    was = ''
  const at = ([x, y]) => [box.x + ((x - BOX.x) / BOX.w) * box.w, box.y + ((y - BOX.y) / BOX.h) * box.h]
  /** The points of the outline from the one nearest to a to the one nearest to b, the short way. */
  const piece = (a, b) => {
    const near = q => {
        const [x, y] = at(q)
        let best = 0,
          low = Infinity
        L.forEach((p, i) => {
          const d = (p.x - x) ** 2 + (p.y - y) ** 2
          if (d < low) [low, best] = [d, i]
        })
        return best
      },
      [i, j] = [near(a), near(b)],
      n = (j - i + L.length) % L.length
    // told against the clock, as along the neck and the bottom from the right
    return n > L.length / 2 ? piece(b, a) : Array.from({length: n + 1}, (_, m) => L[(i + m) % L.length])
  }
  const trace = g => {
    g.beginPath()
    for (const p of L) g.lineTo(p.x, p.y)
    g.closePath()
  }

  function paint() {
    const u = unit,
      {a, b, c, deep, rimB, night, strong} = hue,
      [W, H] = [innerWidth, innerHeight],
      k = Math.min(devicePixelRatio || 1, 2),
      day = !night && parseInt(b.slice(5), 16) > parseInt(b.slice(1, 3), 16),
      [, y0] = at([0, 14]),
      [, y1] = at([0, 694]),
      water = night ? ['#17708f', '#125a82', '#1c7f9f'] : ['#2fb1d1', '#3dbad5', '#52d0e0'],
      far = night ? 0.45 : 1, // how strong white light is
      cool = (hex, k) => (day ? mixHex(hex, '#5fa9ec', k) : hex)

    // ---- the glass and its shade on the park ----
    {
      const {g, soft} = easel(glass, 0, 0, W, H, k)
      soft(16 * u, g => {
        g.translate(4 * u, 12 * u)
        trace(g)
        g.fillStyle = g.strokeStyle = '#04102c'
        g.lineWidth = 10 * u
        g.fill()
        g.stroke()
      }, 0.42)
      if (!strong)
        soft(6 * u, g => {
          trace(g)
          g.strokeStyle = fade(g, 0, y0, 0, y1, [0, mixHex(rimB, '#bfd4ff', 0.6)], [0.5, mixHex(rimB, '#9fe8ff', 0.6)], [1, mixHex(rimB, '#38f0ff', 0.6)])
          g.lineWidth = 8 * u
          g.stroke()
        }, 0.38)
      trace(g)
      g.fillStyle = fade(g, box.x, y0, box.x + 90 * u, y1, [0, cool(mixHex(a, b, 0.7), 0.12)], [0.3, cool(mixHex(b, deep, 0.08), 0.16)], [0.62, cool(mixHex(b, deep, 0.13), 0.3)], [1, cool(mixHex(b, deep, 0.1), 0.26)])
      g.globalAlpha = strong ? 1 : 0.985
      g.fill()
      g.globalAlpha = 1
      if (!strong) {
        g.save()
        trace(g)
        g.clip()
        // Color gathers where the glass is thick.
        const edge = day ? ['#4a8bd8', '#4590c6', '#1fa9cd'] : night ? [mixHex(b, rimB, 0.25), mixHex(b, rimB, 0.3), '#1e84ac'] : [mixHex(b, rimB, 0.5), mixHex(b, rimB, 0.5), '#5cc4cc']
        soft(9 * u, g => {
          g.strokeStyle = fade(g, 0, y0, 0, y1, [0, edge[0]], [0.5, edge[1]], [1, edge[2]])
          for (const [w, o] of [[160, 0.2], [96, 0.3], [46, 0.6]]) {
            g.globalAlpha = o
            g.lineWidth = w * u
            trace(g)
            g.stroke()
          }
        })
        // Light that falls through the sheet.
        soft(14 * u, g => {
          const beam = (x0, x1, x2, x3, o) => {
            g.fillStyle = fade(g, ...at([x0, 60]), ...at([x3, 610]), [0, `rgba(255,255,255,${o * far})`], [1, 'rgba(255,255,255,0)'])
            g.beginPath()
            for (const p of [[x0, 20], [x1, 20], [x2, 640], [x3, 640]]) g.lineTo(...at(p))
            g.fill()
          }
          beam(560, 760, 420, 300, 0.22)
          beam(900, 960, 640, 560, 0.2)
          beam(1060, 1240, 1000, 860, 0.16)
          lamp(g, ...at([320, 215]), 240 * u, [0, `rgba(255,255,255,${0.2 * far})`], [1, '#ffffff00'])
        })
        // The water still running in from the hand.
        soft(10 * u, g => {
          const sea = night ? '#22a6c6' : '#35e2ee'
          lamp(g, ...arm.at([226, 585]), 150 * u, [0, sea + 'e8'], [0.35, sea + '90'], [1, sea + '00'])
          lamp(g, ...arm.at([200, 540]), 110 * u, [0, sea + 'b0'], [1, sea + '00'])
        })
        soft(16 * u, g => {
          const sea = night ? '#22a6c6' : '#4fe6f0'
          for (const [P, w, o] of GAUZE) {
            const C = curve(P.map(hang)),
              [p, q] = [C[0], C.at(-1)]
            g.fillStyle = fade(g, p.x, p.y, q.x, q.y, [0, rgba(sea, o)], [0.5, rgba(sea, o * 0.55)], [1, rgba(sea, 0)])
            ribbon(g, C, k => w * (0.35 + k) * u)
          }
        })
        g.restore()
      }
    }

    // ---- the pool: one wave longer than the sheet, so that it can drift ----
    {
      const wave = WAVE * u,
        x = Math.min(...L.map(p => p.x)) - 4,
        w = Math.max(...L.map(p => p.x)) - x + wave + 8,
        [, top] = at([0, POOL]),
        h = y1 - top + 40 * u,
        {g, soft} = easel(pool, x, top - 24 * u, w, h, k),
        n = Math.ceil(w / wave) + 1,
        far2 = Math.PI * 2,
        surface = Array.from({length: n * 12 + 1}, (_, i) => {
          const q = (i / 12) * far2
          return [x + (i / 12) * wave - wave / 2, top + (Math.sin(q) * 5.5 + Math.sin(q * 2 + 1) * 1.6) * u]
        }),
        line = curve(surface, {step: 8}),
        fill = (g, down) => {
          g.beginPath()
          for (const p of line) g.lineTo(p.x, p.y + down)
          g.lineTo(x + w + wave, top + h)
          g.lineTo(x - wave, top + h)
          g.fill()
        }
      pool.style.setProperty('--wave', -wave + 'px')
      g.fillStyle = fade(g, 0, top, 0, y1, [0, water[0]], [0.45, water[1]], [1, water[2]])
      g.globalAlpha = strong ? 0.4 : 0.93
      fill(g, 0)
      g.globalAlpha = 1
      if (!strong) {
        g.save()
        g.globalCompositeOperation = 'source-atop'
        soft(12 * u, g => {
          for (let i = -1; i <= n; i++) {
            const X = x + i * wave
            for (const [dx, dy, rx, ry, color] of [[60, 34, 70, 16, night ? '#3fc3d8' : '#7cebf0'], [190, 22, 60, 12, night ? '#0f5a88' : '#1fa2c8'], [240, 58, 80, 14, night ? '#38b4d0' : '#8df2f2'], [130, 66, 60, 12, night ? '#125f8c' : '#2cb0d0']]) {
              g.fillStyle = color
              g.globalAlpha = night ? 0.2 : 0.4
              g.beginPath()
              g.ellipse(X + dx * u, top + dy * u, rx * u, ry * u, -0.12, 0, far2)
              g.fill()
            }
          }
        })
        g.restore()
        soft(4 * u, g => {
          g.fillStyle = night ? '#4fdcf0' : '#5ef6ff'
          ribbon(g, line, () => 9 * u, () => 3 * u)
        }, 0.7)
        g.fillStyle = `rgba(255,255,255,${night ? 0.75 : 0.98})`
      } else g.fillStyle = rimB
      const lap = line.at(-1).x - line[0].x
      ribbon(g, line, k => (1.7 + 0.8 * Math.sin((k * lap * far2) / wave)) * u)
    }

    // ---- the light in it ----
    const {g, soft} = easel(light, 0, 0, W, H, k)
    if (strong) {
      trace(g)
      g.strokeStyle = night ? '#fff' : mixHex(rimB, deep, 0.4)
      g.lineWidth = 4.4 * u
      return g.stroke()
    }
    g.save()
    trace(g)
    g.clip()
    // Just inside the edge the glass is deepest.
    soft(3 * u, g => {
      g.fillStyle = fade(g, 0, y0, 0, y1, ...(night ? [[0, '#22306e'], [1, '#0f4f7c']] : day ? [[0, '#4a86d6'], [0.45, '#3f94d0'], [1, '#12a2c8']] : [[0, mixHex(rimB, deep, 0.25)], [1, '#3fb0bc']]))
      ribbon(g, L, k => (6 + 3.4 * Math.sin(k * 29 + 1)) * u, k => (8.5 + 2.6 * Math.sin(k * 53)) * u)
    }, 0.62)
    soft(3.4 * u, g => {
      for (const [a, b, off, w, t, o] of FILM) {
        g.fillStyle = rgba(TINT[t], o * (night ? 0.6 : 1))
        ribbon(g, piece(a, b), w * u, () => off * u)
      }
    }, 0.85)
    // The lines keep close to the edge beside the clock.
    const [cx, cy] = at([1190, 60]),
      dim = night ? 0.55 : 1,
      palm = arm.at([206, 556]),
      // No line where the outline hides behind the hand.
      dry = k => {
        const p = L[Math.round(k * (L.length - 1))]
        return Math.max(0, Math.min(1, (Math.hypot(p.x - palm[0], p.y - palm[1]) - 74 * u) / (40 * u)))
      },
      lineOf = ([off, sway, n, from, w, shows]) => ({
        off: k => {
          const p = L[Math.round(k * (L.length - 1))],
            near = Math.exp(-((p.x - cx) ** 2 + (p.y - cy) ** 2) / (110 * u) ** 2)
          return (off + sway * Math.sin(k * n * Math.PI * 2 + from) + sway * 0.4 * Math.sin(k * (n * 2 + 3) * Math.PI * 2 + from * 3)) * (1 - 0.4 * near) * u
        },
        // It swells and thins out slowly and is gone for a while: streaks of any length, none like the next.
        wide: k => dry(k) * Math.max(0, shows - 0.5 + 0.7 * Math.sin(k * (n + 4) * Math.PI * 2 + from * 5) + 0.45 * Math.sin(k * (n * 2 + 1) * Math.PI * 2 + from)) * w * u,
      }),
      lines = LINES.map(l => [lineOf(l), l[6]])
    // Between two lines the glass is deeper, which makes them shine.
    soft(1.6 * u, g => {
      g.fillStyle = night ? '#1b2f70' : fade(g, 0, y0, 0, y1, [0, '#3f7fd8'], [0.5, '#3c97d2'], [1, '#0c93bd'])
      for (const [{off, wide}, o] of lines) {
        g.globalAlpha = 0.6 * o
        ribbon(g, L, k => wide(k) * 1.5, k => off(k) + 3 * u)
        ribbon(g, L, k => wide(k) * 0.8, k => off(k) - 2.2 * u)
      }
    })
    soft(3 * u, g => {
      for (const [{off, wide}, o] of lines) {
        g.fillStyle = rgba(night ? rimB : '#c9fbff', 0.42 * o * dim)
        ribbon(g, L, k => wide(k) * 2.6, off)
      }
      for (const [a, b, off, w] of GLEAMS) {
        g.fillStyle = rgba('#ffffff', 0.34 * dim)
        ribbon(g, piece(a, b), w * 1.5 * u, () => (off + 1) * u)
      }
    })
    soft(1.05 * u, g => {
      for (const [{off, wide}, o] of lines) {
        g.fillStyle = rgba('#ffffff', o * dim)
        ribbon(g, L, wide, off)
      }
      // A thick light lies against the outer line and thins out along it.
      GLEAMS.forEach(([a, b, off, w], i) => {
        g.fillStyle = rgba('#ffffff', 0.95 * dim)
        ribbon(g, piece(a, b), k => w * 0.62 * Math.sin(Math.PI * k ** (i % 2 ? 0.7 : 1.4)) ** 1.6 * u, k => (off + 2.4 * Math.sin(k * 3 + i)) * u)
      })
    })
    // Folds of water: a wide veil that is bright along one side and gone at the other, as light through a curtain.
    const veils = soft =>
      soft(2.2 * u, g => {
        for (const [P, w, s] of FOLDS) {
          const C = curve(P.map(hang), {step: 6})
          for (let i = 0; i < 9; i++) {
            const t = i / 8
            const [p, q] = [C[0], C.at(-1)],
              full = s * (1 - t) ** 1.6 * (night ? 0.4 : 1)
            g.fillStyle = fade(g, p.x, p.y, q.x, q.y, [0, rgba('#d8ffff', full)], [0.55, rgba('#e6fdff', full * 0.62)], [1, rgba('#eefcff', 0)])
            ribbon(g, C, k => (w / 8) * 1.3 * Math.sin(Math.PI * Math.min(1, k + 0.08)) ** 0.6 * u, k => t * w * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.06)) * u)
          }
        }
      })
    // The threads and where they meet.
    const quick = k => Math.min(1, k * 9) * (1 - k) ** 0.75 // it leaves the hand at once and thins out slowly
    const threads = (g, wide, o) => {
      for (const [P, w, s] of THREADS) {
        const near = P[0][0] < 245,
          C = curve(P.map(near ? hang : at), {step: 4}),
          [p, q] = [C[0], C.at(-1)],
          color = near ? '#f4ffff' : '#fffbe4',
          full = s * o * (night ? 0.42 : 1)
        g.fillStyle = near ? fade(g, p.x, p.y, q.x, q.y, [0, rgba(color, full)], [0.5, rgba(color, full * 0.5)], [1, rgba(color, 0)]) : rgba(color, full)
        ribbon(g, C, near ? k => w * wide * quick(k) * u : w * wide * u)
      }
    }
    veils(soft)
    soft(6 * u, g => threads(g, 8, 0.3))
    soft(2.4 * u, g => threads(g, 2.6, 0.5))
    soft(1.1 * u, g => threads(g, 0.8, 0.62))
    soft(4 * u, g => {
      for (const [x, y, rx, ry] of LAMPS) {
        const [X, Y] = at([x, y])
        g.save()
        g.translate(X, Y)
        g.scale(rx * u, ry * u)
        lamp(g, 0, 0, 1, [0, rgba('#ffffff', night ? 0.4 : 0.95)], [0.4, rgba(night ? '#c8f4ff' : '#fff6d8', night ? 0.2 : 0.5)], [1, night ? '#c8f4ff00' : '#fff6d800'])
        g.restore()
      }
    })
    g.restore()
    // The edge itself: aqua, and white where it is wettest.
    trace(g)
    g.strokeStyle = fade(g, 0, y0, 0, y1, [0, night ? '#9fc4ff' : '#c2e6ff'], [0.4, night ? rimB : '#9df0fb'], [1, night ? '#5de6f2' : '#7df6fb'])
    g.lineWidth = 2.1 * u
    g.stroke()
    g.fillStyle = rgba('#ffffff', night ? 0.8 : 1)
    ribbon(g, L, k => (1.2 + 0.8 * Math.sin(k * 37) + 0.6 * Math.sin(k * 83 + 1)) * u, () => 0.6 * u)
    // Warm light sits on the edge in a few places and spills over it.
    if (!night)
      soft(3 * u, g => {
        for (const [x, y, rx, ry, o, turn] of SPILL) {
          g.save()
          g.translate(...at([x, y]))
          g.rotate(turn)
          g.scale(rx * u, ry * u)
          lamp(g, 0, 0, 1, [0, rgba('#ffd9a8', o)], [0.35, rgba('#ff9d62', o * 0.6)], [1, '#ff8a5a00'])
          g.restore()
        }
      })
    for (const [x, y, r] of AIR) bubble(g, ...(x < 290 && y > 380 ? hang([x, y]) : at([x, y])), r * u)
  }
  /** Threads begin at the hand and end in the sheet: a point follows the one or the other by how far it is from the hand. */
  const hang = p => {
    const s = Math.max(0, Math.min(1, (Math.hypot(p[0] - 226, p[1] - 590) - 40) / 160)),
      [a, b] = [arm.at(p), at(p)]
    return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]
  }
  return {
    el,
    /** now: the box of the sheet with the words, in pixels of the page; u: one pixel of the kit; colors: {a, b, c, deep, rimB, night, strong}. */
    fit(now, u, colors) {
      // Between two hours the glass changes all the time; it is painted again when anybody could see it.
      const rough = [colors.a, colors.b, colors.c, colors.rimB].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) >> 4)).join(),
        key = [now.x, now.y, now.w, now.h, u, innerWidth, innerHeight, devicePixelRatio, arm.k, arm.at([0, 0]), rough, colors.night, colors.strong].join()
      if (key === was || !now.w) return
      was = key
      box = now
      unit = u
      hue = colors
      L = curve([...SHORE.map(at), ...HAND.map(arm.at), ...NECK.map(at)], {shut: true, step: 5 * u})
      const cut = `polygon(${L.map(p => p.x.toFixed(1) + 'px ' + p.y.toFixed(1) + 'px').join()})`
      inside.style.clipPath = cut
      paint()
      air.innerHTML = [0.14, 0.34, 0.52, 0.7, 0.88]
        .map(
          (k, i) =>
            `<circle cx="${now.x + now.w * k}" cy="${now.y + now.h - 26 * u}" r="${(3 + ((i * 7) % 5)) * u}" style="--d:${1.7 + ((i * 3) % 4) * 0.35}s;--w:${i * 0.09}s;--up:${-(120 + ((i * 67) % 150)) * u}px"/>`,
        )
        .join('')
    },
    /** A page turns: the water runs after it, and a few bubbles come loose. way: 1 to the right, -1 to the left. */
    turn(way) {
      if (calm()) return
      wash.animate(
        [0, 34, -13, 5, 0].map(x => ({transform: `translateX(${-way * x * unit}px)`})),
        {duration: 900, easing: 'ease-out'},
      )
      air.classList.remove('up')
      void el.clientWidth // so that it starts again
      air.classList.add('up')
    },
    /** The light in the edge goes to where a rectangle on the page is nearest to it, or out without one. */
    lean(r) {
      if (!L) return
      const o = el.getBoundingClientRect(),
        k = el.clientWidth / (o.width || 1) || 1
      if (!r || !o.width) return void (spot.style.opacity = 0)
      const cx = (r.x + r.width / 2 - o.x) * k,
        cy = (r.y + r.height / 2 - o.y) * k
      let near = L[0],
        low = Infinity
      for (const p of L) {
        // from the edge of the thing, not from its middle
        const d =
          Math.hypot(Math.max(0, Math.abs(p.x - cx) - (r.width * k) / 2), Math.max(0, Math.abs(p.y - cy) - (r.height * k) / 2)) +
          Math.hypot(p.x - cx, p.y - cy) * 0.06
        if (d < low) [near, low] = [p, d]
      }
      spot.style.transform = `translate(${near.x}px,${near.y}px)`
      spot.style.opacity = Math.max(0.35, 1 - low / (260 * unit))
    },
    end() {
      el.remove()
    },
  }
}
