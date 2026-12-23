// The moving parts of the Midway.
import * as T from 'three'
import {ctx} from '../../core/scene-context.mjs'
import {part} from '../../core/relocation.mjs'
import {runNearCamera} from '../../motion/near-camera.mjs'
import {plain, mark, add} from '../../motion/machine-kit.mjs'

// Midway: the ring of keys over the bandstand turns, and the bulbs chase.
export function runMidway() {
  runNearCamera('midway wheel', '1', () => {
    let mesh = null
    for (const g of Object.values(ctx.groups))
      g.traverse(o => {
        if (o.name === 'Quintet • wind-up bandstand' && !(mesh?.geometry.attributes.position.count > o.geometry.attributes.position.count))
          mesh = o
      })
    if (!mesh) return null
    const p = mesh.geometry.attributes.position,
      ix = mesh.geometry.index,
      n = (ix ? ix.count : p.count) / 3,
      take = [],
      rest = [],
      v = new T.Vector3(),
      c = new T.Vector3()
    // The ring lies flat in the module's own frame: centre (.25, 5.369), 2.5 to 3.45 m out, 3.9 to 4.5 up.
    for (let f = 0; f < n; f++) {
      c.set(0, 0, 0)
      for (let k = 0; k < 3; k++) c.add(v.fromBufferAttribute(p, ix ? ix.getX(3 * f + k) : 3 * f + k))
      c.divideScalar(3)
      const r = Math.hypot(c.x - 0.25, Math.abs(c.z) - 5.369)
      ;(r > 2.45 && r < 3.47 && c.y > 3.85 && c.y < 4.55 ? take : rest).push(f)
    }
    if (take.length < 300) return null
    const ring = part(mesh, take)
    mesh.geometry = part(mesh, rest).geometry
    ring.geometry.computeBoundingBox()
    const cz = ring.geometry.boundingBox.getCenter(v).z
    const centre = new T.Vector3(0.25, 0, Math.sign(cz) * 5.369),
      hub = new T.Group()
    hub.name = 'midway wheel'
    hub.position.copy(mesh.position).add(centre)
    ring.position.copy(centre).negate()
    mark(ring, 'key ring')
    hub.add(ring)
    mesh.parent.add(hub)
    return t => {
      hub.rotation.y = t * 0.09
    }
  })
  runNearCamera('midway bulbs', '1', () => {
    const at = [],
      M = new T.Matrix4(),
      s = new T.Vector3(),
      p = new T.Vector3(),
      q = new T.Quaternion()
    for (const g of Object.values(ctx.groups))
      g.traverse(o => {
        if (!o.isInstancedMesh || o.name !== 'seed' || !o.material.isMeshBasicMaterial) return
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, M)
          M.premultiply(o.matrixWorld).decompose(p, q, s)
          if (s.x > 0 && s.x < 0.07 && p.x > 25.7 && p.x < 40.4 && -p.z > 24 && -p.z < 43 && p.y > 8 && p.y < 10.6) at.push(p.clone())
        }
      })
    if (at.length < 12) return null
    const lamps = new T.InstancedMesh(
      new T.IcosahedronGeometry(0.075, 0),
      plain('#ffffff', {transparent: true, opacity: 0.85, depthWrite: false, blending: T.AdditiveBlending}),
      at.length,
    )
    const c = new T.Color()
    at.forEach((p, i) => {
      lamps.setMatrixAt(i, M.makeTranslation(p))
      lamps.setColorAt(i, c.set('#000'))
    })
    add('1', mark(lamps, 'chasing bulbs'))
    const warm = new T.Color('#ffe7a0')
    return t => {
      const step = Math.floor(t * 6)
      at.forEach((p, i) => lamps.setColorAt(i, c.copy(warm).multiplyScalar(t > 0 && (i + step) % 3 === 0 ? 0.9 : 0)))
      lamps.instanceColor.needsUpdate = true
    }
  })
}
