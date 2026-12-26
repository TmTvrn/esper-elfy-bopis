// The three-eyed crown over the mouth: one lacquered body with horns, crests and leaves, edged in gold.
// Traced from the finished picture (an enlarged cut, four times, from 770, 40).
import {T, tube, ball, TAU} from '../../../../style/pbr/kit.mjs'
import {tracer, relief, spline} from '../../../../style/pbr/traced.mjs'
import {GOLD, LACQUER, PLEAT} from '../looks.mjs'

const spot = tracer({at: [0, 1.48, 0], look: [-1, 3.43, -11], fov: 50}, {left: 770, top: 40, scale: 4})
const RED = {...LACQUER, a: '#ac2440', b: '#3c0a18', c: '#d08a4a', wear: 0.16, rough: 0.17}
const LINEN = {...PLEAT, a: '#c89f70', b: '#6c4426'}
/** The picture is even about this line; the right half is the left one turned over, a little shorter. */
const MID = 789
const mirror = pts => pts.map(([u, v]) => [MID + (MID - u) * 0.985, v - 2])

const BODY = {
  z: -9.42, high: 0.5, round: 2, middle: [790, 370], around: 96, rings: 28,
  edge: [[787, 65], [866, 126], [940, 178], [1080, 158], [1200, 158], [1286, 186], [1306, 232], [1200, 286], [1112, 390], [1060, 505], [990, 600], [890, 680], [790, 728], [690, 680], [590, 610], [520, 520], [470, 400], [382, 292], [276, 238], [294, 190], [380, 160], [500, 160], [640, 180], [712, 126]],
}
const HORN = [[400, 226], [310, 226], [214, 252], [132, 304], [84, 356], [60, 398]]
const LEAF = {z: -9.42, high: 0.17, round: 1.6, back: 0.1, around: 48, rings: 12, middle: [410, 556], edge: [[163, 453], [250, 480], [340, 488], [440, 496], [545, 520], [582, 592], [520, 616], [460, 640], [396, 634], [336, 588], [268, 562], [212, 520]]}
const CREST = {z: -9.56, high: 0.12, round: 1.6, back: 0.08, around: 48, rings: 10, middle: [410, 146], edge: [[274, 106], [318, 95], [420, 112], [530, 132], [650, 160], [600, 196], [470, 194], [334, 206], [300, 160]]}
const FIN = {z: -9.56, high: 0.1, round: 1.4, back: 0.05, around: 40, rings: 10, middle: [390, 400], edge: [[262, 318], [350, 296], [440, 370], [500, 470], [420, 480], [342, 470], [336, 400], [310, 352]]}

/** Adds the body to the set. Returns eyes [{at, turn, size}] and the chin, for the parts that glow. */
export function addCrown(s) {
  const body = relief(spot, BODY),
    on = (pts, up = 0.012, n = 28) => spline(pts, n).map(([u, v]) => body.at(u, v, up).toArray()),
    swell = r => t => r * (0.35 + 0.65 * Math.sin(Math.min(1, Math.max(0, t)) * Math.PI) ** 0.6)
  s.add('enamel', body.geo, {smooth: 70, ...RED})
  for (const side of [p => p, mirror]) {
    // the horn: thick where it leaves the shoulder, thin at its bell
    const spine = side(HORN).map((p, i) => spot(p, [-9.34, -9.3, -9.32, -9.38, -9.42, -9.44][i]))
    const thick = t => 0.17 * (1 - t) ** 0.75 + 0.022
    s.add('enamel', tube(spine.map(p => p.toArray()), thick, {n: 14, steps: 28}), {smooth: 70, ...RED})
    const run = new T.CatmullRomCurve3(spine, false, 'centripetal')
    for (const way of [1, -1]) {
      const line = Array.from({length: 12}, (_, i) => {
        const t = 0.06 + (i / 11) * 0.92, p = run.getPointAt(t), d = run.getTangentAt(t)
        const n = new T.Vector3(-d.y, d.x, 0).normalize().multiplyScalar(way * thick(t) * 0.9)
        return p.add(n).add(new T.Vector3(0, 0, thick(t) * 0.42)).toArray()
      })
      s.add('brass', tube(line, swell(0.026), {n: 7, steps: 28}), {smooth: 60, ...GOLD})
    }
    s.add('brass', ball(0.105, 3), {at: spine[5].toArray(), smooth: 70, ...GOLD})
    for (const [shape, look] of [[LEAF, RED], [CREST, RED], [FIN, LINEN]]) {
      const part = relief(spot, {...shape, middle: side([shape.middle])[0], edge: side(shape.edge)})
      s.add(look === LINEN ? 'cloth' : 'enamel', part.geo, {smooth: 60, ...look})
      if (look === LINEN) continue
      const rim = spline(side(shape.edge), 60, true).slice(0, -1).filter((_, i) => i % 2 === 0)
      s.add('brass', tube(rim.map(p => part.at(...p, 0.012).toArray()), 0.021, {n: 7, steps: 60, closed: true}), {smooth: 60, ...GOLD})
    }
    // a broad gold band runs from the shoulder down the cheek to the chin, and a fine line over the brow
    s.add('brass', tube(on(side([[312, 250], [396, 290], [478, 396], [534, 508], [602, 592], [698, 662], [786, 706]]), 0.03, 40), t => 0.024 + 0.036 * Math.sin(Math.min(1, t * 1.5) * Math.PI) ** 2, {n: 8, steps: 60}), {smooth: 60, ...GOLD})
    s.add('brass', tube(on(side([[416, 196], [450, 236], [520, 262], [580, 290], [622, 300]])), swell(0.016), {n: 6, steps: 30}), {smooth: 60, ...GOLD})
    s.add('brass', tube(on(side([[622, 186], [632, 220], [648, 256], [636, 284]])), swell(0.013), {n: 6, steps: 20}), {smooth: 60, ...GOLD})
    s.add('brass', tube(on(side([[340, 178], [384, 184], [430, 172], [520, 172]])), swell(0.013), {n: 6, steps: 20}), {smooth: 60, ...GOLD})
    // folds of the cheek, cut into the lacquer
    for (const f of [[[676, 300], [716, 370], [744, 450]], [[700, 520], [742, 566], [752, 632]], [[560, 300], [520, 350], [530, 420]]])
      s.add('enamel', tube(on(side(f), -0.004), swell(0.02), {n: 6, steps: 20}), {smooth: 60, ...RED, a: '#5c1022'})
  }
  s.add('brass', tube(on([[789, 352], [789, 430], [789, 520], [789, 640], [789, 722]], 0.014), 0.016, {n: 7, steps: 30}), {smooth: 60, ...GOLD})
  const eyes = [[[787, 220], 0, 0, [0.16, 0.285]], [[639, 418], 0.34, -0.3, [0.158, 0.225]], [[941, 415], -0.34, 0.3, [0.158, 0.225]]].map(([p, roll, yaw, size]) => {
    const at = body.at(...p, 0.01)
    // a raised lid of lacquer carries the gold rim
    const lid = Array.from({length: 24}, (_, i) => [Math.cos((i / 24) * TAU) * size[0] * 1.22, Math.sin((i / 24) * TAU) * size[1] * 1.16, -0.03])
    s.add('enamel', tube(lid, 0.045, {n: 8, steps: 48, closed: true}), {at: at.toArray(), turn: [-0.12, yaw, roll], smooth: 70, ...RED, a: '#6c1226'})
    return {at: at.toArray(), turn: [-0.12, yaw, roll], size}
  })
  return {eyes, chin: body.at(789, 583, 0.02).toArray()}
}
