// Tools and colors that the theatre and the sluice hall are built with.
import * as THREE from 'three'
import {requestRedraw} from '../core/redraw.mjs'

// Shared cached texture loader for inlined PBR maps; notifies the viewer to redraw on decode.
let texLoader
const texCache = new Map()

export function loadTex(url, {srgb = false, wrapS = THREE.RepeatWrapping, wrapT = THREE.RepeatWrapping, anisotropy = 4} = {}) {
  const key = `${url}|${+srgb}|${wrapS}|${wrapT}|${anisotropy}`
  if (texCache.has(key)) return texCache.get(key)
  if (!texLoader) texLoader = new THREE.TextureLoader()
  const t = texLoader.load(url, () => requestRedraw())
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.wrapS = wrapS
  t.wrapT = wrapT
  t.anisotropy = anisotropy
  texCache.set(key, t)
  return t
}
// Local metres. The south wall is z=0. The viewer maps plan north into world space.
export const pi = Math.PI
export const vec = p => new THREE.Vector3(...p)
export const gold = 0xb0743d,
  gilt = 0xffbc53,
  bone = 0xffe9b8,
  ink = 0x1c1020
export const cherry = 0x541635,
  red = 0xb32144,
  garnet = 0x801331
export const teal = 0x18404a,
  rust = 0xbd5738,
  acid = 0xc1f734,
  iron = 0x112234
export const exitGreen = 0xc2f7bf,
  amber = 0xffb845
// Flat enamel facets of Devoura's fangs stay unlit so every plane reads as its own tone.
export const fang = {root: 0xc28a62, side: 0xa9704e, face: 0xe0b285, tip: 0xffecc4, tipShade: 0xf2d09c, back: 0x70402f}
const lamps = new Set([bone, gilt, acid, 0xff7817, 0xfffbd9, exitGreen, amber, ...Object.values(fang)])

// Batch the static study by lighting treatment. Bake individual primitive transforms
// into vertex positions so the dozens of tiny enamel stitches need no extra draws.
export function workshop(group) {
  const batches = [{}, {}]
  for (const b of batches) Object.assign(b, {pos: [], normals: [], rgb: [], index: []})
  function add(g, c, p, rotation = 0) {
    if (rotation instanceof THREE.Quaternion) g.applyQuaternion(rotation)
    else if (rotation) g.rotateZ(rotation)
    if (p) g.translate(...p)
    const b = batches[+lamps.has(c)],
      offset = b.pos.length / 3
    const colour = new THREE.Color(c)
    b.pos.push(...g.attributes.position.array)
    b.normals.push(...g.attributes.normal.array)
    for (let i = 0; i < g.attributes.position.count; i++) b.rgb.push(colour.r, colour.g, colour.b)
    if (g.index) for (const i of g.index.array) b.index.push(offset + i)
    else for (let i = 0; i < g.attributes.position.count; i++) b.index.push(offset + i)
  }
  function finish() {
    batches.forEach(({pos, normals, rgb, index}, i) => {
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
      g.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3))
      g.setIndex(index)
      const Material = i ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial
      group.add(new THREE.Mesh(g, new Material({vertexColors: true, side: THREE.DoubleSide})))
    })
  }
  function bulb(c, p, x, y = x, z = x, a) {
    add(new THREE.SphereGeometry(1, 12, 8).scale(x, y, z), c, p, a)
  }
  function box(c, p, x, y, z, a) {
    add(new THREE.BoxGeometry(x, y, z), c, p, a)
  }
  function rod(c, p, q, r, tip = r, sides = 12) {
    const a = vec(p),
      b = vec(q),
      d = b.clone().sub(a)
    const rot = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())
    add(new THREE.CylinderGeometry(tip, r, a.distanceTo(b), sides), c, a.lerp(b, 0.5).toArray(), rot)
  }
  function curve(c, path, r) {
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map(vec)), path.length * 3, r, 8), c)
  }
  function ring(c, p, r, t, yScale = 1) {
    add(new THREE.TorusGeometry(r, t, 6, 32).scale(1, yScale, 1), c, p)
  }
  return {add, bulb, box, rod, curve, ring, finish}
}
