// Clockwork mechanism & display deck: octagonal copper-framed hatch pulled cleanly forward on volcano face,
// turning brass gears & 4 glowing golden eggs on a chain, teal/orange crank arm & clock face,
// 3-eyed hooded operator creature, purple brass-cornered steps with toy volcano creatures,
// "do not pet the volcano" pictogram sign, and sad-faced copper fire bucket.
import {Set3, block, turned, tube, ring, ball} from '../../../style/pbr/kit.mjs'
import {cog, rivet, gem} from '../../../style/pbr/parts.mjs'
import {pt, FACE_YAW} from './frame.mjs'

export const ready = true

export function build() {
  const s = new Set3('clockwork')
  const HR = 0.22
  const HD = 3.32

  // === DARK PURPLE SCORCHED-WOOD DISPLAY DECK & TWO STEPS WITH BRASS CORNERS ===
  s.add('wood', block(1.38, 0.60, 0.92, 0.024), {
    at: pt(HR + 0.12, 0.30, HD - 0.18),
    turn: [0, FACE_YAW, 0],
    a: '#572f4d',
    b: '#351b32',
    along: 'x',
    wear: 0.35,
  })
  s.add('wood', block(1.44, 0.065, 0.98, 0.016), {
    at: pt(HR + 0.12, 0.62, HD - 0.18),
    turn: [0, FACE_YAW, 0],
    a: '#69395b',
    b: '#3b1e36',
    along: 'x',
    wear: 0.3,
  })
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      s.add('brass', block(0.12, 0.10, 0.12, 0.012), {
        at: pt(HR + 0.12 + sx * 0.68, 0.60, HD - 0.18 + sz * 0.45),
        turn: [0, FACE_YAW, 0],
        a: '#e0a944',
        wear: 0.25,
      })
    }
  }
  s.add('wood', block(0.86, 0.36, 0.42, 0.018), {
    at: pt(HR + 0.34, 0.18, HD - 0.72),
    turn: [0, FACE_YAW, 0],
    a: '#5a3150',
    b: '#351b32',
    along: 'x',
    wear: 0.38,
  })
  s.add('wood', block(0.90, 0.19, 0.36, 0.016), {
    at: pt(HR + 0.38, 0.095, HD - 1.02),
    turn: [0, FACE_YAW, 0],
    a: '#633758',
    b: '#381d34',
    along: 'x',
    wear: 0.42,
  })
  for (const [r, y, d] of [
    [HR - 0.07, 0.33, HD - 0.89],
    [HR + 0.74, 0.33, HD - 0.89],
    [HR - 0.05, 0.17, HD - 1.18],
    [HR + 0.80, 0.17, HD - 1.18],
  ]) {
    s.add('brass', block(0.085, 0.085, 0.085, 0.01), {
      at: pt(r, y, d),
      turn: [0, FACE_YAW, 0],
      a: '#e0a944',
      wear: 0.22,
    })
  }
  for (const [r, y, d] of [[HR + 0.16, 0.48, HD - 0.65], [HR + 0.56, 0.48, HD - 0.65], [HR + 0.58, 0.26, HD - 0.94]]) {
    s.add('lamp', block(0.14, 0.055, 0.025, 0.006), {
      at: pt(r, y, d),
      turn: [0, FACE_YAW, 0],
      a: '#ffc85c',
      k: [1.6],
    })
  }

  // Burgundy fringed cloth runner draped over front-left of display ledge
  s.add('cloth', block(0.46, 0.024, 0.52, 0.008), {
    at: pt(HR - 0.22, 0.66, HD - 0.36),
    turn: [0, FACE_YAW, 0],
    a: '#8f294a',
    b: '#5c1830',
    wear: 0.2,
  })
  s.add('cloth', block(0.46, 0.24, 0.024, 0.008), {
    at: pt(HR - 0.22, 0.53, HD - 0.63),
    turn: [0, FACE_YAW, 0],
    a: '#8f294a',
    b: '#5c1830',
    wear: 0.2,
  })
  s.add('brass', block(0.46, 0.026, 0.028, 0.004), {
    at: pt(HR - 0.22, 0.41, HD - 0.63),
    turn: [0, FACE_YAW, 0],
    a: '#e6b84c',
  })

  // === FOUR TINY TOY VOLCANO CREATURES ON THE DISPLAY LEDGE ===
  const toys = [
    [HR - 0.42, 0.66, HD - 0.42, 0.12, '#4a3659'],
    [HR - 0.26, 0.66, HD - 0.52, 0.09, '#573a61'],
    [HR - 0.08, 0.66, HD - 0.56, 0.11, '#5e3d66'],
    [HR + 0.08, 0.66, HD - 0.58, 0.10, '#4d3559'],
  ]
  for (const [tr, ty, td, ts, tc] of toys) {
    s.add('ceramic', turned([[ts * 0.85, 0], [ts * 0.72, ts * 1.1], [ts * 0.46, ts * 1.6], [0, ts * 1.65]], 8), {
      at: pt(tr, ty, td),
      a: tc,
      smooth: 36,
    })
    s.add('lamp', gem(ts * 0.34, ts * 0.55, ts * 0.18, 5), {
      at: pt(tr, ty + ts * 1.65, td),
      a: '#ffaa38',
      k: [1.5],
    })
    for (const ex of [-1, 1]) {
      s.add('eye', ball(ts * 0.14, 1), {
        at: pt(tr + ex * ts * 0.26, ty + ts * 0.78, td - ts * 0.68),
        a: '#ffe878',
      })
    }
  }

  // === OCTAGONAL COPPER-FRAMED CLOCKWORK WINDOW (cleanly in front of volcano face!) ===
  const WR = HR - 0.02
  const WY = 1.48
  const WD = HD - 0.02
  // Recessed dark bronze gear box housing behind the octagonal copper frame
  s.add('brass', turned([[0.64, 0], [0.64, 0.26], [0, 0.26]], 8), {
    at: pt(WR, WY, WD + 0.22),
    turn: [Math.PI / 2, FACE_YAW + Math.PI / 8, 0],
    a: '#38221c',
    wear: 0.4,
  })
  // Octagonal copper frame bezel + corner rivets
  s.add('brass', ring(0.58, 0.075, {n: 8, m: 6}), {
    at: pt(WR, WY, WD),
    turn: [0, FACE_YAW + Math.PI / 8, 0],
    a: '#d48244',
    wear: 0.35,
  })
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8
    s.add('brass', rivet(0.028), {
      at: pt(WR + Math.cos(a) * 0.58, WY + Math.sin(a) * 0.58, WD - 0.072),
      turn: [0, FACE_YAW, 0],
      a: '#f5c45e',
    })
  }

  // Turning brass gears inside the octagonal hatch (clearly visible in front of backplate!)
  const g1 = s.part('gear1', pt(WR - 0.18, WY + 0.08, WD - 0.02))
  s.add('brass', cog(0.24, {teeth: 12, deep: 0.05, rim: 0.72, hub: 0.28, spokes: 5}), {
    into: 'gear1',
    turn: [0, FACE_YAW, 0],
    a: '#f5be4e',
    wear: 0.22,
  })
  const g2 = s.part('gear2', pt(WR + 0.18, WY - 0.08, WD - 0.01))
  s.add('brass', cog(0.20, {teeth: 10, deep: 0.05, rim: 0.70, hub: 0.28, spokes: 4}), {
    into: 'gear2',
    turn: [0, FACE_YAW, 0.3],
    a: '#e6a43c',
    wear: 0.24,
  })

  // Row of 4 warm glowing GOLDEN EGGS on a vertical conveyor chain inside the hatch!
  s.add('brass', tube([pt(WR - 0.06, WY - 0.44, WD - 0.04), pt(WR + 0.08, WY + 0.44, WD - 0.04)], 0.018, {n: 6, steps: 6}), {
    a: '#b5783c',
    wear: 0.30,
  })
  for (let i = 0; i < 4; i++) {
    const t = i / 3
    const er = WR - 0.05 + t * 0.11
    const ey = WY - 0.26 + t * 0.56
    s.add('brass', block(0.16, 0.022, 0.09, 0.005), {
      at: pt(er, ey - 0.065, WD - 0.04),
      turn: [0, FACE_YAW, 0],
      a: '#e09c44',
    })
    s.add('lamp', turned([[0.001, -0.066], [0.066, -0.02], [0.062, 0.045], [0.032, 0.090], [0, 0.100]], 10), {
      at: pt(er, ey, WD - 0.05),
      a: '#ffda66',
      k: [1.85],
      smooth: 40,
    })
  }

  // === SMALL DARK THREE-EYED OPERATOR CREATURE AT THE WINDOW SILL ===
  const CR = WR + 0.16
  const CY = WY - 0.34
  const CD = WD - 0.09
  s.add('wood', block(0.56, 0.055, 0.24, 0.012), {
    at: pt(CR, CY - 0.06, CD - 0.06),
    turn: [0, FACE_YAW, 0],
    a: '#b57b42',
    b: '#7a4d24',
    wear: 0.3,
  })
  s.add('velvet', ball(0.155, 2), {at: pt(CR, CY + 0.09, CD - 0.02), a: '#2b2442', b: '#1a152b', smooth: 42})
  s.add('cloth', turned([[0.17, 0], [0.16, 0.08], [0.11, 0.18], [0.02, 0.24]], 10), {
    at: pt(CR, CY + 0.13, CD + 0.01),
    a: '#8c2b5e',
    b: '#59183c',
    smooth: 40,
  })
  for (const ex of [-0.055, 0, 0.055]) {
    s.add('lamp', ball(0.024, 1), {at: pt(CR + ex, CY + 0.11, CD - 0.165), a: '#ffe44d', k: [1.9], smooth: 36})
    s.add('eye', ball(0.012, 1), {at: pt(CR + ex, CY + 0.11, CD - 0.184), a: '#1b1826'})
  }
  for (const sx of [-1, 1]) {
    s.add('skin', ball(0.054, 1), {at: pt(CR + sx * 0.13, CY - 0.01, CD - 0.13), a: '#35bfb8', b: '#208a87', smooth: 38})
  }

  // === TEAL & ORANGE MACHINE CRANK ARM + ROUND CREAM CLOCK FACE (right side of hatch) ===
  const MR = WR + 0.58
  s.add('brass', turned([[0.20, 0], [0.20, 0.06], [0, 0.06]], 14), {
    at: pt(MR, WY + 0.16, WD - 0.02),
    turn: [Math.PI / 2, FACE_YAW, 0],
    a: '#c9883c',
    smooth: 38,
  })
  // Cream ivory clock face cleanly in front of the brass bezel!
  s.add('lamp', turned([[0.165, 0], [0.165, 0.02], [0, 0.02]], 14), {
    at: pt(MR, WY + 0.16, WD - 0.088),
    turn: [Math.PI / 2, FACE_YAW, 0],
    a: '#fff3d6',
    k: [0.55],
    smooth: 38,
  })
  s.add('steel', block(0.018, 0.115, 0.014, 0.003), {
    at: pt(MR + 0.02, WY + 0.20, WD - 0.115),
    turn: [0, FACE_YAW, -0.45],
    a: '#2b2433',
  })
  s.add('steel', block(0.016, 0.088, 0.014, 0.003), {
    at: pt(MR - 0.03, WY + 0.17, WD - 0.115),
    turn: [0, FACE_YAW, 1.05],
    a: '#a82e2e',
  })
  s.add('enamel', turned([[0.20, 0], [0.20, 0.09], [0.16, 0.11], [0, 0.11]], 14), {
    at: pt(MR + 0.04, WY - 0.18, WD - 0.04),
    turn: [Math.PI / 2, FACE_YAW, 0],
    a: '#2d9699',
    b: '#1a5c61',
    wear: 0.35,
    smooth: 38,
  })
  const armPts = [
    pt(MR + 0.04, WY - 0.18, WD - 0.12),
    pt(MR + 0.26, WY - 0.26, WD - 0.24),
  ]
  s.add('brass', tube(armPts, 0.032, {n: 8, steps: 4}), {a: '#e0a23d', smooth: 36})
  s.add('paintedWood', turned([[0.044, -0.10], [0.052, 0], [0.044, 0.10], [0, 0.11]], 10), {
    at: pt(MR + 0.34, WY - 0.29, WD - 0.29),
    turn: [0.3, FACE_YAW, 1.15],
    a: '#eb6c24',
    b: '#b84312',
    wear: 0.35,
    smooth: 40,
  })

  // === "DO NOT PET THE VOLCANO" PICTOGRAM SIGN (ZERO WORDS!) ===
  const SR = HR + 0.90
  const SD = HD - 0.85
  s.add('brass', turned([[0.13, 0], [0.11, 0.05], [0.032, 0.08], [0.028, 0.72], [0.045, 0.74]], 10), {
    at: pt(SR, 0.04, SD),
    a: '#cfa042',
    wear: 0.3,
    smooth: 36,
  })
  s.add('brass', ring(0.24, 0.026, {n: 16, m: 6}), {
    at: pt(SR, 0.88, SD),
    turn: [0, FACE_YAW - 0.18, 0],
    a: '#d9a441',
    smooth: 38,
  })
  s.add('ivory', turned([[0.23, 0], [0.23, 0.022], [0, 0.022]], 16), {
    at: pt(SR, 0.88, SD),
    turn: [Math.PI / 2, FACE_YAW - 0.18, 0],
    a: '#faf0d7',
    smooth: 38,
  })
  s.add('paintedWood', turned([[0.11, 0], [0.05, 0.13], [0, 0.13]], 6), {
    at: pt(SR - 0.03, 0.78, SD - 0.022),
    turn: [0, FACE_YAW - 0.18, 0],
    a: '#4a3359',
  })
  s.add('lamp', gem(0.036, 0.06, 0.02, 5), {at: pt(SR - 0.03, 0.94, SD - 0.024), a: '#ff8a2b', k: [1.2]})
  s.add('enamel', ring(0.205, 0.018, {n: 16, m: 6}), {
    at: pt(SR, 0.88, SD - 0.026),
    turn: [0, FACE_YAW - 0.18, 0],
    a: '#c92e2e',
    smooth: 36,
  })
  s.add('enamel', block(0.39, 0.034, 0.020, 0.004), {
    at: pt(SR, 0.88, SD - 0.028),
    turn: [0, FACE_YAW - 0.18, -0.78],
    a: '#c92e2e',
  })

  // === COPPER FIRE BUCKET WITH A SAD FACE ===
  const BR = HR + 1.16
  const BD = HD - 1.00
  s.add('brass', turned([[0.11, 0], [0.155, 0.28], [0.165, 0.30], [0.145, 0.30], [0.10, 0.03]], 12), {
    at: pt(BR, 0.04, BD),
    a: '#c97d42',
    wear: 0.45,
    smooth: 38,
  })
  s.add('steel', ring(0.155, 0.011, {n: 14, m: 5, arc: Math.PI}), {
    at: pt(BR, 0.32, BD),
    turn: [0, FACE_YAW - 0.15, 0],
    a: '#594a44',
    smooth: 36,
  })
  for (const sx of [-1, 1]) {
    s.add('steel', ball(0.016, 1), {at: pt(BR + sx * 0.052, 0.22, BD - 0.142), a: '#2e1d16'})
  }
  s.add('steel', ring(0.042, 0.011, {n: 10, m: 4, arc: Math.PI}), {
    at: pt(BR, 0.13, BD - 0.135),
    turn: [0, FACE_YAW - 0.15, 0],
    a: '#2e1d16',
  })

  return {
    group: s.finish(),
    tick: t => {
      g1.rotation.z = t * 0.55
      g2.rotation.z = -t * 0.72
    },
  }
}
