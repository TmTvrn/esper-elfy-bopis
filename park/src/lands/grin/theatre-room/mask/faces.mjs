// The two faces and the two hands of the guardian over the wings. Their outlines are traced from the finished picture:
// a spot [across, down] of the traced cut becomes a place in the room at a chosen depth.
import {T, tube, turned, ring, ball, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {tracer, relief, spline} from '../../../../style/pbr/traced.mjs'
import {GOLD, VIOLET, LACQUER} from '../looks.mjs'

const spot = tracer({at: [0, 1.48, 0], look: [-1, 3.43, -11], fov: 50}, {left: 0, top: 130, scale: 3})
const UNIT = 0.0037 // about a meter for one step of the traced cut

const V_LOOK = {...VIOLET, a: '#7668a0', b: '#2a2146', c: '#c9a86a', wear: 0.12, rough: 0.34}
const R_LOOK = {...LACQUER, a: '#a02c46', b: '#3a0c18', c: '#d8a24e', wear: 0.12, rough: 0.3}
const HOLLOW = {a: '#07040a', b: '#020104', wear: 0, rough: 0.96}
const NAIL = {...VIOLET, a: '#a598bc', b: '#5a4c78', wear: 0.1, rough: 0.2}

const FACES = [
  {
    z: -9.36, high: 0.4, look: V_LOOK, middle: [445, 455],
    edge: [[345, 240], [430, 208], [520, 213], [610, 243], [660, 300], [655, 400], [625, 520], [612, 620], [612, 690], [590, 724], [535, 732], [470, 705], [420, 650], [380, 590], [330, 520], [286, 440], [274, 360], [295, 290]],
    lids: [[290, 402], [338, 374], [398, 371], [450, 408], [490, 460], [510, 524], [440, 503], [380, 491], [328, 455]],
    iris: {at: [374, 418], wide: 46, tall: 25, turn: 0.05, colors: ['#0ea8b0', '#98fff6']},
    horn: {foot: [408, 226], wide: 66, tip: [346, 50]},
    gold: [
      [[388, 248], [450, 230], [520, 250], [560, 300], [566, 350], [545, 376], [524, 352], [540, 328]],
      [[366, 338], [420, 346], [472, 390]], [[358, 566], [402, 604], [442, 662]], [[284, 448], [300, 488], [322, 520]],
      [[336, 268], [318, 292], [306, 330]], [[500, 716], [550, 722], [596, 712]],
      [[540, 392], [548, 470], [546, 560], [540, 640], [556, 656]],
    ],
    cracks: [[[486, 270], [496, 318], [484, 356]], [[410, 512], [412, 556], [398, 590]]],
  },
  {
    z: -9.28, high: 0.46, look: R_LOOK, middle: [778, 455],
    edge: [[650, 272], [740, 218], [850, 188], [950, 212], [1012, 270], [1037, 350], [1030, 430], [988, 508], [912, 548], [862, 600], [820, 668], [750, 714], [682, 726], [620, 700], [580, 640], [563, 560], [572, 460], [590, 370], [614, 312]],
    lids: [[582, 528], [610, 450], [670, 386], [750, 359], [868, 371], [840, 422], [780, 456], [700, 476], [630, 498]],
    iris: {at: [697, 411], wide: 48, tall: 25, turn: 0.12, colors: ['#e03e08', '#ffc244']},
    horn: {foot: [935, 236], wide: 98, tip: [1096, 58]},
    gold: [
      [[600, 392], [648, 302], [740, 238], [842, 204]], [[660, 362], [722, 326], [802, 338]],
      [[968, 252], [1002, 306], [1012, 356], [996, 380]], [[924, 402], [930, 356], [975, 346], [1006, 384], [996, 432], [958, 446], [944, 420], [966, 408]],
      [[984, 446], [936, 504], [868, 522], [818, 562], [786, 628]],
    ],
    cracks: [[[826, 222], [818, 282], [852, 312]], [[704, 548], [664, 636], [648, 694]], [[900, 420], [880, 470], [842, 500]]],
  },
]

/** Adds one face. Returns what its living eye needs. */
function face(s, f) {
  const {geo, at, lid} = relief(spot, f),
    line = (pts, up = 0.008) => spline(pts, 26).map(([u, v]) => at(u, v, up).toArray())
  s.add('enamel', geo, {smooth: 60, ...f.look})
  // the dark eye: an almond that follows the hollow, with a carved lid round it
  const mid = lid.reduce((a, q) => [a[0] + q[0] / lid.length, a[1] + q[1] / lid.length], [0, 0]),
    dark = []
  for (let i = 0; i < lid.length - 1; i++)
    for (let r = 0; r < 4; r++) {
      const q = (k, n) => at(mid[0] + (lid[k][0] - mid[0]) * (n / 4), mid[1] + (lid[k][1] - mid[1]) * (n / 4), 0.006).toArray()
      if (r) dark.push(...q(i, r), ...q(i + 1, r), ...q(i + 1, r + 1))
      dark.push(...q(i, r), ...q(i + 1, r + 1), ...q(i, r + 1))
    }
  s.add('enamel', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(dark, 3)), {smooth: 80, ...HOLLOW})
  s.add('enamel', tube(lid.slice(0, -1).filter((_, i) => i % 2 === 0).map(([u, v]) => at(u, v, 0.004).toArray()), 0.024, {n: 7, steps: 60, closed: true}), {smooth: 70, ...f.look})
  for (const g of f.gold) s.add('brass', tube(line(g), t => 0.006 + 0.019 * Math.sin(Math.min(1, t * 1.05) * PI) ** 0.7, {n: 7, steps: 30}), {smooth: 60, ...GOLD})
  for (const g of f.cracks) s.add('enamel', tube(line(g, -0.003), t => 0.002 + 0.008 * Math.sin(t * PI), {n: 4, steps: 16}), HOLLOW)
  // a tall pointed cap with brass bands, so nobody takes it for an animal's ear
  const {foot, tip, wide} = f.horn,
    a = spot(foot, f.z + 0.1),
    b = spot(tip, f.z + 0.02),
    long = a.distanceTo(b),
    r = wide * UNIT,
    lay = new T.Matrix4().compose(a, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()), new T.Vector3(1, 1, 0.72)),
    wideAt = t => r * (1 - t) ** 0.9 * (1 + 0.1 * Math.sin(t * PI))
  s.add('enamel', turned([[r * 1.08, -0.16], [r * 1.04, 0], ...[0.12, 0.3, 0.5, 0.7, 0.86, 0.95].map(t => [wideAt(t), long * t]), [0.001, long]], 9), {matrix: lay, smooth: 20, ...f.look})
  for (const t of [0.03, 0.36, 0.62]) s.add('brass', ring(wideAt(t) + 0.012, t < 0.1 ? 0.028 : 0.016, {n: 27, m: 6}).rotateX(PI / 2).translate(0, long * t, 0), {matrix: lay, smooth: 60, ...GOLD})
  s.add('brass', ball(0.055, 2), {at: b.toArray(), smooth: 60, ...GOLD})
  // the glowing iris
  const {at: [u, v], wide: w, tall, turn, colors} = f.iris
  return {at: at(u, v, 0.012).toArray(), turn: [-0.1, 0.25, turn], size: [w * UNIT, tall * UNIT, 0.05], colors}
}
export const addFaces = s => FACES.map(f => face(s, f))

const HANDS = [
  {
    back: [[352, 704], [300, 690], [240, 706], [180, 738], [120, 790]],
    fingers: [[[318, 700], [368, 724], [388, 772], [352, 828]], [[268, 716], [232, 778], [208, 842], [194, 904]], [[214, 730], [160, 802], [142, 888], [150, 962]], [[164, 762], [106, 826], [86, 892], [98, 946]], [[126, 790], [66, 850], [40, 898], [44, 936]]],
  },
  {
    back: [[930, 690], [990, 676], [1056, 684], [1120, 712], [1176, 762]],
    fingers: [[[962, 692], [916, 730], [900, 788], [910, 836]], [[1014, 696], [976, 760], [970, 830], [988, 888]], [[1078, 708], [1046, 782], [1040, 858], [1046, 920]], [[1126, 736], [1108, 816], [1088, 880], [1090, 942]], [[1166, 760], [1204, 820], [1210, 890], [1200, 940]]],
  },
]
/** Long carved hands that lie over the ring, with joints, nails and gold where the paint is worn. */
export function addHands(s) {
  for (const {back, fingers} of HANDS) {
    s.add('enamel', tube(back.map((p, i) => spot(p, -9.42 + 0.06 * Math.sin((i / 4) * PI)).toArray()), t => 0.1 + 0.055 * Math.sin(t * PI), {n: 10, steps: 14}), {smooth: 60, ...V_LOOK})
    for (const q of fingers) {
      const pts = q.map((p, i) => spot(p, [-9.4, -9.24, -9.2, -9.27][i])),
        thick = t => 0.088 - 0.034 * t + 0.012 * Math.exp(-(((t - 0.36) / 0.07) ** 2)) + 0.01 * Math.exp(-(((t - 0.69) / 0.06) ** 2)) - 0.02 * Math.max(0, t - 0.93) / 0.07
      const path = pts.map(p => p.toArray())
      s.add('enamel', tube(path, thick, {n: 8, steps: 18}), {smooth: 38, ...V_LOOK})
      s.add('enamel', ball(0.036, 2), {at: path[3], smooth: 70, ...V_LOOK})
      const [a, b] = [pts[2], pts[3]], way = b.clone().sub(a).normalize()
      s.add('enamel', ball(1, 2), {at: b.clone().addScaledVector(way, -0.035).add(new T.Vector3(0, 0, 0.042)).toArray(), size: [0.03, 0.05, 0.016], turn: [0, 0, Math.atan2(-way.x, way.y) + PI], smooth: 80, ...NAIL})
      const curve = new T.CatmullRomCurve3(pts, false, 'centripetal')
      for (const t of [0.33, 0.67]) {
        const p = curve.getPointAt(t), d = curve.getTangentAt(t),
          m = new T.Matrix4().compose(p, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), d), new T.Vector3(1, 1, 1))
        s.add('brass', ring(thick(t) + 0.001, 0.006, {n: 14, m: 4}), {matrix: m, ...GOLD})
      }
    }
  }
}
