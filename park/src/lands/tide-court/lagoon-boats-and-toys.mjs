// Pearl stepping stones, petal boats and lagoon toys of the Little Lagoon table.
import {WLO, PEARL, PINK, INDIGO, AMBER, MINT, CORAL, WHI, PEACH, GOLD} from './little-lagoon-layout.mjs'
import {cos, sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function buildLagoonBoatsAndToys({put, face, quad, beam, ripple, shelfBounds, lagoonBounds, foamStrip, FOAM, FOAM2, FOAM3}) {
  // =====================================================================================================================
  // Pearl stepping stones (echo the Pond's pearl trail) and petal boats
  // =====================================================================================================================
  // trail: from the south-west corner of the lagoon, curving to the island's west shore, and out the east side
  const pearls = [
    [-31.45, 44.38],
    [-31.2, 44.55],
    [-30.95, 44.72],
    [-30.72, 44.86],
    [-30.5, 44.78],
    [-30.38, 44.58],
    [-29.5, 44.85],
    [-29.32, 44.7],
    [-29.12, 44.5],
  ]
  pearls.forEach(([x, z], i) => {
    const r = 0.07 - (i % 3) * 0.008
    put('round', x, WLO + 0.015, z, r * 2, 0.05, r * 2, PEARL)
    put('seed', x - r * 0.3, WLO + 0.04, z - r * 0.3, r * 0.9, r * 0.7, r * 0.9, '#ffffff', 0, 0, 0, true)
  })
  // petal boat: beveled chine hull, cream gunwale & cup, two-panel cambered main sail + foresail jib, boom spar, lantern,
  // plus swept bow-wave & directional V-wake (N06b preserved). h = heading
  const boat = (x, y, z, h, c, sail, lantern = true, kind = 'sloop') => {
    const fx = cos(h),
      fz = sin(h),
      px = -fz,
      pz = fx
    const pt3 = (f, s, yy) => [x + f * fx + s * px, y + yy, z + f * fz + s * pz]
    // kind: sloop (two-panel sail + jib), cat (twin hulls, wing sail), shell (clam-fan sail), junk (battened lug sail), schooner (two small masts), pod (wide drum hull, lantern mast)
    const HL =
      kind === 'cat'
        ? [[-0.07, '#7ce9cf', 0.8, 0.5], [0.07, PINK, 0.8, 0.5]]
        : kind === 'pod'
          ? [[0, c, 0.8, 1.35]]
          : kind === 'junk'
            ? [[0, c, 1.05, 1.1]]
            : [[0, c, 1, 1]]
    for (const [lat, c, fs, ws] of HL) {
      const pt3 = (f, s, yy) => [x + f * fs * fx + (s * ws + lat) * px, y + yy, z + f * fs * fz + (s * ws + lat) * pz]
      // Faceted beveled low-poly hull chine with crisp sunlit upper sheer, shaded lower chine, cream gunwale & dark keel shadow
      const bowTop = pt3(0.132, 0, 0.048),
        bowWat = pt3(0.112, 0, 0.014)
      const stnTopL = pt3(-0.104, -0.038, 0.042),
        stnTopR = pt3(-0.104, 0.038, 0.042)
      const stnWatL = pt3(-0.092, -0.028, 0.014),
        stnWatR = pt3(-0.092, 0.028, 0.014)
      for (const s of [-1, 1]) {
        const midTop = pt3(0.012, s * 0.056, 0.044),
          midChine = pt3(0.01, s * 0.05, 0.028),
          midWat = pt3(0.008, s * 0.038, 0.014)
        const stnTop = s < 0 ? stnTopL : stnTopR,
          stnWat = s < 0 ? stnWatL : stnWatR
        const stnChine = pt3(-0.098, s * 0.034, 0.027)
        const hi = s < 0 ? 1.12 : 0.88,
          lo = s < 0 ? 0.82 : 0.64
        // Fore & aft sheer facets + lower chine bevel facets
        face(bowTop, midTop, midChine, c, hi)
        face(bowTop, midChine, bowWat, c, lo)
        quad(midTop, stnTop, stnChine, midChine, c, hi)
        quad(midChine, stnChine, stnWat, midWat, c, lo)
        face(bowWat, midChine, midWat, '#134f56', 0.85)
        // Crisp cream gunwale lip bevel along top sheer
        const gunInM = pt3(0.01, s * 0.042, 0.047),
          gunInS = pt3(-0.096, s * 0.026, 0.045)
        face(bowTop, midTop, gunInM, '#fff4dc', 1.02)
        quad(midTop, stnTop, gunInS, gunInM, '#fff4dc', 0.96)
      }
      quad(stnTopL, stnTopR, stnWatR, stnWatL, c, 0.72) // bevelled transom stern
    }
    put('round', x, y + 0.034, z, 0.14, 0.028, 0.062, '#fff0d8', 0, h, 0) // inner cream petal cup
    const mastBase = (f, yy = 0.034) => pt3(f, 0, yy)
    if (kind === 'sloop') {
      // Two-panel cambered main sail + triangular foresail jib with sunlit/shaded facet contrast, boom spar & masthead pennant
      const mastTop = pt3(0.005, 0, kind === 'pod' ? 0.2 : 0.252),
        boomFwd = pt3(0.005, 0, 0.064),
        boomAft = pt3(-0.096, 0, 0.06)
      const belly = pt3(-0.044, 0.024, 0.138),
        jibFoot = pt3(0.11, 0, 0.056),
        jibMid = pt3(0.048, -0.014, 0.118)
      face(mastTop, boomFwd, belly, sail, 1.16) // sunlit luff facet of main sail
      face(mastTop, belly, boomAft, sail, 0.84) // shaded leech facet of main sail
      face(boomFwd, boomAft, belly, sail, 0.96) // lower cambered foot facet
      face(mastTop, pt3(0.014, 0, 0.068), jibMid, '#fff6e3', 1.12) // crisp cream foresail jib (upper)
      face(pt3(0.014, 0, 0.068), jibFoot, jibMid, '#fff6e3', 0.88) // foresail jib (lower)
      face(mastTop, pt3(0.005, 0, 0.232), pt3(-0.052, 0.01, 0.242), c, 1.18) // tiny fluttering masthead pennant
      beam(pt3(0.005, 0, 0.034), mastTop, 0.0055, INDIGO) // mast
      beam(boomFwd, boomAft, 0.0045, '#5e3b5c') // horizontal boom spar
    }
    if (kind === 'pod') {
      // drum hull: ring of port lamps and a striped awning instead of a main sail
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6
        put(
          'seed',
          x + fx * 0.07 * cos(a) + px * 0.08 * sin(a),
          y + 0.055,
          z + fz * 0.07 * cos(a) + pz * 0.08 * sin(a),
          0.026,
          0.026,
          0.026,
          i % 2 ? AMBER : MINT,
          0,
          0,
          0,
          true,
        )
      }
      const top = pt3(0.005, 0, 0.205)
      for (let i = 0; i < 6; i++) {
        const a0 = (i * tau) / 6,
          a1 = ((i + 1) * tau) / 6
        face(
          top,
          pt3(0.005 + 0.1 * cos(a0), 0.11 * sin(a0), 0.1),
          pt3(0.005 + 0.1 * cos(a1), 0.11 * sin(a1), 0.1),
          ['#ff6096', '#ffe278', '#7ce9cf'][i % 3],
          1 + 0.1 * (i % 2),
        )
      }
    }
    if (kind === 'junk') {
      // battened lug sail: three stacked coloured panels
      const mt = pt3(0.005, 0, 0.27)
      beam(pt3(0.0, 0, 0.034), mt, 0.006, INDIGO)
      for (let k = 0; k < 3; k++) {
        const y0 = 0.07 + k * 0.065,
          y1 = y0 + 0.062,
          w0 = 0.092 - k * 0.018,
          w1 = 0.092 - (k + 1) * 0.018
        quad(
          pt3(0.0, 0.004, y0),
          pt3((-0.095 * w0) / 0.092, 0.004, y0),
          pt3((-0.095 * w1) / 0.092, 0.004, y1),
          pt3(0.0, 0.004, y1),
          ['#ff5266', '#ffe278', '#7ce9cf'][k],
          1.05,
        )
        beam(pt3((-0.095 * w1) / 0.092, 0.004, y1), pt3(0.0, 0.004, y1), 0.004, '#5e3b5c')
      }
    }
    if (kind === 'cat') {
      // wing sail on a short crossbar, plus two pennant streamers
      beam(pt3(0.02, -0.07, 0.05), pt3(0.02, 0.07, 0.05), 0.007, '#5e3b5c')
      const wt = pt3(0.0, 0, 0.24)
      face(wt, pt3(0.04, 0, 0.06), pt3(-0.1, 0, 0.06), sail, 1.12)
      face(wt, pt3(-0.1, 0, 0.06), pt3(-0.02, 0.012, 0.14), '#fff6e3', 0.9)
      beam(pt3(0.0, 0, 0.05), wt, 0.005, INDIGO)
      for (const s2 of [-1, 1])
        face(pt3(0.02, s2 * 0.07, 0.05), pt3(0.02, s2 * 0.07, 0.15), pt3(-0.05, s2 * 0.07, 0.1), s2 < 0 ? '#7ce9cf' : PINK, 1.1)
    }
    if (kind === 'shell') {
      // scallop-fan sail: seven rainbow wedges from the mast foot
      const root = pt3(0.0, 0, 0.07)
      const cols = ['#ff5266', '#ff9a4d', '#ffe278', '#8cf0a0', '#7ce9cf', '#7aa0ff', '#c8b3ff']
      for (let i = 0; i < 7; i++) {
        const a0 = -1.25 + i * 0.36,
          a1 = a0 + 0.36,
          rr = 0.17
        face(
          root,
          pt3(0.005 + rr * 0.2 * sin(a0), rr * sin(a0) * 0.9, 0.07 + rr * cos(a0)),
          pt3(0.005 + rr * 0.2 * sin(a1), rr * sin(a1) * 0.9, 0.07 + rr * cos(a1)),
          cols[i],
          1 + 0.1 * (i % 2),
        )
      }
      beam(mastBase(0.0), pt3(0.0, 0, 0.07), 0.006, INDIGO)
    }
    if (kind === 'schooner') {
      // fore and aft small masts, one tall triangular sail each, mismatched colours
      for (const [f, hh, sc] of [[0.07, 0.2, sail], [-0.055, 0.16, '#fff6e3']]) {
        const mt = pt3(f, 0, hh),
          bf = pt3(f + 0.0, 0, 0.062),
          ba = pt3(f - 0.075, 0, 0.06)
        beam(pt3(f, 0, 0.034), mt, 0.0045, INDIGO)
        face(mt, bf, pt3(f - 0.03, 0.014, 0.1), sc, 1.12)
        face(mt, pt3(f - 0.03, 0.014, 0.1), ba, sc, 0.82)
        face(mt, pt3(f, 0, hh - 0.02), pt3(f + 0.05, 0.01, hh - 0.03), '#ff5266', 1.1)
      }
    }
    ripple(x, y + 0.012, z, 0.146, 0.01, PEARL, h)
    if (kind === 'sloop') put('seed', x + fx * 0.005, y + 0.254, z + fz * 0.005, 0.03, 0.03, 0.03, AMBER, 0, 0, 0, true) // masthead seed finial
    if (kind === 'junk') put('seed', x + fx * 0.005, y + 0.275, z + fz * 0.005, 0.03, 0.03, 0.03, CORAL, 0, 0, 0, true)
    if (lantern) put('seed', x - cos(h) * 0.085, y + 0.058, z - sin(h) * 0.085, 0.04, 0.045, 0.04, AMBER, 0, 0, 0, true)
    // Directional bow-wave foam strips, diverging Kelvin V-wake arms & nested stern chevrons (N06b)
    // Shelf WATER pad top is WHI+.006 (glow WHI+.010); Lagoon WATER pad top is WLO+.002 (glow WLO+.010)
    const b = y === WHI ? shelfBounds : lagoonBounds
    const wy = y === WHI ? WHI + 0.0138 : WLO + 0.0124,
      wy2 = y === WHI ? WHI + 0.0124 : WLO + 0.0112
    const pt = (f, s) => [x + f * fx + s * px, z + f * fz + s * pz]
    for (const s of [-1, 1]) {
      const d = s > 0 ? 0.00025 : 0 // 0.25 mm port/starboard stagger prevents apex z-fighting
      const [bf0, bf1] = [pt(0.132, s * 0.014), pt(0.032, s * 0.062)] // swept bow-wave cheek foam
      foamStrip(bf0[0], bf0[1], bf1[0], bf1[1], wy + d, 0.014, 0.0022, FOAM, b)
      const [mh0, mh1] = [pt(0.025, s * 0.064), pt(-0.075, s * 0.074)] // hull-side foam edge
      foamStrip(mh0[0], mh0[1], mh1[0], mh1[1], wy2 + d, 0.012, 0.0018, FOAM2, b)
      const [vw0, vw1] = [pt(-0.06, s * 0.068), pt(-0.185, s * 0.118)] // inner diverging V-wake arm
      foamStrip(vw0[0], vw0[1], vw1[0], vw1[1], wy + d, 0.015, 0.0022, FOAM2, b)
      const [ow0, ow1] = [pt(-0.195, s * 0.123), pt(-0.305, s * 0.168)] // outer diverging V-wake arm
      foamStrip(ow0[0], ow0[1], ow1[0], ow1[1], wy2 + d, 0.012, 0.0018, FOAM3, b)
      const [c10, c11] = [pt(-0.125, s * 0.005), pt(-0.185, s * 0.066)] // primary stern V-chevron
      foamStrip(c10[0], c10[1], c11[0], c11[1], wy + d, 0.013, 0.0022, FOAM, b)
      const [c20, c21] = [pt(-0.215, s * 0.008), pt(-0.275, s * 0.088)] // secondary trailing V-chevron
      foamStrip(c20[0], c20[1], c21[0], c21[1], wy2 + d, 0.011, 0.0018, FOAM3, b)
    }
  }
  for (const [x, z, sc, hull] of [[-31.05, 43.8, '#ff4a5f', '#ffb039'], [-29.34, 43.8, '#fff3d2', '#ff7a4a']]) {
    put('round', x, WHI + 0.05, z, 0.36, 0.1, 0.17, hull)
    put('round', x, WHI + 0.085, z, 0.3, 0.04, 0.13, '#fff0d8')
    beam([x, WHI + 0.06, z], [x, WHI + 0.52, z], 0.011, INDIGO)
    face([x + 0.012, WHI + 0.51, z], [x + 0.012, WHI + 0.14, z], [x + 0.22, WHI + 0.14, z], sc, 1.08)
    face([x - 0.012, WHI + 0.43, z], [x - 0.012, WHI + 0.14, z], [x - 0.15, WHI + 0.14, z], sc, 0.82)
    for (const r of [0.24, 0.31]) ripple(x, WHI + 0.012, z, r, 0.018, '#f2fffc', x)
  }
  boat(-30.55, WHI, 43.92, 0.3, PINK, '#ff5266') // shelf: easy reach for the wheelchair side
  boat(-29.68, WHI, 43.98, -0.4, AMBER, '#ffe278', true, 'junk')
  boat(-31.3, WLO, 44.9, 0.7, CORAL, '#fff0d8', true, 'shell')
  boat(-29.25, WLO, 44.4, -0.8, PEACH, PINK, true, 'cat')
  boat(-30.7, WLO, 44.52, 1.9, '#c8b3ff', '#fff0d8', true, 'schooner')
  boat(-31.38, WHI, 43.9, -2.5, '#7aa0ff', '#fff0d8', false, 'pod')
  // Lagoon toys, each its own design: striped lighthouse, pearl-diver bell, buoys, lily pads with gold buds.
  {
    const lx = -29.06,
      lz = 44.92
    put('round', lx, WLO + 0.012, lz, 0.14, 0.05, 0.14, '#f4e5bc')
    for (let i = 0; i < 4; i++)
      put('post', lx, WLO + 0.04 + i * 0.04, lz, 0.085 - i * 0.012, 0.04, 0.085 - i * 0.012, i % 2 ? PEARL : '#ff5266')
    put('post', lx, WLO + 0.2, lz, 0.1, 0.012, 0.1, '#2b3aa0')
    put('seed', lx, WLO + 0.225, lz, 0.05, 0.05, 0.05, AMBER, 0, 0, 0, true)
    put('dome', lx, WLO + 0.206, lz, 0.06, 0.03, 0.06, '#ff5266')
  }
  {
    const bx = -31.58,
      bz = 44.7
    put('round', bx, WLO + 0.07, bz, 0.11, 0.1, 0.11, '#c8b3ff')
    put('post', bx, WLO + 0.02, bz, 0.14, 0.02, 0.14, GOLD)
    for (const a of [0, 2.1, 4.2]) put('seed', bx + 0.056 * cos(a), WLO + 0.075, bz + 0.056 * sin(a), 0.03, 0.03, 0.03, MINT, 0, 0, 0, true)
    put('seed', bx, WLO + 0.14, bz, 0.03, 0.03, 0.03, CORAL, 0, 0, 0, true)
  }
  for (const [x, z, c] of [[-30.45, 44.95, CORAL], [-29.62, 44.28, AMBER], [-30.38, 44.3, '#7aa0ff']]) {
    put('round', x, WLO + 0.028, z, 0.07, 0.07, 0.07, c)
    put('post', x, WLO + 0.03, z, 0.074, 0.016, 0.074, PEARL)
    put('seed', x, WLO + 0.075, z, 0.02, 0.02, 0.02, PEARL, 0, 0, 0, true)
  }
  for (const [x, z, c, r] of [[-29.9, 43.72, '#6cc978', 0.15], [-30.6, 43.98, '#8cf0a0', 0.12], [-29.25, 43.68, '#b3ec8d', 0.11]]) {
    put('round', x, WHI + 0.012, z, r, 0.014, r * 0.8, c, 0, x * 3, 0)
    put('seed', x + 0.01, WHI + 0.035, z, 0.035, 0.05, 0.035, i_c(x), 0, 0, 0, true)
  }
  function i_c(x) {
    return x > -29.5 ? GOLD : x > -30.2 ? PINK : '#ffd9e6'
  }

  // a docked basket of spare petals on the shelf, at the near edge
  for (let i = 0; i < 4; i++)
    put(
      'round',
      -29.0 + (i % 2) * 0.06,
      WHI + 0.012 + i * 0.014,
      43.8 + (i > 1 ? 0.05 : 0),
      0.1,
      0.016,
      0.05,
      [PINK, PEACH, '#c8b3ff', AMBER][i],
      0,
      0.5 + i * 0.7,
      0,
    )
}
