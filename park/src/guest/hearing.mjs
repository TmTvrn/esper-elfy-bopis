// What the visitor hears: tells the sound where the camera is, and finds the train and the spring by name.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {wire, sound, source} from '../sound/index.mjs'
import {headcount} from '../people/walking-crowds.mjs'
import {setup} from '../sound/sound-map.mjs'
const EVERY = 150 // ms

export function makeHearing({cam, view, lighting, now}) {
  const c = ctx.groups.spring && new T.Box3().setFromObject(ctx.groups.spring).getCenter(new T.Vector3())
  setup({P: ctx.P, spring: c && [c.x, 8, -c.z], count: headcount})
  wire(document.getElementById('sound'), document.getElementById('volume'))
  let heard = 0,
    coaches
  return t => {
    if (t - heard < EVERY) return
    heard = t
    // the train is heard from its nearest middle coach
    coaches ??= Object.values(ctx.groups).flatMap(g => g.children.filter(o => /^express \d car 2$/.test(o.name)))
    let near,
      best = Infinity
    for (const {position} of coaches) {
      const d = position.distanceTo(cam.position)
      if (d < best) {
        best = d
        near = position
      }
    }
    if (near) source('train', near.x, near.y + 1.5, -near.z)
    const {origin} = view
    sound({
      camera: {x: cam.position.x, y: cam.position.y, z: -cam.position.z, yaw: view.yaw},
      level: view.deck,
      cut: view.cut,
      focus: origin && {x: origin.x, z: -origin.z},
      night: lighting.options.night,
      hour: lighting.hour,
      t: now(),
    })
  }
}
