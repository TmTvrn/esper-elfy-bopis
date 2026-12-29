// Quiver Glop on his copper lid in front of the curtain: the park's own jelly gardener, plane for plane and in the same pose, in finished materials.
// Rubber boots, working cloth, straw-yellow hide, a basket of staves with brass hoops, and the jelly that has outgrown it.
import model from '../../../../assets/cast/jelly_gardener.glb?url&inline'
import {Set3, T, PI} from '../../../style/pbr/kit.mjs'
import {GOLD, COPPER} from './looks.mjs'
import {turned, puddle, aim, bolt} from './parts.mjs'
export const ready = true
const AT = [-4.72, 1.447, -11.16], HIGH = 2.34 // where the park has him, and how tall
/** The shape in the file: a list of corners, three for each triangle. It is not packed, so it can be read as it lies there. */
function corners() {
  const raw = Uint8Array.from(atob(model.split(',')[1]), c => c.charCodeAt(0)).buffer, long = new DataView(raw).getUint32(12, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 20, long)))
  const take = (Kind, i, n) => { const a = head.accessors[i], from = 28 + long + (head.bufferViews[a.bufferView].byteOffset ?? 0); return new Kind(raw.slice(from, from + a.count * n * Kind.BYTES_PER_ELEMENT)) }
  const {attributes, indices} = head.meshes[0].primitives[0], P = take(Float32Array, attributes.POSITION, 3)
  return Float32Array.from([...take(Uint16Array, indices, 1)].flatMap(i => [P[3 * i], P[3 * i + 1], P[3 * i + 2]]))
}
const BOOT = ['vinyl', {a: '#3d5a4e', b: '#12201c', c: '#9ac0a8', wear: 0.35, rough: 0.2, coat: 1}], CLOTH = ['cloth', {a: '#6f8478', b: '#22302a', c: '#c0ccb8', k: [170, 0.9], wear: 0.8}], STRAP = ['cloth', {a: '#9a5a34', b: '#3a1c10', c: '#d89a60', k: [170, 0.9]}], GLOVE = ['hide', {a: '#4a7060', b: '#16281f', c: '#a8d0b8', k: [0.7, 0.5, 0.5], rough: 0.35, coat: 0.6, wear: 0.4}],
  HIDE = ['hide', {a: '#e4b84a', b: '#7a4c14', c: '#ffe9a0', k: [0.8, 0.5, 0.5], rough: 0.36, coat: 0.5, wear: 0.4}], EYE = ['eye', {a: '#0c0810', b: '#050308'}], BRASS = ['brass', GOLD], TWIG = ['wood', {a: '#8a4e26', b: '#3a1c0c', c: '#c08850', wear: 0.6}], STAVE = ['wood', {a: '#c08040', b: '#5a3014', c: '#e8b878', wear: 0.7}],
  JELLY = ['ooze', {a: '#ff2f78', b: '#7a0838', c: '#ffb4d0', k: [1.5, 0.3, 0]}], PEARL = ['ceramic', {a: '#ffd8e4', b: '#c85a84', c: '#ffffff', wear: 0}]
/** Up to which triangle of the file each stuff goes. */
const STUFF = [[280, BOOT], [580, CLOTH], [720, STRAP], [780, BRASS], [1254, HIDE], [1350, EYE], [1548, CLOTH], [1818, GLOVE], [2010, TWIG], [2234, GLOVE], [2430, STAVE], [2654, BRASS], [3254, JELLY], [3414, PEARL]]
export function build() {
  const s = new Set3('quiver'), body = s.part('quiver glop', AT), P = corners(), f = {into: 'quiver glop', turn: [0, PI / 2, 0], size: HIGH}
  let from = 0
  for (const [to, [material, look]] of STUFF) {
    s.add(material, new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(P.slice(9 * from, 9 * to), 3)), {...f, ...look, smooth: 50})
    from = to
  }
  // jelly that ran out of the basket on his lid, and the feet of his name sign
  for (const [x, z, r, n] of [[-4.42, -11.55, 0.17, 3], [-4.27, -11.36, 0.07, 8], [-4.5, -10.98, 0.05, 5]]) s.add(JELLY[0], puddle(r, n, 0.016), {at: [x, 1.447, z], ...JELLY[1], smooth: 60})
  for (const z of [-10.8, -11.52]) {
    s.add('brass', turned([[0.075, 1.05], [0.075, 1.115], [0.05, 1.135], [0.042, 1.24], [0.034, 1.25]], 14), {at: [-3.88, 0, z], ...COPPER, smooth: 40})
    for (const e of [-1, 1]) s.add('brass', bolt(0.01), {matrix: aim([-3.88 + 0.058, 1.12, z + e * 0.03], [0, 1, 0]), ...GOLD, smooth: 40})
  }
  return {group: s.finish(), tick: t => (body.scale.set(1, 1 + 0.006 * Math.sin(t * 1.1), 1), (body.rotation.y = 0.035 * Math.sin(t * 0.31)))}
}
