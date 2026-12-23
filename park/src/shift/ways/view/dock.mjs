// The dock and the scooters standing in it.
import * as T from 'three'
import './fittings.mjs'
import '../../drive/view/vehicle-models.mjs'
import {piece, plate, free, INK, MINT, CREAM} from '../../stage/stage-kit.mjs'

export function createDockView(kit, world, dock) {
  const root = new T.Group(),
    y = world.levels[dock.at.l] + 0.06
  root.name = 'ways | dock'
  const rail = piece('ways_dock')
  rail.position.set(dock.at.x, y, -dock.at.z)
  rail.rotation.y = -dock.at.yaw
  const sign = plate('SCOOTERS  ·  CREW', 1.5, 0.24, {bg: INK, fg: MINT, px: 512, size: 0.62}),
    note = plate('BRING IT BACK. IT GETS LONELY.', 1.5, 0.12, {bg: CREAM, px: 512, size: 0.62})
  sign.position.set(0, 1.56, 0.47)
  note.position.set(0, 1.36, 0.47)
  sign.rotation.y = note.rotation.y = Math.PI
  rail.add(sign, note)
  root.add(rail)
  const scooters = dock.places.map((p, i) => {
    const g = piece('ride_scooter'),
      lamp = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), new T.MeshBasicMaterial({toneMapped: false}))
    g.position.set(p.x, y, -p.z)
    g.rotation.y = -p.yaw
    lamp.position.set((i - 1) * 0.8, 0.86, 0.45)
    rail.add(lamp)
    root.add(g)
    return {g, lamp, drop: 0}
  })
  kit.scene.add(root)
  function frame(day, dt) {
    root.visible = day.me.l === dock.at.l
    dock.tick(dt)
    dock.places.forEach((p, i) => {
      const s = scooters[i]
      // one that comes home settles onto its bay
      if (p.here && !s.g.visible) s.drop = kit.still ? 0 : 1
      s.drop = Math.max(0, s.drop - dt * 1.8)
      s.g.visible = p.here
      s.g.position.y = y + s.drop * s.drop * 0.7 + (kit.still ? 0 : Math.sin(day.t * 2 + i * 2) * 0.008)
      s.lamp.material.color.set(p.here ? '#7dff9a' : '#5a4a70')
    })
  }
  return {
    frame,
    dispose() {
      free(root)
      root.removeFromParent()
    },
  }
}
