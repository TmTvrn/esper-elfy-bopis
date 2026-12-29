import {loft, limb} from 'parts'
import {PI, tau, sin, cos, mix, sunlit, shaded} from 'kit'

const LOG_A = '#a86942'
const LOG_B = '#8f5534'
const ROPE = '#472c24'
const RIB = '#2d2247'
const CAP = '#3a2e57'
const PAPER_WARM = '#ffdf94'
const PAPER_TOP = '#fff1c4'
const PAPER_BOT = '#f5be6c'
const WAVE_COL = '#e6974c'
const CORE_GLOW = '#fffbe0'

// Custom lightweight 3-sided bent rib (only 12 triangles per rib!)
function bentRib(b, angle, rProfile, col) {
  const ca = cos(angle)
  const sa = sin(angle)
  const tx = -sa
  const tz = ca
  const hw = 0.015
  const out = 0.016
  for (let i = 0; i < rProfile.length - 1; i++) {
    const [r0, y0] = rProfile[i]
    const [r1, y1] = rProfile[i + 1]
    const p0L = [ca * r0 - tx * hw, y0, sa * r0 - tz * hw]
    const p0R = [ca * r0 + tx * hw, y0, sa * r0 + tz * hw]
    const p0O = [ca * (r0 + out), y0, sa * (r0 + out)]
    const p1L = [ca * r1 - tx * hw, y1, sa * r1 - tz * hw]
    const p1R = [ca * r1 + tx * hw, y1, sa * r1 + tz * hw]
    const p1O = [ca * (r1 + out), y1, sa * (r1 + out)]
    // Two angled outer faces forming a crisp proud ridge (CCW outward with builder z-mirror)
    b.tri(p0L, p1O, p1L, {c: col}).tri(p0L, p0O, p1O, {c: col})
    b.tri(p0O, p1R, p1O, {c: shaded(col, 0.15)}).tri(p0O, p0R, p1R, {c: shaded(col, 0.15)})
  }
}

export default b => {
  // 1. Raft of three tied logs resting on y = 0
  const logR = 0.052
  const logLen = 0.62
  for (const [i, lz] of [-0.19, 0, 0.19].entries()) {
    b.cyl(logR, logLen, 0, logR, lz, {n: 6, rz: PI / 2, c: i === 1 ? LOG_B : LOG_A})
  }
  // Two dark lashing ropes tying the three logs together
  for (const lx of [-0.22, 0.22]) {
    b.box(0.036, logR * 2.08, 0.52, lx, logR, 0, {c: ROPE})
  }

  // 2. Bulging octagonal paper lantern panels (4 bands, glowing warm paper)
  const yBase = logR * 1.82
  const profile = [
    [0.145, yBase],
    [0.24, yBase + 0.14],
    [0.258, yBase + 0.3],
    [0.23, yBase + 0.44],
    [0.145, yBase + 0.54],
  ]
  loft(
    b,
    profile.map(([r, y]) => [y, r, r, 0, 0]),
    {n: 8, c: [PAPER_BOT, PAPER_WARM, CORE_GLOW, PAPER_TOP], glow: true, foot: false, top: false},
  )

  // 3. Pressed wave pattern wrapping around the lower-middle glowing panels
  const yWaveBot = yBase + 0.15
  const yWaveTop = yBase + 0.24
  const rWave = 0.256
  for (let i = 0; i < 8; i++) {
    const a0 = ((i + 0.5) * tau) / 8
    const a1 = ((i + 1.5) * tau) / 8
    const am = (a0 + a1) * 0.5
    const p0 = [sin(a0) * rWave, yWaveBot, -cos(a0) * rWave]
    const p1 = [sin(a1) * rWave, yWaveBot, -cos(a1) * rWave]
    const pm = [sin(am) * (rWave + 0.012), yWaveTop, -cos(am) * (rWave + 0.012)]
    // Wave crest triangle + subtle second ripple below
    b.tri(p0, p1, pm, {c: WAVE_COL, glow: true})
  }

  // 4. Eight bent dark ribs hugging the lantern corners
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * tau) / 8
    // Match loft's vertex angle convention: x = sin(a), z = -cos(a) -> cos(angle) = sin(a), sin(angle) = -cos(a)
    bentRib(b, a - PI / 2, profile, RIB)
  }

  // 5. Stepped octagonal cap & hanging loop at the top
  const yCap = yBase + 0.54
  b.cyl(0.165, 0.036, 0, yCap + 0.018, 0, {r2: 0.145, n: 8, c: CAP})
  b.cyl(0.075, 0.024, 0, yCap + 0.044, 0, {r2: 0.055, n: 6, c: RIB})
  // Hanging loop arch
  limb(
    b,
    [
      [-0.045, yCap + 0.048, 0],
      [-0.032, yCap + 0.115, 0],
      [0.032, yCap + 0.115, 0],
      [0.045, yCap + 0.048, 0],
    ],
    [0.012, 0.011, 0.011, 0.012],
    {n: 4, c: RIB},
  )
}
