// The parcel tube: a station in some of the lands, one small thing at a time, and the bench at the other end.
// What may go in is the day's business (day.tubeable); this says where the tube is and what pressing E does.
import {wallSpot, stand} from './spots.mjs'
import {lockedWords} from './doors.mjs'

const STATIONS = [
  {id: 'tide', l: '0', near: [13, 13]},
  {id: 'dig', l: '0', near: [-12, 52]},
  {id: 'market', l: '1', near: [-19, 22]},
  {id: 'orchard', l: '2', near: [21, 33]},
]
const BENCH = {id: 'bench', l: '0', near: [-64, 13.5]}

export function openTube(day, lines) {
  const {world} = day,
    undo = [],
    stations = []
  for (const s of [...STATIONS, BENCH]) {
    const at = wallSpot(world, s.l, s.near, lines)
    if (!at) continue
    undo.push(stand(world, at.l, at.x, at.z, 0.24))
    stations.push({id: s.id, ...at})
  }
  const has = () => day.tools.has('tube')
  for (const s of stations.filter(s => s.id !== 'bench')) {
    const spot = {l: s.l, x: s.front[0], z: s.front[1], r: 1.25, first: true}
    // With a pack in your hand and the tube yours: send it. Otherwise it only says what it is.
    day.spots.push({
      ...spot,
      verb: 'Send it',
      text: 'up the tube to the packing bench',
      when: () => has() && day.hand?.type === 'item',
      use: () => {
        const r = day.tube?.(s)
        if (r && !r.ok) day.say(r.why, 'warn')
      },
    })
    day.spots.push({
      ...spot,
      first: false,
      verb: has() ? 'Parcel tube' : 'Locked',
      text: has() ? 'Bring it something small' : lockedWords('tube').text,
      use: () => day.say(has() ? 'Small things only. Nothing cold, nothing big.' : `The parcel tube. ${lockedWords('tube').text}.`, 'info'),
    })
  }
  return {
    stations,
    close: () => undo.forEach(f => f()),
  }
}
