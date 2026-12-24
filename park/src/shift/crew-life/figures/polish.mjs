// Close to the lens a figure is smooth vinyl, not cut paper: round parts are shaded round, edges stay edges.
// Only for scenes that draw a figure by themselves (portraits, the clock-in, the office). In the park the crew keep the park's own paint.
import * as T from 'three'
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {solid} from '../../../core/prop-kit.mjs'

/** Gives the figure's painted parts a soft skin. env: a prefiltered room to mirror. Returns what takes it off again. */
export function polish(group, {env = null, crease = 0.75, shine = 0.5} = {}) {
  const paint = new T.MeshPhysicalMaterial({vertexColors: true, roughness: shine, clearcoat: 0.18, clearcoatRoughness: 0.35, specularIntensity: 0.6, envMap: env, envMapIntensity: 0.55})
  const worn = []
  group.traverse(m => {
    if (m.material !== solid) return
    // the park's paint makes its own flat normals, so rounding these does not change the figure anywhere else
    if (!m.geometry.userData.round) toCreasedNormals(m.geometry, crease).attributes.normal.needsUpdate = true
    m.geometry.userData.round = true
    m.material = paint
    worn.push(m)
  })
  return () => {
    for (const m of worn) m.material = solid
    paint.dispose()
  }
}
