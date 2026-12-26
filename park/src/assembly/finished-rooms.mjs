// Rooms rebuilt after their finished picture (style/pbr/finished-room.mjs). They come last: the park is built as ever, then the old things
// are taken out of these spots and the new room is set in. Products, guests and whatever the plan decides stay.
import * as T from 'three'
import {clearAway} from '../core/clear-away.mjs'
import {every} from '../core/clock.mjs'
import {keyRoom, light as park, wireLight} from '../render/light.mjs'
import * as lagoon from '../lands/tide-court/lagoon/index.mjs'
import * as theatre from '../lands/grin/theatre-room/index.mjs'
import * as band from '../lands/midway/band-room/index.mjs'
import * as choir from '../lands/cloud-garden/choir-room/index.mjs'
import * as dining from '../lands/canopy-market/dining-room/index.mjs'
import * as den from '../lands/cloud-garden/den-room/index.mjs'
import * as vault from '../lands/collectors-quarter/vault-room/index.mjs'
import * as checkouts from '../lands/star-post/checkouts/index.mjs'
import * as falls from '../lands/pipe-row/falls-room/index.mjs'
import * as dig from '../lands/diggings/fossil-dig/index.mjs'
import * as arrival from '../outdoors/arrival-room/index.mjs'

const ROOMS = [lagoon, theatre, band, choir, den, vault, checkouts, falls, dig, dining, arrival]
const inside = new T.Vector3()

/** Builds the rooms and lets their materials get ready, then swaps them in. Call light() when the park's own light stands, before the pictures are dropped from memory. */
export async function setFinishedRooms(world, renderer) {
  const built = ROOMS.map(room => room.build())
  for (const group of built) wireLight(group)
  await Promise.all(ROOMS.map((room, i) => room.warm(renderer, world, built[i])))
  const list = ROOMS.map((room, i) => {
    const o = room.ORIGIN,
      put = b => b.map((v, i) => v + o[i % 3]),
      group = built[i]
    clearAway(world, room.CLEAR.map(r => ({...r, box: put(r.box)})))
    world.add(group)
    every(group.userData.tick)
    group.userData.tick(0)
    return {room, group, inside: put(room.INSIDE)}
  })
  return {
    light(renderer) {
      for (const {room, group, inside: b} of list) {
        room.light(renderer, world, group)
        keyRoom([b[0], b[2], b[3], b[5]], room.KEY)
      }
    },
    /** Lets the lens look the way the room wants while the camera stands in it. Returns how to put it back. */
    look(lens, cam) {
      cam.getWorldPosition(inside)
      const here = list.find(({inside: b}) => inside.x > b[0] && inside.y > b[1] && inside.z > b[2] && inside.x < b[3] && inside.y < b[4] && inside.z < b[5])
      if (!here || !lens.quality) return () => {}
      // over the last meter the look changes little by little
      const b = here.inside,
        k = Math.min(1, inside.x - b[0], inside.z - b[2], b[3] - inside.x, b[5] - inside.z),
        toned = park.uPkToned.value,
        was = [() => (park.uPkToned.value = toned)]
      park.uPkToned.value = toned + (1 - toned) * k // after dark the park grows lighter, a finished room stays as deep as by day
      for (const [name, want] of Object.entries(here.room.LENS)) {
        const u = lens.look[name]
        if (u.value.toArray) {
          const old = u.value.toArray()
          was.push(() => u.value.fromArray(old))
          u.value.fromArray(old.map((v, i) => v + (want[i] - v) * k))
        } else {
          const old = u.value
          was.push(() => (u.value = old))
          u.value = old + (want - old) * k
        }
      }
      return () => was.forEach(f => f())
    },
  }
}
