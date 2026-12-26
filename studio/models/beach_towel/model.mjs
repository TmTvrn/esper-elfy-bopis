const PINK = '#f2b1c4'
const PINK_BACK = '#d98fa6'
const WHITE = '#fcf9f2'
const WHITE_SH = '#e6dfd3'
const FRINGE = '#f5eedc'
const FRINGE_SH = '#dbd2be'

function quad(b, p0, p1, p2, p3, c) {
  b.tri(p0, p1, p2, {c})
  b.tri(p0, p2, p3, {c})
}

export default b => {
  const hw = 0.42
  const thick = 0.016
  // 7 Z stations -> 6 clean alternating pink/white stripes from z = -0.82 to +0.82
  // Two soft waves along Z: crests at stations 2 and 5, troughs resting at y = 0.00!
  const zs = [-0.82, -0.55, -0.27, 0.0, 0.27, 0.55, 0.82]
  const xs = [-hw, 0, hw]

  // Height function with two soft natural sand waves + gentle cross-curve
  const yAt = (iz, ix) => {
    const wave = [0.004, 0.032, 0.044, 0.010, 0.038, 0.024, 0.002][iz]
    const cross = ix === 1 ? 0.008 : 0.0
    // Floor contact at troughs
    return wave + cross
  }

  // Build top & bottom grids (top at y + thick, bottom at y)
  const top = zs.map((z, iz) => xs.map((x, ix) => [x, yAt(iz, ix) + thick, z]))
  const bot = zs.map((z, iz) => xs.map((x, ix) => [x, yAt(iz, ix), z]))

  // Turned-up front-right corner (iz = 0, ix = 2): crease connects flush from top[0][1] to top[1][2]
  const foldBaseA = top[0][1]
  const foldBaseB = top[1][2]
  const foldBaseAb = bot[0][1]
  const foldBaseBb = bot[1][2]
  const foldTipTop = [0.16, 0.095, -0.58]
  const foldTipBot = [0.16, 0.095 - thick, -0.58]

  for (let iz = 0; iz < 6; iz++) {
    const col = iz % 2 === 0 ? PINK : WHITE
    const colBot = iz % 2 === 0 ? PINK_BACK : WHITE_SH
    for (let ix = 0; ix < 2; ix++) {
      if (iz === 0 && ix === 1) {
        const L0 = top[0][1], L1 = top[1][1], R1 = top[1][2]
        const L0b = bot[0][1], L1b = bot[1][1], R1b = bot[1][2]
        b.tri(L0, R1, L1, {c: col})
        b.tri(L0b, L1b, R1b, {c: colBot})
        b.tri(foldBaseA, foldBaseB, foldTipTop, {c: PINK_BACK})
        b.tri(foldBaseAb, foldTipBot, foldBaseBb, {c: PINK})
        quad(b, foldBaseA, foldTipTop, foldTipBot, foldBaseAb, PINK_BACK)
        quad(b, foldTipTop, foldBaseB, foldBaseBb, foldTipBot, PINK_BACK)
        continue
      }
      const p00 = top[iz][ix], p10 = top[iz][ix + 1]
      const p01 = top[iz + 1][ix], p11 = top[iz + 1][ix + 1]
      const b00 = bot[iz][ix], b10 = bot[iz][ix + 1]
      const b01 = bot[iz + 1][ix], b11 = bot[iz + 1][ix + 1]

      quad(b, p00, p10, p11, p01, col)
      quad(b, b00, b01, b11, b10, colBot)
    }

    quad(b, top[iz][0], top[iz + 1][0], bot[iz + 1][0], bot[iz][0], colBot)
    if (iz > 0) {
      quad(b, top[iz + 1][2], top[iz][2], bot[iz][2], bot[iz + 1][2], colBot)
    }
  }

  quad(b, top[0][1], top[0][0], bot[0][0], bot[0][1], PINK_BACK)
  quad(b, top[6][0], top[6][1], bot[6][1], bot[6][0], WHITE_SH)
  quad(b, top[6][1], top[6][2], bot[6][2], bot[6][1], WHITE_SH)

  // === LUSH FRINGE AT BOTH ENDS (9 fringe tufts at back, 6 along flat front) ===
  for (const end of [-1, 1]) {
    const zIn = end * 0.82
    const zOut = end * 0.90
    const yBase = end < 0 ? 0.004 : 0.002
    const count = 9
    for (let i = 0; i < count; i++) {
      const fx = -0.38 + (i / (count - 1)) * 0.76
      if (end < 0 && fx > 0.04) continue
      const yMid = yBase + 0.011
      const w = 0.026
      const p0 = [fx - w, yMid, zIn]
      const p1 = [fx + w, yMid, zIn]
      const tip = [fx + (i % 2 === 0 ? 0.010 : -0.010), 0.005, zOut]
      const p0b = [fx - w, 0.0, zIn]
      const p1b = [fx + w, 0.0, zIn]
      const c = i % 2 === 0 ? FRINGE : FRINGE_SH
      if (end > 0) {
        b.tri(p0, p1, tip, {c})
        b.tri(p0b, tip, p1b, {c: FRINGE_SH})
      } else {
        b.tri(p1, p0, tip, {c})
        b.tri(p1b, tip, p0b, {c: FRINGE_SH})
      }
    }
  }
}
