// A whole jointed figure in one draw. The meshes stay where they are and are moved, hidden and recolored as before, but
// they are no longer drawn: each one is a bone of a single skinned mesh that carries a copy of all their vertices.
import * as T from 'three'

/** A lit, faceted, vertex-colored material whose `unlit` vertices show their plain color (lamps, eye glints). */
export function oneMaterial({roughness = 0.6, metalness = 0.06} = {}) {
  const m = new T.MeshStandardMaterial({vertexColors: true, roughness, metalness, flatShading: true, side: T.DoubleSide})
  m.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float unlit;\nvarying float vUnlit;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvUnlit = unlit;')
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUnlit;')
      .replace(
        '#include <opaque_fragment>',
        '#include <opaque_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, diffuseColor.rgb, vUnlit);',
      )
  }
  m.customProgramCacheKey = () => 'one-draw'
  return m
}

const plain = m => m && !Array.isArray(m) && !m.transparent && !m.map

/** Takes every plain mesh under `root` into one, added to root. radius: how far from root anything can reach. */
export function oneDraw(root, material, radius) {
  const bones = []
  root.traverse(o => o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && plain(o.material) && bones.push(o))
  const flat = bones.map(o => (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry)),
    starts = [0]
  for (const g of flat) starts.push(starts.at(-1) + g.attributes.position.count)
  const count = starts.at(-1),
    geo = new T.BufferGeometry(),
    attr = (name, size, Type = Float32Array) => {
      const a = new T.BufferAttribute(new Type(count * size), size)
      geo.setAttribute(name, a)
      return a
    },
    position = attr('position', 3),
    normal = attr('normal', 3),
    color = attr('color', 3),
    unlit = attr('unlit', 1),
    index = attr('skinIndex', 4, Uint16Array),
    weight = attr('skinWeight', 4),
    worn = [],
    c = new T.Color()
  function paint(i) {
    const m = bones[i].material,
      own = m.vertexColors && flat[i].attributes.color
    worn[i] = m
    for (let k = 0, v = starts[i]; v < starts[i + 1]; k++, v++) {
      if (own) c.fromBufferAttribute(own, k).multiply(m.color)
      else c.copy(m.color)
      color.setXYZ(v, c.r, c.g, c.b)
      unlit.array[v] = m.isMeshBasicMaterial ? 1 : 0
    }
    color.needsUpdate = unlit.needsUpdate = true
  }
  flat.forEach((g, i) => {
    const P = g.attributes.position,
      N = g.attributes.normal
    for (let k = 0, v = starts[i]; v < starts[i + 1]; k++, v++) {
      position.setXYZ(v, P.getX(k), P.getY(k), P.getZ(k))
      if (N) normal.setXYZ(v, N.getX(k), N.getY(k), N.getZ(k))
      index.array[v * 4] = i
      weight.array[v * 4] = 1
    }
    paint(i)
    if (g !== bones[i].geometry) g.userData.spare = true
  })
  for (const o of bones) o.layers.disableAll()

  const skeleton = new T.Skeleton(
      bones,
      bones.map(() => new T.Matrix4()),
    ),
    mesh = new T.SkinnedMesh(geo, material),
    update = skeleton.update
  const shown = o => {
    for (; o && o !== root; o = o.parent) if (!o.visible) return false
    return true
  }
  skeleton.update = function () {
    update.call(this)
    bones.forEach((o, i) => {
      // a hidden part shrinks to nothing; a lamp that changed material is painted again
      if (!shown(o)) this.boneMatrices.fill(0, i * 16, i * 16 + 16)
      else if (o.material !== worn[i]) paint(i)
    })
  }
  mesh.bind(skeleton, new T.Matrix4())
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), radius)
  root.add(mesh)
  return {
    mesh,
    free() {
      mesh.removeFromParent()
      skeleton.dispose()
      geo.dispose()
      for (const g of flat) if (g.userData.spare) g.dispose()
    },
  }
}
