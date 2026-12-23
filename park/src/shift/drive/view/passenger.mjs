// The scooter's passenger: a small glowing sprout under a glass dome on the dash. It leans with every bend, lies back when the
// scooter leaps, and its petals open as the charge climbs. The nearest thing a Zoomkin has to a dial.
import * as T from 'three'
import {CHARGE_COLORS} from './cart-model.mjs'
import {createSpring} from './spring.mjs'

const PETALS = 5
export function createPassenger() {
  const root = new T.Group(),
    dome = new T.Mesh(
      new T.SphereGeometry(0.053, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      new T.MeshStandardMaterial({color: '#bff4ff', transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false}),
    ),
    skin = new T.MeshBasicMaterial({color: '#7fe8b0', toneMapped: false}),
    petal = new T.MeshBasicMaterial({color: CHARGE_COLORS[1], toneMapped: false, side: T.DoubleSide}),
    soil = new T.Mesh(new T.CylinderGeometry(0.046, 0.046, 0.004, 24), new T.MeshStandardMaterial({color: '#3b2740', roughness: 1})),
    sprout = new T.Group(),
    neck = new T.Group(),
    stalk = new T.Mesh(new T.CylinderGeometry(0.0028, 0.0045, 0.024, 8).translate(0, 0.012, 0), skin),
    upper = new T.Mesh(new T.CylinderGeometry(0.0024, 0.0028, 0.012, 8).translate(0, 0.006, 0), skin),
    seed = new T.Mesh(
      new T.SphereGeometry(0.0062, 14, 10).translate(0, 0.014, 0),
      new T.MeshBasicMaterial({color: '#fff6d8', toneMapped: false}),
    ),
    leaf = new T.SphereGeometry(0.0075, 10, 8).scale(0.62, 1.5, 0.22).translate(0, 0.0105, 0),
    leaves = Array.from({length: PETALS}, (_, i) => {
      const turn = new T.Group(),
        m = new T.Mesh(leaf, petal)
      turn.rotation.y = (i * 2 * Math.PI) / PETALS
      turn.position.y = 0.013
      turn.add(m)
      neck.add(turn)
      return m
    })
  neck.position.y = 0.024
  neck.add(upper, seed)
  sprout.add(stalk, neck)
  dome.renderOrder = 5
  root.add(soil, sprout, dome)
  const side = createSpring(95, 6),
    back = createSpring(95, 6),
    open = createSpring(60, 8),
    colors = CHARGE_COLORS.map(c => new T.Color(c))
  return {
    root,
    frame(ride, dt, now, share) {
      const a = side.step(-(ride.turning * ride.speed) / 26, dt) * 1.3,
        b = back.step(-ride.squeeze * 0.5 + Math.min(1, ride.speed / ride.top || 0) * 0.35, dt),
        o = open.step(0.12 + 0.88 * Math.max(ride.charge, ride.boost), dt)
      sprout.rotation.set(b * 0.7, 0, -a * 0.6 + Math.sin(now * 1.7) * 0.05 * share)
      neck.rotation.set(b * 0.8, 0, -a * 0.9 + Math.sin(now * 2.3) * 0.07 * share)
      for (const m of leaves) {
        m.rotation.x = 0.12 + o * 1.25
        m.scale.setScalar(0.75 + o * 0.45)
      }
      petal.color.lerp(colors[ride.boost ? 2 : ride.tier || 1], Math.min(1, dt * 10))
    },
    end() {
      root.traverse(q => {
        if (!q.isMesh) return
        q.geometry.dispose()
        q.material.dispose()
      })
    },
  }
}
