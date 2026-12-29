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
import * as clockworkGarden from '../lands/clockwork-garden/garden-room/index.mjs'
import * as listeningRoom from '../lands/collectors-quarter/listening-room/index.mjs'
import * as skyGate from '../lands/collectors-quarter/sky-gate-room/index.mjs'
import * as boltCrew from '../lands/diggings/workshop-room/index.mjs'
import * as gameNight from '../lands/game-night/dice-room/index.mjs'
import * as inkArcade from '../lands/ink-arcade/arcade-room/index.mjs'
import * as pulseArcade from '../lands/midway/arcade-room/index.mjs'
import * as emberPeak from '../lands/orchard-trail/ember-room/index.mjs'
import * as paperLane from '../lands/paper-lane/lane-room/index.mjs'
import * as arrivalDock from '../lands/station-north/dock-room/index.mjs'
import * as relayWorks from '../lands/switchyard/relay-room/index.mjs'
import * as skywayLaunch from '../lands/switchyard/skyway-room/index.mjs'
import * as beach from '../lands/tide-court/beach-room/index.mjs'
import * as arrival from '../outdoors/arrival-room/index.mjs'

// Five finished rooms wait: attic/lamps-room, canopy-market/canteen-room, cloud-garden/atelier-room, cloud-garden/quiet-room and tumble-yard/yard-room.
// Their ORIGIN took the north of a view for the world's z, which is its negative. They would stand outside the building and the wrong way round.
const ROOMS = [
  lagoon,
  theatre,
  band,
  choir,
  den,
  vault,
  checkouts,
  falls,
  dig,
  dining,
  clockworkGarden,
  listeningRoom,
  skyGate,
  boltCrew,
  gameNight,
  inkArcade,
  pulseArcade,
  emberPeak,
  paperLane,
  arrivalDock,
  relayWorks,
  skywayLaunch,
  beach,
  arrival,
]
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
    async light(renderer) {
      const done = []
      for (const {room, group, inside: b} of list) {
        done.push(room.light(renderer, world, group))
        keyRoom([b[0], b[2], b[3], b[5]], room.KEY)
        if (done.length % 3 === 0) await Promise.all(done) // each room looks around in a thread of its own; three at a time, for small machines
      }
      await Promise.all(done)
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
