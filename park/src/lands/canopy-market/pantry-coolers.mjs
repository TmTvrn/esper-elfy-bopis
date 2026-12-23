// Pantry Row's back row: the bottled-drink coolers, Blueberry Current (#164), Valve Mist (#179) and the Prismmilk endcap (#42).
import {cos, sin} from '../../core/scene-context.mjs'
import {BRASS, ICE, PI, INK, packPrint, canvasMat, IVORY, COPPER, enamelShop, bubble, W} from '../../merchandise/pack-printing.mjs'
import bloomPrint from '../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/retail__bloom-tonic-kiosk/face-512.webp?inline'
import firePrint from '../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/retail__fireroot-kiosk/face-512.webp?inline'
import * as T from 'three'
import {tau} from '../../core/math.mjs'

// The cold wall uses one small print sheet. Each mark sits on its own pack or clip.
// Prices follow coordination/vendor/stock/inventory.tsv (the products table shows units).
const coldTags = [
  ['Cap Fizz', 2],
  ['Moonmilk', 6],
  ['Petalwhip', 5],
  ['Bloom Tonic', 2],
  ['Fireroot', 7],
  ['Prismmilk', 2],
  ['Bluebellion', 8],
  ['Citralore', 9],
]

function coldPrint(a, w, h, map) {
  a.save()
  a.scale(2, 2)
  const oval = (x, y, w, h, c, r = 0) => {
    a.fillStyle = c
    a.beginPath()
    a.ellipse(x, y, w, h, r, 0, tau)
    a.fill()
  }
  const line = (c, w, ...pts) => {
    a.strokeStyle = c
    a.lineWidth = w
    a.beginPath()
    pts.forEach(([x, y], i) => (i ? a.lineTo(x, y) : a.moveTo(x, y)))
    a.stroke()
  }
  const word = (s, x, y, h, w, c, face = 'sans-serif') => {
    a.font = '900 ' + h + 'px ' + face
    a.fillStyle = c
    a.fillText(s, x, y, w)
  }
  const tile = (i, f) => {
    a.save()
    a.translate((i % 8) * 64, Math.floor(i / 8) * 64)
    f()
    a.restore()
  }
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.lineCap = 'round'
  a.lineJoin = 'round'
  coldTags.forEach(([label, price], i) =>
    tile(i * 4, () => {
      a.fillStyle = '#c46616'
      a.beginPath()
      a.roundRect(1, 2, 254, 60, 19)
      a.fill()
      a.fillStyle = '#ffd26e'
      a.beginPath()
      a.roundRect(3, 3, 250, 57, 17)
      a.fill()
      a.fillStyle = '#fff6df'
      a.beginPath()
      a.roundRect(6, 6, 244, 50, 15)
      a.fill()
      a.strokeStyle = '#f0c478'
      a.lineWidth = 1.5
      a.beginPath()
      a.roundRect(9, 9, 238, 44, 12)
      a.stroke()
      word(label, 94, 34, 38, 158, '#3d122c')
      line('#b45b0c', 5, [181, 32], [195, 13], [209, 32], [195, 51], [181, 32])
      oval(195, 32, 8.5, 12.5, '#ffaf19')
      oval(193, 27, 3.5, 6.5, '#fffcd0')
      word(price, 229, 34, 45, 32, '#34102f')
    }),
  )
  ;['CHILLED', 'BOTTLES', 'PRISMMILK'].forEach((name, i) =>
    tile(32 + i * 4, () => {
      const g = a.createLinearGradient(0, 0, 0, 64)
      g.addColorStop(0, '#2cb4b2')
      g.addColorStop(0.52, '#14697c')
      g.addColorStop(1, '#0b3e55')
      a.fillStyle = g
      a.fillRect(1, 1, 254, 62)
      a.fillStyle = 'rgba(166,255,248,.42)'
      a.fillRect(2, 2, 252, 5)
      a.strokeStyle = '#ffd670'
      a.lineWidth = 3
      a.strokeRect(3, 3, 250, 58)
      word(name, 129, 37, 50, 206, '#120a2c', 'serif')
      word(name, 128, 33, 50, 206, '#fff8dc', 'serif')
      for (const x of [16, 240]) {
        a.fillStyle = BRASS
        a.beginPath()
        a.moveTo(x, 15)
        a.lineTo(x + 9, 32)
        a.lineTo(x, 49)
        a.lineTo(x - 9, 32)
        a.closePath()
        a.fill()
        a.fillStyle = '#fffbe0'
        a.beginPath()
        a.moveTo(x, 21)
        a.lineTo(x + 4.5, 32)
        a.lineTo(x, 43)
        a.lineTo(x - 4.5, 32)
        a.closePath()
        a.fill()
      }
    }),
  )
  for (let i = 0; i < 4; i++)
    tile(44 + i, () => {
      for (let k = 0; k <= i; k++) {
        const r = 18.5 - k * 4
        a.beginPath()
        a.moveTo(32, 5 + k * 4)
        a.bezierCurveTo(32 - r * 1.9, 42, 32 - r, 37 + r, 32, 37 + r)
        a.bezierCurveTo(32 + r, 37 + r, 32 + r * 1.9, 42, 32, 5 + k * 4)
        if (k === 0) {
          a.fillStyle = 'rgba(220,252,255,.26)'
          a.fill()
        }
        a.strokeStyle = k === 0 ? '#ffffff' : ICE
        a.lineWidth = k === 0 ? 4.2 : 3.2
        a.stroke()
      }
      oval(27, 30, 2.5, 5.5, '#ffffff', -0.25)
    })
  for (let i = 0; i < 4; i++)
    tile(48 + i, () => {
      oval(32, 32, 30.5, 30.5, '#ffd27a')
      oval(32, 32, 28.5, 28.5, '#191c4e')
      oval(32, 32, 26, 26, '#242766')
      line('#d08ca8', 1.3, [7, 24], [17, 13], [39, 9], [53, 23], [55, 45], [35, 57], [13, 47], [7, 24])
      for (const [x, y] of [[7, 24], [17, 13], [39, 9], [53, 23], [55, 45], [35, 57], [13, 47], [22, 53], [22, 11]])
        oval(x, y, 2, 2, '#fff7d2')
      oval(32, 32, 17.5, 18.5, '#fff5ce')
      if (i < 3) oval(38 + 6 * i, 26, 16 - 2 * i, 17.5, '#1e2159')
      line('#fffce0', 2.2, [42, 16], [42, 26])
      line('#fffce0', 2.2, [37, 21], [47, 21])
      line('#ffd27a', 1.6, [17, 41], [17, 47])
      line('#ffd27a', 1.6, [14, 44], [20, 44])
    })
  tile(52, () => {
    oval(32, 32, 30, 30, '#c6fff2')
    oval(32, 32, 27.5, 27.5, '#6bdcc9')
    for (let i = 0; i < 6; i++) {
      const t = (tau * i) / 6
      oval(32 + cos(t) * 21.5, 32 + sin(t) * 21.5, 4.5, 10, '#fff9d6', t + 0.4)
      oval(32 + cos(t) * 13.5, 32 + sin(t) * 13.5, 9.5, 10.5, '#dc226b', t)
    }
    oval(32, 32, 9, 9, '#f8548e')
    for (let j = 0; j < 3; j++)
      line(
        '#ffd0dc',
        2.2,
        ...Array.from({length: 18}, (_, i) => {
          const r = i + 2,
            t = i * 0.16 + (j * tau) / 3
          return [32 + cos(t) * r, 32 + sin(t) * r]
        }),
      )
    oval(50, 47, 5.5, 8.5, '#fff8dc', 0.5)
  })
  for (let i = 0; i < 2; i++)
    tile(53 + i, () => {
      const c = i ? '#dc2234' : '#f79410'
      a.fillStyle = '#fff6dc'
      a.beginPath()
      a.roundRect(2, 3, 60, 58, 8)
      a.fill()
      a.strokeStyle = c
      a.lineWidth = 2.5
      a.beginPath()
      a.roundRect(4, 5, 56, 54, 6)
      a.stroke()
      word('Cap', 32, 16, 23, 48, '#5b1a2e', 'serif')
      word('Fizz', 32, 34, 22, 48, '#5b1a2e', 'serif')
      a.fillStyle = c
      a.fillRect(5, 43, 54, 15)
      word(i ? 'Spice' : 'Honey', 32, 51, 13.5, 48, '#fffef5')
    })
  tile(55, () => {
    for (const s of [-1, 1]) {
      oval(32 + s * 11, 41, 7.5, 18, '#1bc496', s * 0.9)
      oval(32 + s * 10, 23, 8.5, 15, '#b845a4', s * 0.7)
    }
    oval(32, 21, 9.5, 17, '#ff8e20')
    oval(30, 18, 3.5, 9.5, '#fff7b2')
  })
  tile(56, () => {
    oval(32, 32, 23, 28, '#ffd386')
    for (let i = 0; i < 3; i++)
      line(i === 1 ? '#ff652c' : '#b32b14', 5.2, [19 + i * 10, 47], [25 + i * 10, 35], [19 + i * 10, 25], [25 + i * 10, 14])
  })
  tile(57, () => {
    oval(32, 32, 28, 28, '#fff7df')
    a.strokeStyle = '#48c8eb'
    a.lineWidth = 4
    a.beginPath()
    a.arc(32, 32, 22, PI * 0.85, PI * 1.65)
    a.stroke()
    line('#dc2640', 3.2, [32, 32], [21, 16])
    word('3°', 34, 37, 38, 48, INK)
  })
  tile(58, () => {
    for (let j = 0; j < 6; j++) {
      const t = (j * tau) / 6
      line('#ffffff', 3.4, [32, 32], [32 + cos(t) * 26, 32 + sin(t) * 26])
      for (const s of [-1, 1])
        line('#c8fbff', 2.8, [32 + cos(t) * 14, 32 + sin(t) * 14], [32 + cos(t + s * 0.36) * 22, 32 + sin(t + s * 0.36) * 22])
    }
    oval(32, 32, 5, 5, '#ffffff')
  })
  tile(61, () => {
    oval(32, 32, 28, 28, '#b58ce6')
    line('#fff7dc', 4.4, ...Array.from({length: 45}, (_, i) => [32 + cos(i * 0.38) * i * 0.6, 32 + sin(i * 0.38) * i * 0.6]))
  })
  tile(62, () => {
    oval(32, 33, 21, 25, '#fff9e4')
    for (const s of [-1, 1]) {
      oval(32 + s * 9, 28, 3.2, 5.2, INK)
      oval(31 + s * 9, 26, 1.2, 1.6, '#ffffff')
      oval(32 + s * 14, 37, 4.5, 2.4, '#ff8ab8')
    }
    oval(32, 38, 3.2, 3.4, INK)
  })
  tile(63, () => {
    a.fillStyle = 'white'
    a.fillRect(1, 1, 62, 62)
  })
  a.restore()
  packPrint(a, map, bloomPrint, 384, 896, 128, 128)
  packPrint(a, map, firePrint, 512, 896, 128, 128)
}

// u runs right when facing a fixture, d towards the guest. Flat returns and printed
// facets share a mesh. The north-facing stock uses the same enamel kit as SipZip.
export function coldCase(F, B) {
  const pos = [],
    uv = [],
    rgb = [],
    idx = [],
    pigments = new Map()
  const vertex = ([u, y, d], c, s, t) => {
    if (!pigments.has(c)) pigments.set(c, new T.Color(c))
    const {r, g, b} = pigments.get(c)
    pos.push(-d, y, u)
    rgb.push(r, g, b)
    uv.push(s / 8, 1 - t / 8)
  }
  function quad(p, q, r, s, c, h = c, id = 63) {
    const n = pos.length / 3,
      x = (id % 8) + 0.04,
      y = Math.floor(id / 8) + 0.04,
      right = x + (id < 44 ? 3.92 : 0.92)
    vertex(p, c, x, y + 0.92)
    vertex(q, c, right, y + 0.92)
    vertex(r, h, right, y)
    vertex(s, h, x, y)
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  function panel(u, y, d, w, h, ink, top = ink, id = 63, tilt = 0) {
    const a = (cos(tilt) * w) / 2,
      b = (sin(tilt) * w) / 2
    quad([u - a, y - h / 2, d + b], [u + a, y - h / 2, d - b], [u + a, y + h / 2, d - b], [u - a, y + h / 2, d + b], ink, top, id)
  }
  const decal = (i, u, y, d, w, h = w, tilt = 0) => panel(u, y, d, w, h, ICE, ICE, i, tilt)
  const lid = (i, u, y, d, w, h = w, c = ICE) =>
    quad([u - w / 2, y, d + h / 2], [u + w / 2, y, d + h / 2], [u + w / 2, y, d - h / 2], [u - w / 2, y, d - h / 2], c, c, i)
  const bar = (u, y, d, w, h, l, c, lit = false) => F.box(-d, B + y, -u, l, h, w, c, 0, 0, 0, lit)
  function finish(name) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    const m = canvasMat('pantry-cold-prints', 1024, 1024, coldPrint)
    m.vertexColors = true
    m.alphaTest = 0.3
    m.side = T.DoubleSide
    const o = new T.Mesh(g, m)
    o.name = name
    F.mesh(o, 0, B, 0)
  }
  return {bar, quad, panel, decal, lid, finish}
}

// Front stock has separate moulded feet, collars and seals. Shadow stock omits
// the hidden mouldings, using a reduced profile behind the same silhouettes.
function chilledPack(S, C, id, u, y, d, k, rear) {
  const {lathe, gem, star, hose} = S,
    {lid, decal} = C
  const turn = (rings, n = 8, depth = 1, shine = 0.12) => lathe(u, y, d, rings, rear ? 5 : n, depth, rear ? 0.02 : shine)
  const label = (i, r, h, w, l = w) => decal(i, u - r * 0.55, y + h, d + r * 0.84, w, l, -0.58)
  if (!rear) lid(63, u, y + 0.001, d, 0.235, 0.22, '#3c1a42')
  if (id === 0) {
    // Cap Fizz: ribbed amber honey-nectar & crimson spice jars with sculpted mushroom wax caps & glowing electric-blue gills
    const hot = (k >> 1) % 2,
      c = hot ? '#cf1628' : '#f06e18',
      amber = hot ? '#fc501c' : '#ffbb20'
    turn(
      rear
        ? [[0, 0.087, c], [0.195, 0.096, amber], [0.27, 0.042, c], [0.288, 0.114, '#42e4ff'], [0.358, 0, c]]
        : [
            [0, 0.076, '#681e1c'],
            [0.022, 0.096, amber],
            [0.046, 0.088, '#c94c14'],
            [0.064, 0.092, c],
            [0.07, 0.096, IVORY],
            [0.186, 0.098, '#fffbe0'],
            [0.196, 0.094, amber],
            [0.235, 0.046, c],
            [0.268, 0.043, BRASS],
            [0.274, 0.064, '#1c48b8'],
            [0.284, 0.106, '#1ae8ff'],
            [0.301, 0.118, c],
            [0.326, 0.108, c],
            [0.352, 0.072, hot ? '#ff4c40' : '#ffaa2c'],
            [0.36, 0, '#ffe496'],
          ],
      9,
      1,
      0.2,
    )
    if (!rear) {
      label(53 + hot, 0.098, 0.127, 0.146, 0.128)
      for (const [du, dy, dd, r] of [
        [-0.068, 0.314, 0.086, 0.011],
        [-0.028, 0.332, 0.096, 0.012],
        [0.022, 0.322, 0.106, 0.011],
        [0.064, 0.308, 0.09, 0.009],
        [-0.006, 0.348, 0.072, 0.01],
      ])
        star(u + du, y + dy, d + dd, r, '#fff8dc', 4, 0.55)
    }
  } else if (id === 1) {
    // Moonmilk Night Shakes: rose-curved crescent flasks on pearl feet, faceted midnight-violet constellation discs & moon-horn pour tips
    turn(
      rear
        ? [[0.015, 0.09, '#76366a'], [0.18, 0.132, '#482767'], [0.28, 0.045, '#ab677c', 0.042], [0.356, 0, IVORY]]
        : [
            [0.014, 0.076, '#863c6c'],
            [0.056, 0.13, '#d26c86'],
            [0.164, 0.142, '#ffa29e'],
            [0.23, 0.116, '#cf6a88', 0.018],
            [0.279, 0.048, '#ffaba2', 0.044],
            [0.298, 0.053, BRASS, 0.044],
            [0.312, 0.042, IVORY, 0.044],
            [0.352, 0.025, '#ffe09c', 0.02],
            [0.384, 0, '#fff8e2', -0.034],
          ],
      10,
      0.8,
      0.18,
    )
    if (!rear) {
      for (const s of [-1, 1]) gem(u + 0.068 * s, y + 0.023, d + 0.046, 0.023, 0.024, 0.027, '#fff9e8', '#de9768', 6)
      gem(u - 0.048, y + 0.146, d + 0.054, 0.118, 0.128, 0.082, '#282464', '#e2948e', 8)
      decal(48 + Math.min(3, k >> 1), u - 0.055, y + 0.15, d + 0.14, 0.215, 0.238, -0.14)
      star(u + 0.032, y + 0.312, d + 0.06, 0.012, '#ffe488', 4, 0.35)
    }
  } else if (id === 2) {
    // Petalwhip: broad squat fluted rosy-pink cream tubs with ribbed white rosette lid rims & tasting spoons
    turn(
      rear
        ? [[0, 0.123, '#9b2964'], [0.2, 0.13, '#e4739d'], [0.26, 0.108, '#fff0f2'], [0.274, 0, '#eba4bb']]
        : [
            [0, 0.114, '#961c58'],
            [0.024, 0.14, '#ffa0b2'],
            [0.064, 0.142, '#e83678'],
            [0.068, 0.145, '#268f9a'],
            [0.154, 0.145, '#a6fae0'],
            [0.161, 0.142, '#ff6698'],
            [0.202, 0.138, '#ffa4b8'],
            [0.224, 0.108, '#f5538c'],
            [0.232, 0.118, '#d6b8d0'],
            [0.25, 0.118, '#ffffff'],
            [0.258, 0.114, '#e0cde4'],
            [0.272, 0.116, ICE],
            [0.274, 0, '#fffaf0'],
          ],
      10,
      1,
      0.18,
    )
    if (!rear) {
      label(52, 0.146, 0.116, 0.176, 0.168)
      lid(52, u, y + 0.276, d, 0.186)
      for (let i = 0; i < 6; i++)
        star(u - 0.085 + 0.032 * i, y + 0.18 + 0.015 * sin(i * 3.4), d + 0.143 - 0.024 * (i === 0 || i === 5), 0.005, '#b7205e', 3, 0.75)
      // Miniature cream-and-gold tasting spoon tucked across alternating front jar lips
      if (k % 2 === 0) {
        hose(
          [[u - 0.072, y + 0.228, d + 0.116, 0.007], [u + 0.012, y + 0.266, d + 0.126, 0.007], [u + 0.078, y + 0.292, d + 0.11, 0.006]],
          BRASS,
          5,
        )
        gem(u - 0.082, y + 0.222, d + 0.118, 0.024, 0.017, 0.009, IVORY, BRASS, 6)
      }
    }
  } else if (id === 3) {
    // Bloom Tonic: slender translucent peach-coral bottles with floating alien petals & budding flower stoppers
    const pink = k % 4 < 2 ? '#f73e78' : '#ff8262'
    turn(
      rear
        ? [[0, 0.079, '#a22662'], [0.203, 0.076, pink], [0.26, 0.032, IVORY], [0.34, 0.035, '#ff9759'], [0.358, 0, BRASS]]
        : [
            [0, 0.065, '#fb674e'],
            [0.022, 0.084, '#ffa4c2'],
            [0.066, 0.08, pink],
            [0.152, 0.08, '#ffd4b8'],
            [0.21, 0.079, '#ff678c'],
            [0.25, 0.035, '#ffd2cf'],
            [0.29, 0.03, '#ffccc9'],
            [0.294, 0.043, BRASS],
            [0.308, 0.043, '#ffeba9'],
            [0.339, 0.047, pink],
            [0.368, 0, '#ffe888'],
          ],
      8,
      1,
      0.18,
    )
    if (!rear) {
      label(59, 0.083, 0.121, 0.127)
      for (const s of [-1, 1])
        gem(u + s * 0.036, y + 0.186 + 0.014 * s, d + 0.075, 0.022, 0.012, 0.005, s > 0 ? '#be4ab8' : '#ffb0c4', IVORY, 4)
    }
  } else {
    // Fireroot: clear low tubs filled with curled vermilion plant strips in warm kraft sleeves
    turn(
      rear
        ? [[0, 0.1, '#a02821'], [0.196, 0.12, '#d86e38'], [0.216, 0, IVORY]]
        : [
            [0, 0.104, '#a42b1e'],
            [0.045, 0.113, '#fa5035'],
            [0.049, 0.113, '#a96135'],
            [0.134, 0.118, '#f5c280'],
            [0.136, 0.118, '#c42416'],
            [0.198, 0.122, '#ff7c52'],
            [0.201, 0.128, '#c1e2ee'],
            [0.22, 0.128, ICE],
            [0.221, 0, '#f0ac8e'],
          ],
      8,
      1,
      0.14,
    )
    if (!rear) {
      label(60, 0.123, 0.101, 0.149)
    }
  }
}

function coldCrown(S, C, len, tonic) {
  const {gem, star, hose, lathe} = S,
    {bar, panel, decal} = C
  const w = tonic ? 1.75 : 1.44
  bar(0, 2.126, 0.225, len - 0.045, 0.316, 0.254, '#164e5c')
  panel(0, 2.126, 0.354, len - 0.07, 0.328, '#09203b', '#1b8391')
  bar(0, 2.13, 0.36, w + 0.055, 0.332, 0.028, BRASS, true)
  // Scalloped cyan-and-gold crest molding arching along the top of the plaque
  const sc = tonic ? 8 : 7
  for (let j = 0; j < sc; j++) {
    const sx = (j - (sc - 1) / 2) * (w / sc)
    gem(sx, 2.318, 0.364, 0.092, 0.042, 0.022, '#ffe485', COPPER, 6)
    gem(sx, 2.312, 0.374, 0.062, 0.026, 0.012, '#46d6d2', '#146c7c', 6)
  }
  decal(tonic ? 36 : 32, 0, 2.13, 0.378, w, 0.298)
  panel(0, 1.964, 0.387, len, 0.036, '#a34334', '#ffe07e')
  for (const s of [-1, 1]) {
    const z = s * (len / 2 - 0.02)
    panel(z, 1.03, 0.383, 0.105, 1.848, '#241b3c', '#663354')
    for (const j of [-1, 0, 1]) panel(z + 0.033 * j, 1.025, 0.385, 0.012, 1.84, '#814951', j ? '#f8b668' : '#c67e88')
    for (const y of [0.12, 1.02, 1.91]) bar(z, y, 0.362, 0.122, 0.05, 0.064, BRASS, true)
    // Wing-shaped sea-glass cooling fins fanning out cleanly past both ends of the crest
    for (let j = 0; j < 4; j++) {
      const t = s * (w / 2 + 0.014)
      hose(
        [
          [t, 1.99 + 0.02 * j, 0.35, 0.012],
          [t + s * (0.12 + 0.065 * j), 2.04 + 0.062 * j, 0.368, 0.072],
          [z - s * 0.02, 2.08 + 0.125 * j, 0.354, 0],
        ],
        ['#42b8a8', '#46c8e2', '#8ef5d8', '#c4fff4'][j],
        5,
        0.32,
      )
    }
    // Varied crystalline icicles hanging asymmetrically beneath the cyan-and-gold crest lip
    for (let j = 0; j < 5; j++) {
      const u = s * (w * 0.44 - j * 0.078),
        drop = 0.082 - 0.014 * (j % 3) + 0.018 * (j === 1)
      lathe(u, 1.948, 0.356, [[-drop, 0, '#98b6ff'], [-drop * 0.45, 0.018, '#c8f6ff'], [0, 0.028, ICE]], 5)
    }
  }
  // Fluted upright snowburst vent & inset 3° temperature gauge with double brass bezels
  gem(-len / 2 + 0.022, 1.69, 0.352, 0.098, 0.098, 0.04, INK, BRASS)
  gem(-len / 2 + 0.022, 1.69, 0.382, 0.082, 0.082, 0.014, '#251b4a', COPPER)
  decal(58, -len / 2 + 0.022, 1.69, 0.398, 0.158)
  gem(-len / 2 + 0.022, 1.49, 0.36, 0.085, 0.085, 0.035, IVORY, BRASS)
  decal(57, -len / 2 + 0.022, 1.49, 0.397, 0.128)
  // Faceted glacier-ice crystal chunks clustered behind the scalloped crest
  for (let j = -4; j <= 4; j++) gem(j * 0.165, 2.275, 0.195, 0.115, 0.11 + 0.048 * cos(j * 2), 0.098, '#8cf2ff', '#27789e', 5)
  // Overhead copper feed arch with cutout brass unfolding-seed brackets & glowing amber diamond lanterns
  const span = len / 2 - 0.079
  hose(
    [
      [-span, 2.16, 0.045, 0.038],
      [-span, 2.612, 0.045, 0.038],
      [-span + 0.194, 2.817, 0.045, 0.041],
      [0, 2.878, 0.045, 0.046],
      [span - 0.194, 2.817, 0.045, 0.041],
      [span, 2.612, 0.045, 0.038],
      [span, 2.16, 0.045, 0.038],
    ],
    '#ec883e',
    6,
  )
  for (const s of [-1, 1]) {
    const p = s * span * 0.731
    // Cutout brass unfolding-seed brackets at the arch shoulders
    hose([[s * span, 2.54, 0.045, 0.016], [s * (span - 0.14), 2.66, 0.045, 0.022], [s * (span - 0.24), 2.78, 0.045, 0.014]], BRASS, 5)
    gem(s * (span - 0.14), 2.65, 0.064, 0.042, 0.054, 0.014, '#ffdc7a', COPPER, 5)
    hose([[p, 2.834, 0.045, 0.011], [p, 2.615, 0.045, 0.011]], BRASS, 4)
    lathe(
      p,
      2.615,
      0.045,
      [[-0.138, 0, '#ff7e1c'], [-0.012, 0.1, '#fff696'], [0.022, 0.122, BRASS], [0.068, 0.058, '#6c2f54'], [0.094, 0, BRASS]],
      6,
      1,
      0.18,
    )
    star(p, 2.59, 0.152, 0.03, '#fffbe0', 4, 0.35)
  }
  // Festive overhead bunting pennants strung along a catenary cord above both CHILLED and BOTTLES
  const bn = tonic ? 7 : 6,
    bSpan = span * 0.88
  hose(
    Array.from({length: 7}, (_, i) => {
      const t = i / 6,
        bu = -bSpan + t * 2 * bSpan,
        sag = 0.11 * 4 * t * (1 - t)
      return [bu, 2.86 - sag, 0.064, 0.009]
    }),
    '#5a2948',
    4,
  )
  for (let j = 0; j < bn; j++) {
    const t = (j + 0.5) / bn,
      p = -bSpan + t * 2 * bSpan,
      top = 2.855 - 0.11 * 4 * t * (1 - t)
    const tip = top - 0.225
    const pc = ['#f26040', '#21b4ae', IVORY, '#ffb833'][j % 4]
    C.quad([p - 0.008, tip, 0.068], [p + 0.008, tip, 0.068], [p + 0.1, top, 0.068], [p - 0.1, top, 0.068], pc, '#ffe2a6')
  }
  if (tonic) return
  // Adorable sculpted glowing glacier-blue water/ice-drop mascot peeking over the CHILLED crest
  const u = -0.22
  // Bent glass thermometer tail with crimson mercury column & white graduation ticks
  hose([[u + 0.14, 2.35, 0.185, 0.026], [u + 0.348, 2.405, 0.205, 0.038], [u + 0.378, 2.578, 0.205, 0.032]], '#caa0f6', 7)
  hose([[u + 0.332, 2.412, 0.233, 0.012], [u + 0.362, 2.522, 0.237, 0.012]], '#ff2058', 5)
  for (let t = 0; t < 3; t++)
    hose([[u + 0.346 + t * 0.009, 2.442 + t * 0.034, 0.244, 0.004], [u + 0.368 + t * 0.009, 2.438 + t * 0.034, 0.244, 0.004]], ICE, 4)
  gem(u + 0.378, 2.578, 0.205, 0.058, 0.058, 0.044, '#e6bcff', '#7359b5')
  // Plump luminous glacier-blue droplet body with curved crest tip
  lathe(
    u,
    2.225,
    0.175,
    [
      [0, 0.192, '#0c76cc'],
      [0.102, 0.298, '#58ccff'],
      [0.244, 0.228, '#9cf4ff'],
      [0.316, 0.11, '#e6fbff', -0.036],
      [0.452, 0, '#80d2ff', -0.088],
    ],
    12,
    0.66,
    0.18,
  )
  // Three shiny midnight-indigo eyes (tall central eye + two cheerful flanking eyes) with white catchlights
  for (let j = -1; j < 2; j++) {
    const x = u + 0.114 * j,
      z = 0.352 - 0.028 * Math.abs(j),
      ry = j === 0 ? 0.06 : 0.048,
      rx = j === 0 ? 0.046 : 0.038
    gem(x, 2.402 - 0.022 * Math.abs(j), z, rx, ry, 0.03, '#1c133e', '#3696d6')
    gem(x - 0.011, 2.426 - 0.022 * Math.abs(j), z + 0.027, 0.014, 0.018, 0.005, '#ffffff', ICE, 6)
    gem(x + 0.012, 2.386 - 0.022 * Math.abs(j), z + 0.026, 0.007, 0.007, 0.004, '#98f6ff', ICE, 5)
  }
  // Warm apricot cheeks & two plump frosty paws resting over the gold crest rim
  for (const s of [-1, 1]) {
    gem(u + s * 0.194, 2.345, 0.312, 0.049, 0.028, 0.02, '#ffbe64', '#ff6f5e', 7)
    gem(u + s * 0.162, 2.302, 0.358, 0.056, 0.035, 0.032, '#f2feff', '#64bddf', 7)
  }
  // Joyful smiling open mouth with rosy pink tongue & brow sparkle
  gem(u, 2.326, 0.364, 0.048, 0.034, 0.014, '#30113a')
  gem(u, 2.31, 0.378, 0.031, 0.014, 0.006, '#ff6696')
  star(u - 0.166, 2.482, 0.295, 0.036, '#ffffff', 4, 0.32)
}

export function cooler(F, B, len, kind) {
  const [x, z] = F.P(0, 0),
    S = enamelShop(x, B, z),
    C = coldCase(F, B)
  const {bar, panel, decal, lid, quad} = C,
    {gem, star, hose} = S,
    tonic = kind === 'tonic'
  bar(0, 0.004, 0, len, 0.008, 0.82, '#221232')
  bar(0, 0.091, 0, len, 0.17, 0.77, '#4b1f3e')
  bar(0, 1.94, 0, len, 0.08, 0.77, '#682842')
  for (const s of [-1, 1]) bar((s * len) / 2, 1, 0, 0.056, 1.894, 0.758, '#6a3048')
  bar(0, 1, -0.377, len, 1.9, 0.04, '#331d3a')
  coldCrown(S, C, len, tonic)
  // A bowed insulated hood turns under into the light cove. Return the sides above
  // the shelf uprights, leaving the front opening clear for picking.
  const arch = t => [t * (len / 2 - 0.027), 2.295 + 0.291 * (1 - t * t)]
  for (let i = 0; i < 16; i++) {
    const edge = (j, dy, d) => {
      const [u, y] = arch(j / 8 - 1)
      return [u, y + dy, d > 0 ? d - 0.122 : d]
    }
    for (const [dy, d, dy2, d2, lo, hi] of [
      [-0.044, 0.312, 0.013, 0.353, '#311838', '#6e4878'],
      [0.013, 0.353, 0.067, 0.344, '#0e596e', '#51f2ed'],
      [0.067, 0.344, 0.093, 0.298, '#ffe593', '#aa4625'],
      [0.093, 0.298, 0.093, -0.357, '#1ba9bc', '#133355'],
    ])
      quad(edge(i, dy, d), edge(i + 1, dy, d), edge(i + 1, dy2, d2), edge(i, dy2, d2), lo, hi)
  }
  for (const s of [-1, 1]) {
    const u = s * (len / 2 - 0.035)
    for (const [a, d, b, e, lo, hi] of [[0, 0.386, 0.047, 0.39, '#2d2349', '#d4fffd'], [0.047, 0.39, 0.061, 0.37, '#31b2cd', '#ecffff']])
      quad([u - s * a, 0.16, d], [u - s * b, 0.16, e], [u - s * b, 1.937, e], [u - s * a, 1.937, d], lo, hi)
  }
  for (let j = 0; j < 3; j++) {
    const y = 1.515 - j * 0.513,
      id = tonic ? (j === 2 ? 4 : 3) : j
    // Warm-vs-cool backlit shelf coves: vivid violet/twilight/mint glows behind each brand family
    const cool = tonic ? '#3cf2ce' : ['#9c64ff', '#f28af8', '#5ef0d4'][j]
    const topShade = tonic ? '#0d3246' : ['#241042', '#281444', '#123946'][j]
    panel(0, y + 0.217, -0.35, len - 0.06, 0.452, cool, topShade)
    // Illuminated cove light strip along the underside of the shelf above + aubergine occlusion under each shelf lip
    panel(0, y + 0.435, 0.18, len - 0.08, 0.036, tonic ? '#88ffe8' : ['#fff0bd', '#f5c8ff', '#a8fff0'][j], '#ffffff')
    panel(0, y - 0.064, 0.355, len - 0.06, 0.024, '#220d30', '#3a1948')
    bar(0, y - 0.029, 0.012, len - 0.06, 0.055, 0.704, '#57335c')
    lid(63, 0, y, 0.013, len - 0.07, 0.695, tonic ? '#72c2b2' : ['#8d5d96', '#966898', '#74b8aa'][j])
    panel(0, y - 0.031, 0.366, len - 0.05, 0.068, '#883b37', '#ffd974')
    panel(0, y - 0.015, 0.369, len - 0.065, 0.029, '#ffd4b0', '#ffffff')
    const n = [8, 7, 7, 12, 10][id],
      pitch = (len - 0.17) / n
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * pitch
      chilledPack(S, C, id, u, y, -0.17, i, true)
      if (id === 1 && i === 4) {
        // Sold-out gravity lane revealing clear glowing lane dividers & compressed spring pusher
        for (const s of [-1, 1]) bar(u + s * 0.137, y + 0.032, 0.129, 0.011, 0.062, 0.437, '#a8ebfa', true)
        for (let q = 0; q < 5; q++) bar(u, y + 0.016, 0.012 + q * 0.019, 0.116, 0.028, 0.009, '#86dcf2')
        bar(u, y + 0.048, 0.105, 0.124, 0.062, 0.014, '#d8fbff', true)
      } else chilledPack(S, C, id, u, y, 0.186, i, false)
    }
    const t = tonic ? -0.23 : -0.235 + 0.115 * j
    decal(id * 4, t, y - 0.036, 0.395, 0.692, 0.145)
    // Three distinct die-cut sculpted shelf companions perched beside the price clips
    const u = t - 0.421,
      h = y + 0.005
    if (id === 0) {
      // Dancing two-legged golden spore with spotted crimson cap & fizzy cheeks
      for (const s of [-1, 1]) {
        hose(
          [
            [u + s * 0.024, h - 0.01, 0.383, 0.007],
            [u + s * 0.042, h - 0.035, 0.383, 0.008],
            [u + s * 0.054, h - 0.04 + s * 0.023, 0.383, 0.011],
          ],
          '#ffb135',
          4,
        )
        gem(u + s * 0.057, h + 0.014, 0.383, 0.012, 0.014, 0.012, '#ff6242')
        gem(u + s * 0.032, h + 0.012, 0.384, 0.012, 0.008, 0.006, '#ff8c2c', '#ff4a28', 5)
      }
      gem(u, h + 0.024, 0.363, 0.051, 0.054, 0.02, '#ffd038', '#f06b22')
      S.lathe(u, h + 0.058, 0.374, [[0, 0.09, '#e63824'], [0.04, 0.052, '#ff9638'], [0.044, 0, BRASS]], 7, 0.22)
      for (const s of [-1, 0, 1]) star(u + s * 0.032, h + 0.076, 0.392, 0.009, '#fff8dc', 4, 0.55)
      for (const s of [-1, 1]) gem(u + s * 0.018, h + 0.026, 0.386, 0.007, 0.012, 0.006, INK, INK, 5)
    } else if (id === 1) {
      // Sleepy violet moon spirit curled in a star-tasseled nightcap
      gem(u, h + 0.015, 0.354, 0.085, 0.078, 0.04, '#ce94ff', '#6852c0')
      hose(
        [
          [u + 0.058, h + 0.06, 0.357, 0.034],
          [u - 0.014, h + 0.098, 0.358, 0.046],
          [u - 0.074, h + 0.09, 0.371, 0.019],
          [u - 0.104, h + 0.04, 0.376, 0],
        ],
        '#5f30ba',
        6,
        0.54,
      )
      for (const s of [-1, 1]) {
        hose(
          [
            [u + 0.032 * s - 0.014, h + 0.024, 0.393, 0.004],
            [u + 0.032 * s, h + 0.017, 0.393, 0.004],
            [u + 0.032 * s + 0.014, h + 0.024, 0.393, 0.004],
          ],
          INK,
          4,
        )
        gem(u + s * 0.05, h + 0.004, 0.388, 0.014, 0.009, 0.006, '#ff9ec4', '#e066a2', 5)
      }
      star(u - 0.092, h + 0.038, 0.392, 0.021, '#ffe268', 4, 0.4)
    } else if (id === 2) {
      // Rosy pink petal creature with smiling face & golden-cream spoon tail
      for (let n = 0; n < 6; n++)
        gem(u + 0.058 * cos((n * PI) / 3), h + 0.049 * sin((n * PI) / 3), 0.345, 0.034, 0.036, 0.024, '#ffb8c8', '#d43678', 6)
      gem(u, h, 0.36, 0.054, 0.052, 0.029, '#ff92b6', '#ff5864')
      for (const s of [-1, 1]) {
        gem(u + s * 0.02, h + 0.005, 0.39, 0.007, 0.011, 0.006, INK, INK, 5)
        gem(u + s * 0.032, h - 0.01, 0.389, 0.011, 0.007, 0.005, '#ff6688', '#e03060', 5)
      }
      hose([[u - 0.058, h - 0.045, 0.39, 0.007], [u + 0.09, h + 0.031, 0.39, 0.007]], BRASS, 5)
      gem(u + 0.098, h + 0.043, 0.392, 0.021, 0.028, 0.007, '#fff9e4', BRASS, 6)
    } else decal(id === 3 ? 55 : 56, u, h, 0.388, 0.155)
  }
  // Folded reserve cartons sit inside the recessed base cubby, one tray pulled slightly forward
  const count = tonic ? 6 : 5,
    w = (len - 0.16) / count
  for (let i = 0; i < count; i++) {
    const u = (i - (count - 1) / 2) * w,
      d = i === 2 ? 0.346 : 0.297
    bar(u, 0.279, d - 0.143, w - 0.014, 0.197, 0.285, tonic ? '#bc7455' : '#ee859b')
    panel(u, 0.347, d, w - 0.014, 0.115, tonic ? '#fa9e5a' : '#ffa2b6', IVORY)
    panel(u, 0.36, d + 0.004, 0.145, 0.03, '#5a203e')
    panel(u, 0.223, d + 0.004, w - 0.013, 0.056, '#357577', '#75ba9c')
    decal(tonic ? 56 : 52, u, 0.257, d + 0.006, 0.136)
  }
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) panel(s * (len * 0.24 + k * 0.032), 0.093, 0.388, 0.016, 0.078, '#181331')
  bar(0, 0.102, 0.376, 0.268, 0.04, 0.048, BRASS, true)
  for (const s of [-1, 1]) gem(s * 0.134, 0.102, 0.388, 0.018, 0.024, 0.014, COPPER, BRASS, 5)
  star(-0.234, 0.095, 0.391, 0.04, '#ffe466', 4, 0.38)
  S.finish('Cold wall • ' + kind)
  C.finish('Cold wall prints • ' + kind)
}
// ---- Blueberry Current (Products #164; #163 and #165 retired): an alien gel snack, not a swim school -----------------------
// #164 gives the starting point: glossy cobalt lettering with teal waves, purple berry blobs, a coral tail and gold and violet
// swooshes. The swim-school line is gone. New packaging: stand-up squeeze pouches with an orange screw spout, a teal wave band
// and a window of cobalt gel with a lit berry blob. The mascot is Tangy, an orange jelly-bean alien (orange sits opposite the
// cobalt blue): two antennae, big eyes, a wide grin, little foot nubs. Stock on the gondola's middle shelf, Tangy and an easel
// card on the 1.2 m shelf above, at gondola local lz 0.1..0.9.
export const BC = {blue: '#1f3bd8', deep: '#0f2090', teal: '#16a6b8', purple: '#8a4cf0', org: '#ff8a2a', cream: '#fff6e0', gel: '#7fe8f0'}

function bcLogo(a, w, h) {
  a.fillStyle = BC.cream
  a.fillRect(0, 0, w, h)
  a.fillStyle = BC.org
  a.beginPath()
  a.ellipse(w * 0.86, h * 0.2, w * 0.1, h * 0.12, -0.5, 0, tau)
  a.fill() // coral-orange tail from #164
  bubble(a, 'Blueberry', [BC.blue, BC.blue, BC.blue, BC.purple, BC.blue, BC.blue, BC.blue, BC.blue, BC.blue], w, h * 0.52, 10)
  a.save()
  a.translate(0, h * 0.46)
  bubble(a, 'Current', [BC.blue, BC.teal, BC.teal, BC.teal, BC.teal, BC.teal, BC.teal], w, h * 0.52, 10)
  a.restore()
  a.fillStyle = BC.teal
  a.fillRect(w * 0.12, h * 0.93, w * 0.76, 5)
  a.fillStyle = '#ffc233'
  a.fillRect(w * 0.12, h * 0.93, w * 0.2, 5)
  a.fillStyle = BC.purple
  a.fillRect(w * 0.68, h * 0.93, w * 0.2, 5)
}

export function blueberry(F, B) {
  const {box, put, col, ball, beam, plate} = F
  const y = B + 0.865
  for (let i = 0; i < 4; i++) {
    const z = 0.12 + i * 0.17
    box(-0.04, y + 0.1, z, 0.07, 0.2, 0.15, BC.blue) // stand-up pouch
    box(-0.04, y + 0.012, z, 0.075, 0.024, 0.155, BC.deep)
    box(-0.04, y + 0.206, z, 0.075, 0.012, 0.155, '#cfd8ff') // sealed top
    col(-0.04, y + 0.212, z, 0.02, 0.032, BC.org)
    col(-0.04, y + 0.244, z, 0.024, 0.01, '#ffd9a8') // orange screw spout
    box(-0.0765, y + 0.05, z, 0.006, 0.075, 0.15, BC.teal) // wave band
    put('seed', -0.08, y + 0.135, z - 0.028, 0.006, 0.022, 0.02, BC.purple)
    put('seed', -0.08, y + 0.16, z + 0.03, 0.006, 0.015, 0.015, BC.purple)
    put('seed', -0.08, y + 0.115, z + 0.012, 0.008, 0.028, 0.034, BC.gel, 0, 0, 0, i === 1) // gel window: one lit berry blob per row
  }
  // Tangy the mascot on the 1.2 m shelf (peeking cheerily toward the chilled mascot)
  const my = B + 1.2 + 0.015,
    mz = 0.2
  put('seed', -0.05, my + 0.075, mz, 0.075, 0.075, 0.075, BC.org) // body
  put('seed', -0.05, my + 0.025, mz, 0.08, 0.03, 0.08, '#e06a10') // darker belly
  for (const s of [-1, 1]) {
    put('seed', -0.118, my + 0.095, mz + s * 0.032, 0.012, 0.026, 0.026, '#ffffff')
    put('seed', -0.126, my + 0.095, mz + s * 0.032, 0.006, 0.013, 0.013, '#1a1040') // eyes
    put('seed', -0.131, my + 0.103, mz + s * 0.032 - 0.004, 0.003, 0.005, 0.005, '#ffffff', 0, 0, 0, true) // bright eye catchlights
    put('seed', -0.122, my + 0.068, mz + s * 0.048, 0.006, 0.01, 0.014, '#ff6078') // coral blush cheeks
    beam([-0.05, my + 0.14, mz + s * 0.03], [-0.06, my + 0.185, mz + s * 0.055], 0.006, '#e06a10')
    ball(-0.06, my + 0.192, mz + s * 0.055, 0.015, 0.015, 0.015, '#d49eff', true, 'seed') // glowing lavender antenna tips
    put('seed', -0.1, my + 0.005, mz + s * 0.04, 0.03, 0.012, 0.03, '#e06a10') // foot nubs
  }
  put('seed', -0.125, my + 0.055, mz, 0.008, 0.012, 0.034, '#7a2a00') // grin
  // easel card with the new logo, standing on the same shelf
  box(0.0, B + 1.2 + 0.085, 0.62, 0.016, 0.17, 0.5, '#ffffff')
  plate('bc-logo', 512, 256, bcLogo, -0.0085, B + 1.2 + 0.085, 0.62, 0.34, 0.17)
  box(-0.07, B + 1.2 + 0.018, 0.62, 0.12, 0.01, 0.46, BC.blue) // easel foot
}

// ---- Valve Mist (Products #179): a potion bottle, the glass body and colours kept, a new drinking spout -------------------
// From Astra's Sewer Mermaid study: a wide oblate glass body that runs teal to lilac with small rising bubbles, and two
// curling iridescent fins at the shoulders. Dropped: the spray nozzle, the valve wheel and the Drainlight plinth and logo.
// New spout: a cork stopper with a bent glass sip tube that ends in a flared lip, so it drinks rather than sprays.
// Four bottles on a lit teal tray on top of the drinks bay (east half) with an ivory tag, drinks bay local lz 0.35..1.6.
function valveBottle(F, x, y, z, k = 1) {
  const {put, col, beam, ball} = F
  col(x, y + 0.002 * k, z, 0.122 * k, 0.018 * k, BRASS) // warm brass plinth collar
  col(x, y + 0.02 * k, z, 0.115 * k, 0.01 * k, COPPER)
  put('round', x, y + 0.075 * k, z, 0.115 * k, 0.04 * k, 0.115 * k, '#a98af0') // lilac belly
  put('round', x, y + 0.098 * k, z, 0.112 * k, 0.06 * k, 0.112 * k, '#53d8c6', 0, 0, 0, true) // teal upper body, softly lit
  put('dome', x, y + 0.122 * k, z, 0.095 * k, 0.055 * k, 0.095 * k, '#8ef3ff', 0, 0, 0, true) // luminous aqua dome glow
  put('dome', x, y + 0.12 * k, z, 0.075 * k, 0.03 * k, 0.075 * k, '#d4f1f2') // glass shoulder
  for (const [dz, dy, r] of [[-0.04, 0.06, 0.012], [0.02, 0.08, 0.008], [-0.01, 0.045, 0.006]])
    ball(x - 0.108 * k, y + dy * k, z + dz * k, r * k * 0.6, r * k, r * k, '#e8fbff', true, 'seed') // glowing bubbles
  col(x, y + 0.13 * k, z, 0.028 * k, 0.045 * k, '#cfeefa') // neck
  col(x, y + 0.172 * k, z, 0.034 * k, 0.014 * k, BRASS) // brass collar
  col(x, y + 0.185 * k, z, 0.026 * k, 0.03 * k, '#c89a62') // cork
  beam([x, y + 0.2 * k, z], [x, y + 0.25 * k, z], 0.008 * k, '#cfeefa')
  beam([x, y + 0.25 * k, z], [x - 0.055 * k, y + 0.27 * k, z], 0.008 * k, '#cfeefa') // bent sip tube
  put('post', x - 0.065 * k, y + 0.272 * k, z, 0.014 * k, 0.012 * k, 0.014 * k, '#d8c8ff', 0, 0, PI / 3) // flared lip
  for (const s of [-1, 1])
    put('stone', x, y + 0.148 * k, z + s * 0.095 * k, 0.014 * k, 0.05 * k, 0.04 * k, s > 0 ? '#cdb8ff' : '#b6f0ea', s * 0.7, 0, 0) // curling shoulder fins
}

export function valveMist(F, B) {
  const {box, put, sign} = F
  const y = B + 1.445
  box(-0.02, y + 0.006, 0.98, 0.54, 0.012, 1.5, '#9fe6ff', 0, 0, 0, true) // lit tray
  box(-0.02, y + 0.014, 0.98, 0.5, 0.008, 1.46, '#36ae97')
  for (const z of [0.24, 1.72]) for (const x of [-0.27, 0.23]) put('stone', x, y + 0.018, z, 0.018, 0.018, 0.018, BRASS)
  for (let i = 0; i < 4; i++) valveBottle(F, -0.03, y + 0.014, 0.4 + i * 0.3, 1)
  box(-0.1, y + 0.05, 1.6, 0.02, 0.1, 0.3, '#36ae97')
  sign('Valve Mist', -0.112, y + 0.05, 1.6, 0.28, 0.08, '#36ae97', W, '#fff1c4')
}

// ---- Prismmilk endcap (Products #42): four-drink carrier, blue purple orange pink with glowing bases, two columns ---
export function prismmilk(F, B) {
  const {box, put, sign, col, beam} = F
  const COL = ['#22d2ff', '#985cff', '#ff8c2e', '#ff4c9c'],
    w = 1.3,
    d = 0.6
  // Painted floor contact shadow & fluted brass-trimmed Pantry Row cabinet shell
  box(0.02, B + 0.003, 0, d + 0.16, 0.006, w + 0.16, '#221232')
  box(0.02, B + 0.05, 0, d, 0.1, w, '#4d203e')
  box(0.02, B + 2.0, 0, d, 0.1, w, '#6a2a46')
  for (const z of [-w / 2, w / 2]) {
    box(0.02, B + 1.0, z, d, 1.96, 0.055, '#642946')
    box(-0.265, B + 1.0, z, 0.042, 1.94, 0.062, COPPER)
    for (const y of [0.08, 0.62, 1.08, 1.53, 1.98]) box(-0.27, B + y, z, 0.075, 0.065, 0.068, BRASS)
  }
  box(d / 2, B + 1.0, 0, 0.04, 1.9, w, '#2d1634')
  // Softly lit recessed frosty-indigo & aqua back bands so the jewel flights gleam from Pantry Row
  box(d / 2 - 0.035, B + 0.62, 0, 0.012, 0.92, w - 0.12, '#244c92', 0, 0, 0, true)
  box(d / 2 - 0.035, B + 1.46, 0, 0.012, 0.86, w - 0.12, '#3f78cc', 0, 0, 0, true)
  const [X, Z] = F.P(0, 0),
    S = enamelShop(X, B, Z),
    C = coldCase(F, B)
  // Six-hue jewel palette across gradients: cyan, cobalt, violet, coral, amber, hot-pink
  const foot = ['#0b36c4', '#4810cc', '#e63b1c', '#d40b68']
  const mid = ['#1c8eff', '#7f40ff', '#ff7828', '#ff368e']
  const hi = ['#4ae8ff', '#bc82ff', '#ffbe3c', '#ff7cc0']
  const cap = ['#c0fbff', '#f0d6ff', '#fff2ad', '#ffd6ee']
  // Fluted center mullion & outer copper pilasters on the front face
  for (const mu of [-0.625, 0, 0.625]) {
    C.panel(mu, 1.02, 0.298, 0.042, 1.86, '#33183b', '#6c3456')
    C.panel(mu, 1.02, 0.302, 0.014, 1.84, '#9e4838', '#ffda78')
  }
  for (const side of [-1, 1])
    for (let t = 0; t < 4; t++) {
      const u = side * 0.307,
        y = 0.17 + t * 0.454
      // Frosty under-shelf light cove & deep aubergine shadow strip under each shelf lip
      C.panel(u, y + 0.43, 0.16, 0.58, 0.032, '#8af2ff', '#ffffff')
      C.panel(u, y - 0.032, 0.28, 0.59, 0.02, '#240e34', '#3c194a')
      C.bar(u, y, 0.082, 0.608, 0.042, 0.405, '#6b3c64')
      C.panel(u, y, 0.288, 0.604, 0.048, '#9d4434', '#ffda76')
      C.panel(u, y + 0.012, 0.29, 0.596, 0.018, '#ffd4a8', '#ffffff')
      C.bar(u, y + 0.039, 0.144, 0.585, 0.036, 0.216, '#b8e8f5')
      C.panel(u, y + 0.047, 0.254, 0.577, 0.049, '#6c7be8', ICE)
      // Iridescent faceted crystal carry handle arching over each 4-bottle flight with sparkling specular gems
      const arch = [
        [u - 0.281, y + 0.037, 0.142, 0.013],
        [u - 0.281, y + 0.348, 0.142, 0.013, '#e6a1fb'],
        [u - 0.262, y + 0.392, 0.142, 0.015, ICE],
        [u - 0.22, y + 0.412, 0.142, 0.014, '#ffcf6b'],
        [u, y + 0.416, 0.142, 0.014, '#8ef4ff'],
        [u + 0.224, y + 0.412, 0.142, 0.015, '#ffafdc'],
        [u + 0.263, y + 0.392, 0.142, 0.014, ICE],
        [u + 0.281, y + 0.348, 0.142, 0.014, '#b376ff'],
        [u + 0.281, y + 0.038, 0.142, 0.014, '#5fd8ef'],
      ]
      S.hose(arch, '#5fd8ef', 6)
      for (const [gu, gy, gc] of [
        [u - 0.276, y + 0.22, '#8ef8ff'],
        [u - 0.266, y + 0.372, '#ffd8f6'],
        [u - 0.16, y + 0.413, '#fff4b0'],
        [u - 0.05, y + 0.416, '#b8f8ff'],
        [u + 0.06, y + 0.416, '#f6d4ff'],
        [u + 0.17, y + 0.413, '#ffd8a8'],
        [u + 0.268, y + 0.372, '#b8f8ff'],
        [u + 0.276, y + 0.22, '#ffbae2'],
      ])
        S.gem(gu, gy, 0.158, 0.017, 0.014, 0.009, '#ffffff', gc, 5)
      for (let i = 0; i < 4; i++) {
        const p = u + (i - 1.5) * 0.134
        const cFoot = side > 0 && i === 2 ? '#e84840' : foot[i]
        const cMid = side > 0 && i === 0 ? '#2258f0' : mid[i]
        // Prismatic glowing base pool & front caustic reflection band
        C.lid(63, p, y + 0.059, 0.148, 0.134, 0.208, hi[i])
        C.panel(p, y + 0.073, 0.256, 0.132, 0.031, COL[i], cap[i])
        // Rear stocked depth bottle (reduced profile so flights read as richly filled)
        S.lathe(
          p,
          y + 0.048,
          -0.055,
          [[0, 0.048, cFoot], [0.13, 0.058, cMid], [0.21, 0.036, hi[i]], [0.265, 0.04, IVORY], [0.268, 0, '#ffffff']],
          6,
          1,
          0.08,
        )
        // Front hero jewel-faceted bottle with multi-stop gradient & stepped ribbed white screw cap
        S.lathe(
          p,
          y + 0.059,
          0.15,
          [
            [0, 0.052, cap[i]],
            [0.018, 0.063, cFoot],
            [0.065, 0.063, cMid],
            [0.14, 0.062, hi[i]],
            [0.186, 0.059, cap[i]],
            [0.22, 0.039, cap[i]],
            [0.239, 0.039, '#9e6888'],
            [0.244, 0.045, '#d4c6e4'],
            [0.256, 0.046, '#ffffff'],
            [0.266, 0.044, '#dce6f4'],
            [0.278, 0.046, ICE],
            [0.281, 0, '#ffffff'],
          ],
          10,
          1,
          0.26,
        )
        // Crisp white droplet medallion & shoulder specular sparkle ticks
        C.decal(44 + i, p - 0.01, y + 0.168, 0.221, 0.072, 0.088, -0.16)
        S.star(p - 0.037, y + 0.224, 0.198, 0.012, '#ffffff', 4, 0.24, 1.65)
        S.star(p + 0.028, y + 0.122, 0.206, 0.007, cap[i], 4, 0.35)
        S.gem(p, y + 0.406, 0.156, 0.032, 0.01, 0.007, '#ffffff', COL[i], 5)
      }
      // One legible price per flight instead of two adjacent names.
      C.decal(20, u + 0.059, y + 0.043, 0.295, 0.329, 0.075)
      // Upgraded 3-winged iridescent prism sprite splitting four bright rainbow beams across the tray
      const su = u - 0.235,
        sy = y + 0.054
      for (let i = 0; i < 4; i++)
        C.quad(
          [su, sy - 0.016, 0.282],
          [su + 0.085, y + 0.006 + i * 0.014, 0.282],
          [su + 0.085, y + 0.019 + i * 0.014, 0.282],
          [su, sy - 0.006, 0.282],
          COL[i],
          cap[i],
        )
      for (const [du, dy, wc, wr] of [
        [-0.034, 0.036, '#52e8ff', 0.042],
        [-0.046, 0.008, '#ff66b8', 0.036],
        [-0.012, 0.048, '#ffd854', 0.034],
      ])
        S.gem(su + du, sy + dy, 0.282, wr, wr * 0.68, 0.01, wc, ICE, 5)
      S.star(su, sy, 0.283, 0.058, BRASS, 4, 0.56)
      S.gem(su, sy, 0.29, 0.036, 0.03, 0.013, '#1e113c', '#7a3688', 7)
      for (const s of [-1, 1]) S.gem(su + s * 0.014, sy + 0.004, 0.304, 0.007, 0.011, 0.004, '#78fdff', '#ffffff', 5)
    }
  // Sculpted beveled PRISMMILK header crest with gold corner studs
  C.decal(40, 0, 2.25, 0.322, w, 0.306)
  for (const s of [-1, 1]) S.gem(s * 0.63, 2.25, 0.324, 0.036, 0.048, 0.018, '#ffe68a', COPPER, 6)
  S.finish('Prismmilk • graduated flights')
  C.finish('Prismmilk • drop marks')
  // Framed Prismmilk header (exact spelling preserved) on both north and south faces
  box(0, B + 2.25, 0, d + 0.02, 0.35, w + 0.06, '#154c5a')
  box(0, B + 2.44, 0, d + 0.04, 0.032, w + 0.09, BRASS)
  box(0, B + 2.06, 0, d + 0.04, 0.026, w + 0.09, COPPER)
  // Back face (C07): guests walking Pantry Row from the south met a blank maroon slab. Repeat the header and the four
  // flavour colours on the back panel (its face is at x d/2+.02) so the unit reads from both lanes.
  sign('Prismmilk', d / 2 + 0.03, B + 2.25, 0, w, 0.3, '#2d8f9a', W + PI, '#e9fbff')
  COL.forEach((c, i) => {
    const z = -0.39 + i * 0.26
    box(d / 2 + 0.03, B + 1.72, z, 0.012, 0.2, 0.2, c, 0, 0, 0, true)
    box(d / 2 + 0.03, B + 1.5, z, 0.012, 0.03, 0.2, '#fff1c4')
  })
}
