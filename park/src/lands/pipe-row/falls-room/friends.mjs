// Wrack and Plasmo on their drums beside the tank. They are the park's own two figures, plane for plane, in finished materials: painted tin quills, cloth, glazed beads, hide and wet eyes. They breathe.
import {Set3, T, PI} from '../../../style/pbr/kit.mjs'
import {FIGURES} from '../../../../assets/figures.bin.mjs'
import {GOO} from './looks.mjs'
import {puddle, drip} from './parts.mjs'
export const ready = true
const FEET = 0.53
/** The triangles of a figure with their colors, sorted by what they are made of. */
function planes(slug) {
  const f = FIGURES.find(q => q.slug === slug),
    raw = Uint8Array.from(atob(f.data), c => c.charCodeAt(0)),
    P = new Int16Array(raw.buffer, 0, f.nv * 3),
    I = new Uint16Array(raw.buffer, f.nv * 6, f.nt * 3),
    C = raw.subarray(f.nv * 6 + f.nt * 6),
    heap = {},
    hsl = {}
  for (let t = 0; t < f.nt; t++) {
    const c = new T.Color().setRGB(C[t * 3] / 255, C[t * 3 + 1] / 255, C[t * 3 + 2] / 255, T.SRGBColorSpace)
    c.getHSL(hsl, T.SRGBColorSpace)
    const {h, s, l} = hsl,
      kind = t >= f.nt - f.ng ? 'eye' : l > 0.96 ? 'gum' : s > 0.45 && h > 0.09 && h < 0.17 ? 'tin' : h > 0.45 && h < 0.62 && s > 0.2 ? 'cloth' : h > 0.2 && h < 0.45 && s > 0.12 ? (s > 0.4 ? 'bead' : 'cloth') : 'hide'
    const q = (heap[kind] ??= {pos: [], tint: []})
    for (let k = 0; k < 3; k++) for (let a = 0; a < 3; a++) q.pos.push(P[I[t * 3 + k] * 3 + a] * f.q)
    q.tint.push(c)
  }
  return heap
}
const LOOK = {
  tin: ['enamel', {a: '#fff0e0', b: '#8a4a1c', c: '#d8a070', wear: 0.16, rough: 0.24}],
  cloth: ['cloth', {a: '#ffffff', b: '#8a8078', c: '#ffffff', k: [240, 0.4]}],
  bead: ['ceramic', {a: '#ffffff', b: '#7a8a78', c: '#ffffff', wear: 0.2}],
  hide: ['hide', {a: '#fff4e8', b: '#8a7060', c: '#fff0dc', k: [0.8, 0.5, 0.5], rough: 0.4, coat: 0.4, wear: 0.4}],
  gum: ['vinyl', {a: '#ffffff', b: '#d0c0c8', c: '#ffffff', wear: 0, coat: 1}],
}
export function build() {
  const s = new Set3('friends'), all = []
  for (const [slug, z] of [['wrack', -7.6], ['plasmo', -11.8]]) {
    const body = s.part(slug, [-3.149, FEET, z])
    all.push(body)
    for (const [kind, {pos, tint}] of Object.entries(planes(slug))) {
      const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), o = {into: slug, turn: [0, PI / 2, 0]}
      let i = 0
      const color = () => tint[(i++ / 3) | 0]
      if (kind === 'eye') s.add('lamp', g, {...o, a: `#${tint[0].getHexString()}`, b: '#4a5a10', c: '#ffffd0', k: [1.2, 0, 0, 1]})
      else s.add(LOOK[kind][0], g, {...o, smooth: 44, ...LOOK[kind][1], tint: color})
    }
    // it is wet here: a puddle round the feet, and drops that found a shoulder
    s.add('ooze', puddle(0.19, z < -9 ? 4 : 7, 0.01), {at: [-3.16, FEET - 0.002, z + 0.03], ...GOO})
    const from = z < -9 ? [] : [[-0.3, 1.0, -0.02], [0.41, 1.12, 0]]
    for (const [x, y, d] of from) s.add('ooze', drip(0.17, 0.018, {n: 7, wide: 2.4}), {into: slug, at: [d, y, -x], ...GOO})
  }
  return {group: s.finish(), tick: t => all.forEach((b, i) => (b.scale.set(1, 1 + 0.008 * Math.sin(t * 1.3 + i * 2), 1), (b.rotation.y = 0.05 * Math.sin(t * 0.37 + i * 2.4))))}
}
