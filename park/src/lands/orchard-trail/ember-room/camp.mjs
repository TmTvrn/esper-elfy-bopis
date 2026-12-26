// Right-side campfire corner: striped plum-and-cream patched canvas tent, night-sky star constellation backdrop,
// stone-ring campfire with logs, flames, tripod, blackened cast-iron kettle, firewood pile, and blanketed rock seat.
import {Set3, block, turned, tube, rope, ring, ball, warp} from '../../../style/pbr/kit.mjs'
import {pt, FACE_YAW} from './frame.mjs'

export const ready = true

export function build() {
  const s = new Set3('camp')
  const TR = 2.48
  const TD = 3.12

  // === STRIPED PLUM & CREAM CANVAS TENT ON WOODEN POLES ===
  // Front-left & front-right timber tent poles with brass finials
  for (const [pr, pd, h] of [[TR - 0.85, TD + 0.15, 2.38], [TR + 0.82, TD - 0.48, 2.85]]) {
    s.add('wood', turned([[0.048, 0], [0.042, h], [0.056, h + 0.05], [0, h + 0.09]], 8), {
      at: pt(pr, 0, pd),
      a: '#8c5a32',
      b: '#54321a',
      wear: 0.35,
      smooth: 36,
    })
  }
  // Guy rope from front-left pole down to floor stake
  s.add('rope', rope(pt(TR - 0.85, 2.25, TD + 0.15), pt(TR - 1.15, 0.08, TD - 0.55), 0.06, 0.016), {
    a: '#d9b884',
    smooth: 36,
  })

  // Sweeping sloped tent roof canopy (plum-rose & warm cream patched canvas!)
  s.add('cloth', block(2.25, 0.075, 2.05, 0.02), {
    at: pt(TR + 0.15, 2.52, TD - 0.05),
    turn: [0.16, FACE_YAW + 0.18, 0.38],
    a: '#7d244e',
    b: '#4d1430',
    wear: 0.28,
  })
  // Cream canvas trim stripe & cute stitched fabric patch on tent eaves
  s.add('cloth', block(2.20, 0.085, 0.26, 0.014), {
    at: pt(TR + 0.05, 2.18, TD - 0.84),
    turn: [0.16, FACE_YAW + 0.18, 0.38],
    a: '#f5e2c4',
    b: '#cfb694',
    wear: 0.25,
  })
  s.add('cloth', block(0.24, 0.09, 0.20, 0.008), {
    at: pt(TR + 0.28, 2.34, TD - 0.62),
    turn: [0.16, FACE_YAW + 0.18, 0.38],
    a: '#4c7a6b',
  })

  // Scalloped bunting valance hanging along front tent opening
  for (let i = 0; i < 6; i++) {
    const t = i / 5
    const br = TR - 0.72 + t * 1.15
    const bd = TD + 0.08 - t * 0.42
    const by = 2.02 + t * 0.28
    s.add('cloth', turned([[0.12, 0], [0.002, -0.22]], 4), {
      at: pt(br, by, bd),
      turn: [0, FACE_YAW + 0.2, 0],
      a: i % 2 === 0 ? '#d98a38' : '#7a2c52',
    })
  }

  // Hanging warm brass camp lanterns beneath the tent eaves
  for (const [lr, ly, ld] of [[TR - 0.28, 1.72, TD - 0.28], [TR + 0.42, 1.98, TD - 0.72]]) {
    s.add('brass', turned([[0.085, 0], [0.105, 0.04], [0.09, 0.18], [0.11, 0.22], [0, 0.28]], 8), {
      at: pt(lr, ly, ld),
      a: '#cfa042',
      smooth: 36,
    })
    s.add('lamp', turned([[0.072, 0.05], [0.078, 0.12], [0.068, 0.18]], 8), {
      at: pt(lr, ly, ld),
      a: '#ffd066',
      k: [1.85],
      smooth: 36,
    })
  }

  // === NIGHT-SKY STAR CONSTELLATION BACKDROP INSIDE THE TENT ===
  s.add('cloth', block(2.05, 1.95, 0.045, 0.01), {
    at: pt(TR + 0.48, 1.42, TD + 0.55),
    turn: [0, FACE_YAW - 0.38, 0],
    a: '#262054',
    b: '#141030',
  })
  const stars = [
    [TR + 0.05, 1.72, TD + 0.36],
    [TR + 0.22, 1.56, TD + 0.44],
    [TR + 0.42, 1.66, TD + 0.50],
    [TR + 0.58, 1.82, TD + 0.56],
    [TR + 0.35, 1.42, TD + 0.48],
    [TR + 0.54, 1.38, TD + 0.54],
  ]
  for (const st of stars) {
    s.add('lamp', ball(0.022, 1), {at: pt(...st), a: '#d9f2ff', k: [2.1]})
  }
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [2, 4]]) {
    s.add('lamp', tube([pt(...stars[a]), pt(...stars[b])], 0.006, {n: 4, steps: 2}), {a: '#94c8ff', k: [1.5]})
  }
  s.add('velvet', turned([[0.15, 0], [0.11, 0.28], [0.09, 0.38], [0, 0.42]], 8), {
    at: pt(TR + 0.42, 0.88, TD + 0.48),
    a: '#151029',
  })

  // === STONE-RING CAMPFIRE, LOGS, FLAMES, WOODEN TRIPOD & BLACKENED KETTLE ===
  const FR = TR - 0.08
  const FD = TD - 0.12
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    const g = warp(ball(0.14, 1), (x, y, z) => [x * 1.15, y * 0.65, z])
    s.add('stone', g, {
      at: pt(FR + Math.cos(a) * 0.42, 0.10, FD + Math.sin(a) * 0.38),
      a: '#574e5e',
      b: '#332c38',
      wear: 0.3,
    })
  }
  for (const rot of [-0.5, 0.4, 1.25]) {
    s.add('wood', turned([[0.052, -0.26], [0.048, 0.26]], 7), {
      at: pt(FR, 0.14, FD),
      turn: [0.35, FACE_YAW + rot, Math.PI / 2],
      a: '#4a2b1c',
      b: '#24120c',
      wear: 0.5,
      smooth: 34,
    })
  }
  // Sharper crackling campfire flames (layered tongues)
  const flames = [
    [0.00, 0.30, 0.00, 0.10, '#ffae2e'],
    [-0.09, 0.26, -0.05, 0.085, '#ff6814'],
    [0.10, 0.27, 0.04, 0.090, '#ff7d1c'],
    [0.02, 0.38, -0.02, 0.065, '#ffe866'],
  ]
  for (const [dr, fy, dd, rad, col] of flames) {
    s.add('lamp', turned([[rad, -rad * 0.4], [rad * 0.7, rad * 0.5], [0, rad * 1.9]], 6), {
      at: pt(FR + dr, fy, FD + dd),
      a: col,
      k: [2.3],
    })
  }

  // Wooden 3-pole cooking tripod over the campfire
  const apex = pt(FR, 1.48, FD)
  const feet = [
    pt(FR - 0.56, 0.05, FD - 0.32),
    pt(FR + 0.56, 0.05, FD - 0.28),
    pt(FR + 0.04, 0.05, FD + 0.54),
  ]
  for (const f of feet) {
    s.add('wood', tube([f, apex], 0.034, {n: 7, steps: 6}), {a: '#8c5a32', b: '#4d2c16', wear: 0.35, smooth: 36})
  }
  // Hanging chain & BLACKENED CAST-IRON KETTLE!
  s.add('steel', tube([apex, pt(FR, 1.04, FD)], 0.012, {n: 6, steps: 4}), {a: '#38343b'})
  s.add('steel', turned([
    [0.001, 0],
    [0.16, 0.04],
    [0.24, 0.16],
    [0.23, 0.28],
    [0.17, 0.34],
    [0.19, 0.37],
    [0.14, 0.39],
    [0, 0.42],
  ], 12), {
    at: pt(FR, 0.62, FD),
    a: '#2b272e',
    b: '#18151a',
    wear: 0.45,
    smooth: 40,
  })
  s.add('steel', ring(0.18, 0.014, {n: 12, m: 5, arc: Math.PI}), {
    at: pt(FR, 0.94, FD),
    turn: [0, FACE_YAW, 0],
    a: '#47404a',
    smooth: 36,
  })

  // === STACKED FIREWOOD & BLANKET-DRAPED ROCK SEAT (far right foreground) ===
  for (let i = 0; i < 4; i++) {
    s.add('wood', turned([[0.058, -0.22], [0.055, 0.22]], 7), {
      at: pt(FR + 0.62 + (i % 2) * 0.11, 0.14 + Math.floor(i / 2) * 0.10, FD + 0.18),
      turn: [0, FACE_YAW - 0.4, Math.PI / 2],
      a: '#946238',
      b: '#5c381c',
      smooth: 35,
    })
  }
  // Low stone seat & cozy plum-and-gold folded blanket draped over it
  s.add('stone', block(0.68, 0.44, 0.56, 0.06), {
    at: pt(FR + 0.48, 0.22, FD - 0.68),
    turn: [0, FACE_YAW - 0.25, 0],
    a: '#695c6e',
    b: '#423847',
    wear: 0.3,
  })
  s.add('cloth', block(0.56, 0.48, 0.58, 0.03), {
    at: pt(FR + 0.58, 0.34, FD - 0.68),
    turn: [0, FACE_YAW - 0.25, 0.12],
    a: '#783b7a',
    b: '#4c2052',
    wear: 0.2,
  })
  s.add('cloth', block(0.58, 0.065, 0.60, 0.012), {
    at: pt(FR + 0.58, 0.44, FD - 0.68),
    turn: [0, FACE_YAW - 0.25, 0.12],
    a: '#e8b854',
  })

  return {group: s.finish(), tick: () => {}}
}
