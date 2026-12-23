// A figure is one skinned mesh of the park's solid paint and one of its glowing paint, however many joints it has:
// every part is drawn with the prop kit in figure coordinates (front looks along -z, as a prop does) and rides one bone.
import * as T from 'three'
import {builder, solid, lit} from '../../../core/prop-kit.mjs'

export const INK = '#1b1030',
  WHITE = '#fffdf4'

/** F.bone(name, parent, [x,y,z]) is a joint; F.draw(name, fn) draws what rides it; F.done() is the figure. */
export function figureMaker() {
  const joints = [{name: 'root', parent: null, at: [0, 0, 0]}],
    drawn = []
  const index = name => joints.findIndex(j => j.name === name)
  const F = {
    bone(name, parent, at) {
      joints.push({name, parent: parent || 'root', at})
      return F
    },
    draw(name, fn) {
      const b = builder()
      fn(b)
      drawn.push({bone: index(name), geo: b.done(false)})
      return F
    },
    done(radius = 1.6) {
      const bones = joints.map(j => Object.assign(new T.Bone(), {name: j.name}))
      joints.forEach((j, i) => {
        const up = j.parent && joints[index(j.parent)]
        bones[i].position.set(j.at[0] - (up?.at[0] || 0), j.at[1] - (up?.at[1] || 0), -(j.at[2] - (up?.at[2] || 0)))
        if (up) bones[index(j.parent)].add(bones[i])
      })
      const group = new T.Group(),
        skeleton = new T.Skeleton(bones),
        meshes = []
      group.add(bones[0])
      group.updateMatrixWorld(true)
      skeleton.calculateInverses()
      for (const [key, material] of [['solid', solid], ['glow', lit]]) {
        const mine = drawn.filter(d => d.geo[key])
        if (!mine.length) continue
        const geo = merge(mine, key),
          mesh = new T.SkinnedMesh(geo, material)
        mesh.bind(skeleton, new T.Matrix4())
        mesh.boundingSphere = new T.Sphere(new T.Vector3(0, radius * 0.6, 0), radius)
        mesh.boundingBox = new T.Box3(new T.Vector3(-radius, 0, -radius), new T.Vector3(radius, radius * 1.8, radius))
        group.add(mesh)
        meshes.push(mesh)
      }
      const by = Object.fromEntries(bones.map(b => [b.name, b])),
        rest = Object.fromEntries(bones.map(b => [b.name, b.position.clone()]))
      return {
        group,
        bones: by,
        rest,
        dispose() {
          for (const m of meshes) m.geometry.dispose()
          skeleton.dispose()
        },
      }
    },
  }
  return F
}

function merge(list, key) {
  const n = list.reduce((s, d) => s + d.geo[key].attributes.position.count, 0),
    P = new Float32Array(n * 3),
    N = new Float32Array(n * 3),
    C = new Float32Array(n * 3),
    I = new Uint16Array(n * 4),
    W = new Float32Array(n * 4)
  let at = 0
  for (const {bone, geo} of list) {
    const g = geo[key],
      count = g.attributes.position.count
    P.set(g.attributes.position.array, at * 3)
    N.set(g.attributes.normal.array, at * 3)
    C.set(g.attributes.color.array, at * 3)
    for (let i = at; i < at + count; i++) {
      I[i * 4] = bone
      W[i * 4] = 1
    }
    at += count
    g.dispose()
  }
  const out = new T.BufferGeometry()
  out.setAttribute('position', new T.BufferAttribute(P, 3))
  out.setAttribute('normal', new T.BufferAttribute(N, 3))
  out.setAttribute('color', new T.BufferAttribute(C, 3))
  out.setAttribute('skinIndex', new T.BufferAttribute(I, 4))
  out.setAttribute('skinWeight', new T.BufferAttribute(W, 4))
  return out
}
