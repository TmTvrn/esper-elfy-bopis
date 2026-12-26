import {loft, limb, eye} from 'parts'
import {sunlit, shaded} from 'kit'

const NAVY = '#2e2c6e'
const NAVY_LIGHT = sunlit(NAVY, 0.2)
const NAVY_DARK = shaded(NAVY, 0.28)
const GOLD = '#f2b832'
const GOLD_LIGHT = '#ffe07d'
const GOLD_DARK = shaded(GOLD, 0.24)
const BOOT = '#1e1c47'
const SOLE = '#14102b'
const INK = '#1b1030'

const LEAD_SKIN = '#e84888'
const LEAD_LIGHT = sunlit(LEAD_SKIN, 0.24)
const LEAD_DARK = shaded(LEAD_SKIN, 0.22)
const CREST = '#f7c5d8'

const SLIM_SKIN = '#57b8f0'
const SLIM_LIGHT = sunlit(SLIM_SKIN, 0.25)
const SLIM_DARK = shaded(SLIM_SKIN, 0.24)
const FIN_C = '#9de4ff'

const COAT_FOLD = '#3a3985'
const COAT_LINING = '#e88b35'

function peakedCap(b, x, y, z, r) {
  b.at(x, y, z, 0, () => {
    loft(
      b,
      [
        [0, r * 0.92, r * 0.92, 0],
        [0.035, r * 0.96, r * 0.96, 0],
        [0.085, r * 1.12, r * 1.14, 0.01],
        [0.12, r * 0.95, r * 0.98, 0.01],
      ],
      {n: 6, c: [GOLD, NAVY, NAVY_LIGHT]},
    )
    b.box(r * 1.45, 0.02, r * 0.85, 0, 0.012, -r * 0.95, {c: NAVY_DARK, rx: 0.18})
    b.box(0.036, 0.036, 0.018, 0, 0.06, -r * 1.02, {c: GOLD_LIGHT, rz: 0.78})
  })
}

function crewBoot(b, x, y, z, s, turn) {
  b.at(x, y, z, turn, () => {
    loft(
      b,
      [
        [0, 0.058 * s, 0.122 * s, -0.045 * s],
        [0.03 * s, 0.062 * s, 0.128 * s, -0.045 * s],
        [0.08 * s, 0.052 * s, 0.085 * s, -0.018 * s],
        [0.125 * s, 0.054 * s, 0.056 * s, 0.004 * s],
        [0.155 * s, 0.056 * s, 0.058 * s, 0.004 * s],
      ],
      {n: 6, c: [SOLE, BOOT, BOOT, GOLD]},
    )
  })
}

function foldedCoat(b, x, y, z, w, turn) {
  b.at(x, y, z, turn, () => {
    b.box(w, 0.048, 0.3, 0, 0, 0.04, {c: COAT_FOLD})
    b.box(w * 0.92, 0.018, 0.28, 0, 0.028, 0.04, {c: COAT_LINING})
    b.box(w * 0.88, 0.16, 0.042, 0, -0.07, 0.18, {c: NAVY_DARK, rx: -0.15})
    b.box(w * 0.88, 0.022, 0.046, 0, -0.14, 0.19, {c: GOLD_DARK, rx: -0.15})
  })
}

function compactMitt(b, x, y, z, side, c, tip, s = 0.8) {
  b.at(x, y, z, 0, () => {
    b.box(0.058 * s, 0.052 * s, 0.075 * s, 0, 0, -0.02 * s, {c})
    b.box(0.048 * s, 0.038 * s, 0.05 * s, 0, -0.01 * s, -0.065 * s, {c: tip})
    b.box(0.026 * s, 0.028 * s, 0.048 * s, -side * 0.038 * s, 0.012 * s, -0.035 * s, {c: tip})
  })
}

function pointingHand(b, x, y, z, side, s = 0.95) {
  b.at(x, y, z, 0, () => {
    b.box(0.062 * s, 0.055 * s, 0.052 * s, side * 0.025 * s, 0, -0.01 * s, {c: LEAD_SKIN})
    // Extended pointing finger
    limb(
      b,
      [
        [side * 0.04 * s, 0.015 * s, -0.015 * s],
        [side * 0.12 * s, 0.026 * s, -0.032 * s],
        [side * 0.175 * s, 0.028 * s, -0.04 * s],
      ],
      [0.018 * s, 0.015 * s, 0.009 * s],
      {n: 4, c: [LEAD_SKIN, LEAD_LIGHT]},
    )
    // Curled fingers + thumb
    b.box(0.046 * s, 0.042 * s, 0.045 * s, side * 0.055 * s, -0.018 * s, -0.012 * s, {c: LEAD_DARK})
    b.box(0.045 * s, 0.022 * s, 0.022 * s, side * 0.04 * s, 0.038 * s, -0.02 * s, {c: LEAD_LIGHT, rz: side * 0.45})
  })
}

export default b => {
  // === 1. LARGER BROAD BRIEFING LEAD (+x side, turned slightly left toward partner) ===
  b.at(0.42, 0, 0.02, -0.32, () => {
    foldedCoat(b, 0.02, 0.45, 0.06, 0.42, 0.08)

    // Broad-shouldered, sturdy torso
    loft(
      b,
      [
        [0.47, 0.21, 0.175, 0.06],
        [0.62, 0.23, 0.19, 0.04],
        [0.84, 0.268, 0.205, 0.02],
        [1.02, 0.258, 0.185, 0.01],
        [1.1, 0.14, 0.125, 0.02],
      ],
      {n: 7, c: [NAVY_DARK, NAVY, NAVY, NAVY_LIGHT]},
    )
    // Gold belt + front brass buckle + back belt pouch
    b.lathe(
      [
        [0.21, 0],
        [0.244, 0],
        [0.244, 0.055],
        [0.21, 0.055],
      ],
      0,
      0.59,
      0.045,
      {n: 7, c: GOLD, s: [1.0, 1, 0.86]},
    )
    b.box(0.075, 0.068, 0.032, 0, 0.618, -0.17, {c: GOLD_LIGHT})
    b.box(0.11, 0.085, 0.055, -0.08, 0.61, 0.225, {c: NAVY_DARK})
    b.box(0.095, 0.025, 0.06, -0.08, 0.635, 0.23, {c: GOLD})

    // Gold V-collar chevron & shoulder epaulettes
    for (const s of [-1, 1]) {
      b.box(0.032, 0.17, 0.022, s * 0.055, 0.93, -0.185, {c: GOLD, rz: -s * 0.42})
      b.box(0.11, 0.028, 0.075, s * 0.21, 1.03, 0.02, {c: GOLD, rz: -s * 0.15})
    }

    // Sturdy seated legs & boots on y = 0
    for (const s of [-1, 1]) {
      limb(
        b,
        [
          [s * 0.125, 0.52, 0.04],
          [s * 0.14, 0.5, -0.27],
          [s * 0.135, 0.13, -0.3],
        ],
        [0.084, 0.068, 0.054],
        {n: 5, c: [NAVY_DARK, NAVY]},
      )
      crewBoot(b, s * 0.135, 0, -0.3, 0.96, -s * 0.12)
    }

    // Broad neck & magenta alien head
    limb(
      b,
      [
        [0, 1.08, 0.02],
        [0, 1.18, 0.01],
      ],
      [0.095, 0.088],
      {n: 5, c: LEAD_DARK},
    )
    loft(
      b,
      [
        [1.16, 0.16, 0.15, 0.01],
        [1.26, 0.235, 0.22, -0.01],
        [1.4, 0.245, 0.23, -0.01],
        [1.54, 0.215, 0.21, 0.0],
        [1.61, 0.15, 0.15, 0.01],
      ],
      {n: 8, c: [LEAD_DARK, LEAD_SKIN, LEAD_SKIN, LEAD_LIGHT]},
    )

    // Swept dorsal/cheek crest spines on sides & back of head
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const y0 = 1.27 + i * 0.085
        b.box(0.14, 0.042, 0.036, s * 0.26, y0 + 0.015, 0.075, {
          c: i === 1 ? CREST : LEAD_LIGHT,
          ry: -s * 0.42,
          rz: s * 0.22,
        })
      }
    }
    b.box(0.044, 0.24, 0.095, 0, 1.38, 0.23, {c: LEAD_DARK, rx: -0.15})

    peakedCap(b, 0, 1.56, 0.01, 0.23)

    // Eyes & confident speaking mouth
    for (const s of [-1, 1]) {
      eye(b, s * 0.11, 1.38, -0.215, 0.055, {
        iris: '#fff4d6',
        rim: INK,
        turn: -s * 0.32,
        look: [-0.25, -0.05],
      })
    }
    b.bar(
      [
        [-0.048, 1.272, -0.224],
        [0, 1.258, -0.232],
        [0.048, 1.272, -0.224],
      ],
      0.011,
      {n: 4, c: INK},
    )

    // Inner/left arm (-x): reaches across to lead with a clear pointing hand
    limb(
      b,
      [
        [-0.25, 0.96, 0.02],
        [-0.36, 0.81, -0.06],
        [-0.38, 0.78, -0.22],
        [-0.46, 0.85, -0.32],
      ],
      [0.066, 0.056, 0.05, 0.042],
      {n: 5, c: [NAVY, NAVY_LIGHT, LEAD_SKIN]},
    )
    pointingHand(b, -0.46, 0.85, -0.32, -1, 0.95)

    // Outer/right arm (+x): resting confidently on knee
    limb(
      b,
      [
        [0.25, 0.96, 0.02],
        [0.34, 0.78, -0.04],
        [0.29, 0.65, -0.17],
      ],
      [0.066, 0.056, 0.046],
      {n: 5, c: [NAVY, NAVY_LIGHT, LEAD_SKIN]},
    )
    compactMitt(b, 0.28, 0.64, -0.18, 1, LEAD_SKIN, LEAD_LIGHT, 0.9)
  })

  // === 2. SLIMMER LISTENING PARTNER (-x side, turned slightly right toward lead) ===
  b.at(-0.46, 0, 0.04, 0.36, () => {
    foldedCoat(b, -0.02, 0.44, 0.05, 0.36, -0.08)

    // Slim, lean torso leaning slightly forward
    loft(
      b,
      [
        [0.46, 0.155, 0.145, 0.06],
        [0.6, 0.165, 0.15, 0.04],
        [0.78, 0.175, 0.15, 0.02],
        [0.93, 0.155, 0.135, 0.0],
        [1.0, 0.1, 0.1, 0.0],
      ],
      {n: 7, c: [NAVY_DARK, NAVY, NAVY, NAVY_LIGHT]},
    )
    b.lathe(
      [
        [0.15, 0],
        [0.176, 0],
        [0.176, 0.046],
        [0.15, 0.046],
      ],
      0,
      0.56,
      0.042,
      {n: 7, c: GOLD, s: [1.0, 1, 0.88]},
    )
    b.box(0.058, 0.056, 0.028, 0, 0.583, -0.132, {c: GOLD_LIGHT})
    for (const s of [-1, 1]) {
      b.box(0.026, 0.13, 0.02, s * 0.042, 0.84, -0.145, {c: GOLD, rz: -s * 0.4})
    }

    // Slim seated legs & boots on y = 0
    for (const s of [-1, 1]) {
      limb(
        b,
        [
          [s * 0.095, 0.5, 0.04],
          [s * 0.105, 0.48, -0.23],
          [s * 0.1, 0.12, -0.25],
        ],
        [0.064, 0.054, 0.044],
        {n: 5, c: [NAVY_DARK, NAVY]},
      )
      crewBoot(b, s * 0.1, 0, -0.25, 0.84, -s * 0.1)
    }

    // Slender neck & sky-blue alien head
    limb(
      b,
      [
        [0, 0.98, 0.0],
        [0, 1.08, -0.01],
      ],
      [0.068, 0.064],
      {n: 5, c: SLIM_DARK},
    )
    loft(
      b,
      [
        [1.06, 0.135, 0.13, -0.01],
        [1.16, 0.2, 0.185, -0.02],
        [1.27, 0.205, 0.19, -0.02],
        [1.37, 0.175, 0.165, -0.01],
        [1.43, 0.12, 0.12, 0.0],
      ],
      {n: 8, c: [SLIM_DARK, SLIM_SKIN, SLIM_SKIN, SLIM_LIGHT]},
    )

    // Swept ear fins on both sides
    for (const s of [-1, 1]) {
      limb(
        b,
        [
          [s * 0.18, 1.24, 0.0],
          [s * 0.29, 1.32, 0.06],
          [s * 0.34, 1.36, 0.12],
        ],
        [0.045, 0.052, 0.018],
        {n: 4, c: [SLIM_SKIN, FIN_C], flat: 0.32},
      )
    }

    peakedCap(b, 0, 1.39, -0.01, 0.18)

    for (const s of [-1, 1]) {
      eye(b, s * 0.092, 1.23, -0.19, 0.048, {
        iris: '#fff4d6',
        rim: INK,
        turn: -s * 0.3,
        look: [0.3, 0.1],
      })
    }
    b.bar(
      [
        [-0.036, 1.135, -0.198],
        [0, 1.124, -0.204],
        [0.036, 1.135, -0.198],
      ],
      0.009,
      {n: 4, c: INK},
    )

    // Slim arms & hands folded attentively forward
    for (const s of [-1, 1]) {
      limb(
        b,
        [
          [s * 0.165, 0.87, 0.0],
          [s * 0.23, 0.75, -0.08],
          [s * 0.14, 0.77, -0.22],
        ],
        [0.046, 0.04, 0.034],
        {n: 5, c: [NAVY, NAVY_LIGHT, SLIM_SKIN]},
      )
      compactMitt(b, s * 0.12, 0.77, -0.23, s, SLIM_SKIN, SLIM_LIGHT, 0.72)
    }
  })

  // Shared briefing case/compass sitting between them at table height
  b.at(-0.02, 0.57, -0.1, 0.1, () => {
    b.lathe(
      [
        [0.14, 0],
        [0.155, 0.02],
        [0.145, 0.06],
        [0.08, 0.075],
        [0, 0.078],
      ],
      0,
      0,
      0,
      {n: 6, c: ['#52234d', '#73326b']},
    )
    b.box(0.24, 0.018, 0.18, 0, -0.01, 0, {c: GOLD_DARK})
  })
}
