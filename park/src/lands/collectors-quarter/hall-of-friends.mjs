// The Hall of Friends, between Sky Gate and the Spring: thirty-five square portraits of Steven's Save Sparky cast. Each bay belongs
// to a land and wears its wall color, metal and letters, so the hall is a guide as well: look at a portrait, press E, and the brass
// line on the floor leads to that friend. The star over a frame lights once you have said hello. The last frame is a mirror.
// The plan decides where the hall is (walls of kind 'gallery'); HANG decides who hangs where, left to right and top to bottom.
import * as T from 'three'
import {ctx, V} from '../../core/scene-context.mjs'
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {fit} from '../../style/walls.mjs'
import {skin} from '../../style/painted-surfaces.mjs'
import {SHEET, FACE} from '../../people/friend-portraits.mjs'
import {FIGURES} from '../../../assets/figures.bin.mjs'
import {board} from '../../style/signage.mjs'
import {voice} from '../../style/land-letters.mjs'
import {placeName} from '../../style/place-names.mjs'
import {cue} from '../../sound/index.mjs'
import {addTouchable} from '../../core/touchables.mjs'
import {LANDS} from '../../core/lands.mjs'
import {crest} from '../../style/walls/mouldings.mjs'
import {pal} from '../../style/walls/stamping.mjs'

const HANG = [
  [
    {
      title: ['cloud', '2'],
      cols: [
        [['puffpet', 0.43], ['vitreel', 0.43], ['crinkleton', 0.43]],
        [['lanterngrin', 0.72], [['trunkle', 0.31], ['bow_spectra', 0.31]]],
        [['nova_twinkle', 0.43], ['lullabane', 0.43], ['pluvia_grey', 0.43]],
      ],
    },
    {
      title: ['tide', '0'],
      cols: [
        [['polyp', 0.43], ['isolde_coldfire', 0.43], ['drainspout', 0.43]],
        [[['lagoon', 0.31], ['puddle', 0.31]], ['tidebauble', 0.72]],
        [['countess_driftbell', 0.5], ['brine', 0.5]],
      ],
    },
    {
      title: ['pipe', '0'],
      also: ['dig', '0'],
      cols: [[['geyser', 0.72], [['wrack', 0.34], ['plasmo', 0.34]]], [[['periscout', 0.34], ['vug', 0.34]], ['shardling', 0.62]]],
    },
  ],
  [
    {
      title: ['collect', '1'],
      cols: [
        [['chalkfiend', 0.42], ['drizzle_bead', 0.42]],
        [['boggleflop', 0.7], [['quillbreach', 0.3], ['orbitot', 0.3]]],
        [['dahl_ironbloom', 0.42], ['snorkmaw', 0.42]],
      ],
    },
    {
      title: ['collect', '1'],
      text: 'And you',
      cols: [
        [['buzzglow', 0.35], ['hush_behind', 0.35], ['scoreblaze', 0.35]],
        [['you', 0.7]],
        [['sporelight_drifter', 0.43], ['thornwail', 0.43]],
      ],
    },
  ],
]
const LAND = {
  tidebauble: 'tide',
  isolde_coldfire: 'tide',
  countess_driftbell: 'tide',
  drainspout: 'tide',
  brine: 'tide',
  polyp: 'tide',
  lagoon: 'tide',
  puddle: 'tide',
  geyser: 'pipe',
  wrack: 'pipe',
  plasmo: 'pipe',
  shardling: 'dig',
  periscout: 'dig',
  vug: 'dig',
  buzzglow: 'midway',
  scoreblaze: 'midway',
  boggleflop: 'collect',
  drizzle_bead: 'collect',
  dahl_ironbloom: 'collect',
  chalkfiend: 'collect',
  quillbreach: 'collect',
  snorkmaw: 'collect',
  orbitot: 'clock',
  hush_behind: 'grin',
  sporelight_drifter: 'orchard',
  thornwail: 'orchard',
}
const landOf = s => LAND[s] || 'cloud',
  FLOOR = {0: 'Station', G: 'the Grin', 1: 'Loop', 2: 'Attic'},
  NAME = Object.fromEntries(FIGURES.map(f => [f.slug, f.name]))
const SIDE = 0.045,
  TOP = 0.045,
  FOOT = 0.08,
  GAP = 0.05,
  MID = 1.6,
  Z = -0.095 // frame bars, the gap between frames, the middle line
const MIRROR = 2.03 // the mirror is this much taller than wide
const tall = (s, p) => (s === 'you' ? p * MIRROR : p) + TOP + FOOT,
  wide = p => p + 2 * SIDE

// who hangs where in a bay: [slug, x, y (middle of the picture), size]
function lay({cols}) {
  const W = cols.map(col =>
      Math.max(...col.map(q => (Array.isArray(q[0]) ? q.reduce((a, [, p]) => a + wide(p) + GAP, -GAP) : wide(q[1])))),
    ),
    gap = cols.length > 2 ? GAP : 0.2,
    out = []
  let x = -W.reduce((a, w) => a + w + gap, -gap) / 2
  cols.forEach((col, i) => {
    const rows = col.map(q => (Array.isArray(q[0]) ? q : [q])),
      H = rows.map(r => Math.max(...r.map(([s, p]) => tall(s, p))))
    let y = MID + H.reduce((a, h) => a + h + GAP, -GAP) / 2
    rows.forEach((r, j) => {
      let u = x + W[i] / 2 - r.reduce((a, [, p]) => a + wide(p) + GAP, -GAP) / 2
      for (const [s, p] of r) {
        out.push([s, u + wide(p) / 2, y - TOP - (tall(s, p) - TOP - FOOT) / 2, p])
        u += wide(p) + GAP
      }
      y -= H[j] + GAP
    })
    x += W[i] + gap
  })
  return out
}
// the cloth behind the frames, bottom and top, under the lamp
const CLOTH = {
  tide: ['#0f4552', '#27868e'],
  cloud: ['#6a4783', '#b88ac8'],
  pipe: ['#1a4f41', '#3b9276'],
  dig: ['#7e4327', '#c98444'],
  collect: ['#28603f', '#6fae5b'],
  you: ['#661c38', '#b84766'],
}
const METAL = {grin: ['#c98ad6', '#5a2f73'], dig: ['#c98a52', '#6d4226']}

function frame(b, s, x, y, p) {
  const k = landOf(s),
    [m, d] = METAL[k] || LANDS[k].metal,
    you = s === 'you',
    h = you ? p * MIRROR : p,
    w = wide(p),
    yt = y + h / 2 + TOP / 2,
    yb = y - h / 2 - FOOT / 2,
    long = k === 'dig' ? 0.05 : 0,
    big = p > 0.55
  b.box(w + long, TOP, 0.08, x, yt, Z, {c: [d, m]})
  b.box(w + long, FOOT, 0.085, x, yb, Z, {c: [d, m]})
  for (const q of [-1, 1]) {
    b.box(SIDE, h, 0.08, x + (q * (p + SIDE)) / 2, y, Z, {c: [mix(m, d, 0.35), m]})
    b.box(0.01, h, 0.02, x + q * (p / 2 - 0.004), y, Z - 0.032, {c: d})
  }
  b.box(p, 0.01, 0.02, x, y + h / 2 - 0.004, Z - 0.032, {c: d})
  if (you) {
    for (const q of [-1, 1]) {
      b.bar(
        [
          [x + q * w * 0.5, yt - 0.06, Z - 0.03],
          [x + q * w * 0.62, yt + 0.02, Z - 0.03],
          [x + q * w * 0.5, yt + 0.11, Z - 0.03],
          [x + q * w * 0.3, yt + 0.05, Z - 0.03],
        ],
        0.022,
        {c: m, sides: 4},
      )
    }
    crest(b, pal('collect'), x, yt + 0.09, Z - 0.02, 0.11)
    return
  }
  for (const q of [-1, 1])
    for (const [Y, up] of [[yt, 1], [yb, 0]]) {
      const X = x + (q * (p + SIDE)) / 2,
        F = Z - 0.045
      if (k === 'tide') b.ball(big ? 0.04 : 0.028, X, Y, F, {c: LANDS.tide.pop, gem: true, s: [1, 1.25, 0.6]})
      else if (k === 'cloud')
        b.ball(big ? 0.062 : 0.046, X + q * 0.012, Y + (up ? 0.012 : -0.012), F + 0.02, {c: LANDS.cloud.seat[0], s: [1.15, 0.9, 0.7]})
      else if (k === 'pipe') {
        b.cyl(big ? 0.05 : 0.036, 0.05, X, Y, F, {c: m, rx: PI / 2, n: 8})
        b.cyl(big ? 0.028 : 0.02, 0.06, X, Y, F, {c: LANDS.pipe.glow, rx: PI / 2, n: 6})
      } else if (k === 'dig') b.box(0.075, 0.03, 0.03, X + q * 0.012, Y, F, {c: LANDS.dig.metal[0], rz: 0.6 * q * (up ? 1 : -1)})
      else if (k === 'midway') b.ball(0.026, X, Y, F, {c: up ? LANDS.midway.pop : LANDS.midway.glow, gem: true, glow: true})
      else if (k === 'orchard')
        b.slab(
          [[0, -0.05], [0.036, 0.01], [0, 0.075], [-0.036, 0.01]],
          0.016,
          X,
          Y,
          F,
          {c: LANDS.orchard.leaf[up ? 1 : 0], rz: -q * (up ? 0.8 : 2.3)},
        )
      else if (k === 'grin') {
        if (up)
          b.slab([[-0.03, 0], [0.03, 0], [0.045 * q, 0.12]], 0.03, X, Y, F + 0.02, {c: d})
      } else if (k === 'clock') b.cyl(0.04, 0.03, X, Y, F, {c: m, rx: PI / 2, n: 8})
      else b.box(0.056, 0.056, 0.024, X, Y, F, {c: LANDS.collect.seat[0], rz: PI / 4})
    }
  if (big) crest(b, pal(k), x, yt + 0.06, Z - 0.03, 0.085)
}

// one bay: cloth in the land's own color, the frames, and a brass lamp with its light turned to the wall
function bay(q, W) {
  return b => {
    const [k] = q.title,
      parts = q.also
        ? [[k, -W / 4, W / 2 - 0.03], [q.also[0], W / 4, W / 2 - 0.03]]
        : [[k, 0, W]]
    for (const [land, x, w] of parts) {
      const c = CLOTH[q.text ? 'you' : land]
      b.box(w - 0.06, 1.98, 0.02, x, 1.585, -0.043, {c})
      for (const s of [-1, 1]) b.box(0.022, 1.98, 0.03, x + s * (w / 2 - 0.03), 1.585, -0.05, {c: LANDS[land].metal[0]})
      for (const y of [0.595, 2.575, 2.835]) b.box(w - 0.04, 0.022, 0.03, x, y, -0.05, {c: LANDS[land].metal[0]})
      const L = Math.min(w - 0.5, 1.5)
      b.box(L, 0.045, 0.075, x, 2.515, -0.21, {c: ['#8d6a34', '#e2b25c']})
      b.box(L - 0.06, 0.012, 0.05, x, 2.489, -0.2, {c: '#fff0c4', glow: true})
      for (const s of [-1, 1])
        b.bar(
          [[x + s * L * 0.34, 2.6, -0.05], [x + s * L * 0.34, 2.6, -0.17], [x + s * L * 0.34, 2.54, -0.21]],
          0.011,
          {c: '#e2b25c', smooth: false},
        )
    }
    for (const [s, x, y, p] of lay(q)) frame(b, s, x, y, p)
  }
}
const STAR = (() => {
  const P = [],
    at = i => {
      const a = PI / 2 + (i * PI) / 5,
        r = i & 1 ? 0.017 : 0.036
      return [r * cos(a), r * sin(a), 0]
    }
  for (let i = 0; i < 10; i++) P.push(0, 0, 0.012, ...at(i), ...at(i + 1))
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3))
  g.computeVertexNormals()
  return g
})()

// where to stand to say hello: a step and a bit in front of the figure the plan placed
function home(slug) {
  const p = ctx.P.props.findLast(q => q[0] === 'fig_' + slug || q[0].startsWith(`fig_${slug}_`))
  return p ? {l: p[1], x: p[2] + 1.25 * sin(p[4]), z: p[3] - 1.25 * cos(p[4])} : slug === 'snorkmaw' ? {l: '1', x: 0.95, z: 73.1} : null
}

// a light brass arch from wall to wall carries the name of the hall, once for each way in
function arch([w, e]) {
  const z = Math.max(e.a[1], e.b[1]) - 0.12,
    x0 = w.a[0],
    x1 = e.a[0],
    R = (x1 - x0) / 2,
    y = ctx.P.levels[w.level]
  fit(
    'hall arch',
    b => {
      const c = {c: '#d9a94e'},
        up = (k, h, d) =>
          Array.from({length: 13}, (_, i) => {
            const u = i / 6 - 1
            return [u * (R - k), h + (1 - u * u) * d, 0]
          })
      b.bar(up(0, 3.34, 0.88), 0.05, c)
      b.bar(up(0.12, 3.2, 0.12), 0.03, c)
      for (let i = 1; i < 12; i++) {
        const u = i / 6 - 1
        b.bar([[u * R, 3.34 + (1 - u * u) * 0.88, 0], [u * (R - 0.12), 3.2 + (1 - u * u) * 0.12, 0]], 0.014, c)
      }
      for (const q of [-1, 1]) {
        b.box(0.2, 0.2, 0.3, q * (R - 0.05), 3.3, 0, {c: '#8d5a2b'})
        b.ball(0.07, q * (R - 0.05), 3.47, 0, {c: '#ffe3a3', glow: true})
      }
      for (const s of [0, PI]) b.at(0, 0, 0, s, () => crest(b, pal('collect'), 0, 4.3, -0.07, 0.2))
    },
    'collect',
    w.level,
    (x0 + x1) / 2,
    y,
    z,
    0,
  )
  // the record rack of the Listening Room turns its back on this passage
  board({
    key: 'listening|back',
    level: w.level,
    x: -7.885,
    y: y + 1.3,
    z: 71.7,
    ang: PI / 2,
    p: {x: 0, y: 0, z: -0.012, w: 0.9, h: 1.2},
    bg: '#c94b63',
    px: 560,
    draw: (g, X, Y, letters) => {
      const r = X * 0.37,
        cx = X / 2,
        cy = Y * 0.4
      for (const [k, c] of [
        [1, '#1f1626'],
        [0.94, '#33253d'],
        [0.9, '#1f1626'],
        [0.78, '#33253d'],
        [0.75, '#1f1626'],
        [0.6, '#33253d'],
        [0.57, '#1f1626'],
        [0.36, '#ffd27a'],
        [0.31, '#5fbf9d'],
        [0.05, '#1f1626'],
      ]) {
        g.fillStyle = c
        g.beginPath()
        g.arc(cx, cy, r * k, 0, tau)
        g.fill()
      }
      g.fillStyle = '#fff0cf'
      g.beginPath()
      g.moveTo(cx + r * 0.75, cy - r * 1.02)
      g.lineTo(cx + r * 0.9, cy - r * 0.95)
      g.lineTo(cx + r * 0.36, cy + r * 0.62)
      g.lineTo(cx + r * 0.24, cy + r * 0.55)
      g.fill()
      const v = voice('collect', 'Listening Room')
      letters(g, 'Listening', X / 2, Y * 0.77, Y * 0.115, X * 0.86, '#fff0cf', '#7a1f3a', '#c94b63', 'center', v)
      letters(g, 'Room', X / 2, Y * 0.9, Y * 0.115, X * 0.86, '#fff0cf', '#7a1f3a', '#c94b63', 'center', v)
    },
  })
}

export function buildHallOfFriends() {
  const walls = (ctx.P.walls || []).filter(q => q.kind === 'gallery'),
    hung = []
  if (!walls.length) return
  arch(walls)
  walls.forEach((w, i) => {
    const [ax, az] = w.a,
      [bx, bz] = w.b,
      L = Math.hypot(bx - ax, bz - az),
      ux = (bx - ax) / L,
      uz = (bz - az) / L,
      ang = Math.atan2(uz, ux),
      n = HANG[i].length,
      W = L / n,
      y = ctx.P.levels[w.level] + 0.05
    HANG[i].forEach((q, j) => {
      const u = W * (j + 0.5),
        x = ax + ux * u,
        z = az + uz * u,
        w0 = W - 0.37
      fit('gallery|' + i + j, bay(q, w0), w.land, w.level, x, y, z, ang)
      const heads = q.also
        ? [[q.title, -w0 / 4, w0 / 2 - 0.12], [q.also, w0 / 4, w0 / 2 - 0.12]]
        : [[q.title, 0, w0 - 0.3]]
      for (const [[k, l], hx, hw] of heads) {
        const text = q.text || placeName(k, l),
          v = voice(k, text),
          bg = mix(LANDS[k].wall[0], '#05060a', 0.5)
        board({
          key: 'friends|' + text,
          level: w.level,
          x,
          y,
          z,
          ang,
          p: {x: hx, y: 2.705, z: -0.052, w: hw, h: 0.19},
          bg,
          px: 420,
          draw: (g, X, Y, letters) =>
            letters(
              g,
              v ? v.say(text) : text,
              X / 2,
              Y / 2,
              Y * (v && !v.up ? 0.56 : 0.5),
              X * 0.94,
              '#fff0cf',
              mix(LANDS[k].metal[0], bg, 0.35),
              bg,
              'center',
              v,
            ),
        })
      }
      for (const [s, px, py, p] of lay(q)) {
        const you = s === 'you',
          h = you ? p * MIRROR : p
        hung.push({
          slug: s,
          name: you ? 'The mirror' : NAME[s],
          land: landOf(s),
          level: w.level,
          ang,
          p,
          h,
          x: x + px * cos(ang),
          z: z + px * sin(ang),
          y: y + py,
          nx: sin(ang),
          nz: -cos(ang),
        })
        board({
          key: 'plate|' + s,
          level: w.level,
          x,
          y,
          z,
          ang,
          p: {x: px, y: py - h / 2 - FOOT / 2 - 0.002, z: Z - 0.045, w: Math.min(p + 0.02, 0.5), h: 0.052},
          bg: '#e6bd6a',
          px: 900,
          draw: (g, X, Y) => {
            g.fillStyle = '#f7dc9a'
            g.fillRect(0, 0, X, Y * 0.3)
            g.strokeStyle = '#8a5a22'
            g.lineWidth = Y * 0.07
            g.strokeRect(Y * 0.09, Y * 0.09, X - Y * 0.18, Y - Y * 0.18)
            const t = you ? 'You' : NAME[s]
            let z = Y * 0.66
            g.textAlign = 'center'
            g.textBaseline = 'alphabetic'
            g.fillStyle = '#3a1f10'
            do {
              g.font = `700 ${z}px Fredoka,system-ui,sans-serif`
            } while (g.measureText(t).width > X - Y * 0.5 && (z *= 0.96) > 6)
            g.fillText(t, X / 2, Y / 2 + z * 0.25)
          },
        })
      }
    })
  })
  // all the pictures in one draw
  const [SW, SH] = SHEET,
    art = skin('friends', {name: 'Hall of Friends', level: walls[0].level}, s => {
      for (const q of hung) {
        const [X, Y, N] = FACE[q.slug],
          e = 2,
          ox = q.nx * -(Z + 0.012),
          oz = q.nz * -(Z + 0.012),
          k = q.slug === 'you' ? [0.8, 0.95] : [1.05, 1.35]
        s.at(q.x + ox, q.y, q.z + oz, q.ang, () =>
          s.panel(q.p, q.h, 0, 0, 0, {
            U: (N - 2 * e) / SW,
            V: (N - 2 * e) / SH,
            u0: (X + e) / SW,
            v0: 1 - (Y + N - e) / SH,
            nv: 2,
            shade: (u, v) => k[0] + (k[1] - k[0]) * v,
          }),
        )
      }
    })
  art.material.emissive.set('#fff')
  art.material.emissiveMap = art.material.map
  art.material.emissiveIntensity = 0.42 // the picture lamps
  // a star over every frame, dark until its friend has been greeted
  const friends = hung.filter(q => q.slug !== 'you'),
    stars = new T.InstancedMesh(STAR, new T.MeshBasicMaterial({color: '#fff'}), friends.length),
    m = new T.Matrix4(),
    e = new T.Euler(),
    c = new T.Color(),
    dim = '#4d3a2c',
    on = '#ffe08a'
  friends.forEach((q, i) => {
    const o = V(q.x - q.nx * (Z - 0.052), q.y + q.h / 2 + TOP / 2, q.z - q.nz * (Z - 0.052))
    m.compose(o, new T.Quaternion().setFromEuler(e.set(0, q.ang, 0)), new T.Vector3(1, 1, 1))
    stars.setMatrixAt(i, m)
    stars.setColorAt(i, c.set(dim))
  })
  stars.name = 'stars of the friends'
  stars.userData.keep = true
  let seen = '',
    tick = 0
  stars.onBeforeRender = () => {
    if (tick++ % 30) return
    const P = globalThis.study?.passport
    if (!P) return
    const now = friends.map(q => (P.has('friend', q.slug) ? 1 : 0)).join('')
    if (now === seen) return
    seen = now
    friends.forEach((q, i) => stars.setColorAt(i, c.set(now[i] === '1' ? on : dim)))
    stars.instanceColor.needsUpdate = true
    globalThis.study.draw?.()
  }
  ctx.group('props' + walls[0].level).add(stars)
  for (const q of hung)
    addTouchable({
      name: q.name,
      verb: q.slug === 'you' ? 'Look in' : 'Show me the way',
      level: q.level,
      x: q.x + q.nx * 0.12,
      y: q.y - q.h / 2,
      z: q.z + q.nz * 0.12,
      r: q.p / 2,
      h: q.h,
      mesh: art,
      aim: true,
      act: () => {
        const S = globalThis.study,
          met = S.passport?.has('friend', q.slug)
        if (q.slug === 'you') {
          const n = S.passport?.count('friend') || 0
          cue('tap_chime')
          return {
            title: 'A friend of the park',
            text:
              n >= FIGURES.length
                ? 'You have met every friend there is. They all know your name.'
                : `That is you. You have met ${n} of ${FIGURES.length} friends so far.`,
          }
        }
        const at = home(q.slug),
          place = q.land === 'grin' ? 'Grin Theatre' : `${placeName(q.land, at.l)}, ${FLOOR[at.l]}`,
          led = S.work?.guide?.({name: q.name, ...at})
        cue(led ? 'tap_chime' : 'tap_thud')
        return {
          title: q.name,
          text: led
            ? `${met ? 'You two have met. ' : ''}Lives in ${place}. Follow the brass line on the floor.`
            : `Lives in ${place}. Come and say hello after your shift.`,
        }
      },
    })
}
