// Left foreground carved stone archway: shifted cleanly to left frame edge with rich warm stone,
// mossy plinth, dark studded green door, dense flowering vines, brass wall lantern, and volcano posters.
import {Set3, block, turned, tube, ball, leaf} from '../../../style/pbr/kit.mjs'
import {star, rivet, gem} from '../../../style/pbr/parts.mjs'
import {pt, FACE_YAW} from './frame.mjs'

export const ready = true

export function build() {
  const s = new Set3('arch')
  const AR = -2.06
  const AD = 1.98

  // === CARVED WARM-STONE ARCH PIER & STEPPED MOSSY PLINTH ===
  s.add('stone', block(0.84, 0.52, 0.78, 0.035), {
    at: pt(AR, 0.26, AD),
    turn: [0, FACE_YAW + 0.28, 0],
    a: '#594846',
    b: '#362a2a',
    c: '#78635e',
    wear: 0.35,
  })
  s.add('stone', block(0.70, 2.48, 0.66, 0.032), {
    at: pt(AR, 1.74, AD),
    turn: [0, FACE_YAW + 0.28, 0],
    a: '#66534e',
    b: '#3d302f',
    c: '#856e66',
    wear: 0.32,
  })
  s.add('stone', block(0.76, 0.58, 0.74, 0.032), {
    at: pt(AR + 0.14, 3.12, AD + 0.05),
    turn: [0, FACE_YAW + 0.28, -0.32],
    a: '#614e4a',
    b: '#3a2d2d',
    c: '#806962',
    wear: 0.32,
  })
  s.add('wood', block(0.88, 0.22, 0.78, 0.025), {
    at: pt(AR - 0.16, 2.54, AD - 0.12),
    turn: [0, FACE_YAW + 0.28, -0.42],
    a: '#784c2b',
    b: '#452814',
    wear: 0.35,
  })

  // Carved recessed 6-point star medallion on the stone pier
  s.add('stone', star(0.14, 0.065, 0.04, 6), {
    at: pt(AR + 0.05, 2.15, AD - 0.35),
    turn: [0, FACE_YAW + 0.28, 0],
    a: '#52403c',
  })

  // Dark green studded wooden door on the far-left edge of the archway
  s.add('paintedWood', block(0.55, 2.55, 0.14, 0.02), {
    at: pt(AR - 0.54, 1.35, AD - 0.22),
    turn: [0, FACE_YAW + 0.28, 0],
    a: '#254f4b',
    b: '#142e2d',
    along: 'y',
    wear: 0.35,
  })
  for (const hy of [0.55, 1.45, 2.15]) {
    s.add('brass', block(0.48, 0.085, 0.035, 0.008), {
      at: pt(AR - 0.44, hy, AD - 0.32),
      turn: [0, FACE_YAW + 0.28, 0],
      a: '#cfa042',
    })
    s.add('brass', rivet(0.022), {
      at: pt(AR - 0.32, hy, AD - 0.35),
      turn: [0, FACE_YAW + 0.28, 0],
      a: '#f0be58',
    })
  }
  s.add('brass', turned([[0.022, -0.14], [0.024, 0.14]], 8), {
    at: pt(AR - 0.32, 1.05, AD - 0.38),
    turn: [0, FACE_YAW + 0.28, 0],
    a: '#e6b44c',
    smooth: 36,
  })

  // === TWO HAND-PAINTED VOLCANO POSTERS PINNED TO THE STONE PIER (ZERO WORDS!) ===
  const posters = [
    [AR + 0.14, 1.48, AD - 0.35, 0.08],
    [AR + 0.16, 0.94, AD - 0.34, -0.06],
  ]
  for (const [pr, py, pd, rot] of posters) {
    s.add('paper', block(0.32, 0.40, 0.016, 0.004), {
      at: pt(pr, py, pd),
      turn: [0, FACE_YAW + 0.28, rot],
      a: '#ebc594',
      b: '#c49664',
    })
    s.add('paintedWood', turned([[0.10, 0], [0.045, 0.15], [0, 0.15]], 4), {
      at: pt(pr + 0.01, py - 0.11, pd - 0.014),
      turn: [0, FACE_YAW + 0.28, rot],
      a: '#4a3159',
    })
    s.add('lamp', gem(0.045, 0.09, 0.03, 5), {
      at: pt(pr + 0.01, py + 0.06, pd - 0.016),
      a: '#ff9638',
      k: [0.9],
    })
  }

  // === WARM GLOWING BRASS WALL LANTERN ON THE PIER ===
  const LR = AR + 0.48
  const LY = 2.38
  const LD = AD - 0.02
  s.add('brass', tube([pt(AR + 0.24, LY + 0.24, LD), pt(LR, LY + 0.24, LD), pt(LR, LY + 0.16, LD)], 0.020, {n: 6, steps: 6}), {
    a: '#594233',
    wear: 0.35,
  })
  s.add('brass', turned([[0.10, 0], [0.14, 0.06], [0.13, 0.26], [0.16, 0.32], [0.04, 0.42], [0, 0.46]], 8), {
    at: pt(LR, LY - 0.22, LD),
    a: '#8c6238',
    wear: 0.35,
    smooth: 36,
  })
  s.add('lamp', turned([[0.105, 0.06], [0.118, 0.16], [0.105, 0.26]], 8), {
    at: pt(LR, LY - 0.22, LD),
    a: '#ffd266',
    k: [2.2],
    smooth: 38,
  })

  // === LUSH CLIMBING FLOWERING VINES UP THE STONE PIER ===
  const vinePts = [
    pt(AR + 0.26, 0.52, AD - 0.30),
    pt(AR + 0.32, 1.15, AD - 0.26),
    pt(AR + 0.26, 1.78, AD - 0.30),
    pt(AR + 0.20, 2.42, AD - 0.28),
    pt(AR + 0.12, 2.98, AD - 0.22),
  ]
  s.add('leaf', tube(vinePts, 0.022, {n: 5, steps: 14}), {a: '#4b7a38', b: '#2f5222', smooth: 34})
  for (let i = 0; i < 14; i++) {
    const t = i / 13
    const vr = AR + 0.24 + Math.sin(i * 1.9) * 0.11
    const vy = 0.58 + t * 2.42
    const vd = AD - 0.32 + Math.cos(i * 1.4) * 0.06
    s.add('leaf', leaf(0.18, 0.10, 0.30, 5), {
      at: pt(vr, vy, vd),
      turn: [0.3, FACE_YAW + i * 0.7, (i % 2 ? 1 : -1) * 0.65],
      a: '#5a8f3e',
      b: '#355c24',
    })
    if (i % 3 === 1) {
      s.add('ceramic', ball(0.044, 1), {at: pt(vr + 0.04, vy + 0.04, vd - 0.02), a: '#f7b2c4', smooth: 36})
    }
  }

  return {group: s.finish(), tick: () => {}}
}
