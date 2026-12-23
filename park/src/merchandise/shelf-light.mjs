// Shelf light without a single lamp: a warm strip under every shelf edge, a pale back panel that is brightest just under
// it, and the small printed cards on the shelves. All of it carries its own light, one mesh per level and kind.
// Points are park metres. Quads drawn in the old plan follow their room (fill.mjs hands `follow` the mover).
import * as T from 'three'
import {ctx, V} from '../core/scene-context.mjs'

// Panel just under the strip, panel at the deck, strip. Each follows its land.
const tone = (hi, lo, strip) => ({hi, lo, strip})
const LAND = {
  star: tone('#fff1c9', '#9fd6cf', '#ffd27a'),
  ink: tone('#fff0dc', '#f0ab92', '#ffc98a'),
  goo: tone('#f2ffd0', '#a9d77e', '#e4ff8a'),
  collect: tone('#fff6d2', '#b9d9a8', '#ffe9a0'),
  dig: tone('#ffedc4', '#dea066', '#ffbd5c'),
  orchard: tone('#ffe9bd', '#d9a466', '#ffc56e'),
  tide: tone('#e8fffb', '#8fd3e0', '#c4fff4'),
  yard: tone('#fff0cc', '#ecac74', '#ffd07a'),
  midway: tone('#ffe6f2', '#d593d4', '#ffd9a0'),
  grin: tone('#f4ffd8', '#b9c98a', '#d6ff7a'),
  clock: tone('#f6ffe6', '#a8d8c2', '#ffe0a0'),
  market: tone('#fff1d0', '#f0b47c', '#ffd080'),
  cloud: tone('#fff0f6', '#efb3d0', '#ffc9dd'),
  paper: tone('#fff3d8', '#e8b890', '#ffd595'),
}
const OF = {
  S1: 'star',
  S2: 'ink',
  S3: 'goo',
  S4: 'collect',
  S5: 'dig',
  SD: 'dig',
  S6: 'orchard',
  S7: 'tide',
  S8: 'yard',
  G1: 'midway',
  GX: 'midway',
  R1: 'yard',
  R2: 'yard',
  R3: 'yard',
  L1: 'grin',
  L2: 'collect',
  L3: 'clock',
  L4: 'market',
  L5: 'collect',
  L6: 'collect',
  A1: 'clock',
  A2: 'cloud',
  A3: 'cloud',
  A3S: 'paper',
  A4: 'orchard',
  PR: 'market',
}
const toneOf = dept => LAND[OF[dept]] || LAND.market
// The Cloud Room and the Atelier are pale already: their shelves give half as much.
const soft = dept => (dept === 'A3' || dept === 'A1' ? 0.5 : 1)

const quads = [],
  cards = []

/** A back panel, brightest at the top. p: bottom left, bottom right, top right, top left. */
export function bay(level, p, dept) {
  const t = toneOf(dept),
    k = soft(dept)
  quads.push({level, p, own: ctx.own, plan: ctx.plan, rows: [[0, t.lo, 0.2 * k], [0.55, t.lo, 0.3 * k, t.hi], [1, t.hi, 0.62 * k]]})
}

/** The glowing strip itself. */
export function strip(level, p, dept) {
  const t = toneOf(dept),
    k = soft(dept)
  quads.push({level, p, own: ctx.own, plan: ctx.plan, rows: [[0, t.strip, 1.05 * k], [1, t.strip, 1.05 * k]]})
}

/** A printed card facing `ang` (three.js turn), its middle at x,y,z. lines: [[text,size share,colour]]. */
export function card(level, {x, y, z, ang, w, h}, lines, bg = '#fffaf0') {
  const r = [(Math.cos(ang) * w) / 2, (Math.sin(ang) * w) / 2]
  cards.push({
    level,
    own: ctx.own,
    plan: ctx.plan,
    lines,
    bg,
    aspect: w / h,
    p: [[x - r[0], y - h / 2, z - r[1]], [x + r[0], y - h / 2, z + r[1]], [x + r[0], y + h / 2, z + r[1]], [x - r[0], y + h / 2, z - r[1]]],
  })
}

/** The line's mark: an eight-point star in two rings, round a cut stone. */
function crest(a, x, y, r, colour, back) {
  const ring = (q, fill) => {
    a.beginPath()
    a.arc(x, y, r * q, 0, 7)
    a.fillStyle = fill
    a.fill()
  }
  const poly = (n, outer, inner, turn, fill) => {
    a.beginPath()
    for (let i = 0; i < n * 2; i++) {
      const t = turn + (i * Math.PI) / n,
        q = r * (i % 2 ? inner : outer)
      a[i ? 'lineTo' : 'moveTo'](x + q * Math.sin(t), y - q * Math.cos(t))
    }
    a.closePath()
    a.fillStyle = fill
    a.fill()
  }
  ring(1, colour)
  ring(0.86, back)
  ring(0.78, colour)
  ring(0.72, back)
  poly(8, 0.7, 0.32, 0, colour)
  ring(0.24, back)
  poly(4, 0.22, 0.08, 0, colour)
}

function lit(map) {
  const m = new T.MeshStandardMaterial({roughness: 0.95, vertexColors: true, side: T.DoubleSide, map})
  m.onBeforeCompile = s => {
    s.vertexShader =
      'attribute float glow;\nvarying float vGlow;\n' +
      s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvGlow=glow;')
    s.fragmentShader =
      'varying float vGlow;\n' +
      s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vGlow;',
      )
  }
  m.customProgramCacheKey = () => 'park-shelflight'
  return m
}

function mesh(name, level, pos, col, glow, uv, mat) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.setAttribute('glow', new T.Float32BufferAttribute(glow, 1))
  if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  const m = new T.Mesh(g, mat)
  m.name = name
  m.userData.settled = true
  m.userData.noClip = true
  m.userData.moving = true
  ctx.group('fit' + level).add(m)
  return pos.length / 9
}
const at = (p, u, v) => {
  const a = p[0].map((q, i) => q + (p[1][i] - q) * u),
    b = p[3].map((q, i) => q + (p[2][i] - q) * u)
  return a.map((q, i) => q + (b[i] - q) * v)
}

/** Build the meshes. move(list) takes the old-plan quads to where their rooms now stand. Returns triangles and calls. */
export function buildLight(move) {
  move([...quads, ...cards].filter(q => !q.plan))
  const out = {triangles: 0, calls: 0},
    c = new T.Color()
  const levels = [...new Set([...quads, ...cards].filter(q => !q.gone).map(q => q.level))]
  const plain = lit(null)
  for (const l of levels) {
    const pos = [],
      col = [],
      glow = []
    for (const q of quads) {
      if (q.level !== l || q.gone) continue
      for (let i = 0; i < q.rows.length - 1; i++) {
        const [v0, c0, g0] = q.rows[i],
          [v1, c1b, g1, c1m] = q.rows[i + 1],
          c1 = c1m || c1b
        const P = [[0, v0, c0, g0], [1, v0, c0, g0], [1, v1, c1, g1], [0, v1, c1, g1]]
        for (const k of [0, 1, 2, 0, 2, 3]) {
          const [u, v, cc, g] = P[k],
            w = at(q.p, u, v),
            three = V(...w)
          pos.push(three.x, three.y, three.z)
          c.set(cc)
          col.push(c.r, c.g, c.b)
          glow.push(g)
        }
      }
    }
    if (pos.length) {
      out.triangles += mesh('shelf light', l, pos, col, glow, null, plain)
      out.calls++
    }
  }
  if (cards.length) {
    // one sheet of pictures for every card; cards that read the same share a cell
    const size = 2048,
      CW = 512,
      CH = 160,
      cells = new Map(),
      cv = document.createElement('canvas')
    cv.width = size
    const keyOf = q => JSON.stringify([q.lines, q.bg, q.aspect.toFixed(1)])
    const tall = (cv.height = new Set(cards.map(keyOf)).size > (size / CW) * Math.floor(size / CH) ? 4096 : 2048)
    const a = cv.getContext('2d')
    for (const q of cards) {
      const key = keyOf(q)
      let cell = cells.get(key)
      if (!cell) {
        const n = cells.size,
          x = (n % (size / CW)) * CW,
          y = Math.floor(n / (size / CW)) * CH
        const w = Math.min(CW, CH * q.aspect),
          h = w / q.aspect
        cell = [x, y, w, h]
        cells.set(key, cell)
        a.fillStyle = q.bg
        a.fillRect(x, y, w, h)
        a.textAlign = 'center'
        a.textBaseline = 'middle'
        const total = q.lines.reduce((s, l) => s + l[1], 0)
        let top = y + (h * (1 - total)) / 2
        for (const [text, share, colour] of q.lines) {
          if (text === '*') {
            crest(a, x + w / 2, top + (h * share) / 2, Math.min(w, h * share) * 0.47, colour, q.bg)
            top += h * share
            continue
          }
          let px = Math.round(h * share * 0.86)
          a.font = `700 ${px}px system-ui,sans-serif`
          const wide = a.measureText(text).width
          if (wide > w * 0.92) {
            px = Math.floor((px * w * 0.92) / wide)
            a.font = `700 ${px}px system-ui,sans-serif`
          }
          a.fillStyle = colour
          a.fillText(text, x + w / 2, top + (h * share) / 2)
          top += h * share
        }
      }
      q.cell = cell
    }
    const map = new T.CanvasTexture(cv)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    const printed = lit(map)
    for (const l of levels) {
      const pos = [],
        col = [],
        glow = [],
        uv = []
      for (const q of cards) {
        if (q.level !== l || q.gone) continue
        const [x, y, w, h] = q.cell
        for (const k of [0, 1, 2, 0, 2, 3]) {
          const s = k === 1 || k === 2 ? 1 : 0,
            t = k > 1 ? 1 : 0,
            three = V(...q.p[k])
          pos.push(three.x, three.y, three.z)
          col.push(1, 1, 1)
          glow.push(0.3)
          uv.push((x + s * w) / size, 1 - (y + (1 - t) * h) / tall)
        }
      }
      if (pos.length) {
        out.triangles += mesh('shelf cards', l, pos, col, glow, uv, printed)
        out.calls++
      }
    }
  }
  quads.length = cards.length = 0
  return out
}
