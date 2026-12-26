// Twelve back-to-back arcade cabinets: COMET TOSS, TIDE HOP, GEAR LOOP, STAR SKIFF, GOO RUSH, MOON MOTH.
// Each has beveled side walls, neon piping, 3D lettering marquee, recessed alien-game screen, joystick/buttons, and coin door.
import {Set3, block, slab, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {star, cog} from '../../../style/pbr/parts.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {
  GOLD,
  RICH_GOLD,
  IRON,
  CHROME,
  CAB_MAG,
  CAB_BLUE,
  CAB_GOLD,
  CAB_ORA,
  CAB_LIME,
  CAB_VIO,
  CAB_DARK,
  NEON_PINK,
  NEON_CYAN,
  NEON_GOLD,
  NEON_ORA,
  NEON_LIME,
  NEON_BLUE,
  BULB,
  BULB_SOFT,
  CREAM_TEXT,
  RED_ACCENT,
  TICKET,
} from './looks.mjs'

export const ready = true

const GAMES = [
  {name: 'MOON MOTH', look: CAB_VIO, neon: NEON_PINK, kind: 'moth'},
  {name: 'GOO RUSH', look: CAB_LIME, neon: NEON_LIME, kind: 'goo'},
  {name: 'STAR SKIFF', look: CAB_ORA, neon: NEON_ORA, kind: 'skiff'},
  {name: 'GEAR LOOP', look: CAB_GOLD, neon: NEON_GOLD, kind: 'gear'},
  {name: 'TIDE HOP', look: CAB_BLUE, neon: NEON_CYAN, kind: 'tide'},
  {name: 'COMET TOSS', look: CAB_MAG, neon: NEON_PINK, kind: 'comet', note: true},
]

// Matches showground.mjs ROW = {x0: 28.75, z: 26.65, n: 6, pitch: 1.13} in room frame (origin [37.4, 6.05, -23.8]).
const X0 = -8.65
const PITCH = 1.13
const Z_CENTER = -2.85

// Classic faceted arcade cabinet side silhouette in local (z_depth, y_height) where front faces +z.
const SIDE_OUTLINE = [
  [-0.44, 0.0],
  [0.42, 0.0],
  [0.42, 0.72],
  [0.48, 0.94],
  [0.44, 1.06],
  [0.10, 1.18],
  [0.16, 1.66],
  [0.44, 1.76],
  [0.36, 2.08],
  [-0.44, 2.00],
]

function addScreenScene(s, cx, cz, ry, kind) {
  // Helper to place screen elements in local cabinet coords (front +z, screen center around y=1.42, z=0.14 tilted back)
  const dir = ry === 0 ? 1 : -1
  const sx = x => cx + dir * x
  const sz = z => cz + dir * z

  // Glowing screen backdrop tailored to each game so the monitors radiate colorful light
  const screenBg =
    kind === 'comet'
      ? {a: '#382278', c: '#7a52d8', k: [1.1]}
      : kind === 'tide'
        ? {a: '#1c7cc8', c: '#62e0ff', k: [1.3]}
        : kind === 'gear'
          ? {a: '#6e4018', c: '#ffc450', k: [1.1]}
          : {a: '#2c1858', c: '#6442a8', k: [0.95]}
  s.add('lamp', block(0.68, 0.46, 0.024, 0.005), {
    at: [cx, 1.42, sz(0.115)],
    turn: [dir * -0.14, ry, 0],
    ...screenBg,
  })
  // Dark screen bezel frame around the monitor
  s.add('enamel', block(0.76, 0.54, 0.02, 0.006), {
    at: [cx, 1.42, sz(0.10)],
    turn: [dir * -0.14, ry, 0],
    ...CAB_DARK,
  })

  if (kind === 'comet') {
    // Glowing rings, stars, and a cute magenta alien orb in space!
    s.add('lamp', ring(0.13, 0.012, {n: 18, m: 5}), {
      at: [sx(0.02), 1.36, sz(0.14)],
      turn: [dir * 1.15, ry, 0.25],
      ...NEON_GOLD,
    })
    s.add('lamp', ball(0.068, 1), {at: [sx(0.04), 1.48, sz(0.15)], smooth: 60, ...NEON_PINK})
    s.add('lamp', ball(0.02, 1), {at: [sx(0.02), 1.50, sz(0.205)], ...CREAM_TEXT})
    for (const [ox, oy, r] of [
      [-0.22, 1.56, 0.025],
      [0.24, 1.52, 0.022],
      [-0.18, 1.28, 0.020],
      [0.20, 1.30, 0.024],
    ]) {
      s.add('lamp', star(r, r * 0.45, 0.01, 4), {at: [sx(ox), oy, sz(0.145)], turn: [0, ry, 0], ...NEON_CYAN})
    }
  } else if (kind === 'tide') {
    // Bright aqua ocean platforms and a hopping little golden-lime alien!
    s.add('lamp', block(0.62, 0.14, 0.016, 0.004), {at: [cx, 1.27, sz(0.135)], turn: [dir * -0.14, ry, 0], ...NEON_CYAN})
    s.add('lamp', block(0.24, 0.04, 0.018, 0.004), {at: [sx(-0.14), 1.42, sz(0.14)], turn: [dir * -0.14, ry, 0], ...NEON_LIME})
    s.add('lamp', block(0.22, 0.04, 0.018, 0.004), {at: [sx(0.16), 1.50, sz(0.14)], turn: [dir * -0.14, ry, 0], ...NEON_LIME})
    s.add('lamp', ball(0.055, 1), {at: [sx(0.0), 1.52, sz(0.15)], smooth: 60, ...NEON_GOLD})
  } else if (kind === 'gear') {
    // Interlocking glowing golden gears!
    s.add('lamp', cog(0.12, {teeth: 8, deep: 0.018, spokes: 4, bevel: 0.003}), {
      at: [sx(-0.08), 1.45, sz(0.14)],
      turn: [dir * -0.14, ry, 0],
      ...NEON_GOLD,
    })
    s.add('lamp', cog(0.08, {teeth: 6, deep: 0.018, spokes: 0, bevel: 0.003}), {
      at: [sx(0.14), 1.36, sz(0.14)],
      turn: [dir * -0.14, ry, 0.4],
      ...NEON_ORA,
    })
  } else {
    // Abstract glowing alien game sprites (stars, orbs, bars)
    s.add('lamp', star(0.11, 0.05, 0.016, 5), {at: [cx, 1.44, sz(0.14)], turn: [dir * -0.14, ry, 0], ...NEON_CYAN})
    s.add('lamp', block(0.46, 0.05, 0.016, 0.004), {at: [cx, 1.28, sz(0.135)], turn: [dir * -0.14, ry, 0], ...NEON_PINK})
  }
}

function buildCabinet(s, cx, cz, ry, game, isFrontRow) {
  const dir = ry === 0 ? 1 : -1
  const sx = x => cx + dir * x
  const sz = z => cz + dir * z

  // Plinth base
  s.add('enamel', block(0.92, 0.09, 0.88, 0.014), {at: [cx, 0.045, cz], ...CAB_DARK})

  // Left & right sculpted side walls
  for (const side of [-1, 1]) {
    const wallX = sx(side * 0.43)
    s.add('enamel', slab(SIDE_OUTLINE, 0.055, 0.012), {
      at: [wallX, 0, cz],
      turn: [0, ry + PI / 2, 0],
      ...game.look,
    })
    // Neon T-molding piping along front edge of each side wall
    const edgePts = [
      [wallX + dir * side * 0.025, 0.72, sz(0.425)],
      [wallX + dir * side * 0.025, 0.94, sz(0.485)],
      [wallX + dir * side * 0.025, 1.06, sz(0.445)],
      [wallX + dir * side * 0.025, 1.18, sz(0.105)],
      [wallX + dir * side * 0.025, 1.66, sz(0.165)],
      [wallX + dir * side * 0.025, 1.76, sz(0.445)],
      [wallX + dir * side * 0.025, 2.08, sz(0.365)],
    ]
    s.add('lamp', tube(edgePts, 0.015, {n: 6, straight: true}), {smooth: 30, ...game.neon})
  }

  // Lower cabinet body, upper back box, roof
  s.add('enamel', block(0.82, 0.94, 0.82, 0.016), {at: [cx, 0.54, sz(-0.01)], ...game.look})
  s.add('enamel', block(0.82, 0.92, 0.52, 0.016), {at: [cx, 1.54, sz(-0.16)], ...CAB_DARK})
  s.add('enamel', block(0.84, 0.08, 0.82, 0.014), {at: [cx, 2.02, sz(-0.04)], ...game.look})

  // Control deck (tilted toward player)
  s.add('enamel', block(0.84, 0.07, 0.42, 0.014), {
    at: [cx, 1.03, sz(0.28)],
    turn: [dir * 0.28, 0, 0],
    ...CAB_DARK,
  })
  // Joystick shaft & red ball top + 4 colorful glowing buttons
  s.add('steel', turned([[0.012, 0], [0.012, 0.11]], 8), {
    at: [sx(-0.20), 1.07, sz(0.30)],
    turn: [dir * 0.25, 0, 0],
    smooth: 40,
    ...CHROME,
  })
  s.add('enamel', ball(0.038, 1), {at: [sx(-0.20), 1.18, sz(0.325)], smooth: 70, ...RED_ACCENT})
  const btnLooks = [NEON_GOLD, NEON_LIME, NEON_ORA, NEON_PINK]
  for (let b = 0; b < 4; b++) {
    s.add('lamp', turned([[0.028, 0], [0.028, 0.018], [0.022, 0.024]], 8), {
      at: [sx(0.02 + (b % 2) * 0.11 + (b > 1 ? 0.04 : 0)), 1.08 - (b > 1 ? 0.025 : 0), sz(0.25 + (b > 1 ? 0.09 : 0))],
      turn: [dir * 0.28, 0, 0],
      smooth: 40,
      ...btnLooks[b],
    })
  }

  // Coin door on lower front panel (recessed iron bezel, twin amber glowing coin slots, brass trim)
  s.add('steel', block(0.36, 0.40, 0.035, 0.008), {at: [cx, 0.50, sz(0.41)], ...IRON})
  s.add('brass', block(0.32, 0.36, 0.018, 0.005), {at: [cx, 0.50, sz(0.425)], ...GOLD})
  s.add('steel', block(0.28, 0.32, 0.022, 0.005), {at: [cx, 0.50, sz(0.43)], ...IRON})
  for (const cs of [-1, 1]) {
    s.add('lamp', block(0.045, 0.068, 0.014, 0.003), {at: [sx(cs * 0.065), 0.56, sz(0.445)], ...BULB_SOFT})
    s.add('enamel', block(0.055, 0.055, 0.016, 0.004), {at: [sx(cs * 0.065), 0.42, sz(0.445)], ...CAB_DARK})
  }

  // Marquee header box + glowing 3D lettering!
  s.add('enamel', block(0.82, 0.26, 0.22, 0.012), {
    at: [cx, 1.91, sz(0.29)],
    turn: [dir * 0.16, 0, 0],
    ...CAB_DARK,
  })
  s.add('brass', block(0.84, 0.03, 0.24, 0.006), {at: [cx, 2.04, sz(0.28)], ...GOLD})
  s.add('brass', block(0.84, 0.03, 0.24, 0.006), {at: [cx, 1.77, sz(0.32)], ...GOLD})

  // Crisp 3D lettering on the front row cabinets
  if (isFrontRow) {
    const label = lettering(game.name, 0.115, 0.024, {thick: 0.22, thin: 0.11, gap: 0.09})
    const fit = Math.min(1, 0.72 / (label.wide || 1))
    s.add('lamp', label.geo, {
      at: [cx, 1.855, sz(0.405)],
      turn: [dir * 0.16, ry, 0],
      size: [fit, 1, 1],
      ...CREAM_TEXT,
    })
  }

  // Recessed alien game screen
  addScreenScene(s, cx, cz, ry, game.kind)

  // Signature Comet Toss side art (golden comet & stars on the camera-facing +x side) + taped doodle note!
  if (isFrontRow && game.note) {
    const sideX = cx + 0.468
    // Comet tail & smiling golden comet orb on the +x flank
    const tail = slab(
      [
        [0, 0],
        [-0.32, 0.36],
        [-0.22, 0.44],
        [0.08, 0.08],
      ],
      0.014,
      0.004,
    )
    s.add('lamp', tail, {at: [sideX, 0.26, cz + 0.16], turn: [0, PI / 2, 0], ...NEON_ORA})
    s.add('lamp', ball(0.09, 1), {at: [sideX + 0.005, 0.56, cz + 0.10], size: [0.25, 1, 1], smooth: 60, ...NEON_GOLD})
    for (const [oy, oz, r] of [
      [0.74, 0.22, 0.055],
      [0.84, -0.02, 0.048],
      [0.64, -0.18, 0.04],
      [0.34, -0.10, 0.036],
    ]) {
      s.add('lamp', star(r, r * 0.44, 0.012, 5), {at: [sideX + 0.006, oy, cz + oz], turn: [0, PI / 2, 0], ...NEON_GOLD})
    }
    // Taped paper note with tiny alien doodle over the lower coin panel
    s.add('paper', block(0.18, 0.20, 0.008, 0.002), {
      at: [sx(0.11), 0.36, sz(0.452)],
      turn: [0, 0, -0.18],
      ...TICKET,
    })
    // Masking tape strip across top of note
    s.add('paper', block(0.09, 0.03, 0.012, 0.002), {
      at: [sx(0.11), 0.45, sz(0.456)],
      turn: [0, 0, 0.12],
      ...CREAM_TEXT,
    })
  }
}

export function build() {
  const s = new Set3('cabinets')
  for (let i = 0; i < 6; i++) {
    const cx = X0 + i * PITCH
    // South-facing front row (facing +z toward viewer & aisle)
    buildCabinet(s, cx, Z_CENTER + 0.47, 0, GAMES[i], true)
    // North-facing back row (back-to-back, facing -z)
    buildCabinet(s, cx, Z_CENTER - 0.47, PI, GAMES[(i + 3) % 6], false)
  }
  return {group: s.finish(), tick: () => {}}
}
