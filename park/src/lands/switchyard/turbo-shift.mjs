// The Turbo Shift kid hover trike and its speed badge in Crawler Canyon.
import {rig, drum, PI, GUN, canyonMark} from './toy-display-kit.mjs'
import {cos, sin, ctx} from '../../core/scene-context.mjs'
import shiftMark from '../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/gear__turbo-fern-identity/mark.webp?inline'

// ===== R2 · Turbo Shift (, rework of Turbo Fern) =========================================================================
// Kid-ergonomic hover trike: compact stubby delta stance (1 front steering pad + 2 wide rear stability pads), low hover clearance,
// wide bouncy padded bumper ring bolted to the deck, low wide bucket seat with curved backrest & child grab bar, and low swept steering yoke.
export function turboShift(g) {
  const LIME = '#d9ff2e',
    CY = '#2fd8f2',
    PK = '#ff3fa4',
    GR = '#2fbe5a',
    PADGR = '#46d76e'
  const f = rig(25.1, 0, 78.3, 0, 1)
  const top = drum(f, 1.18, 0.24, '#1a1522', '#34283f', '#d9ff2e') // top = 0.28
  // Glowing cyan inner plinth aura & vertical amber side hazard ribs (clear of SE climb-on step at -38 deg & front sign).
  f.K('band', 0, top + 0.006, 0, 0.84, 0.84, 0.22, CY, true, PI / 2)
  for (const ang of [-160, -142, -128, -62, -14, 15, 45, 145, 175]) {
    const rad = (ang * PI) / 180
    f.K('box', cos(rad) * 1.195, 0.14, sin(rad) * 1.195, 0.028, 0.15, 0.055, '#ffcf3a', true, 0, rad, 0)
  }
  // Three-quarter front facing ESE into the aisle so side profile + wide delta stance read clearly
  const B = rig(25.1, top + 0.2, 78.3, -0.2, 1.38),
    {K, M, TU} = B
  // Three fat ducted hover pods (nose and two wide rear), a short post to the drum and a big lit ring under it.
  f.K('post', 0, top + 0.21, 0, 0.19, 0.42, 0.19, '#2c2942')
  f.K('post', 0, top + 0.02, 0, 0.42, 0.04, 0.42, '#171522')
  f.K('post', 0, top + 0.05, 0, 0.3, 0.02, 0.3, CY, true)
  const pod = (lx, lz, r) => {
    K('post', lx, 0.17, lz, r, 0.19, r, '#2b2740')
    K('post', lx, 0.2, lz, r * 1.07, 0.09, r * 1.07, LIME)
    K('post', lx, 0.13, lz, r * 1.04, 0.05, r * 1.04, PK)
    K('post', lx, 0.268, lz, r * 0.82, 0.02, r * 0.82, '#181527')
    K('band', lx, 0.282, lz, r * 0.83, r * 0.83, 0.3, PK, true, PI / 2)
    K('post', lx, 0.285, lz, r * 0.34, 0.03, r * 0.34, CY, true)
    for (let k = 0; k < 3; k++) K('box', lx, 0.282, lz, r * 1.55, 0.012, 0.05, '#cfd5e2', false, 0, (k * PI) / 3)
    K('post', lx, 0.065, lz, r * 0.72, 0.025, r * 0.72, CY, true)
  }
  pod(0.66, 0, 0.3)
  for (const sx of [-1, 1]) {
    pod(-0.3, sx * 0.6, 0.34)
    M([-0.26, 0.3, sx * 0.14], [-0.3, 0.22, sx * 0.4], 0.06, LIME)
    K('saw', 0.34, 0.43, sx * 0.2, 0.42, 0.13, 0.08, LIME, false, sx * 0.22, 0, -0.12)
    K('box', 0.2, 0.38, sx * 0.245, 0.36, 0.07, 0.04, PK, false, 0, sx * -0.14, -0.08)
    K('box', 0.06, 0.27, sx * 0.26, 0.5, 0.06, 0.18, '#252134')
  }
  M([0.4, 0.3, 0], [0.62, 0.22, 0], 0.06, LIME)
  K('round', 0.04, 0.42, 0, 0.58, 0.21, 0.3, LIME)
  // Compact stubby delta chassis pan & rounded kid-friendly nose cowl with recessed headlamp bezels
  K('box', -0.02, 0.27, 0, 0.86, 0.08, 0.42, '#221e30')
  K('round', 0.36, 0.39, 0, 0.34, 0.14, 0.28, LIME)
  K('round', 0.54, 0.36, 0, 0.2, 0.1, 0.22, CY)
  K('box', 0.44, 0.47, 0, 0.34, 0.024, 0.065, CY, true, 0, 0, -0.22) // glowing cyan nose spine ridge
  for (const sx of [-1, 1]) {
    K('post', 0.63, 0.39, sx * 0.12, 0.062, 0.042, 0.062, '#1b1826', false, 0, 0, PI / 2) // dark sculpted headlamp bezel
    K('seed', 0.66, 0.39, sx * 0.12, 0.05, 0.05, 0.048, '#fffbd0', true)
    K('box', 0.04, 0.32, sx * 0.22, 0.64, 0.06, 0.03, PK, true)
  }
  // Low, wide, kid-ergonomic bucket seat (y_local = 0.37 => y_world = 0.65 m) with curved backrest & wrap-around grab bar
  K('round', -0.18, 0.37, 0, 0.26, 0.08, 0.26, CY) // wide comfortable bucket cushion
  for (const sx of [-1, 1]) K('round', -0.2, 0.44, sx * 0.23, 0.22, 0.075, 0.065, LIME) // hugging side hip bolsters
  K('box', -0.42, 0.57, 0, 0.08, 0.34, 0.44, CY, false, 0, 0, 0.24) // contoured reclined kid backrest
  K('box', -0.38, 0.57, 0, 0.05, 0.25, 0.32, LIME, false, 0, 0, 0.24) // soft inner backrest pad
  K('round', -0.47, 0.73, 0, 0.085, 0.065, 0.22, PADGR) // padded headrest bolster
  // Wrap-around safety/parent grab bar behind and around the backrest
  TU([[-0.28, 0.46, -0.26], [-0.45, 0.76, -0.24], [-0.51, 0.84, 0], [-0.45, 0.76, 0.24], [-0.28, 0.46, 0.26]], 0.028, PK, false, true)
  for (const sx of [-1, 1]) M([-0.49, 0.82, sx * 0.14], [-0.5, 0.32, sx * 0.18], 0.022, GUN)
  // The infinity crest on a tall swept stalk: the trike's signature from across the room.
  const lem = []
  for (let i = 0; i <= 24; i++) {
    const t = (i * PI) / 12
    lem.push([-0.56 + 0.19 * cos(t), 1.17 + sin(2 * t) * 0.13, cos(t) * 0.19])
  }
  TU(lem, 0.048, '#3be06a', true, true)
  M([-0.48, 0.7, 0], [-0.56, 1.15, 0], 0.032, GUN)
  // Lower swept-back handlebar / steering yoke at child reach (y_local = 0.68 => y_world = 0.96 m!)
  M([0.36, 0.39, 0], [0.24, 0.67, 0], 0.036, GUN)
  K('round', 0.27, 0.68, 0, 0.085, 0.048, 0.13, '#1a1726')
  K('box', 0.24, 0.71, 0, 0.03, 0.02, 0.1, LIME, true)
  for (const sz of [-0.035, 0.035]) K('seed', 0.26, 0.71, sz, 0.014, 0.014, 0.014, sz > 0 ? CY : PK, true) // playful dash boost LEDs
  TU([[0.08, 0.7, -0.32], [0.18, 0.7, -0.21], [0.24, 0.67, 0], [0.18, 0.7, 0.21], [0.08, 0.7, 0.32]], 0.026, GUN, false, true)
  for (const sx of [-1, 1]) {
    K('round', 0.07, 0.7, sx * 0.33, 0.075, 0.046, 0.046, PK, false, 0, sx * 0.5, 0) // chunky soft child grips
    K('seed', 0.02, 0.7, sx * 0.37, 0.04, 0.04, 0.04, LIME)
  }

  for (const sx of [-1, 1]) {
    K('tri', -0.72, 0.5, sx * 0.24, 0.62, 0.24, 0.04, PK, false, sx * 0.35, 0, PI / 2.05)
    K('tri', -0.66, 0.62, sx * 0.18, 0.46, 0.18, 0.035, CY, false, sx * 0.28, 0, PI / 2.1)
    K('box', -0.98, 0.38, sx * 0.22, 0.52, 0.03, 0.05, PK, true)
  }
  // header: black board with the logo, the speed badge above it
  const bd = rig(25.1, 0, 80.4, 0, 1)
  bd.K('box', 0, 2.2, 0, 2.9, 1.2, 0.08, '#08070c')
  for (const sx of [-1, 1]) bd.K('post', sx * 1.35, 1.1, 0, 0.06, 2.2, 0.06, GUN)
  canyonMark(g, bd, shiftMark, 2.2, -0.068, 2.56)
  // the speed badge: faceted chunky lime octagonal bezel framing the three glowing chevrons
  const bg = rig(25.1, 0, 80.3, 0, 1)
  const BY = 3.45
  bg.K('post', 0, BY, 0, 0.62, 0.06, 0.62, '#08070c', false, PI / 2)
  bg.K('post', 0, BY, -0.02, 0.68, 0.04, 0.68, LIME, false, PI / 2)
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4 + PI / 8
    bg.K('box', cos(a) * 0.65, BY + sin(a) * 0.65, -0.03, 0.12, 0.56, 0.09, i % 2 ? '#c6f020' : LIME, false, 0, 0, a)
  }
  bg.K('post', 0, BY, -0.045, 0.54, 0.03, 0.54, '#08070c', false, PI / 2)
  for (let i = 0; i < 3; i++)
    for (const sy of [-1, 1])
      bg.K('box', -0.24 + i * 0.21, BY + sy * 0.11, -0.065, 0.26, 0.06, 0.03, i % 2 ? PK : CY, true, 0, 0, -sy * 0.5)
  for (const sx of [-0.5, 0.5]) bg.M([sx, 2.8, 0], [sx * 0.6, BY - 0.3, 0], 0.03, GUN)
  // grounded front name plate
  const sg = rig(25.1, 0, 77.05, 0, 1)
  sg.K('box', 0, 0.18, 0.04, 1.94, 0.21, 0.05, '#08070c')
  for (const sx of [-1, 1]) sg.M([sx * 0.82, 0.13, 0.06], [sx * 0.82, 0.13, 0.22], 0.025, GUN)
  ctx.sign('Turbo Shift  ·  Hover trike', 25.1, 0.184, 77.02, 1.88, 0.18, '#08070c', 0, '#d9ff2e')
  // Compact child climb-on step & grab-rail landing tucked into the SE drum flank (-38 deg):
  // Strictly inside X <= 26.32 (drum east edge) & Z >= 77.27 (0.25 m north of front sign), zero aisle protrusion!
  // Step height = 0.16 m (w = 0.48 m, d = 0.24 m), splitting the 0.28 m drum into a 0.16 m + 0.12 m climb straight to the kid footwell.
  const ST = rig(25.1, 0, 78.3, PI, 1) // on the drum's west flank, out of the front silhouette
  ST.K('box', 1.24, 0.08, 0, 0.24, 0.16, 0.48, '#251e34') // low 0.16 m step plinth tucked flush into drum rim
  ST.K('box', 1.24, 0.164, 0, 0.22, 0.01, 0.46, '#171522') // non-slip dark rubber tread pad
  ST.K('box', 1.35, 0.166, 0, 0.026, 0.018, 0.48, LIME) // bright lime bullnose front edge
  ST.K('box', 1.358, 0.145, 0, 0.012, 0.014, 0.44, CY, true) // lit cyan under-nosing guide light
  for (let i = 0; i < 3; i++) ST.K('box', 1.18 + i * 0.06, 0.17, 0, 0.022, 0.008, 0.4, i === 1 ? PK : CY) // high-contrast non-slip tread grip stripes
  // Matching non-slip top deck landing mat guiding feet onto the trike starboard footwell
  ST.K('box', 1.03, 0.285, 0, 0.3, 0.01, 0.46, '#171522')
  ST.K('box', 1.17, 0.288, 0, 0.026, 0.014, 0.46, LIME)
  for (let i = 0; i < 3; i++) ST.K('box', 0.95 + i * 0.07, 0.292, 0, 0.02, 0.007, 0.38, i === 1 ? LIME : CY)
  // Twin compact child-height grab-rail handhold loops (y = 0.66..0.78 m, clear of trike bumper by 0.28 m)
  for (const sz of [-1, 1]) {
    ST.K('post', 1.32, 0.18, sz * 0.22, 0.038, 0.04, 0.038, GUN)
    ST.K('post', 0.98, 0.3, sz * 0.22, 0.038, 0.04, 0.038, GUN)
    ST.TU(
      [
        [1.32, 0.16, sz * 0.22],
        [1.32, 0.62, sz * 0.22],
        [1.27, 0.67, sz * 0.22],
        [1.03, 0.77, sz * 0.22],
        [0.98, 0.75, sz * 0.22],
        [0.98, 0.28, sz * 0.22],
      ],
      0.02,
      PK,
      false,
      true,
    )
    ST.M([1.32, 0.4, sz * 0.22], [0.98, 0.5, sz * 0.22], 0.013, GUN)
    ST.M([1.23, 0.69, sz * 0.22], [1.07, 0.75, sz * 0.22], 0.026, LIME) // high-vis lime child grip sleeve
  }
}
