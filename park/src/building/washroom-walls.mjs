// The outer walls of the washroom cubicles, on all three guest floors (atlas/pond.md, detail B: the pearl trail).
// You stand under the pond: scallop tiles up to 1.09 m, then stems, light and bubbles up to the water line. The bubbles
// are the pearl trail. It runs round every corner without a break, from the way in to the basins.
// Station is pink and aqua, Loop has brass reeds, and orchard roots hang through the water in the Attic.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {addStillModel} from '../core/place-model.mjs'

const LONG = 6,
  TALL = 2.56,
  PX = 190,
  BAND = 1.09
const LOOK = [
  {
    deep: '#235f86',
    mid: '#2fa7b4',
    sun: '#d2fff2',
    tile: ['#38a398', '#46b8aa', '#2f938b', '#5accba'],
    rim: '#8be0cc',
    stem: '#1d5f63',
    bloom: ['#ff8fb8', '#ffc3d6', '#e0588f'],
    metal: '#f0bd55',
    trim: '#54305e',
  },
  {
    deep: '#5a4684',
    mid: '#3aa39d',
    sun: '#fff0bd',
    tile: ['#35969c', '#d39c48', '#2c8791', '#45aaab'],
    rim: '#f4d68c',
    stem: '#b9812f',
    bloom: ['#ffc04d', '#ffe395', '#ee8a3a'],
    metal: '#f4c65f',
    trim: '#3b2458',
  },
  {
    deep: '#4a3f92',
    mid: '#8078d6',
    sun: '#efe4ff',
    tile: ['#7c6bc8', '#9480de', '#6a5ab4', '#4fa8b2'],
    rim: '#cdbcf6',
    stem: '#6b4632',
    bloom: ['#d6a8ff', '#f1dcff', '#9a6be0'],
    metal: '#f0bd55',
    trim: '#3a2450',
  },
]
/** Height of the pearl trail at u metres along a wall. It repeats after LONG metres, like the picture. */
const trail = u => 1.62 + 0.2 * sin((u * tau) / 3) + 0.09 * sin((u * tau) / LONG + 1)
const dice = n => {
  let s = n * 9301 + 49297
  return () => (s = (s * 9301 + 49297) % 233280) / 233280
}

function paint(c, L, l) {
  const W = LONG * PX,
    H = TALL * PX,
    r = dice(l + 3),
    X = u => u * PX,
    Y = y => H - y * PX
  const poly = (pts, fill) => {
    c.beginPath()
    pts.forEach(([u, y], i) => (i ? c.lineTo(X(u), Y(y)) : c.moveTo(X(u), Y(y))))
    c.closePath()
    c.fillStyle = fill
    c.fill()
  }
  // Anything that crosses the seam is drawn again on the other side, so the strip repeats.
  const wrap = (u, w, fn) => {
    fn(u)
    if (u - w < 0) fn(u + LONG)
    if (u + w > LONG) fn(u - LONG)
  }
  // Water in cut facets, dark at the tiles and bright under the surface.
  const nx = 16,
    ny = 5,
    P = []
  for (let j = 0; j <= ny; j++) {
    P[j] = []
    for (let i = 0; i < nx; i++)
      P[j][i] = [
        (LONG * (i + (j % 2) * 0.5 + (j && j < ny ? (r() - 0.5) * 0.5 : 0))) / nx,
        BAND - 0.05 + ((TALL - BAND + 0.05) * (j + (j && j < ny ? (r() - 0.5) * 0.45 : 0))) / ny,
      ]
    P[j][nx] = [P[j][0][0] + LONG, P[j][0][1]]
    P[j][-1] = [P[j][nx - 1][0] - LONG, P[j][nx - 1][1]]
  }
  const water = (y, k) => mix(mix(L.deep, L.mid, Math.min(1, (y - BAND) / 0.8)), L.sun, Math.max(0, (y - 1.7) / 1.1) * 0.62 + k)
  for (let j = 0; j < ny; j++)
    for (let i = -1; i < nx; i++) {
      const a = P[j][i],
        b = P[j][i + 1],
        d = P[j + 1][i],
        e = P[j + 1][i + 1],
        q =
          j % 2
            ? [[a, b, e], [a, e, d]]
            : [[a, b, d], [b, e, d]]
      for (const t of q) {
        const y = (t[0][1] + t[1][1] + t[2][1]) / 3,
          k = r() * 0.09 - 0.02
        poly(t, water(y, Math.max(0, k)))
      }
    }
  // Light from the surface.
  c.globalCompositeOperation = 'screen'
  for (let i = 0; i < 7; i++) {
    const u = (LONG * (i + r() * 0.6)) / 7,
      w = 0.14 + 0.2 * r()
    wrap(u, 1.2, u => {
      const g = c.createLinearGradient(0, Y(TALL), 0, Y(BAND + 0.2))
      g.addColorStop(0, L.sun + '55')
      g.addColorStop(1, L.sun + '00')
      poly([[u, TALL], [u + w, TALL], [u + w * 2 - 0.5, BAND], [u - 0.55, BAND]], g)
    })
  }
  c.globalCompositeOperation = 'source-over'
  // Stems rise from the tiles; in the Attic they are roots that come down.
  const leaf = (u, y, len, a, fill) => {
    const s = sin(a),
      k = cos(a)
    poly(
      [
        [u, y],
        [u + s * len * 0.4 - k * 0.045, y + k * len * 0.4 + s * 0.045],
        [u + s * len, y + k * len],
        [u + s * len * 0.4 + k * 0.045, y + k * len * 0.4 - s * 0.045],
      ],
      fill,
    )
  }
  for (let i = 0; i < 13; i++) {
    const u = (LONG * (i + 0.2 + 0.6 * r())) / 13,
      h = l === 2 ? 0.5 + 0.6 * r() : 0.75 + 0.5 * r(),
      bend = (r() - 0.5) * 0.26,
      w = 0.014 + 0.012 * r(),
      dark = mix(L.stem, L.deep, 0.35 * r()),
      n = 9
    wrap(u, 0.6, u => {
      const pt = k => {
        const t = k / n,
          y = l === 2 ? TALL - h * t : BAND - 0.02 + h * t
        return [u + bend * t * t + 0.03 * sin(t * 7 + i), y, w * (l === 2 ? 1.9 - 1.5 * t : 1.25 - 0.7 * t)]
      }
      const a = [],
        b = []
      for (let k = 0; k <= n; k++) {
        const [x, y, q] = pt(k)
        a.push([x - q, y])
        b.unshift([x + q, y])
      }
      poly([...a, ...b], dark)
      if (l === 2) {
        for (const k of [3, 5, 7]) {
          const [x, y] = pt(k)
          leaf(x, y, 0.16 + 0.08 * r(), PI + (k % 4 === 1 ? 0.9 : -0.9), dark)
        }
      } else {
        for (const k of [2, 4, 6])
          if ((i + k) % 3) {
            const [x, y] = pt(k)
            leaf(x, y, 0.24, (k % 4 ? -0.7 : 0.7) + bend, mix(L.stem, L.mid, 0.35))
          }
        const [x, y] = pt(n)
        if (l === 1) {
          poly(
            [
              [x - 0.03, y - 0.02],
              [x + 0.03, y - 0.02],
              [x + 0.034, y + 0.05],
              [x + 0.03, y + 0.2],
              [x, y + 0.24],
              [x - 0.03, y + 0.2],
              [x - 0.034, y + 0.05],
            ],
            i % 2 ? '#8a5426' : '#a8682c',
          )
          poly([[x - 0.03, y + 0.06], [x - 0.008, y + 0.06], [x - 0.01, y + 0.2], [x - 0.026, y + 0.18]], '#d79b4a')
        } else if (i % 3 === 0) {
          for (let k = -2; k <= 2; k++) leaf(x, y, 0.2 - 0.02 * Math.abs(k), k * 0.42, L.bloom[(k + 2) % 3])
          poly([[x - 0.03, y], [x, y + 0.05], [x + 0.03, y], [x, y - 0.03]], L.metal)
        }
      }
    })
  }
  // Pads and small boats from below, at the water line.
  for (let i = 0; i < 8; i++) {
    const u = (LONG * (i + 0.5 * r())) / 8,
      w = 0.24 + 0.16 * r()
    wrap(u, 0.5, u => {
      const y = TALL - 0.13 - 0.05 * r(),
        dk = mix(L.deep, '#1c6a52', 0.6)
      poly(
        [
          [u - w, y],
          [u - w * 0.8, y - 0.05],
          [u - 0.02, y - 0.075],
          [u + w * 0.8, y - 0.05],
          [u + w, y],
          [u + w * 0.8, y + 0.03],
          [u - w * 0.8, y + 0.03],
        ],
        dk,
      )
      poly(
        [[u - w, y], [u - w * 0.8, y - 0.05], [u - 0.02, y - 0.075], [u - 0.02, y - 0.055], [u - w * 0.78, y - 0.032]],
        mix(dk, L.sun, 0.5),
      )
      if (i % 3 === 1) {
        const v = u + 0.52
        poly([[v - 0.26, y + 0.03], [v - 0.2, y - 0.06], [v, y - 0.13], [v + 0.2, y - 0.06], [v + 0.26, y + 0.03]], L.bloom[2])
        poly([[v - 0.2, y - 0.06], [v, y - 0.13], [v + 0.02, y + 0.03], [v - 0.13, y + 0.03]], L.bloom[0])
        poly([[v - 0.02, y - 0.13], [v + 0.02, y - 0.13], [v + 0.02, y + 0.03], [v - 0.02, y + 0.03]], L.metal)
      }
    })
  }
  c.fillStyle = L.sun
  c.globalAlpha = 0.75
  for (let i = 0; i <= W; i += 3) {
    const u = i / PX
    c.fillRect(i, Y(TALL - 0.045 + 0.014 * sin((u * tau) / 0.75)), 3.4, 3.2)
  }
  c.globalAlpha = 1
  // Pearls, large and small, along the trail.
  const dot = (u, y, q, k = 1) =>
    wrap(u, 0.2, u => {
      const g = c.createRadialGradient(X(u) - q * PX * 0.35, Y(y) - q * PX * 0.4, 0, X(u), Y(y), q * PX)
      g.addColorStop(0, '#ffffff')
      g.addColorStop(0.45, mix('#fff1d2', L.bloom[1], 0.25))
      g.addColorStop(0.92, mix('#d9b98c', L.mid, 0.35))
      g.addColorStop(1, '#00000000')
      c.globalAlpha = k
      c.fillStyle = g
      c.beginPath()
      c.arc(X(u), Y(y), q * PX, 0, tau)
      c.fill()
      c.globalAlpha = 1
    })
  for (let i = 0; i < 60; i++) {
    const u = (LONG * i) / 60
    if (i % 3 === 0) continue
    dot(u, trail(u) + 0.05 * sin(i * 2.4), 0.012 + 0.011 * r())
  }
  for (let i = 0; i < 34; i++) dot(LONG * r(), BAND + 0.15 + 1.1 * r(), 0.006 + 0.008 * r(), 0.55)
  // The picture is laid in tiles: a thin joint every 20 cm.
  c.fillStyle = L.deep
  c.globalAlpha = 0.2
  for (let i = 0; i < LONG * 5; i++) c.fillRect(X(i / 5) - 0.7, 0, 1.4, Y(BAND))
  for (let y = BAND + 0.2; y < TALL; y += 0.2) c.fillRect(0, Y(y) - 0.7, W, 1.4)
  c.globalAlpha = 1
  // Scallop tiles. Each row covers the lower half of the one above, as shingles do.
  c.save()
  c.beginPath()
  c.rect(0, Y(BAND), W, H)
  c.clip()
  c.fillStyle = L.trim
  c.fillRect(0, Y(BAND), W, H)
  const w = 0.2,
    step = 0.1
  for (let k = 12; k >= 0; k--) {
    const y = BAND + 0.02 - k * step
    for (let i = -1; i <= LONG / w; i++) {
      const u = (i + (k % 2) * 0.5) * w + w / 2,
        c0 = L.tile[(((i + 30) % 30) * 7 + k * 5 + ((((i + 30) % 30) * k) % 3)) % 4],
        q = mix(c0, L.deep, Math.max(0, (0.42 - y) * 0.5))
      void q
      c.beginPath()
      c.arc(X(u), Y(y), w * PX * 0.485, 0, PI)
      c.lineTo(X(u - w * 0.485), Y(y + 0.012))
      c.lineTo(X(u + w * 0.485), Y(y + 0.012))
      c.closePath()
      const g = c.createLinearGradient(0, Y(y + 0.04), 0, Y(y - 0.1))
      g.addColorStop(0, mix(q, '#0b1830', 0.3))
      g.addColorStop(0.55, q)
      g.addColorStop(1, mix(q, L.rim, 0.38))
      c.fillStyle = g
      c.fill()
      c.strokeStyle = mix(L.trim, '#0b1830', 0.35)
      c.lineWidth = 2
      c.beginPath()
      c.arc(X(u), Y(y), w * PX * 0.485, 0.04, PI - 0.04)
      c.stroke()
      c.strokeStyle = L.rim + '99'
      c.lineWidth = 1.6
      c.beginPath()
      c.arc(X(u), Y(y), w * PX * 0.41, PI * 0.52, PI * 0.86)
      c.stroke()
    }
  }
  c.restore()
}

/** Outer faces worth painting: [left end, right end, height, u at the left], left and right as a guest sees them. */
function faces(l, room) {
  const P = ctx.P,
    [X, Z, W, D] = P.rooms[room].b,
    near = P.items.filter(
      i => i.l === l && i.solid && i.b[0] < X + W + 1 && i.b[0] + i.b[2] > X - 1 && i.b[1] < Z + D + 1 && i.b[1] + i.b[3] > Z - 1,
    ),
    out = []
  const mine = near.filter(
    i =>
      /stall|change|basins/.test(i.k) &&
      i.b[0] >= X - 0.1 &&
      i.b[0] + i.b[2] <= X + W + 0.1 &&
      i.b[1] >= Z - 0.1 &&
      i.b[1] + i.b[3] <= Z + D + 0.1,
  )
  const open = (x, z, me) =>
    x > X + 0.05 &&
    x < X + W - 0.05 &&
    z > Z + 0.05 &&
    z < Z + D - 0.05 &&
    !near.some(i => i !== me && x > i.b[0] - 0.02 && x < i.b[0] + i.b[2] + 0.02 && z > i.b[1] - 0.02 && z < i.b[1] + i.b[3] + 0.02)
  for (const i of mine) {
    const [x, z, w, d] = i.b
    if (i.k === 'basins') {
      // The basin side is fitted out already. This is its back.
      if (x > 0) out.push([[x, z - 0.004], [x + w, z - 0.004], 2.46, 0, 'back'])
      else out.push([[x + w, z + d + 0.004], [x, z + d + 0.004], 2.46, 0, 'back'])
      continue
    }
    let u = 0
    const h = i.k === 'change' ? 2.5 : 2.3
    for (const [a, b, nx, nz] of [[[x, z + d], [x, z], -1, 0], [[x, z], [x + w, z], 0, -1], [[x + w, z], [x + w, z + d], 1, 0]]) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
        seen = [0.2, 0.5, 0.8].filter(t => open(a[0] + (b[0] - a[0]) * t + nx * 0.42, a[1] + (b[1] - a[1]) * t + nz * 0.42, i)).length
      if (seen > 1) out.push([[a[0] + nx * 0.006, a[1] + nz * 0.006], [b[0] + nx * 0.006, b[1] + nz * 0.006], h, u, i.k])
      u += len
    }
    // The family room opens to the north.
    if (i.k === 'change') {
      const f = z + d + 0.012
      out.push([[x + w, f], [x, f], h, 0, 'door'])
      // On the ground floor the door stands open: wall on both sides of it, and the room behind is tiled too.
      if (l === '0') {
        out.push([[x + w, f], [x + 2.52, f], h, 0, 'jamb'], [[x + 1.48, f], [x, f], h, 2.32, 'jamb'])
        const a = x + 0.075,
          c = x + w - 0.075,
          s = z + 0.085,
          n = z + d - 0.1
        out.push(
          [[c, s], [a, s], 2.4, 1, 'wall'],
          [[a, s], [a, n], 2.4, 4.6, 'wall'],
          [[c, n], [c, s], 2.4, 2.4, 'wall'],
          [[a, n], [x + 1.46, n], 2.4, 0.4, 'inner'],
          [[x + 2.54, n], [c, n], 2.4, 3, 'inner'],
        )
      }
    }
  }
  return out
}

// Walls that belong to the way in: the riser at the end of the Pond and both sides of the screen before the baths.
function wayIn(l) {
  const out = [],
    P = ctx.P,
    at = (k, t) => P.items.find(i => i.l === l && i.k === k && (!t || i.tag === t)),
    r = at('riser', 'MEP1'),
    s = P.items.find(i => i.l === l && i.k === 'screen' && i.h === 3 && Math.abs(i.b[0] + 21.5) < 0.01)
  if (r) {
    const [x, z, w] = r.b
    out.push([[x, z - 0.012], [x + w, z - 0.012], 2.46, 0.4, 'end'])
  }
  if (s) {
    const [x, z, w, d] = s.b
    out.push([[x, z - 0.01], [x + w, z - 0.01], 2.56, 1.2, 'end'], [[x + w, z + d + 0.01], [x, z + d + 0.01], 2.56, 4.4, 'end'])
  }
  // Both sides of the short wall that screens the room from the walk.
  if (l === '0') out.push([[28.62, 11.895], [30.55, 11.895], 2.56, 2.2, 'end'], [[30.55, 12.025], [28.62, 12.025], 2.56, 0.9, 'end'])
  for (const k of ['WC', 'REED']) {
    const r = P.rooms[k + l],
      [x, z, w, d] = r.b
    if (r.off?.includes('back')) continue
    const f = k + l === 'WC1' ? 0.37 : 0.45
    out.push(
      [[x, z + d - 0.19], [x + w * f, z + d - 0.19], 2.56, 2.2, 'end'],
      [[x + w * f, z + d - 0.01], [x, z + d - 0.01], 2.56, 0.9, 'end'],
    )
  }
  return out
}

// The room's own walls where they show between the cubicles, and the wall the mirrors hang on. Positions are the faces of the walls behind.
function lining(l) {
  const out = [],
    west = (x, z0, z1, h, u) => out.push([[x, z0], [x, z1], h, u, 'wall']),
    east = (x, z0, z1, h, u) => out.push([[x, z1], [x, z0], h, u, 'wall'])
  west(26.7, 2.7, 3.86, 2.46, 1)
  west(26.7, 6.34, 8.16, 2.46, 3.4)
  east(35.3, 0.75, 3.86, 2.46, 2.6)
  east(35.3, 7.44, 8.9, 2.46, 5)
  out.push(
    [[33.8, 0.2], [35.28, 0.2], 1.02, 0.4, 'sill'],
    [[35.4, 9.112], [31.52, 9.112], 2.46, 2, 'sink'],
    [[-25.48, 47.438], [-21.52, 47.438], 2.46, 2, 'sink'],
  )
  if (l === '1') west(-26.12, 44.7, 48.96, 2.46, 1.2)
  if (l === '2') west(-26.3, 44.7, 47.4, 2.06, 1.2)
  return out
}

// A window seat fills the nook at the end of the Pond's first aisle: somewhere to wait, tie a boot or put a bag down.
function windowSeat(b, L, y0) {
  b.at(34.54, y0, 0.52, 0, () => {
    b.box(1.5, 0.1, 0.52, 0, 0.05, 0, {c: L.trim})
    b.box(1.52, 0.3, 0.56, 0, 0.25, 0, {c: [mix(L.trim, L.tile[2], 0.35), L.tile[0]], bevel: 0.03})
    b.box(1.56, 0.04, 0.6, 0, 0.415, 0, {c: L.metal, bevel: 0.01})
    for (const [x, w, c] of [[-0.38, 0.72, L.bloom[0]], [0.38, 0.72, L.tile[3]]]) {
      b.box(w, 0.12, 0.54, x, 0.49, 0, {c, bevel: 0.045})
      b.ball(0.022, x, 0.555, 0, {c: L.metal, s: [1, 0.5, 1]})
    }
    b.box(0.34, 0.3, 0.12, -0.5, 0.7, -0.17, {c: L.bloom[1], bevel: 0.05, rx: -0.16, rz: 0.08})
    b.box(0.3, 0.26, 0.11, -0.2, 0.68, -0.18, {c: L.tile[1], bevel: 0.045, rx: -0.2, rz: -0.1})
    for (let i = 0; i < 3; i++)
      b.box(0.3, 0.05, 0.2, 0.5, 0.58 + 0.052 * i, -0.04, {c: ['#fff6e0', L.bloom[1], L.tile[3]][i], bevel: 0.02, ry: 0.1 * i})
    // Two boots waiting for their owner.
    for (const x of [0.05, 0.21]) {
      b.box(0.11, 0.06, 0.24, x, 0.03, 0.36, {c: '#8a4a3a', bevel: 0.02})
      b.box(0.1, 0.16, 0.11, x, 0.13, 0.31, {c: '#b5654a', bevel: 0.025})
    }
  })
}

export function buildWashroomWalls() {
  if (typeof document === 'undefined') return
  for (const l of '012') {
    const L = LOOK[+l],
      y0 = ctx.P.levels[l] + 0.08,
      list = [...faces(l, 'WC' + l), ...faces(l, 'REED' + l), ...wayIn(l), ...lining(l)]
    if (!list.length) continue
    const cv = document.createElement('canvas')
    cv.width = LONG * PX
    cv.height = Math.round(TALL * PX)
    paint(cv.getContext('2d'), L, +l)
    const map = new T.CanvasTexture(cv)
    map.colorSpace = T.SRGBColorSpace
    map.wrapS = T.RepeatWrapping
    map.anisotropy = 8
    const pos = [],
      uv = [],
      nor = []
    addStillModel('washroom ' + l, 'wash' + l, b => {
      windowSeat(b, L, y0)
      for (const [a, c, h, u0, kind] of list) {
        const dx = c[0] - a[0],
          dz = c[1] - a[1],
          len = Math.hypot(dx, dz),
          n = [dz / len, -dx / len],
          U = u => (u0 + u) / LONG
        const q = [[a[0], 0, a[1], U(0), 0], [c[0], 0, c[1], U(len), 0], [c[0], h, c[1], U(len), h / TALL], [a[0], h, a[1], U(0), h / TALL]]
        const open = l === '0' && kind === 'door'
        if (!open)
          for (const k of [0, 1, 2, 0, 2, 3]) {
            const [x, y, z, s, t] = q[k]
            pos.push(x + n[0] * 0.004, y0 + y, -(z + n[1] * 0.004))
            uv.push(s, t)
            nor.push(n[0], 0, -n[1])
          }
        b.at((a[0] + c[0]) / 2, y0, (a[1] + c[1]) / 2, Math.atan2(n[0], -n[1]), () => {
          // Model space: the wall looks along -z and x runs to the guest's right.
          if (kind === 'sink') {
            b.box(len, 0.03, 0.03, 0, h - 0.02, -0.02, {c: L.metal})
            b.box(len - 0.12, 0.016, 0.018, 0, h - 0.045, -0.03, {c: mix(L.sun, '#ffffff', 0.25), glow: true})
            return
          }
          if (kind === 'sill') {
            b.box(len, 0.05, 0.16, 0, h + 0.02, -0.05, {c: L.trim, bevel: 0.012})
            b.box(len, 0.016, 0.17, 0, h + 0.05, -0.05, {c: L.metal})
            return
          }
          if (!open) {
            b.box(len + 0.05, 0.13, 0.05, 0, 0.065, -0.02, {c: L.trim})
            b.box(len + 0.06, 0.018, 0.062, 0, 0.137, -0.022, {c: L.metal})
            b.box(len + 0.05, 0.05, 0.04, 0, BAND + 0.01, -0.018, {c: L.metal, bevel: 0.01})
            b.box(len + 0.05, 0.018, 0.05, 0, BAND + 0.045, -0.018, {c: mix(L.metal, '#ffffff', 0.45)})
            b.box(len + 0.07, 0.075, 0.11, 0, h + 0.02, 0.01, {c: L.trim, bevel: 0.015})
            b.box(len + 0.08, 0.02, 0.125, 0, h + 0.066, 0.008, {c: L.metal})
            b.box(len - 0.12, 0.018, 0.02, 0, h - 0.03, -0.03, {c: mix(L.sun, '#ffffff', 0.25), glow: true})
            const q = kind === 'end' ? 0.095 : 0.034
            for (const s of [-1, 1]) {
              b.cyl(q, h, (s * len) / 2, h / 2, kind === 'end' ? 0.08 : -0.004, {c: [L.trim, mix(L.trim, L.tile[1], 0.4)], n: 8})
              b.ball(q > 0.05 ? 0.12 : 0.05, (s * len) / 2, h + (q > 0.05 ? 0.15 : 0.105), q > 0.05 ? 0.08 : 0, {c: L.metal})
            }
            // Every third pearl stands out of the wall and glows.
            for (let i = 0; i < len / 0.3 + 1; i++) {
              const u = i * 0.3 - (u0 % 0.3),
                x = u - len / 2
              if (u < 0.1 || u > len - 0.1) continue
              const y = trail((u0 + u) % LONG)
              b.ball(0.03 + 0.012 * sin(i * 1.7), x, y, -0.014, {c: i % 4 ? '#fff1d2' : L.bloom[1], glow: true})
            }
          }
          // A lotus lamp on each long wall.
          const k = Math.floor(len / 2.1)
          for (let i = 0; i < k; i++) {
            if (kind === 'back' || kind === 'door' || kind === 'jamb') break
            const x = len * ((i + 0.5) / k - 0.5),
              y = Math.min(h - 0.42, 2.02)
            b.box(0.09, 0.2, 0.05, x, y - 0.13, -0.03, {c: L.metal, bevel: 0.015})
            b.slab([[-0.16, -0.03], [0.16, -0.03], [0.1, -0.1], [-0.1, -0.1]], 0.09, x, y, -0.06, {c: L.metal})
            for (const p of [-2, 2, -1, 1, 0]) {
              const h = 0.34 - 0.045 * Math.abs(p)
              b.slab(
                [[0, 0], [0.062, h * 0.45], [0.03, h * 0.82], [0, h], [-0.03, h * 0.82], [-0.062, h * 0.45]],
                0.018,
                x + 0.045 * p,
                y - 0.035,
                -0.1 + 0.018 * Math.abs(p),
                {c: [L.bloom[2], L.bloom[Math.abs(p) === 1 ? 0 : 1]], glow: true, rz: -0.46 * p},
              )
            }
            b.ball(0.045, x, y - 0.005, -0.12, {c: '#fff0c4', glow: true})
          }
          if (kind === 'door') {
            // A wide sliding door, a long pull at every height, and who it is for.
            if (open) {
              for (const u of [0.42, -0.64]) b.box(0.09, 2.28, 0.16, u, 1.14, 0, {c: L.metal, bevel: 0.02})
              b.box(1.16, 0.1, 0.16, -0.11, 2.27, 0, {c: L.metal, bevel: 0.02})
              b.box(1.0, 0.22, 0.1, -0.11, 2.42, 0, {c: L.trim})
              b.box(0.94, 0.02, 0.03, -0.11, 2.2, -0.07, {c: mix(L.sun, '#ffffff', 0.25), glow: true})
            }
            b.at(open ? 0.98 : 0, 0, open ? -0.03 : 0, 0, () => {
              b.box(1.52, 2.3, 0.05, 0.1, 1.15, -0.03, {c: L.metal, bevel: 0.015})
              b.box(1.38, 2.16, 0.05, 0.1, 1.1, -0.055, {c: ['#6fa596', '#a8d6c4']})
              b.box(1.38, 0.24, 0.02, 0.1, 0.14, -0.085, {c: L.trim})
              b.box(2.5, 0.07, 0.07, open ? -0.42 : 0.5, 2.34, -0.06, {c: L.trim, bevel: 0.01})
              b.box(2.5, 0.02, 0.08, open ? -0.42 : 0.5, 2.385, -0.06, {c: L.metal})
              b.box(0.045, 1.1, 0.05, -0.44, 1.05, -0.12, {c: L.metal, bevel: 0.012})
              for (const y of [0.6, 1.5]) b.box(0.045, 0.045, 0.07, -0.44, y, -0.09, {c: L.metal})
              b.box(0.1, 0.035, 0.02, -0.44, 1.72, -0.09, {c: '#8bffb0', glow: true})
              for (const p of [-2, 2, -1, 1, 0]) {
                const k = 0.44 - 0.055 * Math.abs(p)
                b.slab(
                  [[0, 0], [0.08, k * 0.45], [0.04, k * 0.82], [0, k], [-0.04, k * 0.82], [-0.08, k * 0.45]],
                  0.014,
                  0.1 + 0.06 * p,
                  1.34,
                  -0.1 + 0.01 * Math.abs(p),
                  {c: [L.bloom[2], L.bloom[Math.abs(p) === 1 ? 0 : 1]], glow: true, rz: -0.46 * p},
                )
              }
            })
            b.box(1.1, 0.62, 0.04, -1.24, 1.68, -0.03, {c: L.metal, bevel: 0.012})
            b.box(1.02, 0.54, 0.02, -1.24, 1.68, -0.055, {c: L.trim})
            for (const [x, k, f] of [[-0.32, 1, 0], [0.02, 0.62, 0], [0.33, 0.86, 1]]) {
              const X = -1.24 + x,
                q = '#fff1d2'
              b.ball(0.085 * k ** 0.5, X, 1.5 + 0.27 * k, -0.07, {c: q, glow: true, s: [1, 0.92, 0.3]})
              b.slab(
                [[-0.1 * k, -0.02], [0.1 * k, -0.02], [0.055 * k, 0.2 * k], [-0.055 * k, 0.2 * k]],
                0.012,
                X,
                1.5,
                -0.07,
                {c: q, glow: true},
              )
              for (const s of [-1, 1]) {
                b.bar(
                  [[X + s * 0.03 * k, 1.5 + 0.33 * k, -0.07], [X + s * 0.075 * k, 1.5 + 0.42 * k, -0.07]],
                  0.009,
                  {c: q, glow: true, n: 4},
                )
                b.ball(0.016, X + s * 0.08 * k, 1.5 + 0.43 * k, -0.07, {c: L.bloom[0], glow: true})
              }
              if (f) b.ring(0.1, 0.012, X + 0.02, 1.52, -0.075, {c: L.bloom[1], glow: true, n: 16, m: 4})
            }
          }
          if (kind === 'back') {
            // A mirror low enough for everyone, hooks for coats and bags, and the cleaning card.
            b.slab(
              Array.from({length: 20}, (_, i) => [0.42 * cos((i * tau) / 20), 1.12 + 0.86 * sin((i * tau) / 20)]),
              0.05,
              0,
              0,
              -0.02,
              {c: L.metal},
            )
            b.slab(
              Array.from({length: 20}, (_, i) => [0.36 * cos((i * tau) / 20), 1.12 + 0.8 * sin((i * tau) / 20)]),
              0.012,
              0,
              0,
              -0.05,
              {c: ['#4d7f92', '#a9dbe0']},
            )
            b.slab([[-0.2, 0.72], [-0.12, 0.68], [0.2, 1.5], [0.12, 1.55]], 0.004, 0, 0, -0.058, {c: '#c9eef0'})
            b.slab([[-0.02, 0.62], [0.01, 0.62], [0.29, 1.32], [0.26, 1.35]], 0.004, 0, 0, -0.058, {c: '#c9eef0'})
            for (const s of [-1, 1])
              for (let i = 0; i < 3; i++) {
                const x = s * (0.8 + 0.3 * i),
                  y = i === 1 ? 1.12 : 1.5
                b.ball(0.04, x, y, -0.03, {c: L.metal, s: [1, 1, 0.5]})
                b.bar([[x, y, -0.03], [x, y - 0.03, -0.1], [x, y + 0.05, -0.13]], 0.012, {c: L.metal, n: 5})
                b.ball(0.02, x, y + 0.06, -0.13, {c: L.bloom[0]})
              }
            b.box(0.3, 0.4, 0.02, -len / 2 + 0.32, 1.62, -0.02, {c: L.metal, bevel: 0.008})
            b.box(0.25, 0.34, 0.01, -len / 2 + 0.32, 1.62, -0.036, {c: '#fff6e0'})
            for (let i = 0; i < 5; i++) {
              b.box(0.13, 0.014, 0.004, -len / 2 + 0.35, 1.72 - 0.05 * i, -0.043, {c: '#6b5a86'})
              b.box(0.03, 0.03, 0.004, -len / 2 + 0.24, 1.72 - 0.05 * i, -0.043, {c: i < 3 ? '#2fa58c' : '#c9bfdc'})
            }
          }
        })
      }
    })
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    const m = new T.Mesh(g, new T.MeshStandardMaterial({map, roughness: 0.34, metalness: 0.02, side: T.DoubleSide}))
    m.name = 'washroom walls ' + l
    m.userData.plan = true
    ctx.group('wash' + l).add(m)
  }
}
