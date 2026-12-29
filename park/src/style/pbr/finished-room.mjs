// A room rebuilt after its finished picture: several pieces, each in its own file, with their own lamps, shade and reflections.
// Every piece has `ready` and `build()`, which gives {group, tick?}. Everything is built in the room's own frame: 0 is on the floor under
// the camera of the room's view, x runs right, y up, -z away from you, in meters. studio/scene/README.md says how to work on one.
import * as T from 'three'
import {lightRoom, shadeRoom, mirrorRoom, darkMirror, halos, beam, openRoom} from './room-light.mjs'
import {reflect} from './materials.mjs'
import {light as park} from '../../render/light.mjs'

const evening = new T.Color()

/** origin: 0 of the room in the world. shade: the box [x0,y0,z0,x1,y1,z1] of the room for which shade is worked out. step: the size of its cubes, for large places. eye: from where reflections look around. */
export function finishedRoom({name, origin, shade, step, eye, pieces, light}) {
  let mine,
    sun // the color of an outdoor room's sun by day
  /** Builds every piece that is `ready` into one group. */
  function build(only) {
    mine = openRoom(mine)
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
    for (const b of light.beams ?? []) group.add(beam(b))
    group.userData.tick = t => {
      mine.uTime.value = t
      for (const f of ticks) f(t)
      if (sun) mine.uDomeC.value.copy(sun).multiply(evening.fromArray(park.uPkPaint.value.toArray?.() ?? park.uPkPaint.value)) // it goes down with the park's own daylight
    }
    return group
  }
  /** Lets the graphics card prepare the materials in the background. The room need not stand in the world yet. */
  function warm(renderer, world, group) {
    openRoom(mine)
    if (!mine.mirror) reflect(darkMirror(renderer))
    const was = renderer.getRenderTarget(),
      like = new T.WebGLRenderTarget(1, 1, {type: T.HalfFloatType}) // the lens and the mirror both draw into one like this
    renderer.setRenderTarget(like)
    const done = renderer.compileAsync(group, new T.PerspectiveCamera(), world)
    renderer.setRenderTarget(was)
    return done.catch(() => {}).then(() => like.dispose())
  }
  /** Lamps, soft shade and reflections. `around` is everything else that stands in the room. */
  async function lit(renderer, world, group, around = []) {
    openRoom(mine)
    lightRoom(group, light)
    if (light.dome?.sun) sun = mine.uDomeC.value.clone()
    const meshes = [...around]
    group.updateMatrixWorld(true)
    group.traverse(m => m.isMesh && !m.material.transparent && !m.userData.moving && meshes.push(m))
    await shadeRoom(meshes, shade.map((v, i) => v + origin[i % 3]), step)
    openRoom(mine) // another room may have been opened meanwhile
    // only the room itself stands in its reflections, not the whole park
    const others = world.children.filter(c => c !== group && !c.isLight && c.visible && !around.some(m => m === c || m.parent === c))
    for (const c of others) c.visible = false
    const lens = park.uPkLens.value,
      sky = world.background
    if (light.behind) world.background = new T.Color(light.behind) // what a deep room mirrors through its open sides, instead of the bright sky
    park.uPkLens.value = 0 // the picture must hold finished colors, not what the lens gets
    reflect(mirrorRoom(renderer, world, new T.Vector3(...eye).add(new T.Vector3(...origin))))
    if (light.mirror) for (const m of mine.made.values()) m.envMapIntensity = m.metalness > 0.5 ? light.mirror.metal : light.mirror.rest // a dark room: lacquer and stone mirror less of it than brass
    park.uPkLens.value = lens
    world.background = sky
    for (const c of others) c.visible = true
    const old = group.getObjectByName('halos')
    if (old) (old.removeFromParent(), old.geometry.dispose(), old.material.dispose())
    group.add(halos(group, m => m.name === 'pbr lamp', light.halo))
  }
  return {build, warm, light: lit}
}
