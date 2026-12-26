// Shared geometry helpers for Game Night: giant beveled dice with recessed cream pips, stylized pawns, alien eyes and potted plants.
import {T, V, block, turned, tube, ball, leaf, PI, TAU} from '../../../style/pbr/kit.mjs'
import {BRASS, BRIGHT_GOLD, EYE_DARK, EYE_WHITE, LEAF_GREEN, PIP_CREAM, VELVET_PURPLE} from './looks.mjs'

const {sin, cos} = Math

const PIP_LAYOUTS = {
  1: [[0, 0]],
  2: [[-0.27, 0.27], [0.27, -0.27]],
  3: [[-0.27, 0.27], [0, 0], [0.27, -0.27]],
  4: [[-0.26, 0.26], [0.26, 0.26], [-0.26, -0.26], [0.26, -0.26]],
  5: [[-0.27, 0.27], [0.27, 0.27], [0, 0], [-0.27, -0.27], [0.27, -0.27]],
  6: [[-0.26, 0.28], [0.26, 0.28], [-0.26, 0], [0.26, 0], [-0.26, -0.28], [0.26, -0.28]],
}

/** Chunky beveled die with recessed cream pips & thin brass rims on visible faces. */
export function giantDie(s, pos, size, matKind, look, {yaw = 0, roll = 0, front = 5, side = 4, top = 3, brassRim = true} = {}) {
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, yaw, roll)), V(1, 1, 1))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put(matKind, block(size, size, size, size * 0.13), {smooth: 35, ...look})

  const pipR = size * 0.095
  const d = size * 0.502
  const addFace = (count, rot, offset) => {
    const pts = PIP_LAYOUTS[count] || []
    for (const [u, v] of pts) {
      const fm = new T.Matrix4().compose(V(offset), new T.Quaternion().setFromEuler(new T.Euler(...rot)), V(1, 1, 1))
      const pm = m.clone().multiply(fm).multiply(new T.Matrix4().makeTranslation(u * size, v * size, 0))
      if (brassRim) {
        s.add('brass', turned([[pipR * 1.14, 0], [pipR * 1.14, 0.018], [pipR * 0.94, 0.022]], 12).rotateX(PI / 2).applyMatrix4(pm), {smooth: 40, ...BRASS})
      }
      s.add('ivory', turned([[pipR * 0.94, 0], [pipR * 0.94, 0.016], [pipR * 0.72, 0.024], [0, 0.026]], 12).rotateX(PI / 2).applyMatrix4(pm), {smooth: 45, ...PIP_CREAM})
    }
  }
  addFace(front, [0, 0, 0], [0, 0, d])
  addFace(side, [0, PI / 2, 0], [d, 0, 0])
  addFace(side, [0, -PI / 2, 0], [-d, 0, 0])
  addFace(top, [-PI / 2, 0, 0], [0, d, 0])
}

/** Stylized turned board-game pawn standing on y=0. */
export function pawn(s, pos, scale, matKind, look) {
  const [x, y, z] = pos
  s.add(matKind, turned([
    [0.24 * scale, 0],
    [0.26 * scale, 0.07 * scale],
    [0.16 * scale, 0.18 * scale],
    [0.12 * scale, 0.44 * scale],
    [0.18 * scale, 0.52 * scale],
    [0.12 * scale, 0.58 * scale],
    [0.19 * scale, 0.74 * scale],
    [0.15 * scale, 0.88 * scale],
    [0, 0.94 * scale],
  ], 14), {at: [x, y, z], smooth: 55, ...look})
}

/** Expressive alien eye with white sclera and glossy dark iris/pupil. */
export function alienEye(s, pos, r = 0.055, m = null) {
  const w = ball(r, 2).scale(0.95, 1.12, 0.72).translate(...pos)
  const p = ball(r * 0.66, 2).scale(0.9, 1.05, 0.6).translate(pos[0], pos[1], pos[2] + r * 0.48)
  s.add('eye', m ? w.applyMatrix4(m) : w, {smooth: 60, ...EYE_WHITE})
  s.add('eye', m ? p.applyMatrix4(m) : p, {smooth: 60, ...EYE_DARK})
}

/** Decorative purple-and-gold potted alien foliage plant. */
export function pottedPlant(s, pos, scale = 1) {
  const [x, y, z] = pos
  s.add('ceramic', turned([
    [0.18 * scale, 0], [0.26 * scale, 0.14 * scale], [0.28 * scale, 0.32 * scale],
    [0.22 * scale, 0.42 * scale], [0.25 * scale, 0.48 * scale], [0.2 * scale, 0.49 * scale],
  ], 14), {at: [x, y, z], smooth: 50, ...VELVET_PURPLE})
  s.add('brass', turned([[0.255 * scale, 0.44 * scale], [0.255 * scale, 0.48 * scale]], 14), {at: [x, y, z], smooth: 45, ...BRIGHT_GOLD})
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + 0.3
    const g = leaf(0.52 * scale, 0.2 * scale, 0.42, 6).rotateX(0.35 + 0.25 * (i % 2)).rotateY(a)
    s.add('leaf', g, {at: [x, y + 0.44 * scale, z], side: 'both', smooth: 55, ...LEAF_GREEN})
  }
}
