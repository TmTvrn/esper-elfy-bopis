// What a crash does to your own cart: the corner that took it gives way and stays bent, a wheel loses its cover, and the boxes
// that rode on top fly off and lie where the rules say they fell. The cart's model belongs to drive/; it has a pivot per corner.
import * as T from 'three'
import {drop} from '../order-packs.mjs'

export const CRUMPLE = {
  in: 0.085, // meters a corner is pushed in when it has had it
  down: 0.05,
  twist: 0.42, // radians
  spring: 260, // a fresh dent wobbles before it stays
  calm: 9,
  flight: 0.62, // seconds a box is in the air
}
// how much each corner takes of a dent in front, on the left and on the right; x to the right, z to the back
const SHARE = {fl: [1, 0.8, 0], fr: [0.85, 0, 0.8], bl: [0, 0.55, 0], br: [0, 0, 0.55]},
  SIDE = {fl: [-1, -1], fr: [1, -1], bl: [-1, 1], br: [1, 1]}

export function createCartDamage({kit, pile, stars}) {
  const bent = Object.fromEntries(Object.keys(SHARE).map(k => [k, {now: 0, v: 0, rest: null}])),
    boxes = new Map(), // the rules' fallen box -> what is seen of it
    covers = []
  let coverless = false,
    model = null
  const cart = () => kit.stage?.cart
  function corners(damage, dt) {
    const c = cart()
    if (!c?.userData.corners) return
    if (c !== model) {
      model = c
      for (const k in bent) bent[k].rest = null
    }
    for (const [k, [f, l, r]] of Object.entries(SHARE)) {
      const q = bent[k],
        p = c.userData.corners[k],
        want = Math.min(1, damage.front * f + damage.left * l + damage.right * r)
      q.rest ??= p.position.clone()
      if (kit.still) q.now = want
      else {
        q.v += ((want - q.now) * CRUMPLE.spring - q.v * CRUMPLE.calm) * dt
        q.now += q.v * dt
      }
      const [x, z] = SIDE[k],
        n = q.now
      p.position.set(q.rest.x - x * n * CRUMPLE.in, q.rest.y - n * CRUMPLE.down, q.rest.z - z * n * CRUMPLE.in)
      p.rotation.set(z * n * CRUMPLE.twist * 0.6, x * n * CRUMPLE.twist * 0.8, -x * z * n * CRUMPLE.twist * 0.5)
    }
  }
  /** The cover of a wheel comes off once, rolls away and falls over. */
  function cover(day) {
    const c = cart(),
      wheel = c?.userData.wheels?.[1]
    if (!wheel || coverless) return
    coverless = true
    const mesh = new T.Mesh(
      new T.CylinderGeometry(0.075, 0.065, 0.018, 10).rotateZ(Math.PI / 2),
      new T.MeshStandardMaterial({color: '#ffd36b', metalness: 0.5, roughness: 0.35, flatShading: true}),
    )
    mesh.matrixAutoUpdate = false
    kit.scene.add(mesh)
    const at = (wheel.turn || wheel).getWorldPosition(new T.Vector3()),
      yaw = day.me.yaw
    at.y += 0.05
    covers.push({
      mesh,
      body: pile.add({
        shapes: [{box: [0.018, 0.14, 0.14]}, {box: [0.016, 0.1, 0.1]}],
        at,
        turn: new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -yaw),
        v: [Math.sin(yaw) * 2.8 + Math.cos(yaw) * 1.2, 1.8, -Math.cos(yaw) * 2.8 + Math.sin(yaw) * 1.2],
        spin: [-Math.cos(yaw) * 26, 0, -Math.sin(yaw) * 26],
        mass: 0.4,
        bounce: 0.45,
        wear(matrix) {
          mesh.matrix.copy(matrix)
          mesh.matrixWorldNeedsUpdate = true
        },
        tag: {what: 'cover', size: 'S'},
      }),
    })
    pile.stir = true
  }
  function fallen(day) {
    const list = day.fallen || []
    for (const [f, b] of boxes)
      if (!list.includes(f)) {
        if (b.body) pile.drop(b.body)
        drop(b.mesh)
        boxes.delete(f)
      }
    for (const f of list) {
      if (boxes.has(f)) continue
      const mesh = kit.goods.copy(f.key),
        size = mesh.size || [0.3, 0.24, 0.26],
        k = Math.min(1, 0.42 / Math.max(...size)),
        y = kit.world.levels[f.l] + 0.08,
        to = new T.Vector3(f.x, y + (size[1] * k) / 2, -f.z),
        inner = new T.Group()
      // goods stand on their base; a body turns about its middle
      mesh.scale.setScalar(k)
      mesh.position.y = (-size[1] * k) / 2
      inner.add(mesh)
      inner.matrixAutoUpdate = false
      kit.scene.add(inner)
      const row = {mesh: inner, body: null}
      boxes.set(f, row)
      const c = cart(),
        from = c && c.position.distanceTo(to) < 6 ? c.position.clone().setY(y + 1) : null
      if (!from || kit.still) {
        inner.matrix.makeTranslation(to.x, to.y, to.z)
        inner.matrixWorldNeedsUpdate = true
        continue
      }
      pile.around(f.l, f.x, f.z, 4)
      const T0 = CRUMPLE.flight
      row.body = pile.add({
        shapes: [{box: size.map(s => s * k * 0.96)}],
        at: from,
        turn: new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.random() * 6),
        v: [(to.x - from.x) / T0, (to.y - from.y) / T0 + 6.5 * T0, (to.z - from.z) / T0],
        spin: [Math.random() * 9 - 4.5, Math.random() * 6 - 3, Math.random() * 9 - 4.5],
        mass: 1.5,
        bounce: 0.28,
        grip: 0.9,
        drag: 0,
        wear(matrix) {
          inner.matrix.copy(matrix)
          inner.matrixWorldNeedsUpdate = true
        },
        tag: {what: 'box', size: 'M'},
      })
      pile.stir = true
      stars.burst(from.x, from.y, from.z, 4, 0.6)
    }
  }
  return {
    frame(day, dt) {
      const d = day.damage
      if (d) {
        corners(d, Math.min(dt, 1 / 30))
        if (d.wheel > 0.2) cover(day)
        if (!d.wheel) coverless = false
      }
      fallen(day)
    },
    end() {
      for (const k in bent) {
        const p = model?.userData.corners?.[k]
        if (p && bent[k].rest) {
          p.position.copy(bent[k].rest)
          p.rotation.set(0, 0, 0)
        }
      }
      for (const b of boxes.values()) {
        kit.scene.remove(b.mesh)
        drop(b.mesh)
      }
      for (const c of covers) {
        kit.scene.remove(c.mesh)
        c.mesh.geometry.dispose()
        c.mesh.material.dispose()
      }
      boxes.clear()
    },
  }
}
