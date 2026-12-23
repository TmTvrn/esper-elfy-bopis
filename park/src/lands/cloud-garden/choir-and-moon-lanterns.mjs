// The moving parts of the Cloud Garden: the chimes of the Crystal Choir and the lanterns of Pellune Den.
import * as T from 'three'
import {ctx} from '../../core/scene-context.mjs'
import {sway} from '../../motion/spring-boats.mjs'
import {runNearCamera} from '../../motion/near-camera.mjs'
import {hung} from '../../motion/machine-kit.mjs'

// Crystal Choir: the forty chimes swing in turn and light as they pass the note along.
export function runChoir() {
  runNearCamera('choir chimes', '2', () => {
    let m = null
    for (const g of Object.values(ctx.groups))
      g.traverse(o => {
        if (o.isInstancedMesh && o.count === 40 && o.material.emissive?.getHexString() === '1c1c2a') m = o
      })
    if (!m) return null
    m.userData.moving = true
    m.frustumCulled = false
    const M = new T.Matrix4(),
      c = new T.Color(),
      white = new T.Color('#ffffff')
    const rest = Array.from({length: 40}, (_, i) => {
      m.getMatrixAt(i, M)
      const p = new T.Vector3(),
        q = new T.Quaternion(),
        s = new T.Vector3()
      M.decompose(p, q, s)
      m.getColorAt(i, c)
      return {p, q, s, top: p.clone().setY(p.y + s.y), colour: c.clone()}
    })
    const tip = new T.Quaternion(),
      q = new T.Quaternion(),
      p = new T.Vector3(),
      axis = new T.Vector3()
    return t => {
      rest.forEach((r, i) => {
        // A note runs round the rail: each chime is struck as it goes by, then rings down.
        const since = (((t - i * 0.16) % 8) + 8) % 8,
          struck = t >= i * 0.16,
          amp = struck ? Math.exp(-since * 0.9) : 0
        axis.set(Math.cos(i * 2.4), 0, Math.sin(i * 2.4))
        tip.setFromAxisAngle(axis, 0.11 * amp * Math.sin(since * 7))
        p.copy(r.p).sub(r.top).applyQuaternion(tip).add(r.top)
        m.setMatrixAt(i, M.compose(p, q.copy(tip).multiply(r.q), r.s))
        m.setColorAt(i, c.copy(r.colour).lerp(white, 0.55 * Math.exp(-since * 3) * (struck ? 1 : 0)))
      })
      m.instanceMatrix.needsUpdate = true
      m.instanceColor.needsUpdate = true
    }
  })
}

// Pellune Den: the three moon lanterns sway on their cords.
export function runMoonLanterns() {
  runNearCamera('moon lanterns', '2', () => {
    const F = ctx.D.levels['2']
    const pit = [-30.9, 23.95]
    const hangs = [[-2.12, -2.1], [1.36, -2.1], [-0.04, -0.95]]
      .map(([dx, dz], i) => {
        const x = pit[0] + dx,
          z = pit[1] + dz
        const g = hung({
          name: 'moon lantern ' + i,
          src: 'artCloud',
          box: [x - 0.42, z - 0.42, 0.84, 0.84],
          y: [F + 1.95, F + 4.1],
          pivot: [x, F + 4.08, z],
        })
        return g && {g, p: g.position.clone(), i}
      })
      .filter(Boolean)
    return hangs.length
      ? t => {
          for (const h of hangs) h.g.rotation[h.i % 2 ? 'x' : 'z'] = 0.045 * sway(t, 4.6 + h.i * 0.7, h.i * 2)
        }
      : null
  })
}
