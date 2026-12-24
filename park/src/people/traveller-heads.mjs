// The seven alien peoples' heads (adult and child), each with >= 8 sides and a silhouette readable at 4 m.
import {PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {V3, PAL, onHead, eye, smile} from './traveller-sculpt.mjs'

export const HEADS = {
  /** Finback: sleek brow flowing continuously into the swept dorsal sail, plus sculpted 3D cheek gills. */
  finn(S, C, r, d, R) {
    const ch = R.child
    // Sculpted cranial loft (always 8 sides even on children) with a slightly projecting brow ridge
    const rows = ch
      ? [
          {x: C.x, f: C.z + 0.01 * r[2], y: C.y - r[1], rx: 0, rz: 0},
          {x: C.x, f: C.z + 0.05 * r[2], y: C.y - r[1] * 0.48, rx: r[0] * 0.88, rz: r[2] * 0.9},
          {x: C.x, f: C.z + 0.07 * r[2], y: C.y + r[1] * 0.36, rx: r[0] * 0.92, rz: r[2] * 0.96},
          {x: C.x, f: C.z - 0.02 * r[2], y: C.y + r[1] * 1.0, rx: 0, rz: 0},
        ]
      : [
          {x: C.x, f: C.z + 0.01 * r[2], y: C.y - r[1], rx: 0, rz: 0},
          {x: C.x, f: C.z + 0.06 * r[2], y: C.y - r[1] * 0.62, rx: r[0] * 0.78, rz: r[2] * 0.8},
          {x: C.x, f: C.z + 0.04 * r[2], y: C.y - r[1] * 0.08, rx: r[0] * 1.0, rz: r[2] * 1.0},
          {x: C.x, f: C.z + 0.08 * r[2], y: C.y + r[1] * 0.48, rx: r[0] * 0.86, rz: r[2] * 0.92},
          {x: C.x, f: C.z + 0.02 * r[2], y: C.y + r[1] * 0.86, rx: r[0] * 0.44, rz: r[2] * 0.56},
          {x: C.x, f: C.z - 0.04 * r[2], y: C.y + r[1] * 1.0, rx: 0, rz: 0},
        ]
    S.loft(rows, 8, i => (i < 1 ? d.belly : d.skin))

    for (const s of [-1, 1]) {
      const [p, N] = onHead(C, r, s * 0.55, 0.12)
      eye(S, p, N, R.eye, d.iris, d.crest, s, ch, d.bar)
    }
    const [m, Mn] = onHead(C, r, 0, -0.5)
    smile(S, m, Mn, r[0] * 0.44)

    // Continuous brow-to-nape dorsal sail: starts cleanly at the brow ridge and sweeps over the crown.
    const P = (y, f) => V3(C.x, C.y + y * r[1], C.z + f * r[2])
    const root = ch
      ? [P(0.54, 0.88), P(0.95, 0.25), P(0.76, -0.58), P(-0.24, -0.9)]
      : [P(0.52, 0.9), P(0.92, 0.42), P(0.98, -0.18), P(0.76, -0.72), P(0.24, -0.98), P(-0.52, -0.82)]
    const edge = ch
      ? [P(0.84, 1.02), P(1.48, 0.26), P(1.28, -0.88), P(-0.22, -1.16)]
      : [P(0.86, 1.08), P(1.66, 0.52), P(1.88, -0.26), P(1.52, -1.18), P(0.62, -1.56), P(-0.58, -1.16)]
    const segs = root.length - 1
    const baseW = r[0] * 0.12,
      tipW = r[0] * 0.032
    const leftR = root.map(v => v.clone().add(V3(-baseW, 0, 0))),
      rightR = root.map(v => v.clone().add(V3(baseW, 0, 0)))
    const leftE = edge.map(v => v.clone().add(V3(-tipW, 0, 0))),
      rightE = edge.map(v => v.clone().add(V3(tipW, 0, 0)))

    for (let i = 0; i < segs; i++) {
      const pane = i === 0 ? d.crest : i % 2 ? '#d8f5ff' : '#9ed4f5'
      S.faceQuad(rightR[i], rightR[i + 1], rightE[i + 1], rightE[i], pane, V3(1, 0, 0))
      S.faceQuad(leftR[i], leftE[i], leftE[i + 1], leftR[i + 1], pane, V3(-1, 0, 0))
      const out = edge[i].clone().add(edge[i + 1]).multiplyScalar(0.5).sub(C).normalize()
      S.faceQuad(leftE[i], rightE[i], rightE[i + 1], leftE[i + 1], d.crest, out)
    }
    S.faceQuad(leftR[0], rightR[0], rightE[0], leftE[0], d.crest, V3(0, 0.4, 1))
    S.faceQuad(leftR[segs], leftE[segs], rightE[segs], rightR[segs], d.crest, V3(0, -0.6, -1))
    if (!ch) {
      for (let i = 1; i < segs; i++) {
        const ribR = root[i].clone().lerp(edge[i], 0.96)
        S.tube([root[i], ribR], [0.014, 0.007], 3, d.crest, false)
      }
    }

    // Sculpted 3D cheek gill fans (thick wedges)
    const barbs = ch
      ? [
          [0.36, 0.24, -0.18],
          [0.44, -0.18, -0.22],
        ]
      : [
          [0.44, 0.34, -0.18],
          [0.64, -0.02, -0.28],
          [0.42, -0.4, -0.18],
        ]
    for (const s of [-1, 1]) {
      const [c] = onHead(C, r, s * 1.18, -0.32)
      const q = (x, y, f) => V3(c.x + s * x * r[0], c.y + y * r[1], c.z + f * r[2])
      for (const [i, [bx, by, bf]] of barbs.entries()) {
        const col = i === 1 ? '#e4679a' : '#ff9ec4',
          dark = '#c24a7d'
        const rootTop = q(-0.04, by * 0.35 + 0.1, 0.04),
          rootBot = q(-0.04, by * 0.35 - 0.1, 0.04),
          rootBack = q(-0.04, by * 0.35, -0.1),
          tip = q(bx, by, bf)
        S.face(rootTop, tip, rootBot, col, V3(0, 0, 1))
        S.face(rootTop, rootBack, tip, dark, V3(0, 0.5, -1))
        S.face(rootBot, tip, rootBack, dark, V3(0, -0.5, -1))
      }
    }
  },

  /** Fanfrill: broad friendly head with thick-rooted, accordion-folded 3D ear fans. */
  frill(S, C, r, d, R) {
    const ch = R.child
    S.blob(C, r, ch ? 8 : 10, ch ? 2 : 3, i => (i < 1 ? d.belly : d.skin))
    for (const s of [-1, 1]) {
      const [p, N] = onHead(C, r, s * 0.55, 0.1)
      eye(S, p, N, R.eye, d.iris, d.crest, s, ch)
      if (!ch) {
        const [ck, cn] = onHead(C, r, s * 0.82, -0.32)
        S.disc(ck, cn, r[0] * 0.13, r[1] * 0.1, 0.012, 0.008, 6, d.crest)
      }

      // Thick-rooted sculpted ear-fan with alternating folded ribs
      const q = (x, y, f) => V3(C.x + s * x * r[0], C.y + y * r[1], C.z + f * r[2])
      const rootF = q(0.76, 0.06, 0.12),
        rootB = q(0.76, 0.06, -0.26)
      S.tube([q(0.68, 0.04, -0.06), q(1.02, 0.06, -0.1)], [[r[1] * 0.24, r[1] * 0.42], [r[1] * 0.16, r[1] * 0.34]], 4, d.crest, false)
      const pts = ch
        ? [
            [1.04, 1.08, -0.06],
            [1.46, 0.68, -0.34],
            [1.64, 0.18, -0.04],
            [1.4, -0.44, -0.3],
            [1.0, -0.36, -0.18],
          ]
        : [
            [1.02, 1.56, -0.06],
            [1.42, 1.14, -0.38],
            [2.12, 1.24, -0.02],
            [1.82, 0.62, -0.4],
            [2.3, 0.2, -0.02],
            [1.76, -0.1, -0.38],
            [1.92, -0.68, -0.06],
            [1.04, -0.44, -0.24],
          ]
      const frontTips = pts.map(([x, y, f]) => q(x, y, f))
      const backTips = pts.map(([x, y, f]) => q(x, y, f - 0.12))
      const deepCrest = '#6c296e'
      for (let i = 0; i < frontTips.length - 1; i++) {
        const fa = frontTips[i],
          fb = frontTips[i + 1],
          ba = backTips[i],
          bb = backTips[i + 1]
        const col = i % 2 ? d.crest : d.skin
        S.face(rootF, fa, fb, col, V3(0, 0, 1))
        S.face(rootB, bb, ba, i % 2 ? deepCrest : d.crest, V3(0, 0, -1))
        const out = fa.clone().add(fb).multiplyScalar(0.5).sub(rootF).normalize()
        S.faceQuad(fa, fb, bb, ba, d.crest, out)
      }
      S.faceQuad(rootF, frontTips[0], backTips[0], rootB, d.crest, V3(0, 1, 0))
      const last = frontTips.length - 1
      S.faceQuad(rootF, rootB, backTips[last], frontTips[last], deepCrest, V3(0, -1, 0))
    }
    const [e, En] = onHead(C, r, 0, 0.72)
    eye(S, e, En, R.eye * 0.54, d.iris, null, 0, ch)
    const [p, N] = onHead(C, r, 0, -0.4)
    smile(S, p, N, r[0] * 0.38)
  },

  /** Longneck: sleek skull with a true sculpted long muzzle and arched tendril ending in a sculpted teardrop. */
  plume(S, C, r, d, R) {
    const ch = R.child
    S.blob(C, r, 8, ch ? 2 : 3, i => (i < 1 ? d.belly : d.skin))
    const mLen = ch ? 1.12 : 1.56
    const mPts = ch
      ? [V3(C.x, C.y - r[1] * 0.2, C.z + r[2] * 0.56), V3(C.x, C.y - r[1] * 0.42, C.z + r[2] * (0.56 + mLen))]
      : [
          V3(C.x, C.y - r[1] * 0.18, C.z + r[2] * 0.56),
          V3(C.x, C.y - r[1] * 0.34, C.z + r[2] * (0.56 + mLen * 0.52)),
          V3(C.x, C.y - r[1] * 0.44, C.z + r[2] * (0.56 + mLen)),
        ]
    const mRad = ch
      ? [[r[0] * 0.58, r[1] * 0.44], [r[0] * 0.24, r[1] * 0.2]]
      : [[r[0] * 0.62, r[1] * 0.46], [r[0] * 0.42, r[1] * 0.32], [r[0] * 0.24, r[1] * 0.2]]
    S.tube(mPts, mRad, 6, (i, j) => (j === 2 || j === 3 ? d.belly : d.skin), [false, true])
    if (!ch) {
      S.disc(V3(C.x, C.y - r[1] * 0.36, C.z + r[2] * (0.56 + mLen) + 0.008), V3(0, 0.3, 1).normalize(), r[0] * 0.14, r[1] * 0.1, 0.01, 0.004, 5, d.crest)
    }

    for (const s of [-1, 1]) {
      const [p, N] = onHead(C, r, s * 0.62, 0.2)
      eye(S, p, N, R.eye, d.iris, d.crest, s, ch)
    }
    smile(S, V3(C.x, C.y - r[1] * 0.58, C.z + r[2] * (0.52 + mLen * 0.78)), V3(0, -0.35, 1).normalize(), r[0] * 0.28)

    const q = (x, y, f) => V3(C.x + x * r[0], C.y + y * r[1], C.z + f * r[2]),
      k = ch ? 0.6 : 1
    const tipAt = q(1.26 * k, 0.82 + 0.28 * k, -0.62 * k)
    const tPts = ch
      ? [q(0, 0.82, 0.12), q(0.45 * k, 0.82 + 1.05 * k, -0.4 * k), q(1.45 * k, 0.82 + 0.75 * k, -0.68 * k), tipAt]
      : [
          q(0, 0.82, 0.12),
          q(0.24 * k, 0.82 + 0.96 * k, -0.22 * k),
          q(1.06 * k, 0.82 + 1.16 * k, -0.64 * k),
          q(1.66 * k, 0.82 + 0.66 * k, -0.68 * k),
          tipAt,
        ]
    const tRad = ch ? [0.048, 0.036, 0.024, 0.014] : [0.056, 0.046, 0.036, 0.026, 0.016]
    S.tube(tPts, tRad, 4, d.crest, false)
    const dropR = ch ? 0.038 : 0.052
    S.loft(
      [
        {x: tipAt.x, f: tipAt.z, y: tipAt.y - dropR * 1.65, rx: 0, rz: 0},
        {x: tipAt.x, f: tipAt.z, y: tipAt.y - dropR * 0.95, rx: dropR * 0.95, rz: dropR * 0.95},
        {x: tipAt.x, f: tipAt.z, y: tipAt.y + dropR * 0.05, rx: dropR * 0.42, rz: dropR * 0.42},
        {x: tipAt.x, f: tipAt.z, y: tipAt.y + dropR * 0.32, rx: 0, rz: 0},
      ],
      5,
      i => (i >= 1 ? PAL.GOLD : d.scarf),
    )
  },

  /** Sproutling: wide-jawed botanical head blending into the pear body, with thick folded sprout leaves & bud. */
  pod(S, C, r, d, R) {
    const ch = R.child
    const rows = ch
      ? [
          {x: C.x, f: C.z, y: C.y - r[1] * 0.96, rx: r[0] * 0.6, rz: r[2] * 0.56},
          {x: C.x, f: C.z + 0.01, y: C.y - r[1] * 0.38, rx: r[0] * 1.0, rz: r[2] * 0.98},
          {x: C.x, f: C.z, y: C.y + r[1] * 0.44, rx: r[0] * 0.88, rz: r[2] * 0.86},
          {x: C.x, f: C.z, y: C.y + r[1] * 0.98, rx: 0, rz: 0},
        ]
      : [
          {x: C.x, f: C.z, y: C.y - r[1] * 0.96, rx: r[0] * 0.56, rz: r[2] * 0.52},
          {x: C.x, f: C.z + 0.01, y: C.y - r[1] * 0.56, rx: r[0] * 0.98, rz: r[2] * 0.96},
          {x: C.x, f: C.z + 0.01, y: C.y + r[1] * 0.04, rx: r[0] * 1.02, rz: r[2] * 1.0},
          {x: C.x, f: C.z, y: C.y + r[1] * 0.58, rx: r[0] * 0.8, rz: r[2] * 0.78},
          {x: C.x, f: C.z, y: C.y + r[1] * 0.98, rx: 0, rz: 0},
        ]
    S.loft(rows, ch ? 8 : 10, i => (i < 1 ? d.belly : d.skin), [true, false])
    for (const s of [-1, 1]) {
      const [p, N] = onHead(C, r, s * 0.44, 0.16)
      eye(S, p, N, R.eye, d.iris, d.crest, s, ch)
      const [ck, cn] = onHead(C, r, s * 0.78, -0.24)
      S.disc(ck, cn, r[0] * 0.13, r[1] * 0.1, 0.012, 0.008, 5, '#ff8f86')
    }
    const [p, N] = onHead(C, r, 0, -0.28)
    smile(S, p, N, r[0] * 0.32)

    const q = (x, y, f) => V3(C.x + x * r[0], C.y + y * r[1], C.z + f * r[2]),
      lk = ch ? 0.62 : 1
    S.tube([q(0, 0.88, 0), q(0.03, 0.9 + 0.56 * lk, -0.04)], [0.032 * (ch ? 0.85 : 1), 0.02], 4, d.crest, false)
    for (const s of [-1, 1]) {
      const colTop = s < 0 ? '#4fb46a' : '#65c975',
        colBot = d.crest
      S.tube(
        [
          q(0.03, 0.9 + 0.48 * lk, -0.04),
          q(s * 0.58 * lk + 0.03, 0.9 + (0.98 + s * 0.08) * lk, 0.02),
          q(s * 1.12 * lk, 0.9 + (0.76 + s * 0.16) * lk, 0.08),
        ],
        [
          [0.02, 0.02],
          [0.11 * lk, 0.032 * lk],
          0,
        ],
        4,
        (i, j) => (j < 2 ? colTop : colBot),
        false,
      )
    }
    S.blob(q(0.03, 0.9 + 0.74 * lk, -0.04), [0.054 * (ch ? 0.8 : 1), 0.08 * (ch ? 0.8 : 1), 0.054 * (ch ? 0.8 : 1)], 5, 1, '#ff86b0')
  },

  /** Three-eye: wide open forehead with all 3 eyes clearly shown under a generously tipped-back hat. */
  trine(S, C, r, d, R, opts = {}) {
    const ch = R.child,
      isDriver = opts.crewRole === 'driver'
    S.blob(C, r, 8, ch ? 2 : 3, i => (i < 1 ? d.belly : d.skin))
    for (const s of [-1, 0, 1]) {
      const [p, N] = onHead(C, r, s * 0.65, s ? -0.02 : 0.28)
      eye(S, p, N, R.eye * (s ? 1.0 : 1.18), d.iris, null, s, ch)
    }
    const [p, N] = onHead(C, r, 0, -0.56)
    smile(S, p, N, r[0] * 0.32)

    const y = C.y + r[1] * 0.86,
      a = r[0] * (ch ? 1.48 : 1.76),
      hk = ch ? 0.74 : 1
    S.pose(V3(0, y, C.z - 0.02), -0.36, 0, V3(0, 0.01, -0.045), () => {
      const brimCol = isDriver ? PAL.ORANGE : PAL.GOLD,
        domeA = isDriver ? PAL.MISTU : d.crest,
        domeB = isDriver ? PAL.MISTD : '#a554c2'
      const hRows = ch
        ? [
            {y: y + 0.015, rx: r[0] * 0.72, f: C.z},
            {y: y - 0.028, rx: a, f: C.z - 0.015},
            {y: y + 0.022, rx: a * 0.94, f: C.z - 0.015},
            {y: y + 0.14 * hk, rx: a * 0.48, f: C.z - 0.015},
            {y: y + 0.21 * hk, rx: 0, f: C.z - 0.015},
          ]
        : [
            {y: y + 0.015, rx: r[0] * 0.74, f: C.z},
            {y: y - 0.032, rx: a, f: C.z - 0.015},
            {y: y + 0.026, rx: a * 0.96, f: C.z - 0.015},
            {y: y + 0.075 * hk, rx: a * 0.66, f: C.z - 0.015},
            {y: y + 0.16 * hk, rx: a * 0.44, f: C.z - 0.015},
            {y: y + 0.22 * hk, rx: 0, f: C.z - 0.015},
          ]
      S.loft(hRows, ch ? 7 : 8, (i, j) => {
        if (i === 0) return isDriver ? PAL.MISTDARK : '#f7cf92'
        if (i === 1) return brimCol
        if (i === 2 && isDriver) return PAL.ORANGE
        return j % 2 ? domeA : domeB
      })
      if (isDriver) {
        S.disc(V3(0, y + 0.056 * hk, C.z - 0.015 + a * 0.76), V3(0, 0.25, 1).normalize(), 0.048, 0.038, 0.014, 0.008, 6, PAL.CREAM)
      }
      S.blob(V3(C.x, y + 0.24 * hk, C.z - 0.015), [0.04 * hk, 0.045 * hk, 0.04 * hk], 5, 1, brimCol)
    })
  },

  /** Shellback: warm sturdy head, soft broad muzzle, and twin curled horns with pale mint tips. */
  shell(S, C, r, d, R) {
    const ch = R.child,
      k = ch ? 0.65 : 1
    S.blob(C, r, 8, 2, i => (i < 1 ? d.belly : d.skin))
    S.blob(V3(C.x, C.y - r[1] * 0.42, C.z + r[2] * 0.66), [r[0] * 0.7, r[1] * 0.36, r[2] * 0.34], ch ? 6 : 8, ch ? 1 : 2, d.belly)
    for (const s of [-1, 1]) {
      const [p, N] = onHead(C, r, s * 0.54, 0.2)
      eye(S, p, N, R.eye, d.iris, d.crest, s, ch)
      const q = (x, y, f) => V3(C.x + s * x * r[0], C.y + y * r[1], C.z + f * r[2])
      if (ch) {
        S.tube([q(0.42, 0.76, 0.1), q(0.62, 1.06, 0.14)], [0.054, 0.034], 4, d.crest, false)
        S.blob(q(0.65, 1.1, 0.15), [0.034, 0.034, 0.034], 4, 1, '#b4ffe2')
      } else {
        S.tube(
          [q(0.4, 0.76, 0.1), q(0.66, 1.16, 0.12), q(0.92, 1.08, 0.16), q(0.86, 0.84, 0.22)],
          [0.072 * k, 0.058 * k, 0.044 * k, 0.03 * k],
          4,
          d.crest,
          false,
        )
        S.blob(q(0.86, 0.81, 0.23), [0.046 * k, 0.046 * k, 0.046 * k], 5, 1, '#b4ffe2')
      }
    }
    smile(S, V3(C.x, C.y - r[1] * 0.54, C.z + r[2] * 1.0), V3(0, -0.24, 1).normalize(), r[0] * 0.34)
  },

  /** Peakhood: deep flowing hood open around a dark face with bright eyes, curled back tip and sculpted tassel. */
  peak(S, C, r, d, R, opts = {}) {
    const ch = R.child,
      uni = !!opts.crewRole
    const hoodA = uni ? PAL.MIST : PAL.CLOTH,
      hoodB = uni ? PAL.MISTD : PAL.FOLD,
      trimC = uni ? PAL.ORANGE : d.crest
    const F = V3(C.x, C.y + 0.005, C.z + 0.02),
      fr = [r[0] * 0.92, r[1] * 0.92, r[2] * 0.94]
    S.blob(F, fr, 8, 2, d.skin)
    for (const s of [-1, 1]) {
      const [p, N] = onHead(F, fr, s * 0.45, 0.08)
      eye(S, p, N, R.eye * 1.04, d.iris, null, s, ch)
    }
    const [p, N] = onHead(F, fr, 0, -0.45)
    smile(S, p, N, r[0] * 0.28, '#ffd9b0')

    // Flowing hood shell: wide rolled gold face opening -> deep crown -> flared collar merging seamlessly into cloak
    const n = 8,
      q = (x, y, f) => V3(C.x + x * r[0], C.y + y * r[1], C.z + f * r[2])
    const ring = (z, sx, sy, yo, botDrop = 0) =>
      Array.from({length: n}, (_, j) => {
        const a = ((j + 0.5) * tau) / n
        const ca = cos(a),
          drop = ca < -0.2 ? botDrop * (-ca) : 0
        return q(sx * sin(a), yo + sy * ca - drop, z)
      })
    const L = ring(0.84, 0.92, 0.92, 0.03, 0.06),
      A = ring(0.76, 1.15, 1.15, 0.06, 0.22),
      B = ring(0.1, 1.42, 1.42, 0.08, 0.52),
      D = ring(-0.78, 1.12, 1.12, 0.06, 0.54)
    const backTip = q(0, 0.2, -1.26)
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n
      S.quad(L[j], A[j], A[k], L[k], trimC)
      S.quad(A[j], B[j], B[k], A[k], j % 2 ? hoodA : hoodB)
      S.quad(B[j], D[j], D[k], B[k], j % 2 ? hoodB : hoodA)
      // Outward-wound back cap closing the hood solidly from behind!
      S.face(D[j], D[k], backTip, j % 2 ? hoodA : hoodB, V3(0, 0, -1))
    }
    // Gracefully curling back hood tip ending in a sculpted two-piece tassel (knot + bell)
    const tipK = ch ? 0.68 : 1
    const tipEnd = q(0, 0.95 + 0.62 * tipK, -1.78 * tipK)
    S.tube(
      [
        q(0, 1.12, -0.05),
        q(0, 1.12 + 0.62 * tipK, -0.68 * tipK),
        q(0, 1.12 + 0.74 * tipK, -1.36 * tipK),
        tipEnd,
      ],
      [[r[0] * 0.54, r[0] * 0.32], [r[0] * 0.3, r[0] * 0.2], [r[0] * 0.14, r[0] * 0.12], 0.022],
      4,
      i => (i % 2 ? hoodA : hoodB),
      false,
    )
    const tR = ch ? 0.036 : 0.044
    S.loft(
      [
        {x: tipEnd.x, f: tipEnd.z, y: tipEnd.y - tR * 2.3, rx: tR * 1.12, rz: tR * 1.12},
        {x: tipEnd.x, f: tipEnd.z, y: tipEnd.y - tR * 0.65, rx: tR * 0.5, rz: tR * 0.5},
        {x: tipEnd.x, f: tipEnd.z, y: tipEnd.y + tR * 0.25, rx: tR * 0.72, rz: tR * 0.72},
        {x: tipEnd.x, f: tipEnd.z, y: tipEnd.y + tR * 0.7, rx: 0, rz: 0},
      ],
      5,
      i => (i === 0 ? PAL.GOLDD : trimC),
      [true, false],
    )
  },
}
