// Tells what moves, what can hide other things, and which materials are ordinary.
import * as T from 'three'
import {run} from '../../core/clock.mjs'

export const M = new T.Matrix4(),
  BOX = new T.Box3()
const hook = T.Material.prototype.onBeforeCompile,
  before = T.Object3D.prototype.onBeforeRender
export const shown = o => {
  for (; o; o = o.parent) if (!o.visible) return false
  return true
}

export function still(o) {
  if (o.isSkinnedMesh || o.isBatchedMesh || !o.frustumCulled || o.morphTargetInfluences || o.onBeforeRender !== before) return false
  const g = o.geometry
  if (!g?.attributes.position || g.isInstancedBufferGeometry) return false
  for (const a of Object.values(g.attributes)) if (a.isInstancedBufferAttribute) return false
  return true
}
// Things that switch off three's frustum test because they move. Where the shape on the card is the shape we know (it
// only sways a little, or the CPU moves it), it can still be left out by where it is now.
export const drifts = o =>
  !o.frustumCulled &&
  !o.isSkinnedMesh &&
  !o.isBatchedMesh &&
  !o.morphTargetInfluences &&
  o.onBeforeRender === before &&
  !o.geometry.isInstancedBufferGeometry &&
  !Object.values(o.geometry.attributes).some(a => a.isInstancedBufferAttribute) &&
  [].concat(o.material).every(m => !m.isShaderMaterial && (ordinary(m, o.geometry) || m.customProgramCacheKey().startsWith('sway ')))
// Hanging lamps and flags only turn where they hang (moves-small.mjs), so each copy can be culled by itself.
export const turns = o => o.isInstancedMesh && !o.frustumCulled && o.name.endsWith(' swaying') && drifts(o)

// What the clock moves: run it and see which places, instances or shapes changed.
export function movers(scene, view) {
  const state = o => [
    o.matrixWorld.elements.join(),
    o.visible,
    [].concat(o.material)
      .map(m => [m.color?.getHex(), m.emissive?.getHex(), m.emissiveIntensity, m.opacity, m.map?.offset.x, m.map?.offset.y])
      .join(),
    o.isInstancedMesh ? o.instanceMatrix.version + ':' + o.count : '',
    o.geometry?.attributes.position?.version,
  ]
  const at = new Map(),
    moved = new Set()
  scene.updateMatrixWorld(true)
  scene.traverse(o => {
    if (o.isMesh) at.set(o, state(o))
  })
  for (const t of [3.7, 11.3, 29.1]) {
    run(t, t, view)
    scene.updateMatrixWorld(true)
    for (const [o, a] of at) {
      const b = state(o)
      if (a.some((v, i) => v !== b[i])) moved.add(o)
    }
  }
  run(0, 0, view)
  scene.updateMatrixWorld(true)
  return moved
}
// The park's light (light.mjs) hooks every material but moves and cuts nothing, so those still count as ordinary. The
// built pieces share the figures' material, which only moves vertices that carry aPerson. Any other shader that moves and
// cuts nothing says so with userData.rigid.
export const ordinary = (m, g) => {
  if (m.onBeforeCompile === hook || m.userData.rigid) return true
  const k = m.customProgramCacheKey()
  return k === 'park ' || (k === 'park people-idle' && !g.attributes.aPerson)
}
export const solid = (m, g) =>
  !m.transparent &&
  !m.alphaTest &&
  !m.alphaMap &&
  !m.alphaHash &&
  m.opacity === 1 &&
  m.depthWrite &&
  m.depthTest &&
  m.colorWrite &&
  ordinary(m, g) &&
  !m.isShaderMaterial &&
  !m.wireframe &&
  !m.displacementMap &&
  !m.clippingPlanes
