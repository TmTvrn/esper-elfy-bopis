// The crew campus on the west Loop: sleep garden, free kitchen and games room, built in that order.
// One thread runs through them: a timber-planted lantern tree, warm timber slats and one amber glow.
// Coordinates are x, height, north (plan metres).
import {createCampusKit} from './campus-kit.mjs'
import {buildSleepGarden} from './sleep-garden/index.mjs'
import {buildPlayRoom} from './play-room.mjs'
import {buildCafe} from './cafe.mjs'

export function buildCampusRooms() {
  const kit = createCampusKit()
  buildSleepGarden(kit)
  buildPlayRoom(kit)
  buildCafe(kit)
}
