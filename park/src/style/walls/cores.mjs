// Lift and stair towers: their doors, faces and crowns.
import {mix, PI, cos, sin, tau} from '../../core/prop-kit.mjs'
import {head, trim, crest, spandrel} from './mouldings.mjs'
import {picture} from './pictures.mjs'
import {star8, gear, moon, star5, crystal, leaf} from './ornaments.mjs'
import {rng, pal, frame, part, stamp} from './stamping.mjs'
import {toy, TOYS} from './toys-and-plants.mjs'

// ------------------------------------------------------------------ service cores
const PROUD = 0.04
// Disguise used for risers in each land.
const DISGUISE = {
  tide: 'trunk',
  star: 'clock',
  pipe: 'tank',
  dig: 'tank',
  yard: 'tank',
  market: 'tank',
  clock: 'clock',
  collect: 'books',
  midway: 'clock',
  paper: 'books',
  cloud: 'books',
  orchard: 'trunk',
  crew: 'tank',
  under: 'tank',
}
const SIGNAL = {body: '#e9d9b4', ink: '#1d1530', up: '#ffd54a'}

// One face of a core: local x along the face, wall plane at z=0, dressing out to -.2.
function face(b, c, L, h, kind, dw, seed) {
  // on the guest side only a hatch's door face wears crew blue; the other sides belong to the land they stand in
  const freight = kind === 'freight' && (!!dw || ['crew', 'under'].includes(c.k)),
    body = freight ? '#2c4560' : c.body,
    frameCol = freight ? '#5d7f9a' : c.frame
  b.box(L, h, PROUD, 0, h / 2, -PROUD / 2, {c: [body, mix(body, '#000000', 0.18)]})
  // base and cornice
  b.box(L + 0.08, 0.34, 0.17, 0, 0.17, -0.085, {c: freight ? '#1d2a3c' : c.deep, bevel: 0.025})
  b.box(L + 0.08, 0.06, 0.19, 0, 0.37, -0.095, {c: freight ? '#ff9a52' : c.metal})
  b.box(L + 0.1, 0.16, 0.2, 0, h - 0.08, -0.1, {c: freight ? '#5d7f9a' : c.frame, bevel: 0.04})
  b.box(L + 0.06, 0.06, 0.17, 0, h - 0.19, -0.085, {c: c.metal})
  b.box(L, 0.2, 0.1, 0, h - 0.34, -0.05, {c: freight ? '#1d2a3c' : c.deep})
  const n = Math.max(2, Math.round((L - 0.4) / 1.1))
  for (let i = 0; i < n; i++)
    b.box(0.1, 0.12, 0.05, -L / 2 + 0.2 + ((L - 0.4) * (i + 0.5)) / n, h - 0.33, -0.12, {c: freight ? '#ff9a52' : c.metal})
  const half = dw ? dw / 2 + 0.34 : 0,
    dh = Math.min(h - 0.95, freight ? 2.9 : 2.55)
  if (h > 4.6) {
    const y = 3.95,
      hh = h - y - 0.55
    b.box(L, 0.12, 0.15, 0, y - 0.06, -0.075, {c: freight ? '#5d7f9a' : c.frame, bevel: 0.03})
    b.box(L, 0.04, 0.12, 0, y - 0.15, -0.06, {c: freight ? '#ff9a52' : c.metal})
    const m = Math.max(1, Math.round((L - 0.4) / 2.2)),
      pw = (L - 0.4) / m
    for (let i = 0; i < m; i++) {
      const x = -L / 2 + 0.2 + pw * (i + 0.5)
      b.box(pw - 0.16, hh, 0.05, x, y + hh / 2 + 0.07, -0.06, {c: freight ? '#46668a' : c.frame, bevel: 0.012})
      b.box(pw - 0.32, hh - 0.16, 0.03, x, y + hh / 2 + 0.07, -0.09, {c: freight ? '#1d2a3c' : c.deep})
      if (!freight) {
        if (i % 2 === 0) b.box(0.09, hh - 0.36, 0.02, x, y + hh / 2 + 0.07, -0.11, {c: mix(c.dark, c.glow, 0.6), glow: true})
        else b.box(pw - 0.6, 0.07, 0.02, x, y + hh / 2 + 0.07, -0.11, {c: c.metal})
      }
    }
  }
  // panels in whatever width the door leaves
  const spans = dw
    ? [[-L / 2 + 0.22, -half], [half, L / 2 - 0.22]]
    : [[-L / 2 + 0.22, L / 2 - 0.22]]
  for (const [x0, x1] of spans) {
    const w = x1 - x0
    if (w < 0.45) continue
    const m = Math.max(1, Math.round(w / (freight ? 4.5 : 2.6)))
    for (let i = 0; i < m; i++) {
      const pw = w / m,
        x = x0 + pw * (i + 0.5),
        ptop = Math.min(h - 0.62, 3.4)
      if (freight) {
        // a ribbed apron, and a riveted plate with the Wheel stencilled on it
        const ph = ptop - 2,
          py = (ptop + 2) / 2,
          r = Math.min(pw * 0.36, ph * 0.4),
          k = Math.max(2, Math.round((pw - 0.3) / 0.24))
        b.box(pw - 0.14, 0.95, 0.04, x, 0.95, -0.06, {c: '#5d7f9a', bevel: 0.012})
        for (let j = 0; j < k; j++)
          b.box(0.07, 0.78, 0.035, x - (pw - 0.34) / 2 + ((pw - 0.34) * j) / (k - 1), 0.95, -0.09, {c: '#6f92ac', bevel: 0.008})
        b.box(pw - 0.14, ph, 0.04, x, py, -0.06, {c: ['#3c5876', '#4c6f94'], bevel: 0.012})
        for (const sx of [-1, 1])
          for (const sy of [-1, 1]) b.ball(0.026, x + sx * (pw / 2 - 0.15), py + sy * (ph / 2 - 0.08), -0.085, {c: '#c9dde0', detail: 0})
        if (r > 0.16) {
          b.ring(r, 0.028, x, py, -0.085, {c: '#c9dde0', n: 20, m: 4})
          b.ring(r * 0.72, 0.014, x, py, -0.085, {c: '#c9dde0', n: 16, m: 3})
          for (let j = 0; j < 4; j++) b.box(0.026, r * 1.94, 0.014, x, py, -0.088, {c: '#c9dde0', rz: (j * PI) / 4})
          for (let j = 0; j < 8; j++)
            b.box(r * 0.26, r * 0.2, 0.02, x + r * 1.02 * cos((j * PI) / 4), py + r * 1.02 * sin((j * PI) / 4), -0.1, {
              c: '#ff9a52',
              bevel: 0.006,
            })
          b.cyl(r * 0.2, 0.03, x, py, -0.1, {c: '#ff9a52', rx: PI / 2, n: 8})
        }
        continue
      }
      const hw = Math.min(pw / 2 - 0.1, 1.05),
        top = Math.min(ptop, 3.3),
        {s, pts} = head(c, hw, top, 0.6),
        scene = hw > 0.55 && h > 3.2 && (seed + i) % 3 < 2
      // a blind arch, never an empty one: the land's own picture in most of them, its crest between two bands in the rest
      b.at(x, 0, 0, 0, () => {
        b.slab([[-hw, 0.62], [hw, 0.62], ...pts.slice().reverse()], 0.03, 0, 0, -0.055, {
          c: hw > 0.55 ? [mix(c.deep, c.mid, 0.12), mix(c.deep, c.mid, 0.5)] : mix(c.dark, c.deep, 0.35),
        })
        trim(b, c, pts, 0.62, -0.09, 0.04, c.metal)
        if (scene) picture(b, c, 2 * hw - 0.16, 0.72, s + (top - s) * 0.4)
        else if (hw > 0.3) {
          const y = Math.min(1.85, ptop - 0.6),
            r = Math.min(0.36, hw * 0.42)
          crest(b, c, 0, y, -0.11, r)
          if (hw > 0.55)
            for (const [y0, k] of [[y - r - 0.34, 1], [y + r + 0.34, -1]]) {
              b.box(hw * 1.5, 0.03, 0.03, 0, y0, -0.085, {c: c.metal})
              for (const q of [-0.5, 0, 0.5])
                b.box(0.09, 0.09, 0.03, q * hw * 1.1, y0 + k * 0.09, -0.085, {c: c.light, rz: PI / 4, bevel: 0.01})
            }
        }
      })
    }
  }
  if (dw) (({lift: liftDoor, stair: stairDoor, freight: freightDoor})[kind] || stairDoor)(b, c, dw, dh, h)
}

function callPlate(b, x) {
  // one body everywhere, at 0.9 m
  b.box(0.2, 0.34, 0.07, x, 0.9, -0.155, {c: SIGNAL.body, bevel: 0.015})
  b.cyl(0.045, 0.04, x, 0.95, -0.195, {c: SIGNAL.ink, rx: PI / 2, n: 8})
  b.cyl(0.028, 0.05, x, 0.95, -0.198, {c: SIGNAL.up, rx: PI / 2, n: 8, glow: true})
  b.box(0.1, 0.03, 0.02, x, 0.82, -0.198, {c: SIGNAL.ink})
}

function liftDoor(b, c, dw, dh, h) {
  const hw = dw / 2
  // deep surround: jambs, head and threshold
  for (const k of [-1, 1]) {
    b.box(0.26, dh + 0.1, 0.2, k * (hw + 0.13), (dh + 0.1) / 2, -0.1, {c: c.frame, bevel: 0.035})
    b.box(0.06, dh, 0.19, k * (hw + 0.01), dh / 2, -0.1, {c: c.metal})
    b.box(0.32, 0.44, 0.22, k * (hw + 0.13), 0.22, -0.11, {c: c.deep, bevel: 0.03})
  }
  b.box(dw + 0.56, 0.24, 0.2, 0, dh + 0.12, -0.1, {c: c.frame, bevel: 0.035})
  b.box(dw + 0.1, 0.04, 0.24, 0, 0.02, -0.12, {c: c.metal})
  // two leaves with a dark seam, a light lower panel and a tall slot window each
  b.box(0.02, dh, 0.05, 0, dh / 2, -0.065, {c: '#100a1c'})
  for (const k of [-1, 1]) {
    const x = k * (hw / 2 + 0.005),
      w = hw - 0.02
    b.box(w, dh - 0.02, 0.07, x, dh / 2, -0.075, {c: [mix(c.bronze, c.deep, 0.15), mix(c.metal, c.bronze, 0.35)], bevel: 0.01})
    b.box(w - 0.2, 0.86, 0.02, x, 0.63, -0.118, {c: c.metal, bevel: 0.006})
    b.box(0.14, dh - 1.55, 0.02, k * 0.2, (dh + 1.1) / 2, -0.116, {c: mix(c.dark, c.glow, 0.4), glow: true})
    b.box(0.19, dh - 1.49, 0.015, k * 0.2, (dh + 1.1) / 2, -0.11, {c: c.metal})
    b.ball(0.07, k * w * 0.62, 1.55, -0.125, {c: c.light, gem: true})
  }
  // the raised ring round the door: bronze bed with a glowing line on it
  const top = Math.min(h - 0.66, dh + 0.46),
    {pts} = head(c, hw + 0.34, top, dh * 0.55)
  const P = c.k === 'clock' ? head({...c, k: 'collect'}, hw + 0.34, top, dh * 0.55).pts : pts
  trim(b, c, P, 0.44, -0.15, 0.075, c.bronze)
  trim(b, c, P, 0.44, -0.218, 0.026, c.glow, true)
  // floor dial above the door
  const dy = Math.min(h - 0.82, top + 0.16),
    r = 0.3
  b.cyl(r + 0.05, 0.06, 0, dy, -0.18, {c: c.metal, rx: PI / 2, n: 10})
  b.cyl(r, 0.08, 0, dy, -0.182, {c: SIGNAL.body, rx: PI / 2, n: 10})
  for (let i = 0; i < 4; i++) {
    const a = PI * (0.82 - i * 0.213)
    b.box(0.05, 0.075, 0.02, r * 0.7 * cos(a), dy + r * 0.7 * sin(a), -0.23, {c: SIGNAL.ink, rz: a - PI / 2})
  }
  b.box(0.035, r * 0.62, 0.025, 0.075, dy + 0.07, -0.242, {c: '#e8482f', rz: -0.82})
  b.cyl(0.05, 0.04, 0, dy, -0.245, {c: SIGNAL.ink, rx: PI / 2, n: 8})
  callPlate(b, hw + 0.46)
}

function stairDoor(b, c, dw, dh, h) {
  const hw = dw / 2,
    top = Math.min(h - 0.6, dh + 0.3),
    {pts} = head(c, hw + 0.04, top, 1.2)
  // dark way through, with the flight showing as lit treads
  b.slab([[-hw, 0], [hw, 0], ...pts.slice().reverse()], 0.02, 0, 0, -0.05, {c: '#0d0818'})
  for (let i = 0; i < 6; i++) {
    const y = 0.16 + i * 0.2,
      x0 = -hw * 0.05 + i * hw * 0.14
    b.box(hw - x0, 0.03, 0.02, (x0 + hw) / 2, y, -0.07, {c: mix(c.glow, '#0d0818', 0.25 + i * 0.09), glow: true})
    b.box(hw - x0, 0.16, 0.015, (x0 + hw) / 2, y - 0.1, -0.064, {c: mix(c.deep, c.mid, 0.45 - i * 0.06)})
  }
  b.bar([[-hw * 0.05, 1.05, -0.1], [hw * 0.8, 2.0, -0.1]], 0.022, {c: c.glow, n: 4, glow: true, smooth: false})
  // surround following the land's arch
  spandrel(b, pts, hw + 0.26, 0, Math.min(h - 0.46, top + 0.14), 0.14, -0.11, [c.frame, c.frame])
  trim(b, c, pts, 0.36, -0.19, 0.04, c.metal)
  // one leaf held open
  const lw = hw * 0.82,
    x = -hw + lw / 2
  b.box(lw, dh - 0.1, 0.07, x, (dh - 0.1) / 2 + 0.03, -0.12, {c: c.seat, bevel: 0.02})
  b.box(lw - 0.18, 0.62, 0.02, x, 0.47, -0.165, {c: c.seatd, bevel: 0.006})
  b.cyl(lw * 0.3, 0.02, x, 1.62, -0.162, {c: mix(c.glow, c.seat, 0.2), glow: true, rx: PI / 2, n: 14})
  b.ring(lw * 0.31, 0.045, x, 1.62, -0.17, {c: c.metal, n: 16, m: 4})
  b.box(0.03, lw * 0.6, 0.02, x, 1.62, -0.175, {c: c.metal})
  b.box(0.06, 0.34, 0.06, x + lw / 2 - 0.12, 1.05, -0.18, {c: c.metal, bevel: 0.01})
  // running strip at the sill and up the jambs
  b.box(dw, 0.03, 0.2, 0, 0.015, -0.12, {c: c.glow, glow: true})
  for (const k of [-1, 1])
    for (let i = 0; i < 8; i++) b.box(0.04, 0.16, 0.02, k * (hw + 0.15), 0.5 + i * 0.26, -0.19, {c: c.glow, glow: true})
  crest(b, c, 0, Math.min(h - 0.62, top + 0.2), -0.2, 0.16)
}

function freightDoor(b, c, dw, dh) {
  const hw = dw / 2,
    or = '#ff9a52',
    dk = '#1d2a3c'
  for (const k of [-1, 1]) {
    b.box(0.22, dh + 0.06, 0.18, k * (hw + 0.11), (dh + 0.06) / 2, -0.09, {c: '#5d7f9a', bevel: 0.04})
    b.box(0.26, 0.8, 0.2, k * (hw + 0.11), 0.4, -0.1, {c: dk, bevel: 0.05})
  }
  // roll-up slats
  b.box(dw, dh, 0.03, 0, dh / 2, -0.045, {c: dk})
  const n = Math.round(dh / 0.2)
  for (let i = 0; i < n; i++)
    b.box(dw - 0.04, dh / n - 0.025, 0.05, 0, (dh / n) * (i + 0.5), -0.075, {c: i % 2 ? '#7d99ac' : '#8faabb', bevel: 0.012})
  b.box(0.5, 0.3, 0.02, 0, 1.55, -0.105, {c: dk})
  b.box(0.4, 0.2, 0.02, 0, 1.55, -0.115, {c: '#c9dde0'})
  // chevron band over the door
  const by = dh + 0.24
  b.box(dw + 0.5, 0.36, 0.14, 0, by, -0.07, {c: dk, bevel: 0.02})
  const m = Math.floor((dw + 0.3) / 0.34)
  for (let i = 0; i < m; i++) {
    const x = -(m - 1) * 0.17 + i * 0.34
    for (const [s, o] of [[1, -1], [-1, 1]])
      b.box(0.09, 0.19, 0.02, x, by + o * 0.07, -0.15, {c: or, rz: s * 0.75})
  }
  // bumper rails on stubs
  for (const k of [-1, 1])
    for (const y of [0.32, 0.92]) {
      b.cyl(0.05, 0.5, k * (hw + 0.42), y, -0.15, {c: or, rz: PI / 2, n: 8})
      for (const s of [-1, 1]) b.box(0.06, 0.08, 0.16, k * (hw + 0.42) + s * 0.2, y, -0.08, {c: dk})
    }
  callPlate(b, -hw - 0.5)
}

function cornerPost(b, c, h, kind) {
  if (kind === 'trunk') {
    const lo = c.k === 'tide' ? '#4a2c3c' : '#62412f',
      hi = c.k === 'tide' ? '#a87868' : '#b88660'
    b.bar(
      [[0, 0, 0], [0.02, h * 0.3, 0.01], [-0.02, h * 0.65, -0.01], [0, h, 0]],
      t => 0.19 - 0.07 * t + 0.025 * sin(t * 13),
      {c: [lo, hi], seg: 9},
    )
    return
  }
  const freight = kind === 'freight'
  b.box(0.34, 0.5, 0.34, 0, 0.25, 0, {c: freight ? '#1d2a3c' : c.deep, bevel: 0.05})
  b.box(0.24, h - 0.5, 0.24, 0, 0.5 + (h - 0.5) / 2, 0, {c: freight ? '#5d7f9a' : c.frame, bevel: 0.05})
  b.box(0.31, 0.2, 0.31, 0, h - 0.1, 0, {c: freight ? '#ff9a52' : c.metal, bevel: 0.04})
  if (freight) for (let i = 0; i < 3; i++) b.box(0.27, 0.12, 0.27, 0, 0.7 + i * 0.26, 0, {c: '#ff9a52'})
  else {
    b.box(0.29, 0.07, 0.29, 0, 1.05, 0, {c: c.metal})
    b.box(0.29, 0.07, 0.29, 0, h - 0.62, 0, {c: c.metal})
    // every side carries a sunk strip and a row of studs, so the post still reads from half a metre
    b.around(4, () => {
      b.box(0.14, h - 1.95, 0.02, 0, (h + 0.43) / 2, -0.118, {c: [c.deep, c.body]})
      for (const s of [-1, 1]) b.box(0.014, h - 1.95, 0.03, s * 0.075, (h + 0.43) / 2, -0.12, {c: c.metal})
      for (let y = 1.4; y < h - 0.8; y += 0.42) b.box(0.055, 0.055, 0.02, 0, y, -0.13, {c: c.metal, rz: PI / 4})
    })
  }
}

// The silhouette over the shops. Footprint w x d (local centre), base at y=0.
function crownTop(b, c, w, d) {
  const r = (Math.min(w, d) / 2) * 0.92
  const drum = (n, R, hh, y, col, o = {}) => b.cyl(R, hh, 0, y, 0, {c: col, n, ...o})
  b.box(w + 0.04, 0.14, d + 0.04, 0, 0.07, 0, {c: c.body, bevel: 0.04})
  const finial = (y, x = 0) => {
    switch (c.k) {
      case 'tide':
        b.ball(0.2, x, y + 0.18, 0, {c: c.pop, gem: true, s: [1, 1.5, 1]})
        break
      case 'star':
        for (const ry of [0, PI / 2]) b.slab(star8(0.42, 0.16), 0.06, x, y + 0.36, 0, {c: c.pop, ry})
        break
      case 'clock':
        gear(b, x, y + 0.3, 0, 0.3, 10, 0.05, c.metal, c.deep, 0.09)
        break
      case 'midway':
        b.cyl(0.02, 0.5, x, y + 0.2, 0, {c: c.metal, n: 5})
        b.tri([x, y + 0.46, 0], [x, y + 0.26, 0], [x + 0.4, y + 0.36, 0], {c: c.pop})
        b.tri([x, y + 0.46, 0], [x + 0.4, y + 0.36, 0], [x, y + 0.26, 0], {c: c.pop})
        break
      case 'cloud':
        b.slab(moon(0.34), 0.1, x, y + 0.32, 0, {c: c.glow, glow: true, rz: -0.3})
        break
      case 'paper':
        b.slab(star5(0.32, 0.14), 0.08, x, y + 0.3, 0, {c: '#e8482f'})
        break
      default:
        b.cyl(0.04, 0.2, x, y + 0.1, 0, {c: c.metal, n: 6})
        b.ball(0.14, x, y + 0.3, 0, {c: c.glow, glow: true, detail: 0})
    }
  }
  switch (c.k) {
    case 'tide':
      drum(8, r * 0.8, 0.3, 0.29, c.frame)
      b.lathe(
        [[r * 0.8, 0], [r * 0.9, 0.3], [r * 0.7, 0.65], [r * 0.3, 0.95], [0.04, 1.3]],
        0,
        0.44,
        0,
        {c: [c.seat, mix(c.seat, '#8ff0e8', 0.4)], n: 8},
      )
      b.around(8, () =>
        b.bar(
          [[0, 0.3, -r * 0.82], [0, 0.75, -r * 1.02], [0, 1.15, -r * 0.7], [0, 1.0, -r * 0.62]],
          t => 0.06 - 0.04 * t,
          {c: c.metal, n: 4, seg: 8},
        ),
      )
      finial(1.68)
      break
    case 'star':
      for (const [k, y] of [[0.92, 0.29], [0.66, 0.59], [0.42, 0.89]])
        (b.box(w * k, 0.3, d * k, 0, y, 0, {c: k === 0.66 ? c.frame : c.mid, bevel: 0.06}),
          b.box(w * k + 0.06, 0.05, d * k + 0.06, 0, y + 0.15, 0, {c: c.metal}))
      for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(0.12, 0.55, 0.12, x * w * 0.4, 0.42, z * d * 0.4, {c: c.metal, bevel: 0.03})
      finial(1.05)
      break
    case 'pipe':
    case 'yard':
    case 'crew':
    case 'under': {
      const col = c.k === 'crew' ? c.metal : c.k === 'under' ? c.frame : c.k === 'yard' ? c.seat : c.bronze
      for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(0.1, 0.5, 0.1, x * r * 0.55, 0.39, z * r * 0.55, {c: c.deep})
      drum(10, r * 0.82, 0.85, 1.05, col)
      for (const y of [0.72, 1.38]) drum(10, r * 0.87, 0.09, y, c.metal)
      b.lathe([[r * 0.86, 0], [r * 0.5, 0.22], [0.05, 0.36]], 0, 1.47, 0, {c: c.k === 'yard' ? c.seatd : c.frame, n: 10})
      finial(1.78)
      b.bar([[r * 0.82, 1.0, 0], [r * 0.98, 1.0, 0], [r * 0.98, 0.14, 0]], 0.07, {c: c.metal, n: 6, smooth: false})
      break
    }
    case 'dig':
      for (const x of [-1, 1])
        for (const z of [-1, 1]) b.box(0.16, 1.2, 0.16, x * r * 0.62, 0.72, z * r * 0.62, {c: '#a3653a', bevel: 0.03, rz: x * 0.08})
      for (const z of [-1, 1]) b.box(r * 1.6, 0.16, 0.16, 0, 1.36, z * r * 0.62, {c: '#6d4226', bevel: 0.03})
      for (const x of [-1, 1]) b.box(0.16, 0.16, r * 1.7, x * r * 0.55, 1.5, 0, {c: '#a3653a', bevel: 0.03})
      for (const z of [-1, 1]) {
        b.ring(0.34, 0.05, 0, 1.05, z * r * 0.62, {c: c.metal, n: 12, m: 4})
        for (let i = 0; i < 3; i++) b.box(0.04, 0.66, 0.04, 0, 1.05, z * r * 0.62, {c: c.metal, rz: (i * PI) / 3})
      }
      for (const [u, l, a, col] of [[0, 1.0, 0, c.light], [-0.4, 0.65, 0.5, c.pop], [0.4, 0.7, -0.5, c.mid]])
        crystal(b, u * r, 0.14, 0, 0.2, l, col, a)
      break
    case 'market':
    case 'midway': {
      const two = c.k === 'midway' ? ['#e9d3a6', c.seat] : ['#f6e0b0', c.seat]
      for (const x of [-1, 1]) for (const z of [-1, 1]) b.cyl(0.06, 0.5, x * r * 0.66, 0.39, z * r * 0.66, {c: c.metal, n: 6})
      for (let i = 0; i < 12; i++) {
        const a = (i * tau) / 12,
          q = ((i + 1) * tau) / 12,
          R = r * 1.02,
          p = j => [R * sin(j), 0.62, -R * cos(j)]
        b.tri(p(a), p(q), [0, 1.55, 0], {c: two[i % 2]})
        b.tri([R * sin(a), 0.62, -R * cos(a)], [R * sin((a + q) / 2), 0.44, -R * cos((a + q) / 2)], [R * sin(q), 0.62, -R * cos(q)], {
          c: two[(i + 1) % 2],
        })
      }
      drum(12, r * 1.02, 0.04, 0.62, c.metal)
      finial(1.52)
      break
    }
    case 'clock':
      drum(8, r * 0.78, 0.55, 0.41, c.frame)
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4
        b.box(0.09, 0.62, 0.09, r * 0.8 * sin(a), 0.44, r * 0.8 * cos(a), {c: c.metal})
      }
      b.lathe([[r * 0.92, 0], [r * 0.86, 0.28], [r * 0.6, 0.55], [r * 0.26, 0.72], [0.05, 0.8]], 0, 0.68, 0, {c: [c.seatd, c.frame], n: 8})
      drum(8, r * 0.95, 0.08, 0.7, c.metal)
      finial(1.46)
      break
    case 'collect':
      drum(8, r * 0.66, 0.45, 0.36, c.frame)
      b.ball(r * 0.72, 0, 0.95, 0, {c: '#cfeaff', glass: true, n: 10, s: [1, 1.05, 1]})
      b.lathe([[0, 0], [0.3, 0.1], [0.18, 0.35], [0.0, 0.5]], 0, 0.6, 0, {c: c.glow, glow: true, n: 6})
      for (let i = 0; i < 4; i++) b.ring(r * 0.73, 0.03, 0, 0.95, 0, {c: c.metal, ry: (i * PI) / 4, n: 16, m: 3})
      drum(8, r * 0.7, 0.08, 0.6, c.metal)
      finial(1.68)
      break
    case 'paper':
      for (const [k, y] of [[1, 0.14], [0.66, 0.8]]) {
        const hw = (w / 2) * k,
          hd = (d / 2) * k,
          t = y + 0.55,
          ex = 0.14
        const P = [[-hw - ex, y, -hd - ex], [hw + ex, y, -hd - ex], [hw + ex, y, hd + ex], [-hw - ex, y, hd + ex]],
          Q = [[-hw * 0.5, t, -hd * 0.5], [hw * 0.5, t, -hd * 0.5], [hw * 0.5, t, hd * 0.5], [-hw * 0.5, t, hd * 0.5]]
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4,
            col = i % 2 ? '#c9ae84' : '#f3e2bd'
          b.tri(P[i], P[j], Q[j], {c: col})
          b.tri(P[i], Q[j], Q[i], {c: col})
        }
        b.tri(Q[0], Q[1], Q[2], {c: '#e8482f'})
        b.tri(Q[0], Q[2], Q[3], {c: '#e8482f'})
        b.box(2 * hw + 2 * ex, 0.07, 2 * hd + 2 * ex, 0, y, 0, {c: '#e8482f'})
      }
      finial(1.3)
      break
    case 'cloud':
      for (const [x, y, z, R] of [
        [-0.45, 0.4, -0.2, 0.62],
        [0.4, 0.42, 0.15, 0.66],
        [0, 0.78, 0, 0.7],
        [-0.2, 0.34, 0.45, 0.5],
        [0.3, 0.3, -0.45, 0.5],
      ])
        b.ball(R * r, x * r, y, z * r, {c: '#f2dfd0', detail: 1, s: [1.1, 0.8, 1]})
      finial(1.25)
      break
    case 'orchard': {
      const R = r * 0.95
      for (let i = 0; i < 4; i++)
        b.at(0, 0, 0, (i * PI) / 4, () =>
          b.bar(
            [[-R, 0.14, 0], [-R * 0.82, 0.95, 0], [0, 1.45, 0], [R * 0.82, 0.95, 0], [R, 0.14, 0]],
            0.05,
            {c: '#8a6a45', n: 5, seg: 12},
          ),
        )
      b.lathe([[R * 0.96, 0], [R * 0.85, 0.6], [R * 0.55, 1.05], [0.03, 1.28]], 0, 0.14, 0, {c: '#bfeee0', glass: true, n: 8})
      b.cyl(0.06, 0.6, 0, 0.44, 0, {c: '#62412f', n: 6})
      for (let k = 0; k < 10; k++)
        b.at(0, 0, 0, (k * tau) / 10, () => leaf(b, 0, 0.7, 0, r * 0.7, (k % 3) * 0.5 + 0.3, k % 2 ? c.leaf2 : c.leaf, 0.18))
      b.ball(0.18, 0, 0.95, 0, {c: c.bloom, detail: 1, s: [1, 1.3, 1]})
      finial(1.45)
      break
    }
    default:
      finial(0.14)
  }
}

// Riser disguises: one face of the box.
function disguise(b, c, L, h, how, seed) {
  const R = rng(seed)
  b.box(L, h, PROUD, 0, h / 2, -PROUD / 2, {c: c.deep})
  if (how === 'tank') {
    const col = c.k === 'crew' ? '#5d7f9a' : c.k === 'under' ? c.mid : c.k === 'market' ? '#a8683a' : c.k === 'dig' ? '#8a5436' : c.bronze
    const n = Math.max(3, Math.round(L / 0.7))
    for (let i = 0; i < n; i++) {
      const w = L / n
      b.cyl(w * 0.54, h - 0.5, -L / 2 + w * (i + 0.5), 0.25 + (h - 0.5) / 2, -0.01, {
        c: i % 2 ? col : mix(col, '#ffffff', 0.13),
        n: 8,
        s: [1, 1, 0.3],
      })
    }
    for (const y of [0.55, h * 0.38, h * 0.68, h - 0.4]) {
      b.box(L + 0.08, 0.11, 0.19, 0, y, -0.095, {c: c.metal, bevel: 0.03})
      for (const k of [-1, 1]) b.ball(0.03, k * L * 0.3, y, -0.2, {c: c.deep, detail: 0})
    }
    b.box(L + 0.06, 0.25, 0.2, 0, 0.125, -0.1, {c: c.deep, bevel: 0.04})
    b.box(L + 0.06, 0.25, 0.2, 0, h - 0.125, -0.1, {c: c.frame, bevel: 0.05})
    b.cyl(0.24, 0.08, 0, h * 0.53, -0.15, {c: c.metal, rx: PI / 2, n: 12})
    b.cyl(0.18, 0.09, 0, h * 0.53, -0.152, {c: '#fff1c4', rx: PI / 2, n: 12})
    b.box(0.02, 0.15, 0.01, 0.04, h * 0.53 + 0.05, -0.2, {c: '#c0392b', rz: -0.6})
    if (seed % 3 !== 1) {
      for (const k of [-1, 1]) b.box(0.04, h - 0.4, 0.04, -L * 0.26 + k * 0.16, (h - 0.4) / 2 + 0.2, -0.175, {c: c.deep})
      for (let y = 0.5; y < h - 0.3; y += 0.32) b.box(0.32, 0.035, 0.035, -L * 0.26, y, -0.175, {c: c.metal})
    }
    b.bar([[L * 0.32, 0.4, -0.18], [L * 0.32, h * 0.3, -0.18]], 0.035, {c: c.pop, n: 5})
    b.ring(0.12, 0.022, L * 0.32, 1.0, -0.19, {c: c.pop, n: 10, m: 4})
  } else if (how === 'trunk') {
    // bark, not cloth: ridges of uneven girth that pinch and swell, broken by knots and limbs
    const lo = c.k === 'tide' ? '#4a2c3c' : '#62412f',
      hi = c.k === 'tide' ? '#a87868' : '#b88660'
    b.box(L, h, 0.02, 0, h / 2, -0.05, {c: '#2a1822'})
    const n = Math.max(3, Math.round(L / 0.6))
    for (let i = 0; i < n; i++) {
      const w = L / n,
        x = -L / 2 + w * (i + 0.5),
        j = (R() - 0.5) * 0.3,
        fat = 0.34 + R() * 0.2
      b.bar(
        [
          [x + j * 0.3, 0.02, -0.07],
          [x + j, h * (0.22 + R() * 0.12), -0.06],
          [x - j * 0.6, h * (0.5 + R() * 0.12), -0.07],
          [x + j * 0.8, h * (0.74 + R() * 0.1), -0.05],
          [x, h - 0.05, -0.04],
        ],
        t => w * (fat + 0.14 * sin(t * 11 + i * 2) - 0.1 * t),
        {c: i % 2 ? [lo, hi] : [lo, mix(hi, lo, 0.4)], seg: 12},
      )
      if (i % 2 === 0)
        b.bar(
          [[x, 0.8, -0.07], [x + j, 0.25, -0.13], [x + j * 2, 0.02, -0.16]],
          t => w * (0.42 - 0.22 * t),
          {c: lo, n: 5, seg: 4},
        )
    }
    for (const [k, y] of [[-1, h * 0.5], [1, h * 0.68]]) {
      const x = k * L * 0.3
      b.bar(
        [[x * 0.3, y - 0.5, -0.08], [x, y - 0.1, -0.14], [x + k * 0.22, y + 0.3, -0.16]],
        t => 0.12 - 0.07 * t,
        {c: hi, seg: 6},
      )
      for (let q = 0; q < 5; q++) leaf(b, x + k * 0.22, y + 0.32, -0.18 - q * 0.006, 0.34, (q - 2) * 0.75, q % 2 ? c.leaf2 : c.leaf, 0.2)
    }
    for (const k of [-1, 0, 1]) {
      const x = k * L * 0.33
      b.bar(
        [[x * 0.6, 1.25, -0.07], [x, 0.45, -0.11], [x * 1.25, 0.1, -0.14], [x * 1.4, 0, -0.16]],
        t => 0.17 - 0.11 * t,
        {c: hi, n: 6, seg: 8},
      )
    }
    for (let k = 0; k < 3; k++) {
      const x = (R() - 0.5) * L * 0.6,
        y = 1 + k * 1.15 + R() * 0.3
      if (y > h - 0.6) break
      if (k === 1) {
        b.ball(0.24, x, y, -0.1, {c: '#140c22', detail: 1, s: [0.8, 1.3, 0.3]})
        b.ring(0.22, 0.055, x, y, -0.14, {c: hi, n: 12, m: 4, s: [0.85, 1.35, 1]})
        b.ball(0.06, x, y - 0.12, -0.17, {c: c.glow, glow: true, detail: 0})
      } else {
        for (let i = 0; i < 3; i++) {
          const yy = y + i * 0.2,
            xx = x + (i - 1) * 0.14
          b.cyl(0.14 - i * 0.02, 0.05, xx, yy, -0.14, {c: c.bloom, n: 8, s: [1, 1, 0.5]})
          b.cyl(0.04, 0.08, xx, yy - 0.05, -0.11, {c: '#e9d3a6', n: 6})
        }
      }
    }
    for (let i = 0; i < Math.round(L * 6); i++)
      leaf(
        b,
        -L / 2 + L * R(),
        h - 0.1 - R() * 0.45,
        -0.12 - R() * 0.07,
        0.26 + R() * 0.2,
        PI + (R() - 0.5) * 2,
        R() > 0.5 ? c.leaf2 : c.leaf,
        0.17,
      )
  } else if (how === 'books') {
    const wood = ['#4a2b36', '#62412f']
    b.box(L + 0.06, 0.34, 0.2, 0, 0.17, -0.1, {c: wood[0], bevel: 0.03})
    b.box(L + 0.06, 0.18, 0.2, 0, h - 0.09, -0.1, {c: wood[1], bevel: 0.04})
    for (const k of [-1, 1]) b.box(0.12, h - 0.5, 0.18, k * (L / 2 - 0.06), 0.34 + (h - 0.52) / 2, -0.09, {c: wood[1], bevel: 0.02})
    const sh = Math.floor((h - 0.55) / 0.62),
      gh = (h - 0.52) / sh
    for (let j = 0; j < sh; j++) {
      const y = 0.34 + gh * j
      b.box(L - 0.2, 0.06, 0.19, 0, y + 0.03, -0.095, {c: wood[1]})
      let x = -L / 2 + 0.16
      while (x < L / 2 - 0.22) {
        const w = 0.13 + R() * 0.13,
          hh = gh * (0.55 + R() * 0.33),
          col = ['#e8482f', '#434184', '#f3e2bd', '#2f8a8a', '#e8c57c', '#8f2742'][(R() * 6) | 0]
        if (R() < 0.1) {
          toy(b, (R() * 8) | 0, x + 0.16, y + 0.06, -0.11, 1.1, TOYS[(R() * 9) | 0], '#2a1d3d')
          x += 0.34
          continue
        }
        const f = -0.14 - R() * 0.04,
          a = y + 0.06,
          t = a + hh
        b.tri([x, a, f], [x + w, a, f], [x + w, t, f], [x, a, f], [x + w, t, f], [x, t, f], {c: col})
        b.tri([x, t, f], [x + w, t, f], [x + w, t, -0.04], [x, t, f], [x + w, t, -0.04], [x, t, -0.04], {c: mix(col, '#000000', 0.3)})
        x += w + 0.014
      }
    }
  } else {
    // clock tower: rusticated shaft and a lit dial near the top
    for (let j = 0; j < Math.floor((h - 2) / 0.42); j++)
      b.box(L - 0.1, 0.36, 0.1, 0, 0.62 + j * 0.42, -0.05, {c: j % 2 ? c.body : c.frame, bevel: 0.025})
    b.box(L + 0.08, 0.34, 0.2, 0, 0.17, -0.1, {c: c.deep, bevel: 0.04})
    b.box(L + 0.08, 0.16, 0.2, 0, h - 0.08, -0.1, {c: c.frame, bevel: 0.04})
    const r = Math.min(L * 0.4, 0.72),
      y = h - 0.3 - r
    b.box(L - 0.04, 2 * r + 0.2, 0.07, 0, y, -0.07, {c: c.deep})
    b.ring(r, 0.07, 0, y, -0.13, {c: c.metal, n: 24, m: 5})
    b.cyl(r, 0.05, 0, y, -0.105, {c: mix(c.glow, '#ffffff', 0.3), glow: true, rx: PI / 2, n: 24})
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6
      b.box(0.04, i % 3 ? 0.08 : 0.15, 0.015, r * 0.8 * cos(a), y + r * 0.8 * sin(a), -0.14, {c: c.deep, rz: a - PI / 2})
    }
    b.box(0.055, r * 0.5, 0.02, -r * 0.16, y + r * 0.14, -0.155, {c: c.deep, rz: 0.85})
    b.box(0.035, r * 0.75, 0.02, r * 0.2, y + r * 0.2, -0.17, {c: c.deep, rz: -0.8})
    b.cyl(0.06, 0.04, 0, y, -0.18, {c: c.metal, rx: PI / 2, n: 8})
    const {pts} = head(c, Math.min(L * 0.3, 0.5), 2.1, 0.6)
    b.slab([[pts[0][0], 0.62], [pts.at(-1)[0], 0.62], ...pts.slice().reverse()], 0.02, 0, 0, -0.11, {c: '#0d0818'})
    trim(b, c, pts, 0.62, -0.13, 0.045, c.metal)
    b.box(0.04, 0.7, 0.02, 0, 1.45, -0.135, {c: c.metal})
    b.cyl(0.16, 0.04, 0, 1.05, -0.15, {c: c.metal, rx: PI / 2, n: 12})
  }
}

function doorMap(doors) {
  const out = {}
  if (!doors) return out
  if (Array.isArray(doors))
    for (const d of doors) {
      if (typeof d === 'string') out[d] = true
      else if (Array.isArray(d)) out[d[0]] = d[1] || true
      else out[d.side || d.s] = d.w || d.width || true
    }
  else Object.assign(out, doors)
  return out
}

export function core({land, level = '0', y = 0, h = 5.5, box: [x, z, w, d], kind = 'riser', doors, tag = '', crown = true}) {
  const c = pal(land),
    pile = c.k + '|' + level,
    H = Math.round(h * 10) / 10,
    D = doorMap(doors),
    seed = [...String(tag)].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) | 0, 7) & 255
  const sides = {S: [[x, z], [x + w, z]], E: [[x + w, z], [x + w, z + d]], N: [[x + w, z + d], [x, z + d]], W: [[x, z + d], [x, z]]}
  let tris = 0
  for (const [side, [a, b]] of Object.entries(sides)) {
    const F = frame(a, b),
      [mx, mz] = F.at(F.L / 2),
      L = Math.round(F.L * 10) / 10
    let dw = D[side]
    if (dw === true) dw = {lift: 1.8, stair: 2.2, freight: 2.4}[kind] || 1.2
    if (dw) dw = Math.round(Math.min(dw, F.L - (kind === 'stair' ? 0.7 : 1.15)) * 10) / 10
    const how = DISGUISE[c.k]
    const g =
      kind === 'riser'
        ? part(`r|${c.k}|${L}|${H}|${seed % 3}`, q => disguise(q, c, L, H, how, (seed % 3) + 2))
        : part(`f|${c.k}|${kind}|${L}|${H}|${dw || 0}|${seed % 3}`, q => face(q, c, L, H, kind, dw || 0, seed % 3))
    tris += stamp(g, pile, mx, y, mz, F.ang, F.L / L)
  }
  const post_ =
    kind === 'riser' && DISGUISE[c.k] === 'trunk' ? 'trunk' : kind === 'freight' && !['crew', 'under'].includes(c.k) ? 'lift' : kind
  const P = part(`cp|${c.k}|${post_}|${H}`, q => cornerPost(q, c, H, post_), true, false)
  for (const [px, pz] of [[x, z], [x + w, z], [x + w, z + d], [x, z + d]])
    tris += stamp(P, pile, px, y, pz)
  if (crown) {
    // long boxes (stairs) get one crown in the middle rather than a stretched one
    const cw = Math.min(w, d * 1.25),
      cd = Math.min(d, w * 1.25)
    const tree = kind === 'riser' && DISGUISE[c.k] === 'trunk'
    const K = part(
      `cr|${c.k}|${kind === 'freight' ? 'f' : tree ? 't' : ''}|${cw.toFixed(1)}|${cd.toFixed(1)}`,
      q => (kind === 'freight' ? freightCrown(q, cw, cd) : tree ? canopy(q, c, cw, cd) : crownTop(q, c, cw, cd)),
      false,
      false,
    )
    tris += stamp(K, pile, x + w / 2, y + h, z + d / 2)
    // a long box keeps a flat lid either side of the crown
    if (Math.max(w, d) > Math.min(w, d) * 1.25)
      tris += stamp(
        part(`lid|${c.k}|${w}|${d}`, q => q.box(w, 0.1, d, 0, 0.05, 0, {c: c.deep}), false, false),
        pile,
        x + w / 2,
        y + h,
        z + d / 2,
      )
  }
  return tris
}

function canopy(b, c, w, d) {
  const R = rng(5),
    r = Math.max(w, d) / 2
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5
    b.bar(
      [[0, 0, 0], [cos(a) * r * 0.45, 0.45, sin(a) * r * 0.45], [cos(a) * r * 0.8, 0.7, sin(a) * r * 0.8]],
      t => 0.15 - 0.09 * t,
      {c: '#62412f', n: 5, seg: 6},
    )
  }
  for (const [x, y, z, q] of [
    [0, 1.2, 0, 0.8],
    [-0.75, 0.82, -0.15, 0.55],
    [0.72, 0.9, 0.2, 0.6],
    [0.1, 0.8, -0.75, 0.55],
    [-0.15, 0.85, 0.75, 0.55],
    [0.35, 1.6, -0.1, 0.5],
  ])
    b.ball(q * r * 0.75, x * r, y, z * r, {c: [c.leaf, c.leaf2], detail: 0, s: [1.15, 0.7, 1.15]})
  for (let i = 0; i < 16; i++) {
    const a = R() * tau,
      q = r * (0.55 + R() * 0.55)
    leaf(b, cos(a) * q, 0.55 + R() * 0.95, sin(a) * q - 0.1, 0.3, PI + (R() - 0.5) * 2.4, R() > 0.5 ? c.leaf2 : c.leaf, 0.18)
  }
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9
    b.ball(0.09, cos(a) * r * 0.86, 0.75 + (i % 3) * 0.3, sin(a) * r * 0.86, {c: c.bloom, detail: 0})
  }
}

function freightCrown(b, w, d) {
  // a quiet winch head, no lamp to draw a queue
  b.box(w * 0.9, 0.3, d * 0.9, 0, 0.15, 0, {c: '#2c4560', bevel: 0.08})
  for (const x of [-1, 1]) {
    b.box(0.14, 0.7, 0.14, x * w * 0.28, 0.6, 0, {c: '#5d7f9a', bevel: 0.03})
    b.box(0.1, 0.1, d * 0.6, x * w * 0.28, 0.5, 0, {c: '#1d2a3c'})
  }
  b.cyl(0.3, w * 0.5, 0, 0.95, 0, {c: '#ff9a52', rz: PI / 2, n: 10})
  for (const x of [-1, 1]) b.cyl(0.4, 0.08, x * w * 0.22, 0.95, 0, {c: '#1d2a3c', rz: PI / 2, n: 10})
  b.box(w * 0.72, 0.12, 0.12, 0, 1.38, 0, {c: '#ff9a52', bevel: 0.03})
}
