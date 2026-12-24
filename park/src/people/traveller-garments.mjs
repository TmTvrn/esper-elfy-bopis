// Species-specific bodies, coats, backs, seated laps, Shellback's closed carapace, and the seven crew uniforms.
import {tau, sin, cos} from '../core/prop-kit.mjs'
import {V3, PAL, scarfWrap} from './traveller-sculpt.mjs'

/**
 * Shellback's closed domed carapace: three overlapping armored bands with a continuous thick outer rim.
 * Properly outward-wound and watertight against the back (no loose plates or gaps).
 */
export function carapace(S, R) {
  const ch = R.child,
    s = ch ? 0.64 : 1
  const yC = (R.hip + R.sh) * 0.52,
    fBack = -R.top * 0.52
  const segs = ch ? 3 : 4
  const bands = [
    {y0: 0.42, y1: 0.24, y2: 0.08, w0: 0.21, w1: 0.3, w2: 0.31, d0: 0.08, d1: 0.23, d2: 0.25, col: '#e58f6c', hi: '#f6ad84', lip: '#b86245'},
    {y0: 0.14, y1: -0.04, y2: -0.2, w0: 0.28, w1: 0.36, w2: 0.34, d0: 0.14, d1: 0.32, d2: 0.33, col: '#b25570', hi: '#cc6c88', lip: '#7e334c'},
    {y0: -0.14, y1: -0.32, y2: -0.46, w0: 0.31, w1: 0.3, w2: 0.19, d0: 0.16, d1: 0.3, d2: 0.19, col: '#8d3a58', hi: '#a64d6b', lip: '#5e233b'},
  ]
  const arcRow = (y, w, d) =>
    Array.from({length: segs + 1}, (_, j) => {
      const a = -Math.PI * 0.5 + (Math.PI * j) / segs
      return V3(w * s * sin(a), yC + y * s, fBack - d * s * cos(a))
    })
  const rimPtsL = [],
    rimPtsR = []

  bands.forEach((B, bi) => {
    const rTop = arcRow(B.y0, B.w0, B.d0)
    const rMid = arcRow(B.y1, B.w1, B.d1)
    const rBot = arcRow(B.y2, B.w2, B.d2)
    const rUnder = arcRow(B.y2 - 0.028, B.w2 * 0.9, B.d2 * 0.7)

    for (let j = 0; j < segs; j++) {
      const midCenter = rMid[j].clone().add(rMid[j + 1]).multiplyScalar(0.5)
      const out = V3(midCenter.x, (midCenter.y - yC) * 0.35, -1).normalize()
      const cTop = j === 0 || j === segs - 1 ? B.col : B.hi
      const cBot = j % 2 ? B.col : B.hi
      S.faceQuad(rTop[j], rTop[j + 1], rMid[j + 1], rMid[j], cTop, out)
      S.faceQuad(rMid[j], rMid[j + 1], rBot[j + 1], rBot[j], cBot, out)
      S.faceQuad(rBot[j], rBot[j + 1], rUnder[j + 1], rUnder[j], B.lip, V3(0, -1, -0.3))
    }
    if (bi === 0) {
      for (let j = 0; j < segs; j++) {
        const a = rTop[j],
          b = rTop[j + 1]
        S.faceQuad(a, b, V3(b.x * 0.85, b.y - 0.03 * s, fBack + 0.05 * s), V3(a.x * 0.85, a.y - 0.03 * s, fBack + 0.05 * s), '#5e2a44', V3(0, 1, 0))
      }
    }
    rimPtsL.push(rTop[0], rBot[0])
    rimPtsR.push(rTop[segs], rBot[segs])
    if (bi === bands.length - 1) {
      for (let j = 0; j < segs; j++) {
        const a = rUnder[j],
          b = rUnder[j + 1]
        S.faceQuad(a, b, V3(b.x * 0.82, b.y + 0.02 * s, fBack + 0.05 * s), V3(a.x * 0.82, a.y + 0.02 * s, fBack + 0.05 * s), '#4c1d34', V3(0, -1, 0))
      }
    }
  })

  // Continuous thick outer side rims sealing the shell sides cleanly into the body
  for (const [side, pts] of [
    [-1, rimPtsL],
    [1, rimPtsR],
  ]) {
    const out = V3(side, 0, 0.25)
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i],
        b = pts[i + 1]
      S.faceQuad(a, b, V3(b.x * 0.78, b.y, fBack + 0.06 * s), V3(a.x * 0.78, a.y, fBack + 0.06 * s), '#5e2a44', out)
    }
  }
}

/** Small sculpted dorsal back fin for Finback, emerging from the jacket's back tail split. */
export function finnBackFin(S, R, d, ch) {
  const s = ch ? 0.64 : 1
  const y0 = R.hip + 0.0 * s,
    y1 = R.hip + 0.27 * s,
    z0 = -R.waist * 0.72
  const root = [V3(0, y1, z0 + 0.02 * s), V3(0, (y0 + y1) * 0.5, z0), V3(0, y0, z0 + 0.02 * s)]
  const tip = [V3(0, y1 + 0.04 * s, z0 - 0.11 * s), V3(0, (y0 + y1) * 0.5 - 0.01 * s, z0 - 0.19 * s), V3(0, y0 - 0.04 * s, z0 - 0.1 * s)]
  const wR = 0.026 * s,
    wT = 0.011 * s
  for (let i = 0; i < 2; i++) {
    const pane = i === 0 ? '#d8f5ff' : '#9ed4f5'
    const lR0 = root[i].clone().add(V3(-wR, 0, 0)),
      lR1 = root[i + 1].clone().add(V3(-wR, 0, 0))
    const rR0 = root[i].clone().add(V3(wR, 0, 0)),
      rR1 = root[i + 1].clone().add(V3(wR, 0, 0))
    const lT0 = tip[i].clone().add(V3(-wT, 0, 0)),
      lT1 = tip[i + 1].clone().add(V3(-wT, 0, 0))
    const rT0 = tip[i].clone().add(V3(wT, 0, 0)),
      rT1 = tip[i + 1].clone().add(V3(wT, 0, 0))
    S.faceQuad(rR0, rR1, rT1, rT0, pane, V3(1, 0, 0))
    S.faceQuad(lR0, lT0, lT1, lR1, pane, V3(-1, 0, 0))
    S.faceQuad(lT0, rT0, rT1, lT1, d.crest, V3(0, 0, -1))
  }
  S.faceQuad(root[0].clone().add(V3(-wR, 0, 0)), root[0].clone().add(V3(wR, 0, 0)), tip[0].clone().add(V3(wT, 0, 0)), tip[0].clone().add(V3(-wT, 0, 0)), d.crest, V3(0, 1, -0.3))
  S.faceQuad(root[2].clone().add(V3(-wR, 0, 0)), tip[2].clone().add(V3(-wT, 0, 0)), tip[2].clone().add(V3(wT, 0, 0)), root[2].clone().add(V3(wR, 0, 0)), d.crest, V3(0, -1, -0.3))
}

/**
 * Tailored open-front / back-split jacket (used for Finback & Picker vest).
 * Interior lining drawn ONLY on the lower flap to save hidden triangles while staying crisp from every angle.
 */
function buildOpenJacket(S, R, {yBot, yWaist, ySh, yNeck, rxBot, rxWaist, rxSh, flat, cloth, fold, deep, trim, backSplit, s, ch}) {
  const n = ch ? 6 : 8
  const gapF = 0.42
  const arcRing = (y, rx, rz, gapFront, splitBack = false, backYRaise = 0) =>
    Array.from({length: n + 1}, (_, j) => {
      const t = gapFront + ((tau - 2 * gapFront) * j) / n
      const isBackMid = splitBack && Math.abs(t - Math.PI) < 0.48
      return V3(rx * sin(t), y + (isBackMid ? backYRaise : 0), rz * cos(t) + (isBackMid ? -0.02 * s : 0))
    })

  const r0 = arcRing(yBot, rxBot, rxBot * flat, gapF + 0.16, backSplit, backSplit ? 0.17 * s : 0)
  const r1 = arcRing(yBot + 0.04 * s, rxBot * 0.97, rxBot * 0.97 * flat, gapF + 0.14, backSplit, backSplit ? 0.15 * s : 0)
  const r2 = arcRing(yWaist, rxWaist, rxWaist * flat, gapF, false, 0)
  const r3 = arcRing(ySh, rxSh, rxSh * 0.82, gapF * 0.85, false, 0)
  const r4 = arcRing(yNeck, rxSh * 0.54, rxSh * 0.5, gapF * 0.65, false, 0)

  S.rings(
    [r0, r1, r2, r3, r4],
    (i, j) => {
      if (i === 0) return trim
      if (j === 0 || j === n - 1) return fold
      return (i + j) % 2 ? fold : cloth
    },
    // Only line the lower overhanging skirt flap (i <= 1) — upper torso sits flush against the under-vest
    {closed: false, inside: i => (i <= 1 ? deep : null)},
  )
  // Crisp folded front lapel trim strips along both front edges
  for (const idx of [0, n]) {
    const side = idx === 0 ? 1 : -1
    const out = V3(side * 0.35, 0, 1)
    for (let i = 1; i < 4; i++) {
      const A = [r0, r1, r2, r3, r4][i][idx],
        B = [r0, r1, r2, r3, r4][i + 1][idx]
      S.faceQuad(A, A.clone().add(V3(-side * 0.026 * s, 0, -0.012 * s)), B.clone().add(V3(-side * 0.026 * s, 0, -0.012 * s)), B, trim, out)
    }
  }
}

/**
 * Seated lower coat / lap drape.
 * Keeps seat height (y = 0.55) and foot positions untouched while folding organically over the lap.
 */
export function buildSeatedLap(S, R, sp, d, uni, sit) {
  if (!sit) return
  const ch = R.child,
    s = ch ? 0.66 : 1
  const cloth = uni ? PAL.MIST : PAL.CLOTH,
    fold = uni ? PAL.MISTD : PAL.FOLD,
    trim = uni ? PAL.ORANGE : PAL.GOLD
  const kf = ch ? 0.24 : 0.36
  const wSeat = R.waist * 1.04

  if (!uni && (sp === 'finn' || sp === 'frill' || sp === 'shell')) {
    // Short/open jackets end cleanly at the seated waist; solid trouser pelvis seals hip-to-thigh smoothly!
    const pCol = sp === 'finn' ? '#e3c58e' : sp === 'frill' ? '#46618f' : '#c89a62'
    S.blob(V3(0, 0.535, 0.01), [wSeat * 0.94, 0.088 * s, wSeat * 0.82], 6, 1, pCol)
  } else if (!uni && sp === 'pod') {
    // Plump pear bottom settles snugly on the seat and drapes softly over the front edge
    S.loft(
      [
        {y: 0.48, rx: R.waist * 0.98, rz: R.waist * 0.92, f: 0.03},
        {y: 0.56, rx: R.waist * 1.14, rz: R.waist * 1.06, f: 0.05},
        {y: 0.64, rx: R.waist * 1.04, rz: R.waist * 0.96, f: 0.01},
      ],
      ch ? 6 : 8,
      (i, j) => (i === 0 ? trim : j % 2 ? fold : cloth),
      [true, false],
    )
  } else {
    // Long coats / ponchos / wrap coats / driver tunic fold cleanly over the lap and down past knees
    const lapCol = uni === 'cleaner' ? PAL.MISTL : cloth
    const lapPts = [
      V3(0, 0.54, -R.waist * 0.66),
      V3(0, 0.59, 0.1),
      V3(0, 0.56, kf * 0.86),
      V3(0, ch ? 0.32 : 0.25, kf + 0.045),
    ]
    const lapRad = [
      [wSeat * 1.02, 0.084 * s],
      [wSeat * 1.12, 0.088 * s],
      [R.leg + 0.115 * s, 0.068 * s],
      [R.leg + 0.135 * s, 0.032 * s],
    ]
    S.tube(lapPts, lapRad, ch ? 5 : 6, (i, j) => (i === 2 ? trim : (i + j) % 2 ? fold : lapCol), [true, true])
    if (!uni && sp === 'plume') {
      S.faceQuad(
        V3(-0.07 * s, 0.63, 0.06),
        V3(-0.035 * s, 0.63, 0.08),
        V3(0.08 * s, 0.57, kf * 0.88),
        V3(0.04 * s, 0.57, kf * 0.88),
        trim,
        V3(0, 1, 0.3),
      )
    }
  }
}

/**
 * Lower skirt/hem for standing/walking/kneeling poses, tailored to each species & crew role.
 */
export function buildLowerGarment(S, R, sp, d, uni, {sit, kneel, stride, dy}) {
  if (sit) return
  const ch = R.child,
    s = ch ? 0.66 : 1
  const cloth = uni ? PAL.MIST : PAL.CLOTH,
    fold = uni ? PAL.MISTD : PAL.FOLD,
    under = uni ? PAL.MISTU : PAL.UNDER,
    deep = uni ? PAL.MISTDARK : PAL.DEEP,
    trim = uni ? PAL.ORANGE : PAL.GOLD
  const flat = sp === 'pod' ? 0.95 : 0.82
  const top = R.hip + dy + 0.03
  const sw = Math.abs(stride) * 0.32

  if (kneel) {
    S.loft(
      [
        {y: top - 0.14 * s, rx: R.waist * 1.18, rz: R.waist * 1.05, f: -0.02},
        {y: top - 0.1 * s, rx: R.waist * 1.15, rz: R.waist * 1.02, f: -0.02},
        {y: top + 0.04, rx: R.waist * 1.02, rz: R.waist * flat, f: 0},
      ],
      8,
      (i, j) => (i === 0 ? trim : j % 2 ? fold : cloth),
      [true, false],
    )
    return
  }

  if (uni) {
    if (uni === 'picker' || uni === 'stocker') {
      S.loft(
        [
          {y: R.hip - 0.08 * s, rx: R.waist * 1.12, rz: R.waist * flat * 1.08},
          {y: R.hip - 0.035 * s, rx: R.waist * 1.1, rz: R.waist * flat * 1.06},
          {y: top + 0.02, rx: R.waist * 1.02, rz: R.waist * flat},
        ],
        8,
        (i, j) => (i === 0 ? PAL.ORANGE : j % 2 ? PAL.MISTD : PAL.MIST),
        [true, false],
      )
      return
    }
    if (uni === 'cleaner') {
      const hemY = R.hip * 0.44
      S.loft(
        [
          {y: hemY, rx: R.hem * 0.98, rz: R.hem * flat + sw * 0.65},
          {y: hemY + 0.045 * s, rx: R.hem * 0.96, rz: R.hem * 0.96 * flat + sw * 0.6},
          {y: (hemY + R.hip) * 0.56, rx: (R.hem + R.waist) * 0.52, rz: (R.hem + R.waist) * 0.5 * flat},
          {y: top + 0.02, rx: R.waist * 1.02, rz: R.waist * flat},
        ],
        8,
        (i, j, n) => {
          const isApron = j === 0 || j === n - 1 || j === n - 2
          if (i === 0) return isApron ? PAL.ORANGE : PAL.MISTDARK
          return isApron ? (j === n - 1 ? PAL.MISTL : PAL.MIST) : j % 2 ? PAL.MISTU : PAL.MISTDARK
        },
        [true, false],
      )
      return
    }
    const hemY = uni === 'host' ? R.hip * 0.48 : R.hip * 0.62
    const rxH = uni === 'host' ? R.hem * 0.96 : R.hem * 0.88
    S.loft(
      [
        {y: hemY, rx: rxH, rz: rxH * flat + sw * 0.7},
        {y: hemY + 0.045 * s, rx: rxH * 0.97, rz: rxH * 0.97 * flat + sw * 0.65},
        {y: top + 0.02, rx: R.waist * 1.02, rz: R.waist * flat},
      ],
      8,
      (i, j, n) => (i === 0 ? PAL.ORANGE : j === n - 1 ? PAL.MISTU : j % 2 ? PAL.MISTD : PAL.MIST),
      [true, false],
    )
    return
  }

  // ---- Guest species lower garments ----
  if (sp === 'finn') {
    S.loft(
      [
        {y: R.hip - 0.1 * s, rx: R.waist * 0.88, rz: R.waist * 0.72},
        {y: R.hip + 0.04 * s, rx: R.waist * 0.96, rz: R.waist * 0.78},
      ],
      6,
      '#e3c58e',
      [true, false],
    )
  } else if (sp === 'frill') {
    const y = R.hip * 0.74,
      n = ch ? 6 : 8
    S.loft(
      [
        {y, rx: R.hem * 0.88, rz: R.hem * 0.82 * flat},
        {y: y + 0.042 * s, rx: R.hem * 0.92, rz: R.hem * 0.86 * flat},
        {y: top + 0.02, rx: R.waist * 1.08, rz: R.waist * flat * 1.02},
      ],
      n,
      (i, j, m) => (i === 0 ? trim : j === m - 1 ? under : j % 2 ? fold : cloth),
      [true, false],
    )
  } else if (sp === 'plume') {
    const hemY = R.hip * 0.44,
      n = ch ? 6 : 8
    S.loft(
      [
        {y: hemY, rx: R.hem * 0.92, rz: R.hem * 0.86 * flat + sw * 0.75},
        {y: hemY + 0.045 * s, rx: R.hem * 0.9, rz: R.hem * 0.84 * flat + sw * 0.7},
        {y: (hemY + R.hip) * 0.55, rx: (R.hem * 0.9 + R.waist) * 0.5, rz: (R.hem * 0.85 + R.waist) * 0.46 * flat + sw * 0.35},
        {y: top + 0.02, rx: R.waist * 1.0, rz: R.waist * flat},
      ],
      n,
      (i, j, m) => {
        if (i === 0) return trim
        if (j === m - 1) return i < 2 ? under : cloth
        if (j === 0) return cloth
        return j % 2 ? fold : cloth
      },
      [true, false],
    )
    // Seamless lower half of the single diagonal gold wrap edge (meets torso edge cleanly at y = R.hip + 0.02*s)
    const zTop = R.waist * flat + 0.015,
      zBot = R.hem * 0.86 * flat + sw * 0.75 + 0.014
    S.faceQuad(
      V3(-0.02 * s, top, zTop),
      V3(0.02 * s, top, zTop),
      V3(-0.095 * s, hemY + 0.04 * s, zBot),
      V3(-0.135 * s, hemY + 0.04 * s, zBot),
      trim,
      V3(0, 0, 1),
    )
    // Tailored rear vent line
    const zBackT = -R.waist * flat - 0.008,
      zBackB = -(R.hem * 0.86 * flat + sw * 0.75) - 0.008
    S.faceQuad(V3(-0.018 * s, top, zBackT), V3(0.018 * s, top, zBackT), V3(0.028 * s, hemY + 0.05 * s, zBackB), V3(-0.028 * s, hemY + 0.05 * s, zBackB), deep, V3(0, 0, -1))
  } else if (sp === 'pod') {
    const hemY = R.hip * 0.44,
      n = ch ? 7 : 9
    S.loft(
      [
        {y: hemY, rx: R.hem * 0.84, rz: R.hem * 0.82 * flat + sw * 0.5},
        {y: hemY + 0.045 * s, rx: R.hem * 0.96, rz: R.hem * 0.94 * flat + sw * 0.5},
        {y: (hemY + R.hip) * 0.56, rx: R.hem * 1.02, rz: R.hem * 0.98 * flat + sw * 0.25},
        {y: top + 0.02, rx: R.waist * 1.03, rz: R.waist * 0.98 * flat},
      ],
      n,
      (i, j, m) => {
        if (i === 0) return trim
        const backMid = Math.floor(m / 2)
        if (j === backMid || j === backMid - 1) return under
        return j % 2 ? fold : cloth
      },
      [true, false],
    )
  } else if (sp === 'trine') {
    const hemY = R.hip * 0.62
    S.loft(
      [
        {y: hemY, rx: R.waist * 1.14, rz: R.waist * 0.98},
        {y: top + 0.02, rx: R.waist * 0.96, rz: R.waist * 0.84},
      ],
      ch ? 5 : 6,
      (i, j) => (j % 2 ? '#392d54' : '#4a3c6b'),
      [true, false],
    )
  } else if (sp === 'shell') {
    S.loft(
      [
        {y: R.hip - 0.08 * s, rx: R.waist * 0.92, rz: R.waist * 0.78},
        {y: top + 0.02, rx: R.waist * 0.98, rz: R.waist * 0.82},
      ],
      5,
      '#c89a62',
      [true, false],
    )
  } else if (sp === 'peak') {
    const hemY = R.hip * 0.42,
      n = ch ? 6 : 8
    S.loft(
      [
        {y: hemY, rx: R.hem * 1.04, rz: R.hem * 0.96 * flat + sw * 0.75, f: -0.025 * s},
        {y: hemY + 0.05 * s, rx: R.hem * 1.0, rz: R.hem * 0.92 * flat + sw * 0.7, f: -0.02 * s},
        {y: (hemY + R.hip) * 0.56, rx: (R.hem + R.waist) * 0.5, rz: (R.hem + R.waist) * 0.46 * flat + sw * 0.3, f: -0.012 * s},
        {y: top + 0.02, rx: R.waist * 1.06, rz: R.waist * 0.92 * flat, f: 0},
      ],
      n,
      (i, j, m) => (i === 0 ? trim : j === m - 1 ? under : j % 2 ? fold : cloth),
      [true, false],
    )
  }
}

/**
 * Upper torso, species-distinct garment, designed back, and crew role gear (inside `body` transform).
 */
export function buildUpperGarment(S, R, sp, d, uni, sit) {
  const ch = R.child,
    s = ch ? 0.66 : 1
  const cloth = uni ? PAL.MIST : PAL.CLOTH,
    fold = uni ? PAL.MISTD : PAL.FOLD,
    under = uni ? PAL.MISTU : PAL.UNDER,
    deep = uni ? PAL.MISTDARK : PAL.DEEP,
    trim = uni ? PAL.ORANGE : PAL.GOLD
  const flat = sp === 'pod' ? 0.95 : 0.82
  const {top, sh, neck, hip, waist} = R

  // ---- CREW UNIFORMS (7 distinct roles readable at 6 m) ----
  if (uni) {
    S.loft(
      [
        {y: hip, rx: waist, rz: waist * flat},
        {y: (hip + sh) * 0.5, rx: (waist + top) * 0.5 * (sp === 'pod' ? 1.06 : 1), rz: (waist + top) * 0.5 * flat},
        {y: sh - 0.04 * s, rx: top * (uni === 'clerk' ? 1.12 : 1), rz: top * 0.78},
        {y: neck, rx: top * 0.48, rz: top * 0.44},
      ],
      8,
      (i, j, n) => {
        if (uni === 'cleaner') {
          const isApron = j === 0 || j === n - 1 || j === n - 2
          return isApron ? (i === 1 ? PAL.ORANGE : PAL.MISTL) : PAL.MISTU
        }
        if (uni === 'picker') return j === n - 1 ? PAL.MISTDARK : j % 2 ? PAL.MISTD : PAL.MIST
        return j === n - 1 && i < 2 ? PAL.MISTU : j % 2 ? PAL.MISTD : PAL.MIST
      },
      [false, true],
    )
    S.loft(
      [
        {y: hip - 0.012 * s, rx: waist * 1.05, rz: waist * flat * 1.06},
        {y: hip + 0.055 * s, rx: waist * 1.06, rz: waist * flat * 1.07},
      ],
      8,
      PAL.ORANGE,
    )

    if (uni === 'picker') {
      // Picker (Finback): short open utility vest + bright scanner holster on right hip + back fin split!
      buildOpenJacket(S, R, {
        yBot: hip + 0.02 * s,
        yWaist: hip + 0.1 * s,
        ySh: sh - 0.02 * s,
        yNeck: neck + 0.01 * s,
        rxBot: waist * 1.12,
        rxWaist: waist * 1.08,
        rxSh: top * 1.12,
        flat,
        cloth: PAL.MIST,
        fold: PAL.MISTD,
        deep: PAL.MISTDARK,
        trim: PAL.ORANGE,
        backSplit: true,
        s,
        ch: false,
      })
      finnBackFin(S, R, d, false)
      // Prominent hip scanner holster + angled orange scanner handle sticking clearly out!
      const hx = waist * 1.2,
        hy = hip + 0.01,
        hz = 0.05
      S.box(V3(hx, hy, hz), [0.06, 0.105, 0.065], PAL.MISTDARK, PAL.STEELD, PAL.MISTU, PAL.MISTDARK)
      S.box(V3(hx + 0.02, hy + 0.13, hz + 0.04), [0.044, 0.065, 0.088], PAL.ORANGE, PAL.CREAM, PAL.ORANGED)
      S.disc(V3(-0.08, sh - 0.12, top * 0.86 + 0.03), V3(0, 0.1, 1).normalize(), 0.068, 0.068, 0.012, 0.02, 7, PAL.ORANGE)
      S.disc(V3(-0.08, sh - 0.12, top * 0.86 + 0.046), V3(0, 0.1, 1).normalize(), 0.04, 0.04, 0.008, 0, 5, PAL.CREAM)
    } else if (uni === 'clerk') {
      // Clerk (Fanfrill): bold tall flared high collar with orange rim + prominent front/back staff badges!
      const n = 8
      const collarRing = (y, rx, rz, frontDrop = 0) =>
        Array.from({length: n}, (_, j) => {
          const t = ((j + 0.5) * tau) / n
          const isFront = j === 0 || j === n - 1
          return V3(rx * sin(t), y - (isFront ? frontDrop : 0), rz * cos(t))
        })
      S.rings(
        [
          collarRing(sh - 0.04, top * 0.94, top * 0.8, 0.02),
          collarRing(neck + 0.12, top * 0.94, top * 0.84, 0.09),
          collarRing(neck + 0.19, top * 1.06, top * 0.92, 0.12),
        ],
        (i, j) => (i === 1 ? PAL.ORANGE : j % 2 ? PAL.MIST : PAL.MISTL),
        {inside: PAL.MISTD},
      )
      S.disc(V3(-0.09, sh - 0.13, top * 0.84 + 0.03), V3(0, 0.1, 1).normalize(), 0.075, 0.075, 0.012, 0.02, 7, PAL.ORANGE)
      S.disc(V3(-0.09, sh - 0.13, top * 0.84 + 0.046), V3(0, 0.1, 1).normalize(), 0.044, 0.044, 0.008, 0, 5, PAL.CREAM)
      S.disc(V3(0, sh - 0.14, -top * 0.82 - 0.02), V3(0, 0.1, -1).normalize(), 0.075, 0.075, 0.012, 0.02, 7, PAL.ORANGE)
    } else if (uni === 'stocker') {
      // Stocker (Shellback): closed shell + bold external lumbar back brace & twin stays framing the lower shell!
      carapace(S, R)
      // External lumbar brace wrapping cleanly OUTSIDE the lower carapace so it reads at 6 m from behind!
      const zBrace = -top * 0.52 - 0.34
      S.box(V3(0, hip - 0.02, zBrace), [0.24, 0.075, 0.055], PAL.STEELD, PAL.ORANGE, PAL.STEEL)
      for (const side of [-1, 1]) {
        // Side-to-back lumbar clamp bars curving around the lower shell rim
        S.tube(
          [V3(side * waist * 0.96, hip + 0.02, 0.02), V3(side * 0.33, hip, -top * 0.52 - 0.24), V3(side * 0.22, hip - 0.02, zBrace)],
          [0.038, 0.044, 0.044],
          4,
          PAL.ORANGE,
          true,
        )
        // Twin vertical steel/orange shoulder harness stays visible over shoulders & down front
        S.tube(
          [V3(side * top * 0.56, hip + 0.04, waist * 0.86), V3(side * top * 0.62, sh + 0.02, 0.02), V3(side * 0.28, sh - 0.08, -top * 0.52 - 0.26)],
          [[0.036, 0.02], [0.04, 0.022], [0.038, 0.026]],
          4,
          PAL.ORANGE,
          true,
        )
      }
    } else if (uni === 'cleaner') {
      const zF = waist * flat + 0.045
      S.box(V3(0, hip + 0.06, zF), [0.13, 0.095, 0.032], PAL.ORANGE, PAL.CREAM, PAL.ORANGED)
      S.loft(
        [
          {y: neck - 0.02, rx: top * 0.78, rz: top * 0.74},
          {y: neck + 0.04, rx: top * 0.82, rz: top * 0.78},
        ],
        8,
        PAL.ORANGE,
      )
      const zB = -waist * flat - 0.045
      S.box(V3(0, hip + 0.03, zB), [0.055, 0.045, 0.035], PAL.ORANGED, PAL.ORANGE, PAL.ORANGE)
      for (const side of [-1, 1]) {
        S.tube(
          [V3(side * 0.04, hip + 0.03, zB), V3(side * 0.14, hip + 0.05, zB - 0.03), V3(side * 0.09, hip - 0.02, zB - 0.01)],
          [0.028, 0.036, 0.024],
          4,
          PAL.ORANGE,
          true,
        )
        S.tube([V3(side * 0.03, hip + 0.01, zB - 0.01), V3(side * 0.07, hip - 0.2, zB - 0.03)], [[0.03, 0.014], [0.024, 0.01]], 4, PAL.ORANGED, true)
      }
    } else if (uni === 'host') {
      // Host (Longneck): dramatic draped asymmetric shoulder cape (ordered BOTTOM-TO-TOP so MIST faces outward!) + large badge!
      const n = 8
      const cA = Array.from({length: n}, (_, j) => {
        const t = ((j + 0.5) * tau) / n
        return V3(top * 0.74 * sin(t), neck + 0.02, top * 0.66 * cos(t))
      })
      const cB = Array.from({length: n}, (_, j) => {
        const t = ((j + 0.5) * tau) / n
        const drop = sin(t) < 0.2 ? 0.44 : 0.14
        const flare = sin(t) < 0.2 ? 1.62 : 1.18
        return V3(top * flare * sin(t), sh - drop, top * 1.38 * cos(t) - 0.04)
      })
      const cC = cB.map(v => v.clone().add(V3(0, -0.048, 0)))
      S.rings([cC, cB, cA], (i, j) => (i === 0 ? PAL.ORANGE : j % 2 ? PAL.MISTL : PAL.MIST), {inside: PAL.MISTU})
      S.disc(V3(-0.075, sh - 0.11, top * 0.94 + 0.045), V3(0, 0.12, 1).normalize(), 0.095, 0.095, 0.016, 0.025, 8, PAL.ORANGE)
      S.disc(V3(-0.075, sh - 0.11, top * 0.94 + 0.065), V3(0, 0.12, 1).normalize(), 0.056, 0.056, 0.01, 0, 7, PAL.CREAM)
      S.disc(V3(-0.075, sh - 0.11, top * 0.94 + 0.078), V3(0, 0.12, 1).normalize(), 0.024, 0.024, 0.008, 0, 4, PAL.MISTU)
    } else if (uni === 'driver') {
      S.loft(
        [
          {y: sh - 0.08, rx: top * 1.18, rz: top * 1.05},
          {y: neck - 0.01, rx: top * 1.38, rz: top * 1.24, f: 0.01},
          {y: neck + 0.075, rx: top * 1.22, rz: top * 1.1, f: 0.005},
          {y: neck + 0.11, rx: top * 0.76, rz: top * 0.72},
        ],
        8,
        (i, j) => (i === 1 ? (j % 2 ? PAL.ORANGE : PAL.ORANGED) : PAL.MISTD),
        [true, true],
      )
      for (const side of [-1, 1]) {
        S.tube([V3(side * top * 0.54, sh - 0.02, top * 0.76), V3(side * waist * 0.56, hip + 0.04, waist * 0.88)], [[0.036, 0.018], [0.036, 0.018]], 4, PAL.ORANGE, true)
      }
      S.disc(V3(0, sh - 0.14, top * 0.84 + 0.03), V3(0, 0.1, 1).normalize(), 0.07, 0.07, 0.012, 0.02, 7, PAL.ORANGE)
      S.disc(V3(0, sh - 0.14, top * 0.84 + 0.046), V3(0, 0.1, 1).normalize(), 0.04, 0.04, 0.008, 0, 5, PAL.CREAM)
    } else if (uni === 'technician') {
      for (const side of [-1, 1]) {
        S.box(V3(side * 0.09, sh - 0.18, top * 0.78 + 0.02), [0.055, 0.065, 0.026], PAL.MISTU, PAL.ORANGE, PAL.MISTDARK)
      }
      const ry = hip + 0.03,
        rz = -waist * flat - 0.085
      S.tube([V3(-0.22, ry, rz), V3(0.22, ry, rz)], [0.072, 0.072], 6, PAL.MISTDARK, true)
      for (const sx of [-0.11, 0.11]) {
        S.tube([V3(sx - 0.025, ry, rz), V3(sx + 0.025, ry, rz)], [0.08, 0.08], 6, PAL.ORANGE, true)
      }
      S.tube([V3(0.2, ry + 0.01, rz), V3(0.31, ry + 0.04, rz - 0.01)], [0.022, 0.016], 4, PAL.STEEL, true)
      S.tube([V3(-0.2, ry + 0.01, rz), V3(-0.3, ry + 0.03, rz - 0.01)], [0.02, 0.026], 4, PAL.ORANGE, true)
    }
    return
  }

  // ---- GUEST SPECIES TORSO, GARMENT & DESIGNED BACK ----
  if (sp === 'finn') {
    // Dark aquatic under-vest + sandy belt visible through open front of the swimmer's jacket
    S.loft(
      [
        {y: hip - 0.04 * s, rx: waist * 0.92, rz: waist * flat * 0.92},
        {y: sh - 0.04 * s, rx: top * 0.9, rz: top * 0.7},
        {y: neck, rx: top * 0.46, rz: top * 0.42},
      ],
      6,
      (i, j, n) => (j === n - 1 && i === 0 ? '#4b6fa3' : '#2e466e'),
      [false, true],
    )
    S.loft(
      [
        {y: hip - 0.01 * s, rx: waist * 0.98, rz: waist * flat * 0.98},
        {y: hip + 0.05 * s, rx: waist * 0.99, rz: waist * flat * 0.99},
      ],
      6,
      PAL.BRONZE,
    )
    S.box(V3(0, hip + 0.02 * s, waist * flat * 1.02), [0.038 * s, 0.034 * s, 0.018 * s], PAL.GOLD, PAL.GOLD, PAL.GOLDD)

    // Short open swimmer's jacket with tail split in back!
    buildOpenJacket(S, R, {
      yBot: sit ? hip - 0.02 * s : hip - 0.14 * s,
      yWaist: hip + 0.05 * s,
      ySh: sh - 0.02 * s,
      yNeck: neck + 0.015 * s,
      rxBot: sit ? waist * 1.12 : waist * 1.24,
      rxWaist: waist * 1.08,
      rxSh: top * 1.12,
      flat,
      cloth,
      fold,
      deep,
      trim,
      backSplit: true,
      s,
      ch,
    })
    finnBackFin(S, R, d, ch)
    scarfWrap(S, neck, top * 0.56, top * 0.5, s, d.scarf, '#8a2b4f', {tail: !ch, frontZ: top * 0.78, tailLen: 0.2, ch})
  } else if (sp === 'frill') {
    S.loft(
      [
        {y: hip, rx: waist * 1.08, rz: waist * flat * 1.04},
        {y: (hip + sh) * 0.48, rx: (waist + top) * 0.56, rz: (waist + top) * 0.5 * flat},
        {y: sh - 0.02 * s, rx: top * 1.22, rz: top * 0.88},
        {y: neck, rx: top * 0.52, rz: top * 0.48},
      ],
      ch ? 6 : 8,
      (i, j, n) => {
        if (i === 2) return fold
        if (j === n - 1) return under
        return j % 2 ? fold : cloth
      },
      [false, true],
    )
    S.loft(
      [
        {y: sh - 0.06 * s, rx: top * 1.2, rz: top * 0.86},
        {y: sh - 0.03 * s, rx: top * 1.23, rz: top * 0.89},
      ],
      ch ? 6 : 8,
      trim,
    )
    for (const by of ch ? [sh - 0.14 * s] : [sh - 0.16 * s, hip + 0.08 * s]) {
      S.disc(V3(0.055 * s, by, top * 0.84 + 0.015 * s), V3(0, 0.1, 1).normalize(), 0.03 * s, 0.03 * s, 0.014 * s, 0.008 * s, 5, PAL.GOLD)
    }
    // Smooth tapered back pleat flush at the shoulder yoke and flaring softly down to the hem
    const zTop = -top * 0.86,
      zBot = -waist * flat * 1.05 - 0.024 * s,
      yBot = sit ? hip + 0.02 * s : hip * 0.76
    S.faceQuad(V3(-0.02 * s, sh - 0.04 * s, zTop), V3(0.02 * s, sh - 0.04 * s, zTop), V3(0.065 * s, yBot, zBot), V3(-0.065 * s, yBot, zBot), fold, V3(0, 0, -1))
    S.faceQuad(V3(-0.02 * s, sh - 0.04 * s, zTop), V3(-0.065 * s, yBot, zBot), V3(-0.065 * s, yBot, zBot + 0.025 * s), V3(-0.02 * s, sh - 0.04 * s, zTop + 0.01 * s), deep, V3(-1, 0, 0))
    S.faceQuad(V3(0.02 * s, sh - 0.04 * s, zTop), V3(0.02 * s, sh - 0.04 * s, zTop + 0.01 * s), V3(0.065 * s, yBot, zBot + 0.025 * s), V3(0.065 * s, yBot, zBot), deep, V3(1, 0, 0))
    scarfWrap(S, neck, top * 0.62, top * 0.54, s, d.scarf, '#1f6468', {tail: !ch, frontZ: top * 0.86, tailLen: 0.18, ch})
  } else if (sp === 'plume') {
    S.loft(
      [
        {y: hip, rx: waist * 1.0, rz: waist * flat},
        {y: (hip + sh) * 0.5, rx: (waist + top) * 0.5, rz: (waist + top) * 0.48 * flat},
        {y: sh - 0.03 * s, rx: top * 1.02, rz: top * 0.78},
        {y: neck, rx: top * 0.54, rz: top * 0.5},
      ],
      ch ? 6 : 8,
      (i, j, n) => (j === n - 1 ? cloth : j === 0 ? fold : j % 2 ? fold : cloth),
      [false, true],
    )
    const cn = ch ? 6 : 8
    const cRing = (y, rx, rz, fDrop = 0) =>
      Array.from({length: cn}, (_, j) => {
        const t = ((j + 0.5) * tau) / cn
        const isF = j === 0 || j === cn - 1
        return V3(rx * sin(t), y - (isF ? fDrop : 0), rz * cos(t))
      })
    S.rings(
      [cRing(sh - 0.02 * s, top * 0.88, top * 0.74, 0.02 * s), cRing(neck + 0.13 * s, top * 0.74, top * 0.68, 0.1 * s), cRing(neck + 0.17 * s, top * 0.78, top * 0.72, 0.11 * s)],
      (i, j) => (i === 1 ? trim : j % 2 ? cloth : fold),
      {inside: i => (i === 1 ? deep : null)},
    )
    // Continuous diagonal gold wrap edge from left collar (+x) across chest to meet the lower skirt diagonal at y = hip + 0.03
    const zTop = top * 0.78 + 0.012,
      zMid = waist * flat + 0.015
    S.faceQuad(V3(0.075 * s, sh - 0.02 * s, zTop), V3(0.115 * s, sh - 0.04 * s, zTop), V3(0.02 * s, hip + 0.03, zMid), V3(-0.02 * s, hip + 0.03, zMid), trim, V3(0, 0, 1))
    S.box(V3(-0.075 * s, hip + 0.05 * s, zMid + 0.008), [0.034 * s, 0.022 * s, 0.018 * s], PAL.BRONZE, PAL.GOLD, PAL.GOLD)
  } else if (sp === 'pod') {
    S.loft(
      [
        {y: hip, rx: waist * 1.03, rz: waist * 0.98 * flat},
        {y: (hip + sh) * 0.54, rx: waist * 0.65 + top * 0.42, rz: (waist * 0.62 + top * 0.4) * flat},
        {y: sh - 0.01 * s, rx: top * 0.98, rz: top * 0.92},
        {y: neck + 0.02 * s, rx: top * 0.68, rz: top * 0.64},
      ],
      ch ? 7 : 9,
      (i, j, m) => {
        const backMid = Math.floor(m / 2)
        if (j === backMid || j === backMid - 1) return under
        return j % 2 ? fold : cloth
      },
      [false, true],
    )
    // Crisp low-poly seed-husk seam ridge hugging the pear back contour from leaf collar to hem!
    const zBTop = -top * 0.92,
      zBMid = -waist * 0.98 * flat - 0.012 * s,
      zBBot = -(sit ? waist * 0.96 : R.hem * 0.94) * flat - 0.01 * s
    const yBot = sit ? hip - 0.02 * s : R.hip * 0.48
    S.tube(
      [V3(0, neck - 0.06 * s, zBTop), V3(0, hip + 0.04 * s, zBMid), V3(0, yBot, zBBot)],
      [[0.018 * s, 0.012 * s], [0.024 * s, 0.016 * s], [0.02 * s, 0.014 * s]],
      3,
      deep,
      true,
    )
    // Thick 3D sculpted leaf collar (overlapping pointed leaves with real thickness!)
    const nLeaf = ch ? 6 : 8
    const rBase = R.r[0] * 0.68,
      rTip = R.r[0] * 1.18
    for (let j = 0; j < nLeaf; j++) {
      const a = (j * tau) / nLeaf + 0.2,
        aL = a - 0.34,
        aR = a + 0.34
      const rootT = V3(rBase * sin(a), neck + 0.025 * s, rBase * cos(a))
      const rootB = V3(rBase * sin(a), neck - 0.032 * s, rBase * cos(a))
      const sideL = V3(rTip * 0.86 * sin(aL), neck - 0.04 * s, rTip * 0.8 * cos(aL))
      const sideR = V3(rTip * 0.86 * sin(aR), neck - 0.04 * s, rTip * 0.8 * cos(aR))
      const tip = V3(rTip * sin(a), neck - 0.135 * s, rTip * 0.92 * cos(a))
      const cTop = j % 2 ? '#4fb46a' : '#3f9c5c',
        cBot = '#2a7545'
      const out = V3(sin(a), 0.5, cos(a))
      S.face(rootT, sideR, tip, cTop, out)
      S.face(rootT, tip, sideL, cTop, out)
      S.face(rootB, tip, sideR, cBot, V3(sin(a), -0.8, cos(a)))
      S.face(rootB, sideL, tip, cBot, V3(sin(a), -0.8, cos(a)))
    }
    S.disc(V3(0, neck - 0.05 * s, R.r[0] * 0.86), V3(0, 0.1, 1).normalize(), 0.05 * s, 0.04 * s, 0.02 * s, 0.01 * s, 5, d.scarf)
  } else if (sp === 'trine') {
    // Three-eye: fitted under-torso + TWO-TIERED layered poncho (ordered BOTTOM-TO-TOP!) + cross-body leather strap & back satchel!
    S.loft(
      [
        {y: hip, rx: waist * 0.96, rz: waist * 0.84},
        {y: sh - 0.04 * s, rx: top * 0.94, rz: top * 0.76},
        {y: neck, rx: top * 0.48, rz: top * 0.44},
      ],
      5,
      '#392d54',
      [false, true],
    )
    const pn = ch ? 6 : 8
    const ponchoRing = (y, rx, rz, dropFn) =>
      Array.from({length: pn}, (_, j) => {
        const t = ((j + 0.5) * tau) / pn
        return V3(rx * sin(t), y - dropFn(j, pn) * s, rz * cos(t))
      })
    // Stepped points: front & back drop deepest; sides step up sharply!
    const isPeak = (j, n) => j === 0 || j === n - 1 || j === Math.floor(n / 2) || j === Math.floor(n / 2) - 1
    const stepDrop = (j, n) => (isPeak(j, n) ? 0.22 : 0.04)
    const upperDrop = (j, n) => (isPeak(j, n) ? 0.12 : 0.01)

    const pNeck = ponchoRing(neck + 0.01 * s, top * 0.62, top * 0.56, () => 0)
    const pLow = ponchoRing(sit ? 0.68 : hip + 0.06 * s, top * 1.62, top * 1.36, stepDrop)
    const pLowTrim = ponchoRing((sit ? 0.68 : hip + 0.06 * s) - 0.036 * s, top * 1.66, top * 1.4, stepDrop)
    // BOTTOM-TO-TOP ring order so outer CLOTH/FOLD faces point OUTWARD!
    S.rings([pLowTrim, pLow, pNeck], (i, j) => (i === 0 ? trim : j % 2 ? under : fold), {inside: i => (i === 0 ? deep : null)})

    const pUp = ponchoRing(sh - 0.14 * s, top * 1.46, top * 1.22, upperDrop)
    const pUpTrim = ponchoRing(sh - 0.175 * s, top * 1.5, top * 1.26, upperDrop)
    S.rings([pUpTrim, pUp, pNeck.map(v => v.clone().add(V3(0, 0.014 * s, 0)))], (i, j) => (i === 0 ? trim : j % 2 ? fold : cloth))

    // Cross-body leather bag strap riding cleanly OUTSIDE the stepped poncho + sculpted back satchel!
    const zF = top * 1.36,
      zB = -top * 1.34
    S.tube(
      [V3(top * 0.56, neck + 0.02 * s, 0.02), V3(top * 0.08, sh - 0.19 * s, zF * 0.96), V3(-top * 1.18, hip + 0.02 * s, 0.04)],
      [[0.026 * s, 0.014 * s], [0.028 * s, 0.014 * s], [0.026 * s, 0.014 * s]],
      4,
      PAL.LEATHER,
      false,
    )
    S.tube(
      [V3(top * 0.56, neck + 0.02 * s, -0.02), V3(0.05 * s, sh - 0.19 * s, zB * 0.96), V3(-top * 0.72, hip + 0.02 * s, zB * 0.88)],
      [[0.026 * s, 0.014 * s], [0.028 * s, 0.014 * s], [0.026 * s, 0.014 * s]],
      4,
      PAL.LEATHER,
      false,
    )
    const bagC = V3(-top * 0.62, hip - 0.02 * s, zB * 0.92)
    S.box(bagC, [0.11 * s, 0.1 * s, 0.055 * s], PAL.LEATHER, PAL.BRONZE, PAL.LEATHER, '#4a2915')
    if (!ch) {
      S.box(V3(bagC.x, bagC.y + 0.04 * s, bagC.z - 0.02 * s), [0.115 * s, 0.055 * s, 0.045 * s], PAL.BRONZE, PAL.BRONZE, PAL.LEATHER)
      S.box(V3(bagC.x, bagC.y - 0.01 * s, bagC.z - 0.06 * s), [0.028 * s, 0.028 * s, 0.014 * s], PAL.GOLD, PAL.GOLD, PAL.GOLDD)
    }
    scarfWrap(S, neck, top * 0.56, top * 0.52, s, d.scarf, '#b89432', {tail: false, ch})
  } else if (sp === 'shell') {
    S.loft(
      [
        {y: hip, rx: waist * 0.98, rz: waist * flat * 0.94},
        {y: (hip + sh) * 0.5, rx: (waist + top) * 0.5, rz: (waist + top) * 0.48 * flat},
        {y: sh - 0.03 * s, rx: top * 1.04, rz: top * 0.82},
        {y: neck, rx: top * 0.52, rz: top * 0.48},
      ],
      ch ? 6 : 8,
      (i, j, n) => (j === n - 1 ? under : j % 2 ? fold : cloth),
      [false, true],
    )
    S.loft(
      [
        {y: hip - 0.01 * s, rx: waist * 1.03, rz: waist * flat * 1.0},
        {y: hip + 0.045 * s, rx: waist * 1.04, rz: waist * flat * 1.01},
      ],
      ch ? 6 : 8,
      trim,
    )
    S.loft(
      [
        {y: sh - 0.09 * s, rx: top * 1.16, rz: top * 0.94, f: 0.03 * s},
        {y: neck + 0.015 * s, rx: top * 0.62, rz: top * 0.56},
      ],
      ch ? 6 : 7,
      (i, j) => (j % 2 ? cloth : fold),
      [false, true],
    )
    carapace(S, R)
    scarfWrap(S, neck, top * 0.62, top * 0.56, s, d.scarf, '#265c3a', {tail: !ch, frontZ: top * 0.82, tailLen: 0.2, ch})
  } else if (sp === 'peak') {
    S.loft(
      [
        {y: hip, rx: waist * 1.06, rz: waist * 0.92 * flat},
        {y: (hip + sh) * 0.52, rx: (waist + top * 1.18) * 0.52, rz: (waist + top) * 0.5 * flat},
        {y: sh - 0.01 * s, rx: top * 1.22, rz: top * 1.0},
        {y: neck + 0.04 * s, rx: top * 0.86, rz: top * 0.84},
      ],
      ch ? 6 : 8,
      (i, j, n) => (j === n - 1 ? under : j % 2 ? fold : cloth),
      [false, true],
    )
    S.disc(V3(0, neck - 0.04 * s, top * 0.9), V3(0, 0.15, 1).normalize(), 0.052 * s, 0.046 * s, 0.02 * s, 0.01 * s, 5, PAL.GOLD)
    // Tapered rear cloak spine fold sweeping cleanly from hood down to waist
    const zTop = -top * 0.94,
      zBot = -waist * flat * 0.98 - 0.02 * s
    S.faceQuad(V3(-0.022 * s, sh, zTop), V3(0.022 * s, sh, zTop), V3(0.055 * s, hip, zBot), V3(-0.055 * s, hip, zBot), fold, V3(0, 0, -1))
    scarfWrap(S, neck - 0.01 * s, top * 0.68, top * 0.64, s, d.scarf, '#913125', {tail: false, ch})
  }
}
