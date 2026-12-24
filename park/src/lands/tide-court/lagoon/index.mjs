// The finished Little Lagoon, one file for each set piece. Everything is built in the room's own frame: 0 is on the floor under the camera
// of view `artLagoon`, x runs right, y up, -z away from you, in meters. studio/scene/README.md says how to work on it.
import * as T from 'three'
import {lightRoom, shadeRoom, mirrorRoom, halos, room} from '../../../style/pbr/room-light.mjs'
import {reflect} from '../../../style/pbr/materials.mjs'
import * as floor from './floor.mjs'
import * as ceiling from './ceiling.mjs'
import * as crystals from './crystals.mjs'
import * as submarine from './submarine.mjs'
import * as table from './table.mjs'
import * as sniffle from './sniffle.mjs'
import * as shelves from './shelves.mjs'
import * as washroom from './washroom.mjs'
import * as crew from './crew.mjs'
import {LIGHT} from './light.mjs'

export const ORIGIN = [-30.5, 0.08, -40]
export const PIECES = {floor, ceiling, crystals, submarine, table, sniffle, shelves, washroom, crew}
/** Shade is worked out for this box of the room frame: x0 y0 z0 x1 y1 z1. */
const BOX = [-6, -0.1, -12, 7, 4.8, 0.4]

/** Builds every piece that is `ready` into one group. */
export function buildLagoon(only) {
  const group = new T.Group()
  group.name = 'Little Lagoon'
  group.position.set(...ORIGIN)
  const ticks = []
  for (const [name, piece] of Object.entries(PIECES)) {
    if (!piece.ready || (only && !only.includes(name))) continue
    const {group: g, tick} = piece.build()
    g.name = name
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
export function lightLagoon(renderer, world, group, around = []) {
  lightRoom(group, LIGHT)
  const meshes = [...around]
  group.updateMatrixWorld(true)
  group.traverse(m => m.isMesh && !m.material.transparent && !m.userData.moving && meshes.push(m))
  shadeRoom(meshes, BOX.map((v, i) => v + ORIGIN[i % 3]))
  reflect(mirrorRoom(renderer, world, new T.Vector3(0.1, 1.5, -2.6).add(new T.Vector3(...ORIGIN))))
  const old = group.getObjectByName('halos')
  if (old) (old.removeFromParent(), old.geometry.dispose(), old.material.dispose())
  group.add(halos(group, m => m.name === 'pbr lamp'))
}
