// Reads the two sides of the comparison: before.bin, and model.mjs or model.glb.
// Both come back as {group, parts: {name: Group}, triangles, size, box}, front towards +z in WebGL.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {builder} from 'kit'

const MATERIAL = {
  solid: () => new T.MeshStandardMaterial({vertexColors: true, roughness: 0.58, metalness: 0.06, flatShading: true}),
  glow: () => new T.MeshBasicMaterial({vertexColors: true}),
  glass: () => new T.MeshStandardMaterial({vertexColors: true, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.34, depthWrite: false, side: T.DoubleSide, flatShading: true}),
}
const skin = Object.fromEntries(Object.entries(MATERIAL).map(([k, make]) => [k, make()]))

function measure(group, parts = {}) {
  group.updateMatrixWorld(true)
  let triangles = 0
  const box = new T.Box3()
  group.traverse(m => {
    if (!m.isMesh) return
    triangles += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3
    m.geometry.computeBoundingBox()
    box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld))
  })
  return {group, parts, triangles, box, size: box.getSize(new T.Vector3())}
}

const meshes = (geo, into, [x, y, z] = [0, 0, 0]) => {
  for (const kind of ['solid', 'glow', 'glass'])
    if (geo[kind]) {
      const m = new T.Mesh(geo[kind].translate(-x, -y, z), skin[kind])
      m.userData.kind = kind
      into.add(m)
    }
  into.position.set(x, y, -z)
  return into
}

/** before.bin: one line of JSON, then for each kind the points (Int16), their colors (Uint8 sRGB) and the triangles (Uint16 or Uint32). */
export async function readBefore(url) {
  const raw = await (await fetch(url)).arrayBuffer(),
    bytes = new Uint8Array(raw),
    end = bytes.indexOf(10),
    head = JSON.parse(new TextDecoder().decode(bytes.subarray(0, end))),
    group = new T.Group()
  let at = end + 1
  const take = (Kind, n) => {
    const part = new Kind(raw.slice(at, at + n * Kind.BYTES_PER_ELEMENT))
    at += n * Kind.BYTES_PER_ELEMENT
    return part
  }
  for (const [kind, points, triangles] of head.kinds) {
    const P = Float32Array.from(take(Int16Array, points * 3), v => v * head.unit),
      C = new Float32Array(points * 3),
      rgb = take(Uint8Array, points * 3),
      c = new T.Color()
    for (let i = 0; i < points; i++) c.setRGB(rgb[i * 3] / 255, rgb[i * 3 + 1] / 255, rgb[i * 3 + 2] / 255, T.SRGBColorSpace).toArray(C, i * 3)
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(P, 3))
    g.setAttribute('color', new T.BufferAttribute(C, 3))
    g.setIndex(new T.BufferAttribute(take(points > 65535 ? Uint32Array : Uint16Array, triangles * 3), 1))
    group.add(new T.Mesh(g, skin[kind]))
  }
  return measure(group)
}

/** model.mjs: `export default function build(b) {}`, or `export const parts = {name: {pivot: [x,y,z], build(b) {}}}`. */
async function readCode(url) {
  const m = await import(`${url}?${Date.now()}`),
    group = new T.Group(),
    parts = {}
  if (!m.default && !m.parts) throw Error('model.mjs needs `export default function build(b)` or `export const parts`')
  const draw = (fn, at) => {
    const b = builder()
    fn(b)
    return meshes(b.done(false), new T.Group(), at)
  }
  if (m.default) group.add(draw(m.default))
  for (const [name, p] of Object.entries(m.parts || {})) {
    parts[name] = draw(b => p.build(b), p.pivot)
    parts[name].name = name
    parts[name].userData = {pivot: p.pivot, on: p.on}
  }
  for (const p of Object.values(parts)) {
    const under = parts[p.userData.on]
    if (p.userData.on && !under) throw Error(`part ${p.name}: there is no part "${p.userData.on}" to sit on`)
    if (under) p.position.sub(new T.Vector3(under.userData.pivot[0], under.userData.pivot[1], -under.userData.pivot[2]))
    ;(under || group).add(p)
  }
  return measure(group, parts)
}

/** model.glb: colors from the materials or the vertices, glow where a material has an emissive color, glass where it is transparent. An object
 *  with the name of a part in info.json becomes that part and turns round its own origin. */
async function readGlb(url, names = []) {
  const {scene} = await new GLTFLoader().loadAsync(`${url}?${Date.now()}`),
    group = new T.Group(),
    parts = {},
    warnings = new Set()
  scene.updateMatrixWorld(true)
  for (const name of names) {
    const node = scene.getObjectByName(name)
    if (node) group.add((parts[name] = new T.Group()))
    if (node) node.getWorldPosition(parts[name].position)
  }
  scene.traverse(m => {
    if (!m.isMesh) return
    if (Array.isArray(m.material)) throw Error('model.glb: one material for each mesh, please')
    if (m.material.map) warnings.add('model.glb has a texture. Use flat colors only.')
    const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrixWorld),
      n = g.attributes.position.count,
      own = g.attributes.color,
      C = new Float32Array(n * 3),
      {color, emissive, transparent, opacity} = m.material
    for (let i = 0; i < n; i++) {
      C[i * 3] = color.r * (own ? own.getX(i) : 1)
      C[i * 3 + 1] = color.g * (own ? own.getY(i) : 1)
      C[i * 3 + 2] = color.b * (own ? own.getZ(i) : 1)
    }
    const clean = new T.BufferGeometry()
    clean.setAttribute('position', g.attributes.position)
    clean.setAttribute('color', new T.BufferAttribute(C, 3))
    clean.computeVertexNormals()
    let owner = m
    while (owner && !parts[owner.name]) owner = owner.parent
    const into = owner ? parts[owner.name] : group
    if (owner) clean.translate(...into.position.toArray().map(v => -v))
    into.add(new T.Mesh(clean, skin[transparent && opacity < 0.95 ? 'glass' : emissive?.getHex() ? 'glow' : 'solid']))
  })
  return {...measure(group, parts), warnings: [...warnings]}
}

export async function readAfter({slug, files, parts}) {
  const at = `/studio/models/${slug}/`
  if (files.includes('model.mjs')) return readCode(at + 'model.mjs')
  if (files.includes('model.glb')) return readGlb(at + 'model.glb', parts)
  return null
}
