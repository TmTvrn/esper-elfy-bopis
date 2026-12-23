// Stars and puffs: what a cartoon shows instead of a bruise. One batch for all of them.
import * as T from 'three'

const MOST = 96,
  COLORS = ['#ffd94a', '#fff3c4', '#ff9f7a', '#a2f8e5'].map(c => new T.Color(c))

function star() {
  const s = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 + Math.PI / 2,
      r = i % 2 ? 0.45 : 1
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
  }
  return new T.ExtrudeGeometry(s, {depth: 0.34, bevelEnabled: false}).translate(0, 0, -0.17)
}

export function createStars(scene) {
  const geometry = star(),
    material = new T.MeshBasicMaterial({toneMapped: false}),
    mesh = new T.InstancedMesh(geometry, material, MOST),
    list = [],
    M = new T.Matrix4(),
    P = new T.Vector3(),
    Q = new T.Quaternion(),
    E = new T.Euler(),
    S = new T.Vector3()
  mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(MOST * 3).fill(1), 3)
  mesh.frustumCulled = false
  mesh.name = 'stars'
  mesh.userData.moving = true
  mesh.count = 0
  scene.add(mesh)
  let n = 0
  const add = s => {
    if (list.length >= MOST) list.shift()
    s.color = COLORS[n++ % COLORS.length]
    list.push(s)
  }
  return {
    /** A burst where something was hit. */
    burst(x, y, z, count = 8, power = 1) {
      for (let i = 0; i < count; i++) {
        const a = (i / count) * 6.28 + Math.random() * 0.5,
          up = 0.3 + Math.random() * 0.9
        add({
          at: new T.Vector3(x, y, z),
          v: new T.Vector3(Math.cos(a) * 2.6 * power, up * 3 * power, Math.sin(a) * 2.6 * power),
          t: 0,
          life: 0.5 + Math.random() * 0.35,
          size: 0.045 + Math.random() * 0.05,
        })
      }
    },
    /** A ring of stars round a dizzy head; at() gives its place, and answers null when it is over. */
    ring(at, count = 4) {
      for (let i = 0; i < count; i++) add({ring: at, t: 0, off: (i / count) * 6.28, size: 0.055, life: Infinity})
    },
    frame(dt) {
      for (let i = list.length - 1; i >= 0; i--) {
        const s = list[i]
        s.t += dt
        if (s.t > s.life || (s.ring && !s.ring())) {
          list.splice(i, 1)
          continue
        }
        if (s.v) {
          s.v.y -= 6 * dt
          s.at.addScaledVector(s.v, dt)
        }
      }
      mesh.count = list.length
      if (!list.length) return
      list.forEach((s, i) => {
        let k = s.size
        if (s.ring) {
          const c = s.ring(),
            a = s.off + s.t * 4.6
          P.set(c.x + Math.cos(a) * 0.3, c.y + Math.sin(a * 2) * 0.03, c.z + Math.sin(a) * 0.3)
          k *= Math.min(1, s.t * 5)
        } else {
          P.copy(s.at)
          k *= Math.min(1, (s.life - s.t) * 5, s.t * 14)
        }
        mesh.setMatrixAt(i, M.compose(P, Q.setFromEuler(E.set(0, s.t * 5 + i, s.t * 3)), S.setScalar(Math.max(0.001, k))))
        mesh.setColorAt(i, s.color)
      })
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
    },
    end() {
      scene.remove(mesh)
      mesh.dispose()
      geometry.dispose()
      material.dispose()
    },
  }
}
