// A room rebuilt after its finished picture: several pieces, each in its own file, with their own lamps, shade and reflections.
// Every piece has `ready` and `build()`, which gives {group, tick?}. Everything is built in the room's own frame: 0 is on the floor under
// the camera of the room's view, x runs right, y up, -z away from you, in meters. studio/scene/README.md says how to work on one.
import * as T from 'three'
import {lightRoom, shadeRoom, mirrorRoom, halos, room} from './room-light.mjs'
import {reflect} from './materials.mjs'

/** origin: 0 of the room in the world. shade: the box [x0,y0,z0,x1,y1,z1] of the room for which shade is worked out. eye: from where reflections look around. */
export function finishedRoom({name, origin, shade, eye, pieces, light}) {
  /** Builds every piece that is `ready` into one group. */
  function build(only) {
    const group = new T.Group()
    group.name = name
    group.position.set(...origin)
    const ticks = []
    for (const [key, piece] of Object.entries(pieces)) {
      if (!piece.ready || (only && !only.includes(key))) continue
      const {group: g, tick} = piece.build()
      g.name = key
      group.add(g)
      if (tick) ticks.push(tick)
    }
    group.userData.tick = t => {
      room.uTime.value = t
      for (const f of ticks) f(t)
    }
    return group
  }
  /** Lamps, soft shade and reflections. `around` is everything else that stands in the room. */
  function lit(renderer, world, group, around = []) {
    lightRoom(group, light)
    const meshes = [...around]
    group.updateMatrixWorld(true)
    group.traverse(m => m.isMesh && !m.material.transparent && !m.userData.moving && meshes.push(m))
    shadeRoom(meshes, shade.map((v, i) => v + origin[i % 3]))
    reflect(mirrorRoom(renderer, world, new T.Vector3(...eye).add(new T.Vector3(...origin))))
    const old = group.getObjectByName('halos')
    if (old) (old.removeFromParent(), old.geometry.dispose(), old.material.dispose())
    group.add(halos(group, m => m.name === 'pbr lamp'))
  }
  return {build, light: lit}
}
