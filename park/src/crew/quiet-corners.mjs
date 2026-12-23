// The quiet end of the crew side: a linen closet between the kitchen and the pods, a shut door in the arch, daylight by
// the crew lift, and the name of the land over every staff door, on the side the crew see.
import {ctx} from '../core/scene-context.mjs'
import {fit} from '../style/walls.mjs'
import {buildSwingDoor} from './staff-doors.mjs'
import {mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {board} from '../style/signage.mjs'
import {drawText, drawDisc} from '../core/canvas.mjs'
import {pal} from '../style/walls/stamping.mjs'
import {LANDS} from '../core/lands.mjs'
import {emblem} from '../style/signs/pictograms.mjs'
const E_ = PI / 2,
  W_ = -PI / 2,
  INK = '#1c1826',
  NAVY = '#2c4560',
  BLUE = '#5d7f9a',
  CREAM = '#fff4dc',
  WOOD = '#b87a4a',
  WOOD2 = '#7c4a30',
  MOSS = '#3f7a68',
  SAGE = '#7cc09b',
  PEACH = '#ffb98a',
  DUSK = '#3c3362',
  LILAC = '#8b78c8',
  POP = '#ffd54a'
const rnd = i => {
  const s = sin(i * 127.1 + 3.7) * 43758.5453
  return s - Math.floor(s)
}

// Two metres of cloth: shelves of blankets facing the diners, a quilted wall, a door at the north end.
export function buildLinenCloset({level = '1', y = 0}) {
  const X = -51.5,
    H = 4.7,
    Z0 = 0.12,
    Z1 = 5.7,
    L = Z1 - Z0,
    ZC = (Z0 + Z1) / 2
  fit(
    'rest|linen',
    b => {
      b.box(1.6, H, L - 0.3, -0.1, H / 2, ZC, {c: [DUSK, '#54478a']})
      b.box(1.95, 0.24, L, 0, 0.12, ZC, {c: INK})
      b.box(2.02, 0.2, L + 0.06, 0, H, ZC, {c: WOOD, bevel: 0.05})
      b.box(2.0, 0.06, L + 0.04, 0, H - 0.15, ZC, {c: PEACH, glow: true})
      // east face, seen from the tables
      b.at(0.72, 0, ZC, E_, () => {
        const w = L - 0.1
        for (const u of [-w / 2 + 0.07, -0.62, w / 2 - 0.07]) b.box(0.14, H - 0.2, 0.34, u, H / 2, -0.02, {c: [WOOD2, WOOD], bevel: 0.03})
        // shelves: every blanket rolled or folded, no two stacks the same
        const sw = w / 2 - 0.62 - 0.14,
          su = (-w / 2 - 0.62) / 2
        for (let r = 0; r < 5; r++) {
          const v = 0.42 + r * 0.62
          b.box(sw, 0.05, 0.36, su, v, -0.02, {c: [WOOD2, WOOD]})
          let u = -w / 2 + 0.32,
            k = r * 5
          while (u < -0.85) {
            const c = [LILAC, SAGE, PEACH, CREAM, '#4f8fa8', '#d9708f', '#ffd27a'][(k * 3 + r) % 7],
              n = 2 + (k % 3)
            if ((k + r) % 3 === 0) {
              for (let j = 0; j < 3; j++)
                b.cyl(0.1, 0.3, u + (j - 1) * 0.17 * (j < 2 ? 1 : 0) + (j === 2 ? 0.085 : 0), v + 0.13 + (j === 2 ? 0.17 : 0), -0.03, {
                  c: [mix(c, INK, 0.25), c],
                  rx: PI / 2,
                  n: 9,
                })
              u += 0.5
            } else {
              for (let j = 0; j < n; j++)
                b.box(0.36 - 0.02 * (j % 2), 0.085, 0.27, u, v + 0.07 + j * 0.09, -0.03, {
                  c: j % 2 ? c : [mix(c, INK, 0.2), c],
                  bevel: 0.03,
                  ry: (rnd(k + j) - 0.5) * 0.12,
                })
              u += 0.45
            }
            k++
          }
        }
        b.box(sw, 0.04, 0.05, su, 3.5, -0.16, {c: PEACH, glow: true})
        // quilt: diamonds of padding with a button in each hollow
        const q0 = -0.5,
          q1 = w / 2 - 0.2,
          cols = 4,
          rows = 6,
          cw = (q1 - q0) / cols,
          ch = 0.62
        for (let i = 0; i < cols; i++)
          for (let j = 0; j < rows; j++) {
            const u = q0 + (i + 0.5) * cw,
              v = 0.55 + (j + 0.5) * ch,
              c = (i + j) % 3 === 0 ? LILAC : (i + j) % 3 === 1 ? '#6a5cab' : '#5a7fa6'
            b.slab(
              [[0, ch * 0.54], [-cw * 0.54, 0], [0, -ch * 0.54], [cw * 0.54, 0]],
              0.07,
              u,
              v,
              -0.06,
              {c: [mix(c, INK, 0.25), c], bevel: 0.035},
            )
            if (i < cols - 1 && j < rows - 1)
              b.slab(
                [[0, ch * 0.5], [-cw * 0.5, 0], [0, -ch * 0.5], [cw * 0.5, 0]],
                0.05,
                u + cw / 2,
                v + ch / 2,
                -0.04,
                {c: mix(c, CREAM, 0.14), bevel: 0.025},
              )
            b.ball(0.03, u + cw / 2, v, -0.1, {c: POP, gem: 1})
          }
      })
      // north end: a door with a moon window, a hook with a sleeping cap
      b.at(0, 0, Z1 - 0.1, PI, () => {
        b.box(1.9, H - 0.2, 0.16, 0, H / 2, 0, {c: [NAVY, BLUE]})
        b.box(1.16, 2.3, 0.1, -0.1, 1.18, -0.08, {c: [WOOD2, WOOD], bevel: 0.03})
        b.box(1.0, 2.14, 0.08, -0.1, 1.12, -0.12, {c: [MOSS, SAGE], bevel: 0.03})
        b.cyl(0.25, 0.05, -0.1, 1.66, -0.16, {c: WOOD, rx: PI / 2, n: 18})
        b.slab(
          Array.from({length: 18}, (_, i) => {
            const a = i < 10 ? PI * 0.5 + (i * PI) / 9 : PI * 1.5 - ((i - 10) * PI) / 8,
              r = i < 10 ? 0.19 : 0.1
            return [r * cos(a) + (i < 10 ? 0 : -0.0), 0.19 * sin(a)]
          }),
          0.03,
          -0.04,
          1.66,
          -0.2,
          {c: CREAM, glow: true},
        )
        b.box(0.06, 0.22, 0.08, 0.28, 1.08, -0.18, {c: POP, bevel: 0.02})
        b.cyl(0.02, 0.12, 0.66, 1.9, -0.14, {c: POP, rx: PI / 2, n: 5})
        b.lathe([[0.14, 0], [0.12, 0.08], [0.03, 0.34]], 0.66, 1.62, -0.18, {c: [LILAC, PEACH], n: 9})
        b.ball(0.05, 0.68, 2.0, -0.18, {c: CREAM, gem: 1})
        b.box(1.0, 0.03, 0.5, -0.1, 0.02, -0.4, {c: LILAC})
      })
    },
    'crew',
    level,
    X,
    y,
    0,
    0,
    false,
  )
  board({
    key: 'restquilt',
    level,
    x: X + 0.9,
    y,
    z: ZC + 1.05,
    ang: E_,
    p: {x: -0.02, y: 4.27, w: 2.5, h: 0.42, z: -0.02},
    bg: '#2a2450',
    px: 200,
    draw: (g, W, H) => {
      drawText(g, 'Sleepers behind this wall', W / 2, H * 0.52, H * 0.4, CREAM, 'center')
    },
  })
  board({
    key: 'restlinen',
    level,
    x: X + 0.9,
    y,
    z: ZC - 1.7,
    ang: E_,
    p: {x: 0, y: 4.05, w: 1.9, h: 0.5, z: -0.02},
    bg: '#2a2450',
    px: 200,
    draw: (g, W, H) => {
      drawText(g, 'Blankets', W * 0.06, H * 0.36, H * 0.42, POP)
      drawText(g, 'take one, fold one', W * 0.06, H * 0.76, H * 0.25, CREAM, 'left', '700')
    },
  })
  // The arch between them gets two shut leaves with a porthole each, so soup and laughter stay on their side.
  buildSwingDoor(pal('cloud'), 'cloud', level, -53.05, y, 13.5, E_, 1.28, 0)
}

// Daylight: a deep splayed well with a paned roof light, ivy over the rim, and its patch of sun on the floor.
const WELLS = [[-66.45, 34, 3.3, 3.3, 0], [-61.6, 35.75, 3.5, 1.5, 1]]

export function buildDaylightWells({level = '1', y = 0}) {
  const top = ctx.P.levels['2'] - ctx.P.levels['1'] - 0.62
  fit(
    'rest|wells',
    b => {
      for (const [x, z, w, d, k] of WELLS)
        b.at(x, 0, z, 0, () => {
          const h = 0.95
          for (const s of [-1, 1]) {
            b.box(0.1, h, d + 0.3, s * (w / 2 + 0.12), top - h / 2 + 0.1, 0, {c: [CREAM, '#ffe3b0'], rz: s * 0.2})
            b.box(w + 0.3, h, 0.1, 0, top - h / 2 + 0.1, s * (d / 2 + 0.12), {c: [CREAM, '#ffe3b0'], rx: -s * 0.2})
            b.box(0.16, 0.14, d + 0.76, s * (w / 2 + 0.3), top - h + 0.1, 0, {c: WOOD, bevel: 0.04})
            b.box(w + 0.76, 0.14, 0.16, 0, top - h + 0.1, s * (d / 2 + 0.3), {c: WOOD, bevel: 0.04})
          }
          b.box(w, 0.04, d, 0, top + 0.06, 0, {c: '#a9dcf5', glow: true})
          for (let i = 0; i < 4; i++) {
            const u = (rnd(i + k * 9) - 0.5) * w * 0.7,
              v = (rnd(i * 3 + k * 5) - 0.5) * d * 0.7
            for (let j = 0; j < 3; j++)
              b.cyl(0.16 + 0.12 * rnd(i + j), 0.02, u + (j - 1) * 0.24, top + 0.03, v + 0.06 * j, {c: '#ffffff', glow: true, n: 7})
          }
          const nx = Math.round(w / 0.85),
            nz = Math.max(1, Math.round(d / 0.85))
          for (let i = 1; i < nx; i++) b.box(0.06, 0.09, d, -w / 2 + (i * w) / nx, top - 0.02, 0, {c: NAVY})
          for (let i = 1; i < nz; i++) b.box(w, 0.09, 0.06, 0, top - 0.02, -d / 2 + (i * d) / nz, {c: NAVY})
          // ivy that found the light first
          for (let i = 0; i < 7; i++) {
            const a = (i * tau) / 7 + 0.3,
              u = Math.max(-1, Math.min(1, 1.4 * cos(a))) * (w / 2 + 0.26),
              v = Math.max(-1, Math.min(1, 1.4 * sin(a))) * (d / 2 + 0.26),
              l = 0.35 + 0.75 * rnd(i + k * 4)
            b.bar([[u, top - h + 0.1, v], [u * 1.03, top - h - l * 0.5, v * 1.03], [u, top - h - l, v]], 0.014, {c: MOSS, n: 3})
            for (let j = 0; j < 4; j++)
              b.ball(0.08, u + (j % 2 ? 0.06 : -0.06), top - h - (l * (j + 0.6)) / 4, v, {
                c: [MOSS, j % 2 ? SAGE : '#a6dc8a'],
                gem: 1,
                s: [1, 0.6, 0.5],
              })
          }
          // the sun lands a little to the north-west and is cut by the bars
          b.at(-0.3, 0, 0.12, 0.0, () => {
            for (let i = 0; i < nx; i++)
              for (let j = 0; j < nz; j++) {
                const cw = (w * 0.8) / nx,
                  cd = (d * 0.8) / nz,
                  u = -w * 0.4 + (i + 0.5) * cw + (j + 0.5) * cd * 0.22,
                  v = -d * 0.4 + (j + 0.5) * cd
                b.slab(
                  [
                    [-cw * 0.45, -cd * 0.45],
                    [cw * 0.45, -cd * 0.45],
                    [cw * 0.45 + cd * 0.2, cd * 0.45],
                    [-cw * 0.45 + cd * 0.2, cd * 0.45],
                  ],
                  0.012,
                  u,
                  0.02,
                  v,
                  {c: '#ffe9b8', rx: -PI / 2},
                )
              }
          })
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
}

// Which land is behind this door, and one thing to remember before you push it.
const SAY = {
  tide: 'Mind the wet stones',
  star: 'Stand tall',
  pipe: 'Duck at the elbow',
  dig: 'Lamp on?',
  yard: 'Look both ways',
  market: 'Carts keep left',
  clock: 'It chimes on the hour',
  collect: 'Hands in pockets',
  midway: 'Somebody will cheer',
  paper: 'Hats on',
  cloud: 'Low voices',
  orchard: 'Mind the roots',
}

export function buildLandNamesOverDoors() {
  const lum = c => {
    const n = parseInt(c.slice(1), 16)
    return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255
  }
  for (const q of ctx.P.parts)
    if (q.kind === 'door' && SAY[q.land]) {
      const L = LANDS[q.land],
        w = Math.min(q.W - 0.2, 2.8),
        y = ctx.P.levels[q.level] + 0.05 + (q.y || 0),
        h = w * 0.36,
        v = 2.95 + h / 2
      const bg = [...L.wall].sort((a, b) => lum(a) - lum(b))[0]
      fit(
        `od|${q.land}|${w}`,
        b => {
          b.box(w + 0.16, h + 0.16, 0.08, 0, v, 0.35, {c: L.metal, bevel: 0.03})
          for (const s of [-1, 1]) {
            b.box(0.05, 0.3, 0.05, s * w * 0.34, v + h / 2 + 0.2, 0.34, {c: L.metal[1] || L.metal[0]})
            b.ball(0.06, s * (w / 2 + 0.02), v + h / 2 + 0.05, 0.4, {c: L.glow, glow: true, gem: 1})
          }
        },
        'crew',
        q.level,
        q.x,
        y,
        q.z,
        q.ang,
      )
      board({
        key: 'od' + q.land + Math.round(w * 10),
        level: q.level,
        x: q.x,
        y,
        z: q.z,
        ang: q.ang + PI,
        p: {x: 0, y: v, w, h, z: -0.4},
        bg,
        px: 190,
        draw: (g, W, H) => {
          g.fillStyle = mix(bg, L.glow, 0.16)
          g.beginPath()
          g.arc(H * 0.5, H * 0.5, H * 0.42, 0, tau)
          g.fill()
          emblem(g, q.land, H * 0.18, H * 0.18, H * 0.64, L.glow, L.pop)
          drawText(g, 'You are going on stage in', H * 1.04, H * 0.22, H * 0.125, CREAM, 'left', '700')
          let s = H * 0.3
          g.font = `900 ${s}px Inter, Arial, sans-serif`
          s *= Math.min(1, (W - H * 1.14) / g.measureText(L.name).width)
          drawText(g, L.name, H * 1.04, H * 0.5, s, L.glow)
          drawText(g, SAY[q.land], H * 1.04, H * 0.79, H * 0.15, CREAM, 'left', '700')
        },
      })
    }
}

// Two supper tables by the crew's west window: soup, table tennis and water within a few steps of each other.
export function buildSupperTables({level = '1', y = 0}) {
  fit(
    'rest|supper',
    b => {
      for (const [k, z] of [[0, 43.7], [1, 45.35]])
        b.at(-68.9, 0, z, 0, () => {
          b.chamfer(1.4, 0.07, 0.76, 0, 0.74, 0, {c: [WOOD2, WOOD], r: 0.02})
          b.box(1.42, 0.03, 0.78, 0, 0.7, 0, {c: '#ff9a52'})
          b.lathe([[0.3, 0], [0.1, 0.06], [0.07, 0.66]], 0, 0.03, 0, {c: [INK, NAVY], n: 8})
          for (const s of [-1, 1])
            b.lathe(
              [[0.17, 0], [0.2, 0.08], [0.18, 0.38], [0.21, 0.45]],
              s * 0.95,
              0.02,
              k ? 0.1 : -0.1,
              {c: [[MOSS, SAGE], ['#a8492a', PEACH]][(k + (s > 0 ? 1 : 0)) % 2], n: 9},
            )
          b.lathe([[0.06, 0], [0.12, 0.05], [0.13, 0.09]], -0.35, 0.78, 0.05, {c: [POP, LILAC][k], n: 9})
          b.cyl(0.11, 0.01, -0.35, 0.855, 0.05, {c: '#e8874a', n: 9})
          b.lathe([[0.05, 0], [0.06, 0.11]], 0.02, 0.78, -0.18, {c: SAGE, n: 7})
          b.lathe([[0.07, 0], [0.09, 0.1]], 0.42, 0.78, 0.1, {c: PEACH, n: 8})
          for (let i = 0; i < 3; i++)
            b.ball(0.07, 0.42 + (i - 1) * 0.06, 0.95 + 0.04 * (i % 2), 0.1, {c: [MOSS, SAGE, '#ff7f9f'][i], gem: 1})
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
}

// Walls the crew walk past every day: the control room gets a window and a rail of headsets, the fountain a splashback,
// the two notice stands a second side, the changing-hall post a last thought, the sleepers a picture of tonight's sky.
export function buildPassedByWalls({level = '1', y = 0}) {
  const rr = (g, x, yy, w, h, r, c) => {
    g.fillStyle = c
    g.beginPath()
    g.roundRect(x, yy, w, h, r)
    g.fill()
  }
  // control room, north side: face at z 37, x -59.6 to -57.9
  fit(
    'halls|control',
    b => {
      b.box(1.62, 0.14, 0.1, 0, 0.12, -0.03, {c: INK})
      b.box(1.62, 0.09, 0.12, 0, 1.0, -0.04, {c: '#ff9a52'})
      b.box(1.62, 0.09, 0.12, 0, 2.62, -0.04, {c: '#ff9a52'})
      for (const s of [-1, 1]) b.box(0.1, 1.6, 0.12, s * 0.77, 1.8, -0.04, {c: '#ff9a52'})
      b.box(1.5, 0.8, 0.04, 0, 0.6, -0.02, {c: [NAVY, BLUE]})
      b.box(1.3, 0.05, 0.09, 0, 0.84, -0.06, {c: WOOD})
      for (let i = 0; i < 4; i++) {
        const u = -0.48 + i * 0.32,
          c = [POP, PEACH, SAGE, LILAC][i]
        b.cyl(0.018, 0.12, u, 0.84, -0.12, {c: INK, rx: PI / 2, n: 5})
        b.ring(0.1, 0.018, u, 0.72, -0.13, {c: INK, arc: PI, m: 3, n: 8})
        for (const s of [-1, 1]) b.box(0.05, 0.1, 0.06, u + s * 0.1, 0.68, -0.13, {c})
      }
      b.box(1.0, 0.24, 0.1, 0, 2.86, -0.05, {c: INK})
      b.box(0.9, 0.15, 0.03, 0, 2.86, -0.11, {c: '#ff6a5c', glow: true})
    },
    'crew',
    level,
    -58.75,
    y,
    37.02,
    PI,
    false,
  )
  board({
    key: 'hallctl',
    level,
    x: -58.75,
    y,
    z: 37.02,
    ang: PI,
    p: {x: 0, y: 1.81, w: 1.44, h: 1.5, z: -0.03},
    bg: '#10233a',
    px: 260,
    draw: (g, W, H) => {
      // through the glass: two crew at the desk, and the wall of the day (park/crew-show.mjs)
      const X = W * 0.5,
        Y = H * 0.56,
        R = W * 0.33,
        sun = PI * 1.72
      g.fillStyle = '#2c2468'
      g.beginPath()
      g.arc(X, Y, W * 0.49, PI, 0)
      g.fill()
      g.strokeStyle = '#f0b95a'
      g.lineWidth = W * 0.012
      g.stroke()
      ;['#e07f6c', '#e0b062', '#84b9d6', '#4fa3d4', '#3f8fc4', '#dba84e', '#de6f3c', '#6f3fa6', '#28247a'].forEach((c, i) => {
        g.fillStyle = c
        g.beginPath()
        g.moveTo(X, Y)
        g.arc(X, Y, R, PI + (i * PI) / 9, PI + ((i + 1) * PI) / 9 + 0.01)
        g.fill()
      })
      g.fillStyle = '#1d1850'
      g.beginPath()
      g.arc(X, Y, R * 0.54, PI, 0)
      g.fill()
      g.fillStyle = '#8d74e0'
      g.beginPath()
      g.moveTo(X - R * 0.5, Y)
      for (const [u, v] of [[-0.3, 0.22], [-0.2, 0.15], [0, 0.42], [0.16, 0.2], [0.28, 0.3], [0.5, 0]])
        g.lineTo(X + R * u, Y - R * v)
      g.fill()
      for (let i = 0; i < 12; i++) {
        const a = PI + 0.13 + (i * (PI - 0.26)) / 11
        drawDisc(
          g,
          X + W * 0.41 * Math.cos(a),
          Y + W * 0.41 * Math.sin(a),
          W * 0.036,
          [
            '#58e6e6',
            '#8dffea',
            '#a6f04a',
            '#f0a45a',
            '#ff8f5a',
            '#8fd07a',
            '#ff6f91',
            '#7fd6ff',
            '#e8c65a',
            '#ff5a6e',
            '#ffd0a0',
            '#c9a6ff',
          ][i],
        )
      }
      g.strokeStyle = '#ffe4a6'
      g.lineWidth = W * 0.014
      g.beginPath()
      g.moveTo(X, Y)
      g.lineTo(X + R * Math.cos(sun), Y + R * Math.sin(sun))
      g.stroke()
      drawDisc(g, X + R * Math.cos(sun), Y + R * Math.sin(sun), W * 0.05, '#ffd45a')
      rr(g, W * 0.02, Y, W * 0.96, H * 0.022, 3, '#f0b95a')
      for (const [u, c, n] of [[0.3, '#ff9a7a', 3], [0.7, '#5fb88c', 2]]) {
        const x = W * u,
          v = H * 0.72,
          r = H * 0.1
        g.fillStyle = mix(c, '#1c1826', 0.35)
        g.beginPath()
        g.ellipse(x, v + r * 2, r * 1.35, r * 1.5, 0, 0, tau)
        g.fill()
        drawDisc(g, x, v, r, c)
        g.strokeStyle = c
        g.lineWidth = r * 0.16
        for (const s of [-1, 1]) {
          g.beginPath()
          g.moveTo(x + s * r * 0.4, v - r * 0.8)
          g.quadraticCurveTo(x + s * r * 0.5, v - r * 1.5, x + s * r * 0.95, v - r * 1.55)
          g.stroke()
          drawDisc(g, x + s * r * 0.95, v - r * 1.55, r * 0.2, POP)
        }
        g.fillStyle = mix(c, INK, 0.3)
        for (let q = -2; q <= 2; q++) {
          g.beginPath()
          g.moveTo(x + q * r * 0.3 - r * 0.12, v + r * 0.85)
          g.lineTo(x + q * r * 0.3 + r * 0.12, v + r * 0.85)
          g.lineTo(x + q * r * 0.3, v + r * 1.3)
          g.fill()
        }
        g.fillStyle = INK
        g.beginPath()
        g.roundRect(x + r * 0.75, v - r * 0.3, r * 0.3, r * 0.6, 4)
        g.fill()
        for (let i = 0; i < n; i++) {
          const e = x + (i - (n - 1) / 2) * r * 0.55
          drawDisc(g, e, v + r * 0.05, r * 0.26, CREAM)
          drawDisc(g, e, v, r * 0.13, INK)
        }
      }
      rr(g, 0, H * 0.88, W, H * 0.12, 0, '#2c4560')
      for (let i = 0; i < 12; i++) drawDisc(g, W * (0.06 + i * 0.08), H * 0.94, H * 0.014, [POP, '#7dff9a', '#ff6a5c'][i % 3])
      g.fillStyle = 'rgba(255,255,255,.1)'
      g.beginPath()
      g.moveTo(W * 0.1, 0)
      g.lineTo(W * 0.32, 0)
      g.lineTo(W * 0.02, H)
      g.lineTo(-W * 0.2, H)
      g.fill()
    },
  })
  board({
    key: 'hallair',
    level,
    x: -58.75,
    y,
    z: 37.02,
    ang: PI,
    p: {x: 0, y: 2.86, w: 0.86, h: 0.14, z: -0.125},
    bg: '#a8382f',
    px: 300,
    draw: (g, W, H) => drawText(g, 'Show running', W / 2, H * 0.54, H * 0.7, CREAM, 'center'),
  })
  // the same room's west side, behind the fountain: tiles, a rail of cups, how to drink with more than one mouth
  fit(
    'halls|splash',
    b => {
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 5; j++)
          b.box(0.225, 0.225, 0.03, -0.84 + i * 0.24, 0.42 + j * 0.24, -0.02, {
            c: ['#2f8f92', '#3fb0ac', '#287d88', '#9fe0d8'][(i * 3 + j * 5) % 4],
          })
      b.box(2.0, 0.07, 0.14, 0, 1.6, -0.06, {c: WOOD})
      b.box(2.0, 0.12, 0.06, 0, 0.2, -0.03, {c: INK})
      for (let i = 0; i < 7; i++) {
        const c = [POP, PEACH, SAGE, LILAC, '#4f8fa8', '#d9708f', CREAM][i]
        b.lathe([[0.04, 0], [0.055, 0.13]], -0.78 + i * 0.26, 1.64, -0.08, {c, n: 7})
        b.box(0.02, 0.08, 0.05, -0.7 + i * 0.26, 1.71, -0.08, {c})
      }
    },
    'crew',
    level,
    -59.63,
    y,
    35.95,
    W_,
    false,
  )
  board({
    key: 'hallsip',
    level,
    x: -59.63,
    y,
    z: 35.95,
    ang: W_,
    p: {x: 0, y: 2.22, w: 1.9, h: 0.72, z: -0.03},
    bg: '#1f6a6f',
    px: 200,
    draw: (g, W, H) => {
      drawText(g, 'Drink before you are thirsty', W * 0.04, H * 0.17, H * 0.16, POP)
      ;['One mouth', 'Two mouths', 'No mouth'].forEach((t, i) => {
        const x = W * (0.17 + i * 0.33),
          v = H * 0.54,
          r = H * 0.19
        drawDisc(g, x, v, r, ['#ff9a7a', '#b48cff', '#7fc58a'][i])
        for (const s of [-1, 1]) {
          drawDisc(g, x + s * r * 0.4, v - r * 0.25, r * 0.26, CREAM)
          drawDisc(g, x + s * r * 0.4, v - r * 0.25, r * 0.12, INK)
        }
        g.fillStyle = INK
        for (const s of i === 0 ? [0] : i === 1 ? [-1, 1] : []) {
          g.beginPath()
          g.ellipse(x + s * r * 0.42, v + r * 0.42, r * 0.24, r * 0.16, 0, 0, tau)
          g.fill()
        }
        if (i === 2) {
          g.strokeStyle = '#9fe8ff'
          g.lineWidth = H * 0.02
          for (const s of [-1, 0, 1]) {
            g.beginPath()
            g.arc(x + s * r * 0.5, v - r * 1.2, r * 0.18, 0, PI)
            g.stroke()
          }
        }
        drawText(g, t, x, H * 0.88, H * 0.13, CREAM, 'center', '700')
      })
    },
  })
  // backs of the notice stand and the map
  board({
    key: 'hallswap',
    level,
    x: -61.9,
    y,
    z: 36.66,
    ang: PI,
    p: {x: 0, y: 1.36, w: 1.3, h: 0.86, z: -0.05},
    bg: '#c98f55',
    px: 230,
    draw: (g, W, H) => {
      drawText(g, 'Shift swap', W * 0.05, H * 0.12, H * 0.15, INK)
      ;[
        ['Early for late?', 'Pell', '#fff4dc'],
        ['Any Tuesday', 'Mib', '#ffd27a'],
        ['My cap for yours', 'Rix', '#9fd8e0'],
        ['Need: a nap', 'Oona', '#ffb0c4'],
        ['Moon hunting, back soon', 'Tuk', '#cce4a9'],
        ['Learn the wheel', 'Bo', '#d8c8ff'],
      ].forEach(([t, n, c], i) => {
        const x = W * (0.05 + (i % 3) * 0.31),
          v = H * (0.24 + ((i / 3) | 0) * 0.37)
        g.save()
        g.translate(x + W * 0.14, v + H * 0.16)
        g.rotate((rnd(i + 4) - 0.5) * 0.12)
        g.fillStyle = c
        g.fillRect(-W * 0.14, -H * 0.16, W * 0.28, H * 0.32)
        const w = t.split(' '),
          q = Math.ceil(w.length / 2)
        drawText(g, w.slice(0, q).join(' '), 0, -H * 0.08, H * 0.062, INK, 'center', '700')
        drawText(g, w.slice(q).join(' '), 0, -H * 0.005, H * 0.062, INK, 'center', '700')
        drawText(g, n, 0, H * 0.1, H * 0.06, '#8a3f5c', 'center')
        drawDisc(g, 0, -H * 0.15, H * 0.018, '#e3362b')
        g.restore()
      })
    },
  })
  board({
    key: 'hallrest',
    level,
    x: -61.9,
    y,
    z: 34.75,
    ang: PI,
    p: {x: 0, y: 1.45, w: 1.36, h: 0.9, z: -0.09},
    bg: '#2c4560',
    px: 230,
    draw: (g, W, H) => {
      drawText(g, 'Ten minutes? Go here.', W * 0.05, H * 0.13, H * 0.12, POP)
      ;[
        ['Tree bench', '6 steps', '#7cc09b'],
        ['Free kitchen', '40 steps', '#ffb36b'],
        ['Sleep garden', '55 steps', '#b48cff'],
        ['Roof garden', 'one lift up', '#9fe0d8'],
      ].forEach(([a, c, k], i) => {
        const v = H * (0.25 + i * 0.18)
        rr(g, W * 0.05, v, W * 0.9, H * 0.15, 8, 'rgba(255,255,255,.1)')
        drawDisc(g, W * 0.12, v + H * 0.075, H * 0.045, k)
        drawText(g, a, W * 0.2, v + H * 0.08, H * 0.09, CREAM)
        drawText(g, c, W * 0.93, v + H * 0.08, H * 0.075, k, 'right', '700')
      })
    },
  })
  // the post in the way out: what to do in the last three steps
  board({
    key: 'hallpost',
    level,
    x: -40.52,
    y,
    z: 33.0,
    ang: W_,
    p: {x: 0, y: 1.72, w: 0.5, h: 1.5, z: -0.03},
    bg: '#4a2644',
    px: 260,
    draw: (g, W, H) => {
      ;['Breathe in', 'Eyes up', 'All of them', 'Go'].forEach((t, i) => {
        const v = H * (0.13 + i * 0.25)
        drawDisc(g, W / 2, v - H * 0.02, H * 0.062, [LILAC, PEACH, POP, '#7dff9a'][i])
        drawText(g, String(3 - i || '★'), W / 2, v - H * 0.018, H * 0.07, '#4a2644', 'center')
        drawText(g, t, W / 2, v + H * 0.075, H * 0.042, CREAM, 'center')
      })
    },
  })
  // sleep garden, the stair tower's long blank side: tonight's sky, drawn by whoever could not sleep
  fit(
    'halls|sky',
    b => {
      b.box(2.9, 2.0, 0.06, 0, 2.0, 0, {c: [WOOD2, WOOD]})
      b.box(3.0, 0.08, 0.12, 0, 3.02, -0.03, {c: WOOD})
      b.box(3.0, 0.08, 0.2, 0, 0.98, -0.07, {c: WOOD})
      for (let i = 0; i < 5; i++)
        b.cyl(0.03, 0.16, -1.1 + i * 0.2, 1.1, -0.1, {c: [POP, PEACH, SAGE, LILAC, CREAM][i], n: 6, rz: PI / 2 - 0.2 * i})
    },
    'crew',
    level,
    -65.2,
    y,
    7.0,
    E_,
    false,
  )
  board({
    key: 'hallsky',
    level,
    x: -65.2,
    y,
    z: 7.0,
    ang: E_,
    p: {x: 0, y: 2.0, w: 2.76, h: 1.86, z: -0.05},
    bg: '#1a1840',
    px: 170,
    draw: (g, W, H) => {
      for (let i = 0; i < 70; i++)
        drawDisc(g, W * rnd(i), H * rnd(i + 90) * 0.8, H * (0.003 + 0.007 * rnd(i + 7)), i % 5 ? '#fff4dc' : '#ffd27a')
      const C = [
        ['The Lost Glove', [[0.1, 0.3], [0.16, 0.2], [0.21, 0.33], [0.27, 0.22], [0.3, 0.42], [0.2, 0.52], [0.1, 0.3]]],
        ['Big Trolley', [[0.42, 0.2], [0.45, 0.45], [0.6, 0.45], [0.63, 0.27], [0.43, 0.27]]],
        ['Somebody Asleep', [[0.72, 0.5], [0.78, 0.38], [0.86, 0.4], [0.93, 0.5], [0.84, 0.56], [0.72, 0.5]]],
      ]
      for (const [n, P] of C) {
        g.strokeStyle = 'rgba(180,170,240,.7)'
        g.lineWidth = H * 0.007
        g.beginPath()
        P.forEach(([u, v], i) => (i ? g.lineTo(u * W, v * H) : g.moveTo(u * W, v * H)))
        g.stroke()
        for (const [u, v] of P) drawDisc(g, u * W, v * H, H * 0.014, '#ffe9b0')
        drawText(g, n, W * (P[0][0] + 0.08), H * (Math.max(...P.map(p => p[1])) + 0.08), H * 0.045, '#c9c2f0', 'center', '700')
      }
      drawDisc(g, W * 0.68, H * 0.15, H * 0.075, '#ffe9b0')
      drawDisc(g, W * 0.7, H * 0.135, H * 0.065, '#1a1840')
      g.fillStyle = '#2f5f6a'
      g.beginPath()
      g.moveTo(0, H)
      for (let i = 0; i <= 20; i++) g.lineTo((W * i) / 20, H * (0.88 - 0.09 * sin(i * 0.7) - 0.03 * rnd(i)))
      g.lineTo(W, H)
      g.fill()
      drawText(g, 'Tonight, out of this window', W * 0.04, H * 0.93, H * 0.07, CREAM)
    },
  })
}
