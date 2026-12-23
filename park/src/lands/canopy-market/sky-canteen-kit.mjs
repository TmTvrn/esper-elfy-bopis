// Shared colors and drawing helpers of the Sky Canteen: boxes, sign frames, printed art and the model burger.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import alienArt from '../../../assets/logos/dripburger-alien-wink.png?inline'
import wordmarkArt from '../../../assets/logos/dripburger-wordmark.png?inline'
import {requestRedraw} from '../../core/redraw.mjs'
import {tau} from '../../core/math.mjs'
const DISH = {
  'TWIST FRIES': ['gluten'],
  'LOADED TWISTS': ['gluten', 'milk', 'soy'],
  'HOUSE STACK': ['gluten', 'milk', 'sesame'],
  'CRUNCH DOUBLE': ['gluten', 'egg', 'soy', 'sesame'],
  'CLOUD FIZZ': ['milk'],
  'BLUE POP': ['nuts'],
}
const Y = 6
// ---- palette: Steven's splash page (ink, lime, hot pink, cyan, cream) + #24 Melt House + #18/#20 Jelly Milk ----
const INK = '#2a1650',
  INK2 = '#150b2e',
  LIME = '#c9f23c',
  PINK = '#ff4fa8',
  CYAN = '#3fe0d8',
  CREAM = '#fbf0d4',
  ORANGE = '#ff9a5a',
  VIOLET = '#7a4bd8',
  LILAC = '#c9a8ff'
const BUN = '#f0a23e',
  BUN2 = '#d98a2c',
  PATTY = '#4a2f2a',
  CHEESE = '#ffc933',
  LEAF = '#7bdc57',
  BEET = '#e0457b',
  MUSH = '#6b4a3a',
  STEEL = '#aebfc4',
  STEEL2 = '#2f3a45'
const BLUE = '#2265a5',
  BROWN = '#622d22'
const RED = '#c8312a',
  YEL = '#f4b43a',
  TEAL = '#2f8f86',
  WAFFLE = '#d9a55a'
const JPINK = '#ff7fb6',
  JLILAC = '#b48ae6',
  RUBY = '#d6203f',
  FLAN = '#e8a03a',
  JAM = '#c8102e',
  SKIN = '#9fb4ff',
  MINT = '#9ff0d8'
const ANG = {e: Math.PI / 2, w: -Math.PI / 2, n: Math.PI, s: 0}
const NRM = {e: [1, 0], w: [-1, 0], n: [0, 1], s: [0, -1]}
const RGT = {e: [0, 1], w: [0, -1], n: [-1, 0], s: [1, 0]}

export function skyCanteenKit() {
  const {put, box, sign, group, tube, beam} = ctx
  group('burger1')
  // axis-aligned box from ranges: x0..x1, height h0..h1 above the L4 floor, z0..z1
  const B = (x0, x1, h0, h1, z0, z1, c, lit = false) =>
    box((x0 + x1) / 2, Y + (h0 + h1) / 2, (z0 + z1) / 2, x1 - x0, h1 - h0, z1 - z0, c, 0, 0, 0, lit)
  const S = (kind, x, h, z, w, hh, d, c, lit = false, rx = 0, ry = 0, rz = 0) => put(kind, x, Y + h, z, w, hh, d, c, rx, ry, rz, lit)
  const rod = (x, z, h0, h1, r = 0.025, c = INK2) => beam([x, Y + h0, z], [x, Y + h1, z], r, c)
  // A frame facing f at (x,h,z): local u to the viewer's right, v up, n out of the plate.
  function F(f, x, h, z) {
    const nn = NRM[f],
      rr = RGT[f],
      ew = f === 'e' || f === 'w'
    const W = (u, v, n) => [x + rr[0] * u + nn[0] * n, Y + h + v, z + rr[1] * u + nn[1] * n]
    const tl = t => (f === 'e' || f === 's' ? t : -t)
    const dim = (wu, wn) => (ew ? [wn, wu] : [wu, wn])
    return {
      // plate or shape: sizes are wu (across), wv (up), wn (thick); spheres take radii
      q(kind, u, v, n, wu, wv, wn, c, lit = false, tilt = 0) {
        const [X, Yy, Z] = W(u, v, n),
          [dx, dz] = dim(wu, wn)
        put(kind, X, Yy, Z, dx, wv, dz, c, ew ? tl(tilt) : 0, 0, ew ? 0 : tl(tilt), lit)
      },
      disc(u, v, n, r, t, c, lit = false) {
        const [X, Yy, Z] = W(u, v, n)
        put('post', X, Yy, Z, r, t, r, c, ew ? 0 : Math.PI / 2, 0, ew ? Math.PI / 2 : 0, lit)
      },
      text(str, u, v, n, w, hh, bg = INK, fg = CREAM) {
        const [X, Yy, Z] = W(u, v, n + 0.012)
        sign(str, X, Yy, Z, w, hh, bg, ANG[f], fg)
      },
      W,
    }
  }
  // Textured plane for the A1/C1 art: a transparent PNG at its natural aspect (aw : ah, never stretched), hh metres tall, n m off the face. MeshBasic
  // like the art-logos planes, so it reads the same by day and at night.
  const loader = new T.TextureLoader(),
    texCache = new Map()
  function decal(url, aw, ah, f, x, h, z, hh, n, name) {
    if (!texCache.has(url)) {
      const t = loader.load(url, requestRedraw)
      t.colorSpace = T.SRGBColorSpace
      t.anisotropy = 4
      texCache.set(url, t)
    }
    const [X, Yy, Z] = F(f, x, h, z).W(0, 0, n)
    const o = new T.Mesh(
      new T.PlaneGeometry((hh * aw) / ah, hh),
      new T.MeshBasicMaterial({map: texCache.get(url), transparent: true, alphaTest: 0.02, side: T.FrontSide}),
    )
    o.position.copy(V(X, Yy, Z))
    o.rotation.y = ANG[f]
    o.name = name
    ctx.groups.burger1.add(o)
  }
  // Die-cut winking alien girl sticker (251 x 256) and the DRIPBURGER torn-paper wordmark (512 x 157).
  const wink = (f, x, h, z, hh, n = 0.05) => decal(alienArt, 251, 256, f, x, h, z, hh, n, 'alien-wink-sticker')
  const dripmark = (f, x, h, z, hh, n) => decal(wordmarkArt, 512, 157, f, x, h, z, hh, n, 'dripburger-wordmark')
  // ---------------------------------------------------------------------------------------------------------
  // Alien girl "Pip": periwinkle skin, two antenna bobbles, jelly topknot, big glossy eyes, rosy cheeks, tongue-out wink.
  // Fronts the Jelly Milk ad only (portrait with cup). The Dripburger stickers are the A1 die-cut art (wink() above).
  function pip(f, x, h, z, r, mode = 'portrait') {
    const a = F(f, x, h, z)
    const n = 0
    // antennae and topknot first so the head overlaps their roots
    for (const s of [-1, 1]) {
      a.q('box', s * 0.34 * r, 0.9 * r, n, 0.05 * r, 0.5 * r, 0.04 * r, INK, false, -s * 0.45)
      a.q('seed', s * 0.5 * r, 1.12 * r, n, 0.1 * r, 0.1 * r, 0.06 * r, s > 0 ? PINK : CYAN, true)
    }
    a.q('seed', 0, 0.98 * r, n, 0.28 * r, 0.2 * r, 0.12 * r, JPINK) // jelly bun
    a.q('seed', -0.06 * r, 1.04 * r, n + 0.05 * r, 0.08 * r, 0.05 * r, 0.03 * r, CREAM)
    a.q('seed', 0, 0, n, 0.78 * r, 0.82 * r, 0.12 * r, SKIN) // head
    for (const s of [-1, 1]) {
      a.q('seed', s * 0.46 * r, -0.14 * r, n + 0.1 * r, 0.16 * r, 0.1 * r, 0.03 * r, '#ff8fb5') // cheeks
      if (s < 0) {
        a.q('seed', s * 0.3 * r, 0.1 * r, n + 0.1 * r, 0.2 * r, 0.27 * r, 0.05 * r, INK2) // open eye
        a.q('seed', s * 0.26 * r, 0.2 * r, n + 0.14 * r, 0.06 * r, 0.08 * r, 0.03 * r, '#ffffff', true) // glint
        a.q('seed', s * 0.34 * r, 0.0 * r, n + 0.14 * r, 0.035 * r, 0.045 * r, 0.03 * r, '#ffffff', true)
      } else {
        a.q('box', s * 0.3 * r, 0.12 * r, n + 0.1 * r, 0.22 * r, 0.05 * r, 0.04 * r, INK2, false, -0.5) // winking eye ">"
        a.q('box', s * 0.3 * r, 0.04 * r, n + 0.1 * r, 0.22 * r, 0.05 * r, 0.04 * r, INK2, false, 0.5)
      }
    }
    a.q('box', 0, -0.3 * r, n + 0.11 * r, 0.34 * r, 0.05 * r, 0.04 * r, INK2) // grin
    a.q('seed', 0.1 * r, -0.4 * r, n + 0.12 * r, 0.1 * r, 0.12 * r, 0.03 * r, PINK) // tongue
    if (mode === 'portrait') {
      // shoulders, a hoodie-like collar in cream/lilac, and the cup with straw she is sipping
      a.q('seed', 0, -1.0 * r, 0, 1.0 * r, 0.55 * r, 0.2 * r, LILAC)
      a.q('box', 0, -0.78 * r, 0.12 * r, 0.5 * r, 0.1 * r, 0.05 * r, CREAM)
    }
    return a
  }
  // ---------------------------------------------------------------------------------------------------------
  // One vertex-colour batch for the pendant ingredients and the four smaller menu/counter models, plus an isolated M03 batch for the pendant upper bun.
  const stackPos = [],
    stackRGB = [],
    stackIndex = [],
    stackUV = []
  const bunPos = [],
    bunRGB = [],
    bunIndex = [],
    bunUV = []
  const bunSize = {cols: 0, rows: 0} // set by the first burger() that draws the M03 bun
  const stackBatch = {pos: stackPos, rgb: stackRGB, index: stackIndex, uv: stackUV}
  const bunBatch = {pos: bunPos, rgb: bunRGB, index: bunIndex, uv: bunUV}
  function burger(x, h, z, r, lamp = false) {
    const n = lamp ? 48 : 16
    // Radial profiles run from the underside to the crown. Duplicate the seam for wrap UVs.
    function shell(rows, shape = () => [0, 0], target = stackBatch) {
      const {pos, rgb, index, uv} = target,
        start = pos.length / 3,
        isBun = target === bunBatch
      if (isBun) {
        bunSize.cols = n + 1
        bunSize.rows = rows.length
      }
      for (const [j, [radius, height, ink, flex = 0]] of rows.entries()) {
        for (let i = 0; i <= n; i++) {
          const a = (i * tau) / n,
            [dr, dy] = shape(a),
            d = r * (radius + dr * flex)
          pos.push(x + d * cos(a), Y + h + r * (height + dy * flex), -z - d * sin(a))
          const shade = isBun && !radius ? 0.9 : 0.9 + 0.1 * cos(a + 0.82) + 0.035 * sin(7 * a)
          const tint = new T.Color(ink).multiplyScalar(shade)
          rgb.push(tint.r, tint.g, tint.b)
          uv.push(i / n, j / (rows.length - 1))
          if (i && j) {
            const q = start + j * (n + 1) + i,
              p = q - n - 1
            if (rows[j - 1][0]) index.push(p - 1, p, q)
            if (radius) index.push(p - 1, q, q - 1)
          }
        }
      }
    }
    if (lamp) {
      // Warm opal diffuser recessed above a rolled brass reveal and lime luminous bezel.
      shell([
        [0, -0.042, '#fffef2'],
        [0.73, -0.042, '#fffcc6'],
        [0.816, -0.038, '#fff290'],
        [0.828, -0.066, '#ffb414'],
        [0.871, -0.079, '#fb8e09'],
        [0.954, -0.079, '#e0ff17'],
        [0.994, -0.046, '#eaff39'],
        [1, 0.095, '#d5fa10'],
        [0.968, 0.138, '#b5db07'],
        [0.81, 0.175, '#658505'],
        [0, 0.175, '#364200'],
      ])
    } else
      shell([[0, 0, BUN2], [0.87, 0, BUN2], [1, 0.07, BUN], [0.98, 0.163, '#ffbd54'], [0, 0.17, BUN2]])
    // The lettuce edge is a continuous folded ribbon, with a darker return visible from below.
    shell(
      [
        [0, 0.12, '#435808'],
        [0.83, 0.124, '#618807'],
        [1.016, 0.197, '#8cbd00', 0.68],
        [1.073, 0.238, '#b8e408', 1],
        [1.065, 0.327, '#d9fb25', 1],
        [0.89, 0.389, '#9abf00', 0.24],
        [0, 0.414, '#446100'],
      ],
      a => [0.032 * cos(6 * a), 0.064 * cos((lamp ? 12 : 8) * a) + 0.014 * sin(4 * a)],
    )
    shell([
      [0, 0.353, '#8a0c27'],
      [0.902, 0.356, '#ad0829'],
      [0.973, 0.393, '#ec1036'],
      [0.973, 0.55, '#ff2148'],
      [0.932, 0.577, '#be082b'],
      [0, 0.577, '#720725'],
    ])
    shell(
      [
        [0, 0.56, '#300e19'],
        [0.87, 0.566, '#42111a'],
        [0.937, 0.612, '#57221e', 0.6],
        [0.952, 0.749, '#733128', 1],
        [0.92, 0.846, '#46151b', 0.6],
        [0.82, 0.898, '#2a1019'],
        [0, 0.9, '#32101b'],
      ],
      a => [0.013 * sin(7 * a) + 0.008 * cos(13 * a), 0.018 * cos(5 * a)],
    )
    // Fold the cheddar corners over the patty. Keep the rim thickness through the dips.
    shell(
      [
        [0, 0.856, '#873408'],
        [0.901, 0.855, '#b44d04'],
        [0.997, 0.871, '#ec8702', 1],
        [1.035, 0.89, '#ffae00', 1],
        [1.028, 0.947, '#ffe04c', 1],
        [0.991, 0.975, '#ffcf06', 0.96],
        [0.902, 1.029, '#ffaf00', 0.16],
        [0, 1.035, '#ec8502'],
      ],
      a => {
        const fold = Math.pow((1 + cos(4 * (a + 1.05))) / 2, 3)
        return [0.054 * fold, -0.212 * fold - 0.018 * cos(8 * a + 0.52)]
      },
    )
    shell(
      [
        [0, 0.999, '#78300c'],
        [0.888, 1.001, '#893511'],
        [0.975, 1.046, '#b8480e'],
        [1, 1.155, '#d46114'],
        [0.953, 1.29, '#f57a17'],
        [0.842, 1.439, '#ff8d21'],
        [0.669, 1.561, '#ffa335'],
        [0.443, 1.637, '#ffb546'],
        [0.218, 1.669, '#ffc258'],
        [0, 1.68, '#ffbe48'],
      ],
      undefined,
      lamp ? bunBatch : stackBatch,
    )
    if (lamp)
      for (const [count, d, level, slope] of [[12, 0.935, 1.337, -1.03], [7, 0.665, 1.577, -0.51], [4, 0.254, 1.678, -0.16]]) {
        for (let i = 0; i < count; i++) {
          const a = (i * tau) / count + 0.14
          S('box', x + d * r * cos(a), h + level * r, z + d * r * sin(a), 0.125 * r, 0.038 * r, 0.077 * r, '#ffeb98', true, 0, a, slope)
        }
      }
  }
  const CHERRY = '#e21740',
    PLUM = '#381136',
    SOUR = '#d4f518'
  // Capsule ends with a broad flat front.
  function slab(x, z0, z1, y, t, d, c) {
    B(x - d / 2, x + d / 2, y, y + t, z0 + d / 2, z1 - d / 2, c)
    for (const z of [z0 + d / 2, z1 - d / 2]) S('post', x, y + t / 2, z, d / 2, t - 0.002, d / 2, c)
  }
  return {
    put,
    box,
    sign,
    group,
    tube,
    beam,
    B,
    S,
    rod,
    F,
    loader,
    texCache,
    decal,
    wink,
    dripmark,
    pip,
    stackPos,
    stackRGB,
    stackIndex,
    stackUV,
    bunPos,
    bunRGB,
    bunIndex,
    bunUV,
    bunSize,
    stackBatch,
    bunBatch,
    burger,
    CHERRY,
    PLUM,
    SOUR,
    slab,
    DISH,
    Y,
    INK,
    INK2,
    LIME,
    PINK,
    CYAN,
    CREAM,
    ORANGE,
    VIOLET,
    LILAC,
    BUN,
    BUN2,
    PATTY,
    CHEESE,
    LEAF,
    BEET,
    MUSH,
    STEEL,
    STEEL2,
    BLUE,
    BROWN,
    RED,
    YEL,
    TEAL,
    WAFFLE,
    JPINK,
    JLILAC,
    RUBY,
    FLAN,
    JAM,
    SKIN,
    MINT,
    ANG,
    NRM,
    RGT,
  }
}
