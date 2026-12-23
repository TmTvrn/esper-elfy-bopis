// Pantry Row's cookie bay: Quantum Cookies and Solarchew cartons, pastries and the sweet wall (#59-79).
import {sin, cos} from '../../core/scene-context.mjs'
import {PI, canvasMat, W, Y1, frame, enamelShop, ICE, COPPER, PLUM} from '../../merchandise/pack-printing.mjs'
import * as T from 'three'
import {cabinet} from './pantry-drinks-bay.mjs'
import quantumCarton from '../../../assets/logos/quantum-carton.png?inline'
import {tau} from '../../core/math.mjs'
import {colorTexture} from '../../core/textures.mjs'

// ---- Solarchew (Products #65; #66 retired): sugar-coated cubes with green gel centres and starry eyes --------------------
// The pack keeps the starry eyes, the sugar-coated cubes with green centres and a bitten cube, with
// a new sun and new packaging. Original take: the sun is a "cube sun", a tilted square of sugar-crystal gold with sugar-crystal
// rays instead of wavy flames, three pink star eyes and a wide grin; the pouch is sunrise gold with an indigo band and a round
// window that shows a bitten cube. Drawn inside bay2 beside Quantum Cookies: a lower-shelf row of pouches, one big pouch and a
// tray of loose cubes on the bay's top (kept below the header sign), local x -0.05..0.1, lz -1.7..0.7.
const SOL = {
  gold: '#ffc233',
  sun: '#ff8a1f',
  indigo: '#4b2a9a',
  pink: '#ff5f93',
  gel: '#a6f03a',
  sugar: '#fff6dd',
  star: '#ff2f7a',
  cream: '#fff0c8',
}

function cube(F, x, y, z, s, bitten = false) {
  const {box, put} = F
  if (!bitten) {
    box(x, y + s / 2, z, s, s, s, SOL.pink)
    for (const [a, b, c] of [[0.3, 0.5, 0.51], [-0.2, 0.51, -0.1], [0.1, -0.51, 0.3]])
      put('seed', x + a * s, y + s * (0.5 + b * 0.9), z + c * s * 0.9, s * 0.07, s * 0.07, s * 0.07, SOL.sugar)
    return
  }
  // bitten: an L of pink with the corner nearest the guest missing, lime gel showing in the bite
  box(x, y + s * 0.25, z, s, s * 0.5, s, SOL.pink)
  box(x + s * 0.25, y + s * 0.75, z, s * 0.5, s * 0.5, s, SOL.pink)
  box(x - s * 0.25, y + s * 0.75, z + s * 0.25, s * 0.5, s * 0.5, s * 0.5, SOL.pink)
  box(x - s * 0.2, y + s * 0.76, z - s * 0.25, s * 0.62, s * 0.5, s * 0.5, SOL.gel, 0, 0, 0, true)
  put('seed', x - s * 0.5, y + s * 0.9, z - s * 0.05, s * 0.07, s * 0.05, s * 0.07, SOL.sugar)
  put('seed', x - s * 0.1, y + s * 1.02, z + s * 0.35, s * 0.07, s * 0.07, s * 0.07, SOL.sugar)
}

// The PR/W gondola is art stock. Its faces have no generic boxes in the stock pass.
// u increases to the shopper's right, d out of the shelf towards the lane.
// Ticket values follow display-lab/floor/{post-stock,jarbar-feature}.js.
function biscuitInk(a) {
  const ink = '#331832',
    gold = '#ffc644',
    white = '#fff9da'
  function word(s, x, y, size, w, c, outline = '', font = 'sans-serif') {
    a.font = '900 ' + size + 'px ' + font
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    a.lineJoin = 'round'
    if (outline) {
      a.lineWidth = size * 0.11
      a.strokeStyle = outline
      a.strokeText(s, x, y, w)
    }
    a.fillStyle = c
    a.fillText(s, x, y, w)
  }
  function disc(x, y, r, c) {
    a.fillStyle = c
    a.beginPath()
    a.arc(x, y, r, 0, tau)
    a.fill()
  }
  function burst(x, y, r, c, n = 5) {
    a.fillStyle = c
    a.beginPath()
    for (let i = 0; i < n * 2; i++) {
      const rr = r * (i % 2 ? 0.45 : 1)
      a.lineTo(x + sin((i * PI) / n) * rr, y - cos((i * PI) / n) * rr)
    }
    a.closePath()
    a.fill()
  }
  function tile(i, draw) {
    a.save()
    a.translate((i % 4) * 128, Math.floor(i / 4) * 128)
    a.beginPath()
    a.rect(0, 0, 128, 128)
    a.clip()
    draw()
    a.restore()
  }
  // Preserve original inventory prices ($3, $2, $6) verbatim on gilded ivory price tickets.
  for (const [i, price] of ['3', '2', '6'].entries())
    tile(i, () => {
      a.fillStyle = '#c4691c'
      a.fillRect(0, 0, 128, 128)
      a.fillStyle = '#ffd876'
      a.fillRect(3, 3, 122, 122)
      a.fillStyle = white
      a.fillRect(7, 11, 114, 106)
      a.strokeStyle = '#e8b55d'
      a.lineWidth = 2.5
      a.strokeRect(10, 14, 108, 100)
      for (const x of [16, 112]) disc(x, 64, 4.5, '#b26a30')
      word('$' + price, 64, 67, 84, 86, ink)
    })
  tile(3, () => {
    a.fillStyle = '#fff'
    a.fillRect(0, 0, 128, 128)
  })
  // Solarchew's laughing cube sun and open lime gel pocket.
  tile(4, () => {
    for (let i = 0; i < 12; i++) {
      const t = (i * PI) / 6
      a.save()
      a.translate(64 + sin(t) * 44, 62 + cos(t) * 44)
      a.rotate(-t)
      a.fillStyle = '#fff387'
      a.fillRect(-4, -9, 8, 19)
      a.restore()
    }
    a.translate(64, 62)
    a.rotate(-0.2)
    a.fillStyle = '#fb6c0a'
    a.beginPath()
    a.roundRect(-34, -33, 68, 66, 12)
    a.fill()
    a.fillStyle = '#ffb318'
    a.beginPath()
    a.roundRect(-31, -30, 62, 58, 11)
    a.fill()
    for (const s of [-1, 0, 1]) {
      disc(s * 18, -10, 10, white)
      burst(s * 18, -10, 8, '#f30065')
    }
    a.fillStyle = '#9d063b'
    a.beginPath()
    a.arc(0, 3, 18, 0, PI)
    a.fill()
    disc(2, 15, 7, '#ff618e')
  })
  tile(5, () => {
    word('Solarchew', 64, 69, 87, 112, '#ee5326', '#280e62', 'serif')
    word('Solarchew', 64, 60, 85, 112, white, '#351263', 'serif')
  })
  tile(6, () => {
    disc(64, 64, 58, gold)
    disc(64, 64, 53, '#4f124c')
    a.rotate(-0.08)
    for (const [x, y, c] of [[50, 35, '#d80d4d'], [22, 50, '#ff3375']]) {
      a.fillStyle = c
      a.beginPath()
      a.roundRect(x, y, 51, 44, 9)
      a.fill()
      for (let i = 0; i < 32; i++) disc(x + 3 + ((i * 17) % 44), y + 4 + ((i * 13) % 35), 1.4, '#ffbcda')
    }
    disc(69, 82, 14, '#9ace18')
    disc(67, 79, 11, '#f0ff5f')
  })
  tile(7, () => word('Mintkind', 64, 65, 90, 116, 'white', '#006c65', '"Trebuchet MS",sans-serif'))
  tile(8, () => {
    const c = '#841b66'
    a.strokeStyle = '#d4944e'
    a.lineWidth = 3
    a.strokeRect(5, 5, 118, 118)
    disc(64, 56, 22, c)
    for (let i = -2; i <= 2; i++) {
      a.strokeStyle = c
      a.lineWidth = 6.5
      a.beginPath()
      a.moveTo(64, 56)
      a.bezierCurveTo(64 + i * 6, 88, 64 + i * 25, 68, 64 + i * 20, 109 - 7 * Math.abs(i))
      a.stroke()
    }
    for (const x of [39, 64, 89]) {
      disc(x, x === 64 ? 21 : 36, 8.5, c)
      disc(x, 52, 5.5, '#b83a8c')
    }
  })
  tile(9, () => {
    a.strokeStyle = '#c9893d'
    a.lineWidth = 3.5
    a.strokeRect(5, 5, 118, 118)
    word('Sapstone', 64, 43, 54, 110, ink, '', 'serif')
    word('Broth', 64, 89, 50, 98, ink, '', 'serif')
  })
  tile(10, () => word('Licoria', 64, 69, 92, 116, white, '#860b31', 'serif'))
  tile(11, () => {
    a.strokeStyle = '#e3a83d'
    a.lineWidth = 3
    a.strokeRect(4, 4, 120, 120)
    burst(28, 60, 25, '#f23828', 4)
    disc(28, 60, 6, gold)
    // The invented name from the brand notes. The supplier's own name stays off the tin.
    word('Cinderpip', 81, 66, 64, 80, gold, '#2c1018', 'serif')
  })
  tile(12, () => {
    word('Sugar', 64, 40, 63, 98, white, '#7c245c', 'serif')
    word('Comets', 64, 86, 62, 116, gold, '#551170', 'serif')
  })
  for (const [i, s] of ['ROOTKIND', 'SAPSTONE BROTH', 'MINTKIND'].entries())
    tile(i + 13, () => {
      word(s, 64, 70, 84, 114, '#2b0d24')
      word(s, 64, 65, 84, 114, white)
    })
}

// All folded surfaces, labels and cast sweets in a fixture share one indexed mesh.
// Separate batches for the open-window print and the translucent cloche.
export function pastry(F, B, depth = 1) {
  const pos = [],
    rgb = [],
    uv = [],
    idx = [],
    paints = new Map()
  function point([u, y, d], c, i, s, t) {
    if (!paints.has(c)) paints.set(c, new T.Color(c))
    const {r, g, b} = paints.get(c)
    pos.push(-d * depth, y, u)
    rgb.push(r, g, b)
    uv.push(((i % 4) + 0.02 + s * 0.96) / 4, 1 - (Math.floor(i / 4) + 0.02 + t * 0.96) / 4)
  }
  function quad(p, q, r, s, c, h = c, id = 3) {
    const k = pos.length / 3
    point(p, c, id, 0, 1)
    point(q, c, id, 1, 1)
    point(r, h, id, 1, 0)
    point(s, h, id, 0, 0)
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  function tri(p, q, r, c, h = c) {
    const k = pos.length / 3
    point(p, c, 3, 0.25, 0.25)
    point(q, c, 3, 0.75, 0.25)
    point(r, h, 3, 0.5, 0.75)
    idx.push(k, k + 1, k + 2)
  }
  function plate(u, y, d, w, h, c, hue = c, id = 3, t = 0) {
    const x = (w * cos(t)) / 2,
      z = (-w * sin(t)) / 2
    quad([u - x, y - h / 2, d - z], [u + x, y - h / 2, d + z], [u + x, y + h / 2, d + z], [u - x, y + h / 2, d - z], c, hue, id)
  }
  const bar = (u, y, d, w, h, l, c, lit = false) => F.box(-d * depth, B + y, -u, l * depth, h, w, c, 0, 0, 0, lit)
  function star(u, y, d, r, n = 5) {
    const p = i => [u + sin((i * PI) / n) * r * (i % 2 ? 0.46 : 1), y + cos((i * PI) / n) * r * (i % 2 ? 0.46 : 1), d]
    for (let i = 0; i < n * 2; i++) tri(p(i), p(i + 1), [u, y, d + 0.23 * r], i % 2 ? '#ffae0e' : '#fff26b', '#fffdda')
  }
  function relief(u, y, d, w, h, r, c, rim, n = 10) {
    const p = (i, s = 1) => [u + sin((i * tau) / n) * w * s, y + cos((i * tau) / n) * h * s, d + (1 - s) * r * 3]
    for (let i = 0; i < n; i++) {
      quad(p(i), p(i + 1), p(i + 1, 0.72), p(i, 0.72), rim, c)
      tri(p(i, 0.72), p(i + 1, 0.72), [u, y, d + r], c, c)
    }
  }
  // A swept, faceted coil. Its negative space is open all the way to the backing.
  function curl(u, y, d, r, k, turn = 0, broken = false, large = false) {
    const dark = ['#09527a', '#99073a', '#c9450e'][k]
    const base = ['#06d8c0', '#f61a68', '#ff9410'][k]
    const hi = ['#9afff4', '#ffa8ce', '#ffe66a'][k]
    const edge = broken && k === 0 ? '#f6b64c' : base
    const count = large ? 60 : 34,
      tube = r * 0.184
    const p = (x, v, z) => [u + x * cos(turn) - z * sin(turn), y + v, d + x * sin(turn) + z * cos(turn)]
    let last
    for (let i = 0; i <= count; i++) {
      const f = i / count,
        theta = (f - 1) * tau * 1.78 - 1.3,
        rad = (0.068 + 0.77 * f) * r
      const a = cos(theta),
        b = sin(theta),
        x = rad * a,
        v = rad * b
      const at = (side, depth) => p(x + tube * side * a, v + tube * side * b, tube * depth)
      const row = [at(-1, -0.52), at(-0.86, 0.44), at(-0.38, 0.86), at(0.32, 1.02), at(0.82, 0.64), at(1, -0.52)]
      if (last && !(broken && a > 0.46))
        for (let j = 0; j < 5; j++) {
          const c = [dark, base, base, hi, edge][j],
            h = [base, base, hi, edge, dark][j]
          quad(last[j], row[j], row[j + 1], last[j + 1], c, h)
        }
      if (!i || i === count || (broken && Math.abs(a - 0.46) < 0.14)) {
        const crumb = broken && Math.abs(a - 0.46) < 0.14
        for (let j = 1; j < 5; j++) tri(row[0], row[j], row[j + 1], crumb ? '#ffe396' : hi, crumb ? '#d67e26' : base)
      }
      if (i > count * 0.34 && i % (large ? 6 : 4) === 1 && (!broken || a < 0.46)) {
        const q = p(x, v, tube * 1.08)
        if (k === 1) relief(...q, r * 0.04, r * 0.1, r * 0.032, '#fff38c', '#e89b28', 4)
        else star(...q, r * (large ? 0.095 : 0.146))
      }
      last = row
    }
  }
  function finish(name, glass = false) {
    const g = new T.BufferGeometry()
    for (const [key, p, n] of [['position', pos, 3], ['color', rgb, 3], ['uv', uv, 2]])
      g.setAttribute(key, new T.Float32BufferAttribute(p, n))
    g.setIndex(idx)
    const m = glass
      ? new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: 0.155, depthWrite: false})
      : canvasMat('pastry', 512, 512, biscuitInk)
    m.vertexColors = true
    m.side = T.DoubleSide
    m.alphaTest = glass ? 0 : 0.3
    const o = new T.Mesh(g, m)
    o.name = name
    F.mesh(o, 0, B, 0)
  }
  return {plate, bar, quad, tri, star, relief, curl, finish}
}

// Batches all alpha-cut Quantum Cookies front faces into a single draw call.
function cartonBatch(F, B, print) {
  const pos = [],
    uv = [],
    idx = []
  function quad(p, q, r, s) {
    const k = pos.length / 3
    for (const [[u, y, d], [su, tv]] of [[p, [0, 0]], [q, [1, 0]], [r, [1, 1]], [s, [0, 1]]]) {
      pos.push(-d, y, u)
      uv.push(su, tv)
    }
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  function finish(name) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    const o = new T.Mesh(g, print)
    o.name = name
    F.mesh(o, 0, B, 0)
  }
  return {quad, finish}
}

// C2-r3 gondola carton (Astra Set 08; kept separate from the Set 07 cookie-shelf carton below). Use the approved alpha-cut lettering, creature and orbits unchanged.
// The foil follows the printed contour, with a recessed navy back and three coils.
export function gondolaCarton(F, P, print, u, y, d, width, turn) {
  const h = (width * 347) / 384,
    thick = width * 0.23
  const at = (x, v, z = 0) => [u + x * cos(turn) - z * sin(turn), y + v, d + x * sin(turn) + z * cos(turn)]
  const form = [
    [0.024, 0.91],
    [0, 0.82],
    [0, 0.711],
    [0.036, 0.565],
    [0.1, 0.427],
    [0.214, 0.281],
    [0.351, 0.101],
    [0.415, 0.036],
    [0.504, 0],
    [0.577, 0.007],
    [0.653, 0.053],
    [0.715, 0.144],
    [0.855, 0.332],
    [0.938, 0.48],
    [0.98, 0.598],
    [1, 0.747],
    [0.988, 0.826],
    [0.939, 0.903],
    [0.894, 0.931],
    [0.08, 1],
  ]
  const foil = ['#d8b9ff', '#ffeed4', '#8971e4', '#fed4f2', '#7ce7ff', '#fff6da']
  for (let i = 0; i < form.length; i++) {
    const side = (j, z) => {
      const [x, v] = form[j % form.length]
      return at((x - 0.5) * width, (1 - v) * h, z)
    }
    P.quad(side(i, 0), side(i + 1, 0), side(i + 1, -thick), side(i, -thick), foil[i % 6], foil[(i + 3) % 6])
    P.tri(side(i, -thick), side(i + 1, -thick), at(0, h * 0.45, -thick), '#12123e', '#433485')
  }
  const o = new T.Mesh(new T.PlaneGeometry(width, h), print)
  o.rotation.y = W - turn
  o.name = 'Quantum Cookies · C2-r3'
  F.mesh(o, -d, Y1 + y + h / 2, -u)
  for (const [x, v, r, k] of [[0.52, 0.164, 0.129, 0], [0.258, 0.53, 0.118, 1], [0.783, 0.53, 0.114, 2]]) {
    P.curl(...at((x - 0.5) * width, (1 - v) * h, -0.023 * width), r * width, k, turn)
  }
}

// C2-r3. Use the approved alpha-cut lettering, creature and orbits unchanged.
// The royal-blue/gold faceted foil follows the printed contour, with deep glowing window
// pockets behind the three open-spiral biscuit coils (zero flat opaque prints over spirals).
function carton(P, C, u, y, d, width, turn, mini = false) {
  const h = (width * 347) / 384,
    thick = width * 0.24
  const at = (x, v, z = 0) => [u + x * cos(turn) - z * sin(turn), y + v, d + x * sin(turn) + z * cos(turn)]
  const form = [
    [0.024, 0.91],
    [0, 0.82],
    [0, 0.711],
    [0.036, 0.565],
    [0.1, 0.427],
    [0.214, 0.281],
    [0.351, 0.101],
    [0.415, 0.036],
    [0.504, 0],
    [0.577, 0.007],
    [0.653, 0.053],
    [0.715, 0.144],
    [0.855, 0.332],
    [0.938, 0.48],
    [0.98, 0.598],
    [1, 0.747],
    [0.988, 0.826],
    [0.939, 0.903],
    [0.894, 0.931],
    [0.08, 1],
  ]
  const foil = ['#1d2e8f', '#ffd462', '#4758d8', '#fff4cf', '#6de9ff', '#a684f8']
  const rim = ['#ffbe38', '#5d74ff', '#fff5c4', '#3848b8', '#ffdd78', '#92d4ff']
  for (let i = 0; i < form.length; i++) {
    const side = (j, z, sc = 1) => {
      const [x, v] = form[j % form.length]
      return at((x - 0.5) * width * sc, (1 - v) * h, z)
    }
    // Front chamfered gold/royal-blue foil rim bevel + iridescent sidewall + recessed dark-cobalt back
    P.quad(side(i, 0), side(i + 1, 0), side(i + 1, -thick * 0.18, 1.015), side(i, -thick * 0.18, 1.015), rim[i % 6], rim[(i + 2) % 6])
    P.quad(
      side(i, -thick * 0.18, 1.015),
      side(i + 1, -thick * 0.18, 1.015),
      side(i + 1, -thick),
      side(i, -thick),
      foil[i % 6],
      foil[(i + 3) % 6],
    )
    P.tri(side(i, -thick), side(i + 1, -thick), at(0, h * 0.45, -thick), '#0d1240', '#2f287c')
  }
  C.quad(at(-width / 2, 0, 0.001), at(width / 2, 0, 0.001), at(width / 2, h, 0.001), at(-width / 2, h, 0.001))
  const glow = ['#136878', '#7a1348', '#8f3e12']
  const edge = ['#5ff8e8', '#ff72a8', '#ffc64f']
  for (const [x, v, r, k] of [[0.52, 0.164, 0.129, 0], [0.258, 0.53, 0.118, 1], [0.783, 0.53, 0.114, 2]]) {
    const cx = (x - 0.5) * width,
      cy = (1 - v) * h,
      rw = r * width
    // Recessed glowing window-well barrel strictly outside the open spiral, giving real 3-window depth
    const seg = mini ? 8 : 12
    for (let i = 0; i < seg; i++) {
      const a = (tau * i) / seg,
        b = (tau * (i + 1)) / seg,
        rr = rw * 1.08
      P.quad(
        at(cx + cos(a) * rr, cy + sin(a) * rr, -0.004),
        at(cx + cos(b) * rr, cy + sin(b) * rr, -0.004),
        at(cx + cos(b) * rr * 0.92, cy + sin(b) * rr * 0.92, -0.11 * width),
        at(cx + cos(a) * rr * 0.92, cy + sin(a) * rr * 0.92, -0.11 * width),
        edge[k],
        glow[k],
      )
    }
    P.curl(...at(cx, cy, -0.024 * width), rw, k, turn)
  }
}

function sweetWall(B) {
  // Shallow relief on the solid Loop partition, facing down the long axis of the lane.
  const F = frame(-40, 18.05, PI),
    P = pastry(F, B, 0.383)
  const {bar, plate, quad, star, relief, curl} = P
  const gold = '#ffb223',
    lemon = '#fff89a',
    blue = '#3dbfff',
    violet = '#5827aa'
  plate(0, 2.65, 0.024, 4.08, 5.29, '#512344', '#231443')
  function link(x, y, X, Y, d, r, c, h = c) {
    const a = Math.atan2(Y - y, X - x),
      v = r * sin(a),
      w = r * cos(a)
    quad([x - v, y + w, d], [X - v, Y + w, d], [X + v, Y - w, d], [x + v, y - w, d], c, h)
  }
  for (let i = 0; i < 36; i++) {
    const t = (tau * i) / 36,
      a = t + tau / 36
    const p = (r, o) => [sin(o) * r, 2.21 + cos(o) * r, r === 1.83 || r === 1.92 ? 0.048 : 0.033]
    quad(p(1.55, t), p(1.55, a), p(1.98, a), p(1.98, t), i % 2 ? '#b93f21' : '#ee7536', '#50204b')
    quad(p(1.83, t), p(1.83, a), p(1.92, a), p(1.92, t), '#a43f25', gold)
    if (i % 2 === 0) quad(p(1.91, t), p(1.91, a), p(2.02, a), p(2.02, t), gold, '#ffe07a')
  }
  relief(0, 2.07, 0.052, 1.65, 1.65, 0.024, '#ffba32', '#8f251a', 28)
  // Pearl spines, swept coral gills and blue crest behind a startled face.
  relief(-0.39, 4.29, 0.071, 0.53, 0.53, 0.068, '#9064ff', '#1784cb')
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = -0.16 + s * (0.91 + 0.2 * i),
        y = 4.96 - i * 0.31 - 0.13 * s
      link(-0.16 + s * 0.61, 3.71, x, y, 0.092, 0.032, '#f35273', lemon)
      relief(x, y, 0.11, 0.119, 0.119, 0.054, '#fff7ff', '#ff8871')
      link(-0.16 + s * 0.41, 3.72, x - 0.26 * s, y - 0.36, 0.094, 0.084, '#b421a0', '#ff705f')
    }
  }
  relief(-0.16, 3.81, 0.115, 1, 0.705, 0.115, blue, violet, 16)
  for (const s of [-1, 1]) {
    const x = -0.16 + s * 0.413,
      y = 3.91 + 0.091 * s
    relief(x, y, 0.212, 0.442, 0.481, 0.055, '#fff1cd', '#ff9b8e', 14)
    relief(x + 0.045, y - 0.109, 0.265, 0.244, 0.266, 0.035, '#361133', '#a33533')
    relief(x + 0.125, y + 0.003, 0.307, 0.075, 0.08, 0.014, '#fffef9', '#ffe9dd', 7)
  }
  relief(-0.138, 3.54, 0.236, 0.109, 0.15, 0.05, '#451248', '#ff4397')
  relief(-0.144, 3.47, 0.285, 0.061, 0.041, 0.012, '#ff6f95', '#d82c67')
  curl(0.075, 1.974, 0.186, 1.536, 0, 0, false, true)
  for (const s of [-1, 1]) {
    const x = s * 0.982,
      y = s === 1 ? 3.56 : 3.016
    link(s * 0.69, 3.66, s * 1.31, 3.67, 0.305, 0.129, violet, blue)
    link(s * 1.31, 3.67, x, y, 0.306, 0.126, blue, violet)
    relief(x, y, 0.31, 0.226, 0.159, 0.048, '#6fe7ff', violet)
    for (let i = -1; i <= 1; i++) {
      const v = x + 0.177 * i,
        w = y - 0.244 + 0.052 * i * s
      link(x + 0.072 * i, y, v, w, 0.35, 0.058, violet, blue)
      relief(v, w, 0.358, 0.073, 0.071, 0.024, '#a1fdff', blue, 6)
    }
  }
  for (const [x, y, r] of [[-0.05, 1.87, 0.135], [0.67, 2.54, 0.124], [0.83, 3.06, 0.19], [0.48, 0.53, 0.152]])
    star(x, y, 0.348, r)
  bar(0.295, 0.32, 0.146, 1.31, 0.639, 0.226, '#ac491f')
  plate(0.295, 0.32, 0.264, 1.31, 0.625, gold, lemon)
  plate(0.295, 0.32, 0.27, 1.135, 0.47, '#ffd248', '#832130')
  star(0.27, 0.26, 0.283, 0.247)
  for (const s of [-1, 1]) star(0.27 + s * 0.36, 0.18, 0.292, 0.103)
  P.finish('Quantum Cookies · runaway sugar stars')
}

export function bay2(F, B) {
  cabinet(F, B)
  const P = pastry(F, B),
    G = pastry(F, B),
    S = enamelShop(-23.6, B, 16.25)
  const {plate, bar, quad, tri, star, relief, curl} = P
  const {lathe, hose, gem} = S
  const gild = '#ffb238',
    cream = '#fff5cc',
    cherry = '#531b3c',
    aqua = '#42f5cb',
    sea = '#05797b',
    navy = '#14123e'
  const print = new T.MeshBasicMaterial({map: colorTexture(quantumCarton), side: T.DoubleSide, alphaTest: 0.38})
  const C = cartonBatch(F, B, print)
  const top = 1.445,
    mid = 0.865,
    base = 0.465
  function shade(u, y, d, w, l) {
    quad([u - w, y + 0.001, d + l], [u + w, y + 0.001, d + l], [u + w, y + 0.001, d - l], [u - w, y + 0.001, d - l], '#b56a4d', '#4a1d2e')
  }
  // Crisp gold-beveled low clear bay divider with brass stanchion and top rail.
  function divider(u, y) {
    G.quad([u, y, 0.272], [u, y, -0.175], [u, y + 0.095, -0.175], [u, y + 0.072, 0.272], aqua, ICE)
    bar(u, y + 0.037, 0.272, 0.008, 0.074, 0.009, gild)
    bar(u, y + 0.005, 0.264, 0.018, 0.01, 0.026, COPPER)
    quad(
      [u - 0.004, y + 0.072, 0.272],
      [u + 0.004, y + 0.072, 0.272],
      [u + 0.004, y + 0.095, -0.175],
      [u - 0.004, y + 0.095, -0.175],
      gild,
      cream,
    )
  }
  // Real brass-clipped price fin preserving original ticket values ($3, $2, $6).
  function ticket(u, y, i) {
    const d = y === top ? 0.368 : 0.309
    bar(u, y - 0.002, d - 0.018, 0.024, 0.014, 0.028, COPPER)
    bar(u, y - 0.018, d - 0.008, 0.128, 0.06, 0.018, '#9c431b')
    plate(u, y - 0.017, d + 0.002, 0.126, 0.056, gild, cream)
    plate(u, y - 0.016, d + 0.004, 0.114, 0.047, ICE, ICE, i)
  }
  function plaque(u, y, w, id, c) {
    bar(u, y, 0.284, w + 0.012, 0.082, 0.022, COPPER)
    bar(u, y, 0.288, w, 0.076, 0.02, c)
    plate(u, y, 0.299, w, 0.074, c, gild)
    plate(u, y, 0.301, w - 0.01, 0.069, c, c)
    plate(u, y, 0.302, w - 0.018, 0.067, ICE, ICE, id)
    for (const s of [-1, 1]) gem(u + s * (w / 2 - 0.014), y, 0.304, 0.007, 0.007, 0.005, cream, gild, 5)
  }
  bar(0, 0.15, 0, 3.6, 0.3, 0.6, PLUM)
  bar(0, 1, -0.27, 3.6, 2, 0.058, cherry)
  for (const s of [-1, 1]) {
    bar(s * 1.775, 0.9, 0, 0.05, 1.8, 0.6, PLUM)
    // Crisp gold corner trim stiles framing the cookie bay upright edges
    bar(s * 1.786, 0.9, 0.288, 0.026, 1.76, 0.028, gild)
  }
  // Inset brass-beveled stock drawer frames along the cookie bay lower plinth
  for (const du of [-1.24, -0.42, 0.42, 1.24]) {
    plate(du, 0.162, 0.306, 0.71, 0.198, '#421530', '#6e264a')
    plate(du, 0.162, 0.308, 0.67, 0.166, '#622142', '#3a1228')
    for (const sy of [-0.086, 0.086]) plate(du, 0.162 + sy, 0.309, 0.69, 0.011, COPPER, gild)
  }
  for (const y of [base, mid, 1.215, top]) {
    const f = y === top ? 0.33 : 0.27
    bar(0, y - (y === top ? 0.025 : 0.015), y === top ? 0 : 0.02, 3.5, y === top ? 0.05 : 0.03, y === top ? 0.66 : 0.5, '#ffd294')
    quad([-1.745, y + 0.0005, f], [1.745, y + 0.0005, f], [1.745, y + 0.0005, -0.231], [-1.745, y + 0.0005, -0.231], '#ffebc0', '#854048')
    // Deep recessed damson-cherry pocket behind stock with warm amber top-cove bounce
    plate(0, y + 0.174, -0.237, 3.492, 0.344, '#78233e', '#220d26')
    plate(0, y + 0.315, -0.235, 3.48, 0.055, '#d96c3b', '#4b1834')
    // Petrol-blue lacquer shelf lip with bright aqua highlight + crisp gold bottom bevel
    plate(0, y - 0.025, f + 0.028, 3.494, 0.054, '#07314c', '#25a4a4')
    plate(0, y - 0.002, f + 0.03, 3.494, 0.008, '#9cfce0')
    plate(0, y - 0.052, f + 0.029, 3.494, 0.009, '#b05420', gild)
    // Cast shelf shadow lip + warm under-shelf amber cove lights
    plate(0, y - 0.064, f + 0.018, 3.48, 0.018, '#2c1028', '#481b38')
    for (let i = -3; i <= 3; i++) {
      bar(i * 0.491, y - 0.048, f - 0.01, 0.34, 0.01, 0.028, '#ffbc58', true)
      plate(i * 0.491, y - 0.055, f + 0.019, 0.34, 0.011, '#ff983c', '#fff2b2')
    }
  }

  // Gleaming faceted glass cloche + tasting-dome bright spiral biscuit on a turned brass tray.
  function glass(u, y, d, r, h, cap, lean = 0) {
    const n = 14,
      profile = cap
        ? [[0, 1], [0.62, 1], [0.82, 0.88], [0.95, 0.54], [1, 0.14]]
        : [[0, 1], [0.48, 0.91], [0.92, 1]]
    const at = (i, j) => [
      u + lean * profile[j][0] + r * profile[j][1] * sin((tau * i) / n),
      y + h * profile[j][0],
      d + r * profile[j][1] * cos((tau * i) / n),
    ]
    for (let j = 1; j < profile.length; j++)
      for (let i = 0; i < n; i++) {
        G.quad(at(i, j - 1), at(i + 1, j - 1), at(i + 1, j), at(i, j), i % 3 ? '#1b2a68' : '#d8f6ff', ICE)
        if (i === 11 || i === 2) quad(at(i, j - 1), at(i + 0.07, j - 1), at(i + 0.07, j), at(i, j), '#b8e6ff', '#ffffff')
        if (cap && i === 13) quad(at(i, j - 1), at(i + 0.035, j - 1), at(i + 0.035, j), at(i, j), '#ffe4a8', cream)
      }
    if (cap)
      for (let i = 0; i < n; i++)
        quad(
          at(i, 0),
          at(i + 1, 0),
          [u + r * 0.94 * sin((tau * (i + 1)) / n), y + 0.006, d + r * 0.94 * cos((tau * (i + 1)) / n)],
          [u + r * 0.94 * sin((tau * i) / n), y + 0.006, d + r * 0.94 * cos((tau * i) / n)],
          '#8fd8ff',
          ICE,
        )
  }
  shade(-1.572, top, 0.099, 0.156, 0.15)
  lathe(
    -1.572,
    top,
    0.099,
    [
      [0, 0.138, '#42162e'],
      [0.014, 0.145, COPPER],
      [0.028, 0.142, gild],
      [0.039, 0.132, '#ffe488'],
      [0.044, 0.124, cream],
      [0.047, 0.098, '#e8c68c'],
      [0.048, 0, cream],
    ],
    14,
    1,
    0.22,
  )
  for (let i = 0; i < 6; i++) {
    const a = -PI * 0.55 + i * PI * 0.22
    gem(-1.572 + 0.138 * sin(a), top + 0.028, 0.099 + 0.138 * cos(a), 0.008, 0.008, 0.006, cream, COPPER, 5)
  }
  glass(-1.572, top + 0.046, 0.099, 0.126, 0.286, true)
  // Sculpted brass finial knob + beaded collar crowning the glass dome
  lathe(
    -1.572,
    top + 0.328,
    0.099,
    [
      [0, 0.028, COPPER],
      [0.01, 0.024, gild],
      [0.018, 0.014, '#ffe488'],
      [0.032, 0.024, gild],
      [0.046, 0.016, cream],
      [0.052, 0, '#ffffff'],
    ],
    8,
    1,
    0.24,
  )
  // Bright toasted golden-and-cobalt spiral biscuit with open spiral cutout + scattered crumbs & stars
  shade(-1.578, top + 0.048, 0.116, 0.078, 0.055)
  curl(-1.58, top + 0.146, 0.122, 0.104, 0, 0.34, true)
  for (let i = 0; i < 9; i++) {
    const isGold = i % 3 === 0
    gem(
      -1.536 + i * 0.008,
      top + 0.052 + 0.003 * (i % 3),
      0.132 + 0.042 * sin(i * 2.1),
      0.008,
      0.007,
      0.007,
      isGold ? '#ffd066' : aqua,
      isGold ? '#b8631a' : sea,
      5,
    )
  }
  star(-1.514, top + 0.07, 0.186, 0.016)
  star(-1.622, top + 0.062, 0.175, 0.012)

  // Three-window Quantum Cookies cartons (sharper royal-blue/gold packs + rear stock + companion mini cartons).
  carton(P, C, -1.195, top, 0.179, 0.435, 0.235)
  carton(P, C, -1.175, top, -0.042, 0.42, 0.125)
  carton(P, C, -0.785, top, 0.156, 0.405, 0.14)
  carton(P, C, -0.77, top, -0.045, 0.395, 0.11)
  // Companion miniature Quantum Cookies vendor cartons tucked beside the main stack
  carton(P, C, -0.515, top, 0.21, 0.195, 0.25, true)
  carton(P, C, -0.515, top, 0.01, 0.192, 0.14, true)
  for (const [u, w] of [[-1.195, 0.215], [-0.785, 0.202], [-0.515, 0.102]])
    shade(u, top, 0.112, w, 0.125)
  divider(-0.418, top)
  ticket(-1.544, top, 0)
  ticket(-1.085, top, 0)

  // Foil gussets, zip seams and star-eyed Solarchew packs.
  function pouch(u, y, d, h, col = '#ffaf14', band = '#542596', back = false) {
    const w = h * 0.325,
      f = d + h * 0.132,
      b = d - h * 0.12
    const at = (v, a, z) => [u + v * w, y + a * h, z]
    const a = at(-0.94, 0, f),
      j = at(0.94, 0, f),
      k = at(1, 0.9, f),
      l = at(-1, 0.9, f)
    quad(a, j, k, l, '#d86e14', col)
    quad(a, j, at(0.957, 0.31, f + 0.001), at(-0.957, 0.31, f + 0.001), navy, band)
    for (const s of [-1, 1]) {
      const v = at(s * 0.94, 0, f),
        m = at(s * 0.86, 0.52, b),
        n = at(s, 0.91, f)
      tri(v, m, n, band, col)
      tri(v, m, at(s * 0.96, 0, b), band)
      tri(m, n, at(s, 1, d), gild, col)
      tri(at(s * 0.94, 0.64, f + 0.002), at(s * 0.76, 0.75, f + 0.002), at(s, 0.9, f + 0.002), gild, cream)
    }
    quad(l, k, at(1, 1, d), at(-1, 1, d), col, cream)
    plate(u, y + h * 0.889, f + 0.003, 2 * w, h * 0.035, cream, gild)
    if (back) return
    for (const [v, size, id] of [[0.74, 0.342, 4], [0.469, 0.203, 5], [0.196, 0.345, 6]])
      plate(u, y + v * h, f + 0.004, id === 5 ? 1.96 * w : size * h, size * h, ICE, ICE, id)
    shade(u, y, d, w, h * 0.16)
  }
  for (const u of [-0.29, -0.035]) {
    pouch(u, top, -0.076, 0.353, gild, '#6622ad', true)
    pouch(u, top, 0.155, 0.371)
  }
  ticket(-0.195, top, 1)
  divider(0.105, top)
  // Sampler saucer with the open corner of a cube showing the lime centre.
  lathe(-0.175, top, 0.266, [[0, 0.048, gild], [0.01, 0.052, cream], [0.02, 0.06, cream], [0.022, 0, gild]], 8, 1, 0.14)
  cube(F, -0.266, B + top + 0.022, 0.175, 0.05, true)
  // Licoria sleeves with a leaning last tube and a four-armed shelf clerk.
  for (const u of [0.218, 0.406, 0.603]) {
    const d = u > 0.5 ? 0.104 : 0.167
    const t = u > 0.5 ? 0.052 : 0
    shade(u, top, d, 0.084, 0.082)
    for (const v of [0, 0.297])
      lathe(
        u + (v ? t : 0),
        top + v,
        d,
        [[0, 0.077, '#682542'], [0.012, 0.082, gild], [0.02, 0.082, ICE], [0.034, 0.078, '#abc8dc'], [0.035, 0, '#efb9a0']],
        10,
        1,
        0.18,
      )
    const coil = Array.from({length: 40}, (_, j) => [
      u + (j * t) / 39 + 0.048 * cos(j * 0.81),
      top + 0.038 + 0.0065 * j,
      d + 0.048 * sin(j * 0.81),
      0.014,
    ])
    hose(coil, '#ef0c48', 5)
    glass(u, top + 0.029, d, 0.079, 0.289, false, t)
    plate(u + t / 2, top + 0.171, d + 0.079, 0.159, 0.073, '#99112f', '#f5263f')
    plate(u + t / 2, top + 0.171, d + 0.08, 0.152, 0.068, ICE, ICE, 10)
  }
  ticket(0.41, top, 1)
  const lime = '#b4ed2e',
    pea = '#529a27'
  shade(0.866, top, 0.148, 0.075, 0.068)
  lathe(0.866, top + 0.021, 0.141, [[0, 0.041, navy], [0.033, 0.063, '#942caa'], [0.118, 0.034, '#ff9ae3'], [0.149, 0.018, lime]], 8)
  gem(0.856, top + 0.219, 0.148, 0.091, 0.083, 0.078, lime, pea)
  for (const s of [-1, 1]) {
    gem(0.864 + s * 0.035, top + 0.019, 0.158, 0.027, 0.019, 0.034, lime, pea, 6)
    gem(0.83 + s * 0.034, top + 0.231, 0.208, 0.022, 0.031, 0.014, navy, lime, 7)
    gem(0.82 + s * 0.034, top + 0.241, 0.222, 0.006, 0.006, 0.003, ICE, ICE, 5)
    hose([[0.856 + s * 0.042, top + 0.285, 0.148, 0.007], [0.856 + s * 0.068, top + 0.332, 0.152, 0.005]], lime, 4)
    gem(0.856 + s * 0.068, top + 0.338, 0.152, 0.012, 0.012, 0.01, cream, gild, 5)
    for (const j of [0, 1]) {
      const x = s === -1 ? 0.69 + j * 0.029 : 1.01 - j * 0.036,
        y = top + 0.099 + j * 0.118
      hose(
        [[0.856, top + 0.097 + j * 0.028, 0.14, 0.014], [0.864 + s * 0.086, top + 0.054 + j * 0.087, 0.176, 0.012], [x, y, 0.169, 0.012]],
        lime,
        5,
      )
      gem(x, y, 0.169, 0.021, 0.018, 0.018, lime, pea, 5)
    }
  }
  gem(0.821, top + 0.191, 0.217, 0.019, 0.008, 0.006, navy)
  // The three-portion violet tasting case and the small peeking creature.
  bar(1.37, top + 0.028, 0.041, 0.714, 0.055, 0.225, '#522591')
  plate(1.37, top + 0.028, 0.155, 0.708, 0.048, '#6a32b8', gild)
  for (let i = 0; i < 2; i++) {
    const u = 1.112 + i * 0.186
    bar(u, top + 0.072, 0.046, 0.18, 0.035, 0.199, '#2c164d')
    curl(u, top + 0.167, 0.057, 0.087, i)
  }
  bar(1.563, top + 0.174, 0.007, 0.293, 0.261, 0.041, '#432294')
  relief(1.563, top + 0.177, 0.03, 0.124, 0.127, 0.009, navy, '#b06dff', 14)
  curl(1.563, top + 0.177, 0.059, 0.112, 2)
  gem(1.555, top + 0.332, 0.049, 0.102, 0.069, 0.055, '#50d7ff', '#6843ca')
  for (const s of [-1, 1]) {
    gem(1.555 + s * 0.039, top + 0.337, 0.102, 0.034, 0.034, 0.015, cream, '#f9988b', 8)
    gem(1.555 + s * 0.037, top + 0.332, 0.117, 0.018, 0.021, 0.008, navy, navy, 6)
    for (let i = 0; i < 3; i++) {
      const x = 1.555 + s * (0.091 + 0.023 * i),
        y = top + 0.422 - 0.038 * i
      hose([[1.555 + s * 0.071, top + 0.343, 0.054, 0.015], [x, y, 0.051, 0.004]], '#ff4673', 4)
      gem(x, y, 0.05, 0.012, 0.012, 0.012, ICE, '#fc9097', 5)
    }
  }
  gem(1.555, top + 0.308, 0.108, 0.009, 0.014, 0.006, navy)
  ticket(1.361, top, 0)

  // Rootkind amber/copper spiced jars (cork & brass lids) and Sapstone Broth terracotta/amber jars.
  function jar(u, y, d, h, r, dip, rear = false) {
    const neck = dip ? 0.86 : 0.64
    const dark = dip ? '#5a181c' : '#782710',
      glass = dip ? '#b8421e' : '#df6e1a',
      glow = dip ? '#f28b30' : '#ffa834'
    const lid = dip ? '#ffb833' : '#c8844c',
      cork = dip ? '#c27d42' : '#d49b62'
    const shape = rear
      ? [[0, 0.86, glass], [0.73, 1, glass], [0.86, 0.62, glass], [1, 0.68, lid], [1, 0, lid]]
      : [
          [0, 0.84, dark],
          [0.07, 1, glass],
          [0.15, 1, cream],
          [0.64, 1, '#ffe4ab'],
          [0.68, 1, glow],
          [0.77, 0.94, glass],
          [0.82, neck, gild],
          [0.855, neck * 0.88, '#4f1f2f'],
          [0.885, neck * 1.08, COPPER],
          [0.935, neck * 1.08, lid],
          [0.975, neck * 0.96, cork],
          [1, neck * 0.88, cream],
          [1, 0, cork],
        ]
    lathe(
      u,
      y,
      d,
      shape.map(([f, t, c]) => [f * h, t * r, c]),
      rear ? 6 : 11,
      1,
      rear ? 0 : 0.18,
    )
    if (rear) return
    const t = -0.544
    plate(u + sin(t) * r, y + 0.398 * h, d + cos(t) * r, 1.42 * r, h * 0.458, ICE, ICE, dip ? 8 : 9, t)
    // Crisp glass shoulder specular glint + grounded shelf contact shadow
    plate(u - 0.18 * r, y + 0.72 * h, d + 0.98 * r, 0.016, 0.065 * h, cream, '#ffffff')
    shade(u, y, d, r * 1.06, r * 1.06)
  }
  for (let i = 0; i < 4; i++) {
    const u = -1.602 + 0.26 * i
    jar(u, mid, -0.112, 0.255, 0.101, true, true)
    jar(u, mid, 0.125, i === 0 ? 0.176 : 0.235, 0.113, true)
    jar(u, base, 0.128, 0.249, 0.109, false)
    jar(u, base, -0.107, 0.27, 0.097, false, true)
  }
  plaque(-1.317, 1.16, 0.627, 13, '#912542')
  plaque(-1.315, 0.802, 0.671, 14, '#7c3922')
  ticket(-1.226, mid, 2)
  ticket(-1.381, base, 2)
  divider(-0.659, mid)
  divider(-0.664, base)
  // Plentiful cluster of smaller Rootkind spiced jars on lower tier (2 front + 2 staggered rear)
  for (let i = 0; i < 2; i++) {
    jar(-0.52 + 0.205 * i, base, 0.145, 0.173, 0.09, true)
    jar(-0.55 + 0.205 * i, base, -0.048, 0.182, 0.086, true, true)
  }
  ticket(-0.496, base, 2)
  // Black Red Mill spice tins with brass knobs + reserve rear row for rich shelf mass
  for (let i = 0; i < 4; i++) {
    const u = -0.067 + i * 0.24
    bar(u, base + 0.108, -0.095, 0.208, 0.204, 0.185, '#1d1324')
    bar(u, base + 0.206, -0.095, 0.214, 0.014, 0.19, COPPER)
    bar(u, base + 0.108, 0.123, 0.217, 0.206, 0.208, '#27192a')
    plate(u, base + 0.108, 0.229, 0.214, 0.173, '#171122', '#482833')
    plate(u, base + 0.109, 0.231, 0.201, 0.107, ICE, ICE, 11)
    for (const y of [0.014, 0.203]) bar(u, base + y, 0.123, 0.222, 0.016, 0.214, gild)
    lathe(u, base + 0.211, 0.123, [[0, 0.038, COPPER], [0.018, 0.021, gild], [0.043, 0.036, '#ffd86b'], [0.052, 0, cream]], 8, 1, 0.2)
    shade(u, base, 0.123, 0.12, 0.115)
  }
  divider(0.792, base)
  // Lower-right smaller vendor cartons & foil chew pouches (2 rows deep)
  for (let i = 0; i < 4; i++) {
    const u = 0.921 + i * 0.226
    pouch(u, base, -0.078, 0.242, gild, '#6e26ad', true)
    if (i < 2) {
      // Warm gold-amber smaller vendor boxes matching lower-right shelf variety
      bar(u, base + 0.105, 0.124, 0.186, 0.208, 0.168, '#e89422')
      plate(u, base + 0.105, 0.21, 0.178, 0.196, '#c75e18', '#ffd458')
      plate(u, base + 0.155, 0.212, 0.146, 0.056, '#5c1c6e', '#8c2fa8')
      star(u, base + 0.086, 0.213, 0.042)
      shade(u, base, 0.124, 0.104, 0.095)
    } else pouch(u, base, 0.113, 0.25, ['#ffaf14', '#ed50a6'][i - 2], ['#542596', '#7d1e68'][i - 2])
  }
  ticket(1.167, base, 1)

  // Mintkind. The exposed end of the slide drawer contains a curling leaf sweet.
  bar(-0.151, mid + 0.018, 0.019, 0.944, 0.036, 0.43, '#82ead7', true)
  plate(-0.151, mid + 0.018, 0.236, 0.944, 0.036, '#1f8f85', '#c4fff2')
  const tin = '#009884'
  for (let i = 0; i < 3; i++) {
    const u = -0.451 + i * 0.302
    for (let j = 0; j < [3, 2, 4][i]; j++) {
      const y = mid + 0.038 + j * 0.052
      bar(u, y + 0.019, 0.001, 0.272, 0.037, 0.151, sea)
      bar(u, y + 0.043, 0.001, 0.274, 0.01, 0.154, '#d8ffda')
      plate(u, y + 0.021, 0.078, 0.169, 0.035, ICE, ICE, 7)
    }
  }
  const ey = mid + 0.112
  for (const [u, d, w, h, c] of [
    [-0.158, 0.181, 0.629, 0.155, '#d4e5d5'],
    [-0.158, 0.188, 0.604, 0.133, '#264553'],
    [-0.253, 0.191, 0.421, 0.155, '#fff5e8'],
    [-0.253, 0.199, 0.41, 0.143, tin],
  ]) {
    plate(u, ey, d, w - h, h, c, c)
    for (const s of [-1, 1]) relief(u + (s * (w - h)) / 2, ey, d, h / 2, h / 2, 0.005, c, c)
  }
  plate(-0.289, ey, 0.207, 0.284, 0.097, ICE, ICE, 7)
  gem(-0.114, ey, 0.211, 0.034, 0.034, 0.021, ICE, '#a6cbc1')
  gem(0.057, ey, 0.2, 0.051, 0.061, 0.014, '#bef053', '#349c37')
  hose(
    [
      [0.025, ey - 0.047, 0.217, 0.005],
      [0.04, ey - 0.006, 0.217, 0.005],
      [0.072, ey + 0.029, 0.217, 0.004],
      [0.083, ey + 0.011, 0.217, 0.004],
      [0.068, ey + 0.005, 0.217, 0.003],
    ],
    '#368e35',
    4,
  )
  plaque(-0.052, 1.162, 0.418, 15, sea)
  ticket(-0.262, mid, 1)
  divider(0.342, mid)
  // Mid-right colorful smaller vendor foil chew pouches (2 rows deep) + compact stacked vendor mint tins
  for (let i = 0; i < 4; i++) {
    const u = 0.457 + i * 0.177,
      pc = ['#ed50a6', '#52d6fc', gild, '#d85af0'][i]
    pouch(u, mid, -0.055, 0.228, pc, '#421d7a', true)
    pouch(u, mid, 0.142, 0.237, pc, ['#5a1d78', '#136b88', '#682494', '#4d1b80'][i])
  }
  ticket(0.716, mid, 1)
  divider(1.09, mid)
  // Smaller vendor wafer drums & stacked pastel/jewel pocket mint tins
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 1 + (i % 2); j++) {
      const u = 1.219 + 0.204 * i
      lathe(
        u,
        mid + j * 0.085,
        0.137,
        [
          [0, 0.087, navy],
          [0.009, 0.095, gild],
          [0.067, 0.094, ['#8d43c5', '#1ea696', '#e04882'][i]],
          [0.075, 0.098, '#ffe0fa'],
          [0.082, 0, '#c2279b'],
        ],
        10,
        1,
        0.16,
      )
      star(u, mid + j * 0.085 + 0.043, 0.235, 0.032)
      if (j === 0) {
        lathe(
          u,
          mid,
          -0.058,
          [[0, 0.082, navy], [0.01, 0.088, gild], [0.072, 0.088, ['#6e2fa8', '#147c78', '#b53068'][i]], [0.078, 0, '#f2b8ff']],
          8,
        )
        shade(u, mid, 0.137, 0.1, 0.098)
      }
    }
  // Upper-mid tier (y = 1.215): stacked vendor mint tins, foil chew flats & Sugar Comets paper boats
  for (let i = 0; i < 10; i++) {
    const u = -1.584 + 0.352 * i
    if (i === 4) continue
    if (i < 4 || i > 6) {
      for (let j = 0; j < 2; j++) {
        bar(u, 1.24 + j * 0.053, 0.104, 0.299, 0.047, 0.197, [sea, '#f8ad2d', '#af4186'][i % 3])
        bar(u, 1.264 + j * 0.053, 0.104, 0.304, 0.008, 0.202, cream)
      }
      plate(u, 1.294, 0.206, 0.182, 0.046, ICE, ICE, i < 4 ? 7 : 5)
    } else {
      for (let j = -2; j <= 2; j++) {
        const x = u + j * 0.063,
          y = 1.333 - 0.008 * (j % 2)
        hose([[u + j * 0.031, 1.231, 0.113, 0.007], [x, y, 0.086, 0.014]], gild, 5)
        gem(x, y, 0.086, 0.022, 0.028, 0.019, '#ff366c', '#aa104c', 6)
      }
      bar(u, 1.245, 0.08, 0.313, 0.06, 0.174, '#77216c')
      plate(u, 1.245, 0.168, 0.312, 0.012, gild, cream)
      plate(u, 1.246, 0.17, 0.208, 0.058, ICE, ICE, 12)
    }
  }

  // Warm gilded enamel fascia ("COOKIES, CHEWS, MINTS AND PANTRY"), crimped foil valance & tiny brass sconce lamps.
  bar(0, 2.037, -0.026, 3.57, 0.325, 0.1, '#33142d')
  bar(0, 2.212, 0.018, 3.62, 0.028, 0.125, COPPER)
  bar(0, 2.228, 0.044, 3.64, 0.022, 0.085, gild)
  bar(0, 1.874, 0.02, 3.6, 0.024, 0.105, COPPER)
  for (const s of [-1, 1]) {
    bar(1.762 * s, 1.91, -0.033, 0.048, 0.46, 0.081, cherry)
    bar(0, 2.037 + s * 0.156, 0.048, 3.58, 0.021, 0.058, gild)
    // Faceted honey-glass end jewels in stepped copper-gold bezels
    relief(s * 1.708, 2.04, 0.068, 0.094, 0.175, 0.022, COPPER, gild, 6)
    relief(s * 1.708, 2.04, 0.086, 0.078, 0.158, 0.048, '#fff4a6', '#ef7c0c', 6)
    star(s * 1.708, 2.04, 0.136, 0.056, 4)
  }
  F.plate(
    'cookie-marquee',
    1024,
    96,
    (a, w, h) => {
      const color = a.createLinearGradient(0, 0, 0, h)
      color.addColorStop(0, '#6e213c')
      color.addColorStop(0.55, '#2a0f24')
      color.addColorStop(1, '#4d1a29')
      a.fillStyle = color
      a.fillRect(0, 0, w, h)
      a.strokeStyle = 'rgba(255,204,96,.55)'
      a.lineWidth = 3
      a.strokeRect(4, 4, w - 8, h - 8)
      a.font = '900 71px sans-serif'
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      const title = 'COOKIES, CHEWS, MINTS AND PANTRY'
      a.fillStyle = '#a8521d'
      a.fillText(title, w / 2, 55, 994)
      a.shadowColor = '#ff9b3d'
      a.shadowBlur = 7
      a.fillStyle = '#fffce0'
      a.fillText(title, w / 2, 50, 994)
    },
    -0.052,
    B + 2.037,
    0,
    3.29,
    0.282,
  )
  // Warm under-valance amber glow strip lighting the top shelf below
  for (let i = -2; i <= 2; i++) bar(i * 0.64, 1.872, 0.088, 0.44, 0.014, 0.032, '#ffc864', true)
  // Crimped gilded foil scalloped valance with tiny brass bead drops
  for (let i = 0; i < 48; i++) {
    const u = (i - 23.5) * 0.071
    tri([u - 0.036, 1.889, 0.046], [u + 0.036, 1.889, 0.046], [u, 1.848, 0.078], i % 2 ? gild : '#e66828', cream)
    if (i % 2 === 0) gem(u, 1.848, 0.08, 0.007, 0.007, 0.006, cream, gild, 5)
  }
  // Four tiny turned brass sconce lamps mounted neatly along the gilded crown molding above the cookie bay
  for (const su of [-1.34, -0.45, 0.45, 1.34]) {
    gem(su, 2.232, 0.088, 0.026, 0.024, 0.018, gild, COPPER, 6)
    hose([[su, 2.232, 0.088, 0.011], [su, 2.312, 0.142, 0.009], [su, 2.295, 0.192, 0.008]], gild, 5)
    lathe(
      su,
      2.232,
      0.192,
      [[0, 0.048, gild], [0.012, 0.044, '#ffe492'], [0.046, 0.024, COPPER], [0.064, 0.014, gild], [0.07, 0, cream]],
      8,
      1,
      0.2,
    )
    gem(su, 2.228, 0.192, 0.021, 0.022, 0.021, '#fff9cc', '#ffae33', 6)
    star(su, 2.224, 0.218, 0.022, 4)
  }
  F.beam([-0.054, B + 2.41, 1.76], [-0.054, B + 2.41, -1.76], 0.018, gild)
  for (const s of [-1, 1]) bar(1.72 * s, 2.299, 0.052, 0.019, 0.227, 0.02, gild)
  for (let i = 0; i < 15; i++) {
    const x = (i - 7) * 0.229,
      c = [aqua, '#ff6824', cream][i % 3],
      p = [x - 0.019, 2.232, 0.105]
    tri([x - 0.084, 2.399, 0.063], [x, 2.399, 0.083], p, c, '#9f5346')
    tri([x, 2.399, 0.083], [x + 0.084, 2.399, 0.063], p, c, cream)
    bar(x - 0.074, 2.4, 0.072, 0.014, 0.044, 0.013, gild)
    bar(x + 0.074, 2.4, 0.072, 0.012, 0.038, 0.012, gild)
  }
  // The lintel limits the crown to 3.07 m above the finished floor.
  // Ribbed fabric and a narrow star conveyor stop short of the cross aisle.
  for (let j = 0; j < 6; j++) bar(-1.472 + j * 0.53, 3.052, 1.216, 0.033, 0.034, 0.033, '#552554')
  const rib = (u, i, drop = 0) => [u, 2.664 + 0.38 * sin((i * PI) / 8) - drop, 0.328 + i * 0.222]
  for (let j = 0; j < 7; j++) {
    const u = -1.48 + j * 0.53
    for (let i = 0; i < 8; i++) {
      quad(rib(u, i), rib(u + 0.53, i), rib(u + 0.53, i + 1), rib(u, i + 1), i % 2 ? '#562569' : '#331c58', '#813786')
      quad(rib(u, i, 0.033), rib(u + 0.034, i, 0.033), rib(u + 0.034, i + 1, 0.033), rib(u, i + 1, 0.033), '#993f9c', '#cf86e8')
    }
  }
  F.beam([-0.69, B + 2.737, 1.49], [-0.69, B + 2.737, -2.23], 0.022, gild)
  for (let i = 0; i < 6; i++) {
    const u = -1.386 + i * 0.671
    bar(u, 2.717, 0.69, 0.012, 0.346, 0.012, gild)
    lathe(u, 2.452, 0.69, [[0, 0.038, '#a23a21'], [0.052, 0.108, gild], [0.062, 0.112, '#fff0a8'], [0.068, 0, '#d65411']], 8, 1, 0.18)
    star(u, 2.56, 0.714, 0.09)
  }
  // Subtle warm floor light spill strictly local along the cookie bay kickplate, keeping the walkable aisle 100% clear.
  const bands = [[0.318, '#1d112b'], [0.435, '#45264c'], [0.68, '#b87c82'], [0.96, '#8d7298'], [1.34, '#6b618c'], [1.64, '#575275']]
  for (let i = 0; i < 7; i++) {
    const u = -1.78 + i * 0.503
    for (let j = 1; j < bands.length; j++) {
      const [d, c] = bands[j - 1],
        [e, h] = bands[j]
      const warm = i % 2 === 0 ? '#f6b384' : '#dc928c'
      quad([u, 0.002, d], [u + 0.49, 0.002, d], [u + 0.49, 0.002, e], [u, 0.002, e], j === 2 ? warm : c, j === 1 ? warm : h)
    }
  }
  G.finish('Pantry Row · glass cloche and shelf dividers', true)
  C.finish('Quantum Cookies · C2-r3 three-window cartons')
  P.finish('Pantry Row · labels, foil and crimped canopy')
  S.finish('Pantry Row · slide tins, amber bottles and pulled candy')
  sweetWall(B)
}
